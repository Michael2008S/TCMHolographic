import {usesZa} from './zaParts.js'
import {knowledge,citation,evidenceCopy} from './knowledgeCard.js'
import {paintLandscape} from './inkLandscape.js'
import {drawQr} from './localQr.js'
import {parseScene} from './shareLink.js'
import {channels} from './routes.js'
import {catalog,rhythmTitle} from './structures.js'
import {title} from './storyboard.js'

const names=new Map(catalog.map(([key,name])=>[key,name]))
const intro={
 '心肺与胸廓':'对照胸廓、膈肌与肺轮廓的起伏',
 '气道与膈肌':'观察气道分支和膈肌的位置',
 '心脏与动脉':'观察心脏与动脉亮带的节律示意'
}
// Generate all visible text from the same public tokens used by the QR.
// Never append text from an input field or an AI response.
export function cardCopy(hash){
 const s=parseScene(hash)
 if(!s)throw Error('该场景不能导出。')
 return evidenceCopy(s,publicCopy(s))
}
function publicCopy(s){
 const topic=knowledge(s)
 if(topic)return topic
 const base={source:citation(s),label:s.label,category:'身体探索',detail:'从人体表面进入内部结构',note:'转动模型，从头面、胸腹、手足中选一处，逐层观察。'}
 if(s.kind==='route'){
   const r=channels[s.id],i=s.point
   const labels=r.points
   const neighbours=[labels[i-1],labels[i+1]].filter(Boolean).map(v=>v.name+' '+v.id)
   return {...base,category:i===null?'经脉循行':'经穴图谱',detail:i===null?'经脉体表路线 · 共 '+labels.length+' 个标注':r.name+' · 第 '+(i+1)+' 个标注',
     note:i===null?'从'+labels[0].name+'到'+labels.at(-1).name+'，沿编号顺序阅读。':'同经相邻标注有'+neighbours.join('、')+'。'}
 }
 if(s.kind==='parts'){
   const visible=s.ids.slice(0,4).map(id=>names.get(id)).join('、')+(s.ids.length>4?'等':'')
   return {...base,category:s.slice?'局部剖面':'人体结构',detail:intro[rhythmTitle(s.ids)]||'解剖参照 · '+s.ids.length+' 个结构',
     note:s.slice?'沿'+({x:'左右',y:'上下',z:'前后'})[s.slice.axis]+'方向切入 '+s.slice.depth+'%，深度按模型范围计算。':'所选图层包括'+visible+'。'}
 }
 if(s.steps)return {...base,category:'三维漫游',detail:title(s.steps[s.index]),note:'打开场景可以从这一镜继续，转动人体查看细节。'}
 if(s.kind==='hour')return {...base,category:'十二时辰',detail:'对照传统时辰与图谱路线',note:'时间轴用于比较传统说法，不能据此推断健康状态。'}
 if(s.kind==='all')return {...base,category:'经络总览',detail:'传统经脉的体表路线示意',note:'彩线区分不同经脉，亮点标示阅读先后。'}
 if(s.xray)return {...base,category:'分层透视',detail:'从体表到内部结构',note:'切换图层，对照模型中的前后位置。'}
 return base
}

const serif='"Songti SC","Noto Serif CJK SC","SimSun",serif'
const sans='"PingFang SC","Microsoft YaHei",sans-serif'
export function createCard(lensFactory,item,link,width,layout='standard',scanLabel='打开公开场景'){
 const tall=layout==='portrait',book=layout==='book'
 const copy=cardCopy(item.hash)
 const canvas=document.createElement('canvas')
 const scale=width/1080
 canvas.width=width;canvas.height=(tall?1920:book?828:1440)*scale
 const ctx=canvas.getContext('2d',{alpha:false})
 ctx.scale(scale,scale)
 const qr=drawQr(document.createElement('canvas'),link,Math.round(234*scale))
 const lens=lensFactory(width,Math.round(828*scale))
 const ink=lens.useInk
 const [paper,teal,gold,white,line]=ink?['#f8f3e6','#19594b','#a03621','#1b302d','#afa28a']:['#07161e','#86e5d4','#ffd59a','#effaf8','#45686a']
 const landscape=ink?document.createElement('canvas'):null
 if(ink)paintLandscape(landscape,1080/828)
 function text(line,x,y,size,color,limit,weight=500,font=sans){
   ctx.fillStyle=color
   ctx.font=weight+' '+size+'px '+font
   while(ctx.measureText(line).width>limit&&size>23)ctx.font=weight+' '+(--size)+'px '+font
   ctx.fillText(line,x,y,limit)
 }
 function stroke(x,y,endX,endY,color){
   ctx.strokeStyle=color;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(endX,endY);ctx.stroke()
 }
 const orbit=new Path2D()
 for(let k=0;k<96;k++){
   const angle=k*Math.PI/48,x=Math.cos(angle),y=Math.sin(angle)
   const radius=k%8?365:351
   orbit.moveTo(540+radius*x,414+radius*y)
   orbit.lineTo(540+371*x,414+371*y)
 }
 function paint(progress=0,video=false){
   const angle=video ? .34*Math.sin(progress*2*Math.PI):0
   const model=lens.frame(angle)
   ctx.fillStyle=paper
   ctx.fillRect(0,0,1080,tall?1920:1440)
   if(!book){
   ctx.save()
   ctx.translate(66,34);ctx.scale(1.52,1.52)
   ctx.strokeStyle=teal;ctx.lineWidth=1.9;ctx.lineJoin='round';ctx.lineCap='round'
   ctx.stroke(new Path2D('M20 2C11 7 3 14 3 23a17 17 0 1 0 34 0C37 14 29 7 20 2Z M20 9c-4 5-11 12-10 17 1 5 5 8 10 8s9-3 10-8c1-5-6-12-10-17Z M20 33V17 M13 22l7 7 7-7'))
   ctx.restore()
   text('观络',144,82,47,white,123,600,serif)
   stroke(268,46,268,86,ink?line:'#477077')
   text(copy.category,298,78,29,teal,368)
   text('待审科普',858,77,29,gold,170)
   text(copy.label,65,205,74,white,952,600,serif)
   }
   ctx.save()
   ctx.translate(0,book?0:240)
   const glow=ctx.createRadialGradient(540,408,72,540,414,540)
   glow.addColorStop(0,ink?'#fffbed':'#16424a');glow.addColorStop(1,paper)
   ctx.fillStyle=glow;ctx.fillRect(0,0,1080,828)
   if(ink){
     ctx.globalAlpha=.75
     ctx.drawImage(landscape,0,0,1080,828)
     ctx.beginPath();ctx.arc(777,142,44,0,Math.PI*2);ctx.fillStyle=gold;ctx.fill()
     ctx.globalAlpha=1
   }else{
     ctx.lineWidth=1.4;ctx.strokeStyle='#347576'
     ctx.stroke(orbit)
     ctx.beginPath();ctx.arc(540,414,353,0,Math.PI*2);ctx.strokeStyle='#47878b49';ctx.stroke()
   }
   // WebGL's first row is the lower edge of the viewport.
   ctx.translate(0,828);ctx.scale(1,-1)
   ctx.drawImage(model,0,0,1080,828)
   ctx.restore()
   if(book)return
   stroke(64,240,1016,240,line)
   stroke(64,1068,1016,1068,line)
   if(video){
     ctx.lineWidth=4;stroke(64,1068,64+952*progress,1068,teal);ctx.lineWidth=1
   }
   if(tall){
     const n=Math.min(2,Math.floor(progress*3))
     const points=[copy.detail,copy.note,copy.source[0]]
     const labels=['看这一处','换个角度','资料与依据']
     for(let i=0;i<3;i++){
       ctx.fillStyle=i===n?teal:line
       ctx.fillRect(64+320*i,1140,300,5)
       text('0'+(i+1)+'   '+labels[i],64+320*i,1210,36,i===n?gold:white,300,600)
     }
     let rows=[],row=''
     ctx.font='600 46px '+serif
     for(const ch of points[n]){
       if(ctx.measureText(row+ch).width>950){rows.push(row);row=''}
       row+=ch
     }
     rows.push(row)
     rows.slice(0,4).forEach((s,i)=>text(s+(i===3&&rows.length>4?'…':''),64,1330+68*i,46,white,952,600,serif))
     ctx.save();ctx.translate(0,480)
   }
   const brief=copy.note.length>27?copy.note.slice(0,26)+'…':copy.note
   text(tall?'继续观察 · '+copy.category:copy.detail,64,1135,38,gold,693,600,serif)
   text(tall?copy.brief:brief,64,1186,28,white,692)
   text((tall?'复核编号 · '+(copy.review||'待核对'):'依据 · '+copy.brief),64,1231,25,teal,692)
   text('扫码'+scanLabel+' →'+(!tall&&copy.review?'    '+copy.review:''),64,1282,24,teal,692)
   const qrWidth=Math.round(211*scale)
   ctx.save();ctx.resetTransform()
   ctx.imageSmoothingEnabled=false
   ctx.drawImage(qr,width-qrWidth-Math.round(64*scale),Math.round((1091+(tall?480:0))*scale),qrWidth,qrWidth)
   ctx.restore()
   text('模型及动画为科普示意，位置与内容待复核。请勿用于诊疗或针刺定位。',64,1334,24,ink?gold:'#f0cda1',955)
   if(copy.category.includes('内经图')){
     text('《内经图》三维复绘 · 传统文化意象，参阅北京中医药大学博物馆读图资料。',64,1374,24,white,965)
   }else if(usesZa(copy)){
     const credit=ink?'#485752':'#adbec5'
     text('BodyParts3D © The Database Center for Life Science · CC BY 4.0 · 简化、配准',64,1365,21,credit,955)
     text('Z-Anatomy · Lluís Vinent Juanico · 局部网格改编 · CC BY-SA 4.0',64,1393,22,credit,955)
     text('github.com/LluisV/Z-Anatomy · creativecommons.org/licenses/by-sa/4.0/',64,1420,21,credit,955)
   }else{
   text('BodyParts3D © The Database Center for Life Science · CC BY 4.0 · 简化、配准',64,1374,23,ink?'#485752':'#adbec5',955)
   text('表面 MakeHuman  ·  经穴编号 GB/T 12346—2021  ·  creativecommons.org/licenses/by/4.0/',64,1411,23,ink?'#485752':'#adbec5',955)
   }
   if(tall)ctx.restore()
 }
 return {canvas,copy,ink,paint,dispose(){lens.dispose();if(landscape)landscape.width=landscape.height=0;canvas.width=canvas.height=1}}
}
