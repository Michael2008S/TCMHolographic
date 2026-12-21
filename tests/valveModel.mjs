import * as T from 'three'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {sourceGroups} from '../src/segments.js'
export function heartGeometry(id='heart'){
 const buf=gunzipSync(readFileSync('data/atlas.bin')),g=sourceGroups[id],geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(Float32Array.from(new Int16Array(buf.buffer,buf.byteOffset+g.offset,g.vertices*3),n=>n/32000),3))
 geo.setIndex(new T.BufferAttribute(new Uint32Array(buf.buffer,buf.byteOffset+g.facesOffset,g.indices),1))
 geo.computeVertexNormals()
 geo.computeBoundingBox()
 return geo
}
