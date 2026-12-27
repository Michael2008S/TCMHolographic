import * as book from './timeAtlasYiModel.js'
const {bits,natural,forms,matches,echoes,trigram}=book
export const lessons=[
 {version:'V5.7', name:'心肾相交', figure:water,
  intro:['01　/　辨位与应','心在上，为什么既济卦把火放在下？','先看人体，再互换上下卦。把形体的位置、卦画的排列和作者谈的升降分开来读。'],
  quiz:['未济卦的六爻都不当位，初与四、二与五、三与上还相应吗？',['三对仍相应','全都不相应','只有二五相应'],0,'逐对读，三对都是一阴一阳。爻与位置、爻与另一爻是两个问题。']},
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
