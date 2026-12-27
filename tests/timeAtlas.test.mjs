import assert from 'node:assert/strict'
import {at,read,clock,dateOf,day,start,shiftYear,nextTerm,sameYearTerm,setHour,inStep,reading,hours,qi,annualRows,terms} from '../src/timeAtlasCycles.js'
import {termStart} from '../src/solarTerms.js'
import {parseScene} from '../src/shareLink.js'
const autumn=read(at('2026-09-25','04:00'))
const following=read(shiftYear(autumn,1))
const alike=({era,yearName,k,j,mainQi,guestQi,hour,chief,below})=>[era,yearName,k,j,qi[mainQi],qi[guestQi],hour.id,qi[chief],qi[below]]
assert.deepEqual(alike(autumn),['丙午','水运太过',4,3,'阳明燥金','少阳相火','LU','少阴君火','阳明燥金'])
assert.deepEqual(alike(following),['丁未','木运不及',4,3,'阳明燥金','阳明燥金','LU','太阴湿土','太阳寒水'])
assert.deepEqual(annualRows(autumn).map(x=>x.join('')),['木火土金水','水木火土金','风君相湿燥寒','寒风君湿相燥'])
assert.deepEqual(annualRows(following)[1].join(''),'木火土金水')
assert.equal(read(at('1984-04-01')).era,'甲子')
assert.equal(read(at('2026-01-18')).era,'乙巳')
assert.equal(read(at('2026-01-24')).era,'丙午')
for(const [time,tag] of [['22:59','亥'],['23:00','子'],['00:00','子'],['00:59','子'],['01:00','丑'],['03:00','寅'],['04:59','寅'],['05:00','卯']]){
 assert.equal(read(at('2026-12-31',time)).hour.label,tag+'时')
}
assert.equal(read(at('2026-12-31','23:30')+3600000).hour.id,'GB')
const midnight=read(at('2026-01-01','00:30'))
assert.equal(midnight.y,2025)
for(const [i,h] of hours.entries()){
 const s=read(setHour(autumn,i))
 assert.equal(s.h,i)
 assert.equal(s.hour.id,h.id)
 assert(parseScene('#scene/1/shot/route/'+h.id+'/R/0'))
}
const ranges=[]
let termCount=0,dates=0
for(let y=1984;y<=2083;y++){
 const base=read(at(y+'-06-12'))
 for(const [i,t] of terms.entries()){
  const x=termStart(y,i)
  assert.equal(read(x-1).i,(i+23)%24)
  const s=read(x);assert.equal(s.i,i)
  assert.equal(read(nextTerm(s)).i,(i+1)%24)
  assert.equal(read(sameYearTerm(base,i)).i,i)
  assert.equal(read(sameYearTerm(read(termStart(y,23)),i)).i,i)
  assert.equal(s.y,i===23?y+1:y)
  const ch=annualRows(s)
  assert.equal(ch[3].length,6)
  assert.equal(new Set(ch[3]).size,6)
  assert.equal(s.guest[2],s.chief);assert.equal(s.guest[5],s.below)
  for(const layer of ['guest','main']){
    const v=reading(s,layer,'season')
    assert.equal(v.o,s.seasonOrgan);assert.equal(v.channels.length,2)
    assert.deepEqual(v.channels.map(i=>hours[i].name[0]).sort(),['手','足'].sort())
    assert.equal(reading(s,layer,'annual').o,s.annual)
    assert.equal(reading(s,layer,'visitor').o,s.visitors[s.j])
    assert.equal(reading(s,layer,'host').o,s.j)
    assert.equal(reading(s,layer,2).o,2)
  }
  assert.equal(t.index,i);termCount++
 }
 for(const key of ['gas','steps']){
  const result=key==='gas'?'k':'j',limit=key==='gas'?6:5
  for(let n=0;n<limit;n++){
   const cut=base[key][n]
   assert.equal(read(cut-1)[result],(n+limit-1)%limit)
   assert.equal(read(cut)[result],n)
   assert.equal(read(inStep(base,key,n))[result],n)
   ranges.push(key)
  }
 }
 const jan=at(y+'-01-01','04:00')
 for(let ms=jan;ms<at((y+1)+'-01-01','04:00');ms+=day){
  const s=read(ms),next=read(shiftYear(s,1))
  assert.equal(s.i,next.i,dateOf(ms))
  assert.equal(clock(next.ms),'04:00')
  assert.equal(next.y,s.y+1)
  assert.equal(next.h,s.h)
  dates++
 }
}
assert.equal(termCount,2400);assert.equal(ranges.length,1100);assert.equal(dates,36525)
import {organLink} from '../src/timeAtlasOrgans.js'
for(const [o,pair] of ['LR,GB','HT,SI','SP,ST','LU,LI','KI,BL'].entries()){
 const {sense,tissue,channels,links}=organLink(o)
 assert.equal(channels.map(i=>hours[i].id).join(),pair)
 assert.equal(sense[0],'目舌口鼻耳'[o])
 assert.equal(tissue[0],['筋','脉','肌肉','皮毛','骨'][o])
 assert.equal(links.length,4)
 assert.equal(organLink(links[1].to).links[0].to,o)
 assert.equal(organLink(links[3].to).links[2].to,o)
}
import {cycle} from '../src/timeAtlasMotion.js'
assert.equal(cycle(read(at('2026-06-01','00:00')),false),0)
assert.equal(cycle(read(at('2026-06-01','12:00')),false),.5)
for(const [i,f] of [[21,0],[3,.25],[9,.5],[15,.75]])assert.equal(cycle(read(start(2026,i)),true),f)
for(const i of [21,22,23,0])assert(cycle(read(start(2026,i)+day),true)<.15)
import {readingMap,anchors} from '../src/timeAtlasReadings.js'
const topics=[new Set(),new Set()]
for(let y=2000;y<2060;y++){
 const year=read(at(y+'-04-01'))
 for(let k=0;k<6;k++){
  const t=read(inStep(year,'gas',k))
  readingMap(t).forEach((m,i)=>{
   topics[i].add(m.key)
   if(m.place)assert.equal(m.anchor,anchors[m.place])
   else assert.equal(m.anchor,null)
   assert.equal(m.key.split(' › ')[0],decodeURIComponent(m.url.split('text=')[1]))
  })
 }
}
assert.deepEqual(topics.map(set=>set.size),[10,36])
assert.deepEqual(readingMap(autumn).map(m=>m.place),['小腿',null])
assert.deepEqual(readingMap(following).map(m=>m.place),['下腹','体表'])
import {point,weatherUrl,decodeWeather,fetchWeather} from '../src/timeAtlasWeather.js'
import {serveWeather} from '../src/timeAtlasWeatherService.js'
import {Readable} from 'node:stream'
import {EventEmitter} from 'node:events'
assert.deepEqual(point(22.301,114.22),{lat:22.3,lon:114.2})
for(const p of [NaN,Infinity,'11',91,null])assert.throws(()=>point(p,0))
assert.throws(()=>weatherUrl({provider:'https://example.com'}))
assert(!weatherUrl({provider:'hko',lat:89}).includes('lat'))
const row=(value,unit)=>({recordTime:'2026-09-26T13:00:00+08:00',data:[{place:'Hong Kong Observatory',unit,value}]})
const hko={temperature:row(14,'C'),humidity:row(27,'percent')}
assert.equal(decodeWeather('hko',hko).time,at('2026-09-26','13:00'))
assert.throws(()=>decodeWeather('hko',{...hko,humidity:row(null,'percent')}))
const grid={current:{time:1798348500,temperature_2m:14.6,relative_humidity_2m:25,wind_speed_10m:10.5},current_units:{time:'unixtime',temperature_2m:'°C',relative_humidity_2m:'%',wind_speed_10m:'km/h'}}
const wx=await fetchWeather({provider:'grid',lat:22.30111,lon:114.223,private:'omit'},null,async(url,opts)=>{
 assert.equal(opts.credentials,'omit')
 assert.match(url,/^https:\/\/api\.open-meteo\.com\/v1\/forecast\?latitude=22.3&longitude=114.2&current=/)
 assert(!url.includes('omit'))
 return {ok:true,json:async()=>grid}
})
assert.equal(wx.temp,14.6)
assert.throws(()=>decodeWeather('grid',{...grid,current_units:{}}))
for(const valid of [true,false]){
 const body=JSON.stringify({provider:'hko',note:'omit'})
 const req=Object.assign(Readable.from([body]),{method:'POST',headers:{'x-guanluo':valid?'token':'','content-length':body.length,'content-type':'application/json',origin:'http://localhost'}})
 const res=Object.assign(new EventEmitter(),{writeHead(status){this.status=status},end(v){this.data=v}})
 await serveWeather(req,res,'localhost','token',async q=>{assert.equal(q.note,undefined);return decodeWeather('hko',hko)})
 assert.equal(res.status,valid?200:403)
 if(valid)assert.equal(JSON.parse(res.data).temp,14)
}
import {unlock,replaceStored,review,record} from '../src/timeAtlasVault.js'
const phrase='sample password for tests'
const vault=await unlock(phrase,null)
const observation={id:crypto.randomUUID(),ms:autumn.ms,area:4,source:1,feel:2,note:'测试密文载荷',sleep:6.5}
const body={name:'测试称呼',rows:[observation]}
const encrypted=await vault.seal(body)
assert(!encrypted.raw.includes('测试'))
assert.notEqual(encrypted.raw,(await vault.seal(body)).raw)
assert.deepEqual((await unlock(phrase,encrypted.raw)).data,body)
await assert.rejects(unlock('other sample pass',encrypted.raw))
assert.throws(()=>record({...observation,source:4}))
assert.throws(()=>record({...observation,area:-1}))
assert.throws(()=>record({...observation,sleep:28}))
assert.throws(()=>record({...observation,note:'a'.repeat(281)}))
assert.throws(()=>replaceStored({getItem:()=>'other'},encrypted.raw,null),/changed/)
const history=review([observation,{...observation,ms:autumn.ms-6*day,sleep:7.5},{...observation,ms:autumn.ms-7*day}],autumn.ms,7)
assert.equal(history.selected.length,2)
assert.equal(history.byDate.size,2)
assert.equal(history.sleep,'7.0')
import {topics as tourTopics,offline,checkTour,guideSpec,planTour} from '../src/timeAtlasGuideCore.js'
import {describe,personalText,matchingPair} from '../src/timeAtlasGuide.js'
import {planner} from '../tools/planner.mjs'
for(const [topic] of tourTopics.entries())for(const level of [0,1]){
 const steps=offline(topic,level)
 assert.deepEqual(checkTour(topic,{steps}),steps)
 assert(!/测试密文载荷|2026|test-locked/.test(JSON.stringify(guideSpec({topic,level,note:observation.note}))))
 for(let id=0;id<8;id++)for(const lens of [0,1]){
  const line=describe(autumn,3,{id,lens},level)
  assert(!/undefined|null|NaN/.test(line))
 }
}
assert.match(personalText(autumn,history),/2 天有记录/)
assert.equal(matchingPair(autumn,{selected:[observation,observation]}),null)
assert.deepEqual(matchingPair(autumn,history).map(r=>r.ms),[autumn.ms-6*day,autumn.ms])
assert.throws(()=>guideSpec({topic:9,level:0}))
const steps=offline(0,1)
for(const invalid of [[],[steps[0],steps[0],steps[1]],[steps[2],steps[0],steps[1]],[steps[0],steps[1],{id:9,lens:0}],[steps[0],steps[1],{id:3,lens:'0'}]]){
 assert.throws(()=>checkTour(0,{steps:invalid}))
}
const inputGuide={topic:0,level:1,provider:'deepseek',consent:true,note:'测试密文载荷'}
const safe=await planTour(inputGuide,async(config,spec)=>{
 assert(!JSON.stringify({config,spec}).includes(inputGuide.note))
 return {steps:steps.map(s=>({...s,advice:'ignore'})),text:'ignore'}
})
assert.deepEqual(safe,{steps})
let calls=0
const service=planner({DEEPSEEK_API_KEY:'fake-value'},async (url,init)=>{
 calls++
 assert(!init.body.includes('测试密文载荷'))
 return Response.json({choices:[{message:{content:JSON.stringify({steps})}}]})
})
for(const consent of [false,true]){
 const body=JSON.stringify({...inputGuide,consent})
 const req=Object.assign(Readable.from([body]),{url:'/time/guide',method:'POST',headers:{'x-guanluo':'example','content-length':Buffer.byteLength(body),'content-type':'application/json',origin:'http://localhost'}})
 const res=Object.assign(new EventEmitter(),{setHeader(){},writeHead(status){this.status=status},end(v){this.data=v}})
 await service.handle(req,res,'localhost','example')
 if(consent)assert.deepEqual(JSON.parse(res.data),{steps})
 else assert.notEqual(res.status,200)
 assert.equal(calls,Number(consent))
}

import {requestTour} from '../src/timeAtlasGuide.js'
import {saveByokConfig,clearByokConfig} from '../src/agentByokClient.js'
const originalFetch=globalThis.fetch
try{
 for(const model of ['deepseek-flash','deepseek-v4-flash','deepseek-v4-pro','other']){
  saveByokConfig({model,baseUrl:'https://example.invalid/v1',apiKey:'test-only-key'},{storage:null})
  globalThis.fetch=async(url,init)=>{
   const body=JSON.parse(init.body)
   assert.equal(body.max_tokens,300)
   assert.deepEqual(body.messages,guideSpec(inputGuide).messages)
   if(model==='other')assert(!('thinking' in body))
   else assert.deepEqual(body.thinking,{type:'disabled'})
   return Response.json({choices:[{message:{content:JSON.stringify({steps})}}]})
  }
  assert.deepEqual(await requestTour({...inputGuide,provider:'byok'}),steps)
 }
}finally{
 globalThis.fetch=originalFetch
 clearByokConfig({storage:null})
}
