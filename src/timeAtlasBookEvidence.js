import {row,pick,group,figure,circle,line,path,text,compare} from './timeAtlasStudyKit.js'
import {across,reading,original,tabs,evidence,cite,gold,mint,blue,ink} from './timeAtlasSeminarKit.js'

const hypotheses=[
 ['从点到线',['穴位','归纳','经线'],'从若干已知穴位，按共同现象和部位归纳路线。问题是，少有穴位处的路径如何说明？','BK2SS9P8、BKZEBPCJ'],
 ['从线到点',['感传','循线','定穴'],'从感传叙述说起，再沿途辨认穴位。感受的叙述与实体的解释仍要分开。','BKZEBPCJ、BKUZSRR2'],
 ['点线相合',['少量点','感传线','更多点'],'从个别已知点和感传路线互相补充来推想发现经过。铜人图能说明后来的记录方式。','BKUZSRR2'],
 ['返观内视',['内视','叙述','路线'],'另一类古代叙述意在说明不易由已知点推出的路线。这里限于材料比较，没有内视操作。','BKEVK6KQ、BKT6VV24、BKGN5NUE、BK7NHXKD']
]
function origins({account:i},c,controls){
 const [name,words,bodyText,pages]=hypotheses[i]
 const circleRow=(y,t,list)=>t.map((x,k)=>circle(x,y,4,list[k]||mint,list[k]||mint)).join('')
 let art=''
 for(let n=0;n<4;n++){
   const y=47+80*n,col=i===n?gold:blue
   art+=text(92,y-21,hypotheses[n][1][0],col,13)+text(180,y-21,hypotheses[n][1][1],col,13)+text(267,y-21,hypotheses[n][1][2],col,13)
   art+=path('M129 '+(y-20)+'h16l-6 -4 M215 '+(y-20)+'h16l-6 -4',ink)
   if(n===0||n===2)art+=circleRow(y+8,n?[81,106]:[70,92,114],[])
   else art+=path('M69 '+(y+8)+'q10 -18 20 0t21 0',col,2,n===3?'stroke-dasharray="4 3"':'')
   art+=line(151,y+8,210,y+8,col,2,n===0||n===3?'stroke-dasharray="4 3"':'')
   if(n!==1)art+=line(241,y+8,295,y+8,col)
   if(n<3)art+=circleRow(y+8,n===0?[244,268,294]:[244,258,278,294],[])
 }
 return {title:'发现说 · '+name,controls:controls+row('四种解释并读','account',hypotheses.map(t=>t[0]),i,2),
  plot:figure('四行比较发现顺序，点和线是叙述对象',321,art,hypotheses.map((t,j)=>[29,44+80*j,'focusOrigin',j,'一二三四'[j],j===i,41]))+
   compare('本行起点',words[0],'材料层次',i===3?'内视记述':'发现史假说'),
  caption:'按行从左到右读。图 398 是铜人图，图 420 是分类图，两图都不能单独证明发现次序。',
  bodyText,contrast:'经文、感受、分类与现代形体各有取材范围，图中假说不是可测的解剖结构。',
  refs:'Ⅱ '+pages+'　BK2SS9P8、BKZEBPCJ、BKUZSRR2、BKEVK6KQ、BKT6VV24、BKGN5NUE、BK7NHXKD、BKXTJTCR、BKHNNXF3 · 图 398、420',
  ...across([reading('从经文找可见段',36,{tab:1}),reading('从图 420 看层次',36,{tab:2})]),
  quiz:['铜人图可以单独证明先有穴还是先有线吗？',['不能','可以'],0,'图像记录与历史推论分开。']}
}
const noun=(c,i)=>c.short[i].slice(0,-1)
const indexControls=(s,c)=>row('沿用正经目录','channel',c.short,s.channel,4)+
 group('按表里换经',pick('pairedChannel',s.channel^1,c.short[s.channel^1]+' ↔'))
const sideControls=(s,c)=>row('选看的身体一侧','side',c.network.sideLabels,s.side,2)
function links(c,i,side){
 const id=c.shuRows[i].points[0].code,item=c.bookLessons.get(id)
 return {teachers:[original(id,5,c.short[i]+' · 查转引')],refs:cite(item.rows[5].bids),
  related:[reading('同经 · 外合与内属',19,{channel:i,side}),reading('表里换经 · '+c.short[i^1],36,{tab:1,channel:i^1,side})]}
}
function passage(s,c,controls){
 const {channel:i,excerpt:k,side}=s,id=c.shuRows[i].id
 const list=c.readings.filter(r=>r.id===id),t=list[k]
 const surface=t.kind==='surface',fork=t.kind==='fork'
 const title=c.short[i]+' · '+(surface?'体表节选':fork?'腕后支脉':'中焦深段')
 const source=links(c,i,side)
 const locator=t.heading+' · 段内第 '+t.start+' 字起'
 controls+=indexControls(s,c)+(i===0?row('肺经三句','excerpt',['体表节选','中焦深段','腕后支脉'],k,3):'')
 let plot,scene
 if(surface){
   const points=c.channels[id].points.slice(t.span[0],t.span[1]+1)
   const index=s.inSpan<0?t.point:s.inSpan,point=c.channels[id].points[index]
   const pins=points.map(({name,id},j)=>[52+216*j/(points.length-1),66,'inSpan',t.span[0]+j,name+'<strong>'+id+'</strong>',index===t.span[0]+j,84])
   const note=points[0].id+'–'+points.at(-1).id
   controls+=sideControls(s,c)
   scene={...c.markedPoint(point.id,side,'节选参照'),excerpt:t.span,legend:'金线 · 单侧 '+note+'　青点 · '+point.name}
   plot=figure('点选节选范围内的图谱参照点，文字不等于两端的穴名',135,line(51,66,269,66,gold,2),pins)+compare('按原课索引',note,'参照点',point.name+' · '+c.network.sideLabels[side])
 }else{
   plot=fork?figure('腕后至食指只示意分出关系',167,path('M53 80H151L223 39 M151 80L223 123',ink)+
     path('M151 80L223 123',mint,3,'stroke-dasharray="4 3"')+text(52,58,'腕后',mint)+text(256,36,'拇指',blue)+text(257,126,'食指',mint)):
     compare('起于中焦','本处只读文字，不借中府定位。','下络大肠','络为联系，不是别络名称。')
 }
 return {title,controls,scene,subject:c.short[i],
  plot:plot+compare('《灵枢·经脉》摘句',t.line,'整理稿位置',locator),
  caption:surface?'只显示原经文课的体表参照段。点名标示索引范围，不补写古文。':fork?'虚线仅示分支方向。原经文课另有腕后演示，本页不借用主线。':'只可读文。未取得可核对的内行深度。',
  bodyText:t.plain,contrast:c.edition.status+'。段内字位按原经文课版本含标点计。两册图 420 仅供查分类。',
  refs:'BK7NHXKD、BKXTJTCR、BKHNNXF3 · 分类　'+source.refs+' · 经水对读　'+c.edition.chapter+' · '+locator,teachers:source.teachers,
  ...across([reading('分开属和络',36,{tab:2,channel:i,side,layer:1}),...source.related]),
  quiz:surface?['体表线两端的穴名都是原句的字吗？',['都是','另作参照'],1,'边界采用已有图谱索引。']:
   ['可以用正经体表线代替内行吗？',['不能','能'],0,'没有内行定位时保留文字。']}
}
const levels=['本经','内属','络他脏腑','别络','经别','经筋','皮部']
function branches(s,c,controls){
 const {channel:i,layer:k,side,section:j}=s,{main,divergences,sinews,skinHint,unions,collaterals,surfacePair}=c.network
 const a=noun(c,i),b=noun(c,i^1),name=c.short[i],from=links(c,i,side)
 const luo=c.markedPoint(collaterals[i],side,'络穴参照').mark
 const steps=k===4?divergences[i]:sinews[i],series=k===4||k===5
 const target=[name,a,b,luo.name,divergences[i][j],sinews[i][j],skinHint[i]][k]
 const witness=[3,3,2,2,1,1,4,4,-1,-1,0,0][i]
 const scheme=['本经按节选区段阅读，换到下一页可核对文字和原图谱采样位置。','经水篇的转引将外合与内属并列。此处只读内属。','换到表里关系。这里的络作动词，不能由它推出一条体表支线。',
   '别络另有类别。本题只定位其络穴，未从络穴推画一条支系。','这是经别的四个文字提示。按表里查第'+('一二三四五六'[unions[i]])+'合，不推画入、出的深度。',
   '读经筋的起结与分布，分段按原课提示。分段次序不代表流注速度。','同名手足分读。这里只用皮部概略方位，不绘制皮肤精确边界。'][k]
 const detail=[
  ['原图谱概括',c.channels[c.shuRows[i].id].summary],
  ['内属'+a,'另可对照外合'+c.shuRows[i].river+'。'],
  i===0?['下络大肠','对照肺和大肠。原经文课另保留肺起中焦段。']:
   i===1?['上络于肺','同一段再读手阳明。']:
   i===4?['心经络小肠','第二册图 367 与表里段合读。联系只见图文。']:
   i===5?['小肠经与心','另有段落讲二经相互络属。图 367 画的是从心经来读的一面。']:
    ['按原课属络概括','本经联系'+b+'。图 420 只供查分类。'],
  [luo.name+' · '+luo.id,'只标体表点'],['第'+(j+1)+'处',steps[j]],['第'+(j+1)+'处',steps[j]],
  [skinHint[i],'另查同名'+main[surfacePair(i)]]
 ][k]
 const siblings=[0,0,0,3,2,4,5]
 const primary=reading('查本经原句',36,{tab:1,channel:i,side})
 const showPoint=k===3
 let plot,scene
 if(series){
   const places=[[78,47],[242,47],[242,147],[78,147]]
   plot=figure('四个文字位置，只标阅读顺序',196,path('M78 47H242V147H78',ink),
    steps.map((v,m)=>[...places[m],'section',m,(m+1)+' · '+v,m===j,139]))
 }else if(k===6){
   plot=compare(main[i],skinHint[i],main[surfacePair(i)],skinHint[surfacePair(i)])
 }else{
   const center=['查文','属','络','络穴'][k]
   plot=figure('左端为本经，右端随问题换义',130,line(56,66,264,66,ink)+
    circle(56,66,45,ink)+circle(264,66,45,ink)+circle(160,66,29,ink)+
    text(56,66,name,mint,15)+text(160,66,center,blue,14)+text(264,66,k===0?'体表段':target,gold,15))
 }
 if(showPoint)scene={...c.markedPoint(luo.id,side,'络穴参照'),excerpt:'point',legend:'青点 · 只标络穴，未绘支系'}
 const pair=k===2&&witness>=0
 controls+=indexControls(s,c)+row('同经七问','layer',levels,k,3)+(showPoint?sideControls(s,c):'')
 const citePair=pair&&i<2?'BKLQLVXF、BKJPDWPQ':pair&&i>=4&&i<6?'BKSVW7HD、BK74EE9C · 图 367':''
 const generic='BK7NHXKD、BKXTJTCR、BKHNNXF3 · 图 420 查类别。分段沿用经络全景所列《针灸学》经络总论'
 return {title:name+' · '+levels[k]+' · '+target,controls,scene,subject:showPoint?luo.name:undefined,
  plot:plot+compare('所读层次',levels[k]+' · '+detail[0],showPoint?'点位参照':k===0?'另查节选':'只可读文',detail[1])+
    (pair?evidence(c.bookLessons.get('pair'),witness):''),
  caption:k===3?'只用原来的络穴点，不连正经金线。':series?'按分布提示选一处。外形是阅读顺序，未作空间连线。':'属、络、表里三个关系分读。深部与分支不由体表线补齐。',
  bodyText:scheme,contrast:'原经文、书中转引、原课概括和图谱体表参照是不同依据。图中分段只供阅读。',
  refs:[citePair,k===1&&from.refs,generic].filter(Boolean).join('　'),
  teachers:pair?[original('pair',witness)]:k===1?from.teachers:[],
  ...across([primary,reading('换表里经 · 同一问',36,{tab:2,channel:i^1,layer:k,side}),
   reading('回原课 · '+levels[k],18,{tab:siblings[k],channel:i,luo:i,side,segment:series?j:0})]),
  quiz:['“心经络小肠”的络能和络穴名称换用吗？',['可以','不能'],1,'前者描述本经的联系，后者标记具体穴名。']}
}
function vessels({pathNo:i,focus:j},c,controls){
 const [name,role,places,why,id]=c.vessels[i],textOnly=!id
 const positions=[[80,45],[240,45],[240,137],[80,137],[80,229]].slice(0,places.length)
 const connector='M'+positions.map(p=>p.join(' ')).join('L')
 const title=name+' · '+(id?'另有体表线':'文字分布')
 const q=i===1?'图 357 的属肾入脑另读引文，不能从体表线自动延伸。':'图 420 是类别依据，分布提示来自原课。'
 return {title,controls:controls+row('逐脉看依据','pathNo',c.vessels.map(t=>t[0]),i,4),
   plot:figure('所选为文义区段，不画空间深度',places.length===5?272:184,path(connector,ink,2,'stroke-dasharray="4 3"'),
    places.map((v,n)=>[...positions[n],'focus',n,v,j===n,135]))+
    compare('原课提示 · '+role,places[j],'模型情况',textOnly?'未独立建线，不串联交会穴。':id+' 已有体表线，深部仍只读文。'),
   caption:q,bodyText:why,contrast:'任督之外六脉保留区域与文献说明，不把同名穴、正经或器官充作路线。',
   refs:'BK7NHXKD、BKXTJTCR、BKHNNXF3 · 图 420。另参经络全景所列《针灸学》经络总论'+(i===1?'　BK3G6FQ5 · 图 357':''),
   ...across([reading('原课 · '+(id?'体表参照':'文字区段'),18,{tab:1,vessel:i,segment:j}),
    i<3&&reading(i===1?'查命门穴':'对读冲任',35,i===1?{layer:1}:{tab:2,branch:2})]),
   quiz:['六条没有独立体表线的奇经怎样读？',['串起交会穴','保留文字分布'],1,'交会穴的位置不能证明其间的路线。']}
}
export const lineEvidence={
 version:36,initial:{tab:0,account:0,channel:0,side:0,excerpt:0,inSpan:-1,layer:1,section:0,pathNo:1,focus:0},
 change(s,k,n){
   if(k==='pairedChannel')k='channel'
   if(k==='focusOrigin')k='account'
   s[k]=n
   if(k==='channel'||k==='excerpt')s.inSpan=-1
   if(k==='channel'){s.excerpt=0;s.section=0}
   if(k==='pathNo')s.focus=0
   if(k==='layer')s.section=0
 },
 render(s,c){return [origins,passage,branches,vessels][s.tab](s,c,tabs(['溯源四说','经文分段','同经七问','奇经依据'],s.tab))}
}
