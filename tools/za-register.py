"""Register independently licensed Z-Anatomy parts in the atlas frame.
Run from guanluo with Python 3, numpy, scipy, node and the pinned FBX files.
Coordinates here are model millimetres, not anatomical measurements.
"""
import gzip
import hashlib
import json
from pathlib import Path
import subprocess
import sys

import numpy as np
from scipy.interpolate import RBFInterpolator
from scipy.optimize import least_squares

data = Path('data')


def read_group(file, key):
    spec = json.loads((data / (file + '.json')).read_text())['groups'][key]
    buf = (data / (file + '.bin')).read_bytes()
    if file == 'atlas':
        buf = gzip.decompress(buf)
    off = spec['offset']
    items = {}
    for _, _, name, n, _ in spec['items']:
        items.setdefault(name, []).append(np.frombuffer(buf, '<i2', n * 3, off).reshape(-1, 3) / 32)
        off += n * 6
    return {name:np.vstack(rows) for name, rows in items.items()}


def centre(v):
    return (v.min(0) + v.max(0)) / 2


def coords(row):
    return np.array(row['points']).reshape(-1, 3) * 10


def wrist_transform(source, side):
    # Independent bilateral transforms. Carpus and metacarpal centres plus
    # the two forearm shafts constrain wrist flexion and hand orientation.
    hands = read_group('atlas', 'hands')
    arms = read_group('atlas', 'arms')
    word = 'Left' if side == 'l' else 'Right'
    prefix = word + ' '
    x, y = [], []
    for row in source:
        if not row['name'].endswith('.' + side):
            continue
        name = row['name'][:-2].lower()
        mesh = coords(row)
        if name in ['radius', 'ulna']:
            other = arms[prefix + name]
            for v in [0, 35, 72, 155, 219]:
                src = mesh[:, 1] - mesh[:, 1].min()
                # Use the matching fractional extent on the existing tilted arm.
                dst = other[:, 1] - abs(other[:, 0])
                dst = (dst - dst.min()) / np.ptp(dst) * np.ptp(src)
                x.append(centre(mesh[abs(src-v) < 11]))
                y.append(centre(other[abs(dst-v) < 11]))
        else:
            name = name if 'metacarpal' in name else name.replace(' bone', '').replace('triquetrum', 'triquetral')
            x.append(centre(mesh))
            y.append(centre(hands[prefix + name]))
    x, y = np.array(x), np.array(y)
    model = RBFInterpolator(x, y, kernel='thin_plate_spline', smoothing=65, degree=1)
    err = np.linalg.norm(model(x)-y, axis=1)
    print(word, 'carpal centres', np.round(err[:8], 2), 'all max', round(err.max(), 2))
    assert err.max() < 3
    return model


def quantize(points):
    v, ind = np.unique(points, axis=0, return_inverse=True)
    assert np.isfinite(v).all() and abs(v).max() < 1023
    # Weld coincident triangle corners after 1/32 model mm quantization.
    q, mapped = np.unique(np.rint(v * 32).astype('<i2'), axis=0, return_inverse=True)
    faces = mapped.ravel()[ind.ravel()].reshape(-1, 3)
    faces = faces[np.all(np.diff(np.sort(faces, axis=1), axis=1) != 0, axis=1)]
    a, b, c = q[faces].astype(np.int64).transpose(1, 0, 2)
    faces = faces[np.any(np.cross(b - a, c - a), axis=1)]
    assert len(faces) and faces.max() < len(q)
    return q, faces


def write(region, groups):
    blob = bytearray()
    meta = {}
    for key, meshes in groups.items():
        items, indices, count = [], [], 0
        meta[key] = {'offset':len(blob), 'items':items}
        for row, points in meshes:
            v, f = quantize(points)
            name = row['name']
            if name.endswith(('.l', '.r')):
                name = ('Left ' if name.endswith('.l') else 'Right ') + name[:-2].lower()
            items.append([row['source'], 'Z-Anatomy', name, len(v), len(f)])
            blob.extend(v.tobytes())
            indices.append(f + count)
            count += len(v)
        blob.extend(bytes(-len(blob) % 4))
        faces = np.vstack(indices)
        meta[key].update(vertices=count,indices=faces.size,facesOffset=len(blob))
        blob.extend(faces.astype('<u4').tobytes())
        print(key, len(items), count, len(faces))
    out = data / ('za-' + region)
    out.with_suffix('.bin').write_bytes(blob)
    manifest = {'sha256':hashlib.sha256(blob).hexdigest(), 'license':'CC BY-SA 4.0',
                'creator':'Z-Anatomy / Lluís Vinent Juanico',
                'source':'https://github.com/LluisV/Z-Anatomy/tree/PC-Version/Resources/Models/FBX',
                'licenseUrl':'https://creativecommons.org/licenses/by-sa/4.0/',
                'changes':'Selection, registration to BodyParts3D 4.0 landmarks, quantization and reindexing'
                          + (', crop at forearm' if region == 'wrist' else ''),
                'groups':meta}
    out.with_suffix('.json').write_text(json.dumps(manifest,indent=1)+'\n')


def wrist(raw):
    transforms = {s:wrist_transform(raw['SkeletalSystem'],s) for s in ['l','r']}
    meshes = []
    for row in raw['NervousSystem'] + raw['Joints']:
        side = row['name'][-1]
        tri = coords(row).reshape(-1,3,3)
        # Retain whole faces up to the distal forearm. The open end is a cut,
        # not a nerve ending. No reconstructed course or mirrored substitute.
        points = tri[tri[:,:,1].mean(1) < 951].reshape(-1,3)
        v, ind = np.unique(points, axis=0, return_inverse=True)
        model = transforms[side]
        out = model(v)
        assert np.all(out[:,0] * (1 if side == 'l' else -1) > 0)
        derivative = np.stack([(model(v+d)-out) / .01 for d in np.eye(3)*.01], axis=2)
        jacobian = np.linalg.det(derivative)
        if side == 'l':
            print(row['name'], np.round(centre(out),1), 'det',round(jacobian.min(),3),round(jacobian.max(),3))
        assert np.all(jacobian > 0)
        meshes.append((row, out[ind.ravel()]))
    write('wrist', {'wristExtra':meshes})


def lobes(raw):
    # A shared diagonal fit keeps neighbouring fissure surfaces in contact.
    # Source and destination airway meshes have different tessellations.
    # Match aggregate bounding-box centres, not vertex numbers. Exclude
    # branches whose topology or side cannot be paired unambiguously.
    surfaces, controls = raw['VisceralSystem'][:5], raw['VisceralSystem'][5:]
    airway = read_group('anatomy', 'airway')
    src, dst = [], []
    for row in controls:
        name = row['name']
        if name == 'Trachea':
            key = name
        else:
            part, suffix = name.split(' segmental bronchus of ')
            side = suffix.split(' ')[0].title()
            key = side + ' ' + part.lower() + ' segmental bronchial tree'
            if 'lingular' in part:
                key = part + ' bronchial tree'
            elif part in ('Medial', 'Lateral'):
                key = part + ' segmental bronchial tree'
        src.append(centre(coords(row)))
        dst.append(centre(airway[key]))
    src, dst = np.array(src), np.array(dst)
    centre_in, centre_out = np.array([0,1350,0]), np.array([0,440,12])
    prior = np.array([.91,.793,.66])
    def apply(v, p):
        return (v - centre_in) * p[:3] + centre_out + p[3:]
    def error(p):
        regularize = np.r_[80*(p[:3]-prior), p[3:]]
        return np.r_[(apply(src,p)-dst).ravel(), regularize]
    # Keep X=0 on the midline with only sub-millimetre translation.
    fit = least_squares(error, np.r_[prior,0,0,0], loss='soft_l1', f_scale=4,
                        bounds=([.82,.72,.57,-.9,-12,-8],[.97,.85,.73,.9,12,8]))
    assert fit.success and len(controls) == 16 and len(surfaces) == 5
    residual = np.linalg.norm(apply(src,fit.x)-dst, axis=1)
    print('airway fit', fit.x, 'centre distances', np.round(residual, 2))
    print('median', round(np.median(residual),2), 'max',round(residual.max(),2))
    assert np.median(residual) < 10 and residual.max() < 22
    meshes = []
    for row in surfaces:
        points = apply(coords(row),fit.x)
        sign = 1 if 'left' in row['name'] else -1
        assert np.all(points[:,0] * sign > 0)
        assert np.max(np.abs(points[:,0])) < 135 and points[:,1].max() < 525 and points[:,1].min() > 270
        print(row['name'],np.round(points.min(0),2),np.round(points.max(0),2))
        meshes.append((row,points))
    write('lobes', {'lungLobes':meshes})


if __name__ == '__main__':
    region, folder = sys.argv[1:3]
    raw = json.loads(subprocess.check_output(['node','tools/za-source.mjs',folder,region]))
    {'wrist':wrist,'lobes':lobes}[region](raw)
