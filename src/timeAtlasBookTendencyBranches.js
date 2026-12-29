import {row,figure,text,compare} from './timeAtlasStudyKit.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {studio,ledger,tag,arrow} from './timeAtlasSeminarInquiry.js'
import {material,trends} from './timeAtlasBookHistories.js'

const settings=['不另加设定','只加季节','只加饮食']
const circumstances=['没有补充','另设正值换季','另设用餐时间改变']
function earlier({person:i,setting:k,prior:p,current:a,after:h},c){
 const line=material(c,0).lines[i]
 const result=['当次无记录',line[1],'另设当次未显出这一特点'][a]
 return {title:'甲乙'[i]+' · '+settings[k],controls:row('原课虚构人物','person',['甲','乙'],i,2)+row('原叙述不动，旁列一项设定','setting',settings,k)+
   row('平素','prior',['暂藏','列出'],p,2)+row('当次的三种材料','current',['无记录','原课描述','另设未显'],a)+row('后续','after',['未知','列出'],h,2),
  plot:ledger([['平素',p?line[0]:'无记录','',p],['背景',circumstances[k],'课堂设定'],['当次',result,'',a],['后续',h?line[2]:'无记录','',h]]),
  caption:'单独的设定只用于改题，不能回填到人物原有经历。',bodyText:'某种偏向不必每一次都表现出来。缺少这一刻的记录，与明确写了未显现也有区别。',
  contrast:'原课人物和补充设定均为课堂练习，不能确定体质或病因。',
  bids:'BRRXE6WA BRH8N8NF BR27FU2P',quiz:['现在当次一格能填什么？',['未知','只按旧课所述','只按假设的未显','用平素代填'],a,result],
  wrong:{3:'从平素不能补出这一次发生的事情。'},links:[reading('看甲乙原有三条记录',56,{tab:1,story:0,person:i,prior:p,event:Number(a===1),later:h})]}
}
const alternatives=['按同向读','相反，仍按原方向','相反，保留两路','方向不同但不相反']
function forces({tendency:i},c){
 const t=trends({tendency:i},c,'')
 return {title:t.title,controls:t.controls,plot:t.plot+compare('本轮前提',alternatives[i],'人物资料','不由前页推入'),
  caption:'箭头只示意方向和相对强弱。',bodyText:t.bodyText,contrast:'这里只复核旧课设定。只有第三项采用下一页的分岔条件。',
  bids:'BRYCT2WK BRLH3U4J BR5G4Q62 '+c.bookLessons.get('R16').rows[i].bids.join(' '),
  quiz:['按所选两种趋势，先保留哪种读法？',alternatives,i,t.bodyText],
  links:[reading('对读原来的两势',39,{tab:2,tendency:i}),reading('从原课复核',56,{tab:2,tendency:i})]}
}
const details=['未补记录','较弱，方向照旧','另记方向转变','仅说变弱']
function follow({later:j}){
 const result=j===1?1:j===2?2:0
 const note=['两条都先留着。','原方向未改，只读程度减缓。','题内明确改变了方向，可对读从化。','只写了程度，原方向是否仍在没有交代。'][j]
 const branch=(k,y,word)=>{
  const keep=!result||result===k
  return (keep?arrow(120,101,197,y,gold):text(161,y,'撤',blue))+tag(251,y,word,keep?mint:blue,92)
 }
 return {title:'质势较强 · '+details[j],controls:row('固定两势相反，只换后续','later',details,j,2),
  plot:figure('同一条件下先保留两种可能。'+note,204,tag(63,101,'两势相反',gold,108)+branch(1,46,'减缓')+branch(2,156,'从化'))+
   compare('后续',details[j],'本题所限',note),
  caption:'此页独立设定两势相反且质势较强。箭头表示仍可讨论的读法。',bodyText:note,
  contrast:'这是一道区别方向与程度的纸面题，没有病程预测。',bids:'BRYCT2WK BRRLND5H BRTGSXTC BR5G4Q62',
  quiz:['现在能把哪一路单独留下？',['还不能删去一支','减缓','方向改变'],result,note],
  links:[reading('核对相反时的分支',56,{tab:2,tendency:2}),reading('程度与方向再练',97)]}
}
export const tendencyBranches=studio(116,{person:0,setting:0,prior:1,current:1,after:0,tendency:2,later:0},'PBRRXE6WA PBRYCT2WK PBRRLND5H PBRRJAU74 PBRH8N8NF PBRRG9398 PBR27FU2P PBRLH3U4J PBR5G4Q62 PBRSDZZLF',
 'R15.0 R15.1 R15.2 R16.0 R16.1 R16.2 R16.3',[
 ['显与隐',earlier],['假设两势',forces],['只换后续',follow]
])
