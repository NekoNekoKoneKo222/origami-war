from pathlib import Path
import trimesh
from trimesh.visual.material import PBRMaterial
from trimesh.visual import TextureVisuals
scene=trimesh.Scene()
def box(n,d,p,c,em=None,angle=0):
 m=trimesh.creation.box(d);m.apply_transform(trimesh.transformations.rotation_matrix(angle,[0,0,1]));m.apply_translation(p);m.visual=TextureVisuals(material=PBRMaterial(baseColorFactor=c,emissiveFactor=em,roughnessFactor=.6));scene.add_geometry(m,node_name=n,geom_name=n)
box('Shell',[.42,.49,.12],[0,0,0],[51,43,63,255]);box('Inset',[.34,.30,.016],[0,.06,.065],[26,22,34,255]);box('Label',[.31,.22,.018],[0,.07,.075],[136,65,204,255]);box('Crack1',[.023,.21,.013],[.04,.12,.09],[20,15,24,255],angle=-.5);box('Crack2',[.024,.18,.014],[-.018,-.01,.09],[20,15,24,255],angle=.8);box('Crack3',[.025,.16,.014],[.035,-.12,.09],[20,15,24,255],angle=-.4)
for i in range(8):box('Contact'+str(i),[.026,.075,.02],[(i-3.5)*.037,-.20,.06],[203,158,45,255]);
for i in range(5):box('Pixel'+str(i),[.035,.025,.018],[(-2+i)*.064,.17-(i%2)*.06,.091],[163,230,53,255],[.25,.55,.03]);
scene.export(Path(__file__).resolve().parents[1]/'assets/models/weapon_glitchcart.glb')
