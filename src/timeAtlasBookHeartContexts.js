import {body,row,figure,text,compare} from './timeAtlasStudyKit.js'
import {mint,blue,gold,reading} from './timeAtlasSeminarKit.js'
import {studio,tag,arrow,ledger} from './timeAtlasSeminarInquiry.js'

const heads=['有形之心','统摄','意识思维']
const questions=['问形态和位置','问谁总领各项活动','问记起或分辨一件事']
const lines=['模型只取心的外形与位置。','借君主的分工谈心的作用。','这里用心来谈认识活动，没有给出坐标。']
const select=i=>row('固定这个心字所问','meaning',heads,i)
const ids=['BRRNXA8X BRDYLZBF','BR9D75KX BR5SDTR7','BRUBJWEK BRNSJ4PX']
function meaning({meaning:i},c){
 const role=c.officers[0]
 return {title:'心 · '+heads[i],scene:i?undefined:body(1),controls:select(i),
  plot:figure(questions[i]+'。'+lines[i],138,tag(51,43,'心',gold,73,16)+arrow(99,43,128,43)+
   tag(217,43,heads[i],mint,159)+text(160,99,i===0?'保留形体':i===1?role[1]+' · 职官比喻':'不标认知部位',i?blue:gold,16))+
   compare('这一问',questions[i],'材料能说到哪里',lines[i]),
  caption:'一次只给心字选一种所指。',bodyText:lines[i],contrast:'谈神明的作用时，不能把一个词直接安到模型上。',
  bids:ids[i],quiz:['要回答“'+questions[i]+'”，先查哪类材料？',['形体记录','分工比方','精神活动的叙述'],i,lines[i]],
  links:[reading('读形神旧课',16,{tab:0,form:i?1:0}),reading('职官分工',111,{person:2})]}
}
const speakers=['医家说法','后文分说','课堂追问']
const argumentsList=['有医家将脑和元神联系起来，另有人着重讨论记性。','一种解释把生命活动的统领和有意识的思考分开，再看五脏各自的职分。','前面所说的心如果换了意思，脑与心还是在回答同一个问题吗？']
function history({meaning:i,source:j}){
 const notes=['形体问题可以另查模型，不拿角色的称谓来测量。','讨论总领，不能只比较形体位置。','论及思维时先说明用语，暂不定位。']
 return {title:'心与脑 · '+speakers[j],controls:select(i)+row('当前加入的一层','source',speakers,j),
  plot:ledger([['保留原问',heads[i],questions[i]],[speakers[j],argumentsList[j]],['回看范围',notes[i]]]),
  caption:'并读时保留说话的层次。',bodyText:argumentsList[j],contrast:'不同历史说法可以比较，不据此裁定现代脑功能。',
  bids:['BRF8EGTQ BR93F72W BRRXYG3Y BRU9PZLU','BRNSJ4PX BRU9PZLU BR56RSLY BRG3H9FG','BRUBJWEK BRPWG5EY'][j]+' '+ids[i],
  quiz:['以所选材料能直接确定神明的脑区吗？',['可以','不能'],1,notes[i]],
  links:[reading('旧课两个心',34,{tab:3,reference:0}),reading('元神与识神另读',77,{tab:2})]}
}
const terms=['膻中职官','心包经名','膻中穴名','方名旁例']
function termsPane({term:i},c){
 const point=i===2,scene=point?c.markedPoint('CV17',0,'膻中穴名'):undefined
 const values=[c.officers[4][1]+'之官',c.short[8],scene?.mark.id,'宫城取象']
 const notes=['议论协作时把膻中放在职官里读。','按经名另查，单个体表点不能概括心包。','沿用任脉图谱里的名称与位置。','有方名借宫城来谈心及其周围的关系。这里只读命名。']
 return {title:terms[i]+' · '+values[i],controls:row('同名或近义，先换问题','term',terms,i,2),scene,
  plot:ledger([[terms[i],values[i],notes[i]],['体表参照',point?scene.mark.name+' · '+scene.mark.id:'收起','',point]]),
  caption:'只有穴名层调用图谱点位。',bodyText:notes[i],contrast:'官职和宫城都是比拟，不能当成身体坐标或方药指引。',
  bids:['BR5SDTR7 BRSDL5FL','ARUTMF6H BRSDL5FL','BRSDL5FL BRRNXA8X','BRSDL5FL BRDYLZBF'][i],
  quiz:['现在可指认单个体表点吗？',['仅可查穴名','此问不定位'],point?0:1,notes[i]],
  links:[reading('十二官的膻中',17,{tab:2,officer:4}),reading('心包经另查',36,{tab:2,channel:8,layer:0})]}
}
export const heartContexts=studio(112,{meaning:0,source:0,term:0},'PBRRNXA8X PBRUBJWEK PBRNSJ4PX PBR9D75KX PBRPWG5EY PBR82GCTD PBRF8EGTQ S03 PBRG3H9FG PBR5SDTR7 PBRSDL5FL PBRDYLZBF',
 'F05.0 F05.1 F05.2 F05.3 mind.1 F13.3',[
 ['谁在说心',meaning],['脑的说法',history],['膻中与心包',termsPane]
])
