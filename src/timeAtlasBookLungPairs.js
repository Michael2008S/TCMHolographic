import {row,figure,text,body,compare,line} from './timeAtlasStudyKit.js'
import {gold,mint,blue,ink,reading} from './timeAtlasSeminarKit.js'
import {studio,arrow,tag,ledger,on,sources} from './timeAtlasSeminarInquiry.js'

const materials=[['浊气','精微津液','卫气','未记对象'],['清气','精微津液','异物','未记对象']]
const topics=['呼吸','布散与下行','卫外与清肃']
const verbs=['呼出','吸入','向外布散','向下输送','送达体表','清理']
const heads=['宣发','肃降']
const dirs=['向上或向外','向下或向内','方向未记']
function grid(s,c){
 const {object:i,column:j}=s,k=i*2+j
 const key=j?'right':'left',verb=j?'inward':'outward'
 const direction=s[verb]===j,match=s[key]===i
 const index=direction?(match?0:1):(match?2:3)
 const r=c.bookLessons.get('lungs').rows[1+i+j*4]
 const note=['方向和对象都能与所选格对应。','方向合适，再查动词作用于什么。','对象合适，再查这格朝哪边读。','各找一条方向和对象的材料。'][index]
 const pins=verbs.map((name,a)=>[a%2?238:82,58+Math.floor(a/2)*56,'cell',a,name,k===a,125,a%2?blue:gold])
 return {title:topics[i]+' · '+heads[j],scene:body(3),
  controls:row('选一行 · 保留方向，重新配对象','object',topics,i,3)+row('只改一列','column',heads,j,2)+
   row('先配方向',verb,dirs,s[verb],3)+row('再配对象',key,materials[j],s[key],2),
  plot:figure('六个动词。选一格配材料，另外一列独立保留。',208,
   text(82,18,'宣发',gold)+text(238,18,'肃降',blue)+line(160,14,160,195,ink),pins)+
   ledger(heads.map((t,a)=>[t,dirs[a?s.inward:s.outward]+' · '+materials[a][a?s.right:s.left],a===j?'本格':'对侧保留'])),
  caption:'同列的方向可以相近。换行时不挪用上一行的对象。',
  bodyText:'当前动词是“'+verbs[k]+'”。教师把这一项放在'+r.from+'一侧。'+(i===2?'第三行的两格各有所指，不能沿原路画一个往返。':'比较动词和它所带的对象。'),
  contrast:'左右位置只排分工。布散和清肃也没有在此构成先后步骤。',
  bids:'BRLBAML2 '+(i===2?'BRT8V7AP':'BREH6EAK')+' BRTGY8CD',
  quiz:['把选择与“'+verbs[k]+'”对照，哪一项还要改？',['两项都对','再查对象','再查方向','两项都查'],index,note+' 教师提示为'+r.to+'。'],
  wrong:{0:'要同时核实方向与对象。'+note,1:'先看方向配上了没有。'+note,2:'看看对象换行后有没有重选。'+note},
  links:[reading('回到原来的行和列',29,{tab:1,object:i,direction:j})]}
}

function axes({column:j,scale:k}){
 const a=j?'吸入':'呼出'
 const label=(k?['向外','向内']:['向上','向下'])[j]
 const plot=figure('两把尺只选一把。'+a+'在本图读作'+label,180,
   tag(160,92,'肺',mint,72)+
   (k?(j?arrow(282,92,204,92,blue):arrow(204,92,282,92,gold))+text(246,65,label):
    (j?arrow(160,115,160,156,blue):arrow(160,70,160,27,gold))+text(205,j?142:41,label))+
    text(49,92,a,gold))
 return {title:a+' · '+label,scene:body(3),controls:row('取一例','column',['呼出','吸入'],j,2)+row('用哪把尺','scale',['上下','内外'],k,2),
  plot,caption:'箭头表达一种读法。图上的左右不代表身体左右。',bids:'BRLBAML2 BREH6EAK BRTGY8CD',
  bodyText:'在传统宣降分类中，呼与吸可以用两把尺读。这次选的是'+(k?'内外':'上下')+'。另一把尺还没有展开。',
  contrast:'同一动作有多种描述，不能据这条箭头补出一条解剖路径。',
  quiz:['本图刚刚用的是哪种关系？',['上下','内外','先后'],k,'当前方向是'+label+'，切换观察尺度后可再核。'],
  links:[reading('单看呼吸与别处的分工',48,{breath:j?0:1})]}
}

function rain({weather:w,both:b}){
 const up=on(b,0),down=on(b,1)
 return {title:'云雨 · '+(w?'借景说明':'只看分工'),
  controls:row('比喻层','weather',['收起','展开'],w,2)+sources('保留的职分依据',b,heads,'both'),
  plot:figure('云雨层独立于职分依据',176,
   tag(160,22,w?'云':'比喻收起',blue,108)+tag(160,153,w?'雨':'比喻收起',blue,108)+
   text(160,86,'水液',mint)+(up?arrow(65,135,65,42,gold):text(65,87,'待查',blue))+
   (down?arrow(255,42,255,135,mint):text(255,87,'待查',blue)))+
   compare('宣发',up?'向外布散':'另查','肃降',down?'向下输送':'另查'),
  bids:'BRTGY8CD'+(b?' BREH6EAK':'')+(w?' BRUGM98N':''),caption:'箭头只随职分材料改变。',
  bodyText:w?'用雨落帮助记住向下时，仍须另看向上向外的一面。比喻不能代替缺少的依据。':'拿掉比喻后，已列出的分工依然保留。',
  contrast:'两种职分可以互相影响。图中没有实测流量或比例。',
  quiz:['只数有分工依据的箭头，保留几条？',['零条','一条','两条'],Number(up)+Number(down),'按当前两栏逐一数，云雨不加票。']}
}

export const lungPairs=studio(98,{object:0,column:0,cell:0,left:3,right:3,outward:0,inward:1,scale:1,weather:0,both:3},'PBRT8V7AP PBRLBAML2 PBRTGY8CD PBRUGM98N L10 L11 L12 L13 PBR3DGPAU',
 'F10.0 F10.1 F10.2 F10.3 lungs.0 lungs.4 R39.0 R39.2',[
 ['三组对读',grid],['换尺',axes],['云雨',rain]
],(s,key,n)=>{
 if(key==='cell'||key==='object'){
  const i=key==='cell'?Math.floor(n/2):n
  if(i!==s.object)s.left=s.right=3
  s.object=i
  if(key==='cell')s.column=n%2
 }else s[key]=n
})
