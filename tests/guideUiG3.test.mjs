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
const {classifyTraceEvent,formatCueEvidence,renderConfirmEdit,describeTailError,resolveTailOption,isNonShareableOutcome,renderOutcomePanel}=await import(modUrl)
const {parseTask}=await import('../src/guideTask.js')
const {runGuide}=await import('../src/guideRunner.js')
const {tourIntent,reviseGuide,cueEvidence}=await import('../src/guidePlayback.js')
const {sources}=await import('../src/graphData.js')

test('英文逐句出处只列当前讲到的关系，提供原句、校勘状态、文字版本和各自的来源',async()=>{
 const d=await runGuide(parseTask('用60秒讲解右腕后两线',{lang:'en'}))
 for(const [index,t,ids] of [[0,.3,['R03']],[3,0,['R03']],[3,.6,['R04','R05']],[3,.9,[]]]){
   const ev=cueEvidence(d,index,t)
   const before=structuredClone(ev)
   const formatted=formatCueEvidence(null,d.rows[index],'en',ev)
   assert.deepEqual(ev,before)
   const classic=formatted.items.find(it=>it.kind==='primary')
   assert.equal(classic.revision,'4.31 / 1')
   assert.equal(classic.edition,'Zhongyi Dianji transcription')
   assert.match(classic.note,/punctuation and inline notes/)
   const graph=formatted.items.filter(it=>it.kind==='graph')
   assert.deepEqual(graph.map(g=>g.id),ids)
   for(const item of graph){
     const main=item.id==='R03'
     assert.equal(item.url,sources[main?'GX':'CLASSIC'].url)
     assert.match(item.ref,main?/teaching guide/:/page unverified/)
     assert.equal(item.quote,main?'循魚際，出大指之端':'從腕後直出次指內廉')
     assert.match(item.note,main?/char 70/:/char 84/)
     assert.equal(item.reviewStatus,'Pending specialist review')
   }
 }
})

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

test('resolveTailOption handles opt.from, opt.prompt, opt.seconds and skips whole/empty',()=>{
 assert.equal(resolveTailOption(null,{lang:'en',seconds:30}),null)
 assert.equal(resolveTailOption({label:'整课重排',whole:true},{lang:'en',seconds:30}),null)
 assert.deepEqual(
   resolveTailOption({label:'从第 2 镜起重排',from:1,seconds:20},{lang:'en',seconds:30}),
   {kind:'revise_from',from:1,edit:{lang:'en',seconds:20}}
 )
 assert.deepEqual(
   resolveTailOption({label:'从第 1 镜起',from:0},{lang:'zh-Hant',seconds:40}),
   {kind:'revise_from',from:0,edit:{lang:'zh-Hant',seconds:40}}
 )
 assert.deepEqual(
   resolveTailOption({label:'改为英文 30 秒',seconds:30,lang:'en'},{lang:'zh-CN',seconds:60}),
   {kind:'prompt',prompt:'改成英文，压缩到30秒'}
 )
 assert.deepEqual(
   resolveTailOption({label:'自定义指令',prompt:'整课改为英文，压缩到45秒'},{}),
   {kind:'prompt',prompt:'整课改为英文，压缩到45秒'}
 )
})

test('classifyTraceEvent maps C5 gap, confirm, stopped, recheck_edition, switch_topic and check_evidence',()=>{
 assert.deepEqual(classifyTraceEvent({tool:'check_evidence',state:'ok'}),{kind:'local',badge:'核验依据'})
 assert.deepEqual(classifyTraceEvent({tool:'check_evidence',state:'gap'}),{kind:'fallback',badge:'依据缺口'})
 assert.deepEqual(classifyTraceEvent({tool:'recheck_edition',state:'ok'}),{kind:'retry',badge:'复核版本'})
 assert.deepEqual(classifyTraceEvent({tool:'recheck_edition',state:'confirm'}),{kind:'retry',badge:'待确认'})
 assert.deepEqual(classifyTraceEvent({tool:'switch_topic',state:'ok'}),{kind:'narrow',badge:'切换主题'})
 assert.deepEqual(classifyTraceEvent({tool:'stop_safe',state:'ok'}),{kind:'error',badge:'安全中止'})
 assert.deepEqual(classifyTraceEvent({tool:'verify_evidence',state:'stopped'}),{kind:'error',badge:'安全中止'})
})

test('renderOutcomePanel renders C5 non-shareable outcomes with zero #guidePlay/#guideExport and handles suggestedTopics',()=>{
 const makeEl=tag=>({
   tagName:tag.toUpperCase(),
   id:'',
   className:'',
   textContent:'',
   dataset:{},
   attrs:{},
   children:[],
   type:'',
   onclick:null,
   setAttribute(k,v){this.attrs[k]=String(v)},
   append(...nodes){this.children.push(...nodes)}
 })
 const prevDoc=globalThis.document
 globalThis.document={createElement:makeEl}
 const collect=node=>{
   const all=[node]
   for(const ch of node.children||[])all.push(...collect(ch))
   return all
 }
 try{
   assert.equal(isNonShareableOutcome({outcome:'text_only'}),true)
   assert.equal(isNonShareableOutcome({outcome:'switch_topic'}),true)
   assert.equal(isNonShareableOutcome({outcome:'stopped'}),true)
   assert.equal(isNonShareableOutcome({outcome:'ok',shareable:false}),true)
   assert.equal(isNonShareableOutcome({outcome:'ok',shareable:true}),false)

   // text_only
   const host1=makeEl('section')
   renderOutcomePanel(host1,{outcome:'text_only',gap:{reason:'缺少复核坐标'}},'zh-CN')
   const all1=collect(host1)
   assert.equal(host1.children[0].dataset.guideOutcome,'text_only')
   assert.ok(!all1.some(n=>n.id==='guidePlay'||n.id==='guideExport'))
   assert.ok(all1.some(n=>n.textContent==='缺少复核坐标'))

   // switch_topic with clickable suggestedTopics
   const chosen=[]
   const host2=makeEl('section')
   renderOutcomePanel(host2,{
     outcome:'switch_topic',
     suggestedTopics:['breath',{topic:'wrist',label:'腕后两线'}],
     gap:{reason:'主题超出范围'}
   },'en',item=>chosen.push(item))
   const all2=collect(host2)
   assert.equal(host2.children[0].dataset.guideOutcome,'switch_topic')
   assert.ok(!all2.some(n=>n.id==='guidePlay'||n.id==='guideExport'))
   const topicBtns=all2.filter(n=>n.dataset?.suggestedTopic)
   assert.equal(topicBtns.length,2)
   assert.equal(topicBtns[0].dataset.suggestedTopic,'breath')
   assert.equal(topicBtns[0].textContent,'Diaphragm & breathing')
   topicBtns[1].onclick()
   assert.deepEqual(chosen,[{topic:'wrist',label:'腕后两线'}])

   // stopped with faultInjected
   const host3=makeEl('section')
   renderOutcomePanel(host3,{
     outcome:'stopped',
     gap:{reason:'版本哈希不一致',faultInjected:true,hint:'仅作演练测试'}
   },'en')
   const all3=collect(host3)
   assert.equal(host3.children[0].dataset.guideOutcome,'stopped')
   assert.ok(!all3.some(n=>n.id==='guidePlay'||n.id==='guideExport'))
   const fault=all3.find(n=>n.dataset?.faultInjected==='true')
   assert.ok(fault)
   assert.equal(fault.textContent,'Fault-injected drill')
   assert.ok(all3.some(n=>n.textContent==='版本哈希不一致'))
 }finally{
   globalThis.document=prevDoc
 }
})

test('renderConfirmEdit renders unsupported & preserved badges without auto-executing',()=>{
 const makeEl=tag=>({
   tagName:tag.toUpperCase(),
   id:'',
   className:'',
   textContent:'',
   dataset:{},
   attrs:{},
   children:[],
   type:'',
   onclick:null,
   setAttribute(k,v){this.attrs[k]=String(v)},
   append(...nodes){this.children.push(...nodes)},
   replaceChildren(...nodes){this.children=[...nodes]}
 })
 const prevDoc=globalThis.document
 globalThis.document={createElement:makeEl}
 const collect=node=>{
   const all=[node]
   for(const ch of node.children||[])all.push(...collect(ch))
   return all
 }
 try{
   const intent=tourIntent('改成 30 秒英文，先看食指，保留出处。')
   assert.equal(intent.op,'confirm_edit')
   const reply=makeEl('div')
   const confirmed=[]
   let kept=0
   const box=renderConfirmEdit(reply,intent,{
     onConfirm:p=>confirmed.push(p),
     onKeep:()=>{kept++}
   })
   assert.equal(box.id,'turnConfirmEdit')
   const all=collect(reply)
   assert.ok(all.some(n=>n.textContent===intent.issue))
   assert.ok(all.some(n=>n.textContent.includes('先看食指')&&n.textContent.includes('暂不支持')))
   assert.ok(all.some(n=>n.textContent.includes('保留')&&n.textContent.includes('全部出处')))
   // Never auto-execute on render
   assert.deepEqual(confirmed,[])
   assert.equal(kept,0)
   const proceed=all.find(n=>n.dataset?.confirmEditProceed==='')
   const keep=all.find(n=>n.dataset?.confirmEditKeep==='')
   assert.ok(proceed&&keep)
   assert.equal(proceed.textContent,'按规范顺序继续改稿')
   assert.equal(keep.textContent,'保留原稿')
   proceed.onclick()
   assert.deepEqual(confirmed,[intent.confirmPrompt])
   assert.equal(kept,0)
   keep.onclick()
   assert.equal(kept,1)

   // Works when preserved is empty
   const reply2=makeEl('div')
   renderConfirmEdit(reply2,{...intent,preserved:[]},{})
   const all2=collect(reply2)
   assert.ok(!all2.some(n=>n.dataset?.confirmPreserved))
 }finally{
   globalThis.document=prevDoc
 }
})

test('real C4 reviseGuide quiz_target_excluded flows through describeTailError and resolveTailOption to 4-shot preview',async()=>{
 const breath=await runGuide(parseTask('给小学生制作一段通俗的呼吸过程讲解。'))
 assert.equal(breath.rows.length,6)
 assert.equal(breath.rows[3].key,'solo:cage.31')
 const intent=tourIntent('剩下的改成英文')
 assert.deepEqual(intent,{op:'edit',lang:'en',seconds:undefined,whole:false})
 let caught=null
 try{
   await reviseGuide(breath,intent,3)
 }catch(e){
   caught=e
 }
 assert.ok(caught,'expected C4 quiz_target_excluded error at shot 4')
 const info=describeTailError(caught)
 assert.equal(info.code,'quiz_target_excluded')
 assert.match(info.reason,/回看目标/)
 const startOpt=info.options.find(o=>o.label==='从第 3 镜起')
 assert.ok(startOpt,'expected 从第 3 镜起 option')
 const resolved=resolveTailOption(startOpt,intent)
 assert.deepEqual(resolved,{kind:'revise_from',from:2,edit:{lang:'en',seconds:20}})
 const next=await reviseGuide(breath,resolved.edit,resolved.from)
 assert.equal(next.from,2)
 assert.equal(next.rows.length,4)
 assert.equal(next.task.lang,'en')
 assert.equal(next.task.seconds,20)
})

test('formatCueEvidence handles real C3b kind:classic and reviewStatus:pending, and renderOutcomePanel humanizes real middle draft',async()=>{
 const hk=await runGuide({...parseTask('给第一次来香港中医文化展的游客做一段 60 秒繁体中文导览。为什么手太阴肺经的文字同时提到大指和次指？最后让观众自己找一次。'),side:'R'})
 const ev=cueEvidence(hk,3,0.6)
 const formatted=formatCueEvidence(null,hk.rows[3],'zh-Hant',ev)
 assert.equal(formatted.hasCitation,true)
 assert.equal(formatted.reviewStatus,'待專業複核')
 const classic=formatted.items.find(it=>it.quote==='從腕後直出次指內廉')
 assert.ok(classic)
 assert.equal(classic.kind,'primary')
 assert.equal(classic.category,'原典')

 const makeEl=tag=>({
   tagName:tag.toUpperCase(),id:'',className:'',textContent:'',dataset:{},attrs:{},children:[],type:'',onclick:null,
   setAttribute(k,v){this.attrs[k]=String(v)},append(...nodes){this.children.push(...nodes)}
 })
 const prevDoc=globalThis.document
 globalThis.document={createElement:makeEl}
 try{
   const middle=await runGuide(parseTask('请在人体模型上精确标出中焦的位置。'))
   const host=makeEl('section')
   renderOutcomePanel(host,middle,'zh-CN')
   const texts=host.children[0].children.map(n=>n.textContent)
   assert.ok(!texts.includes('missing_scene'),'should display human notice instead of raw gap code')
   assert.equal(texts.filter(t=>t===middle.notice).length,1,'should not duplicate notice/detail')
 }finally{
   globalThis.document=prevDoc
 }
})
