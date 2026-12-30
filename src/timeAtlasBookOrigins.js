import {row,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,gold,rose,ink,mint,blue} from './timeAtlasSeminarKit.js'

const readings=[
 ['两肾之间','赵献可','两肾','取中','命门','据两肾之间另立命门，借坎中一阳解读。这是图 308 所附的立场。','BKTFWCXU、BKHBTBKT'],
 ['左肾右命门','《难经》','左','肾','右命门','《三十六难》从左右分称。两册所引的赵氏图另有立场。','BKYMSHEX'],
 ['两肾总称','滑寿等','两肾','合称','命门','从命门之气与肾相通来讲。作者还比较虞抟与张景岳的侧重。','BKYMSHEX、BKTFWCXU'],
 ['肾间动气','孙一奎','肾间','动气','枢纽','着重动气及其作用，反对把它看成一件有形的器官。','BKTFWCXU、BKHBTBKT'],
 ['名称源流','《灵枢·根结》','目','换篇','生命之门','《根结》以命门指目，后来《难经》等另从生命根本立说。不能由同名把前者安在腰背。','BKYMSHEX'],
 ['功用分歧','诸家申说','藏精','元气','水火','有的着眼于藏精舍神和生殖，有的强调元气、水火或命火。作者对命门与肾的功用又作比较。','BKTVCK7Y、BK3X4LFR']
]
const triad=(a,b,d)=>line(52,76,268,76)+[a,b,d].map((t,i)=>circle(54+i*106,76,45,ink)+text(54+i*106,76,t,i===1?gold:mint,15)).join('')
function gate({layer:k,school:j},c,controls){
 const [name,who,a,b,d,n,page]=readings[j],note=c.inscriptions.find(x=>x[0]==='命门与夹脊')
 const point=k===1,scene=point?c.markedPoint('GV4',0,'督脉穴名'):undefined
 const select=row('同名三义','layer',['学说图','命门穴','内景题记'],k,3)
 const plate=point?triad('督脉',scene.mark.name,scene.mark.id):k===2?triad('山脉','火纹','题记'):triad(a,b,d)
 return {title:['图 308 对读 · '+name,'图 345 · '+(scene?.mark.name||'')+'穴 · '+(scene?.mark.id||''),'内景 · '+note[0]][k],
  controls:controls+select+(k===0?row('图属赵氏 · 另读诸说','school',readings.map(t=>t[0]),j,2):''),
  plot:figure('命门同名，以语境区别',154,plate)+[
    compare('Ⅰ 图 430 / Ⅱ 图 308','两图均指向赵献可的命门图。','当前立场',who+' · '+name),
    compare('图中标注','背部正中，第二、三腰椎棘突之间。','模型索引','沿用督脉现有体表点。'),
    compare('内经图题记',note[1],'图像读法',note[2])][k],
  caption:['仅列文献关系，横线不表示空间距离。','三维只显示督脉体表线与穴名示意。','本层援引《内经图》题记，书中命门学说另列。'][k],
  bodyText:[n,'图 345 说明一个督脉穴名。点位只供读图，没有操作指引。',note[3]][k],
  contrast:k?'离开穴名层便撤下点位。内景图像和不同学说不能共用这个定位。':
    '作者以坎中之阳会通后三种说法。这是作者的归纳，图 308 仍只归赵献可。',
  refs:k===0?'AKVELPQC、AK57KJKH、AKYMQXGE · 图 430　BKYMSHEX、BKTFWCXU、BKHBTBKT、BKTVCK7Y、BK3X4LFR · 图 308　Ⅱ '+page:k===1?'BK3X4LFR、BKTLYGCL · 图 345':'BKYMSHEX、BKTFWCXU、BKHBTBKT、BKTVCK7Y、BK3X4LFR · 学说参照，题记另据观络《内经图》',
  teachers:[original('F15',0,'另查肾藏精')],scene,subject:point?'命门穴':undefined,
  ...across([point&&reading('督脉 · 脊背正中',18,{tab:1,vessel:1,segment:1}),
   k===0&&reading('按坎卦读肾阳',33,{organ:4,inner:1}),reading('君火和相火',35,{tab:1,fire:1})]),
  quiz:['哪一层可以调出督脉上的点？',['学说图','穴名','内景题记'],1,'图 345 的穴名有独立对象。']}
}
function flames({fire:i},c,controls){
 const items=[
  ['状态','少火','壮火','作者以少火说正常阳气，以壮火说亢盛之火。','从材料辨别两种状态，不用图标评估读者。'],
  ['角色','君火','相火','君火从心的正常阳气说。相火相对于君火而称，文中列肝、胆、肾、三焦，另论其源。','书中相火还可按少火、壮火再分。两种分类没有一一对应。'],
  ['狭义相火','雷火','龙火','另从肝与肾读相火。作者借震雷比肝，借水中潜龙比肾。','龙雷是取象，不能由名称判断病情。'],
  ['取向','以明','以位','文中君火取明，相火取位，又以潜藏和上下相交解释守位。','保留作者比喻。说明潜与升所指，不引出练习或方药。'],
  ['运气名称',c.climate[1],c.climate[3],'这里回看时序页六气中的两个名称。图中不取年份，也不改变时序页。','只作同名对照，不能把运气中的分类套回某个人。']
 ]
 const [name,a,b,bodyText,contrast]=items[i]
 return {title:name+' · '+a+'与'+b,controls:controls+row('火字用在哪一层','fire',items.map(t=>t[0]),i,3),
  plot:figure('同名分层，同层比较',179,path('M66 83V40H254V83',ink)+circle(66,112,51,ink)+circle(254,112,51,ink)+
   text(160,19,name,gold,15)+text(66,112,a,mint,17)+text(254,112,b,blue,17)),
  caption:'每次只换提问条件。图中两端没有数值大小关系。',bodyText,contrast,
  refs:i===4?'BKTLYGCL · 角色参照，运气名称取自观络时序页':'BKTLYGCL、BKMF48HG、BKZ8ERBP、BKK7UDP2、BKEWKRTB',
  ...across([reading('另读心肾水火',31,{tab:2,example:1}),reading('回看肾的生理特性',13,{organ:4,part:1})]),
  quiz:['相火等于壮火吗？',['不能等同','等同'],0,'角色和状态分开提问。']}
}
const branches=[
 ['先后天',['父母所禀','肾中精气','后天所养'],['先天之精与父母所禀相联。','先天为本、后天充养，原段以存取设喻。','水谷之精输至各脏腑，还有脏腑之精的称法。'],[2,4,3],'BKM824RT、BKYNN3NF、BKNMM7ER、BKN8K89W、BKU6JALW'],
 ['精髓脑',['肾精','髓','脑'],['本段另由精、髓接到血。','骨髓、脊髓、脑髓分说，髓养骨是一支。','“髓海”是传统称谓。图 357 讨论督脉，图 415 另属养生意象。'],[6,6,6],'BK5UG5YL、BKMP68U2、BKC3BRHG、BKGE7NYJ、BKERKCSG、BK3G6FQ5、BKMESNT7、BK3VJWDV'],
 ['天癸与冲任',['天癸','冲、任','女子胞'],['将“至”读作由隐而显，是本书对所引古文的解释。','书中以冲为血海、任为阴脉之海，合看两脉与女子胞。','该段还列心、肝、脾，不能只读一个条件。'],[5,5,5],'BKU6JALW、BK5J7FLU、BKC55LFF、BK3VJWDV、BKL98Z48'],
 ['精室另论',['有形之说','生藏固泄','命门丹田'],['作者从女子胞引出男子精室，又列几种有形解释。','按生、藏、固和泄分读用途。与女子胞参照，另论其名。','冲任督起于精室是作者对男子的推想，须和原引“一源三岐”区分。'],[1,9,5],'BKL98Z48、BKGKKW9D、BKKD845X、BKNG38JV、BKJS94RX'],
 ['精气与阴阳',['肾精','肾气','肾阴肾阳'],['从生长发育等作用说精。','另从纳气、主水、固摄等说气。','换成阴阳属性再分，不能画成精和气各自生成下一层的单向流程。'],[9,9,10],'BK5UG5YL、BKSVGBP2、BK74D76M']
]
function routes({branch:i,nodeNo:j},c,controls){
 const [title,steps,notes,indexes,pages]=branches[i],item=c.bookLessons.get('jing')
 const selected=steps[j],spokes=i===2&&j===1
 const pins=steps.map((x,n)=>[55+n*105,64,'nodeNo',n,i===4?['看肾精','看肾气','辨阴阳'][n]:x,j===n,90])
 let art=line(55,64,266,64,mint)
 if(spokes)art+=path('M160 86V106H86V132 M160 106H234V132',ink)+[2,0].map((m,n)=>{
   const [name,role]=c.vessels[m],x=86+n*148
   return text(x,148,name,gold,16)+text(x,176,role,mint,15)
 }).join('')
 return {title:title+' · '+selected,controls:controls+row('一次读一支','branch',branches.map(t=>t[0]),i,2),
  plot:figure('按问题展开概念，线段仅连接阅读次序',spokes?204:123,art,pins)+
   compare('当前段落 · Ⅱ '+pages,notes[j],'连线范围',i===3?'形体说、作用与作者推想并列。':'只连本题，未画脉行深度或形体通道。')+
   evidence(item,indexes[j]),
  caption:'下方教师行作精的概念参照。切换读法时，上方节点和研读编号一起改变。',
  bodyText:[ '回到两种来源，再问肾藏精的含义。','从肾精读到髓与脑，再用图 357 和图 415 比较两类材料。','天癸、冲任、女子胞在书中合论，各词所指并不相同。','精室另列，传统奇恒六项仍按原来范围。','按功用与按阴阳特性是两个问题。'][i],
  contrast:'传统论述和作者比拟分别标示。不推断个人发育、生育或健康状况，也不演示身体操作。',refs:'Ⅱ '+pages+'　BKYNN3NF、BKNMM7ER、BKN8K89W、BKU6JALW、BK5J7FLU、BKC55LFF、BKVSDEFS、BKWMTQDQ、BK5F2KXH、BKW5E65X、BK5UG5YL、BKSVGBP2、BK74D76M · 精的词义参照',
  teachers:[original('jing',indexes[j]),original('F15',i===0?[2,0,3][j]:1)],
  ...across([i===1&&reading('精髓与血',28,{tab:3,pair:3}),i===1&&reading('对读脑的论述',34,{tab:3,reference:2}),
   i===2&&reading('查女子胞',17,{tab:1,item:5}),spokes&&reading('读冲脉的区段依据',18,{tab:1,vessel:2}),
   spokes&&reading('任脉体表参照',18,{tab:1,vessel:0}),i===3&&reading('精室另论',17,{tab:1,addendum:1}),
   (i===0||i===4)&&reading('原课 · 肾藏精',13,{organ:4,role:0})]),
  quiz:['能由男子精室的推想画出三条脉的确定起点吗？',['能','依据不足'],1,'保留作者的语气和文字出处。']}
}
export const decades=[
 ['齿更发长','天癸与冲任','真牙','筋骨与盛壮','面与发','面与发色','任冲与天癸'],
 ['发长齿更','天癸与精气','筋骨与真牙','筋骨与肌肉','齿与发','面与鬓发','筋与天癸','齿发']
]
function stages({sequence:k,passage:n,modern:j},c,controls){
 const life=k===2,entries=life?c.life.map(t=>t.topic):decades[k]
 const labels=life?c.life.map(t=>t.stage):entries.map((_,i)=>'一二三四五六七八'[i]+'七八'[k])
 const index=life?j:n
 const pins=labels.map((l,i)=>[life?55+i%3*105:43+i%4*78,45+Math.floor(i/(life?3:4))*65,life?'modern':'passage',i,l,index===i,life?94:68])
 return {title:(life?'形体课':k?'八序':'七序')+' · '+labels[index]+' · '+entries[index],
  controls:controls+row('独立目录','sequence',['女子七序','丈夫八序','形体六段'],k,3),
  plot:figure('选择文本段落，不输入年龄',157,'',pins)+compare(life?'观络生命阶段':'《素问·上古天真论》转引',entries[index],'另一个尺度','图 370 用生、长、壮、老、已比拟一周。'),
  caption:life?'只列现有形体课中的阶段与主题，不与古籍逐项对齐。':'以七或八为原文计数单位。首段为方便索引作一七或一八，题名概括这一段的着眼点。',
  bodyText:life?'六个选题各有自己的形体教学对象，切换时不调用个人记录。':'引文按其自身序列说盛衰。作者把天癸“至”读作“显”，另列其与肾中精气的关系。',
  contrast:'这些是读书索引。没有年龄输入，不给出个人进度、身体现状或生育判断。',refs:'BK5J7FLU、BKC55LFF　AKBPKMDK、AKEE4XFL、AK6KDQ4Q、AKZXP6D8、AKYU65HX、AKP9ZRW8 · 图 370'+(life?'，另列观络生命阶段目录':''),
  teachers:[original('jing',5)],...across([reading('另看图 370 的五处标字',32,{spoke:0}),reading('天癸与冲任',35,{tab:2,branch:2})]),
  quiz:['能把形体六段与书中序列逐格等同吗？',['不能','可以'],0,'三者的分段目的和材料不同。']}
}
export const origins={
 version:35,initial:{tab:0,layer:0,school:0,fire:0,branch:1,nodeNo:1,sequence:0,passage:1,modern:0},
 change(s,k,n){
  s[k]=n
  if(k==='branch')s.nodeNo=0
  if(k==='sequence'&&n!==2)s.passage=Math.min(s.passage,decades[n].length-1)
 },
 render(s,c){return [gate,flames,routes,stages][s.tab](s,c,tabs(['命门三义','几种火','精的分支','分期对照'],s.tab))}
}
