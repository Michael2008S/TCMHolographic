// The original atlas has several hundred literal shades across independent
// panels. Group their *roles* at build time. Each token falls back to its
// exact original spelling in hologram mode. Do not touch selectors, masks,
// shadow shapes, imported artwork, or the theme-specific style sheet.
const colors={
  paper:'#f8f4e9',panel:'#f2eddf',tile:'#e9e6d8',tint:'#dde3d6',
  rim:'#c7bfac',rule:'#a29e8c',quiet:'#565d57',text:'#303a36',black:'#192b29',
  pine:'#175951',jade:'#236459',blue:'#31566e',seal:'#a63523',ochre:'#87531f',
  peach:'#f1e1c8',rose:'#efdcd1',reed:'#cedcd0'
}
function pigment([r,g,b],role){
 const y=.23*r+.66*g+.11*b
 const border=/border|outline|^--line/.test(role)
 const text=/^(?:color|fill|stroke|text-decoration-color|--ink|--muted|--amber|--jade)$/.test(role)
 if(border&&y<130)return y<74?'rim':'rule'
 if(y<72){
   if(text)return 'paper'
   if(r>b+11)return 'peach'
   return y<24?'paper':y<41?'panel':y<56?'tile':'tint'
 }
 if(!text&&y<136){
   if(r>b+24)return r>g+60?'rose':'peach'
   if(g>r+18)return 'reed'
   return 'rim'
 }
 if(r>b+30)return r>g+55?'seal':'ochre'
 if(b>r+57&&b>g+25)return 'blue'
 if(g>r+47&&g>=b-10)return g>b+12?'pine':'jade'
 return y<174?'quiet':y<211?'text':'black'
}
export function adaptiveColors(css){
 const used=new Map()
 function token(literal,role){
   const input=literal==='white'?'fff':literal.slice(1)
   const hex=input.length<5?input.replace(/./g,m=>m+m):input
   const rgb=hex.slice(0,6).match(/../g).map(n=>parseInt(n,16))
   const alpha=hex.slice(6)
   const name=pigment(rgb,role)
   const key='--wash-'+name+(alpha?'-'+alpha:'')
   used.set(key,colors[name]+alpha)
   return `var(${key},${literal})`
 }
 const sheet=css.replace(/([\w-]+)(\s*:\s*)([^{};]+)(?=[;}])/g,(declaration,role,separator,value)=>{
   if(!/^(?:color|background(?:-color|-image)?|border[\w-]*|fill|stroke|outline|accent-color|caret-color|text-decoration-color|--(?:ink|bg|card|line|glass|muted|jade|amber))$/.test(role))return declaration
   if(value.includes('url('))return declaration
   return role+separator+value.replace(/#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{4}|[\da-f]{3})\b|\bwhite\b/gi,m=>token(m,role))
 })
 return `${sheet}\n:root[data-art="ink"]{${[...used].map(([key,value])=>key+':'+value).join(';')}}\n`
}
