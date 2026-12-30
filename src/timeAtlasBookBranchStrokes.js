import {numberedTerm,row,figure,text,line,compare,body} from './timeAtlasStudyKit.js'
import {stroke} from './timeAtlasBookLines.js'
import {mint,gold,blue,ink,rose,reading} from './timeAtlasSeminarKit.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {evidenceLesson} from './timeAtlasSeminarEvidence.js'

// Leading 1 is a sentinel. The rest of the bits are read from the
// bottom up. Adding or removing a stroke never edits an earlier layer.
const pattern=n=>n.toString(2).slice(1)
const levels=['底画','中画','上画']
const marks=['断','连']
const names=['太阴','少阳','少阴','太阳']
const modes=['逐层添画','对径','亲与子','水火取义']
const register=code=>8-parseInt(code,2)
const flip=(n,i)=>n^(4>>i)
const opposite=n=>n^7
const form=b=>[...b].map(k=>marks[+k]).join('、')
function minor(n){
 const b=pattern(n),count=[...b].filter(k=>k==='1').length
 return count===0||count===3?-1:b.indexOf(count===1?'1':'0')
}
function bars(x,y,code,where=-1){
 return [...code].map((b,j)=>{
   const tone=j===where?gold:mint,h=y-21*j
   return stroke(x-34,h,68,b,tone,7)
 }).join('')
}
function count(code,seed){
 const value=code.length-[...code].filter(b=>b==='1').length
 const item=j=>[j+' 阴画',j===value?'从下往上是'+form(code)+'。同一层的两段合算一画。':'从底往上数断画。不要把每段短线当作一画。']
 return ask('当前主图上有几层是阴画？',seed,item(value),item((value+1)%4),item((value+3)%4))
}
function tree(s,yi){
 const n=s.node,code=pattern(n),where=minor(n),full=code.length===3
 const pair=code.length===1?n:n>>Number(full)
 const two=names[pair-4]
 const name=full?yi.trigram(code):code.length===2?two:marks[+code]+'画'
 const choice=k=>[levels[k],k===where?'在'+form(code)+'中，只有'+levels[k]+'是'+marks[+code[k]]+'画。':'要找单独出现的那一画。']
 const none=['没有少数画',where<0?'三层都是同一种画。':'有一画恰好只出现一次。']
 const first=count(code,n)
 const second=full?ask('哪一层可以按少数画另问取义？',Math.floor(n/2),
    where<0?none:choice(where),choice((where+1)%3),where<0?choice(2):none):
   ask('添在上面时，哪一部分保留？',code.length,['已有各层','两条分支共用已经选好的画。'],['只保留新画','添画不会丢掉下层。'],['重排上下','先选的画仍在下面。'])
 const branches=full?[n&~1,n|1]:[2*n,2*n+1]
 const branchName=k=>k>7?yi.trigram(pattern(k)):names[k-4]
 return {focus:'主图 · '+code.length+' 画',questions:[first,second],
   controls:(n>3?row('回到上一层','trim',['只撤最上一画'],-1,1):'')+
     row(full?'重新选上画':'从这里添一画','grow',full?['上画断','上画连']:['添断画','添连画'],full?n%2:-1,2),
   art:done=>{
     const base=full?pattern(pair):code
     let art=text(160,16,done?name:'主图 · 由下往上',gold)+bars(160,83,code,done&&full?where:-1)
     for(const [k,x]of [76,244].entries()){
       art+=line(160,98,x,124,ink)+bars(x,183,base+k,base.length)+text(x,212,done?branchName(branches[k]):marks[k]+'画在上',blue)
     }
     return figure('主图'+form(code)+'。下方两支的共同部分为'+form(base)+'。',235,art)
   },hint:full?'下方两组只在最上一画有别。返回上一层，两支都能接回同一组。':'把下一画接在上方，分支上用金色标出新添的一画。',
   detail:full?name+'由'+two+'再添一画。'+(where<0?'这是纯卦。':'突出少数画是一种取义，还要说明理由。'):'只在有三画时讨论哪一画与另外两画不同。',
   sources:['PARXPFYWR',full?'PAR33WXDG':'PARJ2WD4B',code.length>1?[['PAR9LB4CY','ARC2XTCS'],['PAR9LB4CY','ARPE77C5'],['PAR9LB4CY','ARYQW8HT'],'PAR9LB4CY'][pair-4]:['PAR9LB4CY','ARMFQUWA'],
    ...(full&&'巽坎艮坤'.includes(name)?[['PARHP5CHV','AR8VM9PE']]:[])],
   links:[code.length>1?reading('回看二画的上下',80,{tab:0,phase:1,bits:pair-4}):reading('另看两画的读法',80,{tab:0,phase:0})]}
}
function twins(s,yi){
 const {node:n,broken:j}=s,b=pattern(n),p=opposite(n),x=j?flip(p,j-1):p
 const other=pattern(x),a=register(b),c=register(other)
 const same=yi.echoes(b+other).map((v,k)=>v?'反':levels[k]+'同')
 const score=yi.count(b)+yi.count(other)
 const grades=k=>[k+' 阳画',k===score?'只数连画，左侧有'+yi.count(b)+'画，右侧有'+yi.count(other)+'画。':'两边一共六画，复核每一层的连断。']
 const which=i=>[i?levels[i-1]+'同':'逐画相反',i===j?i?'两边的'+levels[i-1]+'都是'+marks[+b[i-1]]+'画，另外两层依旧相反。':'三层都逐一相反。':'只在同一高度比两边的画。']
 return {focus:'核对两组',questions:[ask('哪一层没有互反？',n+j,which(j),which((j+1)%4),which((j+3)%4)),
   ask('两侧合计有多少阳画？',n,grades(score),grades(score===2?3:2),grades(score===4?3:4))],
   controls:row('对面候选 · 试改一画','broken',['照原格','底画','中画','上画'],j,4),
   art:done=>figure('主图'+form(b)+'。对照'+form(other),138,
    text(75,17,'主图 · '+yi.trigram(b),gold)+text(245,17,'对照 · '+yi.trigram(other),blue)+bars(75,95,b)+bars(245,95,other)+
    same.map((v,k)=>text(160,95-21*k,done?v:'比',j===k+1&&done?rose:ink,13)).join('')+
    text(160,124,'序号相加　'+a+' + '+c+' = '+(a+c),blue)),
   hint:'按先天序号表相加，与逐层数连画是两种算法。改画以后，对照项只是一个候选。',
   detail:'原来的对径是'+yi.trigram(b)+'与'+yi.trigram(pattern(p))+'。按本表它们的序号和为九，两边的连画合计三画。',
   sources:[[['PARTN5F7A','ARRXV8G5'],['PARTN5F7A','ARPZNAZ7'],['PARTN5F7A','AR2XM6F2'],['PARTN5F7A','ARSEPPJM']][[0,3,2,1,1,2,3,0][n-8]],['PARP6C3AB','ARLK7USS'],'PAREBUTMF'],
   links:[]}
}
const baseOf=n=>[0,1,2,4].includes(n%8)?8:15
function family({node:n},yi){
 const root=baseOf(n),k=minor(n),b=pattern(n)
 const choice=i=>[i<0?'没有改动':levels[i],i===k?(i<0?'三层都与底图相同。':levels[i]+'从'+marks[+pattern(root)[i]]+'画换成'+marks[+b[i]]+'画。其余两层相同。'):'只查发生改变的位置。']
 const label=k<0?'两亲之一':'六子之一'
 return {focus:'从'+yi.trigram(pattern(root))+'出发',questions:[ask('和底图相比，改了哪里？',n,choice(k),choice((k+1)%3),choice((k+2)%3)),
   ask('按这一组比方，主图算哪类？',k+2,[label,k<0?'底图保持三画相同。':'只动底图中的一画，六种变化分别归组。'],
    [k<0?'六子之一':'两亲之一',k<0?'三画全同，未做替换。':'有一画已经不同。'],['真实亲缘','这是对画组关系的解释。'])],
   controls:row('底图 · 保留改画位置','root',['全断','全连'],Number(root===15),2)+
     row('只替换这一层','replaceAt',['原样',...levels],k+1,4),
   art:done=>figure('底图'+form(pattern(root))+'。主图'+form(b),146,
     text(77,18,'底图',blue)+text(243,18,'主图',gold)+bars(77,93,pattern(root))+bars(243,93,b,done?k:-1)+
     text(160,128,done?yi.trigram(pattern(root))+' → '+yi.trigram(b):'逐层对照',mint)),
   hint:'先固定三画相同的底图，再选是否改动以及改哪一层。两张底图各有三种单画变例。',
   detail:'亲子只是分组的比方，不能从中读出具体的时间早晚。',sources:[['PARXV8MSA','ARN5JDZT'],root===8?'PAR499PYV':'PARVK8ZQ6',['PAR33WXDG','ARLVT65D']],
   links:[reading('回看构造分支',181,{node:n})]}
}
function transfer({node:n,organ:o,lens},yi){
 const expected=o?10:13,subject=o?'肾':'心',word=o?'水':'火'
 const other=o?'火':'水',key=o?'坎':'离'
 const ok=n===expected,b=pattern(n)
 const one=ask('仍问'+subject+'的五行归属',o,[word,'保留脏与五行的原配属。'],[other,'换成另一脏才查这个配属。'],['暂不确定','这条配属不依赖左边的改画。'])
 const two=ask('能否在右栏展开中画的比方？',n+lens,
   !lens?['此问不展开','当前只问五行。']:ok?['可作比方','目前正读'+key+'，中画与上下不同。']:['先撤下','这套解释要求保留'+key+'的画组。'],
   lens?['此问不展开','所问已经明确为中画。']:['见名即展开','归类本身没有给出解释的理由。'],
   ok&&lens?['先撤下','这一组及其取义前提还保留着。']:['交换脏名','画可以试改，人体参照不跟着变。'])
 return {focus:subject+' · '+(lens?'另读中画':'五行原配'),questions:[one,two],scene:body(o?4:1),
   controls:row('所问对象 · 重置本组','organ',['心','肾'],o,2)+row('提问层次','lens',['五行归类','取中画作比'],lens,2)+
    row('左图试改','toggleAt',['复原',...levels],-1,4),
   art:done=>figure('左边为'+form(b)+'。固定'+subject+'。',121,
    text(73,17,yi.trigram(b),blue)+bars(73,92,b,done&&lens&&ok?1:-1)+
    text(238,32,subject+' · 固定',mint)+text(238,76,done&&lens?(ok?key+'中见'+(o?'阳':'阴'):'比方已撤下'):'另读一栏',gold)),
   hint:'只看五行时，不拿关键画作答。另问中画时，先看左边保留的是不是'+key+'。',
   detail:'另有借水火互藏的解释。选择这种解释须另立一层，不能由少数画改写脏的配属。',
   sources:['PARF2GZTS',lens?['PARH7W7E9','AR92MZWT']:['PARH7W7E9','ARLVT65D'],lens?['PAR33WXDG','AR92MZWT']:['PARF2GZTS','ARW9UTGB']],
   witnesses:[['R23',lens?1:0,'旁读 · 心肾']],
   links:[reading('回看心与肾的职分',157,{pair:0,lens:0})]}
}


function problem(s,c){
 const {node:n,mode:m}=s,yi=c.yi,b=pattern(n),full=n>=8
 const p=[tree,twins,family,transfer][m](s,yi)
 const r=full?'震离兑乾'.indexOf(yi.trigram(b)):-1
 const order=c.lab.gua.map(numberedTerm)
 return {focus:p.focus,subject:'逐层成形',questions:p.questions,scene:p.scene,
   controls:row('从一画重新起步','bottom',['底画断','底画连'],full||n>=4?-1:n%2,2)+
    row('也可直接选成形 · 按序号查','named',order,full?15-n:-1,4)+
    (full?row('换问题','mode',modes,m,4):'')+p.controls,
   diagram:done=>p.art(done)+compare('本题约定',p.hint,'当前层次',m===3?'原配属固定，画组可以试改。':full?'三层已齐，换到亲子或对径时要另定比较对象。':'仍在构造。先保留下画。'),
   before:'自下读起。连为阳，断为阴。一层断画分成两段，计数仍是一画。',
   instruction:p.hint,after:p.detail,
   sources:p.sources,witnesses:p.witnesses||['R03.1 三个位置',...(r>=0?[['R04',r,'位置核对 · '+yi.trigram(b)]]:[])],
   links:full?[...p.links,reading('回到分层读图',180,{mode:2,stage:2,slot:(yi.early.indexOf(yi.trigram(b))+6)%8})]:p.links,
   quiz:['在某组中找到少数画，其余取义能由数量直接决定吗？',['能','不能','看编号'],1,'需要另给解释对象和使用条件。']}
}
export const branchStrokes=evidenceLesson(181,{node:3,mode:0,broken:0,organ:0,lens:0},problem,(s,k,n)=>{
 const old=s.node
 if(k==='nextPair'){s.mode=0;s.node=old<8?2*old+1:8+(old+1)%8;return}
 if(k==='bottom'){s.mode=0;s.node=n+2;return}
 if(k==='mode'){
   s.mode=n
   if(n===3){s.organ=Number(old===10);s.node=s.organ?10:13;s.lens=0}
   if(n===1)s.broken=0
   return
 }
 if(k==='named')s.node=15-n
 else if(k==='trim')s.node=old>>1
 else if(k==='grow')s.node=old>=8?(old&~1)+n:2*old+n
 else if(k==='broken'){s.broken=n;return}
 else if(k==='root'){
   const i=minor(old),base=n?15:8
   s.node=i<0?base:flip(base,i)
 }else if(k==='replaceAt')s.node=n?flip(baseOf(old),n-1):baseOf(old)
 else if(k==='organ'){s.organ=n;s.node=n?10:13;return}
 else if(k==='lens'){s.lens=n;return 'second'}
 else if(k==='toggleAt')s.node=n?flip(old,n-1):s.organ?10:13
 else return false
 if(old===s.node)return false
 if(s.mode===3)return 'second'
},'图式查读',[
 '成形是课堂操作。亲子、少数画和水火各有自己的传统读法。',
 '上下位置由添画顺序决定，编号遵循所选序表。对径先逐层查连与断。',
 '一画与其余两画有别才称少数。要讲坎离中画，还须选对画组和问题。',
 '全同画不挑少数。所需的画组撤下后，只保留脏名和五行的原有归属。'
])
