"""Generate an original, low-poly cap collection case. Standard library only."""
from pathlib import Path
import json,math,struct
p=Path(__file__).resolve().parents[1]/"assets/models/weapon_capcase.glb"
binbuf=bytearray();views=[];accessors=[];materials=[];primitives=[]
def accessor(data,fmt,ctype,typ,mins=None,maxs=None):
 while len(binbuf)%4:binbuf.append(0)
 off=len(binbuf);binbuf.extend(struct.pack('<'+fmt*len(data),*data))
 vi=len(views);views.append(dict(buffer=0,byteOffset=off,byteLength=len(binbuf)-off,target=34963 if typ=='SCALAR' else 34962))
 a=dict(bufferView=vi,componentType=ctype,count=len(data)//(3 if typ=='VEC3' else 1),type=typ)
 if mins is not None:a.update(min=mins,max=maxs)
 accessors.append(a);return len(accessors)-1
def mesh(vertices,triangles,color,metal=0):
 # Flat shading via per-face normals
 v=[];n=[]
 for a,b,c in triangles:
  aa,bb,cc=[vertices[i] for i in (a,b,c)]
  u=[bb[i]-aa[i] for i in range(3)];w=[cc[i]-aa[i] for i in range(3)]
  normal=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]];d=math.sqrt(sum(x*x for x in normal)) or 1
  for pt in [aa,bb,cc]:v.extend(pt);n.extend(x/d for x in normal)
 pos=accessor(v,'f',5126,'VEC3',[min(v[i::3]) for i in range(3)],[max(v[i::3]) for i in range(3)]);norm=accessor(n,'f',5126,'VEC3')
 materials.append(dict(pbrMetallicRoughness=dict(baseColorFactor=[x/255 for x in color]+[1],metallicFactor=metal,roughnessFactor=.55)))
 primitives.append(dict(attributes=dict(POSITION=pos,NORMAL=norm),material=len(materials)-1,mode=4))
def box(cx,cy,cz,w,h,d,color):
 vs=[(cx+x*w/2,cy+y*h/2,cz+z*d/2) for z in (-1,1) for y in (-1,1) for x in (-1,1)]
 mesh(vs,[(0,2,1),(1,2,3),(4,5,6),(5,7,6),(0,1,4),(1,5,4),(2,6,3),(3,6,7),(0,4,2),(2,4,6),(1,3,5),(3,7,5)],color)
def disc(x,y,z,r,depth,color,segments=16):
 vs=[(x+r*math.cos(i*2*math.pi/segments),y+r*math.sin(i*2*math.pi/segments),z+level*depth/2) for level in (-1,1) for i in range(segments)]
 vs += [(x,y,z-depth/2),(x,y,z+depth/2)]
 ts=[]
 for i in range(segments):
  j=(i+1)%segments;ts.extend([(i,j,i+segments),(j,j+segments,i+segments),(2*segments,j,i),(2*segments+1,i+segments,j+segments)])
 mesh(vs,ts,color,.1)
box(0,0,0,.4,.48,.12,[31,58,67])
box(0,0,-.068,.38,.46,.018,[82,111,106])
for x in [-.194,.194]:box(x,0,.064,.026,.48,.025,[230,184,76])
for y in [-.227,.227]:box(0,y,.064,.4,.026,.025,[230,184,76])
for i,c in enumerate([[251,191,36],[45,212,191],[96,165,250],[244,114,182],[163,230,53],[251,146,60]]):
 x=(i%2-.5)*.185;y=(1-i//2)*.145
 disc(x,y,.084,.065,.045,c,12);disc(x,y,.112,.049,.012,[e*4//5 for e in c],12)
box(0,.266,0,.13,.035,.055,[207,216,218])
g=dict(asset=dict(version='2.0',generator='Phantom Vessel collector model'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=primitives)],buffers=[dict(byteLength=len(binbuf))],bufferViews=views,accessors=accessors,materials=materials)
j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4);binbuf.extend(b'\0'*(-len(binbuf)%4))
p.write_bytes(struct.pack('<4sII',b'glTF',2,12+8+len(j)+8+len(binbuf))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(binbuf),b'BIN\0')+binbuf)
print(p)
