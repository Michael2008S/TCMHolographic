import {row,figure,text,compare} from './timeAtlasStudyKit.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,sources,on,ledger} from './timeAtlasSeminarInquiry.js'

const names=['肝','肺'],support=['血','精']
const fields=['归属','依托']
function separate({mask:b,target:i,question:q},c){
 const spirit=j=>c.spirits[j?3:0]
 const connected=on(b,i)
 const columns=names.map((n,j)=>{
  const x=82+156*j,show=on(b,j)
  return tag(x,27,n,j===i?gold:mint)+arrow(x,51,x,91,mint)+text(x+32,71,'藏',mint,13)+tag(x,115,spirit(j),j===i?gold:mint)+
   (show?arrow(x,180,x,139,blue)+text(x+32,160,'依托',blue,13):text(x,158,'暂不连',blue))+tag(x,204,support[j],show?blue:mint)
 }).join('')
 const why=q?connected?i?'本例从精与魄的联系切入，不排斥另外的说法。':'用血的涵养解释魂有所依。':'这一层说明已撤去。':names[i]+'和'+spirit(i)+'按五神所藏相联。'
 return {title:spirit(i)+' · '+fields[q],controls:row('锁定一列','target',[spirit(0),spirit(1)],i,2)+row('问哪种联系','question',fields,q,2)+
    sources('依托一栏的两种说明',b,['血的涵养','精与魄']),
  plot:figure('上为五神分类，下为依托的讲法。'+why,236,columns),
  caption:'上下两线读不同的关系，箭头没有流动和定位的含义。',bodyText:why,
  contrast:'讲有所依是一种比喻，不能画为实体的居所。',
  bids:'BR22JCVY BRQLDNAB '+(on(b,0)?'BRKK57AH BR4GZYNJ ':'')+(on(b,1)?'BRCH2XYH BRNCP4E6':''),
  quiz:['就'+spirit(i)+'的'+fields[q]+'，当前能连到哪项？',[...names,...support,'该线已撤'],q?connected?2+i:4:i,why],
  links:[reading('按五神查归属',34,{tab:2,organ:i?3:0}),reading('另看肝与血',47,{job:1})]}
}
const cases=['梦里换景','感到声响','事后记起']
const readings=[['魂','梦中所见的变动','识神','是否仍有认识活动'],['魄','感受或自然动作','认识','辨出声源另问'],['魄','持久的可能基础','志','要留存的这一念']]
const refs=[['BRGW4XT2','BRFNU67T'],['BR3RZW6X','BRFQ9MX8'],['BRBTJ5D6','BRBMT9ZE']]
function action({caseNo:i,pair:p}){
 const [a,x,b,y]=readings[i],both=on(p,0)&&on(p,1)
 const lesson=i===2?'这是一种侧重的推测，不能把记忆截成互不相干的两块。':i?'听见声音还不等于认出它。':'一段梦中的见闻容许从不同角度发问。'
 return {title:cases[i]+' · '+(both?'并列':'分看'),controls:row('先选活动','caseNo',cases,i)+sources('各自列出所问',p,[a,b],'pair'),
  plot:ledger([[a,on(p,0)?x:'未列','',on(p,0)],[b,on(p,1)?y:'未列','',on(p,1)]])+compare('旧课中的情境',cases[i],'可否只归一脏','仍缺依据'),
  caption:lesson,bodyText:'可列的问题与能下的判断分开。',contrast:'不解读个人梦境，不据一件事给人做测评。',
  bids:['BRQLDNAB',...refs[i].filter((_,j)=>on(p,j))].join(' '),
  quiz:['当前哪几条问题仍能并排讨论？',['均未列',a,b,'两路都在'],p,lesson],
  links:[reading('听钟与梦的描述',77,{where:[2,0,3][i]}),reading('联系志与魄',77,{tab:1,kind:0})]}
}
function dispute({alternative:k},c){
 const r=c.bookLessons.get('R37').rows
 return {title:'一字两读 · '+(k?'列出拟读':'保留所见'),controls:row('另一种读法','alternative',['收起','并列'],k,2),
  plot:ledger([['所见用字','魂','保留'],['后来拟读',k?'魄':'未列',k?'仍待考证':'',!!k],['已核定改字','没有']]),
  caption:'一列记录用字，一列记录解释。',bodyText:'对职分的理解能引出疑问，不能替代校核材料。',
  contrast:'词义的历史演变与本课对精神活动的说明另读。',bids:'BRAJVUWD '+r.slice(0,k?2:1).flatMap(v=>v.bids).join(' '),
  quiz:['现在要把记录里的魂字改掉吗？',['保留','直接改字'],0,'拟读未获核定。'],links:[reading('回到异读一题',77,{tab:1,kind:2})]}
}
export const spiritsAndSupport=studio(113,{mask:3,target:0,question:0,caseNo:0,pair:3,alternative:1},'PBRKK57AH PBR4GZYNJ PBRCH2XYH PBR22JCVY PBRVMLLNU PBRQLDNAB PBR3RZW6X PBRAJVUWD PBRGW4XT2 PBRGQCQUL PBRBTJ5D6',
 'F03.0 F03.1 F03.2 F03.3 F14.0 F14.1 F14.2 R29.1 R37.1',[
 ['分两种线',separate],['活动与解释',action],['疑字',dispute]
])
