import test from 'node:test'
import assert from 'node:assert/strict'
import {describeShare,parseScene,shareBase,readSharedText,publicAtlas} from '../src/shareLink.js'
import {channels} from '../src/routes.js'
import {levels} from '../src/transparency.js'
import {themes} from '../src/themes.js'
import {catalog} from '../src/structures.js'

test('public links round-trip each point, midline, side, channel and anatomical key',()=>{
 let count=0
 for(const r of Object.values(channels)){
   for(const side of r.midline?['M']:['L','R']){
     for(let i=-1;i<r.points.length;i++){
       const point=i===-1?null:i
       const input={kind:'route',path:{id:r.id,point,side},query:'my-secret',layers:{note:'my-secret'},camera:'private'}
       const {hash,label}=describeShare(input)
       assert(!/private|secret/.test(hash+label))
       assert.deepEqual(parseScene(hash),{kind:'route',id:r.id,point,side,label})
       assert.deepEqual(readSharedText(publicAtlas+hash),parseScene(hash))
       count++
     }
   }
 }
 assert(count>670)
 for(const [key,name] of catalog){
   const part=describeShare({kind:'anatomy',anatomy:{selected:[key],slice:{axis:'z',depth:72},closeSide:'R'}})
   assert(part.label.includes(name))
   assert.deepEqual(parseScene(part.hash).slice,{axis:'z',depth:72})
 }
})
test('approved geometry controls, readings and public tours reconstruct from the catalog',()=>{
 const xray={...levels('血管走行'),meridian:'HT'}
 const link=describeShare({kind:'anatomy',layers:{xray},anatomy:{selected:['hands','palm'],closeSide:'R',closeup:'hand'}})
 assert.match(link.label,/右侧.*手部.*血管走行/)
 assert.deepEqual(parseScene(link.hash).xray,xray)
 const custom=describeShare({kind:'home',layers:{xray:{...xray,bone:.11}}})
 assert(custom.simplified&&!parseScene(custom.hash).xray)
 for(const t of themes)for(const [index] of t.steps.entries()){
   const link=describeShare({kind:'projection',plan:{steps:t.steps,index,t:.72,sound:true,extra:['hands']}})
   const scene=parseScene(link.hash)
   assert.equal(scene.kind,'show')
   assert.equal(scene.index,index)
   assert.equal(scene.t,.72)
   assert.equal(scene.sound,undefined)
   assert.deepEqual(scene.extra,['hands'])
 }
 const single=describeShare({kind:'projection',plan:{steps:[{kind:'organ',id:'heart',view:'rear'},{kind:'route',id:'BL'}],index:0,t:.12}})
 assert(!single.hash.includes('BL'))
 assert.equal(parseScene(single.hash).steps[0].view,'rear')
 assert.equal(parseScene('#scene/1/reading/LU-surface/sketch').reading.tab,'sketch')
 assert.equal(parseScene('#scene/1/hour/1439').minute,1439)
})
test('no unknown objects, untrusted payloads, private URLs or playback commands',()=>{
 for(const token of ['home~','home~mix.all~mix.all','home~unknown.all','home~mix.toString','all/0','route/LU/LU7/M','route/GV/GV1/R','route/LU/ST36/L','route/__proto__/-/L','parts/heart,heart/-/L/-','parts/brain/-/L/z99','parts/toString/-/R/-','parts/heart/hand/L/-','shot/route/LU/auto/1001','shot/organ/%3Cscript%3E/front/0','shot/point/LI1/auto/1/sound','show/unknown/0/0/-','home?api=secret','hour/1440','hour/-1','reading/LU-surface/exe','home/','home\n','home#inspect','home'+'.'.repeat(512)]){
   assert.equal(parseScene('#scene/1/'+token),null,token)
 }
 for(const url of ['file:///Users/name/work/index.html','http://127.0.0.1:4177/','https://localhost/','https://192.168.0.1/','https://me:secret@example.com/x','https://box.internal','https://box.local/t/'])assert.equal(shareBase(url),publicAtlas)
 assert.equal(shareBase('https://example.org/atlas.html?key=secret#text'),'https://example.org/atlas.html')
 assert.equal(readSharedText('javascript:alert(1)#scene/1/home'),null)
 assert.equal(readSharedText(publicAtlas+'?key=secret#scene/1/home'),null)
 assert.equal(readSharedText('#inspect/foo/home'),null)
 assert.equal(describeShare({kind:'lab'}),null)
})
