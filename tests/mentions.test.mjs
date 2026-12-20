import test from 'node:test'
import assert from 'node:assert/strict'
import {Readable} from 'node:stream'
import {EventEmitter} from 'node:events'
import {createConsult} from '../tools/consult.mjs'
import {consultEvidence} from '../src/pocketSearch.js'
import {mentionCatalog,mentionByKey,mentionKinds,searchMentions,parseMentions,activeMention,insertMention,mentionNodeId,mentionPayload,describeMention,channelShortName,reconcileMentions,removeMention} from '../src/bodyMentions.js'

test('@提及目录覆盖十四经、362 经穴、十二脏腑与体表区域，键唯一',()=>{
 const count=kind=>mentionCatalog.filter(item=>item.kind===kind).length
 assert.equal(count('channel'),14)
 assert.equal(count('point'),362)
 assert.equal(count('organ'),12)
 assert.equal(count('region'),5)
 assert.equal(new Set(mentionCatalog.map(item=>item.kind+':'+item.id)).size,mentionCatalog.length)
 assert.deepEqual(Object.keys(mentionKinds).sort(),['anatomy','channel','formula','herb','organ','point','region'])
 for(const item of mentionCatalog)assert(item.name&&item.id,'目录项必须有名称与编号：'+JSON.stringify(item))
 assert.equal(mentionByKey('point','ST1').name,'承泣')
 assert.equal(mentionByKey('channel','ST').short,'胃经')
 assert.equal(mentionByKey('channel','CV').short,'任脉')
 assert.equal(mentionByKey('organ','胃').pair,'脾')
 assert.equal(mentionByKey('nope','ST'),null)
 assert.equal(mentionByKey('point','ST999'),null)
})

test('经脉简称：去掉手足阴阳前缀，任督二脉保持原名',()=>{
 assert.equal(channelShortName({name:'手太阴肺经'}),'肺经')
 assert.equal(channelShortName({name:'足阳明胃经'}),'胃经')
 assert.equal(channelShortName({name:'任脉'}),'任脉')
 assert.equal(channelShortName({name:'督脉'}),'督脉')
})

test('解析 @提及：识别目录名称，剥离 @ 保留名称，邮箱与未知 @ 不动',()=>{
 const parsed=parseMentions('我@承泣穴 附近疼，还有@胃经 和 @腹部，但 @不知道 的忽略，联系 a@b.com')
 assert.equal(parsed.text,'我承泣穴 附近疼，还有胃经 和 腹部，但 @不知道 的忽略，联系 a@b.com')
 assert.deepEqual(parsed.mentions.map(m=>m.key),['point:ST1','channel:ST','region:abdomen'])
 assert.deepEqual(parseMentions('').mentions,[])
 assert.deepEqual(parseMentions('@手太阴肺经@肺经').mentions.map(m=>m.key),['channel:LU'])
})

test('候选触发：仅 @ 后无空白时弹出，排除邮箱写法，中文前缀允许',()=>{
 assert.deepEqual(activeMention('我最近@承',5),{start:4,end:5,query:'承'})
 assert.equal(activeMention('邮箱 a@b.com',10),undefined)
 assert.equal(activeMention('邮箱 a@b.com',3),undefined)
 assert.equal(activeMention('我最近 @ 承',6),undefined)
 assert.equal(activeMention('@',1).query,'')
 assert.equal(activeMention('没有符号',4),undefined)
 assert.deepEqual(insertMention('我最近@承',{start:4,end:5,query:'承'},{name:'承泣'}),{text:'我最近@承泣 ',caret:7})
})

test('候选排序：经脉、脏腑、区域优先于同名穴位与方药',()=>{
 const lung=searchMentions('肺',6).map(item=>item.kind+':'+item.name)
 assert.equal(lung[0],'organ:肺')
 assert(lung.includes('channel:手太阴肺经'))
 assert(lung.indexOf('channel:手太阴肺经')<lung.findIndex(x=>x.startsWith('point:')),'肺经应排在肺经穴位之前')
 const first=(q,n)=>{const [item]=searchMentions(q,n);return item&&item.kind+':'+item.id}
 assert.equal(first('胃',5),'organ:胃')
 assert.equal(first('手',4),'region:hand')
 assert.equal(first('ST3',3),'point:ST3')
 assert.equal(first('心包',5),'organ:心包')
 assert(searchMentions('',10).every(item=>['organ','region','channel'].includes(item.kind)))
 assert.deepEqual(searchMentions('不存在的部位'),[])
})

test('提及映射到图谱节点：经穴经脉直接用编号，脏腑按节点名，区域仅胸腔有节点',()=>{
 assert.equal(mentionNodeId(mentionByKey('point','ST1')),'ST1')
 assert.equal(mentionNodeId(mentionByKey('channel','ST')),'ST')
 assert.equal(mentionNodeId(mentionByKey('organ','胃')),'胃')
 assert.equal(mentionNodeId(mentionByKey('region','chest')),'chest')
 assert.equal(mentionNodeId(mentionByKey('region','face')),null)
 assert.equal(mentionNodeId(null),null)
 assert.deepEqual(mentionPayload([{kind:'point',id:'ST1',name:'承泣'}]),[{kind:'point',id:'ST1'}],'只发 kind/id，不发名称等客户端文本')
 assert.equal(mentionPayload([{kind:'bad'}]).length,1,'kind 合法性留给服务端 cleanMentions 校验')
 assert.equal(mentionPayload(Array.from({length:9},()=>({kind:'organ',id:'胃'}))).length,6)
 assert.deepEqual(mentionPayload(null),[])
})

test('结构化资料：经脉、穴位、脏腑各自输出可引用的事实行',()=>{
 const channel=describeMention(mentionByKey('channel','ST'))
 assert.match(channel[0],/^足阳明胃经（ST）：/)
 assert.match(channel[1],/图谱收录 45 穴，首穴 承泣（ST1），末穴 厉兑（ST45）/)
 assert(channel.some(line=>line.includes('--属--> 胃')))
 const point=describeMention(mentionByKey('point','ST1'))
 assert.match(point[0],/足阳明胃经第 1 穴 承泣（ST1）/)
 assert.match(point[1],/为本经首穴/)
 assert.match(point[2],/承泣 --归属--> 足阳明胃经/)
 const organ=describeMention(mentionByKey('organ','胃'))
 assert.match(organ[0],/胃：传统脏腑概念.*与脾互为表里/)
 assert.match(organ.at(-1),/^相关经脉：.*足阳明胃经/)
 assert.match(describeMention(mentionByKey('region','face'))[0],/^头面：体表区域/)
 assert.match(describeMention(mentionByKey('anatomy','lungs'))[1],/同名中医脏腑概念「肺」.*不可混用/)
 assert.deepEqual(describeMention(null),[])
})

test('顾问检索把 @提及作为额外种子：文本零命中也能围绕提及部位取证',()=>{
 const evidence=consultEvidence('我这里有点不舒服',null,['ST1','ST'])
 assert.equal(evidence.matched,true)
 assert.deepEqual(evidence.anchors.map(a=>a.id),['ST1','ST'],'提及节点置于锚点最前')
 assert(evidence.edges.length>0)
 const baseline=consultEvidence('中府属于哪条经？',null)
 assert.equal(baseline.matched,true)
 const plain=consultEvidence('中府属于哪条经？',null,[])
 assert.deepEqual(plain.anchors,baseline.anchors)
})

test('服务端按 {kind,id} 注入提及资料，非法提及一律 400',async()=>{
 const address='127.0.0.1:12345',token='test-session'
 const calls=[]
 const service=createConsult({GUANLUO_AI_KEYS:'key-aaaaaaaa',GUANLUO_AI_FALLBACK_BASE_URL:''},async(url,init)=>{
  calls.push(JSON.parse(init.body))
  return Response.json({model:'deepseek-v4.1-flash-1017',choices:[{message:{content:'回答'}}],usage:{prompt_tokens:1,completion_tokens:1,total_tokens:2}})
 })
 async function call(body){
  const raw=JSON.stringify(body)
  const req=Object.assign(Readable.from([raw]),{method:'POST',headers:{'content-type':'application/json','content-length':Buffer.byteLength(raw),origin:'http://'+address,'x-guanluo':token}})
  const res=Object.assign(new EventEmitter(),{destroyed:false,writeHead(status){this.status=status},end(data){this.data=JSON.parse(data)}})
  await service.handle(req,res,address,token)
  return {status:res.status,...res.data}
 }
 const ok=await call({message:'我这里有点不舒服，怎么回事？',history:[],prior:null,mentions:[{kind:'point',id:'ST1'},{kind:'channel',id:'ST'},{kind:'point',id:'ST1'}]})
 assert.equal(ok.status,200)
 assert.equal(calls.length,1)
 const system=calls[0].messages[0].content
 assert.match(system,/【用户@提及的部位资料/)
 assert.match(system,/足阳明胃经第 1 穴 承泣（ST1）/)
 assert.match(system,/足阳明胃经（ST）：头 → 足/)
 assert.match(system,/【图谱检索结果（/)
 assert.match(system,/仅作科普参考/)
 assert.equal(ok.evidence.matched,true)
 assert.deepEqual(ok.evidence.mentions,[{kind:'point',id:'ST1',name:'承泣'},{kind:'channel',id:'ST',name:'足阳明胃经'}])
 assert.equal(calls[0].messages.at(-1).content,'我这里有点不舒服，怎么回事？')
 for(const bad of [null,'x',[{kind:'point',id:'NOPE'}],[{kind:'laser',id:'ST1'}],[{}],[null],[{kind:'point',id:123}]]){
  const res=await call({message:'问题',history:[],prior:null,mentions:bad})
  assert.equal(res.status,400,'非法提及应 400：'+JSON.stringify(bad))
 }
 assert.equal(calls.length,1,'非法提及不应调用模型')
 const none=await call({message:'中府属于哪条经？',history:[],prior:null})
 assert.equal(none.status,200)
 assert(!/【用户@提及的部位资料/.test(calls[1].messages[0].content),'无提及时不应注入资料段标题')
})

test('引用列表与文本一致：幽灵 chip、chip 删除、同名歧义',()=>{
 // 1) 手输「@肺」后再从候选选中「肺轮廓」：文本被替换，「肺」不应残留为幽灵 chip
 const lung=reconcileMentions([], '我最近@肺 ')
 assert.deepEqual(lung.map(m=>m.name),['肺'],'手输 @肺 先识别为肺')
 const after=reconcileMentions(lung,'我最近@肺轮廓 ')
 assert.deepEqual(after.map(m=>m.name),['肺轮廓'],'选中肺轮廓后旧的「肺」应消失，不产生幽灵 chip')
 // 2) 同名歧义：点「胸腔」区域热点后 picked 为 region:chest，用户继续打字不应被文本解析改判为解剖结构「胸廓」
 const chest=mentionByKey('region','chest')
 const typed=reconcileMentions([chest],'@胸腔 最近有点闷')
 assert.equal(typed[0].kind,'region','保留用户点选的类别')
 assert.equal(typed[0].id,'chest')
 // 3) 删除 chip：文本里的 @名称 同步移除，其它文字保留
 const text=removeMention('我最近@胆 这个穴位',mentionByKey('organ','胆'))
 assert.equal(text,'我最近 这个穴位')
 assert.equal(parseMentions(text).mentions.length,0,'移除后文本不再含该引用')
 // 4) 已有引用保留在前，新识别的追加在后
 const multi=reconcileMentions([chest],'@胃 和 @胸腔 有什么关系')
 assert.deepEqual(multi.map(m=>m.kind+':'+m.id),['region:chest','organ:胃'])
})

test('名称优先于别名：@胸腔 解析为体表区域、@肝脏 解析为解剖结构，别名仍可识别',()=>{
 // 「胸腔」是体表区域名，也是解剖结构「胸廓」的别名：手输 @胸腔 必须得到区域而不是解剖结构
 const chest=parseMentions('@胸腔 最近有点闷').mentions
 assert.deepEqual(chest.map(m=>m.kind+':'+m.id),['region:chest'])
 assert.equal(chest[0].name,'胸腔')
 // 「肝脏」是解剖结构名，也是脏腑「肝」的别名：手输 @肝脏 应得解剖结构
 assert.deepEqual(parseMentions('@肝脏').mentions.map(m=>m.kind+':'+m.id),['anatomy:liver'])
 // 纯别名仍按别名识别：@胃经 → 足阳明胃经，@胸口 → 胸腔
 assert.deepEqual(parseMentions('@胃经').mentions.map(m=>m.kind+':'+m.id),['channel:ST'])
 assert.deepEqual(parseMentions('@胸口').mentions.map(m=>m.kind+':'+m.id),['region:chest'])
 // 已选引用在文本里继续存在时保持原类别，不被同名别名改判
 const kept=reconcileMentions([mentionByKey('region','chest')],'@胸腔 发闷')
 assert.deepEqual(kept.map(m=>m.kind+':'+m.id),['region:chest'])
})
