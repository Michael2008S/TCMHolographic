import {courseLook} from './coursePrompts.js'
import {dialogueIntent} from './courseDialogue.js'
import {simplifiedCommand} from './chineseScript.js'
import {word} from './timeWords.js'

// The selected step is the whole context. No previous answers or free text
// are interpolated into a reply, persisted or sent to a model.
const patterns={
 literal:/^(?:(?:这句(?:话)?|这一句|这段(?:话)?|它|这)?(?:是|是不是)(?:古籍|经文|原书|灵枢)?原文(?:吗|么)?|原文|is (?:it|this|that) (?:a quote|a quotation|the original|the original text))$/,
 together:/^(?:表里(?:关系)?|肺与大肠为什么在中医里有关联|pairing|why are lung and large intestine shown together|(?:它们|这两[个项]|肺和大肠|肺与大肠)?为什么(?:要|会)?(?:把它们|把肺和大肠)?(?:放在一起|放一起|一起看|同框|并列|相表里)|为什么|why(?: are (?:these|they)(?: shown)? together| together)?)$/,
 source:/^(?:原文出自哪里|原文出处|where is this line from|依据|来源|凭什么|根据什么|出处|source|sources|where is this from)$/,
 direction:/^(?:箭头|箭头(?:会|要|能)?(?:倒过来|反过来|反向)(?:吗)?|怎么读箭头|direction|do the arrows reverse)$/,
 side:/^(?:侧别|side|哪一?侧|这是哪一?边|现在是哪一?侧|which side)$/
}
export function wristRequest(raw,step){
 if(typeof raw!=='string'||!raw.trim()||raw.length>96)return
 let q=simplifiedCommand(raw.normalize('NFKC').trim().toLowerCase())
   .replaceAll('嗎','吗').replaceAll('裏','里').replaceAll('裡','里').replaceAll('側','侧').replaceAll('別','别').replaceAll('哪裡','哪里').replaceAll('麼','么').replace(/[?？!！。.]$/,'').replace(/\s+/g,' ')
 const code=q.match(/^g(\d+)\s*[,，:：]?\s*(.*)$/)
 if(code)q=code[2]||'依据'
 const intent=Object.keys(patterns).find(k=>patterns[k].test(q))
 if(!intent)return
 const has=id=>step?.reviews.some(([,key])=>key==='graph/'+id)
 const pair=/肺和大肠|肺与大肠|表里|pairing|lung and large intestine/.test(q)
 if(code&&!has('G'+code[1])||pair&&!has('G31'))return {conflict:true,pair}
 return {intent}
}
export function wristIntent(raw,step){
 return wristRequest(raw,step)?.intent
}
export function wristAnswers(lesson,i){
 if(lesson?.id!=='wrist-bridge'||!Number.isInteger(i)||!lesson.steps[i])return
 const {steps,side,reverse,lang}=lesson,s=steps[i]
 const w=(cn,en)=>word(cn,en,lang)
 const pair=s.reviews.some(([,key])=>key==='graph/G31')
 const scope=w('第 '+(i+1)+' 幅','Step '+(i+1))+' · '+s.label
 const arrows=s.arrows.join('\n')
 const quote=s.quote?w('下列引号内是整理稿的摘句。颜色、虚线和两句的并置来自编者。','The quoted lines below come from the transcription. Colour, dashes and juxtaposition are editorial.')+'\n'+s.quote:
   pair?w('“表里关系”是编者对 G31 的概括。腕后两句没有写出这条关系。可在“腕后分支”一幅查原文。','The caption summarises G31. The wrist lines do not state this relation. Read the quotations in Wrist branch.'):
     w('本幅是编者讲解。下方按资料方向列出关系，原文摘句见“腕后分支”。','This step is an editorial explanation. The links below follow the source. See Wrist branch for quotations.')
 const together=pair?w('资料 G31 把肺与大肠列为传统表里配对。编者把轮廓放在一起方便比较，画面无法证明两者有实体通道。','G31 records a traditional interior–exterior pairing. The two outlines are shown together for comparison. This does not establish a physical conduit.'):s.cue
 const direction=reverse?w('正在反读。读图次序改变，资料箭头保持原方向。','Reading backwards changes the sequence. Each source arrow keeps its direction.'):
   w('正在正读。箭头标出资料关系，不能当作体内流动方向。','Reading forwards. Arrows describe recorded relationships and give no direction of physical flow.')
 const hand=side==='R'?w('人体右侧','Subject’s right'):w('人体左侧','Subject’s left')
 return [
   ['literal',w('这句话是原文吗？','Is this a quote?'),quote],
   ['together',w('为什么放在一起？','Why together?'),together],
   ['direction',w('怎么读箭头？','Direction?'),direction],
   ['source',w('依据','Sources'),s.sources.map(r=>r.label).join('\n')],
   ['side',w('哪一侧？','Which side?'),hand+w('是本次读手腕的选择，原句没有指定左右。',' is the selected wrist. The passage does not specify a side.')+
     (pair?w('本幅对照整体轮廓。',' This step compares whole outlines.'):'')]
 ].map(([id,label,text])=>({id,label,answer:[scope,text,id==='side'?'':arrows].filter(Boolean).join('\n')}))
}
export function wristMove(raw,lesson,i,peer){
 if(typeof raw!=='string'||raw.length>96||lesson?.id!=='wrist-bridge'||!lesson.steps[i])return
 const q=simplifiedCommand(raw.normalize('NFKC').trim().toLowerCase()).replace(/[？?。!]$/,'').replaceAll('側','侧')
 // Match both clauses before applying either change. Only allow named views.
 const turn=/^(?:切换到|换到|换)(左|右)侧[, ]*再?(?:从(背面|正面|侧面)看|看(背面|正面|侧面))$|^switch to (left|right),? (?:and |then )?(?:view from the |show )(back|front|side)$/.exec(q)
 if(turn)return {side:['左','left'].includes(turn[1]||turn[4])?'L':'R',view:({背面:'rear',正面:'front',侧面:'side',back:'rear',front:'front',side:'side'})[turn[2]||turn[3]||turn[5]]}
 const source=/^(?:换到|切换到)(左|右)侧,?再(?:看原句|回到原句)$|^switch to (left|right),? (?:then |and )show (?:the )?quotes?$/.exec(q)
 if(source)return {side:source[1]==='左'||source[2]==='left'?'L':'R',at:lesson.steps.findIndex(s=>s.quote)}
 if(dialogueIntent(raw)==='next'&&i+1<lesson.steps.length)return {at:i+1}
 if(dialogueIntent(raw)==='compare')return {at:peer??courseLook(lesson,i).to,peer:i}
 if(/^(回到刚才|回到刚才那句话|上一步|go back|back)$/.test(q))return {back:true}
 if(/^(回到原句|原句在哪里|看原句|看两句原文|show (the )?quotes?)$/.test(q))return {at:lesson.steps.findIndex(s=>s.quote)}
 if(/^(上一幅说了什么|上一幅|previous step)$/.test(q)&&i>0)return {at:i-1}
 if(q==='换侧'||/^(换到|换|切换到|看看)?(另[一]?侧|对侧)(再看)?$|^(swap sides|other side)$/.test(q))return {side:lesson.side==='R'?'L':'R'}
 const m=/^(?:换到|切换到|换)(左|右)侧(?:再看)?$|^switch to (left|right)$/.exec(q)
 if(m)return {side:['左','left'].includes(m[1]||m[2])?'L':'R'}
}
export function mountWristQuestion(root,lesson,i,navigate,canBack,peer,previous){
 const rows=wristAnswers(lesson,i)
 root.replaceChildren();root.open=false;root.hidden=!rows
 if(!rows)return
 const w=(cn,en)=>word(cn,en,lesson.lang)
 const add=(parent,tag,text='')=>{
   const el=document.createElement(tag)
   el.textContent=text;parent.append(el);return el
 }
 add(root,'summary',w('问这一幅','Ask about this step'))
 add(root,'small',w('按当前资料在本机回答。换幅清空，不记录提问。','Local answers for this step only. Questions are cleared on navigation.'))
 const choices=add(root,'div')
 const moves=add(root,'div')
 const move=(name,label,action)=>{
   const b=add(moves,'button',label)
   b.dataset.wristMove=name;b.type='button';b.onclick=()=>navigate(action)
 }
 move('quote',w('对照原句','Read the lines'),{at:lesson.steps.findIndex(s=>s.quote)})
 move('side',lesson.side==='L'?w('看右腕','Right wrist'):w('看左腕','Left wrist'),{side:lesson.side==='L'?'R':'L'})
 if(canBack)move('back',w('回到刚才','Go back'),{back:true})
 const form=add(root,'form')
 const input=add(form,'input')
 input.type='search';input.maxLength=96;input.autocomplete='off'
 input.placeholder=w('原文、箭头、表里或侧别','Quote, direction or side')
 input.setAttribute('aria-label',w('关于本幅的问题','Question about this step'))
 add(form,'button',w('提问','Ask')).type='submit'
 const reply=add(root,'p')
 reply.id='courseReply';reply.setAttribute('role','status')
 const ask=id=>{
   const result=rows.find(r=>r.id===id)
   reply.textContent=result?.answer||w('请就本幅选一个问题。暂不支持这个组合，可单独说“换侧”“换幅”或“回到刚才”。','Choose a question about the current step. Try Swap sides, Next or Back.')
   input.value=''
   reply.scrollIntoView({block:'nearest'})
 }
 for(const row of rows){
   const b=add(choices,'button',row.label)
   b.dataset.askStep=row.id
   b.onclick=()=>ask(row.id)
 }
 form.onsubmit=e=>{
   e.preventDefault()
   const action=wristMove(input.value,lesson,i,peer)
   if(action){
     input.value=''
     if(!action.back||canBack)return navigate(action)
     reply.textContent=w('没有更早的问答画面。','No previous question view.')
     return
   }
   const intent=dialogueIntent(input.value)
   if(intent==='why'){
     input.value=''
     const s=lesson.steps[i]
     const hand=side=>side==='L'?w('左腕','Left wrist'):w('右腕','Right wrist')
     const angle={front:w('正面','front'),rear:w('背面','back'),side:w('侧面','side')}[previous?.turn]
     const before=previous?[hand(previous.side),lesson.steps[previous.at].label,'→',hand(lesson.side),angle].filter(Boolean).join(' · ')+' · ':w('本次没有上一步。','No earlier step. ')
     reply.textContent=before+s.label+' · '+s.text+' '+s.cue+' '+s.sources.map(v=>v.label).join(' / ')
     return
   }
   if(intent==='near'){
     input.value=''
     reply.textContent=w('请选择想比较的部位。当前原文不能证明相邻关系。','Choose a part to compare. This passage cannot establish adjacency.')
     for(const [n,s] of lesson.steps.entries())if(n!==i){
       const b=add(reply,'button',s.label+' · '+s.part)
       b.onclick=()=>navigate({at:n})
     }
     return
   }
   if(intent==='next'){input.value='';reply.textContent=w('已到最后一幅。','Last step.');return}
   if(intent==='text')return ask('literal')
   if(intent==='diff'){
     input.value=''
     const a=lesson.steps[i],b=lesson.steps[peer??courseLook(lesson,i).to]
     reply.textContent=a.label+' · '+a.text+'\n'+b.label+' · '+b.text
     return
   }
   if(intent==='art'||/^(?:图中哪些是示意|图上哪一处是编者画的|圖中哪些是示意|what does the diagram add)[?？]?$/i.test(input.value.trim())){
     input.value=''
     reply.textContent=w('编者图示 · ','Editorial view · ')+lesson.steps[i].cue+'\n'+lesson.limit
     return
   }
   const query=wristRequest(input.value,lesson.steps[i])
   ask(query?.intent)
   if(!query?.conflict)return
   const target=lesson.steps.findIndex(s=>s.reviews.some(([,key])=>key==='graph/G31'))
   reply.textContent=w('请就本幅核对编号和对象。当前为','Check the ID and subject. Current step · ')+lesson.steps[i].label
   if(query.pair&&target!==i&&target>=0){
     reply.append(w('。肺与大肠的表里关系见 G31。',' · See G31 for the Lung and Large Intestine pairing.'))
     const go=add(reply,'button',w('查看第 '+(target+1)+' 幅','Open step '+(target+1)))
     go.type='button'
     go.onclick=()=>navigate({at:target})
   }
 }
}
