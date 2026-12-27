import {createHash} from 'node:crypto'
import test from 'node:test'
import assert from 'node:assert/strict'
import {runGuide} from '../src/guideRunner.js'
import {prepareDelivery,importGuide,guideReader,publicGuide,rapidGuide} from '../src/guideDelivery.js'
import {parseTask} from '../src/guideTask.js'
import {publicAtlas} from '../src/shareLink.js'
import {reviseGuide} from '../src/guidePlayback.js'
import {quizCaptions} from '../src/guideQuiz.js'

test('英文成人题在原文旁展示等量的线型或段落提示，离线回看与判分保持原样',async()=>{
 for(const [text,expected] of [
   ['右腕后两线',['Solid gold line','Dashed teal line']],
   ['手大指和足大指',['Passage 1 · Spleen channel','Passage 2 · Lung channel']]
 ]){
   const draft=await runGuide(parseTask(text,{lang:'en'}))
   const {code,received}=prepareDelivery(draft)
   const {task,quiz,rows}=received
   const before=structuredClone(quiz)
   assert.deepEqual(quizCaptions(task,quiz),expected)
   assert.doesNotMatch(expected.join(' '),/index|finger|thumb|toe|foot|hand|branch|correct/i)
   assert.deepEqual(quizCaptions(task,{choices:quiz.choices,answer:1-quiz.answer}),expected)
   assert.deepEqual(quizCaptions(task,{choices:[quiz.choices[0],'未知']}),[])
   assert.deepEqual(quizCaptions(task,{choices:[quiz.choices[0],quiz.choices[0]]}),[])
   assert.deepEqual(quizCaptions({...task,lang:'zh-Hant'},quiz),[])
   const reader=guideReader(code)
   const target=rows.findIndex(r=>r.uid===quiz.target)+1
   assert.ok(target>0)
   const items=reader.match(/<details><summary><strong lang="en">.*?<\/details>/g)
   assert.equal(items.length,expected.length)
   for(const [i,choice] of quiz.choices.entries()){
     assert.ok(items[i].includes('<strong lang="en">'+expected[i]+'</strong><br><span lang="zh-Hant">'+choice+'</span>'))
     assert.ok(items[i].includes('href="#step-'+target+'"'))
     assert.ok(items[i].includes(i===quiz.answer?'<p>Correct':'<p>Check the passage'))
   }
   assert.deepEqual(quiz,before)
   assert.equal(prepareDelivery(received).code,code)
   const child=await runGuide({...task,audience:'child'})
   assert.deepEqual(quizCaptions(child.task,child.quiz),[])
 }
})

test('四类导览往返，不公开镜号、用户文字、暂停点、模型配置或答案记录',async()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(const q of ['用30秒讲解左腕后两线','两个大指','游客呼吸','当前画面']){
   const d=await runGuide(parseTask(q,{lang,hash:'#scene/1/study/cage/L/31/0~hold.inhale'}))
   d.rows[0].note='PRIVATE'
   d.rows[0].pauseAt=556
   d.task.input='PRIVATE'
   d.task.secret='PRIVATE'
   const {code,received,url}=prepareDelivery(d,'http://127.0.0.1/')
   assert.equal(url,publicGuide+code)
   assert.equal(importGuide(url).task.lang,lang)
   assert.throws(()=>importGuide(url.replace('michael2008s.github.io','invalid.example')))
   assert.throws(()=>importGuide(url.replace('#','?tracking=1#')))
   assert.equal(received.task.lang,lang)
   assert.deepEqual(received.trace.map(e=>e.tool),['verify_evidence'])
   assert.match(received.trace[0].detail,/重新核对/)
   assert.equal(received.rows[0].uid===d.rows[0].uid,false)
   assert.equal(received.quiz?.prompt,d.quiz?.prompt)
   const reader=guideReader(code)
   assert.ok(!reader.includes(d.rows[0].uid)&&!reader.includes('PRIVATE'))
   assert.ok(!reader.includes('<script'))
   if(d.quiz)assert.match(reader,/href="#step-/)
   assert.equal(prepareDelivery(d,publicAtlas).url,publicGuide+code)
 }
})
test('旧端不承诺完整接收，非法引用、重复参数和改写字幕阻止分享',async()=>{
 const d=await runGuide(parseTask('用60秒讲解右腕后两线'))
 const {code}=prepareDelivery(d)
 for(const invalid of [code+'?extra=1',code.replace('w0','w1'),code.replace('/2/1/','/2/4/'),code.replace('zh-CN','script'),code.replace('LU10','LU1')]){
   assert.throws(()=>importGuide(invalid))
 }
 const tail=await reviseGuide(d,{lang:'en',seconds:30},2)
 assert.equal(prepareDelivery(tail).received.rows.length,2)
 const shortTail=await reviseGuide(d,{lang:'en',seconds:12},2)
 const shortCode=prepareDelivery(shortTail)
 assert.deepEqual(shortCode.received.rows.map(r=>r.seconds),[6,6])
 assert.throws(()=>importGuide(shortCode.code.replace(',6,-,-,w0',',3,-,-,w0')))
 assert.throws(()=>importGuide(shortCode.code.replace(',6,-,-,w0',',21,-,-,w0')))
 d.rows[0].cues=[[0,'手动修改']]
 assert.throws(()=>prepareDelivery(d),err=>err.code==='TAMPERED_SCRIPT'&&/讲稿/.test(err.message))
})
test('C2: 历史 v1 分享编号继续正确解码',()=>{
 const legacy='#guide/2/1/wrist/en/visitor/contrast/s1-210210210011/0/route%3ALU%3AL,5,-,-,-/point%3ALU10%3AL,6,-,-,w0/point%3ALU11%3AL,5,-,-,w0/fork%3ALU.hands%3AL,14,-,-,w1'
 const decoded=importGuide(legacy)
 assert.deepEqual(decoded.task,{topic:'wrist',lang:'en',audience:'visitor',seconds:30,side:'L'})
 assert.deepEqual(decoded.rows.map(r=>[r.key,r.seconds]),[
  ['route:LU:L',5],['point:LU10:L',6],['point:LU11:L',5],['fork:LU.hands:L',14]
 ])
})

test('C4a: importGuide 规范模板后缀回读与篡改/非后缀/非法时长拦截',async()=>{
 // Breath 5-shot suffix of 30s template compressed to 20s
 const breath=await runGuide(parseTask('用30秒讲解呼吸'))
 const bTail20=await reviseGuide(breath,{lang:'en',seconds:20},1)
 const bCode20=prepareDelivery(bTail20).code
 assert.equal(importGuide(bCode20).rows.length,5)
 assert.equal(importGuide(bCode20).task.seconds,20)

 // Wrist 5-shot (90s template) & 6-shot (110s template) tails compressed to canonical/shorter durations
 const wrist90=await runGuide(parseTask('用90秒讲解右腕后两线'))
 const w90Tail=await reviseGuide(wrist90,{lang:'en',seconds:30},1)
 assert.equal(importGuide(prepareDelivery(w90Tail).code).rows.length,4)
 const wrist110=await runGuide(parseTask('用110秒讲解右腕后两线'))
 const w110Tail=await reviseGuide(wrist110,{lang:'en',seconds:40},1)
 assert.equal(importGuide(prepareDelivery(w110Tail).code).rows.length,5)

 // Digits canonical 30s template roundtrip
 const digits=await runGuide(parseTask('用30秒讲解两个大指'))
 assert.equal(importGuide(prepareDelivery(digits).code).rows.length,2)

 // Non-suffix (dropped middle shot) and tampered citation/duration must still throw
 const nonSuffix='#guide/2/1/breath/en/visitor/contrast/0/detail%3Acage.31,10,-,-,-/solo%3Acage.31,10,-,-,-'
 assert.throws(()=>importGuide(nonSuffix))
 assert.throws(()=>importGuide(bCode20.replace(',4,-,-,-',',3,-,-,-')))
 assert.throws(()=>importGuide(bCode20.replace(',4,-,-,-',',21,-,-,-')))
 assert.throws(()=>importGuide(prepareDelivery(w90Tail).code.replace('w0','w1')))
})

// Independent visible-data hashes from the d490860 guide-v1 decoder.
// A null entry means that decoder refused the code.
const v1Visible = [
 '1f8c44d9700592b51f241b84476235d540ed31bb628373cd3a154c3eadfa8bea', // zh-CN visitor wrist
 'ebd8286599e8543ec1bef41b101537f0c10e2b525cbe23fc65d326084087c07b', // zh-CN visitor breath
 '7e3d728cdf9b6c63e69f16719dacd988e70f2a7db8b8261579b70be9fff4674c', // zh-CN visitor digits
 '388eacb2fc2c59a6176e6e81539b306b0be835306f5cea2cdfa9be8844955026', // zh-CN visitor frame
 '1f8c44d9700592b51f241b84476235d540ed31bb628373cd3a154c3eadfa8bea', // zh-CN child wrist
 '5703ce4bd33dd5adb880b00600240c2d228dd220c7dc7efd8eed39907aba8e68', // zh-CN child breath
 '7e3d728cdf9b6c63e69f16719dacd988e70f2a7db8b8261579b70be9fff4674c', // zh-CN child digits
 '388eacb2fc2c59a6176e6e81539b306b0be835306f5cea2cdfa9be8844955026', // zh-CN child frame
 '5a398a35a3e50e1e215f15ad1f03126527890047ef8ff03928438e0237e97ba2', // zh-Hant visitor wrist
 '7111449df6b9a0b1dfb2eae3f298df26cba7c6f6286e4f9cad4dca7431805efa', // zh-Hant visitor breath
 '16cf6b236c633c19e688fff133e3cebc884237d7581eb7722fae000a8604f086', // zh-Hant visitor digits
 '647f61103346e8f00cbafc5dcdd49fd971757df8da6a52ef984e0357f932acdf', // zh-Hant visitor frame
 '5a398a35a3e50e1e215f15ad1f03126527890047ef8ff03928438e0237e97ba2', // zh-Hant child wrist
 'a2ecb5ed4080193f810ca5ed4efa893489bb488b9a03bbebcf5b030b3f34faaa', // zh-Hant child breath
 '16cf6b236c633c19e688fff133e3cebc884237d7581eb7722fae000a8604f086', // zh-Hant child digits
 '647f61103346e8f00cbafc5dcdd49fd971757df8da6a52ef984e0357f932acdf', // zh-Hant child frame
 '0a93051cf7f5a9b89f6d76d1eb0edd90ea77bf87a3e2a592338c605394a45ec9', // en visitor wrist
 '9eb4d97bec896a4171592985c932ecc98f31ea59706575a99e909c18c61fd095', // en visitor breath
 '8781f8f25bfb3eac91d507e1e870af6d1eb0a201c16fd506c6e834f2baaf6ee4', // en visitor digits
 '403bea228ea2170258357ea052dc0ed4ee4c2b39c72517466f1131f50bd9b3dd', // en visitor frame
 '0a93051cf7f5a9b89f6d76d1eb0edd90ea77bf87a3e2a592338c605394a45ec9', // en child wrist
 'a0fad6ac4534e27f0757149f94b934feab333d0d4361b89e52fee966a0a99d4e', // en child breath
 '8781f8f25bfb3eac91d507e1e870af6d1eb0a201c16fd506c6e834f2baaf6ee4', // en child digits
 '403bea228ea2170258357ea052dc0ed4ee4c2b39c72517466f1131f50bd9b3dd', // en child frame
 null, // {'q': '呼吸', 'seconds': 22, 'from': 2}
 null, // {'q': '呼吸', 'seconds': 20, 'from': 3}
 null, // {'q': '右腕后两线', 'seconds': 16, 'from': 3}
 '45c699bdc527ffcdd1c522353b40d53a00839c24d0d61d1225129611d97e9d21', // {'q': '右腕后两线', 'seconds': 30, 'from': 3}
]
function visible(d){
 const rows=d.rows
 return {keys:rows.map(r=>r.key),seconds:rows.map(r=>r.seconds),titles:rows.map(r=>r.title),
  cues:rows.map(r=>r.cues),quotes:rows.map(r=>r.citationData?.quote??null),
  quiz:d.quiz?.prompt,options:d.quiz?.choices,answer:d.quiz?.answer,
  target:rows.findIndex(r=>r.uid===d.quiz?.target)}
}

test('V2 Plus 和 V3 保真回读 28 例，含旧接收页无法还原的儿童和余段导览',async()=>{
 let i=0, legacyMatches=0
 function check(draft){
   const {code,url,received}=prepareDelivery(draft)
   const local=visible(importGuide(code))
   assert.deepEqual(local,visible(draft))
   assert.ok(guideReader(code).includes(received.rows[0].title))
   const matches=createHash('sha256').update(JSON.stringify(local)).digest('hex')===v1Visible[i++]
   assert.equal(url,publicGuide+code,JSON.stringify(draft.task))
   const options=prepareDelivery(draft).options
   assert.deepEqual(options.map(o=>o.url),[publicGuide+code,rapidGuide+code])
   for(const option of options)assert.deepEqual(visible(importGuide(option.url)),local)
   if(matches)legacyMatches++
 }
 for(const lang of ['zh-CN','zh-Hant','en'])for(const audience of ['visitor','child']){
   for(const q of ['右腕后两线','呼吸','手大指与足大指','当前画面']){
     const task={...parseTask(q,{hash:'#scene/1/study/cage/L/31/0~hold.inhale'}),lang,audience}
     check(await runGuide(task))
   }
 }
 for(const [q,seconds,from] of [['呼吸',22,1],['呼吸',20,2],['右腕后两线',16,2],['右腕后两线',30,2]]){
   check(await reviseGuide(await runGuide(parseTask(q)),{seconds,lang:'en'},from))
 }
 assert.equal(i,28)
 assert.equal(legacyMatches,16)
})

test('面向观众的腕部方向随换手、重排、余段、V3 扫码保留，旧稿与普通短课格式不变',async()=>{
 const base=await runGuide(parseTask('用60秒讲解右腕后两线'))
 const old=prepareDelivery(base).code
 for(const view of ['front','rear','side']){
   const left=await reviseGuide(base,{side:'L',view})
   const short=await reviseGuide(left,{lang:'en',seconds:30})
   const tail=await reviseGuide(left,{lang:'zh-Hant',seconds:16},2)
   for(const draft of [left,short,tail]){
     const {code,url}=prepareDelivery(draft)
     assert.ok(code.startsWith('#guide/3/1/wrist/'))
     assert.equal(url,rapidGuide+code)
     assert.deepEqual(prepareDelivery(draft).options,[{receiver:'fast',url}])
     assert.throws(()=>importGuide(publicGuide+code))
     for(const link of [code,url,rapidGuide+'index.html'+code]){
       const restored=importGuide(link)
       assert.equal(restored.task.wristView,view)
       assert.equal(restored.task.side,'L')
       assert.equal(restored.task.lang,draft.task.lang)
       assert.equal(restored.task.seconds,draft.task.seconds)
       assert.deepEqual(visible(restored),visible(draft))
     }
     for(const invalid of [url.replace('/3/1/','/2/1/'),url.replace('.'+view,''),
       url.replace('.'+view,'.random'),url.replace('.'+view,'.side.side'),
       url.replace('wrist','breath'),url.replace('guide-v3/','guide-v2/')]){
       assert.throws(()=>importGuide(invalid))
     }
   }
 }
 assert.equal(prepareDelivery(base).code,old)
 assert.ok(old.startsWith('#guide/2/1/'))
 assert.throws(()=>prepareDelivery({...base,task:{...base.task,wristView:'unknown'}}))
})

test('分享预览如实说明接收方式，绝不带入原问题、答案和播放位置',async()=>{
 const {deliveryPreview}=await import('../src/guideDelivery.js')
 for(const [topic,kind] of [['右腕后两线','mobile'],['90秒右腕后两线','atlas'],['小学生呼吸','mobile'],['两个大指','text'],['当前画面','atlas']]){
   const draft=await runGuide(parseTask(topic,{hash:'#scene/1/study/cage/L/31/0~hold.inhale'}))
   draft.task.input='PRIVATE'
   draft.rows[0].pauseAt=777
   for(const lang of ['zh-CN','zh-Hant','en']){
     const shown=deliveryPreview(draft,lang)
     assert.equal(shown.kind,kind)
     assert.ok(shown.summary.includes(String(draft.task.seconds)))
     assert.doesNotMatch(JSON.stringify(shown),/PRIVATE|777|undefined|answer/)
   }
 }
})
