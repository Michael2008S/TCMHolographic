import {storySteps,validatePack} from './extensionPacks.js'
import {editorialGuide,noteLabel,citationFor} from './lessonSources.js'
import {displayShot} from './storyboard.js'
import {shotEvidence,primaryRelation} from './shotEvidence.js'
import {usesZa,zaLabel} from './zaParts.js'
import {word} from './timeWords.js'
import {storySheet,downloadText} from './storySheet.js'
import {photo,record} from './sceneMedia.js'

export function editionRange(pack,range='all'){
 const copy=structuredClone(pack),items=copy.data.scenes
 if(!['all','from','single'].includes(range))throw Error('请选择导出范围')
 const start=range==='all'?0:Math.max(0,items.findIndex(s=>s.start))
 copy.data.scenes=items.slice(start,range==='single'?start+1:undefined)
 return copy
}

export function lessonEdition(pack,lang,archived=false){
 const steps=storySteps(validatePack(pack))
 let seconds=0
 const rows=steps.map((s,i)=>{
   const scene=pack.data.scenes[i],r=citationFor(scene,lang,archived?undefined:pack.data.scenes)
   const {title,cues}=displayShot(s,lang)
   const refs=shotEvidence(s),primary=primaryRelation(s,refs)
   const credits=s.kind==='reading'?[]:['BodyParts3D © DBCLS · CC BY 4.0']
   if(usesZa({refs}))credits.push(lang==='en'?'Z-Anatomy · Lluís Vinent Juanico · aligned, wrist trimmed · CC BY-SA 4.0':zaLabel)
   const pending=s.kind==='reading'?word('文字对读 · 待核','Text · pending review',lang):word('模型示意 · 编排及内容待核','Model illustration · Content pending review',lang)
   const start=seconds
   seconds+=s.seconds
   return {number:i+1,title,key:scene.key,start,end:seconds,quote:r?.quote,relation:r?.relation,ref:[r?.ref,primary?.label].filter(Boolean).join(' · ')||refs[0]?.label||scene.key,credits,pending,refs,
     plain:r?.plain||cues.map(c=>c[1]).join(' '),adapted:r?.adapted,guide:editorialGuide(scene,lang),noteLabel:noteLabel(scene,lang),note:scene.note}
 })
 return {lang,title:pack.title,by:pack.author+' · '+pack.license,rows,seconds}
}
export function currentRow(edition,t){
 return edition.rows.find(r=>r.end-t*edition.seconds>1e-9)||edition.rows.at(-1)
}

function cardFor(edition,movie){
 const {rows,lang,title,by}=edition,w=(cn,en)=>word(cn,en,lang)
 const canvas=document.createElement('canvas')
 canvas.width=1200;canvas.height=1680
 const ctx=canvas.getContext('2d')
 function write(text,y,size,color='#19413b',max=1,font='system-ui'){
   ctx.font=size+'px '+font;ctx.fillStyle=color
   let line='',n=1
   for(const char of text){
     if(ctx.measureText(line+char).width>1010){
       if(n===max){line+='…';break}
       ctx.fillText(line,80,y);y+=size*1.34;line='';n++
     }
     line+=char
   }
   ctx.fillText(line,80,y)
 }
 function paint(t=0){
   const r=movie?currentRow(edition,t):rows[0]
   ctx.fillStyle='#faf6e9';ctx.fillRect(0,0,1200,1680)
   ctx.fillStyle='#163d39';ctx.fillRect(0,0,1200,270)
   write(w('观络   /   文化短课','GUANLUO   /   CULTURE')+'    ·    '+edition.seconds+' s',77,32,'#edc791')
   write(title,155,52,'#fffaf0',2,'serif')
   write((movie?w('当前段落','Now'):w('单镜节选','Excerpt'))+'   '+r.number+' / '+rows.length+'     '+r.key,345,32,'#92432b')
   write(r.quote?'「'+r.quote+'」':r.title,435,48,'#143f39',3,'serif')
   write([r.ref,r.relation].filter(Boolean).join(" · "),640,30,'#92432b',2)
   write((r.adapted?w('作者白话','Author reading'):w('导读','Reading'))+'   '+r.plain,746,32,'#214c47',4)
   if(r.note||r.guide)write(r.note?r.noteLabel+'   '+r.note:w('编者说明','Editorial guide')+'   '+r.guide,935,27,'#73412c',2)
   rows.forEach((v,i)=>{
     const y=1048+i*74
     if(v===r){ctx.fillStyle='#deebde';ctx.fillRect(50,y-45,1100,66)}
     write(v.number+'   '+v.start+'s   '+v.title+'   ·   '+v.ref,y,27,v===r?'#9a422c':'#214c47')
   })
   write(by+' · '+r.pending,1497,22)
   r.credits.forEach((text,i)=>write(text,1524+26*i,20))
   write(w('图文节选 · 编排和释读待核 · 详见同序讲义','Illustrated notes · Pending review · See the accompanying handout'),1584,26,'#914126')
   ctx.fillStyle='#b1613b';ctx.fillRect(80,1620,1040*(movie?t:1),9)
 }
 return {canvas,paint}
}

export async function exportEdition(pack,lang,kind,signal,progress){
 const edition=lessonEdition(pack,lang)
 if(kind==='reader')return downloadText(pack.id+'-reader.html',storySheet(pack,lang,true),'text/html')
 const movie=kind==='movie'
 const card=cardFor(edition,movie)
 try{
   const blob=movie?await record(card,signal,progress,edition.seconds):await photo(card)
   if(signal.aborted)return
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob)
   link.download=pack.id+(movie?blob.type.startsWith('video/mp4')?'.mp4':'.webm':'.png')
   link.click();setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 }finally{card.canvas.width=card.canvas.height=1}
}
