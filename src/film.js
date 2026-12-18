// Device-independent film framing. Keep the head of the moving path in
// a central window with room for the reticle, controls and captions.
export const framingKeys=['.modelTitle','#motion','#tools','#layerBtn','#projection','#cinema','#guideVoice','#linkFocus','#symbolBar','#leaveFocus','#toast','#guideCaption','#hint','.axis','#vitals']
export function filmObstacles(canvas){
 const frame=canvas.getBoundingClientRect()
 const rects=[]
 for(const selector of framingKeys){
   const el=document.querySelector(selector)
   if(!el||el.hidden)continue
   const r=el.getBoundingClientRect()
   if(r.width&&r.height&&getComputedStyle(el).visibility==='visible')rects.push([r.left-frame.left-6,r.top-frame.top-6,r.right-frame.left+6,r.bottom-frame.top+6])
 }
 return rects
}
export function safeFilmPoint(w,h,boxes,x,y){
 const pad=16
 // Prefer a central crop, then the nearest free edge of each obstruction.
 const left=w*.27,right=w*.73,top=h*.27,bottom=h*.69
 const xx=Math.max(left,Math.min(right,x)),yy=Math.max(top,Math.min(bottom,y))
 const usable=(a,b)=>a>=pad&&b>=pad&&a<=w-pad&&b<=h-pad&&!boxes.some(([u,v,r,s])=>a+pad>u&&a-pad<r&&b+pad>v&&b-pad<s)
 if(usable(xx,yy))return [xx,yy]
 const candidatesX=[xx,w/2,left,right],candidatesY=[yy,h*.44,top,bottom]
 for(const [u,v,r,s] of boxes){
   candidatesX.push(u-pad-1,r+pad+1)
   candidatesY.push(v-pad-1,s+pad+1)
 }
 let best=Infinity,pos=[w/2,h*.42]
 for(const a of candidatesX)for(const b of candidatesY){
   const cost=(a-xx)**2+(b-yy)**2+.11*((a-w/2)**2+(b-h*.45)**2)
   if(cost<best&&usable(a,b)){best=cost;pos=[a,b]}
 }
 return pos
}
