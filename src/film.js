// Device-independent film framing. Keep the head of the moving path in
// a central window with room for the reticle, controls and captions.
const controls=['.modelTitle','#motion','#tools','#layerBtn','#shareScene','#meshStatus','#projection','#cinema','#guideVoice','#linkFocus','#symbolBar','#leaveFocus','#toast','#guideCaption','#hint','.axis','#vitals','#closeViews']
export const framingKeys=[...controls,'#frameRate']

// The toolbar moves between portrait, landscape and the full-screen tour.
// Position the optional meter first, then reserve its actual box for labels.
export function meterPosition(w,h,width,height,boxes,preferBottom=false){
 const middle=Math.round((w-width)/2)
 const edgeX=Math.floor(w-width-6),edgeY=Math.floor(h-height-6)
 const xs=[middle,6,edgeX]
 const ys=[6,edgeY]
 for(const [left,top,right,bottom] of boxes){
   xs.push(Math.floor(left-width),Math.ceil(right))
   ys.push(Math.floor(top-height),Math.ceil(bottom))
 }
 let best=null,cost=Infinity
 for(const y of ys)for(const x of xs){
   if(x<6||x>edgeX||y<6||y>edgeY)continue
   const rank=(preferBottom?edgeY-y:y-6)+.35*Math.abs(x-middle)
   if(rank>=cost||boxes.some(([l,t,r,b])=>x<r&&x+width>l&&y<b&&y+height>t))continue
   best=[x,y];cost=rank
 }
 return best
}
export function filmObstacles(canvas){
 const frame=canvas.getBoundingClientRect()
 const rects=[]
 const room=canvas.closest?.('#courseRoom')
 for(const selector of room?['#meshStatus','#courseRoom .lessonTop']:controls){
   const el=document.querySelector(selector)
   if(!el||el.hidden)continue
   const r=el.getBoundingClientRect()
   if(r.width&&r.height&&getComputedStyle(el).visibility==='visible')rects.push([r.left-frame.left-6,r.top-frame.top-6,r.right-frame.left+6,r.bottom-frame.top+6])
 }
 if(room)return rects
 const meter=document.getElementById('frameRate')
 if(meter&&!meter.hidden){
   const {width,height}=meter.getBoundingClientRect()
   const bottom=frame.width<=820&&document.body.classList.contains('home')
   const pos=meterPosition(frame.width,frame.height,width,height,rects,bottom)
   meter.style.visibility=pos?'':'hidden'
   if(pos){
     const [x,y]=pos
     meter.style.transform='translate('+x+'px,'+y+'px)'
     rects.push([x-6,y-6,x+width+6,y+height+6])
   }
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
