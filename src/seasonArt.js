import {flora} from './flora.js'
// Original decorative artwork. The scenery sits behind the transparent WebGL
// surface. No positions, meshes, animation rates or physiological data change.
const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('')
function ridge(points,roughness){
 // Midpoint subdivision breaks up the contours without changing the silhouette
 // between frames. Small ridges stay in the distance.
 const edge=(a,b,n)=>{
   if(!n)return 'L'+b.join(' ')
   const x=(a[0]+b[0])/2
   const y=(a[1]+b[1])/2+Math.sin(x*17.1+n)*roughness*n*.65
   const m=[+x.toFixed(2),+y.toFixed(1)]
   return edge(a,m,n-1)+edge(m,b,n-1)
 }
 return 'M0 700L'+points[0].join(' ')+points.slice(1).map((b,i)=>edge(points[i],b,4)).join('')+'V700Z'
}
const distant=ridge([[0,370],[90,412],[176,315],[243,402],[312,368],[493,472],[570,450],[705,343],[728,355],[802,255],[906,337],[1000,308]],3)
const close=ridge([[0,388],[140,474],[175,450],[310,532],[496,566],[632,508],[780,465],[851,405],[898,423],[1000,335]],2)
const forest=ridge([[0,477],[61,503],[126,554],[258,603],[503,659],[725,596],[803,557],[845,566],[940,495],[1000,457]],1.2)
const bird='<path d="M0 0Q7 -3 14 5Q17 -4 29 -8Q19 -1 15 9Q8 3 0 0Z"/>'
const landscape=`<svg class="farHills" viewBox="0 0 1000 700" preserveAspectRatio="none">
 <path d="${distant}" fill="currentColor" opacity=".18"/>
 <path d="${close}" fill="var(--hill)" opacity=".78"/>
 <path d="${forest}" fill="var(--shore)" opacity=".94"/>
 <g fill="none" stroke="currentColor" stroke-width="1.3" opacity=".32">
  <path d="M-35 458Q68 428 201 455T412 461M124 474Q238 454 339 470M707 384Q779 363 902 382T1064 363M728 397Q806 376 966 404"/>
  ${repeat(14,i=>`<path d="M${55+i*69} ${556+i%5*18}q50 -4 132 2"/>`)}
 </g>
 <g fill="var(--shore)">${repeat(19,i=>`<path transform="translate(${965-i*7} ${482+i*4.8}) scale(${.62+Math.sin(i)*.31})" d="M0 -67L-13 -27L-6 -30L-18 -8L-9 -10L-24 16L0 8L24 16L10 -8L15 -5L6 -29L11 -26Z"/>`)}</g>
</svg>`
const birds=`<svg class="almanacBirds" viewBox="0 0 180 90" fill="currentColor">
 ${[[5,68,.57],[35,42,.95],[89,27,.66],[114,41,.48],[145,32,.65]].map(([x,y,s])=>`<g transform="translate(${x} ${y}) scale(${s})">${bird}</g>`).join('')}
</svg>`
export function scenery({season,index,motif},panorama=false){
 const count=motif==='rain'||motif==='snow'?28:motif==='sun'?6:14
 const flecks=repeat(count,i=>{
   const x=(i*37+index*23)%99,y=(i*53+index*7)%89
   const d=motif==='rain'?1.8:10
   return `<i style="left:${x}%;top:${y}%;animation-duration:${d*(1+i%6/6)}s;animation-delay:-${(i*1.53).toFixed(2)}s"></i>`
 })
 return `<div class="seasonSky" data-season="${season}" data-motif="${motif}">
  <span class="almanacSun" style="top:${23+(index%6)*2}%"></span>${landscape}${birds}${panorama?flora(season):''}
  <div class="seasonDrift">${flecks}</div></div>`
}
