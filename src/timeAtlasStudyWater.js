import {row,figure,text,path,body,partner,group,pick,linked} from './timeAtlasStudyKit.js'

// This is a reading of 象之篇 fig. 50, laid out as a schematic. Edges
// describe verbs in the text, never paths or a quantitative fluid model.
export const waterNodes=[
 ['水谷',38,31,'饮食是讨论的起点。图中先接胃、小肠，再问清浊如何分路。'],
 ['胃',38,106,'胃受纳、腐熟水谷。与脾的运化相对，分清“纳”和“运”两个动词。',partner(2)],
 ['小肠',38,187,'小肠主受盛化物、泌别清浊。图中一支联系脾的转输，一支联系大肠的传导。',partner(1)],
 ['大肠',38,270,'图上接小肠“别浊”一支，再看传导与糟粕排出。正文还从胃肠与脾的配合谈津液生成。',partner(3)],
 ['大便',38,353,'这是图中与大肠传导相连的去向。并看尿、汗、呼气，可知作者分列了多种排出方式。'],
 ['脾',134,187,'运化水液，升清上输于肺。由脾读水液强调吸收与转输，换到胃则侧重受纳。',2],
 ['肺',134,105,'肺行水的两面，一是宣发向表，一是肃降向下。还可从肺联系三焦的通道与周身的布散。',3],
 ['汗与呼气',134,31,'沿肺的宣发看向外的一支。汗和呼出水气在此并列，实际生理机制各有不同。'],
 ['三焦',233,105,'图中三焦是水液布散的通道。这里既没有按上中下划界，也没有改画成手少阳经的走向。'],
 ['全身',277,31,'布散的去向。这里强调津液的滋润和濡养。全身不能缩写成一个局部器官。'],
 ['肾',224,270,'肾主水，书中从气化讲升清降浊，又从温煦推动谈它与肺脾的配合。清浊是图中的功能用语。',4],
 ['膀胱',131,353,'图中下行的一支归于膀胱。贮与排是两件事，作者借肾的气化和开合来讲配合。',partner(4)],
 ['尿',260,353,'读到此处可以回问，主水、贮藏和排出分别由哪几个词来讲。画面不模拟尿量。'],
 ['肝',277,187,'图中肝以疏泄助水液运行，连向三焦。“疏”说的是调畅，不能读成水从肝流出。',0],
 ['心',131,270,'图 50 未画心。作者在图下另借日光与地热比喻心阳温助。这是正文的补充阐释，图上用虚线框标出。',1]
]
// Keep a connection list for tests, reverse lookup and explicit branch labels.
export const waterEdges=[
 [0,1,'受纳','M38 50V81'],[1,2,'传下','M38 125V162'],
 [2,3,'别浊','M38 206V245'],[3,4,'传导','M38 289V328'],
 [2,5,'分清','M70 187H98'],[5,6,'上输','M134 168V130'],
 [6,7,'宣发','M134 86V56'],[6,8,'布散','M166 105H197'],
 [8,9,'通道','M244 85L262 56'],[13,8,'疏泄','M267 168L248 130'],
 [6,10,'降 · 清中之浊','M152 124Q205 163 213 245'],
 [10,6,'升 · 浊中之清','M232 251Q246 164 163 124'],
 [10,11,'浊中之浊','M201 289L156 329'],[11,12,'贮排','M163 353H224'],
 [10,5,'温助','M200 255L155 209']
]
export const paths=[
 ['转输与布散',[0,1,2,5,6,8,9]],['宣发向外',[5,6,7]],['下行与贮排',[6,10,11,12]],
 ['清者再升',[10,6,8,9]],['糟粕传导',[2,3,4]],['疏泄助行',[13,8,9]],['气化温助',[10,5,6]],['正文补读',[14]]
]
const agree=(edge,steps)=>steps.some((n,i)=>n===edge[0]&&steps[i+1]===edge[1])
function diagram(steps,at){
 const node=steps[at],gold='#f6cc83',base='#517c78'
 const marker=(name,c)=>`<marker id="water${name}" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto"><path d="M0 0L8 4L0 8Z" fill="${c}"/></marker>`
 let svg=`<defs>${marker(1,gold)}${marker(0,base)}</defs>`
 for(const edge of [...waterEdges].sort((a,b)=>Number(agree(a,steps))-Number(agree(b,steps)))){
   const on=agree(edge,steps),here=on&&edge[1]===node
   svg+=path(edge[3],on?gold:base,on?2.6:1.5,'marker-end="url(#water'+Number(on)+')"'+(here?' class="studyTrace"':''))
 }
 svg+=text(38,230,'别浊','#b8cec6',12)+text(85,171,'分清','#b8cec6',12)+
   text(128,144,'上输','#b8cec6',12)+text(196,206,'降','#cfeaf6',13)+text(246,223,'升','#cfeaf6',13)+
   text(131,309,'正文补读','#ddb6e7',12)+`<rect x="95" y="245" width="72" height="50" rx="15" fill="none" stroke="#cfa8d6" stroke-dasharray="4 4"/>`
 const pins=waterNodes.map(([l,x,y],i)=>[x,y,'node',i,steps.includes(i)&&node!==i?`<b>${l}</b>`:l,node===i,i===7?93:62,i===14?'#e5b0e9':'#9fe8de'])
 return figure('水液功能关系。金线表示选中的读法，虚框为正文补读',387,svg,pins)
}
function change(s,k,n){
 if(k==='route'){s.route=n;s.at=0}
 if(k==='at')s.at=n
 if(k==='node'){
   if(!paths[s.route][1].includes(n))s.route=paths.findIndex(p=>p[1].includes(n))
   s.at=paths[s.route][1].indexOf(n)
 }
}
function render({route,at}){
 const [topic,steps]=paths[route],i=steps[at]
 const [label,,,description,role]=waterNodes[i]
 const scene=Number.isInteger(role)?body(role):{lights:role?[role]:[],legend:role?'腑形仅供位置参照':'功能图示 · 此项不作局部定位'}
 const cue=steps.map((id,n)=>{
   const edge=waterEdges.find(([a,b])=>a===steps[n-1]&&b===id)
   return (edge?' → ':'')+waterNodes[id][0]
 }).join('')
 const edge=waterEdges.find(([a,b])=>a===steps[at-1]&&b===i)
 const controls=row('选一条读法','route',paths.map(p=>p[0]),route,2)+
   `<div class="waterStep">${pick('at',Math.max(0,at-1),'上一步',null,at?'':' disabled')}<span>${at+1} / ${steps.length}</span>${pick('at',Math.min(steps.length-1,at+1),'下一步',null,at+1===steps.length?' disabled':'')}</div>`
 const links=[]
 if([5,6,10,13].includes(i))links.push({version:13,selection:{organ:role,part:0,role:({5:0,6:1,10:1,13:0})[i]},label:i===6?'宣发肃降 · 表 4':'回看'+label+'的主功能'})
 if(i===8)links.push({version:17,selection:{lens:2},label:'三焦 · 换个语境'})
 const contrast=i===14?'心只见于这一段说明。虚框与金色连线刻意分开，方便核对图文。':
   '金线只标当前读法。肾主水讲功能，五行之水讲归类，经水借江河取象。'
 const bodyText=(edge?`<b>${waterNodes[edge[0]][0]} → ${label}</b>　${edge[2]}。</p><p>`:'')+description
 return {controls,subject:label,title:label+' · '+topic,scene,
  plot:diagram(steps,at),caption:cue+'。点节点或逐段读。',bodyText,contrast,
  related:links.length?group('联系上一层',links.map((r,i)=>linked(i,r.label)).join('')):'',links,
  refs:'Ⅱ 218–220 · 图 50 及图下正文，参读 123–130、156、159–166、258–269',
  quiz:i===14?['哪一脏见于图下说明，没有画在图 50 内？',['肝','心'],1,'图示肝助疏泄，正文另提心阳。']:
    ['按这张图，清者再升与下入膀胱在哪一处分路？',['脾','肺','肾'],2,'书中以肾的气化解释再次分清与别浊。']}
}
export const water={name:'水液运行',version:15,initial:{route:0,at:4},change,render,
 words:{'水液代谢':{},'津液代谢':{},'水液运行图':{},'通调水道':{},'肺脾肾与水液':{},'膀胱气化':{route:2,at:2},'三焦水道':{route:0,at:5},'肝疏泄助行水':{route:5,at:0}}}
