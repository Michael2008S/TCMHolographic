import {row,group,pick,figure,text,compare} from './timeAtlasStudyKit.js'
import {stroke} from './timeAtlasBookLines.js'
import {inquiry,ledger,tag} from './timeAtlasSeminarInquiry.js'
import {gold,mint,blue,reading} from './timeAtlasSeminarKit.js'

function local({other:i,stateNo:j,read:k},c){
 const yam=c.sweet[1],name=i?yam[0]:'地黄',stage=i?0:j
 const location='河南 · 同一段地候叙述'
 const label=['未载','原色描述','另述状态'][stage]
 const colour=i?yam[3]:['本轮没有颜色记录','记作黄色','加工后的例子记作黑色'][stage]
 const can=!!(i||stage)
 const note=i?'作者另取山药的白色和质地，借土与金的关系作解。':stage===2?'所引说法把转黑另从水来解释。':stage===1?'引说将原色与当地土、水的特点并读。':'材料未载的状态不按生品处理。'
 return {title:name+' · 同地 · '+label,controls:row('保留地点，切换对象','other',['地黄','山药'],i,2)+
  (i?'':row('仅改变本轮使用的记录','stateNo',['撤状态','看原色','看另述状态'],j))+
  (can?group('另读解释',pick('read',1-k,k?'收起解释':'加入引说',!!k)):''),
  plot:compare('固定 · 地候',location,name+' · 加工状态',label)+ledger([['颜色和质地',colour],['所引解释',!can?note:k?note:'暂收起','',can&&!!k],['同物异地','本组缺第二份产地材料','不能生成比较。',false]]),
  caption:'地点由同一组材料提供。换对象只沿用地点，不继承前一物的状态、颜色和解释。',bodyText:!can?note:k?note:colour+'。另读解释需要展开引说。',
  contrast:'同地比较没有给出品质名次，也不能用来鉴别药材或互换使用。',
  bids:'BRGJQG2A BRS7WQ5E BRA2V8WQ '+(i?'BRX9QT96 BRBUTSSR':'BRYQGMET'),rows:[0],more:'Q12',
  links:[reading('山药双卡 · 另查物象',41,{tab:1,material:1}),reading('山药与甘平组',24,{tab:1,left:1,right:0,reveal:1}),reading('同株部位另核',62,{})],
  quiz:i?['留在同一地点换成山药，能核到哪项？',['本项的断面描述','另一物的颜色变化'],0,'这份材料能比较各自所见，缺少山药相应的前后状态。']:
   !j?['撤去状态，这一轮还保留哪项？',['同地叙述','实际颜色'],0,'地点有记录，颜色要从具体状态另查。']:
   ['选择另一条状态记录后，地点需要自动改变吗？',['不用','需要'],0,'此处只比较同一组地点材料。']}
}
const contexts=[
 ['采时','古人对采收季节提出不同理由。有人主张按具体生长阶段细分，不能只按固定月份。','引说与作者类比','BR3EXNZ8 BR96BZHP BREPQ9EY'],
 ['地候','先问土壤、光照、水分等条件。借方位、五行或卦象作解属于另一层。','环境描述和文献解释','BRS7WQ5E BRA2V8WQ BRYQGMET BR2XUX4S BRSXFAJJ'],
 ['加工','材料从降低不利影响和发挥所期作用谈目的。列举传统解释，不能当成效果已获验证。','目的和所引解释','BRPF3PBC BR7PL5VR BRY7FXPJ BRJQ9D7V']
]
function source({topic:i}){
 const [label,why,type,bids]=contexts[i]
 return {title:label+' · '+type,controls:row('按问题区分解释来源','topic',contexts.map(t=>t[0]),i),
  plot:ledger([['所问',label],['说明',why],['来源性质',type]]),caption:'加工只读目的与说法的性质，不展示操作步骤。',
  bodyText:why,contrast:'层次之间不能自动补值。没有同一材料在另一地点的可比记录，就保留空缺。',bids,rows:[1,2],
  links:[reading('同题旁读',63,i?{tab:2,dimension:i-1,expand:1}:{tab:0}),reading('药象课',24,{facet:i===2?11:i===1?10:9})],
  quiz:['加工目的本身可以证明已经达到效果吗？',['可以','还需要独立验证'],1,'这里能说明意图，还缺独立检验实际效果的证据。']}
}
function metaphor({show:i,remains:k},c){
 const left=['润和含水','卦画的解释','对效果的判断']
 const label='生地 · 润与含水'
 const art=tag(160,33,label,mint,200)+(i?['离','坎'].map((t,j)=>{
   const x=83+154*j
   return text(x,90,t,j?blue:gold,16)+[...c.yi.bits[t]].map((bit,n)=>stroke(x-37,173-n*24,74,bit,n===1?gold:mint,6)).join('')
 }).join(''):text(160,118,'未展开卦象解释',blue))
 const note=i?'引说借离卦的中爻谈水，进一步借坎、离组织解释。这里用金色提示核对中爻，不能从爻画读出成分。':'先记材料的润和含水。它们不需要卦象才能被描述。'
 return {title:'物象与转释 · '+(i?'借卦说明':'物象保留'),
  controls:group('同一描述另看一种说理',pick('show',1-i,i?'收起卦象':'展开卦象',!!i))+
   row('收起卦画，哪一项仍能直接描述','remains',left,k),
  plot:figure('保留物象卡。展开时另列两个传统符号用于读中爻',206,art)+ledger([['留下的观察',k===3?'先标一项':k===0?'已核 · '+left[0]:'这是解释或推论','',k===0]]),
  caption:'卦画沿用观络的爻线画法。作者明确把卦象看作转释。',bodyText:note,
  contrast:'没有为一味材料指定实测卦象。也不由形象推出安全性或药效。',bids:'BRJRYZH8 '+(i?'BR8MWUCZ':''),
  rows:[2],links:[reading('比较取象与证据',92,{tab:1}),reading('回读地候层次',63,{tab:2,dimension:0,expand:1})],
  quiz:['卦画属于哪一层？',['直接看到的药材特征','解释所借的符号'],1,'撤去卦画，前面的物象仍在。']}
}
export const materialStates=inquiry(93,{other:0,stateNo:1,read:0,topic:1,show:0,remains:3},'PBRL7XLHK PBR4BQQ66 PBRYQGMET PBRXKZQ2X PBRJRYZH8 PBRX9QT96',
 'R18.2 R32.3 R33.2',
 [['同物和同地',local],['说明来源',source],['物象和卦象',metaphor]],(s,k,n)=>{
 if(k==='show')s.remains=3
 if((k==='other'||k==='stateNo')&&n!==s[k])s.read=0
 s[k]=n
})
