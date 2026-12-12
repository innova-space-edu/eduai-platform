"""Run with blender -b -t 4 -P scripts/render-whiteboard-chemistry.py (requires ImageMagick)."""
import base64, subprocess, tempfile
from pathlib import Path
tmp = tempfile.TemporaryDirectory()
out = Path(tmp.name)
import bpy as b, math
from mathutils import Vector
b.ops.wm.read_factory_settings(use_empty=True)
s=b.context.scene;s.render.engine='CYCLES';s.cycles.samples=14;s.cycles.use_denoising=False;s.render.film_transparent=True;s.render.resolution_x=s.render.resolution_y=128;s.render.resolution_percentage=100
s.world=b.data.worlds.new('sky');s.world.color=(.45,.47,.54)
b.ops.object.camera_add(location=(0,-10,1.6));cam=b.context.object;cam.rotation_euler=(-cam.location).to_track_quat('-Z','Y').to_euler();s.camera=cam;cam.data.type='ORTHO';cam.data.ortho_scale=2.04
for x,y,z,w,sz in [(-3,-4,6,540,3),(4,2,3,480,3),(2,-5,0,110,4),(-4,0,-2,120,2)]:
 b.ops.object.light_add(type='AREA',location=(x,y,z));o=b.context.object;o.rotation_euler=(-o.location).to_track_quat('-Z','Y').to_euler();o.data.energy=w;o.data.size=sz
def mat(color,metal=0):
 a=b.data.materials.new("chem");a.use_nodes=True;p=a.node_tree.nodes.get("Principled BSDF");p.inputs['Base Color'].default_value=(*color,1);p.inputs["Roughness"].default_value=.24;p.inputs["Metallic"].default_value=metal;return a
def snap(name):
 s.render.filepath=str(out/(name+'.png'));b.ops.render.render(write_still=True)
b.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=32);o=b.context.object;b.ops.object.shade_smooth()
for e,col in dict(H=(.84,.88,.98),O=(.69,.018,.032),N=(.014,.105,.66),C=(.034,.045,.075),Cl=(.025,.38,.13),Na=(.36,.073,.75),S=(.93,.48,.03),Cu=(.64,.19,.05),Fe=(.2,.31,.44)).items():
 o.data.materials.clear();o.data.materials.append(mat(col,.35));snap(e)
b.data.objects.remove(o,do_unlink=True)
base=set(s.objects)
def clear():
 for o in list(s.objects):
  if o not in base:b.data.objects.remove(o,do_unlink=True)
def turn(profile,a):
 n=64;vs=[(r*math.cos(2*i*math.pi/n),r*math.sin(2*i*math.pi/n),z) for r,z in profile for i in range(n)]
 fs=[(j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i) for j in range(len(profile)-1) for i in range(n)]
 me=b.data.meshes.new('vessel');me.from_pydata(vs,[],fs);obj=b.data.objects.new('vessel',me);s.collection.objects.link(obj);me.materials.append(a)
 for f in me.polygons:f.use_smooth=True
s.render.resolution_x=246;s.render.resolution_y=300;cam.data.ortho_scale=3.2
glass=mat((.29,.6,.8),.55);blue=mat((.015,.105,.37),.4);white=mat((.77,.83,.95))
n=glass.node_tree.nodes;l=glass.node_tree.links;mix=n.new('ShaderNodeMixShader');tr=n.new('ShaderNodeBsdfTransparent');fr=n.new('ShaderNodeFresnel')
l.new(fr.outputs[0],mix.inputs[0]);l.new(tr.outputs[0],mix.inputs[1]);l.new(n.get('Principled BSDF').outputs[0],mix.inputs[2]);l.new(mix.outputs[0],n.get('Material Output').inputs[0])
for name,pr in [('glass',[(1.05,1.26),(1.05,1.33),(1.12,1.35),(1.12,1.27),(1.07,1.21),(1,-1.26),(.94,-1.36),(0,-1.36)]),('flask',[(.37,1.3),(.4,1.38),(.47,1.38),(.47,1.29),(.42,1.23),(.42,.5),(1.13,-1.13),(1.12,-1.28),(1.03,-1.36),(0,-1.36)]),('bottle',[(.4,1.1),(.4,.86),(.75,.61),(.8,.5),(.8,-1.2),(.7,-1.35),(0,-1.35)])]:
 turn(pr,glass)
 if name=='bottle':turn([(0,1.3),(.48,1.3),(.48,.89),(0,.89)],blue)
 snap(name);clear()
cam.data.ortho_scale=4
turn([(0,-1.9),(.055,-1.9),(.17,-1.24),(.17,.68),(.24,.76)],glass)
turn([(0,1.85),(.24,1.85),(.29,1.7),(.29,.7),(0,.7)],blue)
snap('dropper')
lines = ['export const renders: Record<string,string> = {']
for path in sorted(out.glob('*.png')):
    data = subprocess.check_output(['convert',str(path),'-quality','86','webp:-'])
    lines.append(f"{path.stem}:'data:image/webp;base64,{base64.b64encode(data).decode()}',")
assert len(lines)==14
(Path(__file__).resolve().parents[1]/'components/whiteboard/chem-assets.ts').write_text('\n'.join(lines+['}', '']))
