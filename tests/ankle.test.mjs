import test from 'node:test'
import assert from 'node:assert/strict'
import {anklePair,distal} from '../tools/ankle.mjs'
import {bodyBuffers,collect,distance,surfacePoint} from '../tools/atlas-anchors.mjs'
import {surfaceIndex,mirrorPairs} from '../tools/precision.js'

test('BL59 candidates preserve each fibular reference and remain on skin',()=>{
 const {positions,indices}=bodyBuffers()
 const decode=s=>Uint8Array.from(Buffer.from(s,'base64')).buffer
 const nearest=surfaceIndex(new Float32Array(decode(positions)),new Uint16Array(decode(indices)))
 const anchors=collect(),notes=anklePair(anchors,nearest),refs=distal()
 assert.equal(Object.keys(notes).length,2)
 for(const a of anchors.filter(a=>a.id==='BL59')){
   const p=notes[a.key].proposed,b=refs[a.side].point
   assert.ok(distance(surfacePoint(p.triangle,p.weights),p.position)<1e-6)
   assert.ok(distance(a.surface,p.position)<.001)
   assert.ok(Math.abs(distance(a.surface,b)-distance(p.position,b))<=.00025)
 }
 assert.ok(mirrorPairs(anchors,notes).find(p=>p.id==='BL59').mm<.003*1000)
 assert.throws(()=>anklePair(anchors,()=>({position:[0,0,0]})))
})
