import {frameShot,frameShots,soloFrames} from './frameShots.js'
import {displayShot} from './storyboard.js'
import {normalize} from './knowledge.js'
import {traditionalText,simplifiedCommand} from './chineseScript.js'
import {wristLines} from './navigation.js'

// Index names only. No splitting arbitrary text into anatomical instructions.
let index
function build(){
 const terms=new Map()
 for(const step of [...frameShots,...soloFrames]){
   const {label,solo}=frameShot(step)
   const english=displayShot(step,'en').title
   const names=[label,traditionalText(label),english]
   if(solo){
     const base={kind:'frame',id:step.id.slice(0,-5)}
     const name=frameShot(base).label
     names.push(name,traditionalText(name),displayShot(base,'en').title)
   }
   for(const word of new Set(names.map(normalize))){
     if(!terms.has(word))terms.set(word,[])
     terms.get(word).push({step,label,english})
   }
 }
 return terms
}
export function motionTerms(text){
 const key=normalize(text).replace(/^(?:请|請|我想看|看一下|查看|看看|显示|顯示|搜索|show)+/,'')
 return (index??=build()).get(key)||[]
}
export function wristAlias(text){
 const word=simplifiedCommand(normalize(text))
 const english=/^(left|right)?(?:twopaths|twolinesatthewrist|wristbranch)$/.exec(word)
 return english?{side:english[1]?english[1]==='right'?'R':'L':undefined}:wristLines(word)
}
