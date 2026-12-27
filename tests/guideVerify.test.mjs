import test from 'node:test'
import assert from 'node:assert/strict'
import {parseTask} from '../src/guideTask.js'
import {runGuide} from '../src/guideRunner.js'
import {inspectGuide,verifyGuide} from '../src/guideVerify.js'
import {prepareDelivery,importGuide,guideReader} from '../src/guideDelivery.js'
import {reviseGuide} from '../src/guidePlayback.js'
import {scriptMaterials} from '../src/guideScript.js'
import {sources} from '../src/graphData.js'
import {queryKnowledge} from '../src/guideTools.js'
import {otherShotSources,localizeCueItem} from '../src/guideEvidence.js'

const frameHash='#scene/1/study/cage/L/31/0~hold.inhale'
const legacyV1='#guide/2/1/wrist/en/visitor/contrast/s1-210210210011/0/route%3ALU%3AL,5,-,-,-/point%3ALU10%3AL,6,-,-,w0/point%3ALU11%3AL,5,-,-,w0/fork%3ALU.hands%3AL,14,-,-,w1'
test('动态开场提问与本镜其余原文分列，补全关系出处时不混入邻镜或改写导览',()=>{
 const codes=[
   '#guide/2/1/wrist/zh-CN/visitor/contrast/s1-010211111201/0/route%3ALU%3AR,13,-,-,-/point%3ALU10%3AR,13,-,-,w0/point%3ALU11%3AR,14,-,-,w0/fork%3ALU.hands%3AR,20,-,-,w1',
   '#guide/2/1/digits/en/visitor/contrast/s1-011101/0/reading%3At1d0,17,-,-,t1d0/reading%3At1d2,13,-,-,t1d2'
 ]
 for(const code of codes){
   const d=importGuide(code)
   const first=d.rows[0],opening=first.cueEvidence[0]
   assert.deepEqual(opening.items.map(x=>x.kind),['question'])
   const extra=otherShotSources(first,opening)
   assert.deepEqual(extra.map(x=>x.id),d.task.topic==='digits'?['t1d0']:['w0','R03'])
   assert.ok(extra.every(x=>x.scope==='reference'&&x.review==='pending'))
   assert.equal(extra[0].quote,d.sources.find(x=>x.id===extra[0].id).quote)
   assert.deepEqual(otherShotSources(first,first.cueEvidence[1]),[])
   if(d.task.topic==='wrist'){
     const last=d.rows.at(-1)
     const supplements=otherShotSources(last,last.cueEvidence[0])
     assert.deepEqual(supplements.map(x=>x.id),['R03'])
     const primary=localizeCueItem(supplements[0],last,'en')
     assert.equal(primary.quote,'循魚際，出大指之端')
     assert.equal(primary.url,sources.GX.url)
     assert.match(primary.ref,/teaching guide/)
   }
   assert.equal(prepareDelivery(d).code,code)
   assert.deepEqual(opening.items.map(x=>x.kind),['question'])
 }
 const last=importGuide(legacyV1).rows.at(-1)
 for(const selected of last.cueEvidence){
   const all=selected.items.concat(otherShotSources(last,selected))
   assert.deepEqual(all.filter(x=>x.kind==='relation').map(x=>x.id).sort(),['R03','R04','R05'])
 }
})
const expectReject=(draft,code)=>{
  const res=inspectGuide(draft)
  assert.equal(res.ok,false,'expected inspectGuide to reject')
  assert.ok(res.issues.length>0,'expected at least one issue')
  if(code)assert.ok(res.issues.some(x=>x.code===code),`expected code ${code}, got ${JSON.stringify(res.issues)}`)
  assert.throws(()=>verifyGuide(draft),err=>{
    assert.equal(err.code,res.issues[0].code)
    assert.deepEqual(err.issues,res.issues)
    return true
  })
  assert.throws(()=>prepareDelivery(draft))
}

test('腕后旧码逐项核对主线和支脉、摘句与来源，不可通过草稿修改可信目录',async()=>{
 const old=importGuide(legacyV1)
 const expected=[
   ['graph/R03','GX','w0','循魚際，出大指之端'],
   ['graph/R04','CLASSIC','w1','從腕後直出次指內廉'],
   ['graph/R05','CLASSIC','w1','從腕後直出次指內廉']
 ]
 for(const d of [old,...await Promise.all(['zh-CN','zh-Hant','en'].map(lang=>runGuide(parseTask('60秒右腕后两线',{lang}))))]){
   const refs=d.rows.at(-1).proof.filter(p=>p.type==='图谱关系')
   assert.deepEqual(refs.map(p=>[p.key,p.source,p.citation,p.quote]),expected)
   for(const p of refs){
     assert.equal(p.url,sources[p.source].url)
     assert.equal(p.review,'pending')
     assert.equal(p.revision,d.sources.find(s=>s.id===p.citation).revision)
     assert.deepEqual(p.label.match(/R0[345]/g),[p.key.slice(6)])
   }
   assert.deepEqual(d.rows[0].proof.filter(p=>p.type==='图谱关系').map(p=>p.key),['graph/R03'])
   assert.ok(inspectGuide(d).ok)
 }
 assert.equal(prepareDelivery(old).code,legacyV1)
 for(const [field,value] of Object.entries({url:sources.GX.url,source:'GX',citation:'w0',quote:'循魚際，出大指之端',review:'approved',revision:'other',key:'graph/R03'})){
   const draft=importGuide(legacyV1)
   draft.rows.at(-1).proof.find(p=>p.key==='graph/R04')[field]=value
   expectReject(draft,'TAMPERED_PROOF')
 }
 for(const change of [{source:'GX'},{url:sources.GX.url},{review:'approved'}]){
   const d=await runGuide(parseTask('用30秒讲解右腕后两线'))
   Object.assign(d.relations.find(e=>e.id==='R04'),change)
   expectReject(d,'TAMPERED_RELATION')
   const canonical=queryKnowledge().find(e=>e.id==='R04')
   assert.equal(canonical.source,'CLASSIC')
   assert.equal(canonical.review,'pending')
   assert.equal(canonical.url,undefined)
   assert.equal(prepareDelivery(importGuide(legacyV1)).code,legacyV1)
 }
})

test('C3a: baseline.json 八类篡改在 verifyGuide 与 prepareDelivery 中全部被拦截',async()=>{
  const base=await runGuide(parseTask('用60秒讲解右腕后两线'))
  const cases=[
    ['ref','TAMPERED_CITATION',d=>{d.rows[1].citationData.ref='伪造出处'}],
    ['plain','TAMPERED_CITATION',d=>{d.rows[1].citationData.plain='伪造白话'}],
    ['proof','TAMPERED_PROOF',d=>{d.rows[0].proof[0].label='伪造图示'}],
    ['title','TAMPERED_TITLE',d=>{d.rows[0].title='伪造标题'}],
    ['relation','TAMPERED_CITATION',d=>{d.rows[1].citationData.relation='伪造关系'}],
    ['noQuiz','MISSING_QUIZ',d=>{d.quiz=null}],
    ['wrongAnswer','INVALID_QUIZ',d=>{d.quiz.answer=0}],
    ['cues','TAMPERED_SCRIPT',d=>{d.rows[0].cues=[[0,'伪造字幕']]}]
  ]
  for(const [name,code,mutate] of cases){
    const d=structuredClone(base)
    mutate(d)
    const res=inspectGuide(d)
    assert.equal(res.ok,false,`mutation ${name} should fail`)
    assert.ok(res.issues.some(x=>x.code===code),`mutation ${name} expected ${code}, got ${JSON.stringify(res.issues)}`)
    assert.throws(()=>verifyGuide(d),`verifyGuide should reject ${name}`)
    assert.throws(()=>prepareDelivery(d),`prepareDelivery should reject ${name}`)
  }
})

test('C3a: 同时篡改 sources 和 citationData、互换合法引文、伪造/重复 ID 均被拦截',async()=>{
  const wrist=await runGuide(parseTask('用60秒讲解右腕后两线'))
  // 1. Simultaneous tampering of sources AND citationData
  for(const field of ['quote','ref','plain','url','edition','revision','lang']){
    const d=structuredClone(wrist)
    const fake=field==='url'?'https://evil.example/x':'FAKE_'+field
    d.sources[0][field]=fake
    d.rows[1].citationData[field]=fake
    d.rows[2].citationData[field]=fake
    expectReject(d,'TAMPERED_SOURCE')
  }
  // 2. Swap real citations onto wrong wrist shots
  {
    const d=structuredClone(wrist)
    d.rows[1].citation='w1'
    d.rows[1].citationData=structuredClone(d.rows[3].citationData)
    expectReject(d,'TAMPERED_CITATION')
  }
  {
    const d=structuredClone(wrist)
    d.rows[0].citation='w0'
    d.rows[0].citationData=structuredClone(d.rows[1].citationData)
    expectReject(d,'TAMPERED_CITATION')
  }
  // 3. Swap real citation onto wrong digits shot
  const digits=await runGuide(parseTask('用30秒讲解两个大指'))
  {
    const d=structuredClone(digits)
    d.rows[0].citation='t1d2'
    d.rows[0].citationData=structuredClone(d.rows[1].citationData)
    expectReject(d,'TAMPERED_CITATION')
  }
  // 4. Forged / duplicate IDs in sources or relations
  {
    const d=structuredClone(wrist)
    d.sources.push(structuredClone(d.sources[0]))
    expectReject(d,'TAMPERED_SOURCE')
  }
  {
    const d=structuredClone(wrist)
    d.sources[0].id='fake_id'
    expectReject(d,'TAMPERED_SOURCE')
  }
  {
    const d=structuredClone(wrist)
    d.relations.push(structuredClone(d.relations[0]))
    expectReject(d,'TAMPERED_RELATION')
  }
  for(const field of ['from','to','relation','source','review','context']){
    const d=structuredClone(wrist)
    d.relations[0][field]='FORGED'
    expectReject(d,'TAMPERED_RELATION')
  }
  // 5. Invalid shot key on wrist
  {
    const d=structuredClone(wrist)
    d.rows[0].key='route:SP:R'
    d.rows[0].step={kind:'route',id:'SP',side:'R',seconds:d.rows[0].seconds}
    expectReject(d,'INVALID_SHOT')
  }
  // 6. Citation attached to breath or frame
  const breath=await runGuide(parseTask('用30秒讲解呼吸'))
  {
    const d=structuredClone(breath)
    d.rows[0].citation='w0'
    expectReject(d,'TAMPERED_CITATION')
  }
  const frame=await runGuide(parseTask('8秒讲解当前画面',{hash:frameHash}))
  {
    const d=structuredClone(frame)
    d.rows[0].citation='w0'
    expectReject(d,'TAMPERED_CITATION')
  }
})

test('C3a: 篡改 warning/origin/citationData/NaN/Infinity 时间戳/frame 测验/quiz 字段均被拦截',async()=>{
  const base=await runGuide(parseTask('用60秒讲解右腕后两线'))
  {
    const d=structuredClone(base)
    d.rows[0].warning='伪造警告'
    expectReject(d,'TAMPERED_WARNING')
  }
  {
    const d=structuredClone(base)
    d.rows[0].origin='伪造来源标签'
    expectReject(d,'TAMPERED_SCRIPT')
  }
  for(const field of ['edition','relation','url','revision','lang']){
    const d=structuredClone(base)
    d.rows[1].citationData[field]='TAMPERED'
    expectReject(d,'TAMPERED_CITATION')
  }
  for(const badT of [Number.NaN,Number.POSITIVE_INFINITY,Number.NEGATIVE_INFINITY,-0.1,1,1.5]){
    const d=structuredClone(base)
    d.rows[3].cues[1][0]=badT
    expectReject(d,'TAMPERED_SCRIPT')
  }
  {
    const d=structuredClone(base)
    d.rows[0].cues[0][0]=0.1
    expectReject(d,'TAMPERED_SCRIPT')
  }
  // Quiz prompt & choices mutation
  {
    const d=structuredClone(base)
    d.quiz.prompt='篡改的问题'
    expectReject(d,'INVALID_QUIZ')
  }
  {
    const d=structuredClone(base)
    d.quiz.choices[0]='篡改的选项'
    expectReject(d,'INVALID_QUIZ')
  }
  // Frame with quiz must reject; frame without quiz passes
  const frame=await runGuide(parseTask('8秒讲解当前画面',{hash:frameHash}))
  assert.equal(inspectGuide(frame).ok,true)
  assert.equal(inspectGuide(frame).status,'时长、镜头与来源已匹配 · 内容待专业复核')
  {
    const d=structuredClone(frame)
    d.quiz={prompt:'不应存在',choices:['A','B'],answer:0,target:d.rows[0].uid}
    expectReject(d,'INVALID_QUIZ')
  }
  // Basis without script
  {
    const d=structuredClone(base)
    d.rows[0].basis='route:LU:R'
    expectReject(d,'TAMPERED_SCRIPT')
  }
  // Invalid task
  {
    const d=structuredClone(base)
    d.task.side='X'
    expectReject(d,'INVALID_TASK')
  }
  {
    const d=structuredClone(base)
    d.task.audience='alien'
    expectReject(d,'INVALID_TASK')
  }
  {
    const d=structuredClone(base)
    d.task.lang='fr'
    expectReject(d,'INVALID_TASK')
  }
  {
    const d=structuredClone(base)
    d.task.seconds=60.5
    expectReject(d,'INVALID_DURATION')
  }
  // Duplicate uid
  {
    const d=structuredClone(base)
    d.rows[1].uid=d.rows[0].uid
    expectReject(d,'DUPLICATE_UID')
  }
})

test('C3a: 全部合法场景通过校验（三语×四主题、85s/110s 腕后、overview/contrast、s1、换侧、短尾、v1 与读本）',async()=>{
  const expectedStatus='时长、镜头与来源已匹配 · 内容待专业复核'
  const matrix=[
    ['wrist',[20,30,60,85,110],'讲解右腕后两线'],
    ['digits',[20,30,40],'两个大指'],
    ['breath',[20,30,120],'小学生呼吸'],
    ['frame',[4,8,20],'当前画面']
  ]
  for(const lang of ['zh-CN','zh-Hant','en']){
    for(const [topic,durations,prompt] of matrix){
      for(const seconds of durations){
        const q=topic==='frame'?`${seconds}秒讲解当前画面`:`用${seconds}秒讲解${prompt}`
        const task=parseTask(q,{lang,hash:frameHash})
        const d=await runGuide(task)
        if(topic==='wrist'&&seconds===85){
          assert.equal(d.rows.length,5)
          assert.equal(d.rows[4].key,'belongs:G83:R')
          assert.equal(d.rows[4].citation,undefined)
        }
        if(topic==='wrist'&&seconds===110){
          assert.equal(d.rows.length,6)
          assert.equal(d.rows[4].key,'belongs:G83:R')
          assert.equal(d.rows[5].key,'route:LI:R')
          assert.equal(d.rows[5].citation,undefined)
        }
        const res=inspectGuide(d)
        assert.equal(res.ok,true,`${lang} ${topic} ${seconds}: ${JSON.stringify(res.issues)}`)
        assert.equal(res.status,expectedStatus)
        assert.equal(verifyGuide(d),expectedStatus)
        const {code,received}=prepareDelivery(d)
        assert.equal(inspectGuide(received).ok,true)
        assert.ok(guideReader(code).includes('<!doctype html>'))
      }
    }
  }
  // Both overview and contrast wrist quiz focuses + side switch
  for(const focus of ['overview','contrast']){
    const d=await runGuide(parseTask('用60秒讲解右腕后两线'),{
      decide:x=>x.pending.length?{tools:x.pending}:{durations:[13,13,14,20],focus}
    })
    assert.equal(verifyGuide(d),expectedStatus)
    const left=await reviseGuide(d,{side:'L'})
    assert.equal(verifyGuide(left),expectedStatus)
    assert.equal(prepareDelivery(left).received.task.side,'L')
  }
  // s1 dynamic script + side switch
  const base=await runGuide(parseTask('用60秒讲解右腕后两线'))
  const s1=await runGuide(base.task,{
    decide:x=>x.pending.length?{tools:x.pending}:{durations:base.rows.map(r=>r.seconds),focus:'contrast'},
    write:({narrate})=>({script:scriptMaterials(importGuide(narrate)).map(m=>m.choices[0]).join('')})
  })
  assert.ok(s1.script)
  assert.equal(verifyGuide(s1),expectedStatus)
  const s1Left=await reviseGuide(s1,{side:'L'})
  assert.equal(verifyGuide(s1Left),expectedStatus)
  // 2-shot wrist 12s & 30s tails
  for(const seconds of [12,30]){
    const tail=await reviseGuide(base,{lang:'en',seconds},2)
    assert.equal(tail.rows.length,2)
    assert.equal(verifyGuide(tail),expectedStatus)
    assert.equal(prepareDelivery(tail).received.task.seconds,seconds)
  }
  // Historical v1 URL
  const v1=importGuide(legacyV1)
  assert.equal(verifyGuide(v1),expectedStatus)
  assert.ok(guideReader(legacyV1).includes('<!doctype html>'))
})

test('C3b: cueEvidence 篡改被 verifyGuide (TAMPERED_CUE_EVIDENCE) 与 prepareDelivery 拦截且回读一致',async()=>{
  const base=await runGuide(parseTask('用60秒讲解右腕后两线'))
  const {received}=prepareDelivery(base)
  assert.deepEqual(received.rows.map(r=>r.cueEvidence),base.rows.map(r=>r.cueEvidence))
  const mutations=[
    d=>{d.rows[3].cueEvidence[2].items.pop()},
    d=>{d.rows[3].cueEvidence[2].hasClassic=false},
    d=>{d.rows[3].cueEvidence[2].reviewStatus='approved'},
    d=>{d.rows[3].cueEvidence[2].items[0].quote='伪造原句'},
    d=>{d.rows[0].cueEvidence=undefined}
  ]
  for(const mutate of mutations){
    const d=structuredClone(base)
    mutate(d)
    expectReject(d,'TAMPERED_CUE_EVIDENCE')
  }
})
