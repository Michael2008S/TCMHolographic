import {organs} from './relations.js'

// Only local, editorial content can enter these templates. The question box
// resolves a whole key to a predefined selection and never supplies markup.
export const names=organs.slice(0,5).map(x=>x[0])
export const color=i=>organs[i][7]
export const light=i=>[organs[i][5],color(i),names[i]==='肾'?'双肾':names[i]]
export const partner=i=>[organs[i][6],'#efadfc',i===2?'食管与胃':organs[i][2]]
export const body=(...ids)=>({lights:ids.map(light)})
export const pick=(key,n,label,active,attrs='')=>
 `<button data-study="${key}" data-value="${n}"${active==null?'':' aria-pressed="'+active+'"'}${attrs}>${label}</button>`
// For short classroom registers. The spoken index distinguishes adjacent choices.
export const numberedTerm=(word,i)=>'一二三四五六七八'[i]+'号 · '+word
export function row(title,key,options,selected,cols){
 const buttons=options.map((label,i)=>pick(key,i,label,selected===i)).join('')
 return `<div class="studyGroup" role="group" aria-label="${title}"><small>${title}</small><div class="studyRow"${cols?' style="--cols:'+cols+'"':''}>${buttons}</div></div>`
}
export const group=(title,html)=>`<div class="studyGroup"><small>${title}</small><div class="studyLinks">${html}</div></div>`
export const jump=(version,label)=>pick('lesson',version,label+' ↗')
export const linked=(version,label)=>pick('related',version,label+' ↗')
export const line=(x,y,a,b,c='#4f8884',w=1.4,rest='')=>`<path d="M${x} ${y} L${a} ${b}" stroke="${c}" stroke-width="${w}" fill="none" ${rest}/>`
export const text=(x,y,label,c='#c6e4dd',size=14,rest='')=>`<text x="${x}" y="${y}" fill="${c}" font-size="${size}" text-anchor="middle" dominant-baseline="central" ${rest}>${label}</text>`
export const circle=(x,y,r,stroke,fill='#0c2729',w=1.5)=>`<circle cx="${x}" cy="${y}" r="${r}" stroke="${stroke}" stroke-width="${w}" fill="${fill}"/>`
export const path=(d,c='#89dcca',w=2,rest='')=>`<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" ${rest}/>`
export const polar=(i,n,r,x=160,y=132)=>[x+r*Math.sin(i*2*Math.PI/n),y-r*Math.cos(i*2*Math.PI/n)]
// HTML buttons over the SVG retain native touch, keyboard and focus behaviour.
// Local coordinates always have width 320. Labels remain readable when scaled.
export function figure(name,h,svg,pins=[]){
 const controls=pins.map(([x,y,key,i,label,on,w=78,tone='var(--sea)',spoken])=>
   pick(key,i,label,on,` style="left:${x/3.2}%;top:${y/h*100}%;width:${w/3.2}%;--pin:${tone}"`+(spoken?` aria-label="${spoken}"`:''))).join('')
 return `<div class="studyFig"><svg viewBox="0 0 320 ${h}" role="img" aria-label="${name}">${svg}</svg>${controls}</div>`
}
export const compare=(a,b,c,d)=>`<div class="studyPair"><div><b>${a}</b>${b}</div><div><b>${c}</b>${d}</div></div>`
