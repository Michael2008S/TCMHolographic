import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {pick,group,numberedTerm} from './timeAtlasStudyKit.js'
import {ledger,sources,on} from './timeAtlasSeminarInquiry.js'
import {sweetRecords} from './timeAtlasBookSweetCandidates.js'
import {reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const fields=['列肺','列肾','列脾','列肝','列大肠','材料色签','形态组','时令词']
const statuses=['未排除','可排除','有空格']
const groups=['地下部分','地下部分','稠液','菌虫复合','胶块','果籽类','果籽类']
const selected=m=>fields.flatMap((x,i)=>on(m,i)?[i]:[])
const describe=m=>selected(m).map(k=>fields[k]).join('、')
function table(c,missing){
 return sweetRecords(c).map(([,lung,kidney,hue],i)=>{
   const topics=c.sweet[i][1],entry=k=>topics.includes(k)?'列'+k:'未列'+k
   const row=[lung,kidney,entry('脾'),entry('肝'),entry('大肠'),hue,groups[i],i===3?'冬夏':'']
   return i===missing?row.map(()=>''):row
 })
}
// For each candidate, a bit marks a recorded difference, never an empty cell.
// Enumerate subsets of the unchecked columns. Keep every shortest solution.
export function compareSeven({target:t,mask:m,field:f,blank:b},c){
 const rows=table(c,b?(t+1)%7:-1),main=rows[t]
 const checks=rows.map(row=>{
   let different=0,absent=0
   row.forEach((v,k)=>{
     if(!v||!main[k])absent|=1<<k
     else if(main[k]!==v)different|=1<<k
   })
   return {different,absent}
 })
 const state=checks.map(({different,absent},i)=>different&m?1:i!==t&&absent&m?2:0)
 const rivals=checks.filter((x,i)=>i!==t&&state[i]!==1)
 const delta=rivals.filter(x=>on(x.different,f)).length
 const shortest=[]
 let size=fields.length+1
 if(!rivals.length)shortest.push(0)
 else for(let x=1;x<1<<fields.length;x++){
   if((x&m)||!rivals.every(r=>r.different&x))continue
   const count=selected(x).length
   if(count<size){size=count;shortest.length=0}
   if(count===size)shortest.push(x)
 }
 return {rows,state,shortest,delta,remaining:rivals.length+1}
}
function problem(s,c){
 const {target:t,mask:m,field:f,repeat:k,blank:b}=s
 const list=c.sweet.map(([n])=>n)
 const {rows,state,shortest,delta,remaining}=compareSeven(s,c)
 const noMore=remaining===1,ok=shortest.some(x=>on(x,f)),stuck=!shortest.length
 const verdict=stuck?'仍无解':noMore?'已单列':'可省这栏'
 const notes=stuck?'有一例缺了全部可查字段，不能作排除。':noMore?'当前就已足够。':'它不属于任何一组最短补查，或已查过。'
 const key=t+'-'+m+'-'+f+'-'+b
 const options2=[['属于最少','它出现在至少一组最短的补查方案中。'],[verdict,notes],
   [stuck?'已单列':'必须全查','有空格不能当反证。能用较少栏区分时也不用逐项查完。']]
 const question=decide('step'+key,'若再查「'+fields[f]+'」，能新排除几例？',Math.min(2,delta),[
   ['没有减少','已经查过或没有发现新的明确差异。'],['再排一例','只多找出一个与参照明确不同的候选。'],['再排多例','仅数之前尚未排除、这一栏有明确不同的例子。']],t+f)
 return {focus:list[t]+' · 余'+remaining+'例',subject:'从七例选择下一栏',
  controls:group('选参照 · 七例都可反查',list.map((x,i)=>pick('target',i,numberedTerm(x,i),t===i)).join(''))+
   options(s,['field','下一步试查',fields,4],['blank','参照的后一例',['正常查','暂缺全部']],['repeat','时令说明',['一处','同源转述两处']])+
   sources('已查条件 · 点选增删',m,fields),
  diagram:done=>detail('同为甘平。已查 '+(describe(m)||'零栏')+'。只要一栏明确不同即可排除。')+
   ledger(list.map((x,i)=>[x,i===t?'参照':statuses[state[i]],
     (selected(m).map(j=>rows[i][j]||'未写').join(' · ')||'待选栏')+(on(m,f)?'':'　试查 '+(rows[i][f]||'未写')),state[i]!==1]))+
   detail('时令词按同一份命名说明登记'+(k?'，另一次复述不新增字段。':'。')+'在这道题里，两种地下部分放在一组，果实与种子合为果籽组。')+
   (done?detail('试查后余 '+(remaining-delta)+' 例。'+(noMore?'无需再查。':stuck?'现有字段不能单列。':'最少再查 '+selected(shortest[0]).length+' 栏。可选组合为 '+shortest.map(describe).join(' 或 ')+'。')):'')+
   (done?group('调整刚核对的栏',pick('addColumn',f,on(m,f)?'撤下这栏':'纳入这栏',on(m,f),' data-probe="1"')):''),
  questions:[question,decide('short'+key,'只为区分参照，下一栏在最少补查里吗？',ok?0:1,options2,t+1)],
  before:'资料少写一栏，先留作待查。时令词只是命名线索。试查时比较右端的记录，原有条件仍保留。',
  instruction:'试查已给的时令词，再让同一说法出现两次。改查形态组，核对后才把这一栏纳入。',
  after:'比较只限七个条目。未列某项只表示归类栏没有该字。缺少色签或时令描述不能据此排除。名称不能代替物种解释或用药判断。',
  sources:[['PBRJL8A3N','BR6FXVGU'],'PBRRQWG8N','PBRNS6WZP',...(t===2?['PBRZU8L8Z']:[]),...(t===3?['PBRC8FSN7','PARA58SV8']:[])],
  witnesses:['R18.0 同味','R18.1 归经','R18.2 形态'],
  links:[reading('回到两例核对',211,{left:t,right:(t+1)%7,field:[1,2,0,0,0,3,4,0][f],hide:b}),
   reading('分别查描述和归类',170,{left:t,right:(t+1)%7,a:3,b:b?0:3})],
  quiz:['一栏未写，另一栏却有明确不同，怎样处理？',['保留全部','可据不同排除','补写空格'],1,'只使用有依据的差异。']}
}
export const sweetKeys=caseLesson(247,{target:3,field:7,mask:128,repeat:0,blank:0},problem,
 s=>({target:(s.target+1)%7,mask:0,field:(s.field+1)%8,blank:0}),
 '药象与方意',['甘平只作共同前提。','归经、形态组与时令词分开。','最少补查以当前仍可能的项为范围。','有空格仍可核其他栏，无法分开时如实留项。'],
 (s,key,n)=>key==='addColumn'?{mask:s.mask^(1<<n)}:undefined)
