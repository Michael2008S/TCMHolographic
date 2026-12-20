"""Build the missing muscle heads and intrinsic muscle sets from IS-A 4.0.
Reads an unpacked isa_BP3D_4.0_obj_99 directory, never the Z-Anatomy pack.
"""
import hashlib
import json
from pathlib import Path
import sys

import numpy as np
from atlas_fit import fit


def muscles(folder):
    # OBJ numbers, right and left FMA identifiers. Keep both heads of a
    # muscle and preserve the original sets where individual IDs are absent.
    selected = [(1473,38617,38618), (1518,38619,38620),
                (1474,38560,38561), (1516,38562,38563), (1485,37705,37706),
                (1481,46121,46122), (1515,46123,46124),
                (1509,42404,42405), (1510,42398,42399), (1511,42402,42403)]
    for code, right, left in selected:
        for suffix, fma, side in [('', right, 'right'), ('M', left, 'left')]:
            key = 'FJ' + str(code) + suffix
            lines = (folder / (key + '.obj')).read_text().splitlines()
            meta = {a.strip():b.strip() for a,b in (s[1:].split(':',1) for s in lines if s.startswith('#') and ':' in s)}
            name = meta['English name']
            assert meta['Compatibility version'] == '4.0'
            assert meta['File ID'] == key and meta['Concept ID'] == 'FMA' + str(fma)
            assert side in name.lower().split()
            v = np.array([s.split()[1:4] for s in lines if s.startswith('v ')], dtype=float)
            f = np.array([[int(x.split('/')[0])-1 for x in s.split()[1:]] for s in lines if s.startswith('f ')])
            assert len(f) and f.shape[1] == 3 and f.min() >= 0 and f.max() < len(v)
            sign = 1 if suffix else -1
            assert np.all(v[:,0]*sign > 0)
            out = fit(v, 'forearm', name)
            assert np.isfinite(out).all() and abs(out).max() < 1024 and np.all(out[:,0]*sign > 0)
            yield key, meta['Concept ID'], name, np.rint(out * 32).astype('<i2'), f


def write(folder):
    blob = bytearray()
    items, indices, count = [], [], 0
    for key, code, name, v, f in muscles(folder):
        items.append([key, code, name, len(v), len(f)])
        blob.extend(v.tobytes())
        indices.append(f + count)
        count += len(v)
    blob.extend(bytes(-len(blob) % 4))
    faces = np.vstack(indices).astype('<u4')
    group = dict(offset=0, items=items, vertices=count, indices=faces.size, facesOffset=len(blob))
    blob.extend(faces.tobytes())
    target = Path(__file__).resolve().parents[1] / 'data' / 'hand-muscles'
    target.with_suffix('.bin').write_bytes(blob)
    meta = dict(sha256=hashlib.sha256(blob).hexdigest(), license='CC BY 4.0',
                source='https://dbarchive.biosciencedbc.jp/en/bodyparts3d/data-7.html',
                creator='BodyParts3D, © The Database Center for Life Science',
                changes='Selection, registration and quantization', groups={'handMuscles':group})
    target.with_suffix('.json').write_text(json.dumps(meta, indent=1)+'\n')
    print(len(items), count, len(faces), meta['sha256'])


if __name__ == '__main__':
    write(Path(sys.argv[1]))
