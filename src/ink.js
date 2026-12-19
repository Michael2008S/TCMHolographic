import {paintLandscape,paperTexture} from './inkLandscape.js'
export const artKey='guanluo.art.v1'

export function bindInk(onChange){
 const root=document.documentElement
 const button=document.getElementById('inkToggle')
 const bg=document.getElementById('inkPanorama')
 const canvas=document.getElementById('inkMountains')
 const bar=document.querySelector('meta[name=theme-color]')
 const previous=bar.content
 let enabled=false,paper
 const resize=new ResizeObserver(()=>{
   if(enabled&&bg.clientHeight)paintLandscape(canvas,bg.clientWidth/bg.clientHeight)
 })
 function apply(ink){
   enabled=ink
   button.setAttribute('aria-pressed',String(ink))
   button.title=ink?'返回全息模式':'切换到东方水墨'
   bar.content=ink?'#f8f4e9':previous
   bg.hidden=!ink
   if(ink){
     root.dataset.art='ink'
     paper??=paperTexture()
     root.style.setProperty('--paper-texture',paper)
     resize.observe(bg)
   }else{
     resize.disconnect()
     canvas.width=canvas.height=0
     delete root.dataset.art
     root.style.removeProperty('--paper-texture')
   }
   onChange(ink)
 }
 let saved=false
 try{saved=localStorage.getItem(artKey)==='ink'}catch{}
 if(saved)apply(true)
 button.onclick=()=>{
   apply(!enabled)
   try{
     if(enabled)localStorage.setItem(artKey,'ink')
     else localStorage.removeItem(artKey)
   }catch{} // Private browsing can still switch for this tab.
 }
 return {get enabled(){return enabled}}
}
