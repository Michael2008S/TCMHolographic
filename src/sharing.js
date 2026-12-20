import {setupMedia} from './sceneMedia.js'
import {describeShare,parseScene,shareBase,publicAtlas,readSharedText} from './shareLink.js'
import {drawQr} from './localQr.js'

const $=id=>document.getElementById(id)

export function setupSharing({capture,pause,apply,toast,lens,series}){
 const modal=$('sceneShare'),status=$('shareStatus'),url=$('sceneURL'),input=$('sceneText'),qr=$('shareQR')
 const local=shareBase(location.href)
 const choice=$('localHostChoice'),useHost=choice.querySelector('input')
 const current=location.protocol==='https:'&&location.origin+location.pathname===publicAtlas
 let item
 const media=setupMedia({lens,series,getItem:()=>item,getLink:()=>url.value})
 const message=text=>{status.textContent=text}
 function render(){
   media.reset()
   const site=useHost.checked?local:publicAtlas
   url.value=site+item.hash
   qr.hidden=false
   try{drawQr(qr,url.value)}
   catch{qr.hidden=true;message('此浏览器无法创建二维码，可复制链接。')}
   $('shareScope').textContent=current?'扫码打开此部位，机位按屏幕调整。':useHost.checked?
     '链接包含本站地址与路径。分享前请确认对方可以访问。':'链接指向体验站，需该站已部署支持此链接的版本。离线可在同版图谱粘贴。'
 }
 useHost.onchange=render
 function open(scene){
   pause()
   message('')
   item=describeShare(scene||capture())
   media.chooseSeries(!scene&&item&&!item.linkOnly)
   const nested=!!document.querySelector('dialog[open]')
   $('importScene').hidden=nested
   $('sceneMedia').hidden=!!item?.linkOnly
   $('outgoingScene').hidden=!item
   $('importScene').open=!item
   $('shareLabel').textContent=item?.label||'请先选择人体、穴位、经脉、原典、时辰或三维漫游。'
   if(item){
     choice.hidden=local===publicAtlas
     useHost.checked=false
     $('shareHelp').textContent=item.linkOnly?'仅分享目录条目和公开选择，可先核对链接标题。':item.simplified?'此链接保留当前公开部位或单个镜头，省略个人编排、自定义图层与拆解状态。':'接收者可以自由转动。漫游默认暂停和静音，镜头按对方的屏幕取景。'
     $('sendScene').hidden=typeof navigator.share!=='function'
     render()
   }
   modal.showModal()
   modal.scrollTop=0
 }
 $('shareScene').onclick=()=>open()
 $('closeShare').onclick=()=>modal.close()
 modal.addEventListener('close',()=>{media.reset();input.value='';url.value='';item=null})
 $('copyScene').onclick=async()=>{
   try{
     await navigator.clipboard.writeText(url.value)
     message('已复制场景链接。')
   }catch{
     url.focus();url.select()
     message('无法自动复制，链接已选中，请手动复制。')
   }
 }
 $('sendScene').onclick=async()=>{
   try{await navigator.share({url:url.value,title:'观络 · '+item.label})}
   catch(error){if(error.name!=='AbortError')message('无法打开系统分享，请使用复制链接。')}
 }
 $('openScene').onsubmit=e=>{
   e.preventDefault()
   const target=readSharedText(input.value)
   if($('importScene').hidden)return
   if(!target)return message('场景编号无效或版本不兼容。请检查复制的内容。')
   modal.close()
   apply(target)
 }
 function receive(){
   if(document.body.dataset.reviewKit||!location.hash.startsWith('#scene/'))return
   const scene=parseScene(location.hash)
   if(!scene)return toast('场景链接无效或版本不兼容。')
   if(document.querySelector('dialog[open]'))return toast('请先关闭当前窗口，再从分享面板粘贴链接。')
   apply(scene)
 }
 return {open,listen(){receive();window.addEventListener('hashchange',receive)}}
}
