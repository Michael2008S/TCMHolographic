import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'

const repoRoot=fileURLToPath(new URL('..',import.meta.url))
const result=await build({
 entryPoints:['src/guideUI.js'],
 absWorkingDir:repoRoot,
 bundle:true,
 write:false,
 format:'esm',
 platform:'node',
 loader:{'.css':'text'},
 logLevel:'silent'
})
const modUrl='data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64')
const {classifyTraceEvent,formatCueEvidence,describeTailError}=await import(modUrl)

test('classifyTraceEvent maps all supported trace event kinds accurately',()=>{
 assert.deepEqual(classifyTraceEvent({tool:'agent_step',state:'ok'}),{kind:'model',badge:'模型决策'})
 assert.deepEqual(classifyTraceEvent({tool:'write_script',state:'ok'}),{kind:'script',badge:'模型组稿'})
 assert.deepEqual(classifyTraceEvent({tool:'revise_plan',state:'ok'}),{kind:'retry',badge:'重排修正'})
 assert.deepEqual(classifyTraceEvent({tool:'agent_step',state:'retry'}),{kind:'retry',badge:'重排修正'})
 assert.deepEqual(classifyTraceEvent({tool:'fallback',state:'local'}),{kind:'fallback',badge:'本机回退'})
 assert.deepEqual(classifyTraceEvent({tool:'write_script',state:'local'}),{kind:'fallback',badge:'本机回退'})
 assert.deepEqual(classifyTraceEvent({tool:'narrow_scope',state:'ok'}),{kind:'narrow',badge:'缩小范围'})
 assert.deepEqual(classifyTraceEvent({tool:'find_scene',state:'narrow'}),{kind:'narrow',badge:'缩小范围'})
 assert.deepEqual(classifyTraceEvent({tool:'search_classics',state:'text_only'}),{kind:'narrow',badge:'缩小范围'})
 assert.deepEqual(classifyTraceEvent({tool:'agent_step',state:'error'}),{kind:'error',badge:'异常'})
 assert.deepEqual(classifyTraceEvent({tool:'verify_evidence',state:'ok'}),{kind:'local',badge:'本机规则'})
 assert.deepEqual(classifyTraceEvent({tool:'search_classics',state:'ok'}),{kind:'local',badge:'本机规则'})
 assert.deepEqual(classifyTraceEvent({}),{kind:'local',badge:'本机规则'})
 assert.deepEqual(classifyTraceEvent(null),{kind:'local',badge:'本机规则'})
})

test('formatCueEvidence formats legacy citation object without fabricating fields',()=>{
 const legacy={
   id:'w1',
   quote:'從腕後直出次指內廉',
   ref:'《灵枢·经脉》',
   edition:'整理稿',
   revision:'rev-1',
   url:'https://example.org/w1',
   plain:'从腕后直出到食指内侧',
   relation:'原文叙述分支走向'
 }
 const row={
   proof:[{type:'现代解剖',label:'BodyParts3D 4.0 · 手骨'}]
 }
 const out=formatCueEvidence(legacy,row,'zh-CN')
 assert.equal(out.hasCitation,true)
 assert.equal(out.isStructured,false)
 assert.equal(out.reviewStatus,'待专业复核')
 assert.equal(out.items.length,2)
 assert.equal(out.items[0].category,'原典')
 assert.equal(out.items[0].id,'w1')
 assert.equal(out.items[0].quote,'從腕後直出次指內廉')
 assert.equal(out.items[0].edition,'整理稿')
 assert.equal(out.items[0].revision,'rev-1')
 assert.equal(out.items[0].url,'https://example.org/w1')
 assert.equal(out.items[0].note,'原文叙述分支走向')
 assert.equal(out.items[1].category,'编者解释')
 assert.equal(out.items[1].note,'从腕后直出到食指内侧')
 assert.equal(out.proofs.length,1)
 assert.equal(out.proofs[0].type,'现代解剖')
 assert.match(out.proofs[0].label,/BodyParts3D/)
})

test('formatCueEvidence formats C3b structured items from cueEv and sourceResult.evidence',()=>{
 const cueEv={
   review:'待专业复核',
   items:[
     {category:'原典',id:'w1',quote:'從腕後直出次指內廉',edition:'整理稿',revision:'rev-2',url:'https://example.org/w1'},
     {category:'graph',id:'R04',note:'腕后分出支脉'},
     {category:'modern',id:'FMA24921',note:'手骨参照'},
     {category:'question',id:'Q1',note:'分支走向哪一指？'}
   ]
 }
 const row={proof:[{type:'模型参照',label:'BodyParts3D 4.0'}]}
 const out=formatCueEvidence(null,row,'zh-CN',cueEv)
 assert.equal(out.hasCitation,true)
 assert.equal(out.isStructured,true)
 assert.equal(out.items.length,4)
 assert.deepEqual(out.items.map(it=>it.category),['原典','图谱关系','现代参照','引导提问'])
 assert.equal(out.items[0].revision,'rev-2')
 assert.equal(out.items[1].id,'R04')
 assert.equal(out.items[3].reviewStatus,'待专业复核')

 const viaSource=formatCueEvidence({evidence:cueEv},row,'en')
 assert.equal(viaSource.isStructured,true)
 assert.equal(viaSource.reviewStatus,'Pending specialist review')
 assert.deepEqual(viaSource.items.map(it=>it.category),['Primary text','Atlas relation','Modern reference','Guided prompt'])
 assert.equal(viaSource.proofs[0].type,'Model reference')
})

test('formatCueEvidence marks visual-only fallback without inventing a classical quote',()=>{
 const out=formatCueEvidence(null,{proof:[{type:'创作演示',label:'观络教学机位'}]},'zh-CN')
 assert.equal(out.hasCitation,false)
 assert.equal(out.isStructured,false)
 assert.equal(out.items.length,1)
 assert.equal(out.items[0].category,'图示观察')
 assert.equal(out.items[0].quote,'')
 assert.match(out.items[0].note,/非直接古籍引文/)
 assert.equal(out.reviewStatus,'待专业复核')
 assert.equal(out.proofs[0].type,'创作演示')
})

test('describeTailError maps legacy exact messages and C4 structured errors',()=>{
 const dup=describeTailError(Error('无法唯一匹配当前镜头'))
 assert.equal(dup.code,'duplicate_shot')
 assert.match(dup.reason,/重复/)
 assert.match(dup.hint,/整课/)
 assert.deepEqual(dup.options,[])

 const dur=describeTailError(Error('剩余镜头无法容纳该时长'))
 assert.equal(dur.code,'duration_out_of_range')
 assert.match(dur.reason,/4–20 秒/)

 const quiz=describeTailError(Error('测验缺少答案或回看目标'))
 assert.equal(quiz.code,'quiz_target_excluded')
 assert.match(quiz.reason,/互动题|回看目标/)

 const unknown=describeTailError(Error('自定义失败信息'))
 assert.equal(unknown.code,'unknown')
 assert.equal(unknown.reason,'自定义失败信息')

 const c4={
   code:'duration_out_of_range',
   reason:'当前剩余 2 镜无法分配 60 秒',
   hint:'请选择 8–40 秒或改用整课重排',
   options:[{label:'改为 30 秒',seconds:30},{label:'整课重排',whole:true}]
 }
 const mapped=describeTailError(c4)
 assert.equal(mapped.code,'duration_out_of_range')
 assert.equal(mapped.reason,'当前剩余 2 镜无法分配 60 秒')
 assert.equal(mapped.hint,'请选择 8–40 秒或改用整课重排')
 assert.equal(mapped.options.length,2)
 assert.equal(mapped.options[0].label,'改为 30 秒')
})
