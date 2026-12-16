"""Generate original VOLT power bank GLB with trimesh. No image AI."""
from pathlib import Path
import trimesh, numpy as np
from trimesh.visual.material import PBRMaterial
from trimesh.visual import TextureVisuals
scene=trimesh.Scene()
def box(name,dim,pos,c,emit=None):
 m=trimesh.creation.box(dim);m.apply_translation(pos);m.visual=TextureVisuals(material=PBRMaterial(baseColorFactor=c,emissiveFactor=emit,roughnessFactor=.4,metallicFactor=.2));scene.add_geometry(m,geom_name=name,node_name=name)
box('BatteryShell',[.38,.62,.16],[0,0,0],[35,39,48,255]);box('FrontPanel',[.33,.54,.025],[0,0,.087],[55,61,72,255]);box('YellowTrimL',[.035,.58,.18],[-.18,0,0],[250,204,21,255]);box('YellowTrimR',[.035,.58,.18],[.18,0,0],[250,204,21,255]);box('USBPort',[.12,.025,.075],[0,.313,0],[10,15,23,255]);box('USBInner',[.08,.028,.025],[0,.316,0],[100,210,240,255]);
for i in range(4):box('LED'+str(i),[.055,.032,.018],[(i-1.5)*.075,.20,.11],[250,204,21,255],[.8,.65,.03])
# lightning motif on face, as joined slanted pieces
for i,(x,y,angle) in enumerate([(.018,.04,-.45),(-.018,-.045,1.05),(-.035,-.13,-.45)]):
 m=trimesh.creation.box([.07,.15,.025]);m.apply_transform(trimesh.transformations.rotation_matrix(angle,[0,0,1]));m.apply_translation([x,y,.115]);m.visual=TextureVisuals(material=PBRMaterial(baseColorFactor=[250,204,21,255],emissiveFactor=[.6,.4,0]));scene.add_geometry(m,node_name='Lightning'+str(i))
path=Path(__file__).resolve().parents[1]/'assets/models/weapon_powerbank.glb';scene.export(path);print(path, path.stat().st_size)
