"""Convert extracted BodyParts3D 4.0 PART-OF OBJ files into the course's quantized local frame."""
from pathlib import Path
import json, struct, re, sys, hashlib, collections

src, elements = map(Path, sys.argv[1:3])
data = Path(__file__).resolve().parent.parent / 'data'
kinds = dict.fromkeys('FMA7480 FMA13322 FMA13323'.split(), 'ribs')
kinds.update(FMA9140='spine',FMA24138='spine',FMA7393='airway',FMA7309='vessels',FMA7310='vessels',
             FMA7131='digestive',FMA7148='digestive')
files = set()
for line in elements.read_text().splitlines():
    concept, _, f = line.split('\t')
    if concept in kinds:
        files.add(f)
groups = collections.defaultdict(list)
for f in sorted(files):
    lines=(src / (f+'.obj')).read_text().splitlines()
    md = {k.strip():v.strip() for k,v in (s[1:].split(':',1) for s in lines if s.startswith('#') and ':' in s)}
    desc=md['English name']
    kind='ribs'
    if re.search('trache|bronch',desc,re.I): kind='airway'
    elif re.search('arter|vein|venous',desc,re.I): kind='vessels'
    elif re.search('vertebr|atlas|axis',desc,re.I): kind='spine'
    elif desc in ['Stomach','Esophagus']: kind='digestive'
    vs=[]; fs=[]
    for line in lines:
        if line.startswith('v '):
            x,y,z=map(float,line.split()[1:])
            h=496+(z-1360)*.793
            # Match the narrower trunk of the practice mannequin. Compress the neck and lower thorax.
            neck=min(1,max(0,(h-495)/86))
            lo=min(1,max(0,(325-h)/115))
            vs.append((x*(.91-.09*lo), h, (-y-100)*(.66-.12*lo-.20*neck)+14+neck*12+lo*7))
        elif line.startswith('f '):
            face=[int(a.split('/')[0])-1 for a in line.split()[1:]]
            assert len(face)==3
            fs.append(face)
    groups[kind].append((f,md['Concept ID'],desc,vs,fs))
info={}; blob=bytearray()
for kind, meshes in groups.items():
    vertices=[]; indices=[]; items=[]
    for f,concept,desc,vs,fs in meshes:
        items.append([f,concept,desc,len(vs),len(fs)])
        offset=len(vertices)
        for face in fs:
            indices.extend([i+offset for i in face])
        vertices.extend(vs)
    row={'offset':len(blob),'vertices':len(vertices),'indices':len(indices),'items':items}
    print(kind,len(meshes),len(vertices),len(indices)//3, [tuple(round(f(c)) for f in [min,max]) for c in zip(*vertices)])
    for v in vertices:blob.extend(struct.pack('<hhh',*(round(k*32) for k in v)))
    if len(blob)%4:blob.extend(b'\0\0')
    row['facesOffset']=len(blob)
    blob.extend(struct.pack('<%dI'%len(indices),*indices))
    info[kind]=row
(data/'anatomy.bin').write_bytes(blob)
(data/'anatomy.json').write_text(json.dumps({'sha256':hashlib.sha256(blob).hexdigest(),'groups':info},indent=1))
