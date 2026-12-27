import {terms,termStart,currentTerm} from './solarTerms.js'
import {hours,moment} from './hours.js'
export {terms,hours}
export const day=86400000, zone=day/3
export const phases='木火土金水', stems='甲乙丙丁戊己庚辛壬癸', branches='子丑寅卯辰巳午未申酉戌亥'
export const qi=['厥阴风木','少阴君火','太阴湿土','少阳相火','阳明燥金','太阳寒水']
export const qiAbbr=['风','君','湿','相','燥','寒']
export const qBase=[0,1,3,2,4,5],qiNames=['初','二','三','四','五','终'],yunNames=['初','二','三','四','终']
export const organs=['肝','心','脾','肺','肾']
export const mod=(n,b)=>((n%b)+b)%b
export const local=ms=>new Date(ms+zone).toISOString()
export const dateOf=ms=>local(ms).slice(0,10)
export const clock=ms=>local(ms).slice(11,16)
export const hhmm=ms=>Math.floor(mod(ms+zone,day)/60000)
export const at=(date,time='12:00')=>Date.parse(date+'T'+time+':00+08:00')
export const first=at('1984-01-01','00:00'),last=at('2083-12-31','23:59')
export const clamp=ms=>Math.min(Math.max(first,ms),last)
export const start=(y,i)=>termStart(y-(i===23?1:0),i)
export function bounds(y){
 const midnight=ms=>Math.floor((ms+zone)/day)*day-zone
 const gas=[23,3,7,11,15,19].map(i=>start(y,i)).concat(start(y+1,23))
 const steps=[[3,13],[8,10],[13,7],[18,4]].map(([i,n])=>midnight(start(y,i))+n*day)
 return {gas,steps:[gas[0],...steps,gas[6]]}
}
export function read(ms){
 const {year,index:i}=currentTerm(ms)
 const y=i===23?year+1:year
 const term=terms[i], season=term.season, m=moment(hhmm(ms))
 const g=mod(y-4,10), z=mod(y-4,12), annual=(g+2)%5, chief=(z+1)%6
 const {gas,steps}=bounds(y)
 const k=gas.filter(t=>ms>=t).length-1,j=steps.filter(t=>ms>=t).length-1
 const guest=qBase.map((_,n)=>mod(chief-2+n,6))
 const visitors=Array.from({length:5},(_,n)=>(annual+n)%5)
 const tag=stems[g]+branches[z]
 return {ms,y,term,i,season,seasonOrgan:[0,1,3,4][season],era:tag,annual,visitors,yearName:phases[annual]+'运'+(g%2?'不及':'太过'),
 chief,below:(chief+3)%6,k,j,gas,steps,guest,mainQi:qBase[k],guestQi:guest[k],h:m.index,hour:m.item}
}
export function sameYearTerm(s,i){
 // The 24-term row starts at Lichun. Dahan changes the qiyun year
 // independently of this row and remains after Xiaohan in the same row.
 return at(dateOf(termStart(s.y-(s.i===23?1:0),i)+2*day),clock(s.ms))
}
export function shiftYear(s,n){
 const d=Math.round((at(dateOf(s.ms))-at(dateOf(start(s.y,s.i))))/day)
 const t=start(s.y+n,s.i)
 const end=start(s.y+n+(s.i===22?1:0),mod(s.i+1,24))
 let ms=at(dateOf(t+d*day),clock(s.ms))
 if(ms<t)ms+=day
 if(ms>=end)ms-=day
 return ms
}
export function nextTerm(s,n=1){
 const y=s.y+(s.i===22&&n===1?1:s.i===23&&n===-1?-1:0)
 return at(dateOf(start(y,mod(s.i+n,24))+2*day),clock(s.ms))
}
export const inStep=(s,kind,i)=>at(dateOf(s[kind][i]+2*day),clock(s.ms))
export const setHour=(s,i)=>at(dateOf(s.ms),hours[i].span.slice(0,2)==='23'?'00:00':String((hours[i].start+60)/60).padStart(2,'0')+':00')
export function reading(s,layer,focus){
 const o=typeof focus==='number'?focus:({season:s.seasonOrgan,annual:s.annual,host:s.j,visitor:s.visitors[s.j]})[focus]
 const phase=layer==='main'?s.mainQi:s.guestQi
 const channels=layer==='hour'?[s.h]:hours.map((h,i)=>h.name.includes(qi[phase].slice(0,2))?i:-1).filter(i=>i>=0)
 return {o,channels}
}
export function annualRows(s){
 return [Array.from(phases),s.visitors.map(n=>phases[n]),qBase.map(n=>qiAbbr[n]),s.guest.map(n=>qiAbbr[n])]
}
