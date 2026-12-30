import {line,polar,path,circle,text,figure} from './timeAtlasStudyKit.js'
import {gold,mint,blue} from './timeAtlasSeminarKit.js'

const night='#112936'
const mod=i=>(i+8)%8
const point=(angle,r)=>polar(angle,8,r,160,124)
const pt=(a,r)=>point(a,r).map(x=>x.toFixed(2)).join(',')
const arc=(p,r,w)=>' A'+r+','+r+' 0 0 '+(w>0?1:0)+' '+pt(p+w,r)
const stroke=(x,y,b,tone)=>b==='1'?line(x-28,y,x+28,y,tone,6):
 line(x-28,y,x-5,y,tone,6)+line(x+5,y,x+28,y,tone,6)

// Angles count clockwise in eighths, with the upper midline at zero.
// Cell j owns [j-1/2, j+1/2). Reversing the reading order moves the
// origin and the sequence, not the point or the boundary convention.
export const partAt=(slot,edge)=>edge===0?mod(slot-1):slot
export const angleAt=(slot,edge)=>mod(slot+[-.5625,-.5,-.4375,0][edge])
export const ordinal=(cell,reverse)=>reverse?mod(4-cell):cell
export const symbolAt=(cell,reverse,yi)=>yi.early[mod(2+ordinal(cell,reverse))]

// At radius r the bright semicircle starts at 4(1-r) for a curved
// partition. Opposite points are complementary. Along the sample ray,
// solve for its single cut analytically, independent of SVG resolution.
export function share(angle,curved){
 if(curved)return angle<=4?angle/4:2-angle/4
 if(angle===0||angle===4)return null
 return Number(angle<4)
}
function boundary(side,inner,outer){
 const samples=48
 return Array.from({length:samples+1},(_,i)=>{
   const r=inner+(outer-inner)*i/samples
   return pt(side+4*(1-r),92*r)
 }).join(' L')
}
const swirl='M'+boundary(0,0,1)+arc(0,92,4)+' L'+boundary(4,1,0)+' Z'
const straight='M'+pt(0,92)+arc(0,92,4)+' Z'
export function sampleView(s,done){
 const {mode:m,stage:j,edge,slot}=s,curve=m===3||j!==0
 const a=angleAt(slot,edge)
 let art=circle(160,124,92,blue,night)
 if(m)art+='<path d="'+(curve?swirl:straight)+'" stroke="'+mint+'" fill="'+mint+'"/>'
 if(m===3&&j){
   art+=circle(...point(4,46),10,night,night)+circle(...point(0,46),10,mint,mint)
   if(j===2)art+=text(160,16,'本题另设起点 ↓',gold,14)
 }
 if(m===1){
   const rays=j===2?[a,mod(a+4)]:[a]
   for(const [i,r]of rays.entries()){
     const tone=i?blue:gold
     art+=line(160,124,...point(r,101),night,5)+line(160,124,...point(r,102),tone,2)+circle(...point(r,106),5,tone,tone)
     if(curve)art+=circle(...point(r,92*(r<4?1-share(r,true):share(r,true))),4,gold,night,2)
   }
   const length=share(a,curve)
   art+=text(160,246,done?length==null?'沿着分界，长度不计':'金线 · 浅段占 '+Number((length*100).toFixed(2))+'%':'从圆心沿金线向外读',gold)
 }
 return figure(m===0?'整圆，未画分界':m===3?'曲分，'+(j?'两处小点已画出':'未设小点'):
  '取样角度从正上方顺时针量 '+(a*45)+' 度。'+(curve?'曲分':'直分')+(j===2?'，另有对径':''),m===1?270:239,art)
}
export function rings(s,yi,done){
 const cell=partAt(s.slot,s.edge),a=angleAt(s.slot,s.edge)
 const depth=s.mode===2?s.stage+1:1
 const active=symbolAt(cell,s.reverse,yi),code=yi.bits[active]
 let art=''
 for(let k=0;k<8;k++){
   const name=symbolAt(k,s.reverse,yi)
   for(let j=0;j<3;j++){
     const b=yi.bits[name][j],radius=38+24*j
     art+=path('M'+pt(k-.48,radius)+arc(k-.48,radius,.96),j>=depth?'#193b40':b==='1'?mint:'#385567',21)
   }
   const tone=cell===k?gold:blue
   art+=text(...point(k,111),'甲乙丙丁戊己庚辛'[k]+'·'+(ordinal(k,s.reverse)+1),tone,14)
 }
 art+=line(160,124,...point(a,100),night,4)+line(160,124,...point(a,100),gold,2)+circle(...point(a,100),3,gold,gold)
 const detail=[...code.slice(0,depth)].map(b=>b==='1'?'浅':'深').join('、')
 for(let j=0;j<depth;j++)art+=stroke(160,293-17*j,code[j],j===depth-1?gold:mint)
 art+=text(62,274,'内 → 外',mint)+text(259,274,done&&depth===3?active+' · 三画':'下 → 上',gold)
 return figure('从内向外为'+detail+'。序号 '+(ordinal(cell,s.reverse)+1)+'。浅为连，深为断。',309,art)
}
export function six(yi){
 const code=yi.stamp(0)
 let art=''
 for(const [i,b]of [...code].entries())art+=stroke(160,144-23*i,b,i?mint:gold)
 return figure('复的六画。自下而上，一连再接五断。',171,art+text(62,87,'复',gold,19)+text(253,87,'自下读',blue))
}
