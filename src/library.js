import {pins,cleanPins,pinKey} from './trail.js'
import {stories} from './explore.js'
import {read as cleanProgress} from './learning.js'
import pkg from '../package.json' with {type:'json'}
const {version}=pkg
const $=id=>document.getElementById(id)
const prefix='guanluo.library.v1.',last=prefix+'last',undo=prefix+'undo'
const ids=stories.map(s=>s[0])
const key=id=>prefix+'star.'+id
const valid=id=>typeof id==='string'&&ids.includes(id)

export function parseBackup(value){
 const {format,edition,stars,current,progress}=value
 if(format!=='guanluo/1'||typeof edition!=='string'||!Array.isArray(stars)||!stars.every(valid)||
   (current!==null&&!valid(current))||!['courses','scores','prefs'].every(k=>progress?.[k]&&typeof progress[k]==='object'&&!Array.isArray(progress[k])))throw Error('无法识别备份')
 if(progress.version!==1)throw Error('版本不兼容')
 const clean=cleanProgress(progress)
 for(const k of ['courses','scores','prefs']){
   if(Object.keys(clean[k]).length!==Object.keys(progress[k]).length)throw Error('版本不兼容')
 }
 return {format,edition,stars:[...new Set(stars)],current,progress:clean,map:cleanPins(value.map??[])}
}
export function library(landing,tutor,dialog,toast,journal){
 const study=tutor.study
 let current=null
 function read(k){try{return localStorage.getItem(k)}catch{return null}}
 function save(k,v){
   try{if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);return true}
   catch{toast('本机存储不可用，请检查浏览器设置或可用空间。');return false}
 }
 function snapshot(){
   const id=read(last)
   return {format:'guanluo/1',edition:version,map:pins(),stars:ids.filter(i=>read(key(i))),current:valid(id)?id:null,progress:study.snapshot()}
 }
 function visitLink(id,label){
   return `<button data-story="${id}">${label||stories.find(s=>s[0]===id)[1]} <span>↗</span></button>`
 }
 function star(){
   if(!$('star'))return
   const active=Boolean(read(key(current)))
   $('star').textContent=active?'★ 已收藏':'☆ 收藏'
   $('star').setAttribute('aria-pressed',String(active))
 }
 $('insight').addEventListener('visit',e=>{
   current=e.detail
   save(last,current)
   const next=ids[(ids.indexOf(current)+1)%ids.length]
   $('insight').insertAdjacentHTML('beforeend',`<div class="links"><button id="star"></button><button data-story="${current}">再看一次</button><button data-story="${next}">下一问 →</button></div>`)
   star()
   $('star').onclick=()=>{save(key(current),read(key(current))?null:'1');star()}
 })
 window.addEventListener('storage',e=>{
   if(!e.key||e.key.startsWith(prefix)){star();if($('savedList')&&$('dialog').open)list()}
 })
 function list(){
   const {stars,current}=snapshot()
   $('savedList').innerHTML=(current?visitLink(current,'接着看 · '+stories.find(s=>s[0]===current)[1]):'')+
    '<h3>收藏的问题 · '+stars.length+'</h3>'+(stars.map(id=>visitLink(id)).join('')||'<p>打开首页「好奇一问」，点 ☆ 收藏喜欢的问题。</p>')
 }
 const favorites=()=>ids.filter(i=>read(key(i)))
 $('saved').onclick=()=>{
   dialog('我的收藏',`<section class="visitLog"></section><div id="savedList"></div><h3>本机备份</h3>
   <p>包含收藏、探索地图、上次看的问题、学习进度、测验统计和偏好。对话、录音和复核笔记均不导出。</p>
   <div class="links"><button id="backup">导出备份</button><button id="restore">导入备份</button><button id="revert" hidden>恢复导入前记录</button><button id="eraseStars">清空收藏</button></div>
   <input type="file" hidden id="backupFile" accept=".json"><p id="summary" role="status"></p><button hidden id="acceptBackup">确认覆盖</button>`)
   journal.mount($('detail').querySelector('.visitLog'))
   list()
   $('revert').hidden=!read(undo)
   $('backup').onclick=()=>{
     const a=document.createElement('a')
     a.href=URL.createObjectURL(new Blob([JSON.stringify(snapshot())],{type:'application/json'}))
     a.download='观络-本机备份.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
   }
   $('restore').onclick=()=>$('backupFile').click()
   $('eraseStars').onclick=()=>{
     if(!confirm('清空收藏和上次浏览位置？学习记录和已有备份将保留。'))return
     for(const i of ids)save(key(i),null)
     save(last,null);star();list()
   }
   function preview(text){
     $('acceptBackup').hidden=true
     try{
       const data=parseBackup(JSON.parse(text))
       $('summary').textContent=`将用 ${data.stars.length} 个收藏、${data.map.length} 个地图主题、${Object.keys(data.progress.courses).length} 门课程、${Object.keys(data.progress.scores).length} 条答题记录及偏好覆盖本机记录。保留一份覆盖前副本。`
       $('acceptBackup').hidden=false
       $('acceptBackup').onclick=()=>{
         if(!save(undo,JSON.stringify(snapshot())))return
         tutor.close()
         for(const id of ids)if(!save(key(id),data.stars.includes(id)?'1':null))return
         if(!save(last,data.current))return
         if(!save(pinKey,JSON.stringify(data.map)))return
         study.restore(data.progress)
         star();list();$('revert').hidden=false;$('acceptBackup').hidden=true
         $('summary').textContent='已恢复。重新打开应用后所有偏好生效。'
       }
     }catch{$('summary').textContent='文件损坏、过大或版本不兼容。未覆盖任何记录。'}
   }
   $('revert').onclick=()=>preview(read(undo))
   $('backupFile').onchange=async e=>{
     const f=e.target.files[0]
     e.target.value=''
     if(f)preview(f.size<=512000?await f.text().catch(()=>''):'')
   }
 }
 return favorites
}
