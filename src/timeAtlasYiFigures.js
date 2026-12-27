import {hours} from './timeAtlasCycles.js'
import * as book from './timeAtlasYiModel.js'
const {bits,natural,forms,matches,echoes,trigram,physical,locks,grid,direction,later,early,organs,organIDs,element,pages,context,count,months,cycle,stamp,opposite,equalCount,mod,branches,indexAt,hourAt,kin,twin,rankMate,checkedPairings}=book
export const lessons=[
 {version:'V5.7', name:'心肾相交', figure:water,
  intro:['01　/　辨位与应','心在上，为什么既济卦把火放在下？','先看人体，再互换上下卦。把形体的位置、卦画的排列和作者谈的升降分开来读。'],
  quiz:['未济卦的六爻都不当位，初与四、二与五、三与上还相应吗？',['三对仍相应','全都不相应','只有二五相应'],0,'逐对读，三对都是一阴一阳。爻与位置、爻与另一爻是两个问题。']},
 {version:'V5.8', name:'八卦取象', figure:compass,
  intro:['02　/　同卦异取','离为目，为什么又用离来讲心？','圈上的八个位置都能点。固定一个方向，或追踪同一卦，看看换一种取象规则会改变什么。'],
  quiz:['离在后天配心，又有“离为目”。按本书五行表，目配哪一脏？',['心','肝','两者都可直接推出'],1,'第二册表 1 将目列在肝一栏。《说卦》的身体取象与五行藏窍配属各有依据。']},
 {version:'V5.9', name:'十二消息', figure:timeWheel,
  intro:['03　/　由序看变','泰与否各有三阳，哪一个正在增长？','从下往上读六画，再看前一格。把同一组卦借给一年和一天，分清取象与时辰配经。'],
  quiz:['一条阳爻在最下与在最上，分别是哪一卦？',['都是复','剥、复','复、剥'],2,'从坤到复，最下先出现阳爻。从观到剥，最上还留一条阳爻。位置与前后序列缺一不可。']},
 {version:'V5.10', name:'六子六经', figure:family,
  intro:['04　/　由类看关系','六子排成三对，就能推出经脉表里吗？','先选一类经，再轮换两种配对规则。实线连起当前比较的两项，人体同步显示所选经线。'],
  quiz:['手太阴肺经与哪条经构成观络收录的表里对？',['手太阳小肠经','手阳明大肠经','足太阴脾经'],1,'巽与震可以按长女、长男并看。手太阴与手阳明的表里要另查经脉资料。']},
]

const classic={ji:['《既济》','周易/既濟'],wei:['《未济》','周易/未濟'],say:['《说卦》','周易/說卦'],su:['《阴阳应象大论》','重廣補注黃帝內經素問_(四部叢刊本)/卷第二']}

function source(...refs){
 return refs.map(r=>{
   if(typeof r==='string'){
     const [name,url]=classic[r]
     return `<a href="https://zh.wikisource.org/wiki/${url}" target="_blank" rel="noreferrer">${name} ↗</a>`
   }
   const [vol,page,fig]=r
   return `<span>${vol===1?'Ⅰ':'Ⅱ'} ${page}${fig?' '+fig:''}</span>`
 }).join('')
}

const b=(action,i,content,pressed,extra='')=>`<button type="button" data-yi="${action}" data-n="${i}" ${pressed==null?'':`aria-pressed="${pressed}"`} ${extra}>${content}</button>`
const select=(label,key,names,idx)=>`<div class="label">${label}</div><div class="yiRow" role="group" aria-label="${label}">${names.map((name,i)=>b(key,i,name,idx===i)).join('')}</div>`
const note=(h,idea,extra)=>`<h2>${h}</h2><p>${idea}</p><p class="insight">${extra}</p>`
const gold='#ffcf88',cream='#f6f1d8',gray='#b1ccc5',blue='#93d4ff',red='#ff9f7e',mint='#86e1c4'
const txt=(x,y,t,col=cream,sz=15,attrs='')=>`<text x="${x}" y="${y}" fill="${col}" font-size="${sz}" text-anchor="middle" ${attrs}>${t}</text>`
const line=(x,y,w,h,v,col)=>v==='1'?`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="1" fill="${col}"/>`:[0,.58].map(k=>`<rect x="${x+k*w}" y="${y}" width="${w*.42}" height="${h}" rx="1" fill="${col}"/>`).join('')
function pile(x,y,w,h,seq,col){
 const step=h/seq.length
 return [...seq].map((v,i)=>line(x-w/2,y+h/2-(i+.78)*step,w,step*.56,v,typeof col==='function'?col(v,i):col)).join('')
}
const mini=seq=>`<svg viewBox="0 0 28 ${seq.length*6}" aria-hidden="true">${pile(14,seq.length*3,28,seq.length*6,seq,'currentColor')}</svg>`
const svg=(label,inner,h=324)=>`<svg role="img" aria-label="${label}" viewBox="0 0 360 ${h}">${inner}</svg>`
const path=(d,c,w=1,opts='')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" ${opts}/>`
const rowName=['初','二','三','四','五','上']
const yao=(v,i)=>i===0?('初'+(v==='1'?'九':'六')):i===5?('上'+(v==='1'?'九':'六')):((v==='1'?'九':'六')+rowName[i])
const currColor=g=>g==='坎'?blue:red
function water(s){
 const mode=s.layer,idx=s.gua,seq=forms[idx],low=trigram(seq.slice(0,3)),high=trigram(seq.slice(3)),heading=book.titles[idx],odd=matches(seq),pairs=echoes(seq)
 const title=heading.slice(2)
 let chart='',legend='',read=''
 if(mode===0){
   const arrow=(x,y,d,c)=>`<g transform="translate(${x} ${y}) scale(1 ${d})">${path('M0 -32V32M-6 24L0 32L6 24',c,2.4)}</g>`
   chart=txt(180,38,title,cream,25,'class="classic"')+path('M32 164H328','#4d716b',1,'stroke-dasharray="3 5"')
   for(const [g,y,lab] of [[high,108,'上卦'],[low,220,'下卦']]){
    const color=currColor(g)
    chart+=txt(53,y-9,lab,gray,14)+txt(53,y+18,g+' · '+natural[g],color,18)+pile(173,y,130,83,bits[g],color)+arrow(278,y,g==='坎'?1:-1,color)+txt(309,y+6,g==='坎'?'降':'升',color,15)
   }
   chart+=txt(180,299,idx?'火在水上　·　趋向相背':'水在火上　·　趋向相交',gold,17)
   legend='卦中水趋下、火趋上　·　实为阳，断为阴'
   read=idx?note('上离下坎，水火各趋一端','未济把火放在上，水放在下。按火升水降的读法，两种趋势彼此远离。这与人体中心高、肾低的外形恰好相似。','形体上的高低不能用来判断“心肾不交”。切到「读心肾」，再选「既济」，看作者怎样借这对卦谈功能。'):note('上坎下离，取水火相济','既济的水在上，火在下。想象把一壶水架在火上，作者取的是两者能发生作用这一点。坎取水，离取火，再把这层关系借给肾与心。','试着切换到「未济」。换的是两个三画卦的位置，人体中的心和肾不用搬动。')
 }else if(mode<3){
   const pos=i=>265-i*39-(i>2?15:0)
   chart+=txt(172,26,mode===1?'这条爻与位置相配吗？':'上下卦的同一层相应吗？',cream,17)
   chart+=path('M14 160H346','#527570',1,'stroke-dasharray="4 5"')
   for(let i=0;i<6;i++){
    const y=pos(i),g=i>2?high:low,mid=i===1||i===4
    chart+=txt(34,y+5,yao(seq[i],i),gray,15)+pile(135,y,117,21,seq[i],currColor(g))
    if(mode===1)chart+=txt(246,y+5,(i%2?'阴':'阳')+'位',gray)+txt(313,y+5,odd[i]?'当位':'失位',odd[i]?mint:gold,15)
    if(mid)chart+=path('M57 '+(y-7)+'v14',gold,3)
   }
   if(mode===2){
     for(let i=0;i<3;i++){
      const x=228+i*35,y1=pos(i),y2=pos(i+3),c=[mint,gold,cream][i]
      chart+=path(`M205 ${y1}H${x-7}Q${x} ${y1} ${x} ${y1-7}V${y2+7}Q${x} ${y2} ${x-7} ${y2}H205`,c,1.65)+`<circle cx="${x}" cy="${(y1+y2)/2}" r="9" fill="#113634" stroke="${c}"/>`+txt(x,(y1+y2)/2+4,'应',c,12)
     }
   }
   const n=odd.filter(Boolean).length
   chart+=txt(180,310,`${title}　·　${n} 爻当位　·　${pairs.filter(Boolean).length} 对相应`,gold,16)
   legend='从下往上读　·　金色短线标出二、五中位'
   read=mode===1?note(idx?'未济，六爻都失位':'既济，六爻都当位','初、三、五取阳位，二、四、上取阴位。阳爻在阳位、阴爻在阴位，称为当位。两卦都有三阴三阳，互换上下卦后，六个位置的结果恰好反转。','二与五分别居下卦和上卦的中间。居中与当位是两件事。再点「看相应」，试试失位是否一定无应。'):note('两卦都有三对相应','初与四、二与五、三与上分别是两卦的下、中、上三层。比较对应两爻，一阴一阳就相应。切换既济与未济，三条连线都保留。','《未济·彖》明言“虽不当位，刚柔应也”。这里说的是爻与爻的关系。作者讲水火能否互济，还加入了位置和趋势。')
 }else{
   const arrow=(col,x,y,sign)=>`<g transform="translate(${x} ${y}) scale(${sign})">${path('M0 58Q-45 0 0 -58M-15 -54L0 -58L1 -42',col,2.5)}</g>`
   chart=txt(180,28,'心在上　·　离火',red,17)+pile(180,77,99,60,bits.离,(v,i)=>i===1?gold:red)+txt(180,303,'肾在下　·　坎水',blue,17)+pile(180,241,99,60,bits.坎,(v,i)=>i===1?gold:blue)
   if(idx){
    chart+=path('M72 139V51M65 60L72 51L79 60',red,2.5)+txt(73,161,'火升',red,16)+path('M288 184V272M281 263L288 272L295 263',blue,2.5)+txt(288,167,'水降',blue,16)
   }else chart+=arrow(blue,105,160,1)+arrow(red,255,160,-1)+txt(37,165,'水升',blue,16)+txt(323,165,'火降',red,16)
   chart+=txt(180,154,idx?'顺其本性':'互为条件',cream,20,'class="classic"')+txt(180,177,'升降示意',gray,13)
   legend='金色标出中爻　·　上下按人体方位，非重卦'
   read=idx?note('只看本性，何以相交？','作者先设问，火本来向上，水本来向下。若只按心在上、肾在下去看，恰能比作未济。为何还会谈到水升火降？','切到既济看看。两组三画仍按心肾方位摆放，变化只在箭头。'):note('取坎中一阳、离中一阴','作者用坎中的阳爻比拟蒸水上行的动力，离中的阴爻比拟引火下行的条件。他尤其强调前者。两种方向互相帮助，便借“既济”讲心肾相交。','第一册图 53 按心肾位置画动势，第二册图 5 按上下卦画组合。两图回答的问题不同。箭头只示意作者的类比。')
 }
 return {
  bodyhead:'心与双肾 · 位置参照',
  fighead:mode===3?'作者的心肾升降图解':heading+' · '+(idx?'第六十四卦':'第六十三卦'),
  diagram:svg(heading+'，'+legend,chart),
  legend,
  read,
  controls:select('互换上下卦','gua',['水火既济','火水未济'],idx)+select('选择读法','layer',['看卦象','查当位','看相应','读心肾'],mode),
  under:'可拖转人体。卦画与箭头只在图解中变化。',
  refs:mode===3?source([1,160,'图53'],[1,161],[1,270,'图63'],[2,249],[2,250]):mode===0?source([1,159],[2,48,'图5'],[2,49,'图6'],'ji','wei'):source([1,125],[1,133],[1,162],'ji','wei'),
  lights:[['heart',red,'心'],['kidneys',blue,'双肾']]
 }
}

const palette={liver:'#98e9c3',lungs:'#feeecb',heart:'#ff9a7d',kidneys:'#95d2ff',spleen:'#f3cc87',digestive:'#fac478'}
function ring(action,index,n,center,seq,label,peer=-1){
 let buttons='',rays=''
 for(let j=0;j<n;j++){
    const angle=(n===8?Math.PI:Math.PI/2)+2*j*Math.PI/n
    const x=50+39.3*Math.cos(angle),y=50+39.3*Math.sin(angle)
    buttons+=b(action,j,mini(seq(j))+`<b>${label(j)}</b>`,j===index,`style="left:${x}%;top:${y}%" class="${n===12?'twelve':''} ${j===peer?'yiPeer':''}" aria-label="${label(j)}"`)
    if(j===index||j===peer)rays+=path(`M${180+88*Math.cos(angle)} ${180+88*Math.sin(angle)}L${3.6*x} ${3.6*y}`,j===index?gold:mint,2.2,j===peer?'stroke-dasharray="4 5"':'')
 }
 const ticks=Array.from({length:n*6},(_,j)=>`<path transform="rotate(${j*360/(n*6)} 180 180)" d="M180 81v${j%6?4:9}" stroke="${j%6?'#457069':'#a4cabe'}"/>`).join('')
 return `<div class="yiWheel">${svg('选择任意一格对读',`<circle cx="180" cy="180" r="142" fill="none" stroke="#53766d"/><circle cx="180" cy="180" r="87" fill="#163c3b" stroke="#668780"/>${ticks}${rays}${center}`,360)}${buttons}</div>`
}
function compass(s){
 const i=s.dir,mode=s.lens,plate=grid(mode),g=plate[i],d=direction[i],a=later[i],e=early[i],who=physical[g],slot=organs[i],phase=element[i],elementID=organIDs[i],ePos=direction[early.indexOf(g)],lPos=direction[later.indexOf(g)],readings=['后天八卦','先天八卦','形体取象']
 const isBody=mode===2,back=mode===1
 const center=txt(180,134,isBody?'《说卦》':d+' 方',gray,15)+txt(180,179,g+' · '+natural[g],cream,29,'class="classic"')+txt(180,211,isBody?'取象于'+who:back?'同向后天为'+a:slot+' · '+phase,gold,17)+txt(180,237,isBody?'借后天图定位':back?'先天八卦':'后天八卦',gray,13)
 const diagram=ring('dir',i,8,center,j=>bits[plate[j]],j=>direction[j]+' '+plate[j])
 const h=isBody?g+'为'+who:back?d+'方，先天'+e+'、后天'+a:a+natural[a]+'与'+slot+phase
 const idea=isBody?('《说卦》就形体取象，把'+g+'与'+who+'相提并论。'+(g==='离'?'第一册图 24 也把离标在眼部。可是在五行归类表里，目与肝同列，心与舌同列。':g==='艮'?'这里讲手。换到后天藏象，艮在东北，作者配胃。':g==='震'?'这里讲足。换到后天藏象，震在东方，作者配肝。':'这里选的是人体部位。五脏配属和五窍又要另查。')):back?'固定'+d+'方，先天图在这里放'+e+natural[e]+'，后天图放'+a+natural[a]+'。作者以后天图组织藏象，以先天图参照阴阳背景。人体保留同方后天所读的'+slot+'。':context[i]
 const compare=isBody?'形体取象沿用后天方位方便查找。卦与部位的比拟不能替代藏窍关系。':`追踪${g}卦，它在先天图居${ePos}，在后天图居${lPos}。`+(s.hold?'当前锁定卦名，切换图式时选中位置会移动。':'当前锁定方位，切换图式时选中的卦名会变。')
 const lights=isBody?[]:[[elementID,palette[elementID],slot==='胃'?'食管与胃':slot]]
 return {
  bodyhead:isBody?'形体 · '+who+'部示意':(back?'同方后天 · ':'后天配属 · ')+slot,
  fighead:readings[mode]+' · 南上北下',
  diagram,
  legend:'东在左，西在右　·　卦画均正放，从下读起',
  controls:select('选择取象依据','lens',readings,mode)+select('切图时保留什么？','hold',['固定方位','追踪同一卦'],s.hold),
  read:note(h,idea,compare),
  under:isBody?'图上的点是大致区域，不作穴位定位。':'模型借同名器官提示位置，图中方位不随它旋转。',
  refs:isBody?source([1,76,'图24'],[2,29,'表1'],[2,75],'say','su'):source([2,52,'图8–9'],[2,pages[i]],[1,329],[1,330],'say'),
  lights,
  spot:isBody?[locks[g],gold,who==='股'?'大腿':who==='目'?'眼区':who]:null
 }
}

const byId=id=>hours.find(h=>h.id===id)
function timeWheel(s,time){
 const isHour=s.scale===0,i=isHour?indexAt(time):s.step,g=cycle[i],seq=stamp(i),before=stamp(i-1),n=count(seq),prev=count(before),growing=n>prev,opp=opposite(i),peer=equalCount(i),hour=hours[hourAt(i)],branch=branches[i]
 const center=txt(180,133,isHour?hour.label:months[i]+'月 · 建'+branch,gray,15)+txt(180,170,g,cream,29,'class="classic"')+pile(180,208,64,53,seq,v=>v==='1'?gold:mint)+txt(180,253,n+' 阳　'+(6-n)+' 阴',gray,13)
 const diagram=ring('step',i,12,center,stamp,j=>branches[j]+'·'+cycle[j],opp)
 const compare=peer<0?'此处是转折前的端点，找不到另一卦有同样多的阳爻。':`同有 ${n} 条阳爻的${cycle[peer]}卦，阳爻在${growing?'上':'下'}面，处在另一段趋势中。`
 const action=select('读哪个时间尺度？','scale',['一日 · 时辰','一年 · 月序'],s.scale)+`<div class="label">相邻只换一画 · 圆盘可点选</div><div class="yiRow">${b('step',mod(i-1,12),'上一步')}${b('step',mod(i+1,12),'下一步')}${b('step',opp,'对面 · '+cycle[opp])}${peer<0||peer===opp?'':b('step',peer,'同数 · '+cycle[peer])}</div>`
 const next=cycle[(i+1)%12]
 const idea=`${cycle[mod(i-1,12)]} → ${g} → ${next}。从上一格到这里，${rowName[i%6]}爻由${growing?'阴转阳':'阳转阴'}，阳爻从 ${prev} 条变为 ${n} 条。${compare}`
 const peek=isHour?`${hour.label}（${hour.span}）在观络另配${hour.name}。同一个地支可查两份资料，卦画推不出经线。`:`本书把${g}配${months[i]}月，月建为${branch}。这里只看书中次序，不换算某个公历日，也不按时辰点亮经脉。`
 return {
  bodyhead:isHour?'时辰另查 · '+hour.name:'月序 · 保留人体参照',
  fighead:'十二消息 · '+(isHour?hour.label+' · '+g:months[i]+'月 · '+g),
  diagram,
  legend:'虚边是对面卦　·　两卦在六个位置逐爻相反',
  controls:action,
  read:note(g+'　'+(growing?'阳长阴消':'阴长阳消'),idea,peek),
  under:isHour?'金色为所选时辰的双侧经线，点表示示意标记。':'没有从月份直接指向某条经线的连线。',
  refs:source([1,166],[1,331],[1,332,'图86'],[1,333],[1,334]),
  routes:isHour?[hour.id]:[]
 }
}

function family(s){
 const idx=s.family,rank=s.rule===0,j=rank?rankMate(idx):twin[idx],k=kin[idx],peer=kin[j],ids=checkedPairings(idx,s.limb,rank),names=ids.map(id=>byId(id).name),dual=rankMate(idx)===twin[idx]
 const buttons=kin.map(([title,g,role],i)=>b('family',i,`<b>${mini(bits[g])}${title}</b><small>${g} · ${role}</small>`,idx===i,`style="grid-area:${i%3+2}/${i<3?1:3}" class="${j===i?'yiPeer':''}"`)).join('')
 let wires=''
 for(let row of [0,1,2].sort((a,b)=>+(a===idx%3)-+(b===idx%3))){
   const to=rank?row:twin[row]-3,sel=idx===row||j===row,y=40.5+81*row,z=40.5+81*to
   const d=`M0 ${y} C46 ${y} 54 ${z} 100 ${z}`
   wires+=path(d,'#102e2e',7)+path(d,sel?gold:'#7da099',sel?2.8:1.6,sel?'':'stroke-dasharray="4 5"')
 }
 const diagram=`<div id="yiFamily"><span>三阴</span><span class="op">${rank?'同排行':'表里'}</span><span>三阳</span><svg aria-hidden="true" viewBox="0 0 100 243" preserveAspectRatio="none">${wires}</svg>${buttons}</div>`
 const idea=rank?`作者把${k[0]}比作${k[1]}（${k[2]}），把${peer[0]}比作${peer[1]}（${peer[2]}）。此处按长、中、少并排，比较的是次序。`:`按观络的表里资料，${names[0]}与${names[1]}相配。另按排行，${k[1]}与${kin[rankMate(idx)][1]}同为${['长','中','少'][idx%3]}。`
 const last=dual?'这一组恰好重合。再选太阴或少阴试试，就会发现两种配对规则并不等价。':rank?`按经脉表里，${k[0]}应与${kin[twin[idx]][0]}配。切到「按经脉表里」，看配对与紫线怎样变化。`:'所选的金色经线不变，换的是与它对读的另一条。卦中子女的排行不能替代表里资料。'
 return {
  bodyhead:s.limb?'足经对照':'手经对照',
  fighead:rank?'六子卦 · 排行类比':'六经 · 表里资料',
  diagram,
  legend:`<span style="color:${gold}">金 · ${names[0]}</span>　<span style="color:#efadfc">紫 · ${names[1]}</span>`,
  controls:select('两侧按什么配对？','rule',['按六子排行','按经脉表里'],s.rule)+select('三维图上看哪一组？','limb',['看手经','看足经'],s.limb),
  read:note(k[0]+'与'+peer[0]+'，'+(rank?'同排行':'互为表里'),idea,last)+
    '<div class="yiChannels">'+[k,peer].map(([title,g,,hand,foot])=>
      '<div><b>'+title+' · '+g+'</b>'+[hand,foot].map((id,pos)=>'<span class="'+(s.limb===pos?'lit':'')+'">'+byId(id).name+'</span>').join('')+'</div>').join('')+'</div>',
  under:rank?'实线仅比较排行，原书用“意近”“相似”说明类比。':'实线按表里关系连接。经线均为模型示意。',
  refs:source([1,78],[1,82],[2,292],'say'),
  routes:ids
 }
}
