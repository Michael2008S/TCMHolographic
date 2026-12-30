import {channels,routes} from './routes.js'
import {figure,circle,path,text,line,compare,row,group,pick} from './timeAtlasStudyKit.js'
import {main,short,markedPoint,collaterals,sideLabels,vessels,unions,divergences,sinews,surfacePair,skinHint} from './timeAtlasStudyChannels.js'

const tabs=['正经与全景','奇经八脉','十二经别','十五别络','经筋十二组','皮部十二区']
const refs='BK7NHXKD、BKXTJTCR、BKHNNXF3 · 图 420。补读'
const booklet='北京中医药大学《针灸学》经络总论'
const checks=[
 ['“心经络小肠”的络在这里怎么读？',['联系的动词','十五别络之一'],0,'本经属心，又联系小肠。经别、别络要另按篇章读。'],
 ['把带脉切换为 GB26，会变成什么？',['整条带脉','胆经穴名'],1,'同名的奇经和穴位属于两类索引。'],
 ['这里的六合怎样配对？',['手足同名','阴阳表里'],1,'六组经别以表里相合。'],
 ['十二正经的别络之外，哪三络也在表中？',['任、督、脾大络','任、督、冲'],0,'脾经的公孙与脾之大络的大包各占一项。'],
 ['读经筋，哪个字最能提示筋肉关节的联系？',['藏','结'],1,'看结聚、分布与联系。不能照搬正经的流注方向。'],
 ['同名的手足太阳是几处皮部？',['一处','两处'],1,'按手足分为两部，再按同名归成一组。']
]
function routeScene(i,second,legend='金线 · 正经参照，不画支系深度'){
 return {lights:[],routes:second==null?[i]:[i,second],legend}
}
const noun=i=>short[i].slice(0,-1)
const keyList=i=>row('选择正经 · 换层时保留经名','channel',short,i,4)
function overview(i){
 const pins=[[160,24],[256,83],[241,205],[79,205],[64,83]]
 const j=i^1
 const graphic=pins.map(([x,y])=>line(160,131,x,y)).join('')+circle(160,131,44,'#a38751')+
  text(160,120,'正经','#efcc85',17)+text(160,143,short[i],'#beeade',15)
 return {controls:keyList(i),title:main[i],subject:short[i],scene:routeScene(i,j,'金线 · 本经　紫线 · 表里经'),
  plot:figure('选正经，再由此打开五个层次',240,graphic,pins.map(([x,y],n)=>[x,y,'layer',n+1,tabs[n+1],null,110])),
  caption:'上方选正经，图中点分支。正经和奇经合看，经别、别络、经筋、皮部各有分工。',
  bodyText:short[i]+'属'+noun(i)+'，络'+noun(j)+'。换到脏腑配对，'+noun(i)+'与'+noun(j)+'相表里。属络和配对要分两层读。',
  contrast:'这里的“络”是联系的动词。想看另行深入的支系选经别，读从络穴别出的一络选别络。内行不标深度。',
  refs:refs+'《灵枢·经脉》、'+booklet}
}
function strip(steps,n,tag){
 const count=steps.length,dy=249/(count-1)
 const xy=steps.map((_,i)=>[i%2?230:90,32+dy*i])
 const links=xy.slice(1).map(([x,y],i)=>line(...xy[i],x,y,i+1<=n?'#f2c27a':'#53847c',2)).join('')
 const pins=steps.map((l,i)=>[...xy[i],'segment',i,(i+1)+' · '+l,n===i,143])
 return figure(tag+'选段，顺序只供读文',314,links,pins)
}
export function vesselScene(i){
 const id=vessels[i][4]
 if(!id)return null
 return routeScene(channels[id].index,null,id==='GV'?'金线 · 由背面看躯干，内行另读':'金线 · 由正面看躯干，内行另读')
}
function extra({vessel:i,segment:n}){
 const [name,key,steps,note]=vessels[i]
 return {controls:row('选脉，再点图中区段','vessel',vessels.map(x=>x[0]),i,4),title:name+' · '+key,subject:name,
  scene:vesselScene(i),
  plot:strip(steps,n,'奇经'),caption:'只列循行要点，折线不表示解剖位置或完整轨迹。',
  bodyText:note+'</p><p>选段　'+steps.map((s,j)=>n===j?'<b>'+s+'</b>':s).join(' → '),
  contrast:'任督有独立经穴目录。其余六脉按交会与分布阅读，不把交会穴串成已测的三维管线。',
  refs:refs+'《难经·二十八难》、'+booklet+'及广西中医药大学《针灸学》奇经八脉'}
}
function branches({tab,channel:i,segment:n}){
 const muscle=tab===4,j=i^1
 const points=(muscle?sinews:divergences)[i]
 const heading=main[i].slice(0,3)+(muscle?'经筋':'经别')
 const association='第'+'一二三四五六'[unions[i]]+'合 · '+short[i]+'与'+short[j]
 const contrast=muscle?'经筋重在肢节、筋肉的结聚。不能从正经的点位推断肌腱附着点，也不能把体表线当作经筋。':
   '离、入、出、合是概括读法，各条记载有详略。四个框是选段，并不强行对应四个动作。'
 return {title:heading,subject:muscle?'经筋':'经别',controls:keyList(i),scene:muscle?routeScene(i,null,'金线 · 同名正经参照，未画经筋'):routeScene(i,j,'金紫线 · 表里正经参照，未画深部经别'),
  plot:strip(points,n,heading),caption:'点选区段，对照正文。图中只取部分地名，省略分支。',
  bodyText:'<b>'+(muscle?'从四肢末端读结聚':association)+'</b></p><p>'+points.map((p,k)=>k===n?'<b>'+p+'</b>':p).join(' → ')+
   (muscle?'。从这条筋的选段看手足与关节、躯干如何联系。':'。</p><p>换读配对一侧　'+divergences[j].join(' → ')+'。'),
  related:group('并读',pick('peer',j,'换到'+short[j])+' '+pick('layer',muscle?5:4,muscle?'同经看皮部':'同经看经筋')),
  contrast,refs:refs+'《灵枢·'+(muscle?'经筋':'经别')+'》、'+booklet}
}
function collateral({luo:i,side,fine}){
 const id=collaterals[i],ref=markedPoint(id,side),r=routes[ref.routes[0]],name=ref.mark.name
 const source=i===14?'脾之大络':r.name
 const dest=i<12?short[i^1]:['腹部','头部及背侧','胸胁'][i-12]
 const outer=['十二经各别出一络，在表里经之间起联络作用。','浮络着眼于浮现于浅表的络脉。图中不将皮下血管当作浮络。','孙络着眼于络脉继续分出的细小支络。与浮络的分法侧重不同。']
 const controls=row('分支层次','fine',['十五别络','浮络','孙络'],fine,3)
 if(fine)return {title:['','浮络','孙络'][fine],controls,plot:figure('由干到支，随分支变细',224,
   path('M22 112H120','#eac87f',5)+[60,164].map(y=>line(120,112,198,y,'#96d7cb',3)+
    [-26,0,26].map(v=>line(198,y,285,y+v,fine===2?'#f2cf8a':'#779d9e')).join('')).join('')+text(160,16,fine===1?'按浅表读':'按细分读')),
  caption:'分支层次示意，无比例。',bodyText:outer[fine],contrast:'十五络有专名。浮络、孙络是另外的分类词，不续编成第十六、十七络。',refs:refs+'《灵枢·脉度》《灵枢·经脉》、'+booklet}
 return {title:name+' · '+id,subject:name,scene:ref,
  controls:controls+row('十二经别络、任督两络、脾之大络','luo',collaterals.map(k=>markedPoint(k).mark.name),i,5)+
   (r.midline?'':row('参照侧','side',sideLabels,side,2)),
  plot:figure('从本经络穴读联系对象',157,line(160,46,160,107)+line(160,107,175,94)+line(160,107,145,94)+
   text(160,24,source,'#ecc582',17)+text(160,132,dest,'#a8ebd4',18)+text(229,76,name+'别出')),
  caption:'图中标联系对象。三维只示本经和所选络穴，可点「看选穴」。',
  bodyText:i<12?outer[0]+short[i]+'由'+name+'别出，联系'+dest+'。':source+'由'+name+'别出，联系'+dest+'。这一络在十二经别络之外。',
  contrast:'同一脾经可查公孙与大包。公孙在十二经别络中，大包另属脾之大络。',
  refs:refs+'《灵枢·经脉》、'+booklet+'及安徽中医药大学《十五络穴表》'}
}
function surface(i){
 const j=surfacePair(i)
 const groupName=main[i].slice(1,3)
 const order=['太阳','阳明','少阳','太阴','少阴','厥阴']
 const buttons=order.map((key,k)=>[59+101*(k%3),k<3?42:111,'surface',k,key+'组',key===groupName,86])
 return {title:main[i].slice(0,3)+'皮部',subject:groupName,scene:routeScene(i,j,'金紫线 · 手足同名正经，非皮部边界'),controls:keyList(i),
  plot:figure('同名经分六组，手足各一',157,line(59,42,261,42)+line(59,111,261,111),buttons)+
   compare(main[i].slice(0,3),skinHint[i],main[j].slice(0,3),skinHint[j]),
  caption:'点六组名称保留手或足。上列为阳，下列为阴。',related:group('换侧重',pick('peer',j,'同名换到'+short[j])),
  bodyText:'皮部按十二经脉与体表的联系来分区。本次以'+skinHint[i]+'作方向索引。另一处'+groupName+'同名皮部可从'+skinHint[j]+'查起。',
  contrast:'点和线不足以划定一个面。这里只给出部位词，不给皮肤着色或据此判断病变。',refs:refs+'《素问·皮部论》、'+booklet}
}
function change(s,k,n){
 if(k==='peer')s.channel=n
 else if(['tab','layer'].includes(k)){
   s.tab=n
   if(n===3){s.luo=s.channel;s.fine=0}
 }else if(k==='luo'){
   s.luo=n
   if(n<12)s.channel=n
   if(n===14)s.channel=3
 }else if(k==='surface'){
   const name=['太阳','阳明','少阳','太阴','少阴','厥阴'][n]
   s.channel=main.findIndex(t=>t.startsWith(main[s.channel][0]+name))
 }else s[k]=n
 if(k!=='segment')s.segment=0
}
function render(s){
 const view=[()=>overview(s.channel),extra,branches,collateral,branches,()=>surface(s.channel)][s.tab](s)
 return {...view,controls:row('在经络系统中换层','tab',tabs,s.tab,3)+view.controls,quiz:checks[s.tab]}
}
const words={'经络系统':{},'奇经八脉':{tab:1},'经别':{tab:2},'别络':{tab:3},'经筋':{tab:4},'皮部':{tab:5},'十五络脉':{tab:3},'脾之大络':{tab:3,luo:14},'浮络':{tab:3,fine:1},'孙络':{tab:3,fine:2}}
tabs.slice(2).forEach((t,i)=>words[t]={tab:i+2})
vessels.forEach(([name],vessel)=>{if(vessel>=2)words[name]={tab:1,vessel}})
main.forEach((l,channel)=>{
 for(const [tab,suffix] of [[2,'经别'],[4,'经筋'],[5,'皮部']])words[l.slice(0,3)+suffix]={tab,channel}
 words[short[channel]+'别络']={tab:3,luo:channel,channel}
})
export const network={name:'经络全景',version:18,initial:{tab:0,channel:0,vessel:0,segment:0,luo:0,fine:0,side:0},words,render,change}
