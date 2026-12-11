import bpy, os, time
bpy.ops.wm.open_mainfile(filepath="/home/user/blender/scene.blend")
sc = bpy.context.scene
sc.render.resolution_x = sc.render.resolution_y = 960; sc.render.resolution_percentage = 100
sc.cycles.samples = 32
os.makedirs("/home/user/blender/frames", exist_ok=True)
for f in range(sc.frame_start, sc.frame_end + 1):
    out = f"/home/user/blender/frames/f{f:03d}.jpg"
    if os.path.exists(out): continue
    t = time.time(); sc.frame_set(f); sc.render.filepath = out
    bpy.ops.render.render(write_still=True); print("FRAME", f, round(time.time() - t, 1), flush=True)
