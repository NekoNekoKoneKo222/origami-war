from pathlib import Path
import trimesh
from trimesh.visual.material import PBRMaterial
from trimesh.visual import TextureVisuals
out=Path(__file__).resolve().parents[1]/'assets/models'
def box(scene,n,d,p,c,em=None):
 m=trimesh.creation.box(d);m.apply_translation(p);m.visual=TextureVisuals(material=PBRMaterial(baseColorFactor=c,emissiveFactor=em,roughnessFactor=.65));scene.add_geometry(m,node_name=n,geom_name=n)
s=trimesh.Scene()
box(s,'USB Shell',[.23,.42,.11],[0,0,0],[32,59,80,255]);box(s,'Metal Connector',[.15,.14,.075],[0,.27,0],[192,201,211,255]);box(s,'LED',[.08,.035,.012],[0,.08,.061],[56,189,248,255],[.08,.35,.6]);box(s,'Patch Badge',[.14,.16,.014],[0,-.09,.064],[163,230,53,255]);s.export(out/'weapon_usbdrive.glb')
s=trimesh.Scene();box(s,'Wood Handle',[.055,1.18,.055],[0,.17,0],[148,91,44,255]);box(s,'Binding',[.28,.075,.16],[0,-.46,0],[53,89,78,255]);
for i in range(11):
 x=(i-5)*.034;box(s,'Bristle'+str(i),[.035,.29+abs(i-5)*.006,.16],[x,-.63,0],[220+i%3*8,174+i%3*7,60,255])
s.export(out/'weapon_broomstick.glb')
