import {studies,studyPieces,studySide,partHint} from './detailAtlas.js'

// Stable catalogue positions are the same ones used by the study panel and
// its public links. Build the named vocabulary once for both the server and UI.
const pieces={},names=new Map()
export const detailShots=[]
const numbers='一二三四五六七八九十'
const clean=text=>text.replaceAll(' ','').replace(/示指/g,'食指').replace(/第(十二|十一|[一二三四五六七八九十])/g,(_,n)=>'第'+(n.length===1?numbers.indexOf(n)+1:n==='十一'?11:12)).replace(/肋骨$/,'肋').replace(/^肋$/,'肋骨')
for(const [key,study] of Object.entries(studies)){
 const list=pieces[key]=studyPieces(key)
 const add=(name,focus)=>names.set(clean(name),{study:key,focus})
 for(const [focus,piece] of list.entries()){
   for(const kind of ['detail','solo'])detailShots.push({kind,id:key+'.'+focus})
   if(!['心脏','膈肌'].includes(piece.label))add(piece.label,focus)
   add(study.title+piece.label,focus)
   if(piece.finger){
     add(piece.finger+piece.position,focus)
     if(piece.position==='近节')for(const alias of [piece.finger,piece.group,piece.finger+'骨'])add(alias,focus)
   }
 }
 const start=list.findIndex(p=>p.label===study.start)
 for(const word of {wrist:['手腕','腕','腕部','腕骨','腕关节','手腕骨','手腕细节'],cage:['胸廓','肋骨'],cardiac:['心脏细节','心脏瓣膜'],pulmonary:['肺叶气道','心肺细节']}[key])add(word,start)
}
names.set('舟骨',names.get('手舟骨'))
const right=studyPieces('wrist','R')
export function detailFor(step){
 if(!['detail','solo'].includes(step?.kind))return
 const [study,num]=step.id.split('.'),focus=+num
 const part=(study==='wrist'&&step.side==='R'?right:pieces[study])[focus]
 return {study,focus,part,solo:step.kind==='solo',side:step.side||'L',label:studySide(study,step.side)+part.label}
}
export function detailTarget(text,state){
 const current=state?.anatomy
 if(/^(?:这里|这个|当前画面|选中的结构|它|这一幕)$/.test(text)&&current?.plate?.study){
   const {study,focus,solo}=current.plate
   return {study,focus,side:current.closeSide,solo:solo>=0}
 }
 const name=clean(text).replace(/大拇指/g,'拇指').replace(/小拇指/g,'小指').replace(/末节/g,'远节').replace(/^(?:人体|精细观察)/,'').replace(/的?局部$/,'').replace(/^([左右])(?:侧|边)?的?/,'$1')
 const m=name.match(/^(左|右)(.+)$/)
 const target=names.get(name)||m&&(names.get(m[2])||names.get(m[2].replace(/^手的?/,'')))
 if(!target)return
 if(target.study!=='wrist')return names.has(name)?target:undefined
 const side=m?(m[1]==='右'?'R':'L'):current?.closeSide||state?.path?.side
 return {...target,side:side==='R'?'R':'L'}
}
export function detailScript({study,focus,side,solo}){
 const list=pieces[study],group=list[focus].group
 const highlight=(i,isolated=false)=>({kind:isolated?'solo':'detail',id:study+'.'+i,...(study==='wrist'?{side}:{})})
 const choices=list.map((p,i)=>i).filter(i=>i!==focus&&list[i].group===group)
 const sample=({wrist:[0,1,6,8,10],cage:[1,2,4,18,31],cardiac:[4,5,1,3,6],pulmonary:[0,1,2,3,4]})[study]
 const digit=list[focus].digit
 const linked=digit==null?sample:[12+digit,digit===0?42:40,...sample]
 const others=[...new Set([...choices.slice(0,2),...linked])].filter(i=>i!==focus&&list[i])
 return [highlight(focus,solo),highlight(focus,!solo),...others.slice(0,3).map(i=>highlight(i)),highlight(focus)]
}
export function detailCues(step){
 const {part,study,label,solo}=detailFor(step)
 return [[0,(solo?'单独看':'金色标出')+label+'，在目录的“'+part.group+'”组。'],[.44,solo?'可以转动视角，观察这一个部件的轮廓。':partHint(study,part)]]
}
