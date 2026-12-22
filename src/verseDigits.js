import {edition,readings,readingLink} from './readings.js'
import {word,timeLang} from './timeWords.js'

// These three locations come from the transcribed paragraphs. Keeping
// separate keys prevents the two occurrences of 大指 sharing a destination.
export const digitIds=['sp-toe','si-little','lu-thumb']
export function digitRows(lang=timeLang()){
 const w=(zh,en)=>word(zh,en,lang)
 const rows=[
   ['SP-surface','大指','足',w('这一句的大指是脚趾吗？','Does 大指 mean a toe here?'),w('先在段名找“足”，再看句尾的“大指”。这里读作足的大趾。','Find 足 (foot) in the heading. Here 大指 refers to the big toe.')],
   ['SI-surface','小指','手',w('同样说起於，从哪一端看？','Where does the second 起於 begin?'),w('这段的段名写“手”，小指指手的小指。两句开头相同，所说的部位不同。','手 (hand) in this heading places 小指 at the little finger. The shared verb does not put them in the same place.')],
   ['LU-surface','大指','手',w('回看腕后，同一个词还指脚趾吗？','At the wrist, does the same word still mean a toe?'),w('段名是“肺手太陰”，还有“魚際”作提示。这里读作拇指。把三句并列是编者的选择。','Here 手 and 魚際 give context. Read 大指 as the thumb. Comparing these three excerpts is an editorial choice.')]
 ]
 return rows.map(([key,term,part,question,note],i)=>{
   const reading=readings.find(r=>r.key===key)
   if(!reading.heading.includes(part)||!reading.line.includes(term))throw Error('手足对读与原句不一致')
   return {reading,term,part,question,note,id:digitIds[i]}
 })
}
export function digitLesson(root,select,initial){
 const rows=digitRows()
 const add=(tag,text)=>{
   const el=document.createElement(tag);el.textContent=text;root.append(el);return el
 }
 let at=initial??0
 function render(i){
   at=i
   root.replaceChildren()
   add('summary',word('读段名 · 同一个大指在哪里？','Read the headings · Which digit?'))
   const {reading:r,part,question,note,term}=rows[i]
   for(const [n,item] of rows.entries()){
     const b=add('button',(n+1)+' · '+item.reading.heading+' · '+item.term)
     b.type='button';b.setAttribute('aria-pressed',String(n===i));b.dataset.digit=n
     b.onclick=()=>{render(n);root.querySelector('[aria-pressed=true]').focus()}
   }
   add('h4',question)
   for(const [text,key] of [[r.heading,part],[r.line,term]]){
     const p=add('p',''),mark=document.createElement('mark'),pos=text.indexOf(key)
     mark.textContent=key;p.append(text.slice(0,pos),mark,text.slice(pos+key.length))
   }
   add('p',word('编者导读 · ','Reading note · ')+note)
   const a=add('a',edition.chapter+' · '+r.heading+word(' · 第 '+r.start+' 字起',' · from character '+r.start)+' ↗')
   a.href=readingLink(r);a.target='_blank';a.rel='noreferrer'
   add('small',word('正文字形依本版整理稿。图上线条和标记供对照，不能从并读推出两经相连。','Text follows this transcription. Lines are illustrative. Comparing passages does not connect channels.'))
   add('button',word('在人体看这一句','View this passage')).onclick=()=>select(r)
   add('button',word('对照下一句','Compare next')).onclick=()=>{render((i+1)%rows.length);root.querySelector('h4').scrollIntoView({block:'nearest'})}
 }
 render(at)
 root.open=initial!=null
 return ()=>root.open?at:null
}
