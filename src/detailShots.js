import {lobeViews} from './lungLobes.js'
import {muscleFamilies,familyMembers} from './handMuscles.js'
import {studies,studyPieces,studySide,partHint} from './detailAtlas.js'

// Stable catalogue positions are the same ones used by the study panel and
// its public links. Build the named vocabulary once for both the server and UI.
const pieces={},names=new Map()
export const detailShots=[]
const numbers='一二三四五六七八九十'
const clean=text=>text.replace(/大(?:脚|拇)趾|𧿹趾/g,'拇趾').replace(/脚小趾|第五趾/g,'小趾').replaceAll(' ','').replace(/示指/g,'食指').replace(/第(十二|十一|[一二三四五六七八九十])/g,(_,n)=>'第'+(n.length===1?numbers.indexOf(n)+1:n==='十一'?11:12)).replace(/肋骨$/,'肋').replace(/^肋$/,'肋骨')
for(const [key,study] of Object.entries(studies)){
 const list=pieces[key]=studyPieces(key)
 const add=(name,focus)=>names.set(clean(name),{study:key,focus})
 for(const [focus,piece] of list.entries()){
   for(const kind of ['detail','solo'])detailShots.push({kind,id:key+'.'+focus})
   if(!['心脏','膈肌'].includes(piece.label))add(piece.label,focus)
   add(study.title+piece.label,focus)
   if(piece.lobe){
     add(piece.label.replace('肺',''),focus)
     add(piece.label[0]+piece.label[2]+'肺叶',focus)
     add(piece.label+'外形',focus)
   }
   if(piece.parent)add(piece.label[0]+'肺'+piece.label.slice(1),focus)
   if(piece.id==='handMuscles'&&piece.label.endsWith('组'))add(piece.label.slice(0,-1),focus)
   if(key==='ankle'){
     if(!piece.label.startsWith('足'))add('足'+piece.label,focus)
     if(piece.label==='足拇短伸肌')for(const alias of ['足踝拇短伸肌','脚拇短伸肌','脚的拇短伸肌','足的拇短伸肌','拇趾短伸肌'])add(alias,focus)
     if(piece.position==='近节'){
       const toe=piece.label.split('近节')[0]
       for(const name of [toe,'脚'+toe,toe+'骨'])add(name,focus)
     }
   }
   if(piece.finger){
     add(piece.finger+piece.position,focus)
     if(piece.position==='近节')for(const alias of [piece.finger,piece.group,piece.finger+'骨'])add(alias,focus)
   }
 }
 const start=list.findIndex(p=>p.label===study.start)
 for(const word of {ankle:['足踝','脚踝','跗骨','足踝细节'],wrist:['手腕','腕','腕部','腕骨','手腕骨','手腕细节'],cage:['胸廓','肋骨'],cardiac:['心脏细节','心脏瓣膜'],pulmonary:['肺叶气道','心肺细节']}[key])add(word,start)
}
for(const [group,words] of [['右',['右肺分叶','右肺肺叶','右肺的肺叶','右肺三叶']],['左',['左肺分叶','左肺肺叶','左肺的肺叶','左肺两叶']],['双',['双肺分叶','肺叶','肺叶外形','肺的分叶','肺分叶']]]){
 for(const name of words)names.set(name,{study:'pulmonary',focus:group==='左'?25:22,overview:group})
}
names.set('舟骨',names.get('手舟骨'))
for(const word of ['脚舟骨','脚的舟骨','足的舟骨'])names.set(word,names.get('足舟骨'))
for(const word of ['脚跟骨','脚后跟','足跟骨'])names.set(word,names.get('跟骨'))
for(const name of ['桡腕关节','腕关节','手腕关节','腕关节囊','关节囊'])names.set(name,names.get('桡腕关节囊'))
for(const name of ['腕周神经','手腕神经','腕部神经'])names.set(name,names.get('正中神经'))
names.set('桡神经',names.get('桡神经浅支'))
for(const [family,positions,,...aliases] of muscleFamilies){
 for(const word of [family,...aliases])names.set(word,{study:'wrist',focus:positions[0],family:true})
}
const right=Object.fromEntries(Object.keys(studies).filter(key=>studies[key].bilateral).map(key=>[key,studyPieces(key,'R')]))
export function detailFor(step){
 if(!['detail','solo'].includes(step?.kind))return
 const [study,num]=step.id.split('.'),focus=+num
 const part=(right[study]&&step.side==='R'?right[study]:pieces[study])[focus]
 return {study,focus,part,solo:step.kind==='solo',side:step.side||'L',label:studySide(study,step.side)+part.label}
}
export function detailTarget(text,state){
 const current=state?.anatomy
 if(/^(?:这里|这个|当前画面|选中的结构|它|这一幕)$/.test(text)&&current?.plate?.study){
   const {study,focus,solo}=current.plate
   return {study,focus,side:current.closeSide,solo:solo>=0,...(current.plate.family?{family:true}:{})}
 }
 const name=clean(text).replace(/大拇指/g,'拇指').replace(/小拇指/g,'小指').replace(/末节/g,'远节').replace(/^(?:人体|精细观察)/,'').replace(/的?局部$/,'').replace(/^([左右])(?:侧|边)?的?/,'$1')
 const m=name.match(/^(左|右)(.+)$/)
 const word=m?m[2]:name
 const limb=word.match(/^(手|脚|足)的?(.+)$/)
 const short=limb&&names.get(limb[2])
 const target=names.get(name)||names.get(word)||(short?.study===(limb?.[1]==='手'?'wrist':'ankle')?short:null)
 if(!target)return
 if(!studies[target.study].bilateral)return names.has(name)?target:undefined
 const side=m?(m[1]==='右'?'R':'L'):current?.closeSide||state?.path?.side
 return {...target,side:side==='R'?'R':'L'}
}
export function detailScript({study,focus,side,solo,family,overview}){
 const list=pieces[study],group=list[focus].group
 const highlight=(i,isolated=false)=>({kind:isolated?'solo':'detail',id:study+'.'+i,...(studies[study].bilateral?{side}:{})})
 if(study==='cardiac'&&list[focus].group==='瓣膜'){
   const related={4:[2,3,6],5:[0,1,7],6:[3,4,7],7:[1,5,6]}[focus]
   return [highlight(focus,solo),highlight(focus,!solo),...related.map(i=>highlight(i)),highlight(focus)]
 }
 if(study==='pulmonary'){
   if(overview){
     const indices=list.flatMap((p,i)=>p.lobe&&(overview==='双'||p.label[0]===overview)?[i]:[])
     return [...indices.map(i=>highlight(i)),...indices.slice(0,5-indices.length).map(i=>highlight(i,true)),highlight(focus)]
   }
   const group=lobeViews(list,list[focus])
   if(group.length)return [highlight(focus,solo),highlight(focus,!solo),...group.filter(i=>i!==focus).map(i=>highlight(i)),highlight(focus)]
 }
 if(family&&list[focus].family){
   const members=familyMembers(list[focus]).filter(i=>i!==focus)
   const views=members.length>3?[members[0],members[Math.floor(members.length/2)],members.at(-1)]:members
   return [highlight(focus),highlight(focus,true),...views.map(i=>highlight(i)),highlight(focus)]
 }
 const choices=list.map((p,i)=>i).filter(i=>i!==focus&&list[i].group===group)
 const sample=({ankle:[0,1,2,40,41],wrist:[0,1,6,8,10],cage:[1,2,4,18,31],cardiac:[4,5,1,3,6],pulmonary:[0,1,2,3,4]})[study]
 const digit=list[focus].digit
 const linked=digit==null?sample:[12+digit,digit===0?42:40,...sample]
 const toe=list[focus].toe
 const adjacent=study==='ankle'&&toe!=null?list.flatMap((p,i)=>p.toe===toe?[i]:[]):study==='wrist'?({
   '尺侧腕屈肌':[17,25,3],'旋前圆肌':[22,33,8],'肘肌':[25,32,9],
   '拇收肌':[34,35,36],'骨间背侧肌组':[71,14,70],'骨间掌侧肌组':[69,14,70],'蚓状肌组':[20,69,71],
   '正中神经':[55,56,0],'尺神经':[3,54,56],'桡神经浅支':[8,0,54],
   '桡腕关节囊':[8,0,1],'桡腕背侧韧带':[8,2,57],'腕桡侧副韧带':[8,0,60],
   '腕尺侧副韧带':[9,2,59],'腕骨间背侧韧带':[1,6,62],'腕骨辐射韧带':[6,1,61],
   '腕掌掌侧韧带':[6,14,64],'腕掌背侧韧带':[6,14,63]
 })[list[focus].label]:null
 const others=[...new Set([...(adjacent||[]),...choices.slice(0,2),...linked])].filter(i=>i!==focus&&list[i])
 return [highlight(focus,solo),highlight(focus,!solo),...others.slice(0,3).map(i=>highlight(i)),highlight(focus)]
}
export function detailCues(step){
 const {part,study,label,solo}=detailFor(step)
 return [[0,(solo?'单独看':'金色标出')+label+'，在目录的“'+part.group+'”组。'],[.44,solo?'可以转动视角，观察这一个部件的轮廓。':partHint(study,part)]]
}
