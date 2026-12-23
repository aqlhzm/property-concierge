/**
 * Draws the journey film with WebGL. Frames wait on the graphics card, so moving between them costs almost
 * nothing, and the moments between two frames are rebuilt from both, each part of the picture carried along by the
 * movement measured for it (scripts/journey-blender/post.py). Scrolling therefore glides however slowly it goes.
 */

export type FilmTier = {
  /** Where the frames and motion.bin live */
  dir: string;
  /** Folder of motion.bin, when the frames are a smaller copy of another set */
  motionDir?: string;
  /** Numbers of the frames in this set, in order */
  frames: readonly number[];
  /** Columns and rows of the motion grid */
  grid: [number, number];
  /** Decoded frames kept either side of the current one */
  keep: number;
  /** Requests at a time */
  requests: number;
};

/** A soft round light: position and radius in CSS px, colour, strength 0..1 and how tightly it glows */
export type Light = { x: number; y: number; r: number; rgb: [number, number, number]; a: number; tight: number };
export type Rect = { x: number; y: number; w: number; h: number };

const PICTURE_VS = `#version 300 es
in vec2 p; uniform vec4 rect; uniform vec2 stage; out vec2 uv;
void main(){ uv = p; vec2 q = (rect.xy + p * rect.zw) / stage; gl_Position = vec4(q.x * 2. - 1., 1. - q.y * 2., 0., 1.); }`;
/** Where the two carried pictures disagree (something passing in front), the nearer frame wins instead of a mix of both */
const PICTURE_FS = `#version 300 es
precision highp float; in vec2 uv; out vec4 o;
uniform sampler2D a, b, motion; uniform float t, alpha;
void main(){
  vec3 c;
  if (t <= 0.) c = texture(a, uv).rgb;
  else {
    vec2 m = texture(motion, uv).rg;
    vec3 x = texture(a, uv - t * m).rgb, y = texture(b, uv + (1. - t) * m).rgb;
    c = mix(x, y, mix(t, smoothstep(.38, .62, t), smoothstep(.1, .32, distance(x, y))));
  }
  o = vec4(c * alpha, alpha);
}`;
const LIGHT_VS = `#version 300 es
in vec2 p; in vec2 q; in vec4 c; in float k; uniform vec2 stage; out vec2 d; out vec4 col; out float tight;
void main(){ d = q; col = c; tight = k; vec2 s = p / stage; gl_Position = vec4(s.x * 2. - 1., 1. - s.y * 2., 0., 1.); }`;
const LIGHT_FS = `#version 300 es
precision mediump float; in vec2 d; in vec4 col; in float tight; out vec4 o;
void main(){ o = vec4(col.rgb * col.a * pow(max(0., 1. - length(d)), tight), 0.); }`;
const CORNERS = [-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1];
const LIGHT_FLOATS = 9;
const MAX_LIGHTS = 96;

/** Load order: a coarse pass first so the whole film is scrubbable early, then the gaps fill in */
function loadOrder(n: number) {
  const seen = new Set<number>([0, n - 1]);
  for (const step of [16, 8, 4, 2, 1]) for (let i = 0; i < n; i += step) seen.add(i);
  return [...seen];
}

/** Returns null where WebGL 2 isn't available */
export function createFilm(canvas: HTMLCanvasElement, tier: FilmTier, stillSrc: string, onReady: () => void) {
  const gl = canvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" });
  if (!gl) return null;
  const count = tier.frames.length;
  let disposed = false;
  let started = false;

  const program = (vs: string, fs: string) => {
    const pr = gl.createProgram();
    for (const [type, src] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      gl.attachShader(pr, sh);
    }
    gl.linkProgram(pr);
    return pr;
  };
  const picture = program(PICTURE_VS, PICTURE_FS);
  const light = program(LIGHT_VS, LIGHT_FS);
  if (!gl.getProgramParameter(picture, gl.LINK_STATUS) || !gl.getProgramParameter(light, gl.LINK_STATUS)) return null;
  const u = (n: string) => gl.getUniformLocation(picture, n);
  const at = { rect: u("rect"), stage: u("stage"), t: u("t"), alpha: u("alpha"), lightStage: gl.getUniformLocation(light, "stage") };
  gl.useProgram(picture);
  gl.uniform1i(u("a"), 0);
  gl.uniform1i(u("b"), 1);
  gl.uniform1i(u("motion"), 2);

  const quadVao = gl.createVertexArray();
  gl.bindVertexArray(quadVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
  const p = gl.getAttribLocation(picture, "p");
  gl.enableVertexAttribArray(p);
  gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);

  const lightVao = gl.createVertexArray();
  const lightBuffer = gl.createBuffer();
  const lightData = new Float32Array(MAX_LIGHTS * 6 * LIGHT_FLOATS);
  gl.bindVertexArray(lightVao);
  gl.bindBuffer(gl.ARRAY_BUFFER, lightBuffer);
  gl.bufferData(gl.ARRAY_BUFFER, lightData.byteLength, gl.DYNAMIC_DRAW);
  let offset = 0;
  for (const [name, n] of [["p", 2], ["q", 2], ["c", 4], ["k", 1]] as const) {
    const loc = gl.getAttribLocation(light, name);
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, n, gl.FLOAT, false, LIGHT_FLOATS * 4, offset * 4);
    offset += n;
  }
  gl.enable(gl.BLEND);

  const texture = () => {
    const t = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]] as const)
      gl.texParameteri(gl.TEXTURE_2D, k, v);
    return t;
  };
  /** Uploads always go through unit 3, so they never disturb the pictures being drawn */
  const upload = (tex: WebGLTexture | null, bmp: ImageBitmap) => {
    gl.activeTexture(gl.TEXTURE3);
    const t = tex ?? texture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    if (tex) gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    else gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bmp);
    bmp.close();
    return t;
  };

  // Frames move from compressed file, to decoded picture, to the graphics card; far ones hand their texture on
  const blobs: (Blob | null)[] = Array(count).fill(null);
  const decoding = new Set<number>();
  const decoded = new Map<number, ImageBitmap>();
  const onCard = new Map<number, WebGLTexture>();
  const spare: WebGLTexture[] = [];
  let still: WebGLTexture | null = null;
  /** These stay on the card for good: something to show at once after a big jump, and the last frame for the arrival */
  const anchored = (k: number) => k % 16 === 0 || k === count - 1;
  const decode = (k: number) => {
    const blob = blobs[k];
    if (!blob || k < 0 || decoding.has(k) || decoded.has(k) || onCard.has(k)) return;
    decoding.add(k);
    createImageBitmap(blob, { colorSpaceConversion: "none", premultiplyAlpha: "none" })
      .then((b) => (disposed ? b.close() : decoded.set(k, b)))
      .catch(() => (blobs[k] = null))
      .finally(() => decoding.delete(k));
  };

  // The movement grids, unpacked one step at a time
  let moves: { top: Float32Array; q: Int8Array } | null = null;
  const [gw, gh] = tier.grid;
  const grid = new Float32Array(gw * gh * 2);
  gl.activeTexture(gl.TEXTURE2);
  const motionTex = texture();
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RG16F, gw, gh, 0, gl.RG, gl.FLOAT, grid);
  let motionOf = -1;
  const setMotion = (k: number) => {
    if (!moves || motionOf === k) return;
    motionOf = k;
    const from = k * grid.length;
    const top = moves.top[k] / (127 * 127);
    for (let i = 0; i < grid.length; i++) {
      const q = moves.q[from + i];
      grid[i] = q * Math.abs(q) * top;
    }
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, motionTex);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gw, gh, gl.RG, gl.FLOAT, grid);
  };

  const get = (url: string) => fetch(url).then((r) => (r.ok ? r : Promise.reject(new Error(String(r.status)))));

  return {
    /** Start loading (once) */
    load() {
      if (started) return;
      started = true;
      const order = loadOrder(count);
      let next = 0;
      const pull = () => {
        if (disposed || next >= order.length) return;
        const k = order[next++];
        get(`${tier.dir}/${String(tier.frames[k]).padStart(3, "0")}.webp`)
          .then((r) => r.blob())
          .then((b) => {
            blobs[k] = b;
            if (anchored(k)) decode(k);
          })
          .catch(() => {})
          .finally(pull);
      };
      for (let c = 0; c < tier.requests; c++) pull();
      get(`${tier.motionDir ?? tier.dir}/motion.bin`)
        .then((r) => r.arrayBuffer())
        .then((b) => (moves = { top: new Float32Array(b, 0, count - 1), q: new Int8Array(b, (count - 1) * 4) }))
        .catch(() => {});
      get(stillSrc)
        .then((r) => r.blob())
        .then((b) => createImageBitmap(b))
        .then((b) => {
          if (disposed) return b.close();
          still = upload(null, b);
        })
        .catch(() => {});
    },

    /** Get the frames around k ready: decode the nearest first and further ahead in the direction of travel */
    prepare(k: number, dir: 1 | -1) {
      for (let d = 0; d <= tier.keep && decoding.size < 3; d++) {
        decode(k + d * dir);
        if (d <= tier.keep / 2 && decoding.size < 3) decode(k - d * dir);
      }
      const far = (i: number) => Math.abs(i - k) > tier.keep + 2 && !anchored(i);
      for (const [i, b] of decoded)
        if (far(i)) {
          b.close();
          decoded.delete(i);
        }
      for (const [i, tex] of onCard)
        if (far(i)) {
          spare.push(tex);
          onCard.delete(i);
        }
      // One picture a tick goes to the card, the one needed soonest, so no single moment carries all the work
      let best = -1;
      for (const i of decoded.keys()) if (best < 0 || Math.abs(i - k) < Math.abs(best - k)) best = i;
      if (best >= 0) {
        onCard.set(best, upload(spare.pop() ?? null, decoded.get(best)!));
        decoded.delete(best);
        if (onCard.size === 1) onReady();
      }
    },

    /** Paint frame k and the share t (0..1) of the way to the next, the closing photo over it, and the lights */
    draw(k: number, t: number, rect: Rect, photo: Rect & { alpha: number }, lights: Light[], stage: { w: number; h: number }) {
      if (!onCard.size) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(picture);
      gl.bindVertexArray(quadVao);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.uniform2f(at.stage, stage.w, stage.h);
      const bind = (unit: number, tex: WebGLTexture) => {
        gl.activeTexture(gl.TEXTURE0 + unit);
        gl.bindTexture(gl.TEXTURE_2D, tex);
      };
      const paint = (r: Rect, mix: number, alpha: number) => {
        gl.uniform4f(at.rect, r.x, r.y, r.w, r.h);
        gl.uniform1f(at.t, mix);
        gl.uniform1f(at.alpha, alpha);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      };
      if (photo.alpha < 1 || !still) {
        const a = onCard.get(k);
        const b = onCard.get(Math.min(count - 1, k + 1));
        if (a && b && moves && k < count - 1 && t > 0.001) {
          setMotion(k);
          bind(0, a);
          bind(1, b);
          paint(rect, t, 1);
        } else {
          // Still loading: the nearest frame there is
          let best = -1;
          for (const i of onCard.keys()) if (best < 0 || Math.abs(i - k - t) < Math.abs(best - k - t)) best = i;
          bind(0, onCard.get(best)!);
          paint(rect, 0, 1);
        }
      }
      if (still && photo.alpha > 0) {
        bind(0, still);
        paint(photo, 0, photo.alpha);
      }

      const n = Math.min(MAX_LIGHTS, lights.length);
      if (!n) return;
      let o = 0;
      for (let i = 0; i < n; i++) {
        const l = lights[i];
        for (let c = 0; c < 12; c += 2) {
          const qx = CORNERS[c];
          const qy = CORNERS[c + 1];
          lightData[o++] = l.x + qx * l.r;
          lightData[o++] = l.y + qy * l.r;
          lightData[o++] = qx;
          lightData[o++] = qy;
          lightData[o++] = l.rgb[0];
          lightData[o++] = l.rgb[1];
          lightData[o++] = l.rgb[2];
          lightData[o++] = l.a;
          lightData[o++] = l.tight;
        }
      }
      gl.useProgram(light);
      gl.bindVertexArray(lightVao);
      gl.bindBuffer(gl.ARRAY_BUFFER, lightBuffer);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, lightData, 0, o);
      gl.uniform2f(at.lightStage, stage.w, stage.h);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_COLOR);
      gl.drawArrays(gl.TRIANGLES, 0, n * 6);
    },

    dispose() {
      disposed = true;
      for (const b of decoded.values()) b.close();
      for (const tex of [...onCard.values(), ...spare, still, motionTex]) gl.deleteTexture(tex);
      onCard.clear();
      decoded.clear();
      blobs.fill(null);
    },
  };
}
