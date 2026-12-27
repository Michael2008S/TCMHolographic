import {hasByokConfig,loadByokConfig,callByokChatCompletions} from './agentByokClient.js'
import {lessons,topics,offline,guideSpec,checkTour} from './timeAtlasGuideCore.js'
import {qi,phases,organs,hours,read,qiNames,dateOf,clock} from './timeAtlasCycles.js'
import {organLink} from './timeAtlasOrgans.js'
import {feelings,sources} from './timeAtlasVault.js'
import {readingMap} from './timeAtlasReadings.js'

export function describe(s,o,{id,lens},level){
 const relation=organLink(o),classic=readingMap(s)
 const season='春夏秋冬'[s.season]
 const detail=[
  [s.term.name+'在'+season+'季，四季配属取'+organs[s.seasonOrgan]+'。','四季取'+organs[s.seasonOrgan]+'，岁运取'+organs[s.annual]+'。两种取法'+(s.annual===s.seasonOrgan?'在这里一致。':'在这里各有侧重。'),'长夏另有配法。这里按四立划季，脾土可改从五运读。'],
  [s.hour.label+'按配时读'+s.hour.name+'，金线给出体表参照。','从'+s.hour.name+'切到下一时辰的'+hours[(s.h+1)%12].name+'，观察手足与阴阳名称的变化。','这个时辰的钟表范围为 '+s.hour.span+'，不表示器官只在这一段活动。'],
  [organs[o]+'在窍为'+relation.sense[0]+'，在体为'+relation.tissue[0]+'。'+relation.pair+'与它相表里。',relation.channels.map(i=>hours[i].name).join('与')+'相表里。在人体上比较两条路线。','这里选用当前脏象。点「在体」或「在窍」可回到区域示意。'],
  ['从晨起到正午读阳长，午后向子夜读阴长。现在的时刻为 '+clock(s.ms)+'。','把晨暮的转折借到四时，比较一日与一年消长。当前节气为'+s.term.name+'。','圆转取肝升肺降作图。画面左右表示方位，无法据此测量体内流量。'],
  [qiNames[s.k]+'之气，主气为'+qi[s.mainQi]+'，客气为'+qi[s.guestQi]+'。','主气依季序，客气随岁支轮换。这一步两者'+(s.mainQi===s.guestQi?'同名。':'不同名。')+'试试隔年同节。','客气的第三步为司天，末步为在泉。同名经只作查阅索引。'],
  [s.era+'年为'+s.yearName+'，'+qi[s.chief]+'司天，'+qi[s.below]+'在泉。','当前主运是'+phases[s.j]+'运，客运是'+phases[s.visitors[s.j]]+'运。它们按五步走，主客气分六步。','按大寒换运气年。天干取岁运，地支定司天，再从对位找在泉。'],
  ['《气交变大论》读“'+classic[0].image+'”这一主题，图上取'+classic[0].place+'为位置参照。','《六元正纪大论》本步选读“'+classic[1].image+'”。'+(classic[1].place?'可定位到'+classic[1].place+'。':'未选到明确局部，保留文字。'),'用篇名旁的检索词核对上下文。古籍所记情形不构成个人预测。'],
  ['对照'+s.term.name+'与当地环境，先看数据时刻和来源。','比较站点实况、格点估算和手填记录，留意日期与空间尺度有何不同。','地点不改换 UTC+8 时序。人体情境需手选，查询天气不会自动启动。']
 ][id]
 return detail[lens]+(level?detail[2]:'')
}
export function matchingPair(s,summary){
 const [recent,...rest]=summary.selected.filter(r=>read(r.ms).h===s.h)
 if(!recent)return null
 const previous=rest.find(r=>dateOf(r.ms)!==dateOf(recent.ms))
 return previous?[previous,recent]:null
}
export function personalText(s,summary){
 const {selected,byDate}=summary
 if(!selected.length)return '截至所选日期的 30 天内尚无观察。'
 const contexts=selected.map(r=>read(r.ms))
 const same=contexts.filter(t=>t.i===s.i).length,h=contexts.filter(t=>t.h===s.h).length
 const sleep=summary.sleep?'已填睡眠均值 '+summary.sleep+' 小时。':''
 return '截至 '+dateOf(s.ms)+' 的 30 天里，'+byDate.size+' 天有记录，共 '+selected.length+' 笔。其中 '+same+' 笔在'+s.term.name+'，'+h+' 笔在'+s.hour.label+'。'+sleep+'两组可重叠，频次也受记录习惯影响。'
}
export async function requestTour({topic,level,provider},signal){
 if(provider==='byok'){
   const config=loadByokConfig()
   if(!config)throw Error('unavailable')
   // DeepSeek can exhaust the short tour budget before emitting the JSON.
   const disableThinking=/^deepseek-(?:flash|v4-flash|v4-pro)$/i.test(config.model)
   const {content}=await callByokChatCompletions({config,messages:guideSpec({topic,level}).messages,maxTokens:300,disableThinking,signal})
   return checkTour(topic,JSON.parse(content))
 }
 const r=await fetch('/time/guide',{method:'POST',headers:{'Content-Type':'application/json','X-Guanluo':document.body.dataset.models},body:JSON.stringify({topic,level,provider,consent:true}),signal})
 if(!r.ok)throw Error('provider')
 return checkTour(topic,await r.json())
}
export function setupGuide($,journal,render,openView,compare){
 let pair=null,topic=0,level=0,steps=offline(0,0),providerName='',job,step=0,following=false,available=''
 const txt=(id,t)=>$(id).textContent=t
 const select=$('provider'),personal=$('useObservations')
 $('goals').innerHTML=topics.map(([t],i)=>'<option value="'+i+'">'+t+'</option>').join('')
 function cancel(){
   job?.abort();job=null
   $('cancelGuide').hidden=true;$('askGuide').disabled=!select.value
 }
 function local(){
   cancel()
   topic=+$('goals').value
   steps=offline(topic,level);step=0;following=false;providerName=''
   txt('aiMsg','')
   render()
 }
 $('goals').onchange=select.onchange=local
 personal.onchange=render
 function providers(){
   const entries=document.body.dataset.models?(document.body.dataset.planners||'').split(',').filter(p=>['ollama','deepseek'].includes(p)):hasByokConfig()?['byok']:[]
   const token=entries.join('/')
   if(available!==token){
     available=token
     select.replaceChildren()
     for(const name of entries)select.add(new Option(({byok:'自定义 API',deepseek:'DeepSeek',ollama:'本机 Ollama'})[name],name))
   }
   $('askGuide').disabled=!select.value||!!job
   $('useAI').hidden=!entries.length
   $('noAI').hidden=!!entries.length
   $('configure').hidden=!!document.body.dataset.models||!document.getElementById('agentByokBtn')
 }
 async function ask(){
   if(!select.value||job)return
   if(providerName){steps=offline(topic,level);providerName='';step=0}
   const task=job=new AbortController()
   const expires=setTimeout(()=>task.abort(),32000)
   txt('aiMsg','正在编排三个讲解步骤…')
   $('cancelGuide').hidden=false
   const name=select.selectedOptions[0].text
   render()
   try{
     const result=await requestTour({topic,level,provider:select.value},task.signal)
     if(job!==task||task.signal.aborted)return
     steps=result;step=0;providerName=name
     txt('aiMsg','模型选择章节与讲解角度，内容依据由本机匹配。')
   }catch{
     if(job===task)txt('aiMsg','模型未返回有效路线，保留本机导览。')
   }finally{
     clearTimeout(expires)
     if(job===task){cancel();render()}
   }
 }
 function update(s,o,mode,reference){
   const active=mode===5
   $('guided').hidden=!active
   if(!active&&job){cancel();txt('aiMsg','已取消编排。')}
   if(!journal.unlocked())personal.checked=false
   $('trail').hidden=!following||active
   if(following&&!active){
     txt('trailName',(step+1)+'/3 · '+lessons[steps[step].id])
     txt('continueGuide',step===2?'结束导览':'下一步')
     txt('trailLine',describe(s,o,steps[step],0))
   }
   if(!active){pair=null;txt('personalText','');txt('personalPair','');return}
   providers()
   personal.disabled=!journal.unlocked()
   const stats=personal.checked?journal.summary(reference.ms):null
   txt('privateHint',personal.disabled?'先解锁身体档案可加入记录对照':'本机对照近 30 天的观察')
   txt('personalText',stats?personalText(reference,stats):'')
   pair=stats?matchingPair(reference,stats):null
   $('compareEntries').hidden=!pair
   txt('personalPair',pair?pair.map(r=>dateOf(r.ms).slice(5)+' '+clock(r.ms)+' · '+sources[r.source]+(r.feel?' · '+feelings[r.feel]:'')+(r.sleep==null?'':' · 睡眠 '+r.sleep+' 小时')).join('\n'):stats?'保留至少两天同一时辰的记录即可对照。':'')
   for(const b of $('guided').querySelectorAll('[data-depth]'))b.setAttribute('aria-pressed',String(+b.dataset.depth===level))
   txt('tourOrigin',providerName?providerName+' · AI 编排':'本机规则导览')
   $('steps').innerHTML=steps.map((item,i)=>'<button data-lesson="'+i+'" aria-pressed="'+(i===step)+'">'+(i+1)+' · '+lessons[item.id]+'</button>').join('')
   txt('tourText',describe(s,o,steps[step],level))
   txt('takeStep','进入「'+lessons[steps[step].id]+'」')
   txt('legend','导览参照 · '+organs[o]+'与'+s.hour.name+'　可切换时间')
   txt('summary','模型只编排课程。图谱用所选时刻、脏象和本机统计解释，不提供诊断或治疗建议。')
 }
 function act(b){
   const d=b.dataset
   if(d.depth!=null){level=+d.depth;local();return}
   if(d.lesson!=null)step=+d.lesson
   if(b.id==='compareEntries'&&pair&&personal.checked&&journal.unlocked()){compare(pair.map(r=>r.ms));return}
   if(b.id==='askGuide'){ask();return}
   if(b.id==='cancelGuide'){cancel();txt('aiMsg','已取消。')}
   if(b.id==='localGuide'){local();return}
   if(b.id==='returnGuide'||b.id==='continueGuide'&&step===2){following=false;openView(null);return}
   if(b.id==='continueGuide')step++
   if(b.id==='takeStep'||b.id==='continueGuide'){
     following=true;openView(steps[step]);return
   }
   if(b.id==='configure'){
     $('screen').close()
     if(!document.body.classList.contains('agentFirst'))document.getElementById('agentModeToggle')?.click()
     document.getElementById('agentByokBtn')?.click()
     return
   }
   render()
 }
 function end(){
   cancel();following=false;personal.checked=false;pair=null;txt('personalPair','')
   txt('personalText','');txt('aiMsg','');txt('trailLine','')
   steps=offline(topic,level);providerName='';step=0
 }
 return {act,update,end,sharingLocal:()=>personal.checked&&journal.unlocked(),leave(){following=false}}
}
