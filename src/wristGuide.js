import {timeLang,word} from './timeWords.js'
import {edition,readingLink,readings} from './readings.js'
import {bridgeLesson} from './bridgeLesson.js'

// Quote the selected edition only. Words in the course and point catalogue
// appear in a separate group so they cannot be mistaken for the passage.
export function wristGlosses(lang=timeLang()){
 const w=(cn,en)=>word(cn,en,lang)
 const main=readings.find(r=>r.key==='LU-surface'),branch=readings.find(r=>r.key==='LU-fork')
 const deep=readings.find(r=>r.key==='LU-deep')
 const course=bridgeLesson('L',lang)
 function passage(reading,term,question,note,view){
   if(!reading.line.includes(term))throw Error('摘句缺少关键词')
   const locator=reading.heading+' · '+w('第 '+reading.start+' 字起','from character '+reading.start)
   return {term,question,note,view,reading,source:{label:edition.chapter+' · '+locator,url:readingLink(reading)}}
 }
 function link(step,term,question,note,view){
   const frame=course.steps[step]
   return {step,term,question,note,view,source:frame.sources[0]}
 }
 return [
   passage(main,'大指',w('大指是大拇指吗？','Which digit is 大指 here?'),
     w('先读“魚際”，再读“之端”。在这段手太阴肺经的文字里，大指说的是拇指。','Read 魚際 and then 之端. In this hand passage, 大指 means the thumb.'),
     w('沿金色主线看到拇指末端。金色是编者给这条线的标记。','Trace the gold path to the tip of the thumb. Gold is an editorial colour.')),
   passage(branch,'次指',w('紧挨着拇指的是哪一指？','Which finger is next to the thumb?'),
     w('这里的“次指”指食指。把它和前一句的“大指”对照，看看两句各写到哪一根手指。','Here 次指 means the index finger. Compare it to 大指 in the other line and find each destination.'),
     w('青色虚线帮助你找到这一支。原句用文字写方向，没有指定颜色或线形。','The teal dashes pick out this branch. The passage gives a direction without specifying a colour or line style.')),
   passage(branch,'內廉',w('读到“內廉”，目光应该停在哪里？','What does 內廉 add?'),
     w('把“次指內廉”连起来读。这份白话用“食指内侧”来表达，提醒你留意指的一侧。','Read 次指內廉 together. This paraphrase uses “the inner side of the index finger”, drawing attention to a side of the finger.'),
     w('虚线提示走向。旋转后屏幕左右会变，图上没有标出精确边界。','The dashed line suggests direction. The screen sides change on rotation. No precise boundary is marked.')),
   passage(branch,'腕後',w('腕后是一点，还是一带？','Is 腕後 a single point?'),
     w('在这句里先读“從腕後”，再读“直出”。它提示从手腕后方读起，没有写出具体穴名。','Read 從腕後 before 直出. This passage starts behind the wrist without naming a specific point.'),
     w('两条线的分色和分支位置都是编者示意，还可以往下查“列缺”。','Colour and branch placement are editorial. Open the LU7 note to compare.')),
   link(1,w('列缺','Lieque'),w('为什么图里又出现列缺？','Why does LU7 appear in the lesson?'),
     w('列缺 LU7 是编者从肺经目录挑选的查找示例。这两句没有写“列缺”，也不能把“腕後”直接换成它。','The editor chose Lieque (LU7) as a Lung channel catalogue example. Neither line names it or equates it with 腕後.'),
     w('第 2 幅用标记说明目录归属。标记位置仅供辨认，待专业核对。','Step 2 uses a marker to show a catalogue entry. Position is illustrative and awaits review.')),
   link(3,w('表里','Pairing'),w('肺与大肠为什么放在一起？','Why are Lung and Large Intestine shown together?'),
     w('课程借资料关系 G31 介绍传统的表里配对。两句原文只供读手指和方向，没有写这条关系。','The lesson introduces the traditional interior–exterior pairing from G31. The two lines about the fingers do not state that link.'),
     w('第 4 幅把两种轮廓并列。箭头按资料方向读，不能由画面推断实体相连。','Step 4 places two outlines together. Follow the recorded arrow. This image cannot establish a physical connection.')),
   passage(deep,'中焦',w('每个词都能在人体上找到吗？','Does every term have a marker?'),
     w('另读同段的“起於中焦”。这里保留传统概念，只读文字。中焦和中府是两个词。','Read 起於中焦 in the same section as text. 中焦 (Middle Jiao) and 中府 (Zhongfu) are different terms.'),
     w('这份图谱没有给中焦设置坐标、替代穴位或内部路线。','No coordinate, substitute point or internal path is assigned to 中焦.'))
 ]
}

export function mountWristGuide(root,{select,trial,initial}){
 const rows=wristGlosses(),w=(a,b)=>word(a,b)
 let index=Number.isInteger(initial)&&rows[initial]?initial:0
 const add=(parent,tag,text)=>{
   const el=document.createElement(tag)
   el.textContent=text;parent.append(el)
   return el
 }
 add(root,'summary',w('从词到图 · 大指、次指是哪两根手指？','Words and views · Which two fingers?'))
 const choices=add(root,'div','')
 choices.className='glossChoices'
 choices.setAttribute('role','group')
 choices.setAttribute('aria-label',w('选择要读的词','Choose a term'))
 const panel=add(root,'section','')
 panel.id='glossText'
 panel.setAttribute('aria-live','polite')
 panel.setAttribute('aria-atomic','true')
 function render(n){
   index=n
   const {reading,source,term,question,note,view,step}=rows[n]
   for(const b of choices.children)b.setAttribute('aria-pressed',String(+b.dataset.gloss===n))
   panel.replaceChildren()
   add(panel,'h4',question)
   if(reading){
     add(panel,'small',reading.kind==='deep'?w('另读一句 · 原文','Another passage · Original'):w('原文','Original'))
     const quote=add(panel,'blockquote','')
     quote.lang='zh-Hant'
     const i=reading.line.indexOf(term)
     quote.append(reading.line.slice(0,i));add(quote,'mark',term);quote.append(reading.line.slice(i+term.length))
   }else add(panel,'small',w('编者选例 · 这两句未写此词','Editorial example · Term absent from both lines'))
   add(panel,'p',note)
   add(panel,'p',w('图上怎么读 · ','In the view · ')+view)
   const sourceLink=add(panel,'a',source.label+' ↗')
   sourceLink.href=source.url;sourceLink.target='_blank';sourceLink.rel='noreferrer'
   const actions=add(panel,'div','')
   if(reading){
     const text=reading.kind==='deep'?w('只读文字与依据','Text and source only'):w('看这句的图解与依据','View this line and source')
     const b=add(actions,'button',text)
     b.dataset.glossOpen=reading.key
     b.onclick=()=>select(reading)
   }else if(trial){
     for(const side of ['L','R']){
       const b=add(actions,'button',(side==='L'?w('左侧','Left'):w('右侧','Right'))+w(' · 第 '+(step+1)+' 幅',' · Step '+(step+1)))
       b.dataset.glossSide=side
       b.onclick=()=>trial(side,step)
     }
   }
   add(panel,'small',w('词义、画法与翻译待复核。','Glosses, diagrams and translations await review.'))
 }
 for(const [i,row] of rows.entries()){
   const b=add(choices,'button',row.term)
   b.dataset.gloss=i
   b.setAttribute('aria-controls',panel.id)
   b.onclick=()=>render(i)
   b.onkeydown=e=>{
     if(e.altKey||e.ctrlKey||e.metaKey||e.shiftKey||e.isComposing)return
     const j=({ArrowRight:(i+1)%rows.length,ArrowLeft:(i+rows.length-1)%rows.length,Home:0,End:rows.length-1})[e.key]
     if(!Number.isInteger(j))return
     e.preventDefault()
     render(j)
     choices.children[j].focus()
   }
 }
 render(index)
 if(initial!=null)root.open=true
 return ()=>root.open?index:null
}
