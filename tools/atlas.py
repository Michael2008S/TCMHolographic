"""Build the additional anatomy pack. Run from guanluo with Python + numpy and unpacked BodyParts3D 4.0 files."""
from pathlib import Path
import numpy as np
import hashlib, json, sys, gzip, re
src = Path(sys.argv[1])
data = Path(__file__).resolve().parents[1] / "data"
groups = dict(heart="7088", liver="7197", pancreas="7198", small="7200", colon="7201",
              gall="7202", kidneys="7204 7205", bladder="15900", brain="50801",
              spleen="7196", nerves="50863 62045 50865 52621", diaphragm="13295",
              torso="13335 32529 13407 34686", upper="34676 37682 37683 37692 37693 37694 37667",
              lower="22314 22353 22430 22431 22432 22532 45950",
              pelvis="9921 16202 16585 13394", arms="13303 23463 23466", legs="9611 24476 24479 24485")
mapping = {}
for path in sys.argv[2:4]:
    for line in Path(path).read_text().splitlines():
        concept, name, item = line.split("\t")
        mapping.setdefault(concept[3:],set()).add(item)

def fit(pts,k,n):
    x,y,z = pts.T
    t = np.abs(x)
    h = 496+(z-1360)*.793
    neck = np.clip((h-495)/86,0,1)
    lo = np.clip((325-h)/115,0,1)
    X = x*(.91-.09*lo)
    Z = (-y-100)*(.66-.12*lo-.20*neck)+14+neck*12+lo*7
    if k in ('brain','nerves'):
        return np.c_[x*.83, (z-1500)*.91+650, (-y-80)*.79+42]
    if k in ('upper','arms'):
        # Bind the two arm segments separately, blending at the elbow.
        u = np.interp(z,[780,1030,1310],[2,1,0])
        a = t-np.interp(u,[0,1,2],[165,211,250])
        X = np.sign(x)*(np.interp(u,[0,1,2],[155,337,494])+.46*a)
        h = np.interp(u,[0,1,2],[464,289,117])+.43*a+.5*np.maximum(0,z-1310)
        Z = np.interp(u,[0,1,2],[0,10,19])+(-y-np.interp(u,[0,1,2],[76,68,114]))*.58
    elif k in ('lower','legs'):
        h = np.interp(z,[-100,0,390,790,930],[-830,-735,-354,10,126])
        a = np.interp(h,[-800,-715,-550,-360,-160,5,126],[186,183,165,138,104,86,84])
        origin = np.interp(h,[-800,-360,0,126],[74,73,106,80])
        X = np.sign(x)*(a+(t-origin)*np.interp(h,[-710,-580],[.57,.76]))
        Z = np.interp(h,[-800,-500,-350,-195,0,125],[5,-6,14,29,15,12])+(-y-np.interp(h,[-750,-480,-360,-160,0],[77,94,82,96,80]))*.54
    elif k=='torso':
        X=x*.80
        Z=(-y-100)*(.60-.20*neck)+12+neck*22
    return np.c_[X,h,Z]

def simplify(v,f,cell):
    # Voxel clustering reduces the per-part cost of very dense meshes.
    if cell and len(v)>800:
        b=np.floor(v/cell).astype('int64')
        _,idx=np.unique((b[:,0]*4096+b[:,1])*4096+b[:,2],return_inverse=True)
        idx=idx.ravel()
        counts=np.bincount(idx)
        v=np.stack([np.bincount(idx,weights=s)/counts for s in v.T],axis=1)
        f=idx[f]
        f=f[(f[:,0]!=f[:,1]) & (f[:,1]!=f[:,2]) & (f[:,0]!=f[:,2])]
    return v,f

blob=bytearray()
manifest={}
def pack(key,meshes):
    items=[]; vertices=[]; triangles=[]; size=0
    for ident,code,name,v,f in meshes:
        assert len(f) and f.min()>=0 and f.max()<len(v) and np.isfinite(v).all() and abs(v).max()<1024
        items.append([ident,code,name,len(v),len(f)])
        vertices.append(v); triangles.append(f+size); size+=len(v)
    v=np.concatenate(vertices); f=np.concatenate(triangles)
    manifest[key]=dict(offset=len(blob),vertices=len(v),indices=f.size,items=items)
    blob.extend(np.round(v*32).astype('<i2').tobytes())
    blob.extend(bytes(-len(blob)%4))
    manifest[key]['facesOffset']=len(blob)
    blob.extend(f.astype('<u4').tobytes())
    print(key,len(items),size,np.rint(v.min(0)),np.rint(v.max(0)))

for key,ids in groups.items():
    meshes=[]
    for ident in sorted(set.union(*(mapping[c] for c in ids.split()))):
        path=src/(ident+'.obj')
        lines=path.read_text().splitlines()
        desc={a.strip():b.strip() for a,b in (s[1:].split(':',1) for s in lines if s.startswith('#') and ':' in s)}
        name=desc['English name']
        if key=='brain' and re.search('ventricle|optic nerve|optic chiasm|choroid|canal',name,re.I):continue
        if key=='liver' and not re.search('hepatovenous segment|lobe of liver',name,re.I):continue
        if key=='pancreas' and name!='Pancreas':continue
        v=np.array([s.split()[1:4] for s in lines if s.startswith('v ')],dtype=float)
        f=np.array([[int(x.split('/')[0])-1 for x in s.split()[1:]] for s in lines if s.startswith('f ')])
        v=fit(v,key,name)
        cell={'brain':1.45,'heart':.85,'nerves':0,'liver':1.65,'colon':1.5,'pelvis':1.6}.get(key,1.1)
        v,f=simplify(v,f,cell)
        if len(f):meshes.append((ident,desc['Concept ID'],name,v,f))
    pack(key,meshes)

# A schematic pleural contour built around the course's bronchial tree. No claim of measured lung surface.
def envelope(sign):
    rings=46; sectors=64
    v=[]; f=[]
    for j in range(rings+1):
        t=j/rings
        radius=np.interp(t,[0,.03,.08,.2,.42,.68,.86,.96,1],[.01,.52,.72,.89,.99,1,.8,.49,.01])
        for i in range(sectors):
            a=i*2*np.pi/sectors
            dx=np.cos(a)*radius
            dz=np.sin(a)*radius
            notch=max(0,dz)*max(0,-dx+.35)*np.exp(-((t-.28)/.22)**2)
            x=74-33*t+47*dx+notch*(48 if sign>0 else 21)
            z=9+dz*(71-29*t)-notch*(33 if sign>0 else 14)
            y=284+219*t+((1-radius)*41+22*dz-15*dx)*max(0,1-t*4)
            v.append((x*sign,y,z))
            if j:
                b=(j-1)*sectors+i;c=(j-1)*sectors+(i+1)%sectors
                f.extend([[b,b+sectors,c],[c,b+sectors,c+sectors]])
    f=np.array(f)
    return ('sketch-'+str(sign),'schematic','Estimated lung outline',np.array(v),f if sign>0 else f[:,::-1])
pack('lungs',[envelope(1),envelope(-1)])
out=gzip.compress(bytes(blob),compresslevel=6,mtime=0)
(data/'atlas.bin').write_bytes(out)
(data/'atlas.json').write_text(json.dumps(dict(sha256=hashlib.sha256(out).hexdigest(),groups=manifest),indent=1))
