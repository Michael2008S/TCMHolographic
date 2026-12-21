import {readings} from './readings.js'
import {traditionalText} from './chineseScript.js'

// Only transcribed text is quoted. Answers live in this panel and never
// enter a bookmark, a shared scene, a score or an analytics event.
export const wristLines=readings.filter(r=>r.id==='LU'&&r.kind!=='deep')
// The short film and the atlas must refer to exactly the same passages.
export function wristSources(lang,web=false){
 const say=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 const rows=wristLines.map(r=>{
   const title=r.kind==='fork'?say('食指 · 支脉','Index finger · Branch'):say('拇指 · 主线','Thumb · Main line')
   const words='<b>'+title+' ↗</b><span lang="zh-Hant">'+r.line+'</span>'
   return web?'<a href="./atlas.html#scene/1/reading/'+r.key+'/plain">'+words+'</a>':
     '<button type="button" data-wrist-read="'+r.index+'">'+words+'</button>'
 }).join('')
 return '<strong>'+say('对读《灵枢·经脉》','Compare · Lingshu, Jingmai')+'</strong>'+rows+
   '<p>'+say('点一句看白话和出处。字形依整理稿，释义与位置待复核。','Open either line for a paraphrase and its source. Wording follows a transcription. Interpretation and placement await review.')+'</p>'
}
export function wristQuiz(root,lang,done){
 const say=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 const prompts=[
   ['fork',say('“次指”说的是哪根手指？','Which finger does 次指 mean?'),1,
     say('次指指食指。回到图中，从腕后找青色虚线。','次指 means index finger. Follow the dashed teal line from the wrist.')],
   ['surface',say('这句中的“大指”在哪里？','What does 大指 refer to here?'),0,
     say('这里说的是拇指。金色主线走到拇指一端。','Here it means the thumb. Trace the gold main path to its tip.')]
 ]
 const choices=[say('拇指','Thumb'),say('食指','Index finger')]
 function draw(i){
   const [kind,prompt,right,why]=prompts[i]
   root.replaceChildren()
   const add=(tag,text)=>{
     const n=document.createElement(tag)
     n.textContent=text
     root.append(n)
     return n
   }
   add('small',say('《灵枢·经脉》摘句 · 整理稿待校勘','Lingshu, Jingmai · transcription pending review')+'　'+(i+1)+' / 2')
   add('blockquote','「'+wristLines.find(r=>r.kind===kind).line+'」').lang='zh-Hant'
   add('p',prompt)
   const options=choices.map((name,j)=>{
     const button=add('button',name)
     button.type='button'
     button.onclick=()=>{
       for(const [k,b] of options.entries())b.setAttribute('aria-pressed',String(j===k))
       result.textContent=(j===right?say('读对了。','That’s right. '):say('再看这个字。','Look at the wording. '))+why
       next.hidden=j!==right
     }
     return button
   })
   const result=add('p','')
   result.setAttribute('role','status')
   const next=add('button',i?say('回到图中看两条线','Trace both paths'):say('再读一句','Next excerpt'))
   next.type='button';next.hidden=true
   next.onclick=()=>i?done():draw(1)
   add('small',say('颜色和虚线是读图提示。经脉为传统图解，与神经、血管分开看。答案不保存。','Colors and dashes are reading aids. The traditional diagram is distinct from nerves and vessels. Answers are discarded.'))
   if(i)options[0].focus({preventScroll:true})
 }
 draw(0)
}
