import test from 'node:test'
import assert from 'node:assert/strict'
import {parseScene,publicAtlas} from '../src/shareLink.js'
import {shareTarget,receiverPolicy} from '../src/shareTarget.js'

const point='#scene/1/shot/point/LU7/R/500'
test('离线分享给 3.3 时只定位同侧，保留原镜头与时间，完整模式不改写',()=>{
 const policy=receiverPolicy('file:///Users/name/atlas.html','legacy')
 const out=shareTarget(point,policy)
 assert.equal(out.url,publicAtlas+'#scene/1/route/LU/LU7/R')
 assert(out.reduced)
 assert.equal(out.original,point)
 assert.match(out.caption,/右侧/)
 assert.equal(shareTarget(point,receiverPolicy('file:///atlas.html','exact')).url,publicAtlas+point)
 assert.equal(shareTarget(point,receiverPolicy(publicAtlas)).url,publicAtlas+point)
 for(const side of ['R','L']){
   for(const raw of ['fork/LU','route/LI','point/LI20','detail/wrist.44','solo/wrist.0']){
     const hash='#scene/1/shot/'+raw+'/'+side+'/900'
     const s=parseScene(new URL(shareTarget(hash,policy).url).hash)
     assert.equal(s.side,side,raw)
   }
 }
})
test('同版、旧版和本站选择分开，查询与凭据不进入目标',()=>{
 const url='https://atlas.example.org/path/atlas.html?secret=1#bad'
 const selected=receiverPolicy(url,'here')
 assert.equal(shareTarget(point,selected).url,'https://atlas.example.org/path/atlas.html'+point)
 assert.equal(shareTarget(point,receiverPolicy(url)).url,publicAtlas+point)
 assert.equal(shareTarget(point,receiverPolicy('https://a:b@site.example/','here')).url,publicAtlas+point)
 assert.throws(()=>shareTarget(point+'?private=1',selected))
 assert.throws(()=>shareTarget('#scene/1/unknown',selected))
 const raw='#scene/1/show/lung-two-fingers/2/840/hands'
 assert.equal(shareTarget(raw).url,publicAtlas+raw)
 assert.equal(shareTarget(raw).reduced,false)
})
test('关系、专题、精细部件、观察题分别回到有意义的旧目录',()=>{
 const get=key=>parseScene(new URL(shareTarget('#scene/1/'+key,receiverPolicy('','legacy')).url).hash)
 const edge=get('shot/relation/G31/auto/500')
 assert.equal(edge.kind,'net');assert.equal(edge.root,'肺');assert.equal(edge.end,'大肠')
 assert.deepEqual(get('shot/recap/G31/auto/500'),edge)
 assert.equal(get('shot/topic/term.15.0/auto/500').kind,'term')
 assert.equal(get('shot/detail/wrist.2/L/500').focus,2)
 assert.equal(get('study/wrist/R/40/0').closeup,'hand')
 assert.equal(get('observe/shoulders').kind,'parts')
 assert.equal(get('observe/noon').minute,720)
 assert.equal(get('shot/part/brain/rear/500').ids[0],'brain')
})

test('离线与公开站都优先给出 3.8 完整目标，旧版只在明确选择后简化',()=>{
 for(const origin of ['file:///private/test.html','http://127.0.0.1:4177/',publicAtlas,'https://test.example/atlas.html?private=1']){
   for(const path of ['study/wrist/R/54/1','study/pulmonary/L/25/0','image/qi','observe/noon','shot/relation/G31/auto/500']){
     const hash='#scene/1/'+path
     const target=shareTarget(hash,receiverPolicy(origin))
     assert.equal(target.url,publicAtlas+hash)
     assert.equal(target.reduced,false)
     const legacy=shareTarget(hash,receiverPolicy(origin,'legacy'))
     assert(legacy.reduced)
     assert.equal(legacy.original,hash)
   }
 }
})
