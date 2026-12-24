import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {tourIntent,reviseGuide,cueSource} from '../src/guidePlayback.js'
import {runGuide} from '../src/guideRunner.js'

test('真实插问、复合改稿和时长边界',()=>{
 assert.equal(tourIntent('等一下，我没看清楚手腕这里。').op,'focus')
 assert.deepEqual(tourIntent('换到左手，从背面看。'),{op:'side',side:'L',view:'rear'})
 assert.equal(tourIntent('这段话出自哪里？').op,'source')
 assert.deepEqual(tourIntent('改成英文，压缩到30秒。'),{op:'edit',lang:'en',seconds:30,whole:false})
 assert.equal(tourIntent('把刚才的内容发给朋友。').op,'share')
 assert.ok(tourIntent('改成英文，压缩到30秒。顺便给我开药').issue)
 assert.ok(tourIntent('改成英文，压缩到3秒。').issue)
 assert.equal(tourIntent('继续'),undefined)
})
test('当前句取证，换侧重编，整课和剩余分开，原稿不变',async()=>{
 const d=await runGuide(parseTask('用一分钟讲解右腕后两线'))
 assert.equal(cueSource(d,3,.23).id,'w0')
 assert.equal(cueSource(d,3,.6).id,'w1')
 const left=await reviseGuide(d,{side:'L'})
 assert.ok(left.rows.every(r=>r.step.side==='L'))
 const edit={lang:'en',seconds:30}
 const en=await reviseGuide(left,edit)
 assert.deepEqual(en.rows.map(r=>r.seconds),[7,8,7,8])
 assert.equal(en.rows.flatMap(r=>r.cues.map(c=>c[1])).join(' ').match(/[a-z0-9]+/gi).length,50)
 assert.equal(d.task.lang,'zh-CN')
 assert.equal(d.rows[0].step.side,'R')
 assert.equal(d.rows[0].seconds,15)
 const tail=await reviseGuide(left,edit,2)
 assert.deepEqual(tail.rows.map(r=>r.seconds),[15,15])
 assert.equal(tail.quiz.target,tail.rows[1].uid)
 await assert.rejects(reviseGuide(left,edit,3),/无法容纳/)
})
import {playbackClock} from '../src/guidePlayback.js'
test('播放计时排除停顿并标记中途进入、跳转和讲解状态',()=>{
 let t=0
 const clock=playbackClock(()=>t)
 clock.resume()
 t=1000;clock.pause()
 t=20000;clock.pause()
 clock.seek();clock.audio();clock.resume()
 t=22000;clock.resume()
 t=23000
 assert.deepEqual(clock.finish(),{continuous:false,activeMs:4000,soundRequested:true})
})
