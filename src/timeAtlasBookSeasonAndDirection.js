import {caseLesson,options} from './timeAtlasSeminarCase.js'
import {plantPartNames,plantExamples} from './timeAtlasBookPlantParts.js'
import {rootParts} from './timeAtlasBookRootsAndSeeds.js'
import {figure,text,compare} from './timeAtlasStudyKit.js'
import {on,tag,arrow,ledger,sources} from './timeAtlasSeminarInquiry.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {decide,detail,rails} from './timeAtlasBookSteps.js'

const locations=[[0,2],[0,4],[0,6],[1,3],[1,7]]
const parts=[...locations.map(([g,i])=>plantExamples[g][i][0]+' · '+plantPartNames[i]),...rootParts.slice(0,3)]
const labels=['长势','部位','轻重','寒温','气味','采时']
const scales=['四季','昼夜','年景','中焦比方']
const motions=['升','浮','降','沉'],seasons=[...'春夏秋冬']
const general=['花类常举升','子类常举降']
const counters=['旋覆另有降说','蔓荆子另有升说']
const compareSide=['本栏未列','样签记录','传统解说']
const explanations=['另外五项不能补齐这一栏。','只追溯题设的观察或登记。','从解释的角度读，不用长势或时令代填。']
function seasonArt(i,k){
 const word=['温热凉寒'[i]+'与'+'凉寒温热'[i],'日与夜','比较两年','居中'][k]
 const note=['寒温成对列出，前一个形容季节，后一个取相对的一面。方向另看，均不填入样签。','一日内的分段另读，不把一季当作一天。','只给本季一条记录，还不能说两年有何差异。','从脾升与胃降另想位置和方向。这一例没有填进药材栏。'][k]
 let svg=tag(56,32,seasons[i]+'季',gold,78)+tag(260,32,scales[k],mint,94)
 if(!k)svg+=arrow(100,32,207,32,mint)+text(152,13,motions[i],mint)
 else svg+=text(152,32,'另问',blue)
 return figure('季节固定，另切换比拟。'+note,65,svg)+compare('季节取向',seasons[i]+' · '+motions[i],scales[k],word)+detail(note)
}
function problem(s){
 const {part:p,axis:a,kind:g,proof:u,season:i,mask:m,scale:k,quality:h,place:l}=s
 const object=p>=5?'同株根样':p>=3?'桂':'紫苏'
 const traits=['梢端上长',parts[p],'另记质轻',h?'另说偏凉':'另说偏温','从厚薄作解','另有时段签']
 const supplied=on(m,a),category=!supplied?0:a===3||a===4?2:1
 const keys=[1,2,0,0,0,0]
 const keep=on(u,0),extra=on(u,1)
 const textOf=keep?(extra?'列出例外':'只作常说'):extra?'只记另例':'暂不能比'
 const why=['两条签都未给，不能补出趋势。','没有另例也不能用一个常说断定所有对象。','这里只能留下特别的一例，不能反向概括全类。','原先的概括要限定范围，对另一类不作改写。'][u]
 return {focus:object+' · '+labels[a],subject:'时序和样签分别读',
  controls:options(s,['part','取哪一处',parts,2],['quality','本题另抄的寒温说法',['温','凉']],['place','登记地点',['甲地','乙地']],
   ['season','季节指针',seasons,4],['scale','换一种参照',scales,2],['kind','另核大类',['花','子']])+
    sources('常说和例外',u,['常例','反例'],'proof')+sources('样签可分别收起',m,labels),
  diagram:done=>detail('虚构样签 · '+object+' · '+(l?'乙地':'甲地')+'。点一条线，核它是哪种说明。')+
   rails('六栏分问',labels.map((x,j)=>[x,on(m,j)?traits[j]:'未记',a===j?'正核':'选这栏',on(m,j),['axis',j,a===j]]))+
   seasonArt(i,k)+ledger([['本类',keep?general[g]:'常例未给',null,keep],['另一例',extra?counters[g]:'反例未给',null,extra]])+
   (done?detail(why):''),
  questions:[decide('range'+u+g,'只看下方两签，怎样保留这类说法？',0,[
    [textOf,why],['一概照用','不能把大类的倾向说成无条件。'],['全类改向','一个另例不能说明全类同时改变。']],g+u),
   decide('axis'+a+Number(supplied)+(supplied?traits[a]+object:''),'上图「'+labels[a]+'」这一栏可以读成什么？',category,compareSide.map((x,j)=>[x,explanations[j]]),keys[a])],
  before:'部位来自已有名称表，其他条件是练习假设。季节、样签、类别例外分开看。',
  instruction:'先加反例，再收起采时。换一季或换地点，检查样签上的寒温说法是否仍独立。',
  after:'长势不规定药性，方向词也不能直接写成所在部位。季节只作类比，不安排采集或用药。',
  sources:['PBRGW8NF7',['PBRLJAXXU','BR7NULA9'],'PBRC9EWBK','PBRW8NYWZ',...(p>=5?['PBRB83JQK']:[]),...(u?['PBRURCMGP']:[]),
   ...(a===4?['PBRBWUUDT']:[]),...([[],['PBR6349NC'],['PBRQE62ZZ','PBRRDQERK'],['PARWQKPZ5',['PBR253PUC','BRBX2Z8L']]][k])],
  witnesses:['R17.0 按类问',...(extra?['R17.1 看另例','R17.2 改范围']:[]),
   ...(a===3?['Q12.1 另查四气']:a===4?['Q12.2 味另核']:[]),...(k===3?['R27.2 中央']:[])],
  links:[reading('重核部位和解释',212,{part:p,axis:[0,1,2,2,2,0][a],module:2+g,proof:[3,0,2,1][u]}),
    reading('把同季给两种读法',63,{tab:1,season:i}),reading('回到花与子',171,{kind:g,packet:[3,0,2,1][u]})],
  quiz:['改了登记地点，能照地点改写寒温吗？',['不能','全部改','只改温'],0,'改变地点只动这一项记录。']}
}
export const seasonAndDirection=caseLesson(249,{part:1,axis:0,kind:0,proof:1,season:0,mask:63,scale:0,quality:0,place:0},problem,
 s=>({kind:1-s.kind,proof:(s.proof+1)%4,season:(s.season+1)%4,axis:(s.axis+1)%6}),
 '药象与方意',['传统趋势只在相应语境里讨论。','各栏独立，地点和寒温条件都是题设。','新增反例修改一类概括的范围。','旁栏缺失不删除仍有材料的另一问。'])
