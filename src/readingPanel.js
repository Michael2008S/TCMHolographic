import {readingLanguages,say,pathReading,comparisonNote} from './relationLanguage.js'

export function readingPanel(path,lang,change,side='L'){
 const rows=path.edges.map(e=>pathReading(path,e,side,lang))
 if(rows.some(r=>!r))return
 const box=document.createElement('details')
 box.id='netReading'
 box.lang=lang
 function add(parent,tag,text){
   const child=document.createElement(tag)
   child.textContent=text
   parent.append(child)
   return child
 }
 add(box,'summary',say(lang,'逐条对读','Read the links')+' · '+rows.length+'　中 / EN')
 const select=add(box,'select','')
 select.setAttribute('aria-label',say(lang,'讲稿语言','Reading language'))
 for(const [id,label] of readingLanguages)select.add(new Option(label,id))
 select.value=lang
 select.onchange=()=>{
   change(select.value)
   const next=readingPanel(path,select.value,change,side)
   next.open=true;box.replaceWith(next)
   next.querySelector('select').focus({preventScroll:true})
 }
 if(path.pair||path.kind==='bridge')add(box,'p',comparisonNote(path,lang))
 for(const row of rows){
   const article=add(box,'section','')
   add(article,'b',row.id+' · '+row.a+'　'+row.verb+' → '+row.b)
   add(article,'p',row.text)
   add(article,'small',row.limit)
   const link=add(article,'a',row.locator+' ↗')
   link.href=row.url;link.lang='zh-CN';link.target='_blank';link.rel='noreferrer'
 }
 add(box,'small',say(lang,'按资料方向读箭头。讲稿和译文待复核。','Arrows follow the source. Text and translations pending review.'))
 return box
}
