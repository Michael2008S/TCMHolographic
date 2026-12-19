// Only numeric camera values and existing layer controls can be restored.
export function validView(v,limit=13){
 const vector=p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=20)
 if(!v||!vector(v.eye)||!vector(v.target)||!Number.isFinite(v.zoom)||v.zoom<.28||v.zoom>limit)return false
 const d=v.eye.map((n,i)=>n-v.target[i])
 return Math.abs(Math.hypot(...d)-3)<.01
}
export function snapshotLayers(layers){
 const {particles,labels,organs,bones,stomach,skin,opacity,xray,overlay}=layers
 return {particles,labels,organs,bones,stomach,skin,opacity,xray:xray?{...xray}:null,overlay:overlay||null}
}
