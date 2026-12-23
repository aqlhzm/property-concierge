"""Turns the frames from scene.py into what the site plays.

  python3 post.py --frames DIR --site ../../public/journey/drive [--data ../../src/components/journey-motion.ts]

Every frame gets a soft bloom and a light grade, then is cropped and saved as WebP in three sets: l (landscape
screens), p (phones) and s (Android phones, smaller to decode). Phones skip a frame wherever the movement between
its neighbours can be rebuilt well enough. With --data it also measures how every part of the picture moves from
each kept frame to the next, as a coarse grid (motion.bin), which the page uses to draw the moments in between.
"""
import argparse, glob, os
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np
from PIL import Image

ap = argparse.ArgumentParser()
ap.add_argument("--frames", required=True); ap.add_argument("--site", required=True); ap.add_argument("--data")
ap.add_argument("--quality", type=int, default=50)
A = ap.parse_args()
cv2.setNumThreads(1)
files = sorted(glob.glob(os.path.join(A.frames, "f[0-9][0-9][0-9].jpg")))

curve = np.arange(256) / 255.0
curve = np.clip(curve + 0.03 * np.sin((curve - 0.5) * 2 * np.pi), 0, 1)  # a gentle S for contrast
LUT = (curve * 255).round().astype(np.uint8)
VIG = None

def grade(im):
    """Bloom at quarter size (only what is bright glows, slightly warm), then contrast and a faint vignette."""
    global VIG
    h, w = im.shape[:2]
    q = cv2.resize(im, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    hot = cv2.subtract(q, np.full_like(q, 168))
    glow = cv2.addWeighted(cv2.GaussianBlur(hot, (0, 0), 6), 0.9, cv2.GaussianBlur(hot, (0, 0), 26), 0.9, 0)
    glow = cv2.transform(glow, np.diag([0.72, 0.9, 1.0]).astype(np.float32))
    out = cv2.LUT(cv2.add(im, cv2.resize(glow, (w, h), interpolation=cv2.INTER_LINEAR)), LUT)
    if VIG is None or VIG.shape[:2] != (h, w):
        y, x = np.mgrid[-1:1:h * 1j, -1:1:w * 1j]
        VIG = cv2.merge([(255 * (1 - 0.13 * np.clip((x * x + y * y) / 2, 0, 1) ** 1.4)).astype(np.uint8)] * 3)
    return cv2.multiply(out, VIG, scale=1 / 255)

def load(i): return cv2.imread(os.path.join(A.frames, f"f{i:03d}.jpg"))
def cut(im, tier):
    n = im.shape[0]; c = round(n * 9 / 32)  # half of a 9:16 slice
    return im[n // 2 - c:n // 2 + c] if tier == "l" else im[:, n // 2 - c:n // 2 + c]
SMALL, GRID = {"p": (405, 720), "l": (720, 405)}, {"p": (27, 48), "l": (48, 27)}
def small(i, tier): return cv2.resize(cut(load(i), tier), SMALL[tier], interpolation=cv2.INTER_AREA)
warp = lambda im, at: cv2.remap(im, at.astype(np.float32), None, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)

def motion(a, b, tier):
    """How far each part of the picture travels from a to b (pixels), as seen from halfway between them."""
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); g, h = (cv2.cvtColor(x, cv2.COLOR_BGR2GRAY) for x in (a, b))
    f, r = dis.calc(g, h, None), dis.calc(h, g, None); F, R = f, r
    for _ in range(4): F, R = warp(f, HERE[tier] - F / 2), warp(r, HERE[tier] - R / 2)
    return cv2.resize((F - R) / 2, GRID[tier], interpolation=cv2.INTER_AREA)
HERE = {t: np.dstack(np.meshgrid(np.arange(w), np.arange(h))).astype(np.float32) for t, (w, h) in SMALL.items()}

def between(a, b, m, t, tier):
    full = cv2.resize(m, SMALL[tier], interpolation=cv2.INTER_LINEAR)
    return cv2.addWeighted(warp(a, HERE[tier] - t * full), 1 - t, warp(b, HERE[tier] + (1 - t) * full), t, 0)

def skippable(i):
    """Can frame i be left out on phones, i.e. does the picture rebuilt from its neighbours come close to it?"""
    a, x, b = (small(k, "p") for k in (i - 1, i, i + 1))
    d = np.abs(between(a, b, motion(a, b, "p"), 0.5, "p").astype(np.int16) - x).mean(2).astype(np.float32)
    return cv2.resize(d, (17, 30), interpolation=cv2.INTER_AREA).max() < 44 and d.mean() < 4.8

def keep(n):
    with ThreadPoolExecutor(4) as ex: ok = dict(zip(range(1, n - 1), ex.map(skippable, range(1, n - 1))))
    out = [0]
    while out[-1] < n - 1: out.append(out[-1] + (2 if ok.get(out[-1] + 1) and out[-1] + 2 <= n - 1 else 1))
    return out

def save(i, kept):
    im = grade(load(i)); rgb = lambda x: Image.fromarray(cv2.cvtColor(x, cv2.COLOR_BGR2RGB))
    for t in ("l", "p", "s") if i in kept else ("l",):
        out = cut(im, "l" if t == "l" else "p")
        if t == "s": out = cv2.resize(out, (648, 1152), interpolation=cv2.INTER_AREA)
        rgb(out).save(os.path.join(A.site, t, f"{i:03d}.webp"), quality=A.quality + (4 if t == "s" else 0), method=5)

N = len(files); assert N == int(os.path.basename(files[-1])[1:4]) + 1, "frames are missing"
KEPT = {"p": keep(N), "l": list(range(N))}
for t in "lps":
    os.makedirs(os.path.join(A.site, t), exist_ok=True)
    for f in glob.glob(os.path.join(A.site, t, "[0-9][0-9][0-9].webp")):
        if int(os.path.basename(f)[:3]) not in KEPT["l" if t == "l" else "p"]: os.remove(f)
with ThreadPoolExecutor(4) as ex: list(ex.map(lambda i: save(i, set(KEPT["p"])), range(N)))

for t in "pl":
    k, (w, h) = KEPT[t], SMALL[t]
    with ThreadPoolExecutor(4) as ex: m = np.array(list(ex.map(lambda ab: motion(small(ab[0], t), small(ab[1], t), t), zip(k, k[1:])))) / [w, h]
    # One byte a value: the share of the step's largest movement, square rooted so small movements stay exact.
    # File: the largest movements (float32, one per step), then steps x rows x columns x (x, y)
    top = np.abs(m).max((1, 2, 3)).astype(np.float32); q = np.sign(m) * np.sqrt(np.abs(m) / top[:, None, None, None])
    open(os.path.join(A.site, t, "motion.bin"), "wb").write(top.astype("<f4").tobytes() + (q * 127).round().astype(np.int8).tobytes())
    if t == "l": pace = np.linalg.norm(m * [16 / 9, 1], axis=3).mean((1, 2))

if A.data:
    # Even out the ride: where the picture rushes past, the scroll spends a little longer
    g = np.exp(-0.5 * (np.arange(-15, 16) / 5) ** 2); pace = np.convolve(np.pad(pace, 15, mode="edge"), g / g.sum(), "valid")
    pace = np.clip((pace / pace.mean()) ** 0.6, 0.6, 1.5); pace = np.r_[0, np.cumsum(pace)] / pace.sum()
    rows = lambda v, f, n: "\n".join("  " + " ".join(f % x + "," for x in v[i:i + n]) for i in range(0, len(v), n))
    open(A.data, "w").write("/** Generated by scripts/journey-blender/post.py. */\n\n/** The frames phones load; wider screens load every one. */\n"
        "export const PHONE_FRAMES = [\n" + rows(KEPT["p"], "%d", 24) + "\n];\n\n/** How far through the film (0..1) each frame comes, so the ride feels evenly paced. */\n"
        "export const PACE = [\n" + rows(pace, "%.4f", 14) + "\n];\n")
print(N, "frames, phones load", len(KEPT["p"]))
