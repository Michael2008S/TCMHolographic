import {row,group,pick,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,gold,mint,blue,rose,ink} from './timeAtlasSeminarKit.js'

const times=['平素与背景','这一刻','随后补记']
export function material(c,i){
 if(i===0){
  const [title,at,a,b]=c.stories[i]
  return {title,lines:[['甲说平日遇冷常多添衣。',at+a,'次日甲说该感受已过去。'],['乙说平时少留意冷暖。',at+b,'次日乙仍未报告变化。']],
   conclusion:'同一次降温，记录中的反应不同。未测停留时间等其他条件，仍不能确定原因。'}
 }
 if(i===1){
   const [title,at,a,b]=c.stories[i]
   return {title,lines:[[a,at,'甲补记，次日未再提。'],[b,at,'乙补记，每到冬日有时再提。']],
    conclusion:'同一句怕冷，过去持续的时间与随后记录不同。一次感受不能代表平素。'}
 }
 const entry=Object.values(c.pathways)[i-2]
 return {title:entry.name,lines:entry.branches.map(t=>['资料的伴随线索　'+t.cue,'共同写到'+entry.name+'。','后来补入解释材料　'+t.theme+'，谈及'+t.via+'。']),
  conclusion:entry.scope+'。'+entry.summary+' 两条旧课路径平行列出，只比较记录次序。'}
}
function timeline({story:i,visit:j,prior:u,later:v},c,controls){
 const {title,lines,conclusion}=material(c,i),filled=[u,1,v],ready=!!(u&&v)
 const order=lines.map(r=>r.map((t,k)=>filled[k]?t:'资料已撤下，未知'))
 const names=[...c.stories.map(t=>t[0]),...Object.values(c.pathways).map(t=>t.name)]
 controls+=row('课堂甲乙 · 两个记录者','story',names,i,2)+group('改变材料',pick('prior',1-u,u?'撤下背景':'恢复背景',!!u)+pick('later',1-v,v?'撤下后续':'恢复后续',!!v))
 const draw=order.map((record,n)=>{
   const y=106+n*68,col=n?blue:mint
   return text(20,y,'甲乙'[n],col,15)+line(63,y,272,y,ink)+record.map((_,k)=>{
    const x=60+k*104
    return circle(x,y,24,j===k?gold:ink)+text(x,y,filled[k]?'有':'？',filled[k]?col:gold,15)
   }).join('')
 }).join('')
 const details=times.map((word,m)=>compare('甲 · '+word,order[0][m],'乙 · '+word,order[1][m]))
 return {title:title+' · '+(ready?times[j]:'资料不足'),controls,
  plot:figure('每行一个故事，问号为未知，选上方时间点并读',212,draw,
    times.map((l,n)=>[60+104*n,35,'visit',n,l,j===n,96]))+details[j]+details.filter((_,k)=>k!==j).join(''),
  caption:'上排甲、下排乙。金圈所选的两条排在文字对照最前。'+(i>=2?'双路径的时间指记录补入次序，不能当作病程。':'甲乙的平素和后续为课堂续写。'),
  bodyText:ready?conclusion:'记录不全，停止归纳。'+(!u?'平素和背景未知。':'')+(!v?'后续未知。':'')+'只保留仍可读的内容。',
  contrast:'体质谈相对稳定的生理倾向。证是一个阶段的综合概括。以上材料没有给甲乙定证或归类体质。',
  refs:'Ⅱ 301–306、337–339 · 课堂改编'+(i>=2?'，双路径承接中医思维课堂':''),
  teachers:ready?[original('R16',0)]:[original('Q11',5)],
  ...across([ready&&i>=2&&reading('查两条材料的出处',23,{tab:3,example:i-2}),
    ready&&i<2&&reading('同一故事 · 原课',22,{tab:1,sample:i,phase:1}),
    reading('查来源的缺项',38,{tab:1,sourceMode:ready?1:2})]),
  quiz:['缺记录可以当作表现消失吗？',['不可以','可以'],0,'未提供与明确记录为无有别。']}
}
function comparison({diagram:i,showBand},c,controls){
 const item=c.bookLessons.get('R15')
 const names=['平衡','阳虚证','阳虚体质']
 const art='<rect x="6" y="5" width="308" height="187" rx="8" fill="#d9e5dd"/>'+
   (showBand?[34,58,82].map((y,n)=>line(14,y,306,y,n===1?'#162a2b':'#738a86',n===1?2:1,n===1?'':'stroke-dasharray="4 3"')).join(''):'')+
   [58,112,71].map((y,n)=>{
    const x=55+105*n
    return `<rect x="${x-24}" y="${y}" width="24" height="${174-y}" fill="#fff" stroke="#213534"/><rect x="${x}" y="58" width="24" height="116" fill="#142424"/>`+
      (i===n?line(x-28,181,x+28,181,'#b66021',4):'')
   }).join('')
 return {title:'图 65 · '+names[i],controls:controls+row('重读相对高度','showBand',['只看两柱','加黑线与灰线'],showBand,2),
  plot:figure('原图用白柱代表阳、黑柱代表阴。灰线之间表示图示消长范围',262,art,
   names.map((w,k)=>[55+105*k,225,'diagram',k,w,i===k,92]))+evidence(item,i),
  caption:'据原图重绘相对关系，白为阳，黑为阴。'+(showBand?'黑线为平衡参照，灰线示原图范围。':'参照线暂隐，可加回核对。'),
  bodyText:['左图两柱齐平。','中图白柱降到灰线下，作者用来表示阳虚证。','右图白柱略低而仍在灰线之间。作者借它讲平素偏向可能时隐时现。'][i],
  contrast:'书中另谈食物、季节诱因与显隐。三图只比较作者举例，不是从左到右的必然发展，也没有个人分数。',
  refs:'Ⅱ 301–304 · 图 65',teachers:[original('R15',i)],
  ...across([reading('另查病势和质势',39,{tab:2}),reading('体质、一次感受和证',22,{period:[0,2,0][i]})]),
  quiz:['灰线是可以套给读者的分界值吗？',['可以','没有数值'],1,'原图没有个人刻度。']}
}
export function trends({tendency:i},c,controls){
 const item=c.bookLessons.get('R16'),r=item.rows[i]
 const arrow=(a,b,x,y,col)=>{
   const angle=Math.atan2(y-b,x-a)
   return line(a,b,x,y,col,3)+[-.55,.55].map(k=>line(x,y,x-11*Math.cos(angle+k),y-11*Math.sin(angle+k),col,3)).join('')
 }
 return {title:'病势与质势 · '+r.from,controls:controls+row('比较两种趋势','tendency',item.rows.map(x=>x.from),i,2),
  plot:figure('箭头相对方向与长短照应条件，无个人刻度',209,
    text(44,49,'病势',gold,16)+text(44,141,'质势',mint,16)+
    arrow(95,49,i===2?196:286,49,gold)+(i===0?arrow(95,141,286,141,mint):i===3?arrow(115,172,250,103,mint):arrow(286,141,i===1?185:95,141,mint))+
    text(160,193,r.verb,blue,15))+evidence(item,i),
  caption:'病势指原段中病邪所带的趋势，质势指平素倾向。箭头只比较方向与相对强弱。',bodyText:[
   '两者同向，作者借顺坡说叠加。','方向相反，还要分谁占优势。这里只列病势较强这一种前提。','打破原来趋势时，书中并列减缓和从化，不能只留一种结果。','另有方向不同而不正相反的情形。原段把相兼留作可能。'][i],
  contrast:'易感与受后怎样变化是两问。不能据这个比喻预测某人的病程。',refs:'Ⅱ 303–306 · 两势与从化',teachers:[original('R16',i)],
  ...across([reading('回到甲乙故事',39,{story:0}),reading('再看图 65',39,{tab:1})]),
  quiz:['两种方向相反是否已经确定结果？',['没有','已经确定'],0,'作者还另列强弱与条件。']}
}
const mixtures=[
 ['风寒',0,1,'沿风的段落读风与寒。两类共提时，开泄和收引仍是两套描述。'],
 ['风热',0,5,'原段说风热。图 68 没有单独的热行，另以火行作对照，不能直接改原词。'],
 ['风湿',0,3,'书中以风为先导举风湿。善行与黏滞的所指各自保留。'],
 ['暑湿',2,3,'图 68 在暑一行另记多夹湿。不能将“多夹”改成必然同时出现。']
]
const products=[
 ['瘀血','运行受阻或离经后积存','作为已形成的产物','再问阻滞的影响','按病理产物和后续病因分读。'],
 ['痰饮','水液输布失常','较稠或较稀','再问停聚的影响','文中从水液分别讨论痰和饮，另问随气而行。'],
 ['狭义痰','能见或听到','日常痰的用法','再问是否还有他义','先分出常用的狭义说法。'],
 ['有形之痰','能见、能闻或触及','形质线索','对读阻滞的说法','记录能观察到的对象和根据对象作的解释。'],
 ['无形痰','从表现归纳','按效命名','再检验解释的独立性','若从表现归为痰，又只用痰解释原表现，可能出现循环。']
]
function causes({causeMode:k,element:i,mixture:m,product:p,causeStep:j},c,controls){
 const product=k===2,duo=k===1
 const [both,x,y,limit]=mixtures[m],second=c.evils[y]
 const [a,b,n]=c.evils[duo?x:i],entry=c.traces[p],parts=products[p],item=c.bookLessons.get('Q09')
 controls+=row('分清单项、兼夹与前后','causeMode',['图 68','兼夹','痰与瘀'],k,3)
 let plot
 if(product){
   controls+=row('两种角色','product',c.traces.map(t=>t[0]),p,2)
   const label=['形成或由来','产物或名称','后续解释']
   plot=figure('位置是解释中的先后，未指定时长',111,line(55,54,265,54,ink),
     label.map((v,h)=>[55+105*h,54,'causeStep',h,v,j===h,98]))+
    compare(label[j],parts[1+j],'原课分类 · '+entry[1],entry[2])+evidence(item,p?1:0)
 }else{
   controls+=duo?row('原文兼举','mixture',mixtures.map(t=>t[0]),m,4):row('六淫性质','element',c.evils.map(t=>t[0]),i,3)
   plot=figure('亮色为文中所取的单项或两类提示',183,c.evils.map(([l,h],z)=>{
     const xPos=55+z%3*105,yPos=34+Math.floor(z/3)*86,col=(duo?z===x||z===y:z===i)?gold:blue
     return circle(xPos,yPos,24,col)+text(xPos,yPos,l,col,16)+text(xPos,yPos+39,h,col,13)
   }).join(''))+compare(a+' · '+b,n,duo?second[0]+' · '+second[1]:'再问根据',duo?second[2]:'文中另分询问经过与依据表现作解释。')
 }
 return {title:product?entry[0]+' · '+parts[1+j]:duo?both+' · 兼夹':a+' · '+b,controls,plot,
  caption:product?'依次读由来、名称和后续解释。':'图 68 按六行取象。换条件时保留原来的词。',
  bodyText:product?parts[4]:duo?limit:'病因名称有时来自经历，有时来自对表现的归类。先分清哪一种材料。',
  contrast:product?entry[3]:'这里解释传统术语。天气、某一表现与病因没有逐一自动对应。',
  refs:product?'Ⅱ '+entry[4]+'、329–330':'Ⅱ 308–316 · 图 68',teachers:product?[original('Q09',p?1:0)]:[],
  ...across([reading('回查原课',22,product?{tab:3,trace:p}:{tab:2,evil:duo?x:i}),
    product&&p>0&&reading('水液的分路',29,{}),!product&&reading('查取得信息的方式',38,{tab:1})]),
  quiz:product?['“瘀血”在前后两段只能担任同一角色吗？',['可以换角色','始终相同'],0,'先作为产物，后面还可当作病因。']:
   ['只有天气描述时能确定病因吗？',['不能','能'],0,'还须说明所指的是哪一层。']}
}
const water=[
 ['性质','实','虚'],
 ['辨证要点','原表说多见起病急，来势猛，眼睑、头面和上半身先肿。','原表说多见起病缓，来势徐，先从足部起，腰以下较重。'],
 ['病位','多见于肺','脾、肾'],
 ['常见病机','原表从外邪犯肺与肺失宣降说起。','原表从脾或肾阳虚、两者同虚，谈运化与气化。']
]
export function contrastWater({waterMode:k,criterion:i,teapot:j},c,controls){
 const [title,x,y]=water[i],r=c.bookLessons.get('R25')
 controls+=row('分开材料','waterMode',['表 5 读列','提壶揭盖'],k,2)
 if(k){
   const lids=['观察茶壶','作者比类','反过来问']
   const arrow=j===2?'M258 147V39l-6 10':'M258 39V147l-6 -10'
   return {title:'提壶揭盖 · '+lids[j],controls:controls+row('只读推理','teapot',lids,j,3),
    plot:figure('茶壶是作者的比喻，箭头表示提问方向',191,
     path('M61 65Q15 161 99 161H142Q201 161 172 65Z M171 77L211 62L210 75L176 119 M53 85C3 44 7 145 53 124',mint)+
     path('M65 46Q115 15 168 46Z M109 31v-9h15v9',gold)+path(arrow,blue)+text(116,107,'茶壶',gold,17)+
     text(258,19,j?'上部':'壶盖',blue)+text(258,169,j?'下部':'出水',blue))+evidence(r,j),
    caption:'壶盖和出水先作为日常观察。换到上、下时，箭头只表示作者的发问方向。',
    bodyText:'从器物观察到传统功能比拟，还要问哪一步用了类比。反过来提问也不是同一条因果证据。',
    contrast:'图 50 是传统功能图，表 5 是文字分类。壶的演示不能验证人体机制或提供处置。',
    refs:'Ⅱ 163–166、266　Ⅱ 162、219 · 表与图参照',teachers:[original('R25',j)],
    ...across([reading('回图 50 · 读布散',29,{route:0,at:5})]),
    quiz:['能从茶壶出水证明人体机制吗？',['不能','能'],0,'比喻用于解释思路。']}
 }
 return {title:'表 5 · '+title,controls:controls+row('同一行读两列','criterion',water.map(t=>t[0]),i,2),
  plot:figure('阳水和阴水为标题，下面按表内四行并读',124,
    line(67,59,253,59,ink)+circle(61,59,42,ink)+circle(259,59,42,ink)+text(61,59,'阳水',gold,18)+text(259,59,'阴水',blue,18)+text(160,38,title,mint,14))+
    compare('阳水 · '+title,x,'阴水 · '+title,y),
  caption:'原表按四个方面比较。留意“多”和“常见”限定了范围。',bodyText:'阳水、阴水在本页是表内分类。另查图 50 时，只读水液的功能关系。',contrast:'不能据一列或一项材料给现实中的人分类。本表不作自查，不生成治法。',refs:'Ⅱ 162 · 表 5　Ⅱ 219 · 图 50',
  ...across([reading('水液运行 · 原图关系',15,{}),reading('脾与湿的另一个问题',33,{tab:2,trial:1})]),
  quiz:['表 5 和图 50 能互换吗？',['可以','不能'],1,'一个按两列分类，一个讲多处联系。']}
}
export const histories={
 version:39,initial:{tab:0,story:0,visit:1,prior:1,later:1,diagram:2,showBand:1,tendency:0,causeMode:0,element:0,mixture:0,product:0,causeStep:0,waterMode:0,criterion:0,teapot:0},
 change(s,k,n){
   s[k]=n
   if(k==='product')s.causeStep=0
 },
 render(s,c){return [timeline,comparison,trends,causes,contrastWater][s.tab](s,c,tabs(['甲乙三时','证与体质','病势与质势','六淫与痰瘀','两种水'],s.tab))}
}
