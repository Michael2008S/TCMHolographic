import {traditionalText} from './chineseScript.js'

// Version 1. Each row is a small, closed writing vocabulary. Questions and
// observation cues may frame a fact, never replace or negate it. IDs, not
// arbitrary generated text, travel in a link. Freeze this vocabulary per version.
const wrist={
 'route:LU':[
   ['一条经脉，为什么画到两根手指？','One channel, two fingers. Why?'],
   ['先从胸前看起。','Start at the chest.'],
   ['沿金色主线看向拇指。','Follow the gold line to the thumb.'],
   ['顺着手臂，找到主线通向的拇指。','Trace the main path along the arm to the thumb.'],
   ['再找一找，哪条线通向食指？','Which path leads to the index finger?']
 ],
 'point:LU10':[
   ['找到鱼际了吗？','Can you find LU10?'],
   ['把目光移到拇指根部。','Look at the base of the thumb.'],
   ['经文说“循魚際”。','The passage describes a path past the base of the thumb.'],
   ['“魚際”提示我们看拇指根部隆起处。','The term yu ji points to the raised area at the base of the thumb.'],
   ['图中的鱼际标记只供对照。','The LU10 marker is a visual reference.']
 ],
 'point:LU11':[
   ['“大指”是哪根手指？','Which finger is da zhi?'],
   ['沿主线看到末端。','Trace the main path to its end.'],
   ['这里的“大指”指拇指。','Here, da zhi means the thumb.'],
   ['“出大指之端”说的是到达拇指末端。','The passage takes us to the tip of the thumb.'],
   ['图中的少商是观察参照。','Use LU11 as a visual reference.']
 ],
 'fork:LU.hands':[
   ['主线到了拇指，那食指呢？','The main path reaches the thumb. What about the index finger?'],
   ['看主线通向拇指，再回到腕后。','Follow the main line to the thumb, then return to the wrist.'],
   ['支脉从腕后分出，走向食指。','A branch leaves the wrist for the index finger.'],
   ['腕后的虚线指向食指，正是经文说的“次指”。','The dashed line from the wrist leads to the index finger, the second finger in the text.'],
   ['两条线示意传统记载，手骨只供对照。','The lines illustrate the traditional account. The bones are a reference.']
 ]
}
const readings={
 'reading:t1d0':[
   ['同样是“大指”，这里指哪里？','What does 大指 mean in this passage?'],
   ['先找段名里的“足”。','Find 足 in the heading.'],
   ['“脾足太陰”中的“足”提示这里读作大脚趾。','The foot in the heading tells us to read 大指 as the big toe.'],
   ['这段从足的大趾末端说起。','This passage starts at the tip of the big toe.'],
   ['请对照原句“起於大指之端”。','Compare the opening words 起於大指之端.']
 ],
 'reading:t1d2':[
   ['换一段，“大指”还是脚趾吗？','Does 大指 still mean a toe here?'],
   ['注意段名里的“手”。','Notice 手 in the heading.'],
   ['这里提到“魚際”，“大指”指的是拇指。','Here 魚際 helps identify 大指 as the thumb.'],
   ['这一段讲到手的拇指末端。','This passage describes the tip of the thumb.'],
   ['两个段名帮我们读懂了同一个词。','The headings clarify the two meanings.']
 ]
}
const breath={
 'frame:cage.31.inhale':[
   ['吸气时，膈肌往哪儿走？','Which way does the diaphragm move as you breathe in?'],
   ['看吸气这幅图。','Look at the inhalation view.'],
   ['吸气时，膈肌往下移。','The diaphragm moves down as you breathe in.'],
   ['和呼气时比，吸气时膈肌更低。','The diaphragm sits lower on the in-breath than on the out-breath.'],
   ['再看看胸廓是怎样展开的。','Notice how the rib cage expands.']
 ],
 'frame:cage.31.exhale':[
   ['呼气时有什么变化？','What changes as you breathe out?'],
   ['看看呼气的样子。','Look at the exhalation view.'],
   ['呼气时，膈肌向上拱起。','As you breathe out, the diaphragm rises.'],
   ['比起吸气时，呼气时膈肌更高。','The diaphragm sits higher on the out-breath.'],
   ['记住弧顶的高度。','Remember the height of the dome.']
 ]
}
function vocabulary(task,r){
 const base=task.topic==='wrist'?wrist[r.key.slice(0,-2)]:task.topic==='digits'?readings[r.key]:breath[r.key]
 const local=([zh,en])=>task.lang==='en'?en:task.lang==='zh-Hant'?traditionalText(zh):zh
 if(base)return base.map(local)
 if(['detail:cage.31','solo:cage.31'].includes(r.key))return [
   local(['能找到膈肌吗？','Can you spot the diaphragm?']),
   local(['留意这道弧线。','Notice this curve.']),
   local(['膈肌的外形像一把撑开的小伞。','The diaphragm curves like an open umbrella.']),
   local(['这块向上拱起的肌肉叫膈肌。','This dome-shaped muscle is the diaphragm.']),
   local(['想一想，它在吸气和呼气时一样高吗？','Is it at the same height as you breathe in and out?'])
 ]
 // Other public views can only use their own catalogue cues.
 return [local(['画面里有什么？','What can you see?']),local(['仔细看这幅图。','Look closely.']),
   r.cues[0][1],r.cues[0][1],r.cues.slice(1).map(c=>c[1]).join(' ')]
}
export function scriptMaterials({task,rows}){
 return rows.map(r=>{
   const [ask,look,a,b,extra]=vocabulary(task,r)
   const cite=r.citationData
   const evidence=cite?{id:cite.id,quote:cite.quote,ref:cite.ref,plain:cite.plain}:{id:r.key,ref:r.proof[0]?.label}
   if(!evidence.ref)throw Error('缺少讲稿依据')
   const choices=[]
   for(const open of [0,1,2])for(const fact of [0,1])for(const end of [0,1]){
     if(end&&!extra||fact&&a===b)continue
     if(r.seconds<=6&&(open!==2||end)||r.seconds<=10&&open!==2&&end)continue
     if(r.seconds>10&&open===2&&!end)continue
     choices.push(''+open+fact+end)
   }
   return {seconds:r.seconds,evidence,open:[ask,look],fact:[a,b],close:extra,choices}
 })
}

// Each code gives the opening, the mandatory factual clause and an optional
// closing. Recreate the exact same cues for playback, export and import.
export function composeScript(draft,script){
 const {task,rows}=draft
 if(typeof script!=='string'||script.length!==3*rows.length||!/^[012]+$/.test(script))throw Error('讲稿长度或编号无效')
 const materials=scriptMaterials(draft)
 return rows.map((r,i)=>{
   const [open,fact,end]=script.slice(3*i,3*i+3).split('').map(Number)
   const m=materials[i]
   if(!m.choices.includes(script.slice(3*i,3*i+3)))throw Error('讲稿选句与依据不符')
   const fork=task.topic==='wrist'&&r.step.kind==='fork'
   const parts=[m.open[open],m.fact[fact],end?m.close:null].filter(Boolean)
   const join=task.lang==='en'?' ':''
   let cues=[[0,parts.join(join)]]
   if(fork&&open!==2&&r.seconds>=9)cues=[[0,parts[0]],[.5,parts.slice(1).join(join)]]
   else if(!fork&&r.seconds>=9&&parts.length>1)cues=[[0,parts[0]],[.45,parts.slice(1).join(join)]]
   return {...r,cues,origin:'AI 依据式组稿 · 待复核',basis:m.evidence.id}
 })
}
