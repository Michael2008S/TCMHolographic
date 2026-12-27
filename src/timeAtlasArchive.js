import {read,day,at,dateOf,clock,clamp} from './timeAtlasCycles.js'
import {vaultName,areas,feelings,sources,unlock,record,replaceStored,review} from './timeAtlasVault.js'
export const pins=[null,[0,.68,.11],[-.135,.47,-.04],[0,.37,.1],[0,.19,.1],[0,.147,-.08],[.297,.265,.042],[.11,-.48,.04]]
const stamp=ms=>dateOf(ms)+' '+clock(ms)
const options=items=>items.map((s,i)=>'<option value="'+i+'">'+s+'</option>').join('')
const batch=6
const number=el=>Number(el.value)
export function setupArchive($,jump,render,stop){
 let value,seal,raw,editId=null,tab='new',page=0,days=30,selected,current,busy=false,epoch=0,timer,armed,active=false
 const txt=(id,text)=>$(id).textContent=text
 const say=t=>txt('vaultMsg',t)
 const store=()=>localStorage.getItem(vaultName)
 const saved=()=>{try{return store()!==null}catch{return false}}
 function touch(){
   clearTimeout(timer)
   if(value)timer=setTimeout(()=>lock('闲置十分钟，已锁定。'),600000)
 }
 function entry(){
   const exists=saved()
   $('againLabel').hidden=$('restoreBox').hidden=exists
   $('enterVault').disabled=busy
   txt('enterVault',exists?'解锁档案':'创建本机档案')
   txt('vaultHint',exists?'输入口令查看本机的加密档案。':'设置口令后，才能在本机保存第一笔观察。')
 }
 $('source').innerHTML=options(sources)
 $('area').innerHTML=options(areas)
 $('feel').innerHTML=options(feelings)
 function clearInputs(){
   $('area').value=$('source').value=$('feel').value='0'
   $('sleep').value=$('note').value=''
   editId=null
 }
 function clearPass(){
   for(const k of ['pass','again','backup'])$(k).value=''
 }
 function lock(reason='',refresh=true){
   epoch++;clearTimeout(timer);busy=false
   raw=value=seal=selected=armed=null
   tab='new';page=0;days=30
   clearInputs();clearPass()
   $('nickname').value='';$('restoreBox').open=false
   for(const k of ['stats','entries','dots','profileHead','entryTime','spanText'])txt(k,'')
   $('vaultBody').hidden=$('vaultLock').hidden=true
   $('vaultEntry').hidden=false
   say(reason)
   if(refresh)render()
 }
 async function write(was,next,token){
   const work=()=>{
     if(epoch!==token)throw Error('locked')
     replaceStored(localStorage,was,next)
   }
   if(navigator.locks)await navigator.locks.request(vaultName,work)
   else work()
 }
 async function enter(restore,token){
   const prev=store()
   const pass=$('pass').value
   const file=$('backup').files[0]
   if(pass.trim().length<8)return say('请使用至少 8 个非首尾空白字符。')
   if(restore&&(!file||file.size>4400000||prev!==null))return say('请选择有效备份。已有档案时不能覆盖。')
   if(!restore&&prev===null&&pass!==$('again').value)return say('两次输入不一致。')
   clearPass()
   const opened=await unlock(pass,restore?await file.text():prev)
   if(token!==epoch)return
   const snapshot=prev===null?await opened.seal(opened.data):{raw:prev,value:opened.data}
   if(prev===null)await write(null,snapshot.raw,token)
   if(token!==epoch)return
   if(store()!==snapshot.raw)throw Error('changed')
   raw=snapshot.raw;value=snapshot.value;seal=opened.seal
   $('nickname').value=value.name
   say(restore?'已从备份恢复。':prev===null?'已创建本机档案。':'已解锁。')
 }
 async function save(data,token){
   const next=await seal(data)
   await write(raw,next.raw,token)
   if(token!==epoch)return false
   raw=next.raw;value=next.value
   return true
 }
 function list(){
   const {selected:rows,byDate,terms,sleep}=review(value.rows,current.ms,days)
   const end=at(dateOf(current.ms),'00:00')
   txt('spanText',dateOf(end-(days-1)*day)+' 至 '+dateOf(end)+' · 亮点为记录日')
   const dots=$('dots')
   dots.style.setProperty('--columns',days===365?21:days===90?15:days===30?10:7)
   dots.replaceChildren()
   for(let i=days-1;i>=0;i--){
     const key=dateOf(end-i*day),node=document.createElement('i')
     if(byDate.has(key))node.dataset.has=''
     node.title=key+' · '+(byDate.get(key)?.length||0)+' 笔'
     dots.append(node)
   }
   txt('stats',byDate.size+' 天有记录，共 '+rows.length+' 笔，涉及 '+terms.size+' 个节气。'+(sleep===null?'':'已填睡眠均值 '+sleep+' 小时。'))
   page=Math.max(0,Math.min(page,Math.ceil(rows.length/batch)-1))
   $('latest').disabled=!value.rows.length
   $('prev').disabled=page===0;$('next').disabled=(page+1)*batch>=rows.length
   const box=$('entries');box.replaceChildren()
   for(const row of rows.slice(page*batch,(page+1)*batch)){
     const article=document.createElement('article')
     if(row.id===selected)article.className='selected'
     const info=read(row.ms)
     const meta=document.createElement('small')
     meta.textContent=stamp(row.ms)+' · '+info.term.name+' · '+info.hour.label
     article.append(meta,document.createTextNode([sources[row.source],areas[row.area],row.feel?feelings[row.feel]:'',row.sleep!==null?'睡眠 '+row.sleep+' 小时':''].filter(Boolean).join(' · ')+(row.note?'\n'+row.note:'')),document.createElement('br'))
     for(const [action,name] of [['show','回到这天'],['edit','修改'],['del','删除']]){
       const b=document.createElement('button')
       b.textContent=action==='del'&&armed===row.id?'确认删除':name
       b.dataset.row=row.id;b.dataset.op=action;article.append(b)
     }
     box.append(article)
   }
 }
 function update(s,on){
   active=on;$('archive').hidden=!on
   if(!on)return
   current=s
   $('vaultBody').hidden=$('vaultLock').hidden=!value
   $('vaultEntry').hidden=!!value
   let pin
   if(value){
     txt('profileHead',(value.name||'本机档案')+' · '+value.rows.length+' 笔')
     txt('entryTime',stamp(s.ms)+' · '+s.term.name+' · '+s.hour.label)
     for(const b of $('archive').querySelectorAll('[data-journal]'))b.setAttribute('aria-pressed',String(b.dataset.journal===tab))
     for(const b of $('archive').querySelectorAll('[data-days]'))b.setAttribute('aria-pressed',String(+b.dataset.days===days))
     for(const [name,id] of [['new','entryEditor'],['history','history'],['account','account']])$(id).hidden=tab!==name
     txt('saveRow',editId?'保存修改':'保存本次观察')
     $('saveRow').disabled=busy
     $('cancelEdit').hidden=!editId
     txt('erase',armed==='all'?'再次点击，永久删除全部档案':'删除本机档案')
     if(tab==='history'){
       list()
       const row=value.rows.find(r=>r.id===selected&&r.ms===s.ms)
       if(row)pin={point:pins[row.area],label:areas[row.area],source:sources[row.source]}
     }
   }else entry()
   txt('legend',pin?'手选记录 · '+pin.label+'　只标记所记区域':'身体档案 · 本机记录，不推断身体状态')
   txt('summary',value?'记录依据由你选择，未接入设备或医院系统。点「回到这天」可重看当时的节气与运气。':'不读取其他档案，不自动同步。关闭页面或天人时序会锁定。')
   return pin
 }
 async function act(b){
   const d=b.dataset,id=b.id,token=epoch
   if(id==='vaultLock'){lock();return}
   if(busy)return
   busy=true;say('')
   const lastArm=armed;armed=null
   try{
     if(id==='enterVault'||id==='restore'){
       if(!globalThis.crypto?.subtle)return say('当前环境不支持本机加密，请使用安全环境。')
       say('正在打开…');await enter(id==='restore',token);return
     }
     if(!value)return
     if(d.journal){
       tab=d.journal
       if(tab==='history')page=0
     }
     if(d.days){days=+d.days;page=0}
     if(id==='prev')page--
     if(id==='next')page++
     if(id==='recordNow')jump(clamp(Math.floor(Date.now()/60000)*60000),'当前时刻快照')
     if(id==='cancelEdit')clearInputs()
     if(id==='saveRow'){
       const ms=current.ms
       if(ms>Date.now())return say('所选时间在未来，请改为此刻或过去。')
       const sleep=$('sleep')
       if(!sleep.validity.valid)return say('睡眠时长请填 0–24 小时，最多一位小数。')
       const note=$('note').value.trim()
       if(!note&&!number($('feel'))&&!number($('area'))&&!sleep.value)return say('请至少填写一项观察。')
       const row=record({id:editId||crypto.randomUUID(),ms,area:number($('area')),source:number($('source')),feel:number($('feel')),sleep:sleep.value?sleep.valueAsNumber:null,note})
       if(await save({...value,rows:[row,...value.rows.filter(r=>r.id!==row.id)]},token)){
         selected=row.id;tab='history';page=0;clearInputs();say('已加密保存。')
       }
     }
     if(d.row||id==='latest'){
       const r=d.row?value.rows.find(x=>x.id===d.row):value.rows[0]
       if(!r)return
       if(d.op==='del'){
         if(lastArm!==r.id){armed=r.id;return say('再次点击这笔记录的删除按钮以确认。')}
         if(await save({...value,rows:value.rows.filter(x=>x.id!==r.id)},token)){
           if(editId===r.id)clearInputs()
           if(selected===r.id)selected=null
           say('已删除这一笔。')
         }
       }else{
         if(d.op==='edit'){
           editId=r.id;tab='new'
           for(const k of ['area','source','feel','sleep','note'])$(k).value=r[k]??''
         }
         selected=r.id;page=0;jump(r.ms,'档案时间')
       }
     }
     if(id==='rename'&&await save({...value,name:$('nickname').value.trim()},token))say('已保存称呼。')
     if(id==='exportVault'){
       const a=document.createElement('a')
       a.href=URL.createObjectURL(new Blob([raw],{type:'application/json'}))
       a.download='观络-加密观察档案.json';a.click()
       setTimeout(()=>URL.revokeObjectURL(a.href),10000)
     }
     if(id==='erase'){
       if(lastArm!=='all'){armed='all';return say('删除后无法恢复。请先确认已有备份。')}
       await write(raw,null,token);lock('本机档案已删除。')
     }
   }catch(e){
     if(epoch!==token)return
     if(e.message==='changed')lock('另一页面更改了档案，请重新打开。')
     else if(e.name==='SecurityError'||e.name==='QuotaExceededError')say('浏览器存储不可用或已满，本次未保存。')
     else say(value?'未能保存，请检查输入和剩余空间。':'打开失败。请检查口令和备份，原档案未变。')
   }finally{
     if(epoch===token){busy=false;touch();render()}
   }
 }
 $('archive').addEventListener('focusin',stop)
 $('archive').addEventListener('input',touch)
 window.addEventListener('storage',e=>{if((e.key===vaultName||!e.key)&&(active||value))lock('档案已在其他页面更改，请重新打开。')})
 window.addEventListener('pagehide',()=>lock('',false))
 return {act,update,unlocked:()=>!!value,close:()=>lock('',false),summary:ms=>value?review(value.rows.map(({ms,feel,sleep,source})=>({ms,feel,sleep,source})),ms,30):null}
}
