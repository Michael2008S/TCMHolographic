import {hours} from './timeAtlasCycles.js'
import {numberedTerm} from './timeAtlasStudyKit.js'
import {figureButton} from './timeAtlasSixEntries.js'
import {describe,levels,operations,gua,changed} from './timeAtlasYiLab.js'
import * as book from './timeAtlasYiModel.js'
const {bits,natural,forms,matches,echoes,trigram,physical,locks,grid,direction,later,early,organs,organIDs,element,pages,context,count,months,cycle,stamp,opposite,equalCount,mod,branches,indexAt,hourAt,kin,twin,rankMate,checkedPairings}=book
export const lessons=[
 {version:'V5.7', name:'心肾相交', figure:water,
  intro:['01　/　辨位与应','心在上，为什么既济卦把火放在下？','先看人体，再互换上下卦。把形体的位置、卦画的排列和作者谈的升降分开来读。'],
  quiz:['未济卦的六爻都不当位，初与四、二与五、三与上还相应吗？',['三对仍相应','全都不相应','只有二五相应'],0,'逐对读，三对都是一阴一阳。爻与位置、爻与另一爻是两个问题。']},
 {version:'V5.8', name:'八卦取象', figure:compass,
  intro:['02　/　同卦异取','离为目，为什么又用离来讲心？','圈上的八个位置都能点。固定一个方向，或追踪同一卦，看看换一种取象规则会改变什么。'],
  quiz:['离在后天配心，又有“离为目”。按本书五行表，目配哪一脏？',['心','肝','两者都可直接推出'],1,'第二册表 344 将目列在肝一栏。《说卦》的身体取象与五行藏窍配属各有依据。']},
 {version:'V5.9', name:'十二消息', figure:timeWheel,
  intro:['03　/　由序看变','泰与否各有三阳，哪一个正在增长？','从下往上读六画，再看前一格。把同一组卦借给一年和一天，分清取象与时辰配经。'],
  quiz:['一条阳爻在最下与在最上，分别是哪一卦？',['都是复','剥、复','复、剥'],2,'从坤到复，最下先出现阳爻。从观到剥，最上还留一条阳爻。位置与前后序列缺一不可。']},
 {version:'V5.10', name:'六子六经', figure:family,
  intro:['04　/　由类看关系','六子排成三对，就能推出经脉表里吗？','先选一类经，再轮换两种配对规则。实线连起当前比较的两项，人体同步显示所选经线。'],
  quiz:['手太阴肺经与哪条经构成观络收录的表里对？',['手太阳小肠经','手阳明大肠经','足太阴脾经'],1,'巽与震可以按长女、长男并看。手太阴与手阳明的表里要另查经脉资料。']},
 {version:'V5.11', name:'五脏圆运动', figure:pivot,
  intro:['05　/　从四到五','只有四季，五脏中的脾放在哪里？','拨动四方，沿着春夏秋冬读一圈，再试试晨午夕夜。点圆心，看看土为什么还有另一种画法。'],
  quiz:['如果从四季切到一日，图里的中央需要改成一个新时辰吗？',['是，补一个时辰','不需要'],1,'这里的中央取枢转。第二册还列举其他配时方法，要另行标明。']},
 {version:'V5.12',name:'卦象推演',figure:lab,
  intro:['06　/　从组合到变化','交换上下卦，哪些爻位的阴阳会变？','选择上卦和下卦，或直接点一条爻。对照变动前后，再沿记录回看每一步。'],
  quiz:['泰与否互换上下卦后，哪一项保持不变？',['当位爻数','各爻的位置与阴阳','相应的对数'],2,'泰有四爻当位，否有两爻当位。两卦都是三对相应。']},
]

const classic={table:['《周易》卦序','周易#六十四卦速查表'],ji:['《既济》','周易/既濟'],wei:['《未济》','周易/未濟'],say:['《说卦》','周易/說卦'],su:['《阴阳应象大论》','重廣補注黃帝內經素問_(四部叢刊本)/卷第二']}

function source(...refs){
 return refs.map(r=>{
   if(typeof r==='string'){
     const [name,url]=classic[r]
     return `<a href="https://zh.wikisource.org/wiki/${url}" target="_blank" rel="noreferrer">${name} ↗</a>`
   }
   const [vol,id,fig]=r
   const group=vol===1?'A':vol===2?'B':null
   if(!group||typeof id!=='string'||!/^([AB])K[A-HJ-NP-Z2-9]{6}$/.test(id)||id[0]!==group)return ''
   return `<span>${vol===1?'第一册':'第二册'} ${id}${fig?' '+fig:''}</span>`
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
   read=idx?note('只看本性，何以相交？','作者先设问，火本来向上，水本来向下。若只按心在上、肾在下去看，恰能比作未济。为何还会谈到水升火降？','切到既济看看。两组三画仍按心肾方位摆放，变化只在箭头。'):note('取坎中一阳、离中一阴','作者用坎中的阳爻比拟蒸水上行的动力，离中的阴爻比拟引火下行的条件。他尤其强调前者。两种方向互相帮助，便借“既济”讲心肾相交。','第一册图 308 按心肾位置画动势，第二册图 447 按上下卦画组合。两图回答的问题不同。箭头只示意作者的类比。')
 }
 return {
  bodyhead:'心与双肾 · 位置参照',
  fighead:mode===3?'作者的心肾升降图解':heading+' · '+(idx?'第六十四卦':'第六十三卦'),
  diagram:svg(heading+'，'+legend,chart),
  legend,
  read,
  controls:select('互换上下卦','gua',['水火既济','火水未济'],idx)+select('选择读法','layer',['看卦象','查当位','看相应','读心肾'],mode)+(mode===3?figureButton('wm'):''),
  under:'可拖转人体。卦画与箭头只在图解中变化。',
  refs:mode===3?source([1,'AKTYAHND','图308'],[1,'AK2DU5DG'],[1,'AKJWPFEC','图420'],[2,'BKK7UDP2'],[2,'BKEWKRTB']):mode===0?source([1,'AKQ45GMG'],[2,'BKTXHWJZ','图447'],[2,'BKL8WCJR','图406'],'ji','wei'):source([1,'AKE5PEU3'],[1,'AK9HV6HC'],[1,'AKAXZFVK'],'ji','wei'),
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
 const idea=isBody?('《说卦》就形体取象，把'+g+'与'+who+'相提并论。'+(g==='离'?'第一册图 442 也把离标在眼部。可是在五行归类表里，目与肝同列，心与舌同列。':g==='艮'?'这里讲手。换到后天藏象，艮在东北，作者配胃。':g==='震'?'这里讲足。换到后天藏象，震在东方，作者配肝。':'这里选的是人体部位。五脏配属和五窍又要另查。')):back?'固定'+d+'方，先天图在这里放'+e+natural[e]+'，后天图放'+a+natural[a]+'。作者以后天图组织藏象，以先天图参照阴阳背景。人体保留同方后天所读的'+slot+'。':context[i]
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
  refs:isBody?source([1,'AKKBB6PL','图442'],[2,'BKNMU9CC','表344'],[2,'BKCLPXG7'],'say','su'):source([2,'BKBGNX3E','图368、310'],[2,pages[i]],[1,'AKMDYEUQ'],[1,'AKRGERH8'],'say'),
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
  refs:source([1,'AK3N7VRC'],[1,'AKFNPLV2'],[1,'AK3R3F8P','图309'],[1,'AKHUHLNA'],[1,'AKBPKMDK']),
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
  refs:source([1,'AKQV9N28'],[1,'AK9QAJAU'],[2,'BKGRAQTD'],'say'),
  routes:ids
 }
}

// Each compass position supplies its own label, phase and teaching cue.
const compassPoints=[
 {name:'肝',position:'东',trigram:'震',element:'木',image:'少阳',sid:'liver',day:'晨',year:'春',cue:'初升',reference:'BK6W6TR7'},
 {name:'心',position:'南',trigram:'离',element:'火',image:'太阳',sid:'heart',day:'午',year:'夏',cue:'当空',reference:'BKBS2585'},
 {name:'肺',position:'西',trigram:'兑',element:'金',image:'少阴',sid:'lungs',day:'夕',year:'秋',cue:'将落',reference:'BKG972S4'},
 {name:'肾',position:'北',trigram:'坎',element:'水',image:'太阴',sid:'kidneys',day:'夜',year:'冬',cue:'深藏',reference:'BKKELXC6'},
 {name:'脾胃',position:'中',trigram:'坤艮',element:'土',image:'至阴',sid:'spleen',day:'中轴',year:'中轴',cue:'枢转',reference:'BK3EP4WF'},
]
function pivot(s){
 const axisControls=select('选择观察关系','axis',['四方','心肾上下','肝肺左右','脾胃中轴'],s.axis)
 if(s.axis)return axes(s,axisControls)
 const i=s.phase,isYear=s.unit===0,mid=i===4
 const point=compassPoints[i],at=k=>isYear?compassPoints[k].year:compassPoints[k].day
 const light=[gold,'#fff5cb','#ffb878','#a5d4ec',gold][i]
 const array=[[49,180],[180,49],[311,180],[180,311],[180,180]]


 const controls=array.map(([x,y],a)=>b('phase',a,`<b>${a===4?'中 · 土':compassPoints[a].position+' · '+at(a)}</b><span>${compassPoints[a].name}</span>`,a===i,`style="left:${x/3.6}%;top:${y/3.6}%" aria-label="${compassPoints[a].name}，${compassPoints[a].position}，${at(a)}"`)).join('')
 let inner=`<defs><linearGradient id="yiSky" x2="0" y2="1"><stop stop-color="${['#1d606a','#438897','#3f496b','#082030','#1b4344'][i]}"/><stop offset=".54" stop-color="${['#d58652','#94cbbc','#d58568','#2f5260','#315b51'][i]}"/><stop offset="1" stop-color="#142e32"/></linearGradient><clipPath id="yiHorizon"><circle cx="180" cy="180" r="94"/></clipPath></defs>`
 inner+='<g clip-path="url(#yiHorizon)"><rect x="80" y="80" width="200" height="200" fill="url(#yiSky)"/>'
 if(i===3)inner+=Array.from({length:19},(_,k)=>`<circle cx="${104+(k*79)%158}" cy="${95+k*137%65}" r="1.1" fill="${cream}"/>`).join('')
 if(!mid){
   const [x,y]=[[113,172],[180,112],[247,179],[180,247]][i]
   inner+=`<circle cx="${x}" cy="${y}" r="26" fill="${light}" opacity=".16"/><circle cx="${x}" cy="${y}" r="15" fill="${light}" opacity="${i===3?.14:1}"/>`
 }
 inner+='<path d="M65 192L105 182 121 185 144 165 181 184 221 157 257 187 300 163V201H65Z" fill="#193d46" opacity=".78"/><path d="M52 152L122 194 203 182 234 195 310 157V214H52Z" fill="#14373b"/><path d="M50 197H310" stroke="#95cbbf" opacity=".62"/><path d="M63 199H302V300H63Z" fill="#112f34" opacity=".91"/>'
 for(let j=0;j<11;j++)inner+=path(`M${102+j*47%92} ${201+j*5}h${26+j*31%53}`,'#47847b',.85)
 inner+='</g><circle cx="180" cy="180" r="94" fill="none" stroke="#b3d4bc" opacity=".45"/>'
 for(let k=0;k<4;k++){
   const color=mid?gray:light
   inner+=`<g transform="rotate(${k*90} 180 180)">${path('M78 142 Q94 94 142 78 M133 74L142 78L137 87',color,2,'opacity=".8"')}</g>`
 }
 if(mid)inner+=path('M130 208Q119 180 130 152M119 160L130 152L131 165',gold,2.6)+path('M230 152Q241 180 230 208M229 195L230 208L241 200',blue,2.6)
 else inner+=txt(180,242,point.cue,cream,15)
 const diagram=`<div class="yiWheel pivot">${svg('东升、南盛、西收、北藏，中间为脾胃参照',inner,360)}${controls}</div>`
 const controlsText=axisControls+select('手选方位 · 对照四季与晨昏','unit',['一年 · 四季','一日 · 晨昏'],s.unit)
 const story=[
 '震取初动。书里把太阳刚出地平线的势头与春天萌发并读，虽只显一部分，升的趋势已经可以辨认。作者取这个特点来讲肝的升发。',
 '离取明，日到中天，作者把午与夏放在同一处。这里读“盛”。若换到心肾配合的语境，书里另取心火下交，两个问题各有前提。',
 '兑居西。日落与日出都可能只见半轮，区别在于正向地平线下沉。作者取秋暮的收敛来读肺，肺的宣发仍然保留。',
 '坎取水，冬与深夜放在北方，读藏。日轮在地平线下是图意。回看坎的中爻，作者还在阴盛之中取一阳，讲升发的条件。',
 '四方已各有一脏。作者再引入土，借中央小圆表示脾升胃降的枢转。换到后天方位，脾与胃又可分看西南的坤与东北的艮。'
 ]
 const lights=mid?[['spleen',gold,'脾'],['digestive',blue,'食管与胃']]:[[point.sid,palette[point.sid],point.name]]
 const refs=source([1,'AK285AEV','图394'],[1,'AKBMNESK'],[2,point.reference],[1,['AKHBBLNK', 'AKJWPFEC', 'AKHBBLNK', 'AKJWPFEC', 'AKYTCHD2'][i]])
 return {
  bodyhead:mid?'脾与胃 · 中轴取象':'选读 · '+point.name+point.element,
  fighead:'四方与中央 · '+(isYear?'一年':'一日'),
  diagram,
  legend:mid?'中央 · 脾升胃降　｜　四方 · 轮转':'图中顺序　东 → 南 → 西 → 北 → 东',
  controls:controlsText,
  read:note(mid?'土在中央，取其转折':point.trigram+' · '+point.image+' · '+point.name+point.element,story[i],mid?'第二册还列长夏与辰、未、戌、丑两种配时。这里采用中央参照，保留四季原序。':`${point.position}方在一年取${point.year}，在一日取${point.day}。两种尺度借用同一特点，不把季节换算成钟点，也不代表器官活跃度。`),
  under:'日轮与山水是取象示意，器官仅供定位。',
  refs,
  lights
 }
}

// The coordinate system stays on the page even if the anatomical model is turned around.
const axisNotes=[
 {
  title:'心肾上下',labels:['心火下交','肾水上济'],points:[[180,71],[180,265]],
  paths:['M214 87 Q298 163 214 239','M146 239 Q62 163 146 87'],
  organs:[['heart',red,'心'],['kidneys',blue,'双肾']],
  head:'上下相交，分看位置与趋向',
  text:'心居上，肾居下。作者用离中之阴谈心火下交，用坎中之阳谈肾水上济。沿两侧的弧线读，便能看到上与下怎样联系。',
  detail:'在「心肾相交」里互换既济与未济，还可以比较卦序与人体位置。',
  refs:()=>source([1,'AKTYAHND','图308'],[1,'AKJWPFEC','图420'],[1,'AK8H8HSN'],[2,'BKK7UDP2'],[2,'BKEWKRTB'])
 },
 {
  title:'肝肺左右',labels:['肝升','肺降'],points:[[46,156],[314,156]],
  paths:['M180 280 C51 278 51 48 180 46','M180 46 C309 48 309 278 180 280'],
  organs:[['liver',mint,'肝'],['lungs',cream,'肺']],
  head:'左升右降，读一个圆',
  text:'南在上，东在左。图左借震、春、晨读肝升，图右借兑、秋、暮读肺降。顺着箭头看，升至上端转为降，降至下端又接升。',
  detail:'这里的左右取自方位图。转动人体，左右图式保持原向。肺的宣发可另看气机推演里的「出」。',
  refs:()=>source([1,'AKHBBLNK'],[1,'AKHYMRCZ'],[2,'BK6W6TR7'],[2,'BKSGF6XK'],[2,'BKG972S4'],[2,'BKUMQEWG'])
 },
 {
  title:'脾胃中轴',labels:['脾升清','胃降浊'],points:[[59,161],[301,161]],
  paths:['M148 226 Q112 162 148 98','M212 98 Q248 162 212 226'],
  organs:[['spleen',gold,'脾'],['digestive',blue,'食管与胃']],
  head:'土居中央，看清浊升降',
  text:'由四方移到中央。书中用中间的小圆讲枢转，脾的升清和胃的降浊在轴的两侧互相配合。外圈仍然是四方的圆转。',
  detail:'把脾胃放在中间，取的是作用。后天八卦用坤与艮分看脾胃，取的是方位。胃部模型包含食管。',
  refs:()=>source([1,'AKYTCHD2'],[1,'AKHBBLNK'],[2,'BK3EP4WF'],[1,'AK285AEV','图394'])
 }
]
function axes(s,axisControls){
 const {title,labels,points,paths,organs,head,text,detail,refs}=axisNotes[s.axis-1]
 let art='<circle cx="180" cy="163" r="117" fill="none" stroke="#3c615a" stroke-dasharray="2 5"/>'
 art+=txt(180,22,'南 · 心',gray,14)+txt(180,318,'北 · 肾',gray,14)
 art+=txt(180,169,s.axis===3?'土':'中',gold,20)
 paths.forEach((d,i)=>{
   const c=organs[i][1],marker='yiTip'+i
   art+=`<defs><marker id="${marker}" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0 L10 5 L0 10 Z" fill="${c}"/></marker></defs>`
   art+=path(d,c,2.5,`marker-end="url(#${marker})" opacity=".7"`)
   art+=path(d,c,5,`class="yiFlow" pathLength="100" stroke-dasharray="2 98"`)
   art+=txt(...points[i],labels[i],c,17)
 })
 return {
   fighead:'五脏圆运动 · '+title,
   diagram:svg(labels.join('，'),art),
   controls:axisControls+`<div class="yiRow transport">${b('flow',0,s.flow?'暂停流转':'演示流转',!!s.flow)}${b('nextAxis',0,'下一组')}</div>`,
   legend:'箭头只示意方向，左右以画面为准',
   bodyhead:organs.map(o=>o[2]).join('与'),lights:organs,read:note(head,text,detail),
   under:'圆转是方位示意，不能用来测量体内流动。',refs:refs()
 }
}


// In the 子-first cycle, each block of three has a middle month,
// a season's last month and the first month of the following season.
function figureLink(name){
 if(name==='晋'||name==='明夷')return figureButton('wm',name)
 if(name==='需'||name==='讼')return figureButton('ym',name)
 const season=cycle.indexOf(name)%3>0?figureButton('jt',name):''
 if(name==='泰'||name==='否')return season+figureButton('sy',name)
 const water=name==='坎'||name==='坤'?figureButton('hs',name):''
 return season+(name==='坤'?figureButton('ty',name):'')+water
}
function lab(s){
 const {trail,cursor}=s.track,last=trail.length-1
 const {seq,action,why}=trail[cursor],now=describe(seq)
 const prev=describe(trail[Math.max(0,cursor-1)].seq)
 const diff=changed(prev.seq,seq)
 const rating=v=>`${v.right.filter(Boolean).length} 爻当位 · ${v.pairs.filter(Boolean).length} 对相应`
 const pairing=v=>v.pairs.map((yes,i)=>['初四','二五','三上'][i]+(yes?'应':'不应')).join('　')
 const before=cursor?'上步 · '+prev.name:'起点 · '+now.name
 const diagram=`<div id="yiLines"><div><span>爻位</span><span>${before}</span><span>当前 · ${now.name}</span><span>位置</span></div>`+
   [5,4,3,2,1,0].map(i=>{
     const marked=seq[i]!==prev.seq[i],fit=now.right[i]?'当位':'失位'
     return b('flip',i,`<span>${yao(seq[i],i)}</span>${mini(prev.seq[i])}${mini(seq[i])}<span>${fit}</span>`,null,
       `aria-label="变${levels[i]}爻，当前${yao(seq[i],i)}，${fit}" class="${marked?'yiChanged':''}"`)
   }).join('')+`<small>${pairing(now)}</small></div>`
 const trigs=gua.map((g,i)=>mini(bits[g])+numberedTerm(g,i))
 const controls=select('上卦 · '+now.high+natural[now.high],'upper',trigs,gua.indexOf(now.high))+
   select('下卦 · '+now.low+natural[now.low],'lower',trigs,gua.indexOf(now.low))+
   `<div class="label">整体变化</div><div class="yiRow">${operations.map(([name],i)=>b('operation',i,name)).join('')}</div>`
 const delta=!cursor?'起点 · '+rating(now):diff.length?`${diff.join('、')}爻有变。${rating(prev)} → ${rating(now)}`:'图形未变。'+rating(now)
 const example=forms.indexOf(seq)
 const link=example>=0&&example<2?'这一步可对读心肾相交。图中只借心与双肾作位置参照。':
   example>=2?'比较泰、否各自当位的爻。相应数量相同，不能据此推定当位数量也相同。':'本步只演示卦画变化。没有给这组卦画指定脏腑或疾病。'
 const step=(n,label,disabled)=>b('history',n,label,null,disabled?'disabled':'')
 const nav=`<div class="yiRow" id="yiHistory">${step(-1,'上一步',!cursor)}${b('replay',0,s.playing?'暂停':'回放',s.playing,last?'':'disabled')}${step(1,'下一步',cursor===last)}${b('restart',0,'重置')}</div>`
 // A window keeps history readable on compact displays. The arrows reach every step.
 const first=Math.max(0,Math.min(cursor-2,last-4))
 const trailView=trail.slice(first,first+5).map(({seq},i)=>b('seek',first+i,`${first+i} ${describe(seq).name}`,cursor===first+i)).join('')
 const read=`<h2>第 ${cursor} / ${last} 步 · ${action}</h2>
   <div class="yiRow yiTrail">${trailView}</div><p>${why}</p><p class="insight">${delta}</p>
   <p>${link}</p>${select('取一卦对照','example',['既济','未济','泰','否'],example)}
   <small>回到前一步再改卦会替换后续步骤。重置返回既济。</small>`
 return {
   fighead:`第 ${now.number} 卦 · ${now.name}　上${now.high}下${now.low}`,diagram,transport:nav,
   legend:'点击任一爻变阴阳 · 金色标出本步变化',read,
   controls:controls+figureLink(now.name),
   bodyhead:example===0||example===1?'心与双肾':'本步只读卦画',
   lights:example===0||example===1?[['heart',red,'心'],['kidneys',blue,'双肾']]:[],
   under:'卦序据《周易》。变化操作为读图练习，不作占断。',
   refs:source('table',[1,'AKE5PEU3'],[1,'AK9HV6HC'],[1,'AKAXZFVK'],[2,'BKTXHWJZ'],[2,'BKL8WCJR'])
 }
}
