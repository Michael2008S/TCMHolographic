import test from 'node:test'
import assert from 'node:assert/strict'
import {chat} from '../tools/chat.mjs'
import {atlasFact,checked,guard,greeting,retrieve,views,library} from '../src/chatKnowledge.js'
import {channels} from '../src/routes.js'
const input={entry:'pocket',question:'想知道肺经有哪些穴位？',history:[],scene:'none',consent:true}
const answer={scene:'atlas-LU',lines:['图谱收录了中府等穴位。'],refs:['atlas-LU']}
test('问候在三个入口直接处理，含隐私或个人诊疗的文字不发给模型',async()=>{
 for(const q of ['你好！','您好','你能做什么？','hi'])assert(greeting(q),q)
 let count=0
 for(const q of ['我失眠吃什么药','我叫张三','139 0000 0000','sk-example000','给我开方','胸痛','a'.repeat(161)]){
   assert(guard(q),q)
   await assert.rejects(chat({...input,question:q},()=>count++))
 }
 assert.equal(count,0)
})
test('无授权、异常场景、超长历史或伪造来源在调用前拦截',async()=>{
 let count=0
 for(const patch of [{entry:'bad'},{consent:false},{scene:'__proto__'},{history:[{question:'你好',...answer,refs:['fake']}]},{history:Array(4).fill({question:'你好',...answer})}]){
   await assert.rejects(chat({...input,...patch},()=>count++))
 }
 assert.equal(count,0)
})
test('只发送三个入口需要的字段，拒绝远程命令和无关引用',async()=>{
 assert.deepEqual(await chat({...input,personal:'secret'},async (opts,{messages})=>{
   assert.deepEqual(opts,{provider:'deepseek',consent:true})
   assert(!JSON.stringify(messages).includes('secret'))
   assert.deepEqual(Object.keys(JSON.parse(messages[1].content)).sort(),['entry','history','passages','question','scene'])
   return {...answer,html:'<script>'}
 }),answer)
 for(const patch of [{scene:'__proto__'},{scene:'atlas-LI'},{refs:[]},{refs:['light'],scene:'light'},{lines:['你患有疾病。']},{lines:['<script>']},{lines:['https://example.org']}])assert.throws(()=>checked({...answer,...patch},retrieve(input)))
})
test('十四条经脉及穴位可定位，指代追问可读取眼前的心脏和上轮经脉',()=>{
 for(const r of Object.values(channels)){
   assert.equal(views['atlas-'+r.id].target,r.id)
   for(const {id} of r.points)assert.equal(views['atlas-'+id].target,id)
 }
 assert(retrieve({question:'它和哪条经相关？',scene:'atlas-heart'}).some(p=>p.text.includes('手少阴心经 → 属 → 心')))
 assert(retrieve({question:'那它的终点呢？',history:[answer]}).some(p=>p.title==='少商'))
 assert(retrieve({question:'它属于哪条经？',scene:'atlas-LU1'}).some(p=>p.id==='atlas-LU'))
 for(const card of Object.values(library))assert(card.scene==='none'||views[card.scene])
})
test('所有经脉及穴位均可按名称、完整编号查表，返回的结果能用于下一轮',()=>{
 for(const route of Object.values(channels)){
  const result=atlasFact(route.name+'有哪些穴位？')
  checked(result)
  assert(result.lines[0].includes(' '+route.points.length+' 个穴位'))
  for(const [i,point] of route.points.entries()){
   assert(result.lines.slice(1).join('').includes(point.name))
   assert(atlasFact('它的第'+(i+1)+'个穴位是什么？',result.scene).lines[0].includes(point.name))
   for(const name of [point.id,point.name]){
    const question=name+'属于哪条经？'
    const a=atlasFact(question)
    assert.equal(a?.scene,'atlas-'+point.id,question)
    assert(checked(a).lines[0].includes(route.name))
    assert.equal(retrieve({question,scene:'atlas-LU'})[0]?.id,a.scene,question)
   }
  }
 }
 assert.match(atlasFact('中府穴属于哪条经').lines[0],/肺经/)
 assert.match(atlasFact('那它的第十个穴位是什么？','atlas-LU').lines[0],/鱼际/)
 assert.equal(atlasFact('肺经有哪些穴位，分别有什么作用？'),undefined)
})
test('显式切换主题优先于画面和上轮，口语前缀不影响科普提问与安全拦截',async()=>{
 const history=[{question:'肺经',...answer}]
 const ids=retrieve({question:'胃经终点在哪里？',history,scene:'atlas-LU'}).map(p=>p.id)
 assert.equal(ids[0],'atlas-ST')
 assert(ids.includes('atlas-ST45'))
 assert(!ids.includes('atlas-LU11'))
 assert.equal(guard('能给我介绍一下肺经吗？'),undefined)
 assert(guard('给我开药'))
 assert.equal(retrieve({question:'五行是什么？'})[0].id,'overview-five')
 assert.equal(retrieve({question:'十二正经有哪些？'})[0].id,'overview-routes')
 assert.deepEqual(await chat({...input,history,scene:'atlas-LU',question:'地球绕太阳一周多久？'},()=>assert.fail('无关问题不应请求云端')),{insufficient:true})
})
