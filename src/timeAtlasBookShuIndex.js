import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {figure,text,line} from './timeAtlasStudyKit.js'
import {ledger} from './timeAtlasSeminarInquiry.js'
import {reading} from './timeAtlasSeminarKit.js'
import {decide,detail} from './timeAtlasBookSteps.js'

const fields=['完整穴名','五输角色','本格配行','角色与配行','整经外合','循行方向','只给时段']
const joins=['不再补签','加经名','加角色','列签挪一格','经签挪一行']
const notes=['无附注','记一条','再记一条','一条错位']
const card=(c,r,p,f)=>[p.name,p.role,p.phase,p.role+' · '+p.phase,r.river,c.channels[r.id].direction,'另有时段，未给经名'][f]

// Filter the actual cells. An extra slip is checked against the pinned
// address before it is used. A comment can never contribute a cell.
export function shuMatches({field,channel:i,shu:j,join:k},c){
 const rows=c.shuRows,r=rows[i],pin=r.points[j],key=card(c,r,pin,field)
 const row=k===1?i:k===4?(i+1)%rows.length:null
 const column=k===2?j:k===3?(j+1)%r.points.length:null
 const error=row!=null&&row!==i?'经名':column!=null&&column!==j?'角色':''
 const included=[],cells=[]
 rows.forEach((group,h)=>group.points.forEach((point,z)=>{
   const record={point,h,z}
   cells.push(record)
   if(!error&&(row==null||row===h)&&(column==null||column===z)&&card(c,group,point,field)===key)included.push(record)
 }))
 const distinct=key=>new Set(included.map(x=>x[key])).size
 const need=[distinct('h')>1?'经名':'',distinct('z')>1?'角色':''].filter(Boolean)
 return {included,cells,key,row,column,error,need,pin}
}
function table(c,status,done){
 const {included,cells}=status
 const x=k=>82+52*k,y=h=>48+h*24
 let svg=text(28,16,'经',undefined,12)
 c.shuRows[0].points.forEach((p,j)=>{svg+=text(x(j),16,p.role,'#e8d191',13)})
 for(const [i,n]of c.short.entries()){
   svg+=line(6,y(i)-12,314,y(i)-12,'#23504b',1)+text(28,y(i),n,'#b9d5cd',12)
 }
 const seen=new Set(included)
 for(const cell of cells){
   const hit=done&&seen.has(cell)
   svg+=text(x(cell.z),y(cell.h),hit?cell.point.name:'·',hit?'#ffda87':'#82abaa',hit?12:15)
 }
 const words=done?included.map(x=>x.point.code+' '+x.point.name).join('、'):'先按题签找候选。核对后显示每格的穴名。'
 return figure('十二经五输反查。'+(words||'题签有误，暂不定位。'),325,svg)
}
function problem(s,c){
 const {channel:i,shu:j,field:f,join:k,note:n,side}=s
 const m=shuMatches(s,c)
 const {key,included,pin:p,row,column,error,need}=m,r=c.shuRows[i]
 const size=included.length,count=[0,1,2,1][n]
 const extra=row!=null?c.short[row]:column!=null?r.points[column].role+'列':'无'
 const head=error?'先校正'+error+'签':need.length?'还须分清'+need.join('和'):'可以锁定一格'
 const noteId=n===3?r.points[(j+1)%5].code:p.code
 const check=error?0:n===3?1:2
 const choices=[['先核行列','手里的附加签和锁定格不符，先找回原格。'],['附注错位','主表没有改，附注的编号却落到了邻格。'],['没有错接','题签可能不足以锁定一格，材料并没有互相否定。']]
 const fish=p.code==='LU10',target=c.short[i]+' · '+p.name
 const spot=size===1?c.markedPoint(p.code,side,p.alias?'按全表列为候选':'反查到这一格'):null
 return {focus:target,subject:'六十格正反查',
  controls:options(s,['channel','锁定经名',c.short,4],['shu','锁定角色',r.points.map(q=>q.role),5],['field','给同学哪一张签',fields,3],['join','另给一张表头',joins,3],['note','附注练习',notes,2],['side','同格换侧',['左侧','右侧']]),
  diagram:done=>ledger([['锁定格',p.code+' · '+p.name+(p.alias?'（省称待核）':''),'只作校对用，不算给同学的线索。'],
    [fields[f],key,'另给表头 · '+extra],['分别计数','表内 '+m.cells.length+' 格 · 附注 '+count+' 条',count?'附注登记在 '+noteId:'未附记'],
    done&&['反查',size+' 格 · '+head,error?'修正后再查':'只按给出的签筛选']])+
    table(c,m,done)+detail(done?'亮字是所有相符项。足通谷和足窍阴按表内候选列出。经水随整经查，循行另依图谱。':'只给一列可能有多个相符项。附注在单独的记录栏。'),
  questions:[decide('cells'+p.code+f+k,'先核附加表头，只凭所给题签可查到什么？',error?2:size===1?0:1,[
    ['仅一格','同经同列只对应一处，完整名称也能用于核对。'],['有多格','所有满足题签的行列都要留下。'],['先纠错','附加表头与锁定格冲突，不能默默换到另一格。']],i+j),
   decide('fault'+p.code+k+(n===3),'再查附注，哪一处要先处理？',check,choices,2)],
  before:'先从表中选一格出题，再反过来只据题签找所有相符项。附注、左右侧和表内点数分开。',instruction:'给鱼际的荥列签，撤经名，添两条附注。核对后再补经名或把附注挪到邻格。',
  after:'借水描述一列到另一列的读序，与经水的外合、体表方向和时段分开核对。只在唯一匹配时给点位参照。',
  sources:['PBRDN85XR','PBRREVV5G','PBRG945CT','PBRLV4RB8',...(f===4?[c.network.main[i].startsWith('足')?'PBR5VNDTE':'PBR5LP56V']:[]),...(f===6?[['PBRUYCRVD','BRBYANVK'],'PBR3TD6WA']:[])],
  witnesses:['Q08.0 列的读序',r.yin?'Q08.1 阴经':'Q08.2 阳经',...(fish?['Q08.3 荥列','Q16.1 鱼际','R26.0 整经归类','R26.1 荥列配行']:[]),
   ...(!r.yin&&j===1?['R26.2 阳经荥列']:[]),...(f===6?['R31.1 配时另问']:[])],
  scene:spot?{...spot,excerpt:'point',legend:p.alias?'按表候选 · 仍待核':'只标反查到的一格'}:undefined,
  links:[reading('同格看经水和穴名',198,{channel:i,shu:j,side,topic:f===5?1:0}),reading('同格查次序',37,{tab:0,channel:i,shu:j,side})],
  quiz:['原来六十格，每格加一条附注，表内有多少格？',['六十','一百二十','看左右侧'],0,'计附注和计经穴的对象不同。']}
}
export const shuIndex=caseLesson(236,{channel:0,shu:1,field:1,join:0,note:0,side:0},problem,
 s=>({channel:(s.channel+1)%12,shu:(s.shu+1)%5,field:(s.field+1)%7,join:(s.join+1)%5,note:0}),
 '经络与辨察',['沿用观络五输点表和经水分类。','角色、配行、整经和方向各从对应列核查。','一行与一列同时确定时只有一格，省称还需辨认。','不把附注计作新点，也不凭时段补出经名。'])
