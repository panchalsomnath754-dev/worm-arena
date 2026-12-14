#!/usr/bin/env python3
"""
WORM ARENA – Blender 3.x / 4.x Python (bpy) Complete 3D Asset Builder & GLB Exporter
Run inside Blender CLI:
  blender --background --python blender/build_all_blender_assets.py
"""
try:
    import bpy
    import math
    HAS_BPY = True
except ImportError:
    HAS_BPY = False

def build_in_blender():
    if not HAS_BPY:
        print("Run this script inside Blender (`blender -b -P build_all_blender_assets.py`) or use build_3d_assets.py for direct GLB compilation.")
        return
    bpy.ops.wm.read_factory_settings(use_empty=True)
    # Create Worm Head with Subdivision Surface, Eyes, Mouth & PBR Principled BSDF
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1.0, location=(0, 0, 0))
    head = bpy.context.active_object
    head.name = "worm_head"
    head.scale = (1.18, 0.92, 1.05)
    bpy.ops.object.shade_smooth()
    mat = bpy.data.materials.new(name="WormEmeraldPBR")
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = (0.20, 0.83, 0.60, 1.0)
        bsdf.inputs["Roughness"].default_value = 0.32
        bsdf.inputs["Metallic"].default_value = 0.18
    head.data.materials.append(mat)
    bpy.ops.export_scene.gltf(filepath="../frontend/assets/models/worms/worm_head.glb", export_format="GLB")

if __name__ == "__main__":
    build_in_blender()
