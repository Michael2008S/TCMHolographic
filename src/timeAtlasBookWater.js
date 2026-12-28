import {body,names,partner,light,row,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

// V5.15 supplies the geometry and the study paths. Row numbers refer to
// the teacher's water lesson. Empty strings mean there is no arrow label.
const edgeRows=[0,1,3,4,2,5,6,8,10,9,11,12,14,15,13]
const labels=['','','别浊','','分清','升','宣','','通道','疏','降 · 清中之浊','升 · 浊中之清','浊中之浊','','']
const lines=['汗与呼气','大便','尿','三焦布散','回升','肝疏','肾至脾','心阳']
const paths=[[0,1,2,5,6,7],[0,1,2,3,4],[0,1,2,5,6,10,11,12],[0,1,2,5,6,8,9],[10,6,8,9],[13,8,9],[10,5],[14]]
const positions=[0,0,0,1,1,0,0,0,3,3,2,2,2,5,7]
const notes=[16,16,16,27,27,17,25,18,24,19,17,22,23,28,20]
const pairsFor=[1,4,2,0,3,5,6,7]
const locate=(steps,id)=>steps.indexOf(id)
const routeInfo=(s,c)=>{
 const steps=paths[s.route],end=steps[s.at],a=steps[Math.max(0,s.at-1)],b=steps[Math.max(s.at,1)]
 const edge=c.waterEdges.findIndex(([x,y])=>x===a&&y===b)
 return {steps,end,a,b,edge}
}
export function waterMap(s,c,trace,label){
 const {steps,end,edge}=trace
 let svg='<defs>'+[gold,ink].map((tone,j)=>'<marker id="river'+j+'" viewBox="0 0 9 9" refX="8" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="'+tone+'"/></marker>').join('')+'</defs>'
 for(const [i,[a,b,,curve]] of c.waterEdges.entries()){
   const on=steps.some((node,k)=>node===a&&steps[k+1]===b)
   svg+=path(curve,on?gold:ink,i===edge?3.7:on?2.4:1.4,'marker-end="url(#river'+(on?0:1)+')"'+(edge===i?' class="studyTrace"':''))
 }
 svg+=text(50,230,'别浊',blue,12)+text(84,166,'分清',blue,12)+text(120,147,'升',mint,12)+text(118,68,'宣',mint,12)+
   text(189,184,'降',blue,12)+text(247,222,'升',blue,12)+text(278,149,'疏',mint,12)+text(276,73,'通道',mint,12)
 if(s.notes)svg+=text(131,306,'图后补读',rose,12)
 const pins=c.waterNodes.slice(0,s.notes?15:14).map(([l,x,y],k)=>
   [x,y,'waterPoint',k,l,end===k,k===7?99:63,k===14?rose:mint])
 return figure(label||'图 50 依原线重排。金线是所选分路，点节点逐段回读',386,svg,pins)
}
export function route(s,c,controls){
 const info=routeInfo(s,c)
 const {steps,end,a,b,edge}=info
 const item=c.bookLessons.get('water'),node=c.waterNodes[end],heart=end===14
 const originalIndex=edge===6&&s.outlet?7:edgeRows[edge]
 const index=heart?21:s.notes?edge===6&&s.outlet?26:notes[edge]:originalIndex
 const r=item.rows[index]
 const origin=heart?'仅正文':labels[edge]?'线旁有字':'线旁无字'
 const role=node[4],scene=Number.isInteger(role)?body(role):role?{lights:[role]}:undefined
 const pos=c.waterPaths[pairsFor[s.route]][1]
 const upstream=pos.includes(end)?pairsFor[s.route]:c.waterPaths.findIndex(([,ns])=>ns.includes(end))
 const selection={route:upstream,at:c.waterPaths[upstream][1].indexOf(end)}
 const key=s.route===0?['汗','呼气'][s.outlet]:lines[s.route]
 const ref='Ⅱ 219 · 图 50　'+cite(r.bids)+' · '+(s.notes?'旁读正文':'图线复核')
 controls+=row('材料范围','notes',['原图关系','对照正文'],s.notes,2)+row('按去向追溯 · 前三项是图上的三条出路','route',lines.slice(0,s.notes?8:7),s.route,3)
 if(!s.route)controls+=row('一条图线，两种去向','outlet',['汗','呼气'],s.outlet,2)
 return {title:key+' · '+node[0]+' · '+origin,scene,controls,
   plot:waterMap(s,c,info)+compare('回读次序',[...steps].reverse().map(i=>c.waterNodes[i][0]).join(' ← '),origin,heart?'图上未画心':c.waterNodes[a][0]+' → '+c.waterNodes[b][0]+' · '+(labels[edge]||'不补动词'))+evidence(item,index),
   caption:'点图中节点，金线保持原图方向。光点标位置。回读次序只表示从下游查起。',
   bodyText:heart?'图下文字借日照和地热讨论温助。开关只控制补读，图中没有这条心阳路径。':
    s.notes?'图外另读 · '+r.from+'，'+r.verb+'，'+r.to+'。'+r.note:
      (labels[edge]?'图上这条线标为「'+labels[edge]+'」。':'图中只有连线。下方关系词来自教师的读图说明。')+r.note,
   contrast:'汗与呼气同线，分读时另计为两项。大便与尿分路。三焦至全身讲布散。肾至脾和肺至三焦两处均无箭头文字。',
   refs:ref,teachers:[original('water',index),original('R24',heart?1:edge===11?2:0)],
   ...across([reading('回到水液课 · '+node[0],15,selection),reading('肺的宣与降',29,{tab:1,object:1}),reading('另查三焦通路',17,{lens:2})]),
   quiz:['正文说到心阳，原图应如何标？',['补作原线','单列图后说明'],1,'看图 50 与图后文字的边界。连线和注释需要分别核对。']}
}
function lung({object:i,direction:j},c,controls){
 const book=c.bookLessons.get('lungs')
 const k=i+1+j*4,r=book.rows[k]
 const draw=[0,1].map(d=>{
   const y=d?165:46,hi=d===j,tone=hi?gold:ink
   return path(d?'M133 123 L80 165 L86 153 M80 165 L93 163':'M184 89 L236 46 L224 48 M236 46 L234 57',tone,hi?3:1.4)+
    text(d?176:144,y,d?'肃降 · 下内':'宣发 · 上外',hi?gold:mint)
 }).join('')
 return {title:'肺 · '+r.from+' · '+r.verb,scene:body(3),
  controls:controls+row('表 4 · 换行','object',['呼吸','精微津液','卫气与清肃'],i,3)+row('换列','direction',['宣发','肃降'],j,2),
  plot:figure('表 4 重新分行，亮线只读一栏',215,draw+circle(160,106,29,mint)+text(160,106,'肺',gold,18))+
   compare('宣发 · '+book.rows[i+1].from,book.rows[i+1].to,'肃降 · '+book.rows[i+5].from,book.rows[i+5].to)+evidence(book,k),
  caption:'固定肺。每行的两个动作要分别核对所指对象。',
  bodyText:r.note+(i===2?' 左边谈卫气，右边改谈清肃呼吸道。':i===0?' 第一册另从升出、降入读一呼一吸。':' 再去图 50 看向表、归肾和经三焦布散。'),
  contrast:'图 62 讨论肝升与肺降等脏腑的配合。改读呼吸时，别只留下肺降一个方向。',
  refs:'Ⅱ 155–157 · 表 4　Ⅰ 269–270 · 图 62',teachers:[original('lungs',k),original('R39',i?2:j)],
  ...across([reading('同一行 · 看宣降主职',13,{organ:3,role:1,breath:i}),reading('换问水液 · '+(j?'肺至肾':'宣发向外'),29,{route:j?2:0,at:5}),reading('对照升降三对',29,{tab:4})]),
  quiz:['表 4 的卫气这一行，另一列还在说卫气向下吗？',['是','另讲清肃'],1,'两栏的对象会变，要读全行。']}
}
const senses=['功能','方向','合称','诸气','脉象','舌苔','邪正']
function stomach({meaning:i},c,controls){
 const item=c.bookLessons.get('stomach'),r=item.rows[i]
 const scene=i<2?{lights:[partner(2)]}:i===2?{lights:[partner(2),light(2),partner(1)]}:null
 const pins=senses.map((word,j)=>[j<4?44+77*j:83+(j-4)*77,j<4?45:181,'meaning',j,word,i===j,69])
 let spokes=pins.map(([x,y],j)=>line(x,y,160,113,i===j?gold:ink,i===j?3:1)).join('')
 return {controls,title:'胃气 · '+senses[i]+'义',scene,
  plot:figure('七个语境共用一词，仅形体相关的义项提供空间参照',225,spokes+circle(160,113,34,gold)+text(160,113,'胃气',gold,18),pins)+evidence(item,i),
  caption:scene?'只标出这项讨论涉及的形体。':'本义项不直接定位胃。按本段语境读词。',
  bodyText:r.note+' 把“胃气”替换成「'+r.to+'」，再回查上下文是否仍相合。',contrast:'脉象、舌苔、正气三义各有限定。这里不从个人舌脉推断胃的情况。',
  refs:cite(r.bids)+' · 胃气七义第 '+(i+1)+' 项',teachers:[original('stomach',i),original('R27',2)],
  ...across([reading('脾胃合看',29,{tab:3,pair:2}),reading('三焦 · 中焦如沤',17,{lens:3,region:1}),reading('换到脾化',14,{tab:2,job:4})]),
  quiz:['读到“脉有胃气”，图上应怎样做？',['点亮胃','保留脉的描述'],1,'先看这句话在讨论什么。']}
}
const partners=['胆','小肠','胃','大肠','膀胱','三焦']
const tasks=['胆汁、决断','受盛、化物','受纳、腐熟','传导糟粕','贮尿与排尿','气、水、精微的通路']
function pair({pair:i,way:j},c,controls){
 const paired=i<5,lung=i===3,source=c.bookLessons.get(paired?'pair':'water')
 const index=paired?i:24,r=source.rows[index]
 const left=paired?names[i]:'诸气',right=partners[i],x=lung&&j?238:82,y=320-x
 const textA=lung?['传导','呼吸'][j]:'职掌'
 const feature=lung?['肺之肃降怎样为传导提供条件','大肠传导通畅如何与肺的肃降相参'][j]:tasks[i]
 const dots=[2,1,3].map((k,n)=>circle(60+100*n,164,25,k===i?gold:ink)+text(60+100*n,164,partners[k],k===i?gold:mint)).join('')
 const plot=figure('上图按职掌配对，下图另看水谷传化中的三处',229,line(82,49,238,49,ink,2)+
  (lung?path(j?'M121 42 L111 49 L121 56':'M199 42 L209 49 L199 56',gold):'')+
  circle(x,49,30,gold)+circle(y,49,30,mint)+text(82,49,left)+text(238,49,right)+text(160,26,paired?'表里':'通路',blue)+
  text(160,104,textA+' · '+tasks[i],gold)+line(60,164,260,164,ink,2)+dots+text(160,212,'传化举例 · 胃、小肠、大肠',mint,13))
 return {controls:controls+row('分别读六腑','pair',partners,i,3)+(lung?row('肺与大肠 · 换方向','way',['肺看大肠','大肠看肺'],j,2):''),
  title:paired?left+'与'+right+' · '+textA:'三焦 · 另读通路',scene:paired?{lights:[light(i),partner(i)]}:null,
  plot:plot+evidence(source,index),caption:'下排只列传化中的三处，胆、膀胱、三焦各有分工。',
  bodyText:feature+'。'+(lung?j?'本段反过来谈传导对呼吸的影响。':'这一向着眼于大肠传导。':r.note),
  contrast:'这里按五脏和所配五腑读。三焦另列为第六腑，若转入经脉配对须另看手少阳与手厥阴。',
  refs:cite(r.bids)+'　Ⅱ 78–81、119、141–146、192–194、258–261、264 · 六腑合读',teachers:[original(source.id,index),original('R27',i===2?2:0)],
  ...across([i===2&&reading('查胃气七义',29,{tab:2}),reading('另看六腑三焦',17,{lens:1}),reading('查图 50 中的分支',29,{route:[5,1,1,1,2,3][i],at:[0,2,1,3,6,5][i]})]),
  quiz:['六腑都在胃到大肠的一条线上吗？',['都在','需分职掌'],1,'传化的不同职掌不能排成一条解剖通道。']}
}
export function dynamics({mode:i},c,controls){
 const item=c.bookLessons.get('R27'),up=['肾','脾','肝'],down=['心','胃','肺']
 const y=157
 const svg=up.map((word,j)=>{
   const x=58+j*102,color=i!==2||j===1?gold:ink
   return path('M'+(x-18)+' 114 v-28 l-5 7 M'+(x+18)+' 86 v28 l5 -7',color)+
    circle(x,44,23,color)+circle(x,157,23,color)+text(x,44,down[j])+text(x,157,word)+text(x,202,['水火','中焦','升降'][j],color,13)
 }).join('')
 return {title:'气机 · '+item.rows[i].from,controls:controls+row('R27 · 换分组','mode',['三对','两组','看中央'],i,3),
  plot:figure('下排按升，上排按降。竖读成对，横读成组',226,
    (i===1?line(57,44,263,44,blue,3)+line(57,y,263,y,mint,3):'')+svg)+evidence(item,i),
  bodyText:['按列看心肾、脾胃、肝肺，比较两端的升与降。','横读下排的肾、脾、肝之升，再横读上排的心、胃、肺之降。','固定中焦，脾与胃同处而方向有别。'][i],
  contrast:'双向线讲方向配合。它既不重画表里经，也无法替代水液图里的具体对象。',
  caption:'箭头说明此例取向，位置为了便于比较。',refs:'Ⅰ 269–274 · 图 62 与正文　Ⅱ 145 · 中焦',teachers:[original('R27',i),original('R39',2)],
  ...across([reading('固定肺读宣降',29,{tab:1}),reading('换题 · 脾胃表里',29,{tab:3,pair:2})]),
  quiz:['肝肺在这里并列的依据是什么？',['同一表里对','升降相参'],1,'要先辨别分组所问的关系。']}
}
export const pathways={
 version:29,initial:{tab:0,route:0,at:5,notes:0,outlet:0,object:1,direction:0,meaning:0,pair:3,way:0,mode:0},
 change(s,k,n){
  if(k==='waterPoint'){
   if(!paths[s.route].includes(n))s.route=positions[n]
   s.at=locate(paths[s.route],n)
   return
  }
  s[k]=n
  if(k==='notes'&&!n&&s.route===7){s.route=6;s.at=1}
  if(k==='route')s.at=paths[n].length-1
  if(k==='outlet')s.at=5
  if(k==='pair')s.way=0
 },
 render(s,c){return [route,lung,stomach,pair,dynamics][s.tab](s,c,tabs(['反查图 50','固定肺','胃气七义','六腑配对','升降分组'],s.tab))}
}
