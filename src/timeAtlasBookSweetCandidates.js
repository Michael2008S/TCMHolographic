import {numberedTerm,group,pick,figure,text,line} from './timeAtlasStudyKit.js'
import {colourCases} from './timeAtlasBookDistinguishColours.js'
import {tag,ledger} from './timeAtlasSeminarInquiry.js'
import {gold,blue,mint,ink,reading} from './timeAtlasSeminarKit.js'
import {caseLesson,question,options} from './timeAtlasSeminarCase.js'

const fields=['性味','列肺','列肾','材料色签','来源部位']
const moreFields=[-1,4,2]
const labels=['同值','可分','待核']
const names=['甲','乙','丙']
const binary=(x,k)=>x.includes(k)?'列'+k:'未列'+k
function records(c){
 const colours=new Map(colourCases(c).map(([name,parts])=>[name,parts[1]?.[0]]))
 return c.sweet.map(([name,topics,origin,look],i)=>{
   const hue=colours.get(name)||(i===6&&look.includes('表黑')?'黑':'')
   return ['甘平',binary(topics,'肺'),binary(topics,'肾'),hue,origin]
 })
}
function result(a,b){
 if(b.some((v,i)=>v&&a[i]&&v!==a[i]))return 1
 return !a.every(Boolean)||!b.every(Boolean)?2:0
}
function inspect({left:a,right:b,field:f,hide:h,third:d,more:m},c){
 const table=records(c),list=[a,b,...(d===7?[]:[d])]
 const selected=[...new Set([f,moreFields[m]])].filter(k=>k>=0)
 const entries=list.map((i,j)=>{
   const values=selected.map(k=>j>0&&i===b&&h&&k===f?'':table[i][k])
   return {i,name:c.sweet[i][0],values}
 })
 const bins=[[],[],[]],keep=new Map()
 for(const [j,{i,name,values}]of entries.entries()){
   if(i===a)continue
   const state=result(entries[0].values,values)
   // A copy never fills a hidden field. Keep its first occurrence.
   if(!keep.has(i)){
     keep.set(i,j)
     bins[state].push(name)
   }
 }
 const k=a===b?3:result([entries[0].values[0]],[entries[1].values[0]])
 const state=!keep.size?3:bins[2].length?2:bins[0].length?0:1
 const next=table.findIndex((x,i)=>i!==a&&i!==b&&x[f]&&x[f]===table[a][f])
 return {entries,bins,k,state,next,selected}
}
function initial(s,k){
 const choices=['主栏同值','主栏可分','主栏待核','同一例']
 const why=['所问这一项相同，只看它不能分开甲乙。','有两条不同的明确记录。','空格不能当作不同颜色或不同归类。','先按名字归并，重复不增加项目。']
 const wrong=j=>[choices[j],'只在主栏比较甲乙。若非同名，先查两项是否均有资料。']
 return question('first'+s.left+s.right+s.field+s.hide,'甲乙仅按主栏能分开吗？',s.field+s.left+k,
   [choices[k],why[k]],wrong((k+1)%4),wrong((k+3)%4))
}
function remaining(s,{entries,bins,state:j,selected}){
 const yes=['仍有同值','甲可单列','还缺材料','只有甲']
 const why=['还有'+bins[0].join('、')+'与甲同值。','其余各例至少有一处明确不同，只在本组内可分。','先把'+bins[2].join('、')+'放在待核栏，不能直接剔除。','同名复选只留第一条，没有独立的另一例。']
 const wrong=i=>[yes[i],'先看有没有不同例，再查能否排除。仍有空缺的候选要优先列出。']
 return question('all'+entries.map(e=>e.i).join('')+s.hide+selected.join(''),'合看已选栏，先处理待核项，再看甲能否单列。',j+entries.length+s.field,
   [yes[j],why[j]],wrong((j+1)%4),wrong((j+2)%4))
}

function draw({entries,bins,selected},done){
 const title=j=>j===undefined?'未加栏':fields[j]
 let art=text(49,12,'底稿',blue,12)+text(160,12,'主 · '+title(selected[0]),gold,12)+text(264,12,title(selected[1]),blue,12)
 for(const [j,{name,values}]of entries.entries()){
   const y=44+j*42
   art+=tag(50,y,names[j]+' '+name,mint,94,13)
   for(const [k,x] of [160,264].entries()){
     const info=values[k]
     if(k<selected.length)art+=tag(x,y,info||'未列',info?k?blue:gold:mint,101,info?.length>5?12:13)
     else art+=line(x-22,y,x+22,y,ink)
   }
 }
 const rows=labels.map((label,j)=>[label,bins[j].join('、')||'无',j===2?'空格不作异值':'与甲对照',!!bins[j].length])
 return figure('甲为参照。'+entries.map(({name,values})=>name+'，'+values.map((w,i)=>title(selected[i])+' '+(w||'未列')).join('，')).join('。'),
   25+42*entries.length,art)+(done?ledger(rows):'')
}
// Find short names together. Keep the old register numbers as spoken labels
// and as values, so changing the display order cannot redirect a saved choice.
function chooser(title,key,list,selected){
 const entries=list.map((name,i)=>({name,i})).sort((a,b)=>a.name.length-b.name.length||b.i-a.i)
 const buttons=entries.map(({name,i})=>pick(key,i,numberedTerm(name,i),i===selected)).join('')
 return '<div class="studyGroup" role="group" aria-label="'+title+'"><small>'+title+' · 短名在前，沿用原编号</small>'+
   '<div class="studyRow" style="--cols:2">'+buttons+(key==='third'?pick(key,7,'不加',selected===7):'')+'</div></div>'
}
function problem(s,c){
 const {left:a,right:b,field:f,third:d,hide:h}=s
 const list=c.sweet.map(x=>x[0]),data=inspect(s,c),used=[...new Set(data.entries.map(e=>e.i))]
 const match=data.next
 const card=['PBR4QHAAU','PBRX9QT96',['PBRZU8L8Z','BR2E4RWV'],'PARA58SV8','PBRC85R8D','PBRVDQY8E','PBRLLZ3L4']
 return {focus:fields[f]+' · '+(d===7?'两例':'加丙对照'),subject:'从七例里锁定一项',
   controls:chooser('参照甲','left',list,a)+chooser('对照乙','right',list,b)+
     options(s,['field','主栏只看',fields],['hide','乙的主栏',['列出','收起']])+
     chooser('加一例丙','third',list,d)+
     (match>=0?group('按主栏找同值',pick('addLike',match,'补一例与甲同值的丙',d===match)):'')+
     options(s,['more','另加一栏，同栏不重复',['不添','来源部位','列肾']]),
   diagram:done=>draw(data,done),
   questions:[initial(s,data.k),remaining(s,data)],
   before:'固定七例表。列肺和列肾只问该行有没有这个字。颜色按材料部位所给的整条色签比，不拆字。',
   instruction:'先只比甲乙的主栏，再加丙或加一栏。与甲有一处明确不同就可分，仍然可能相同却缺资料的单列。重名只计一次。',
   after:'归经是登记的分类，颜色和部位是另栏。不从名称反推颜色。另一个比方不能算作本组的新观察。同值也不能据以确定用途。',
   witnesses:['R18.0 共用前提',...(f===0?['Q12.1 性','Q12.2 味']:f<3?['R18.1 查归类']:['R18.2 再看材料','Q12.0 药象']),
     ...(h?['R33.2 缺据']:[])],
   sources:[['PBRJL8A3N','BRCC58T6'],['PBRRQWG8N','BR4BTT6Z'],'PBRNS6WZP',...(!f?['PBR3EZKKX','PBR6XESCP']:[]),...used.map(i=>card[i])],
   links:[reading('双例分栏',170,{mode:0,left:a,right:b,a:3,b:h?f===1||f===2?1:2:3}),
     reading('在七例表回看甲',144,{material:a,slip:[0,3,3,2,1][f],table:0,field:f===2?4:1}),
     f===3?reading('独立色卡另比',127,{tab:0,part:1,hue:0,feel:0}):reading('另一对的气味',91,{tab:1,pair:0})],
   quiz:['两项的性味签一致，能够推出什么？',['相互替代','所列性味相同','其余各栏也相同'],1,'这一栏相同，其他特点需要逐个核查。']
 }
}
export const sweetCandidates=caseLesson(211,{left:0,right:5,third:7,field:1,more:0,hide:0},problem,
 s=>({left:(s.left+1)%7,right:(s.right+1)%7,third:7,hide:0,field:(s.field+1)%5}),'药方比较',[
 '所比是固定七例中的课堂记录，不是实物认定或功效检验。','共用归经表和局部色签，来源另列。','先在同一栏找明确差异，新增一项只重看受它影响的结果。','没有记录时仍待核，不能照相邻栏填写。'
],(s,k,n)=>k==='addLike'?{third:n}:undefined)

export {records as sweetRecords}
