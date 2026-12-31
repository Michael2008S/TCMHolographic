import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {reading,gold,mint,blue} from './timeAtlasSeminarKit.js'
import {subjectRoutes,pairOfMeanings} from './timeAtlasReadingSubjects.js'
import {figure,text} from './timeAtlasStudyKit.js'
import {arrow,tag,ledger} from './timeAtlasSeminarInquiry.js'
import {decide} from './timeAtlasBookSteps.js'

const terms=[...subjectRoutes,pairOfMeanings]
const papers=[[['PBRL53LV9','BRLQRANP'],'PARBMETYY','PBR5LP56V','PBRDN85XR'],[['PARZ3FHW5','ARWHVGTC'],['PBRNSJ4PX','BRU9PZLU']],[['PBRYUTBB5','BR29RBWA'],['PARJRFM2H','ARZPZQEQ']],[['PBRUFJKH6','BRVBXVNW'],['PBRUFJKH6','BRVBXVNW']],
 [['PBR5U8KUD','BRWCRP96'],['PARC4YGVH','ARH8AFEF']],[['PBRJNXRXH','BRPAV24E'],['PBR2RF4RE','BRWCYHBQ'],['PBRE6DEZP','BRV6V5WH'],['PBRC633AE','BR2NN8BU']],[['M09','BR2P3X6W'],['M10','BRT2ERLR']],['PBRV3HWXD','PBR8EP3WC']]
const guides=[
 ['waterJiao.0 去向','M4.7 行水取象','LU10.5 手太阴外合','Q08.0 五输取义'],
 ['spirit.1 自发活动','F05.3 心脑并读'],['R19.1 配表语境','R19.2 取义层次'],
 ['R20.0 先看转述','R20.1 核对另一说'],['Q16.0 名称依据','Q16.1 所在的列'],
 ['bloodRoles.0 心的分工','bloodRoles.1 肝的分工','bloodRoles.2 脾的分工','blood.3 肺的分工'],
 ['Q24.0 单列','Q24.2 时段选择'],['stomach.4 脉象','stomach.5 舌苔']]
function problem({term:i,ask:k,aim:j,given:b}){
 const [word,steps]=terms[i],a=steps[k],d=steps[j],id='word'+i+k
 const picks=[a[2],steps[(k+1)%steps.length][2],'先问清楚']
 const chosen=!b?2:k===j?0:1
 const issue=b?a[1]:'只给出“'+word+'”，还不知道问哪一层。'
 const seen=b?[...new Set([k,j])]:[j]
 return {focus:word+' · 比较读法',subject:'一个对象，不同问题',
  controls:options({term:i,ask:k,aim:j,given:b},['term','先选对象',terms.map(r=>r[0]),4],['given','所给内容',['只给词','给出所问']],
   ...(b?[['ask','换一个问题',steps.map((_,n)=>'问题'+(n+1)),2]]:[]),['aim','先试一处落点',steps.map(r=>r[0]),2]),
  diagram:done=>figure(word+'，试走'+d[5],106,text(160,14,'同词不保证同题',blue,13)+
    tag(57,53,word,gold,108)+arrow(115,53,179,53,mint)+tag(248,53,d[5],mint,134)+
    text(160,93,'试走 · '+d[0],gold,14))+
   ledger([['提问',issue],['候选',d[1]],done&&['仍问原题',b?a[5]:'缺少语境，只列候选。']]),
  questions:[decide(id+b,'现在先选哪个入口？',b?0:2,picks.map((word,h)=>[word,['有明确语境时按这项找。','这是同一对象的另一种问法。','仅有词面时先补所问。'][h]]),i+k),
   decide(id+b+j,'试走的图能回答这次提问吗？',chosen,[['正对所问','对象和问题都合。'],['问题变了','对象相同，核对的关系不同。'],['未给问题','只凭词面还无法替人决定。']],j)],
  before:'对象留在左边。右边只预览一张图的用途。',
  instruction:'先问清要找什么，再试一处落点。可打开候选图，返回时接着比较。',
  after:'命中同一个字只得到候选。把问题也对上，才有理由在这一课停下。',
  sources:seen.map(q=>papers[i][q]),witnesses:seen.map(q=>guides[i][q]),
  links:[reading('试走 · '+d[0],d[3],d[4]),...(b&&k!==j?[reading('另核 · '+a[0],a[3],a[4])]:[])],
  quiz:['原来只给出一个词，能确定唯一入口吗？',['还需所问','取首项','按条数选'],0,'词面与问题都要核对。']}
}
export const topicReturn=caseLesson(253,{term:4,ask:0,aim:0,given:1},problem,
 s=>({ask:(s.ask+1)%terms[s.term][1].length,given:1}),'重讲与迁移',
 ['预设问题仅用来找课。','每条路径落在原有课堂的具体位置。','所问一致才把候选当作当前落点。','只出现词面，先保留多个可能。'],
 (s,k,n)=>k==='term'?{term:n,ask:0,aim:0}:undefined)
