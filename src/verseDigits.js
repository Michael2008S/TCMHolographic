import {dialogueIntent} from './courseDialogue.js'
import {edition,readings,readingLink} from './readings.js'
import {word,timeLang} from './timeWords.js'

// These three locations come from the transcribed paragraphs. Keeping
// separate keys prevents the two occurrences of 大指 sharing a destination.
export const digitIds=['sp-toe','si-little','lu-thumb']
export const digitGroups={1:['li-bones','te-fingers'],4:['ht-out','pc-in'],5:['ki-sole','lr-instep'],2:digitIds,3:['bl-inner','gb-outer'],6:['st-nose','lu-text']}
export function digitRows(lang=timeLang(),pair=2){
 if(!Object.hasOwn(digitGroups,pair))return []
 const w=(zh,en)=>word(zh,en,lang)
 const rows=pair===1?[
   ['LI-surface','兩骨','手',w('第一处“之间”以什么为参照？','What frames the first gap?'),w('先读“合谷”，再找“兩骨”。这里用骨作参照，不能从“之间”二字推出准确位置。','Read 合谷, then 兩骨. The wording gives no precise coordinates.')],
   ['TE-surface','兩指','手',w('同是“之间”，这句换了什么字？','What changes in the second gap?'),w('把“兩指”与上句“兩骨”并读。两处都写间隔，参照却从骨换成了指。','Compare 兩指 with 兩骨. Both describe gaps, but this one names fingers.')]
 ]:pair===4?[
   ['HT-surface','出','手',w('读到“出”，接下来是哪一处？','Which words follow 出?'),w('把“下出”连起来读，再看“腋下”。图上只供辨认原句所说的方向。','Read 下出 together, then 腋下. The diagram only suggests direction.')],
   ['PC-surface','入','手',w('“入”与哪两个字相连？','What follows 入?'),w('“入”后面紧接“肘中”。两句分属不同段落，不能把出入拼成一条路径。','肘中 follows 入. Do not join the two passages into a single route.')]
 ]:pair===5?[
   ['KI-surface','足心','足',w('读“斜走足心”要看脚的哪一面？','Which side of the foot helps read 足心?'),w('从足底看“足心”，再回到“斜走”读方向。','Look from the sole, then read 斜走 for direction.')],
   ['LR-surface','足跗','足',w('“足跗”与“足心”能用同一面读吗？','How does 足跗 differ from 足心?'),w('换到足背一面，连读“足跗上廉”。两句并读是为了辨别方位。','Turn to the top of the foot and read 足跗上廉. Compare the phrases for orientation.')]
 ]:pair===3?[
   ['BL-surface','內眥','足',w('內眥靠近哪一边？','Which side is 內眥?'),w('在“目”后找“內”，这里读作靠鼻一侧的眼角。图中起点只作方向提示。','Find 內 after 目. Read this as the corner toward the nose. The diagram only suggests direction.')],
   ['GB-surface','銳眥','足',w('銳眥与內眥是一处吗？','Do 銳眥 and 內眥 refer to one corner?'),w('这里把“銳眥”读作外眼角。两句都说“起於目”，辨别位置要读到末尾。','Here 銳眥 is read as the outer corner. Both begin 起於目. Read to the end to tell them apart.')]
 ]:pair===6?[
   ['ST-surface','鼻外','足',w('鼻外在图上怎样读？','How is 鼻外 drawn?'),w('沿“下循”读方向，再看“鼻外”。体表线是编者给出的方向示意，不能逐字推定坐标。','下循 gives a direction and 鼻外 a reference. The surface line illustrates a reading. The words give no exact coordinates.')],
   ['LU-deep','中焦','手',w('为什么图上找不到中焦？','Why is 中焦 absent from the diagram?'),w('“起於中焦”保留在文本中。本图没有为中焦设点，也没有把“下絡”补成一条内部连线。','起於中焦 remains in the text. The diagram gives 中焦 no point and adds no internal line for 下絡.')]
 ]:[
   ['SP-surface','大指','足',w('这一句的大指是脚趾吗？','Does 大指 mean a toe here?'),w('先在段名找“足”，再看句尾的“大指”。这里读作足的大趾。','Find 足 (foot) in the heading. Here 大指 refers to the big toe.')],
   ['SI-surface','小指','手',w('同样说起於，从哪一端看？','Where does the second 起於 begin?'),w('这段的段名写“手”，小指指手的小指。两句开头相同，所说的部位不同。','手 (hand) in this heading places 小指 at the little finger. The shared verb does not put them in the same place.')],
   ['LU-surface','大指','手',w('回看腕后，同一个词还指脚趾吗？','At the wrist, does the same word still mean a toe?'),w('段名是“肺手太陰”，还有“魚際”作提示。这里读作拇指。把三句并列是编者的选择。','Here 手 and 魚際 give context. Read 大指 as the thumb. Comparing these three excerpts is an editorial choice.')]
 ]
 return rows.map(([key,term,part,question,note],i)=>{
   const reading=readings.find(r=>r.key===key)
   if(!reading.heading.includes(part)||!reading.line.includes(term))throw Error('手足对读与原句不一致')
   return {reading,term,part,question,note,id:digitGroups[pair][i]}
 })
}
// Three editorial stops. Answers and moves are never written to the library.
export function digitTarget(pair,index,action){
 const ids=digitGroups[pair]
 if(!ids?.[index])return
 if(action==='next')return index+1<ids.length?index+1:undefined
 if(action==='compare')return pair===2?(index===2?0:2):1-index
}
export function digitStudy(index,lang=timeLang()){
 const rows=digitRows(lang,2),item=rows[index]
 if(!Number.isInteger(index)||!item)throw Error('未知试读位置')
 const other=rows[digitTarget(2,index,'compare')],w=(cn,en)=>word(cn,en,lang)
 const title=w('手还是足','Hand or foot?')+' · '+(index+1)+' / '+rows.length
 const question=w('先看段名。这里的“'+item.term+'”指手还是足？','Read the heading. Does '+item.term+' refer to hand or foot?')
 const compare=w('比较两段','Compare the passages')+' · '+other.reading.heading+'　'+other.reading.line
 const text=[title,edition.chapter,item.reading.heading,item.reading.line,question,
   w('编者导读 · 待核','Editorial note · Pending review'),item.note,readingLink(item.reading),
   compare,other.note,readingLink(other.reading),
   w('按字句并读，图示仅供辨认方向。','Paired by wording. Diagrams indicate direction only.')].join('\n')
 return {title,question,compare,text,answer:item.part,peer:other.id}
}
export function digitLesson(root,select,initial,pair=2){
 const rows=digitRows(timeLang(),pair)
 const add=(tag,text)=>{
   const el=document.createElement(tag);el.textContent=text;root.append(el);return el
 }
 let at=initial??0
 const trail=[]
 function move(n,back=false){
   if(!back&&n!==at){
     trail.push(at)
     if(trail.length>12)trail.shift()
   }
   render(n)
   root.querySelector('h4').scrollIntoView({block:'nearest'})
 }
 function render(i){
   at=i
   root.replaceChildren()
   add('summary',pair===1?word('读参照 · 骨与指','Bones and fingers'):pair===4?word('读动词 · 出与入','Read the verbs'):pair===5?word('读方位 · 足心与足跗','Sole and instep'):pair===3?word('读方位 · 内外眼角','Read the corners'):pair===6?word('看图示 · 哪一句只读文字？','Where does the drawing stop?'):word('读段名 · 同一个大指在哪里？','Read the headings · Which digit?'))
   const {reading:r,part,question,note,term}=rows[i]
   for(const [n,item] of rows.entries()){
     const b=add('button',(n+1)+' · '+item.reading.heading+' · '+item.term)
     b.type='button';b.setAttribute('aria-pressed',String(n===i));b.dataset.digit=n
     b.onclick=()=>{move(n);root.querySelector('[aria-pressed=true]').focus()}
   }
   add('h4',question)
   for(const [text,key] of [[r.heading,part],[r.line,term]]){
     const p=add('p',''),mark=document.createElement('mark'),pos=text.indexOf(key)
     mark.textContent=key;p.append(text.slice(0,pos),mark,text.slice(pos+key.length))
   }
   if(pair!==2)add('small',word('段名中的“手、足”标识经脉。请另看本句所指的“'+term+'”。','手 and 足 belong to the channel heading. Read '+term+' in its own context.'))
   add('p',word('编者导读 · ','Reading note · ')+note)
   const a=add('a',edition.chapter+' · '+r.heading+word(' · 第 '+r.start+' 字起',' · from character '+r.start)+' ↗')
   a.href=readingLink(r);a.target='_blank';a.rel='noreferrer'
   add('small',word('正文字形依本版整理稿。图上线条和标记供对照，不能从并读推出两经相连。','Text follows this transcription. Lines are illustrative. Comparing passages does not connect channels.'))
   add('button',r.kind==='deep'?word('读文字说明','Read text note'):word('在人体看这一句','View this passage')).onclick=()=>select(r)
   const next=digitTarget(pair,i,'next')
   const forward=add('button',word('下一句','Next passage'))
   forward.disabled=next==null
   forward.onclick=()=>move(next)
   const target=digitTarget(pair,i,'compare')
   if(pair===2){
     const study=digitStudy(i)
     add('strong',study.title)
     add('p',study.question)
     const feedback=add('p','')
     feedback.setAttribute('role','status')
     for(const [part,label] of [['手','Hand'],['足','Foot']]){
       const b=add('button',word(part,label))
       b.dataset.digitAnswer=part
       b.onclick=()=>{
         feedback.textContent=study.answer===part?note+' '+study.compare:
           word('再找段名中的“'+study.answer+'”字。','Check the heading for '+study.answer+'.')
         feedback.dataset.correct=String(study.answer===part)
       }
     }
     const peer=add('button',(i===1?word('异字参照 · ','Different words · '):word('同字对照 · ','Same word · '))+study.compare)
     peer.id='digitPeer'
     peer.onclick=()=>move(target)
     const handout=add('button',word('带走本句与参照原文','Take both passages'))
     handout.onclick=()=>{
       const box=add('textarea',study.text)
       box.readOnly=true;box.rows=7
       box.setAttribute('aria-label',handout.textContent)
       handout.disabled=true;box.focus();box.select()
     }
   }
   const input=add('input','')
   input.type='search';input.maxLength=80;input.autocomplete='off'
   input.placeholder=word('原文、图示、换幅或回到刚才','Original text, diagram, next or back')
   input.setAttribute('aria-label',input.placeholder)
   function ask(){
     const same=/^(同字[对對]照|same word)$/i.test(input.value.trim())
     const action=dialogueIntent(input.value)
     input.value=''
     if(same){
       if(pair===2&&i!==1)return move(target)
       reply.textContent=word('这里没有同字参照。请选择上方的段名。','No matching term. Choose a passage above.')
       return
     }
     if(action==='next'){
       if(i+1<rows.length)return move(i+1)
       reply.textContent=word('已到最后一句。','Last passage.')
       return
     }
     if(action==='compare')return move(target)
     if(action==='back'&&trail.length)return move(trail.pop(),true)
     reply.textContent=action==='back'?word('已在第一处。','No earlier view.'):
       action==='text'?r.heading+' · '+r.line:
       action==='art'?note+' '+(r.kind==='deep'?word('只读文字，图中未定位。','Text only. No model location.'):
         word('线条与标记为编者所加。','The lines and markers are editorial.')):
       action==='diff'?note+' '+rows[target].note:
       word('这里按句对读，不能切换人体侧别。可问“原文是什么”“图上加了什么”，或说“换幅”“回到刚才”。','These excerpts have no side control. Try Original text, What does the diagram add, Next or Back.')
   }
   add('button',word('问本句','Ask here')).onclick=ask
   input.onkeydown=e=>{if(!e.isComposing&&e.key==='Enter'){e.preventDefault();ask()}}
   const reply=add('p','')
   reply.setAttribute('role','status')
 }
 render(at)
 root.open=initial!=null
 return ()=>root.open?at:null
}
