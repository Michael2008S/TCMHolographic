import {routes} from './routes.js'
const $=id=>document.getElementById(id)
const names='寅卯辰巳午未申酉戌亥子丑'
const hour=n=>String(n%24).padStart(2,'0')+':00'
export const hours=routes.slice(0,12).map((r,i)=>({
 id:r.id,label:names[i]+'时',name:r.name,span:hour(3+2*i)+'–'+hour(5+2*i)
}))
export const period=h=>Math.floor(((h+21)%24)/2)
const source='https://www.bucm.edu.cn/kxyj/9e6db65cac31466f9fbe1b5a19a9597a.htm'
export function clockPage(){
 const now=period(new Date().getHours())
 return `<h3>十二时辰 · 经脉流注</h3>
 <p>按本机时间，现在是${hours[now].label}。点选时辰观察传统配属，或选择随本机时间切换。时段采用当地钟表时间，不计算真太阳时。</p>
 <div id="dial">${hours.map((item,i)=>`<button data-hour="${i}" aria-current="${now===i}"><small>${item.span}</small><b>${item.label}</b>${item.name}</button>`).join('')}</div>
 <button class="atlasLink related" id="nowClock">随本机时间切换</button>
 <p><a target="_blank" rel="noreferrer" href="${source}">北京中医药大学 · 时辰与经脉的配属</a>。仅作传统文化介绍，不代表器官活动峰值，不推断疾病或安排用药。</p>`
}
export function clockView(go,show){
 let timer
 function leave(){clearInterval(timer);timer=null}
 function select(i,live=false){
   const item=hours[i]
   go(item.id)
   const panel=$('reading')
   panel.hidden=false
   panel.innerHTML=`<small>${live?'本机此刻':'时辰漫游'}　${item.span}</small>
   <h3>${item.label} · ${item.name}</h3>
   <p>传统时辰配属 · 光点为体表导读，不代表器官功能变化。</p><div>
   <button id="earlier">上一时辰</button><button id="hoursList">全天</button><button id="later">下一时辰</button></div>`
   $('earlier').onclick=()=>select((i+11)%12)
   $('later').onclick=()=>select((i+1)%12)
   $('hoursList').onclick=()=>show('clock')
   if(!matchMedia('(prefers-reduced-motion: reduce)').matches)$('play').click()
   if(live)timer=setInterval(()=>{
     const next=period(new Date().getHours())
     if(!document.hidden&&!document.querySelector('dialog[open]')&&next!==i)select(next,true)
   },15000)
 }
 return {select,leave,now:()=>select(period(new Date().getHours()),true)}
}
