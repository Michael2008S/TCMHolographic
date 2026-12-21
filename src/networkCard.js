import {nodes,sources} from './graph.js'
import {routeName} from './networkPaths.js'
import {nodeColor} from './networkModel.js'

// Draw the ordered, cited route from the local graph. No screen capture,
// search string, speech, conversation, user profile, or remote image.
export function pathCard({path,ids,links,side}){
 if(!path?.length)throw Error('此处没有可导出的关系路径。')
 const width=1200,pitch=268
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=366+pitch*links.length
 const c=canvas.getContext('2d'),height=canvas.height
 const gold='#ffd38e',jade='#91f2d5',white='#e3f3f6',muted='#a6c2ce'
 const bg=c.createLinearGradient(0,0,width,height)
 bg.addColorStop(0,'#112d39');bg.addColorStop(1,'#07131e')
 c.fillStyle=bg;c.fillRect(0,0,width,height)
 function text(s,x,y,size,color=white,bold=false,align='left',limit=1070){
   c.fillStyle=color;c.font=(bold?'600 ':'400 ')+size+'px "PingFang SC","Microsoft YaHei",sans-serif'
   c.textAlign=align;c.textBaseline='middle';c.fillText(s,x,y,limit)
 }
 function box(x,y,w,h,fill,stroke){
   c.beginPath();c.roundRect(x,y,w,h,22)
   c.fillStyle=fill;c.fill()
   c.lineWidth=2;c.strokeStyle=stroke;c.stroke()
 }
 const title=routeName({from:ids[0],to:ids.at(-1),side})
 text('观络   /   三维知识网络',58,63,30,jade,true)
 text('待审科普预览',1142,63,27,gold,false,'right')
 text(title,56,143,55,white,true,'left',1088)
 text('共 '+path.length+' 步'+(links.length>path.length?'，附关联经脉':'')+'  ·  箭头沿用资料中的关系方向，按编号可在图谱中查证。',60,211,25,muted)
 function node(id,x,y){
   const n=nodes.get(id),color=nodeColor(n.type)
   box(x-175,y-57,350,114,'#112d39',color)
   text(n.name,x,y-14,34,color,true,'center',316)
   text(n.type+(n.type==='经穴'?'  '+id:''),x,y+28,23,muted,false,'center')
 }
 links.forEach(({edge:e,level},i)=>{
   const y=330+pitch*i
   box(48,y-81,width-96,pitch-18,'#0c202b','#21404c')
   node(e.from,252,y);node(e.to,948,y)
   text(e.relation,600,y-22,31,gold,true,'center',260)
   c.lineWidth=3;c.strokeStyle=gold;c.beginPath()
   c.moveTo(459,y+16);c.lineTo(738,y+16);c.lineTo(719,y+6)
   c.moveTo(738,y+16);c.lineTo(719,y+26);c.stroke()
   const step=level===2?'关联经脉':'第 '+(i+1)+' 步'
   const domain=e.domain==='medicine'?'现代医学资料':'中医教学资料'
   text(step+'   ·   '+e.id+'   /   '+domain+(e.context?'   ·   '+e.context:''),80,y+93,24,white,false,'left',1040)
   text('出处   '+sources[e.source].locator,80,y+135,23,muted,false,'left',1040)
 })
 text('图中关系用于资料对读。不能据此推断解剖连接、病因、疗效或用药。',58,height-64,26,muted)
 return canvas
}

export function downloadPath(model){
 const canvas=pathCard(model)
 const a=document.createElement('a')
 a.download='观络-关系路径.png'
 a.href=canvas.toDataURL('image/png')
 if(!a.href.startsWith('data:image/png'))throw Error('无法生成图片')
 a.click()
}
