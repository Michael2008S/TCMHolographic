// A single, deterministic wash drawn on a separate, non-interactive layer.
// No network requests or per-frame canvas updates. Paint once per aspect.
export function paintLandscape(canvas,ratio){
 const W=Math.max(620,Math.min(2000,Math.round(960*ratio))),H=960
 const scale=Math.min(1.5,2020/W)
 if(canvas.width===Math.round(W*scale)&&canvas.height===Math.round(H*scale))return
 canvas.width=Math.round(W*scale);canvas.height=Math.round(H*scale)
 const g=canvas.getContext('2d')
 if(!g)return
 g.scale(scale,scale)
 let seed=713
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 function path(points){
   g.beginPath()
   points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
 }
 function shape(points,color){
   path(points)
   g.fillStyle=color;g.fill()
 }
 function stroke(points,width,color){
   path(points)
   g.lineWidth=width;g.strokeStyle=color;g.stroke()
 }
 function circle(x,y,r,color){
   g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()
 }
 const ink=(a)=>`rgba(24,51,50,${a})`
 const fade=(from,to,a,b)=>{
   const v=g.createLinearGradient(0,from,0,to)
   v.addColorStop(0,a);v.addColorStop(1,b)
   return v
 }
 // Broken ink outlines and the vertical strokes within a ridge use the
 // same displaced control points so the folds stay on the rock face.
 function crest(points){
   function part(a,b,depth){
     if(!depth)return [a]
     const k=.37+rand()*.26
     const x=a[0]+(b[0]-a[0])*k
     const y=a[1]+(b[1]-a[1])*k+(rand()-.5)*Math.min(72,Math.abs(b[0]-a[0])*.68)
     const mid=[x,y]
     return [...part(a,mid,depth-1),...part(mid,b,depth-1)]
   }
   return [...points.slice(1).flatMap((p,i)=>part(points[i],p,5)),points.at(-1)]
 }
 function mountains(profile,base,opacity,wood){
   const edge=crest(profile.map((y,i)=>[i*W/(profile.length-1),y]))
   const min=Math.min(...profile)
   const ramp=fade(min,base,ink(opacity),ink(.008))
   shape([...edge,[W,base],[0,base]],ramp)
   g.save();g.clip()
   stroke(edge,1.6,ink(.5*opacity))
   for(let i=0;i<edge.length-1;i+=1){
     const [x,y]=edge[i],d=(.14+rand()*.75)*(base-y)
     const slope=(edge[i+1][1]-y <0?1:-1)*(.02+rand()*.22)
     const off=(rand()-.5)*8
     const k=opacity*rand()
     const wash=fade(y,y+d,ink(k*.35),ink(0))
     shape([[x,y-1],[x+10+rand()*29,y+7],[x+off+8+d*slope,y+d*.63],[x+d*slope,y+d],[x+off,y+7]],wash)
     if(i%3===0){
       for(let n=0;n<5;n++){
         const bx=x+rand()*21
         stroke([[bx,y],[bx+off,y+10],[bx+off+d*slope*.6,y+d*.52],[bx+d*slope+rand()*14,y+d]],rand()*1.7+.3,wash)
       }
     }
   }
   g.restore()
   if(wood)for(let i=2;i<edge.length-1;i+=3){
      const [x,y]=edge[i]
      if(rand()>.5&&Math.abs(x/W-.5)>.22)pine(x,y+2,(.15+rand()*.58)*wood,opacity+.1)
   }
 }
 function pine(x,y,size,a){
   g.save();g.translate(x,y);g.scale(size,size)
   shape([[-2,4],[1,-36],[-4,-57],[2,-85],[0,-57],[4,-33],[3,4]],ink(a))
   for(let j=0;j<11;j++){
     const dir=j%2?1:-1,sy=-79+j*5
     const ex=dir*(9+j*1.75)*(.72+rand()*.38)
     stroke([[0,sy+2],[ex*.6,sy+3],[ex,sy-4]],1.8,ink(a))
     for(let k=0;k<16;k++)circle(ex+(rand()-.5)*20,sy-5-rand()*6,rand()*3+1,ink(a*(.24+rand()*.56)))
   }
   g.restore()
 }
 function pavilion(x,y,s){
   g.save();g.translate(x,y);g.scale(s,s)
   const dark=ink(.87)
   for(const px of [-42,-32,-12,0,21,38])stroke([[px,0],[px,-37]],2.5,dark)
   for(const py of [-6,-11,-29,-31])stroke([[-42,py],[40,py]],1.8,dark)
   shape([[-60,-43],[-48,-39],[-19,-44],[-6,-53],[-5,-59],[-1,-53],[19,-44],[47,-39],[63,-44],[51,-35],[33,-30],[-38,-31],[-53,-34]],dark)
   shape([[-58,-65],[-24,-64],[-5,-77],[-4,-85],[0,-77],[25,-64],[52,-66],[42,-61],[0,-60],[-39,-60]],dark)
   stroke([[-5,-75],[-5,-61]],2,dark)
   stroke([[-51,-1],[53,-1]],4,dark)
   g.restore()
 }
 for(let i=0;i<7;i++){
   const x=W*(.225+i*.026),y=194+Math.sin(i*.76)*22+rand()*15
   const s=.6+rand()*.78
   shape([[x-12*s,y-5*s],[x-3*s,y-3*s],[x,y+1],[x+5*s,y-6*s],[x+15*s,y-8*s],[x+5*s,y-4*s],[x,y+5*s]],ink(.67))
 }
 mountains([340,266,401,293,426,406,507,556,582,486,449,478,342,408,252,333,255],673,.17,0)
 mountains([420,373,524,450,619,583,659,712,633,530,575,441,334,432],726,.21,.32)
 mountains([548,417,466,592,540,688,724,728,737,738,691,705,538,480,577,415,364],794,.37,.5)
 mountains([605,679,633,721,745,790,805,791,789,772,739,707,516],832,.56,.44)
 for(let i=0;i<155;i++){
    const x=rand()*W,y=775+rand()*180
    stroke([[x,y],[x+rand()*170,y-.6]],rand()*1.5+.2,ink(.05+rand()*.16))
 }
 const island=W*.776
 shape([[island-135,849],[island-89,833],[island-60,830],[island-52,815],[island+1,806],[island+49,811],[island+76,829],[island+122,837],[island+155,849]],ink(.48))
 pine(island-50,828,.7,.67);pine(island+47,819,.96,.8);pine(island+65,827,.58,.66)
 pavilion(island,811,.64)
 for(let i=0;i<40;i++)circle(island+(rand()-.5)*193,850-rand()*17,rand()*4,ink(.25))
 const boat=W*.275
 shape([[boat-48,862],[boat-30,868],[boat+32,868],[boat+50,857],[boat+38,872],[boat-32,872]],ink(.9))
 circle(boat-11,845,3,ink(.92))
 stroke([[boat-14,867],[boat-13,856],[boat-11,850],[boat-2,854]],5,ink(.9))
 stroke([[boat-6,848],[boat+38,887]],1.3,ink(.88))
 shape([[boat-20,844],[boat-11,839],[boat-3,844]],ink(.9))
 const clearing=g.createRadialGradient(W*.5,510,18,W*.5,510,W*.37)
 clearing.addColorStop(0,'rgba(250,246,233,.95)')
 clearing.addColorStop(1,'rgba(250,246,233,0)')
 g.fillStyle=clearing;g.fillRect(0,0,W,H)
}

// Tile the fibers rather than synthesizing noise in every displayed frame.
export function paperTexture(){
 const c=document.createElement('canvas')
 c.width=c.height=164
 const g=c.getContext('2d')
 if(!g)return 'none'
 for(let i=0;i<4000;i++){
   const x=Math.random()*164,y=Math.random()*164
   g.strokeStyle=i%4?'rgba(81,61,23,.041)':'rgba(255,255,253,.21)'
   g.beginPath();g.moveTo(x,y)
   g.lineTo(x+Math.random()*(i%61?1:12),y+Math.random()*1.6);g.stroke()
 }
 return 'url('+c.toDataURL()+')'
}
