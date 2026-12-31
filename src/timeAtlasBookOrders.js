import {row,group,pick,figure,circle,line,text,path,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'

const channelControls=(s,c)=>row('换经保留五输角色','channel',c.short,s.channel,4)
const sideControls=(s,c)=>row('观察侧','side',c.network.sideLabels,s.side,2)
const labels=[...'井荥输经合']
const lonePoint=(c,code,side,label)=>({...c.markedPoint(code,side,label),excerpt:'point',legend:'青点 · 穴名位置，未显示经脉内行'})
export function lookup(c,code){
 for(const [channel,t] of c.shuRows.entries()){
   const shu=t.points.findIndex(q=>q.code===code)
   if(shu!==-1)return {channel,shu}
 }
}
function index(s,c,controls){
 const {channel:i,shu:j,side}=s,r=c.shuRows[i],q=r.points[j],book=c.bookLessons.get(q.code),readingLine=c.readings.find(t=>t.id===r.id&&t.kind==='surface')
 const route=c.channels[r.id],idx=route.points.findIndex(p=>p.id===q.code)
 const covers=idx>=readingLine.span[0]&&idx<=readingLine.span[1]
 const inText=q.code==='LU10'&&readingLine.line.includes('魚際')
 const quoteNote=inText?'摘句有“魚際”，随后说到拇指末端，未逐穴编次。':
   covers?'在节选的图谱范围内，原句没有逐穴编次。':'未落在本课所收的节选范围内，原句次序留空。'
 const sorted=r.points.slice().sort((a,b)=>route.points.findIndex(p=>p.id===a.code)-route.points.findIndex(p=>p.id===b.code))
 const visual=(list,y,k)=>list.map((p,n)=>{
   const x=35+n*62,on=p.index===j
   return (n?line(x-39,y,x-23,y):'')+circle(x,y,23,on?gold:ink)+text(x,y,k?p.role:p.code,on?gold:mint,k?15:12)
 }).join('')
 const near={channel:i,side,shu:j},point=c.markedPoint(q.code,side,'目录参照')
 controls+=group('六十穴索引',pick('catalog',1-s.catalog,s.catalog?'收起索引':'按穴名或编号反查',s.catalog===1))
 if(s.catalog)controls+=c.shuRows.map((entry,n)=>group(c.short[n],entry.points.map((u,h)=>pick('locate',n*5+h,u.name+' '+u.code,u.code===q.code)).join(''))).join('')
 else controls+=channelControls(s,c)+row('固定本经换穴','shu',r.points.map(p=>p.name),j,3)
 controls+=sideControls(s,c)
 return {title:q.name+' '+q.code+' · '+c.short[i]+r.element+' · '+q.role+q.phase,
  controls,scene:point,subject:q.name,
  plot:figure('两排金圈标同一穴。中行只读循行节选',266,
   text(160,16,'目录中这五穴 · 本穴 '+(idx+1)+' / '+route.points.length,blue,14)+visual(sorted,58,false)+
   text(160,106,'图谱方向 · '+route.direction,mint,14)+text(160,134,'循行逐穴序号 · —',gold,14)+
   text(160,168,'五输第 '+(j+1)+' 格 · '+q.image+' · '+q.phase,blue,14)+visual(r.points,213,true))+
   compare('《灵枢·经脉》节选',readingLine.line,'本段能读到什么',quoteNote)+evidence(book,j),
  caption:'上排只抽出五输穴按本经编号排序，编号有间隔。中行不拿编号补写原文。下排采用井、荥、输、经、合。',
  bodyText:'三维金线为图谱体表参照。'+route.summary+' 本经按经脉表配'+r.element+'，此穴按'+(r.yin?'阴':'阳')+'经表的'+q.role+'列配'+q.phase+'。',
  contrast:(q.alias||'')+'五输水喻从四肢末端向内读。编号、体表循行叙述和五输次序各有依据。',
  refs:'AKADT2EC · 表 395、411　BKHNNXF3、BKKRPR26、BKGRAQTD、BKB4HWEB、BKRWRE87、BK2RSGVM、BKZ9FZAV · 表 406、347　《灵枢·经脉》整理稿 '+readingLine.heading+' 第 '+readingLine.start+' 字起',
  teachers:[original(q.code,j),q.code==='LU10'&&original('R26',1)].filter(Boolean),
  ...across([reading('同经看经水 · 撤下点',37,{...near,tab:1}),
   reading(covers?'核对同一点的节选':'另查本经节选',36,{tab:1,channel:i,side,...(covers?{inSpan:idx}:{})}),
   reading('同穴 · 两重配行',25,{...near,layer:1}),q.alias&&reading('核对省称',37,{tab:3,side,duet:i===6?0:1})]),
  quiz:['目录编号能填入原文没有给出的次序吗？',['不能','能'],0,'表格次序、循行语句和图谱编号来自不同材料。']}
}
function waters(s,c,controls){
 const {channel:i,shu:j,side}=s,r=c.shuRows[i],q=r.points[j],item=c.bookLessons.get(q.code)
 const hour=c.hours.find(h=>h.id===r.id),b=c.yi.indexAt({hour})
 const name=c.short[i],inside=name.slice(0,-1),labels=[inside,r.river,hour.label],tips=['内属','外合','时辰']
 const pins=labels.map((l,m)=>[53+107*m,146,'readRing',m,l,m===s.readRing,94])
 const k=s.readRing
 const chart=labels.map((l,m)=>line(160,40,53+107*m,120,k===m?gold:ink,2)+text(53+107*m,190,tips[m],k===m?gold:mint,15)).join('')
 const notes=['内属回答本经与何脏腑相联。经名相同，仍须区分体表线和文义。','取第二册所引的古水名。这里没有按现代地图定位河道。','图 425 从地支读时辰与经名。时辰只供对读，不由钟表推算选穴。']
 return {title:name+' · '+tips[k]+labels[k],controls:controls+channelControls(s,c)+
    row('按经水反查十二经','riverIndex',c.shuRows.map(t=>t.river),i,4),
  plot:figure('共同主语是经脉。点开一项查看材料范围',216,chart+circle(160,40,35,ink)+text(160,40,name,gold,15),pins)+
   compare('图 425 · '+hour.label,hour.span+' · '+hour.name,'暂存原角色',q.role+' · 返回'+q.name+'时再亮点')+evidence(item,5),
  caption:'三个分支从经名引出。外合古水名不等于单穴有一条河。',bodyText:notes[k],
  contrast:i===10?'R31 分别从天干甲和地支子讲胆。二者在各自次序居首，不能由此生成按时取穴规则。':'这里的水名、穴名里的水字与五输所取的水流形象分读。',
  refs:cite(item.rows[5].bids)+'　BKB4HWEB、BKRWRE87、BKWKM626 · 图 425'+(i===10?'　BKCS2LMV、BKTU725R、BK2D5FHM':''),
  teachers:[original(q.code,5),i===10&&original('R31',k===2?1:2)].filter(Boolean),
  ...across([reading('恢复'+q.name+' · '+q.code,37,{channel:i,shu:j,side}),reading('原课 · 经水',19,{tab:2,channel:i,shu:j,side}),
    reading('相同地支 · 换刻度',32,{scale:4,spoke:b})]),
  quiz:['经水与谁外合？',['本经','所选单穴'],0,'外合按经查，恢复穴名才回到点。']}
}
// Position examples follow the printed list in BRWCRP96, including the two
// midline channels. The explanatory labels below are editorial reading cues.
const titles=['以位显象','以功立象','功位相参']
export const samples=[
 'LU10 LI14 LI15 LI20 ST6 ST17 ST35 SP14 SP17 SP19 SI4 SI9 SI14 SI15 SI19 BL1 BL9 BL10 TE21 GB2 GB4 GB5 GB7 GB12 GB16 LR7 CV10 CV12 CV13 CV17 GV6 GV14 GV17 GV19 GV21'.split(' '),
 ['GB20','KI5','SP10'],['GB11','HT7','CV4','CV6','GV4','KI1']
]
const gloss={
 LU10:'从手上鱼际的隆起读所指位置。循行摘句、穴名和荥穴身份还须分开看。',
 SI19:'把胆经的听会和三焦经的耳门放在一起看。同在耳旁，三者分属不同的经。',
 CV13:'先同任脉的中脘、下脘对读，分清上、中、下。',GB20:'书中借池的汇聚读风池，属于取名的解释。',
 KI5:'作者从肾主水和汇聚说泉。水泉是肾经穴名，不能用字面替代井穴涌泉。',
 SP10:'作者从海的汇聚与脾统血谈血海。冲脉也称血海，此处为脾经穴。',
 GB11:'头字提示部位。与同经另一端的足窍阴分开，不能只按“窍阴”两字匹配。',
 HT7:'作者从心经“神”字与门的出入含义谈神门。另按五输角色读输穴。',
 CV4:'书中还在图 332 里列出关元等四个穴名。',CV6:'同看图 332。“海”在这里用于穴名。',
 GV4:'在这里按督脉穴名读命门，学说与题记另查。',KI1:'作者另以肩井和涌泉的名称作上下对读。'
}
const nameOf=(c,code)=>c.markedPoint(code).mark.name
function names(s,c,controls){
 const {kind:i,example:j,side}=s,id=samples[i][j],dest=lookup(c,id),channel=c.channels[id.match(/^[A-Z]+/)[0]]
 const scene=lonePoint(c,id,side,'命名示例'),name=scene.mark.name
 const alternate=['按经与位置辨名','按作者的功用比拟辨名','位置和传统用语一起读'][i]
 const cols=i===0?4:3
 return {title:name+' · '+titles[i],scene,subject:name,controls:controls+row('取名角度','kind',titles,i,3)+
   (channel.midline?'':sideControls(s,c))+row('同类例子','example',samples[i].map(code=>nameOf(c,code)+'穴'),j,cols),
  plot:figure('经名、穴名、编号一起核对',159,line(57,80,263,80,ink)+
   [channel.name.slice(0,3),name,id].map((q,k)=>circle(55+105*k,80,45,ink)+text(55+105*k,80,q,k===1?gold:mint,16)).join(''))+
   compare('原书类目',titles[i],'观络图谱',channel.name+' · '+(channel.midline?'正中':c.network.sideLabels[side])),
  caption:alternate+'。只亮所选的一点。',bodyText:gloss[id]||'第二册把'+name+'列在'+channel.name+'的以位显象举例中。先在图谱看所在区域，再核对课程材料。',
  contrast:'这里只读作者如何解释名字，不据字面推断疗效或给出操作。',
  refs:'BKHNNXF3、BKKRPR26'+(['CV4','CV6'].includes(id)?'、BK7ZQE6Z · 图 332':id==='GV4'?'、BKTLYGCL · 图 345':id==='KI1'?'　AKWJ295P · 图 314':''),
  teachers:dest?[original(id,dest.shu)]:[],
  ...across([dest&&reading('本穴三序',37,{...dest,side}),id==='GV4'&&reading('命门三义',35,{layer:1}),
    ['GB11','KI5','SP10','KI1'].includes(id)&&reading('同字异义',37,{tab:3,side,duet:({GB11:1,KI5:2,SP10:3,KI1:4})[id]})]),
  quiz:['名称中有水字就能推出五输中的水列吗？',['能','不能'],1,'先辨穴名与表格的不同任务。']}
}
export const duets=[
 ['通谷','BL66','KI20','表中省称先查足太阳行的荥列。腹通谷属另一经，不能依字面移入。'],
 ['窍阴','GB44','GB11','两穴同属胆经。还要查手足末端与井列，不能只认经名。'],
 ['两种泉','KI5','KI1','同在肾经。水泉是郄穴名，涌泉在五输表为井穴。'],
 ['血海','SP10',null,'脾经的穴名和冲脉的别称各有所指，后者不落到一个点。'],
 ['井与泉','GB21','KI1','图 314 借肩井、涌泉两个名字谈上下之象。图中类比不等于一条循行路线。']
]
function aliases({duet:i,member:j,side},c,controls){
 const [title,a,b,bodyText]=duets[i],code=j?b:a,choice=code&&lookup(c,code)
 const desc=id=>id?nameOf(c,id)+' · '+id:'冲脉 · 血海'
 if(j===2&&i<2)return {
   title:title+' · 全称待选',
   controls:controls+row('保留两个候选，先读经名、表头和部位','duet',duets.slice(0,2).map(t=>t[0]),i,2)+
    row('核对后，选择全称看位置','member',[desc(a),desc(b)],j,2),
   plot:compare('足部 · '+c.channels[a.slice(0,2)].name,desc(a)+' · '+(i?'井列':'荥列')+'候选',
    (i?'头部':'腹部')+' · '+c.channels[b.slice(0,2)].name,desc(b)+' · 不列作足部候选'),
   caption:'未选全称之前不点亮穴位。',bodyText,contrast:'只查简称时保留歧义。选定全称后，位置也只供核对。',
   refs:'BRWCRP96 BRFXZZUV BRPWB67N',
   teachers:[original(a,i?0:1)],
   ...across([reading('先核经、列与部位',86,{tab:1,duet:i})]),
   quiz:['同名便能确定是哪一个点吗？',['还需核对','可以'],0,bodyText]}
 const pins=[a,b].map((id,n)=>[78+n*164,91,'member',n,id?nameOf(c,id)+'<strong>'+id+'</strong>':'冲脉别称',j===n,119])
 return {title:title+' · '+desc(code),controls:controls+row('按全称并读','duet',duets.map(t=>t[0]),i,3)+(code?sideControls({side},c):''),
   plot:figure('两端分别回查，穴名与整脉分读',168,line(78,91,242,91,ink)+
    [a,b].map((id,n)=>text(78+164*n,26,id?c.channels[id.match(/^[A-Z]+/)[0]].name:'奇经 · 冲脉',n===j?gold:mint,15)).join(''),pins),
   caption:i<2?'按表头查候选，省称对应待专业复核。':'点选两端，查看各自的类别。',bodyText,
   contrast:'同字、同经都不足以单独确认同一对象。缺少原文时保留候选。',
   refs:i===4?'AKWJ295P · 图 314　BKKRPR26、BKZ9FZAV':i===3?'BK3VJWDV、BKKRPR26':'AKADT2EC　BKHNNXF3、BKKRPR26、BKGRAQTD、BKB4HWEB、BKRWRE87、BK2RSGVM、BKZ9FZAV',
   scene:code?lonePoint(c,code,side,'辨名'):undefined,subject:code?nameOf(c,code):undefined,
   teachers:choice?[original(code,choice.shu)]:[],
   ...across([choice&&reading('同穴三序',37,{...choice,side}),!code&&reading('冲脉分布',36,{tab:3,pathNo:2})]),
   quiz:['“窍阴”只要查到胆经就够了吗？',['够了','还要分头和足'],1,'头窍阴和足窍阴同经，位置不同。']}
}
export const orderLesson={
 version:37,initial:{tab:0,catalog:0,channel:0,shu:1,side:0,readRing:1,kind:0,example:0,duet:0,member:0},
 change(s,k,n){
   if(k==='locate'){s.channel=Math.floor(n/5);s.shu=n%5;s.catalog=0;return}
   s[k==='riverIndex'?'channel':k]=n
   if(k==='kind')s.example=0
   if(k==='duet'&&!(s.member===2&&n<2))s.member=0
 },
 render(s,c){return [index,waters,names,aliases][s.tab](s,c,tabs(['同穴三序','经水与时辰','穴名三类','同字辨名'],s.tab))}
}
