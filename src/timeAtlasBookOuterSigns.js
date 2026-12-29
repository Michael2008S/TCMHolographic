import {names,row,compare,figure,text,path} from './timeAtlasStudyKit.js'
import {reading,mint,gold,blue} from './timeAtlasSeminarKit.js'
import {inquiry,ledger,fork,on,sources,tag} from './timeAtlasSeminarInquiry.js'

const through=['罢极','生','仓廪','气','封藏']
const examples=['BRZS2QA7 BRJMGJVV BRZ4XLUE BRNDYC37 BRCULY5E','BR38A6RU BRR68GNE','BR6GZR62 BRSRYDF3 BR83EJ2U BR8K7QYM','BR7YWSAX BRSKXQ7U','BR6TMPBZ BR5SNRME']
const clean=['筋的联结、濡养和曲直是三问。','合脉与面部色泽两栏互作对照。','肌肉与运化、肌肉类土、唇口色泽各有侧重。讨论仓廪时并举数腑。','表内合说皮毛。引说中的皮与毛分别讨论。','齿另有一段比拟，不能把发替掉。']
function branches({organ:i,key:k},c){
 const r=c.bookLessons.get('pair').rows[5+i],name=names[i]
 const focus=['所本','所充','所华','五行应象']
 const items=[through[i]+'之本',r.to.split(' · ').at(-1),r.verb.split(' · ').at(-1),c.axes[3][1][i]+' · '+c.axes[2][1][i]]
 const svg=path('M78 107H94V26H108M94 80H108M94 134H108M94 107V188H108',blue)+tag(42,107,name,gold,68)+
  focus.map((s,j)=>text(150,26+54*j,s,k===j?gold:blue)+tag(256,26+54*j,items[j],k===j?gold:mint,108)).join('')
 return {title:name+' · '+focus[k],controls:row('先选一脏','organ',names,i,5)+row('再选一问','key',focus,k,2),
  plot:figure('四种提问并列，按所本、充、华和应象反查',215,svg)+compare('对应五体',c.axes[10][1][i],'关联的所充',r.to),
  caption:'从五体归类找一脏，再对照讲解里所本、所充和所华的差别。',
  bodyText:clean[i]+' 所本说内在职能，充与华并读外候。色、味还要另看应象。',
  contrast:'仅作文本归类。不能从爪色、发色或面色推断个人情况。',bids:'BRSTJPX9 BRVBXVNW BRZLKC55 BRV46NNZ BRGUY8H8 BRCBHW9H '+examples[i],
  rows:[i],more:'D11',links:[reading('五体原列',20,{tab:2,organ:i,axis:10}),reading('回藏象联属',13,{organ:i,part:2,aspect:k===2?2:1}),
   [0,3,4].includes(i)&&reading('换到局部词',73,{tab:1,site:[2,0,0,1,0][i],organ:i})],
  quiz:[items[k]+' 在这里问的是？',focus,k,'按本题四栏，先读'+focus[k]+'。'+clean[i]]}
}
const labels=['头发','毫毛','指甲','齿']
function detail({site:i,mask,word},c){
 const o=[4,3,0,4][i],r=c.bookLessons.get('pair').rows[o+5]
 const why=['发的生长所养和生机所本同在一段。所华另见引说。','毛归皮毛段。不能借用头发那句。','筋以曲直、韧取象，爪的弧度、坚韧另作比拟。宗筋段提示筋的范围还另有说法。','齿与骨从外坚、质近和髓来比。说“余”要查此段，肾的所华在发。'][i]
 const records=[
  [['所华','肾','BRVBXVNW'],['受养','血','BR5SNRME',on(mask,0)],['所本','肾精','BR5SNRME',on(mask,1)]],
  [['所华','肺','BRVBXVNW'],['所合','皮毛','BR7YWSAX']],
  [['所华','肝','BRCULY5E'],['取象','筋与爪','BRZ4XLUE BRNDYC37'],['濡养','肝血与筋','BRJMGJVV']],
  [['同质比拟','骨与齿','BRGTK4C9'],['原列所华','发','BRVBXVNW']]
 ][i]
 const answers=['所华','受养','所本','形质比拟']
 const tasks=[['发为外候','血以养发','生机之根'],['毛在原列'],['爪与筋之余'],['齿为骨之余']][i]
 const k=i?0:word,reveal=i!==0||k===0||on(mask,k-1)
 return {title:labels[i]+' · '+tasks[k],controls:row('固定局部 · 反查关系','site',labels,i,4)+
   (i?'':sources('同一段分句收放',mask,['血养','所本'])+row('从哪一句问','word',tasks,k,3)),
  plot:ledger(records.map(([label,val,bid,visible=true])=>[label,visible?val:'本句暂藏',visible?bid:'',visible]))+compare('外在表现',r.verb,'充养所及',r.to),
  bodyText:why+(!i&&mask!==3?' 暂藏只针对选中分句，不会收起所华的解释。':''),
  caption:'切换毛、发会换掉整组关系。切回头发保留上次暂藏的分句。',
  contrast:'“余”在各段的论证不同，不把比拟画成生成过程。',
  bids:['BRVBXVNW'+(mask?' BR5SNRME':''),'BRVBXVNW BR7YWSAX BRSKXQ7U','BRNDYC37 BRCULY5E BRZS2QA7 BRJMGJVV BRZ4XLUE BRVHF2R5','BRGTK4C9 BRVBXVNW BR6TMPBZ'][i],
  rows:[o],more:i===2?'F02':i===1?'D11':'F15 blood jing',
  links:[reading('回看同列',73,{organ:o,key:2}),!i&&reading('另问藏血',47,{job:1}),i===3&&reading('骨与髓',35,{tab:2,branch:1})],
  wrong:i===3?{0:'所华一栏应另找依据。齿段说明的是骨之余。'}:undefined,
  quiz:[tasks[k]+'，依当前所列能读成哪一项？',[...answers,'分句待查'],reveal?(i<2?k:3):4,reveal?why:'另两问不能替暂藏的一句作证。']}
}
function readings({source,term},c){
 const note=[
  ['先找作强这个职名，暂不推论。','这里只提到伎巧，具体含义另有解说。'],
  ['作者偏重动作有力，联系骨髓。','作者兼说思维和行为，联系脑髓。'],
  ['另一家的解释另谈生殖，不能倒填到引说中。','另一家另从化生解释这一词。']
 ][source][term]
 const voices=['引说','作者申说','另家注释']
 return {title:['作强','伎巧'][term]+' · '+voices[source],controls:row('选词','term',['作强','伎巧'],term,2)+row('分清谁在说','source',voices,source,3),
  plot:fork('基础词和解释分层','肾',[['基础词','作强'],['基础词','伎巧'],['再解释',source===2?'化生':'骨髓脑髓',!!source]]),
  bodyText:note,caption:'另释可以并存。BRRSCR8V 里引文和作者的解释要分开。',contrast:'异解不作为个人能力判断。',
  bids:['BRRSCR8V','BRRSCR8V BR3FQD4E BRRZ9FEN','BRX5WSHH BRRSCR8V'][source],rows:[4],more:'F15 jing',
  links:[reading('十二官原位',17,{tab:2,officer:c.officers.findIndex(r=>r[0]==='肾')}),reading('髓与脑',35,{tab:2,branch:1})],
  quiz:['这次选中的是哪一层？',voices,source,note]}
}
export const outerSigns=inquiry(73,{organ:4,key:2,site:0,mask:3,word:1,source:0,term:0},'PBRVBXVNW PBR36WU9W PBRM88BXR PBRNDYC37 PBR6GZR62 PBRRSCR8V',
 'pair.5 pair.6 pair.7 pair.8 pair.9',
 [['五脏四问',branches],['局部反查',detail],['作强与伎巧',readings]])
