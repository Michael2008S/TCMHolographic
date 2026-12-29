import {row,figure,text,compare} from './timeAtlasStudyKit.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,ledger,sources,on} from './timeAtlasSeminarInquiry.js'
import {duets,lookup} from './timeAtlasBookOrders.js'

const side=(s,c)=>row('图谱侧别','side',c.network.sideLabels,s,2)
const mark=(c,code,s)=>({...c.markedPoint(code,s,'图谱候选'),excerpt:'point',legend:'只看原有点位 · 待专业复核'})
const evidence=['经名','五输列','部位','古水名']
function resolve({duet:i,mask:b,side:s,next:q},c){
 const [name,id,other]=duets[i]
 const {channel,shu}=lookup(c,id),r=c.shuRows[channel],point=r.points[shu]
 const full=(b&7)===7,unique=on(b,1)||on(b,2)||!i&&on(b,0)
 const scene=full?mark(c,id,s):undefined
 const open=unique?full?'候选待复核':'可区分，待核全':'仍有两项'
 const detail=[c.short[channel],point.role+'列','足部',r.river]
 const can=[!i,true,true,false][q]
 const result=full?point.name+' · '+id:'全名暂藏'
 const note=q===3?'河名回答经脉外合，不能代替穴名定位。':q===0&&i?'同经还要问部位或井列。':'就这两个条目而言，这一项能够把它们区分开。'
 return {title:name+' · '+open,scene,
  controls:row('只给省称','duet',duets.slice(0,2).map(x=>x[0]),i,2)+row('先猜哪项能分开两例','next',evidence,q,2)+
   sources('再列实际查到的条件',b,evidence)+side(s,c),
  plot:ledger(evidence.map((x,j)=>[x,on(b,j)?detail[j]:'未列',j===3?'只读外合':'',on(b,j)]))+
   compare('甲 · '+result,full?'仍待专业复核':'待核三项','乙 · '+(full?c.markedPoint(other).mark.name:'全名暂藏'),unique?'本题中已排除':'仍是候选'),
  bodyText:open+'。先问能否区分，再问是否核全。',caption:'核齐经名、五输列和部位才显示已登记的足部点。',contrast:'不由古水名补配行，不作取穴指引。',
  bids:'BRG945CT BRN38TAQ BR5VNDTE '+(on(b,3)?'BR5LP56V':''),
  quiz:['回到只有省称时，单查“'+evidence[q]+'”能区分这两个条目吗？',['能区分','还不够'],can?0:1,note],
  links:[reading('回到三项核查',86,{tab:1,duet:i,mask:b&7}),reading('查同字全称',37,{tab:3,duet:i,member:full?0:2,side:s})]}
}
function grid({channel:i,shu:j,side:s,checked:k},c){
 const r=c.shuRows[i],p=r.points[j],scene=k?mark(c,p.code,s):undefined
 const data=r.points.map((v,n)=>{
  const x=32+n*64,t=j===n?gold:mint
  return text(x,25,v.role,t,15)+tag(x,67,k?v.phase:'？',t,54,15)+text(x,112,v.name,t,13)
 }).join('')
 return {title:p.name+' · '+(k?p.role+p.phase:'表头待核'),scene,
  controls:row('换经保留列，重核阴阳','channel',c.short,i,4)+row('选本经一列','shu',r.points.map(v=>v.role),j,5)+
   row('查看当前表头和图谱点','checked',['收起','核对'],k,2)+side(s,c),
  plot:figure('五输各列，当前'+p.name,143,data)+compare('整条经',c.short[i]+' · '+r.element,'所选穴',k?(r.yin?'阴经':'阳经')+' · '+p.role+'列配'+p.phase:'先核表头'),
  caption:'金色表示当前列。鱼际可以作为全称明确的对照。',bodyText:'经的配属和穴在本行的配属分别读取。换经后要再核对所用表头。',
  contrast:'标记来自图谱索引，不能据此操作。',bids:'BRREVV5G BRG945CT ARC4YGVH BR5U8KUD',
  quiz:['要判这一个穴在五输表的配行，需要什么？',['本经五行','古水名','阴阳表头与列名'],2,'列名相同，阴经和阳经的顺序仍须分开。'],
  links:[reading('还原本格',19,{tab:1,channel:i,shu:j,side:s}),reading('同穴三序',37,{channel:i,shu:j,side:s})]}
}
function water({member:i,side:s,show:h},c){
 const id=duets[2][i+1],name=c.markedPoint(id).mark.name
 const index=lookup(c,id)
 return {title:name+' · '+(h?'核对表格':'只认字'),scene:h?mark(c,id,s):undefined,
  controls:row('同经的两个泉字','member',['水泉','涌泉'],i,2)+row('原表与体表索引','show',['只认字','查表'],h,2)+side(s,c),
  plot:ledger([['目录名',name],['在五输表',h?index?'肾经井列':'不在六十格':'未查'],['水流比方','另说井到合的次序']]),
  caption:'先辨全名，出现泉字不能自动分派井列。',bodyText:'本题只核目录和课堂分类，两个名称都可以另查体表索引。',
  contrast:'穴名取象、流动之喻与经水外合分别阅读。',bids:'BRA68P2G BRDN85XR BRLV4RB8 BRREVV5G',
  quiz:['按已经展开的表格，当前这个名称能否在六十格中查到？',['未列材料','能','未列入'],h?index?1:2:0,h?index?'本例在井列。':'另见穴名目录。':'请先查表。'],
  links:[reading('同经泉名另读',37,{tab:3,duet:2,member:i,side:s}),reading('三种水义',86,{tab:2,compareNo:2})]}
}
export const pointQuestions=studio(122,{duet:0,mask:0,next:0,side:0,channel:0,shu:1,checked:0,member:0,show:0},'PBRA68P2G PBRG945CT PBRREVV5G PBR5U8KUD PBRN38TAQ PBR5VNDTE PBR5LP56V PBRDN85XR PBRLV4RB8 PARC4YGVH',
 'Q08.0 Q08.1 Q08.2 Q16.0 Q16.1 R26.0 R26.1 R26.2',[
 ['省称反查',resolve],['六十格',grid],['同经两泉',water]
],(s,k,n)=>{
 if(k==='duet'&&s.duet!==n){s.mask=0;s.next=0}
 if(k==='channel'||k==='shu')s.checked=0
 if(k==='member')s.show=0
 if(k==='tab'){s.checked=0;s.show=0}
 s[k]=n
})
