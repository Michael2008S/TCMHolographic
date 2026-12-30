import {test} from 'node:test'
import assert from 'node:assert/strict'
import {measurementId,siteAnalytics} from '../tools/site-analytics.mjs'
import {createAnalytics,officialPage,pageFields} from '../src/analytics.js'

const id='G-TEST123456'
const url='https://michael2008s.github.io/TCMHolographic/'
test('官网配置缺省关闭，拒绝代码和未知标识，生成的代码不含构建环境',async()=>{
 assert.equal(measurementId('  '+id+' '),id)
 for(const value of ['GTM-123456','G-1','G-xxx</script>','G-ONE123\nG-TWO123'])assert.throws(()=>measurementId(value))
 const html='<body>图谱</body></html>'
 assert.equal((await siteAnalytics())(html),html)
 assert.match((await siteAnalytics(id,"https://atlas.example.org"))(html),/G-TEST123456/)
})
test('仅识别官网两个入口，剔除查询词、片段与来源地址',()=>{
 for(const suffix of ['','index.html','atlas.html']){
   const name=officialPage(new URL(url+suffix+'?q=secret#secret'))
   assert.equal(name,suffix==='atlas.html'?'atlas':'home')
   assert(!JSON.stringify(pageFields(name)).includes('secret'))
 }
 for(const location of ['file:///atlas.html','http://localhost:4176/',url+'extra','https://michael2008s.github.io/other/','https://example.org/TCMHolographic/']){
   assert.equal(officialPage(new URL(location)),undefined)
 }
})
test('主动关闭或离线时不装载代码，重复初始化不重发配置',()=>{
 let consent=false
 const calls=[]
 let frame
 const child={location:new URL(url+'ga.html'),document:{createElement:()=>({}),head:{append:v=>calls.push(v)}}}
 const win={location:new URL(url),navigator:{onLine:true},document:{createElement:()=>({setAttribute(){},contentWindow:child,remove(){}}),body:{append(el){frame=el}}}}
 const ga=createAnalytics(id,()=>consent,win)
 assert.equal(ga.start(),false)
 consent=true;win.navigator.onLine=false
 assert.equal(ga.start(),false)
 assert.equal(calls.length,0)
 win.navigator.onLine=true
 ga.start();ga.start();ga.emit('page_view')
 assert.equal(ga.emit('arbitrary_text'),false)
 assert.equal(ga.emit('ai_interaction',{query:'私人内容'}),true)
 assert.equal(ga.emit('agent_mode_enter'),true)
 assert.equal(ga.emit('return_visit'),true)
 assert.equal(frame.src,'/TCMHolographic/ga.html')
 assert.equal(child.dataLayer,undefined)
 frame.onload()
 assert(!JSON.stringify(child.dataLayer).includes('私人内容'))
 const data=child.dataLayer.map(a=>Array.from(a))
 assert.deepEqual(data.map(a=>a[0]),['consent','set','js','config','event','event','event','event'])
 assert.deepEqual(data[1][1],data[3][2])
 assert.equal(data[1][1].page_location,url)
 assert.equal(data[3][2].send_page_view,false)
 assert.equal(data[3][2].allow_google_signals,false)
 assert.equal(data[0][2].ad_storage,'denied')
 assert(!('analytics_storage' in data[0][2]))
 assert.equal(calls.filter(v=>v.src).length,1)
 consent=false
 assert.equal(ga.emit('page_view'),false)
 ga.stop()
 assert(child['ga-disable-'+id])
})
