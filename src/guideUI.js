import {guideRequest,parseTask,preflightTask,chooseTheme,themes} from './guideTask.js'
import {guideReader,prepareDelivery,importGuide} from './guideDelivery.js'
import {drawQr} from './localQr.js'
import {downloadText} from './storySheet.js'
import {tourIntent,reviseGuide,confirmRevision,cueSource} from './guidePlayback.js'
import {local} from './models.js'
import {runGuide} from './guideRunner.js'
import {readingLink} from './readings.js'
import {activeLanguage} from './studyLanguages.js'
import css from './guideUI.css'

const toolNames={
 write_script:'按依据动态组稿',agent_step:'模型决策',search_classics:'检索古籍',query_knowledge:'查询知识关系',find_scene:'匹配三维镜头',
 find_readings:'匹配对读段落',create_storyboard:'编排分镜',generate_narration:'选配编者讲稿',
 verify_evidence:'核对时长与来源',create_quiz:'生成互动题',revise_plan:'调整方案',
 fallback:'切换本机规则',control_3d:'调整三维画面',export_guide:'导览回读'
}
function providerName(id){
 if(id==='deepseek')return document.body.dataset.sleepFlash==='true'?'DeepSeek Flash':'DeepSeek'
 return id==='ollama'?'Ollama':'本机规则'
}

export function add(host,tag,text,click){
 const n=document.createElement(tag)
 n.textContent=text
 if(click){n.type='button';n.onclick=click}
 host.append(n)
 return n
}
export function setupGuide({capture,play,pause,player,scene,side,ask}){
 const modal=document.createElement('dialog')
 modal.id='guideMaker'
 modal.setAttribute('aria-labelledby','guideName')
 modal.innerHTML='<header><h2 id="guideName">制作导览</h2><button type="button">关闭</button></header><form><textarea maxlength="780" rows="2" aria-label="导览任务" placeholder="说出展项、受众和讲解时长" required></textarea><button>制作</button></form><nav></nav><section aria-live="polite"></section>'
 document.body.append(modal)
 add(document.head,'style',css)
 const input=modal.querySelector('textarea'),out=modal.querySelector('section')
 const mode=document.createElement('div')
 modal.querySelector('form').before(mode)
 function pickProvider(){
   mode.replaceChildren()
   const choices=local()?(document.body.dataset.planners||'').split(',').filter(v=>['ollama','deepseek'].includes(v)):[]
   if(!choices.length){add(mode,'small','模型未配置或此版本不提供服务 · 本机规则');return}
   const provider=add(mode,'select','')
   provider.setAttribute('aria-label','编排方式')
   add(provider,'option','本机规则').value=''
   for(const id of choices)add(provider,'option','同意使用 '+providerName(id)+' 编排').value=id
   add(mode,'small','制作与确认改稿时，所选模型会收到主题、语言、受众、时长、公开镜头与相关原文及讲稿素材，不发送原始提问。')
 }
 const examples=[
   [themes.wrist,'用一分钟带我看懂肺经为什么分成两条线。'],
   ['英文导览','给外国游客制作一份英文中医文化导览。'],
   [themes.digits,'帮我比较古籍中的手大指和足大指。'],
   ['儿童呼吸','给小学生制作一段通俗的呼吸过程讲解。'],
   [themes.frame,'将当前三维画面制作成一段可以分享的科普内容。']
 ]
 for(const [name,text] of examples)add(modal.querySelector('nav'),'button',name,()=>{
   job?.abort()
   pendingTask=null
   out.replaceChildren()
   input.value=text
   input.focus()
 })
 modal.querySelector('header button').onclick=()=>modal.close()
 const pocket=document.getElementById('pocket')
 const entry=add(pocket.querySelector('.dialogHead'),'button','制作导览',()=>{pocket.close();open()})
 entry.id='guideDoor'
 entry.setAttribute('aria-haspopup','dialog')
 pocket.querySelector('.dialogHead').insertBefore(entry,document.getElementById('pocketExpand'))
 // A shared code must never carry consent or a provider callback.
 const sessions=new WeakMap()
 let job,pendingTask
 modal.addEventListener('close',()=>{if(!modal.open)job?.abort()})
 async function render(t){
   job?.abort()
   const current=job=new AbortController()
   pendingTask=t.issue||t.topic==='middle'?null:t
   out.replaceChildren()
   const result=preflightTask(t)||{}
   if(result.issue){
     if(t.blocked)input.value=''
     add(out,'p',result.issue)
     if(result.suggest)add(out,'button','改为 '+result.suggest+' 秒',()=>render({...t,seconds:result.suggest,explicit:true}))
     if(result.missingScene)add(out,'button','改用示例镜头 · 膈肌吸气末',()=>render({...t,hash:'#scene/1/study/cage/L/31/0~hold.inhale',sample:true}))
     return
   }
   if(t.sample)add(out,'small','使用示例镜头 · 膈肌吸气末')
   const provider=mode.querySelector('select')?.value
   const name=providerName(result.textOnly?null:provider)
   const info=[t.lang,t.audience==='child'?'儿童':'游客',t.topic==='middle'?'文字对读':!t.topic&&!t.explicit?'时长随主题确定':t.seconds+' 秒'].join(' · ')
   const label=add(out,'small',name+' · '+info)
   if(result.choose){
     const side=result.choose==='side'
     add(out,'p',side?'原文未指定左右。想观察哪一侧？':'请选择导览主题。')
     for(const [id,label] of Object.entries(side?{L:'左腕',R:'右腕'}:themes))
       add(out,'button',label,()=>render(side?{...t,side:id}:chooseTheme(t,id)))
     return
   }
   if(result.textOnly){
     const {reading,note}=result.textOnly
     add(out,'small','search_classics · '+reading.key+' · 缺少已复核坐标，仅提供文字')
     add(out,'blockquote',reading.line)
     add(out,'p',note)
     const a=add(out,'a','核对《灵枢·经脉》整理稿 · 待复核')
     a.href=readingLink(reading);a.target='_blank';a.rel='noreferrer'
     return
   }
   const start=performance.now()
   const run=add(out,'div','')
   run.id='guideRun'
   const headline=add(run,'strong',provider?'等待 '+name+' 选择工具…':'正在匹配资料…')
   const summary=add(run,'small','')
   const log=add(out,'details','')
   const progress=add(log,'summary','制作记录')
   const stop=add(out,'button','停止制作',()=>{current.abort();stop.remove();headline.textContent='已取消制作'})
   let accepted=0,retries=0
   function report({seq,tool,detail,state,ms}){
     if(current.signal.aborted)return
     if((tool==='agent_step'||tool==='write_script')&&state==='ok')accepted++
     if(state==='retry')retries++
     progress.textContent='制作记录 · '+seq+' 步'
     const row=add(log,'details','')
     add(row,'summary',(state==='ok'?'✓ ':'! ')+toolNames[tool]+' · '+ms+' ms')
     add(row,'p',tool+' · '+detail)
     summary.textContent=(state==='ok'?'已完成 · ':'')+toolNames[tool]+' · '+seq+' 步'
   }
   try{
     const decide=provider?async(context,signal,ms)=>{
       const timeout=new AbortController()
       const timer=setTimeout(()=>timeout.abort(),ms)
       const cancel=()=>timeout.abort()
       signal.addEventListener('abort',cancel)
       try{
         const res=await fetch('/agent/step',{method:'POST',signal:timeout.signal,redirect:'error',
           headers:{'Content-Type':'application/json','X-Guanluo':document.body.dataset.models},
           body:JSON.stringify({consent:true,provider,context})})
         if(!res.ok)throw Error(res.status===429?'busy':'service')
         return await res.json()
       }catch(e){if(timeout.signal.aborted)throw Error('timeout');throw e}
       finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
     }:null
     const plan=decide?async(...args)=>{
       const context=args[0]
       headline.textContent=name+' 正在'+(context.repair!=='none'?'修正方案':context.pending.length?'选择资料工具':'编排 '+context.kinds.length+' 镜节奏')+'…'
       return decide(...args)
     }:null
     const write=decide?async(...args)=>{
       headline.textContent=name+' 正在逐镜组稿…'
       return decide(...args)
     }:null
     const draft=await runGuide(t,{signal:current.signal,report,decide:plan,write})
     if(!current.signal.aborted){
       const elapsed=((performance.now()-start)/1000).toFixed(1)
       const fallback=draft.trace.find(e=>e.tool==='fallback')
       const count=draft.rows.length+(t.topic==='digits'?' 段对读':' 个镜头')
       headline.textContent='导览就绪 · '+count+(draft.quiz?' · 1 道互动题':'')
       run.dataset.mode=draft.mode
       summary.textContent=[fallback?.detail,accepted?'模型决策 '+accepted+' 次':'',retries?'重试 '+retries+' 次':'',
         draft.sources.length?'原文 '+draft.sources.length+' 条':'','制作用时 '+elapsed+' 秒'].filter(Boolean).join(' · ')
       if(fallback)label.textContent='本机规则 · '+info
       if(draft.mode==='model')sessions.set(draft,{provider:name,decide})
       present(draft)
     }
   }catch(e){
     if(!current.signal.aborted){log.open=true;headline.textContent='未完成制作';add(out,'p',e.message)}
   }finally{stop.remove()}
 }
 function present(draft){
   const {rows,quiz,notice,task,relations}=draft
   if(notice)add(out,'p',notice)
   if(draft.script)add(out,'p','AI 编排与逐镜组稿 · 仅使用本镜依据和编者语句 · 待复核')
   else if(draft.mode==='model')add(out,'p','AI 编排时长与工具 · 动态组稿未通过，使用编者讲稿')
   add(out,'p','镜头与资料已匹配 · 图示、释义及翻译待专业复核')
   const list=add(out,'div','')
   for(const [i,r] of rows.entries()){
     const card=add(list,'details','')
     card.dataset.guideShot=i
     add(card,'summary',(i+1)+'　'+r.title+' · '+r.seconds+' s')
     card.open=task.topic==='digits'
     const c=r.citationData
     if(c){
       add(card,'blockquote',c.quote)
       const a=add(card,'a','原文 · '+c.ref+' · '+c.edition+' · '+c.revision)
       a.href=c.url;a.target='_blank';a.rel='noreferrer'
       add(card,'p','编者解释 · '+c.plain+' · '+c.relation)
     }
     if(r.step.kind==='fork')for(const e of relations)add(card,'small',e.id+' · '+e.from+' '+e.relation+' '+e.to+' · '+e.review)
     if(r.basis||r.step.kind!=='reading'){
       const script=add(card,'p',r.origin+' · '+r.cues.map(c=>c[1]).join(task.lang==='en'?' ':''))
       if(r.basis){
         script.dataset.basis=r.basis
         add(card,'small','本镜依据 · '+r.basis+' · '+(c?.ref||r.proof[0].label))
       }
       for(const proof of r.proof)add(card,'small',proof.type+' · '+proof.label)
     }
   }
   function start(index=0,paused=false){
     modal.close()
     play(rows.map(r=>r.step),task.lang,index,paused,draft)
   }
   if(task.topic!=='digits')add(out,'button',notice?'确认画面并播放':'播放导览',()=>start()).id='guidePlay'
   if(quiz){
     const box=add(out,'details','')
     box.id='guideQuiz'
     add(box,'summary','互动问题 · '+quiz.prompt)
     const reply=add(box,'p','')
     quiz.choices.forEach((label,i)=>add(box,'button',label,()=>{
       const index=rows.findIndex(r=>r.uid===quiz.target)
       reply.textContent=i===quiz.answer?'回答正确':'再看一下依据'
       add(reply,'button','回看第 '+(index+1)+' 镜',()=>{
         if(task.topic!=='digits')return start(index,true)
         const el=list.children[index];el.open=true;el.scrollIntoView({block:'center'})
       })
     }))
   }
   const box=add(out,'details','')
   box.id='guideExport'
   add(box,'summary','分享与离线读本')
   box.ontoggle=()=>{
     if(!box.open||box.children.length>1)return
     const start=performance.now()
     try{
       const {received,code,url}=prepareDelivery(draft)
       const detail='已回读 · '+received.task.lang+' · '+received.rows.length+' 镜 · '+received.task.seconds+' 秒'+(received.quiz?' · 含互动题':'')
       draft.trace.push({seq:draft.trace.length+1,tool:'export_guide',state:'ok',detail,ms:Math.round(performance.now()-start)})
       add(box,'p','export_guide · '+detail)
       add(box,'small','仅分享目录镜头、讲稿版本、受众与题目。临时机位、用户提问、答题和私人记录不会传递。')
       add(box,'p',url?'扫码在手机打开 · 无需账号或模型密钥':'同版编号 · 在另一台设备的“制作导览”粘贴编号。链接过长时可改用离线读本。')
       const field=add(box,'textarea','')
       field.readOnly=true;field.value=code;field.rows=3
       field.setAttribute('aria-label','分享导览编号')
       const status=add(box,'small','')
       status.role='status'
       function copy(label,value){
         add(box,'button',label,async()=>{
           try{await navigator.clipboard.writeText(value);status.textContent='已复制'}
           catch{field.value=value;field.select();status.textContent='请手动复制选中内容'}
         })
       }
       if(url){
         const qr=add(box,'figure','')
         qr.id='guideQr'
         box.insertBefore(qr,field)
         const canvas=drawQr(document.createElement('canvas'),url,512)
         canvas.setAttribute('aria-label','手机扫码打开互动导览')
         qr.append(canvas)
         const link=add(qr,'a','在浏览器中打开导览 ↗')
         link.href=url;link.rel='noopener noreferrer';link.target='_blank'
         copy('复制公网链接',url)
       }
       copy('复制同版编号',code)
       add(box,'button','保存离线读本',()=>downloadText('GuanLuo-'+task.lang+'.html',guideReader(code),'text/html'))
       if(navigator.share)add(box,'button','打开系统分享',async()=>{
         try{await navigator.share(url?{url}:{text:code})}
         catch(e){status.textContent=e.name==='AbortError'?'分享已取消':'系统分享不可用，请复制编号'}
       })
     }catch(e){add(box,'p','无法完整交付 · '+e.message)}
   }
 }
 function receive(text){
   job?.abort()
   pendingTask=null
   out.replaceChildren()
   try{
     const d=importGuide(text)
     pendingTask=d.task
     add(out,'p','收到导览 · '+d.task.lang+' · '+d.task.seconds+' 秒 · 仅预览，未保存')
     add(out,'small',d.trace[0].detail+'。原设备的操作日志未传入。')
     present(d)
   }catch{add(out,'p','编号无效或目录版本不同。请索取同版编号或离线读本。')}
 }
 function submit(){
   const code=input.value.trim()
   if(code.includes('#guide/'))return receive(code)
   const edit=pendingTask&&tourIntent(code)
   if(edit&&['edit','side'].includes(edit.op)){
     const {lang,seconds,side}=pendingTask
     return render({...pendingTask,lang:edit.lang||lang,seconds:edit.seconds||seconds,explicit:!!edit.seconds||pendingTask.explicit,side:edit.side||side})
   }
   render(parseTask(input.value,{...capture(),lang:activeLanguage()}))
 }
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();submit()}
 function open(q=''){
   delete modal.dataset.reading
   modal.querySelector('h2').textContent='制作导览'
   pause()
   pendingTask=null
   pickProvider()
   input.value=q
   out.replaceChildren()
   add(out,'p','选择示例，输入任务或粘贴 #guide/ 导览编号。仅供文化科普，请勿输入个人信息或病情。')
   modal.showModal()
   modal.scrollTop=0
   if(q)submit()
   else input.focus()
 }
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-make-guide]'))open()})
 const undo=new WeakMap()
 const $=id=>document.getElementById(id)
 function interrupt(raw,valid,signal,submitTurn){
   const intent=tourIntent(raw)
   if(!intent)return false
   const draft=player.tour,snapshot=player.snapshot(),{index,t,sound}=snapshot
   const session=sessions.get(draft)
   const started=performance.now()
   const record=(d,tool,detail,state='ok')=>d.trace.push({seq:d.trace.length+1,tool,state,detail,ms:Math.round(performance.now()-started)})
   const reply=$('turnReply'),choices=$('turnExamples')
   choices.replaceChildren()
   $('turnEvidence').hidden=true
   const say=text=>{reply.textContent=text;reply.scrollTop=0}
   const back=()=>{if(valid())player.pause(false)}
   const action=(label,fn)=>add(choices,'button',label,()=>{if(valid())fn()})
   function start(next,at,progress,keep=true){
     if(keep)undo.set(next,{draft,index,t})
     play(next.rows.map(r=>r.step),next.task.lang,at,true,next,progress,sound)
     return ask()
   }
   function revert(){
     const old=undo.get(draft)
     if(!old)return say('没有上一版可恢复。')
     start(old.draft,old.index,old.t,false)
     say('已恢复上一版与暂停位置。')
   }
   function source(){
     const {lang,seconds,topic}=draft.task
     if(lang!=='en'&&topic!=='frame'&&seconds>30){
       action('改成英文，压缩到30秒',()=>submitTurn('改成英文，压缩到30秒'))
     }
     action('分享',()=>submitTurn('分享'))
     action('继续',back)
     const c=cueSource(draft,index,t)
     if(!c){
       say('当前为编者图示，没有直接引文。'+(draft.rows[index].proof.find(p=>p.type==='现代解剖'||p.type==='模型参照')?.label||''))
       return
     }
     say('「'+c.quote+'」 '+c.ref+' · 整理稿待核。图示为编者参照。')
     const a=add(reply,'a',' 核对原文 ↗')
     a.href=c.url;a.target='_blank';a.rel='noreferrer'
   }
   async function ready(check){
     const until=performance.now()+5000
     while(check()&&performance.now()<until){
       await new Promise(requestAnimationFrame)
       if(scene().captureReady())return
     }
     if(check())throw Error('未确认画面就绪，请等待模型加载。')
   }
   async function handle(){
     if(intent.issue)return say(intent.issue)
     if(intent.op==='source')return source()
     if(intent.op==='undo')return revert()
     if(intent.op==='share')return review(draft)
     if(intent.op==='edit'){
       say('正在核对新稿…')
       let tail
       if(index&&!intent.whole){
         try{tail=await reviseGuide(draft,intent,index)}catch{tail=null}
       }
       const whole=await reviseGuide(draft,intent)
       if(!valid())return
       say('原稿 '+draft.task.lang+' '+draft.task.seconds+' 秒 → '+whole.task.lang+' '+whole.task.seconds+' 秒。'+
         (index&&!tail&&!intent.whole?'剩余镜头无法单独满足要求，可选择整课重排。':'')+'原稿已保留。')
       const apply=async preview=>{
         choices.replaceChildren()
         if(session){
           say('正在用 '+session.provider+' 重排镜头…')
           action('取消改稿',back)
         }
         try{
           const next=await confirmRevision(preview,session?.decide,signal,session?.decide)
           if(!valid())return
           if(next.mode==='model')sessions.set(next,session)
           record(next,'revise_plan',next.task.lang+' · '+next.task.seconds+'s')
           start(next,0,0)
           const origin=next.mode==='model'?session.provider+' 编排'+(next.script?'与组稿':' · 讲稿已回退'):session?'已改用本机规则':'本机规则'
           say('已更新 · '+origin+' · '+next.rows.length+' 镜 · '+next.task.seconds+' 秒')
           const line=add(reply,'div',next.rows[0].cues[0][1])
           line.lang=next.task.lang
         }catch(e){if(valid())say('已保留原稿。'+e.message)}
       }
       const suffix=session?' · '+session.provider:''
       if(tail)action('从本镜起 · '+tail.task.seconds+' 秒'+suffix,()=>apply(tail))
       action('整课 · '+whole.task.seconds+' 秒'+suffix,()=>apply(whole))
       action('保留原稿',back)
       return
     }
     if(draft.task.topic!=='wrist')return say('当前不在腕后导览中，请选择腕后主题。')
     if(intent.op==='focus'){
       say('已暂停，正在聚焦手腕…')
       scene().wrist()
       await ready(valid)
       if(!valid())return
       $('plus').click()
       record(draft,'control_3d','临时查看手腕 · 缩放 '+scene().view().zoom.toFixed(2))
       say('临时查看手腕 · 继续时回到原镜。')
       const flip=draft.task.side==='R'?'换到左手，从背面看':'换到右手，从背面看'
       action(flip,()=>submitTurn(flip))
       action('这段话出自哪里？',()=>submitTurn('这段话出自哪里？'))
       action('继续',back)
       return
     }
     if(intent.op==='side'){
       const next=await reviseGuide(draft,intent)
       if(!valid())return
       if(session)sessions.set(next,session)
       const at=next.rows.findIndex(r=>r.key.slice(0,-2)===draft.rows[index].key.slice(0,-2))
       if(at<0)throw Error('当前镜头没有对应侧别。')
       const unchanged=start(next,at,t)
       const active=()=>unchanged()&&player.tour===next&&player.paused&&!$('turnPanel').hidden&&player.snapshot().index===at
       say('正在核对侧别和机位…')
       if(intent.view)scene().portrait(intent.view)
       try{
         await ready(active)
         if(!active())return
         const {eye,target}=scene().view()
         const dx=eye[0]-target[0],dz=eye[2]-target[2]
         if(side()!==intent.side||intent.view==='rear'&&dz>=0||intent.view==='front'&&dz<=0||
            intent.view==='side'&&Math.abs(dx)<Math.abs(dz))throw Error('机位不符')
         const message=(intent.side==='L'?'左手':'右手')+({rear:' · 背面',front:' · 正面',side:' · 侧面'}[intent.view]||'')
         record(next,'control_3d',message)
         say(message+'。侧别已写入新稿，机位只用于本次查看。可输入“撤销”。')
       }catch{
         if(active()){start(draft,index,t,false);say('未能确认新机位，已恢复原稿。')}
       }
     }
   }
   handle().catch(e=>{if(valid())say(e.message)})
   return true
 }
 function review(draft,trial){
   pendingTask=draft.task
   out.replaceChildren()
   input.value=''
   mode.replaceChildren()
   if(draft.mode==='received')add(mode,'small','同版导览 · 仅展示接收端本机操作。')
   add(out,'p',(trial?'导览结束':'已暂停')+' · '+draft.task.lang+' · 计划 '+draft.task.seconds+' 秒')
   if(trial){
     const timing=(trial.continuous?'连续播放':'跳镜或从中途播放')+' · '+(trial.soundRequested?'曾开启讲解':'字幕模式')+
       ' · 有效播放 '+(trial.activeMs/1000).toFixed(1)+' 秒，已扣除暂停'
     add(out,'small',timing).id='guideTiming'
     const save=add(out,'button','保存本次验收记录',()=>{
       const data={mode:draft.mode,lang:draft.task.lang,topic:draft.task.topic,budget:draft.task.seconds,
         ...trial,shots:draft.rows.map(r=>({key:r.key,seconds:r.seconds,source:r.citation})),
         tools:draft.trace.map(({tool,state,ms})=>({tool,state,ms}))}
       downloadText('guanluo-guide-trial.json',JSON.stringify(data,null,2))
     })
     save.title='仅含目录编号、编排模式和计时，不含提问与作答'
   }
   const log=add(out,'details','')
   add(log,'summary',(draft.mode==='received'?'本机接收记录':'制作记录')+' · '+draft.trace.length+' 步')
   for(const event of draft.trace)add(log,'p',toolNames[event.tool]+' · '+event.tool+' · '+event.detail+' · '+event.ms+' ms')
   present(draft)
   modal.showModal()
   const box=trial&&$('guideQuiz')||$('guideExport')
   box.open=true
   box.scrollIntoView({block:'start'})
 }
 function receiveLink(){
   if(!location.hash.startsWith('#guide/'))return
   if(!modal.hasAttribute('data-reading')&&document.querySelector('dialog[open]'))return
   if(!modal.open)open()
   modal.dataset.reading='true'
   modal.querySelector('h2').textContent='观络 · 互动导览'
   input.value=''
   receive(location.hash)
   modal.scrollTop=0
   modal.querySelector('header button').focus({preventScroll:true})
 }
 window.addEventListener('hashchange',receiveLink)
 if(document.readyState==='complete')queueMicrotask(receiveLink)
 else window.addEventListener('load',receiveLink,{once:true})
 return {complete:review,interrupt,request(q){if(!guideRequest(q))return false;open(q);return true}}
}
