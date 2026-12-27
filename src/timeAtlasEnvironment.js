import {fetchWeather,point,measured} from './timeAtlasWeather.js'
import {clock,dateOf,qi} from './timeAtlasCycles.js'
const cities=[['北京',39.9,116.4],['上海',31.2,121.5],['广州',23.1,113.3],['深圳',22.5,114.1],['香港',22.3,114.2],['杭州',30.3,120.2],['成都',30.7,104.1],['西安',34.3,108.9],['台北',25,121.6],['哈尔滨',45.8,126.6],['昆明',25,102.7],['乌鲁木齐',43.8,87.6],['新加坡',1.3,103.8],['悉尼',-33.9,151.2]]
const examples=[
 ['受热','出汗与散热','受热时皮肤血管可舒张。汗液蒸发能带走热量。','https://www.cdc.gov/niosh/bulletin/2014/acclimatization.html'],
 ['受冷','减少散热','暴露在寒冷中时，皮肤血管可收缩，寒战也可以增加产热。','https://www.ncbi.nlm.nih.gov/books/NBK232855/'],
 ['灯光','光照与节律','眼睛接收的光会影响脑内生物钟。夜间光照可能干扰节律。','https://www.nigms.nih.gov/education/fact-sheets/Pages/circadian-rhythms']
]
const stamp=ms=>dateOf(ms)+' '+clock(ms)
export function setupEnvironment($,jump){
 let sample,scene=-1,current,job
 const show=t=>$('wxMsg').textContent=t
 const index=()=>$('place').value
 const setPoint=({lat,lon})=>{$('lat').value=lat;$('lon').value=lon}
 function cancel(){
   if(job){job.abort();job=null;show('已取消。')}
   $('fetchWx').disabled=false
 }
 function changes(){
  cancel();sample=null;show('')
  const station=index()==='hko'
  $('wxPoint').hidden=station
  $('wxData').hidden=true
  $('wxProvider').textContent=station?'只请求香港天文台本站观测。':'请求 Open-Meteo 格点估算，发送下方经纬度，四舍五入至 0.1°。'
  if(!station&&index()!=='custom'){
   const [,lat,lon]=cities[+index()];setPoint({lat,lon})
  }
 }
 $('place').innerHTML='<option value="hko">香港天文台 · 站点实况</option>'+cities.map(([name],i)=>'<option value="'+i+'">'+name+' · 格点</option>').join('')+'<option value="custom">自选坐标 · 格点</option>'
 $('place').onchange=changes
 for(const key of ['lat','lon'])$(key).oninput=()=>{$('place').value='custom';changes()}
 function locate(){
  cancel()
  if(!navigator.geolocation){show('当前环境不支持定位，可手动选择。');return}
  const ticket=job=new AbortController()
  show('等待一次性定位许可…')
  const failed=()=>{if(ticket!==job)return;job=null;show('未获得位置，可选择城市或输入坐标。')}
  try{navigator.geolocation.getCurrentPosition(({coords})=>{
    if(ticket!==job)return
    job=null;$('place').value='custom';changes()
    setPoint(point(coords.latitude,coords.longitude))
    show('已取近似坐标。点「查询天气」才会发给天气服务。')
  },failed,{maximumAge:0,timeout:10000,enableHighAccuracy:false})}catch{failed()}
 }
 async function lookup(){
  cancel();sample=null
  $('wxData').hidden=true
  const task=job=new AbortController()
  const timer=setTimeout(()=>task.abort(),11500)
  $('fetchWx').disabled=true
  try{
   const station=index()==='hko'
   const query=station?{provider:'hko'}:{provider:'grid',...point($('lat').valueAsNumber,$('lon').valueAsNumber)}
   if(!station)setPoint(query)
   show('请求当前天气…')
   const token=document.body.dataset.models,signal=task.signal
   let result
   if(token){
     const r=await fetch('/time/weather',{method:'POST',headers:{'Content-Type':'application/json','X-Guanluo':token},body:JSON.stringify(query),signal})
     if(!r.ok)throw Error('proxy')
     const v=await r.json()
     result=measured(v.temp,v.rh,v.time,v.wind)
   }else result=await fetchWeather(query,signal)
   if(task!==job)return
   sample={...result,label:station?'天文台实况':'格点估算',online:true}
   show('');display()
  }catch(e){if(job===task)show(e.message==='coordinates'?'请输入有效经纬度。':'未能取得当前数据，请重试或手填环境。')}
  finally{clearTimeout(timer);if(job===task){job=null;$('fetchWx').disabled=false}}
 }
 function display(){
  $('wxData').hidden=!sample
  if(!sample||!current)return
  const {temp,rh,time,wind,label,online}=sample
  const stale=online&&Math.abs(Date.now()-time)>7200000
  const same=Math.abs(current.ms-time)<3600000
  $('wxValues').textContent=temp+' °C　'+rh+' %'+(wind==null?'':'　'+wind+' km/h')
  $('wxTime').textContent=label+' · '+stamp(time)+' UTC+8'+(stale?' · 超过两小时，核对时钟':'')
  $('wxContext').textContent=current.term.name+' · '+qi[current.mainQi]+' / '+qi[current.guestQi]+'。'+(same?'时间差小于一小时。':'与所选时刻不同，不能代作当时天气。')
  $('syncWx').hidden=time===current.ms
 }
 function clear(){
  cancel();sample=null;scene=-1
  $('place').value='hko'
  for(const key of ['lat','lon','temp','humid'])$(key).value=''
  for(const key of ['wxTime','wxValues','wxContext'])$(key).textContent=''
  $('manualWx').open=false;changes()
 }
 function act(b){
  if(b.id==='locateWx')locate()
  if(b.id==='fetchWx')lookup()
  if(b.id==='clearWx')clear()
  if(b.id==='syncWx'&&sample)jump(sample.time,'环境时间')
  if(b.id==='manualSave'){
   cancel()
   try{
    sample={...measured($('temp').valueAsNumber,$('humid').valueAsNumber,current.ms),label:'自填环境'}
    show('已按所选时刻暂存，仅本次查看。')
   }catch{sample=null;show('请填写温度（−100 至 70 °C）与相对湿度（0 至 100%）。')}
  }
  if(b.dataset.env!=null)scene=scene===+b.dataset.env?-1:+b.dataset.env
 }
 function update(s,active){
   $('environment').hidden=!active
   if(!active){cancel();return}
   current=s;display()
   for(const b of $('environment').querySelectorAll('[data-env]'))b.setAttribute('aria-pressed',String(scene===+b.dataset.env))
   const item=examples[scene]
   $('summary').innerHTML=item?'<p><b>'+item[1]+'</b>　'+item[2]+' <a href="'+item[3]+'" target="_blank" rel="noreferrer">依据 ↗</a></p>':'可选一项情境看人体参照。环境数字不会自动触发人体变化。'
   $('legend').textContent=item?'手选情境 · '+item[0]+'　一般机制示意':'环境对照 · 仅显示人体轮廓'
   return scene
 }
 changes()
 return {act,update,clear}
}
