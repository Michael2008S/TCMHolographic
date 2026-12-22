import {actions,blankSpace,checkedSpace} from './space-work.mjs'
const $=id=>document.getElementById(id)
const data=JSON.parse($('data').textContent),{rows}=data
const where=$('where'),status=$('status')
let sheet=blankSpace(data),pending,token=0
const lung=rows.filter(r=>r.kind==='lung'),axis=lung.filter(r=>r.axis).length,upper=lung.filter(r=>r.code==='FMA7370')
$('summary').textContent='三轴超出 '+axis+' 段，仅斜向超出 '+(lung.length-axis)+' 段。先查左肺上叶 '+upper.filter(r=>r.axis).length+' ＋ '+upper.filter(r=>!r.axis).length+' 段。腕部与腰髋各看左右两侧、四个角度。'
$('version').textContent=data.version+' · '+data.build
$('held').textContent='同侧归属仍待核对，以下部件继续不纳入分层。\n'+data.held.join('\n')
$('versions').textContent=JSON.stringify({digest:data.digest,stamp:data.stamp,...data.versions},null,2)
for(const r of rows)where.add(new Option(r.title,r.key))
for(const [key,name] of Object.entries(actions))$('action').add(new Option(name,key))
function update(){
 const n=sheet.items.filter(r=>r.note||r.action!=='pending').length
 $('counts').textContent='有补充记录 '+n+' / '+rows.length+' 项，导出包含所有待核原因。'
}
function chart({mask,uv}){
 const ctx=$('plot').getContext('2d'),image=ctx.createImageData(352,352)
 const colors=[[0,0,0,0],[255,194,83,255],[68,217,192,255],[255,255,255,255]]
 let offset=0
 for(const n of mask)for(let i=0;i<Math.floor(n/4);i++){
   image.data.set(colors[n%4],offset);offset+=4
 }
 ctx.putImageData(image,0,0)
 if(uv){
   ctx.beginPath();ctx.arc(uv[0]*352,uv[1]*352,11,0,2*Math.PI)
   ctx.strokeStyle='#112b34';ctx.lineWidth=6;ctx.stroke()
   ctx.strokeStyle='white';ctx.lineWidth=2;ctx.stroke()
 }
}
function show(){
 const i=where.selectedIndex,row=rows[i],record=sheet.items[i]
 $('ordinal').textContent=(i+1)+' / '+rows.length+'　'+(i<upper.length?'优先复查 · 左肺上叶':'')
 for(const b of document.querySelectorAll('[data-which]'))b.setAttribute('aria-pressed',String(b.dataset.which===row.kind))
 $('heading').textContent=row.title
 $('action').value=record.action
 $('note').value=record.note
 $('reason').textContent=row.reason
 $('plot').hidden=row.kind==='lung'
 $('link').hidden=!$('plot').hidden
 const lines=$('sources')
 lines.replaceChildren()
 const line=s=>{const el=document.createElement('p');el.textContent=s;lines.append(el)}
 const {mask,...info}=row
 if(row.kind==='lung'){
   $('fact').textContent='三轴最大 '+row.axis.toFixed(2)+' · 十三向最大 '+row.worst.toFixed(2)+' 模型毫米　方向 ['+row.vector.join(', ')+']'
   line(row.code+'　'+row.key+' · 分支原始面 '+row.branchFace.face+' · 顶点 '+row.branchFace.vertex)
   line(row.shell+' · 肺叶配准面 '+row.shellFace.face+' · 顶点 '+row.shellFace.vertex)
   $('link').href='lobe-fit.html#branch/'+row.key
   info.unit='模型毫米'
 }else{
   chart(row)
   const first=n=>n===2?'此精度难分':n===null?'未采到':row.pieces[n].zh+'在前'
   $('fact').textContent='共同投影 '+row.overlap+' 点。原始网格 · '+first(row.rawNear)+'。简化网格 · '+first(row.near)+'。'
   for(const p of row.pieces){
     line(p.id+'　'+p.zh+' · '+p.name)
     line((p.raw?'原始面 '+p.raw.face+' / ':'原始总面数 ')+p.sourceFaces+'　'+
       (p.current?'简化面 '+p.current.face+' / ':'简化总面数 ')+p.faces+
       (p.raw?'　同一视线交点偏移 '+p.delta.toFixed(3)+' 模型毫米':''))
   }
   info.unit='点和顶点为全身分层坐标，1 单位等于 1000 模型毫米。delta 为模型毫米，direction 从目标指向相机。'
 }
 $('coords').textContent=JSON.stringify(info,null,2)
 update()
}
where.onchange=show
for(const b of document.querySelectorAll('[data-which]'))b.onclick=()=>{
 where.selectedIndex=rows.findIndex(r=>r.kind===b.dataset.which)
 show()
}
for(const id of ['prev','next'])$(id).onclick=()=>{
 where.selectedIndex=(where.selectedIndex+(id==='next'?1:-1)+rows.length)%rows.length
 show()
}
function invalidate(){
 ++token;pending=null;$('plan').hidden=true;status.textContent=''
}
$('note').oninput=$('action').onchange=()=>{
 invalidate()
 const row=sheet.items[where.selectedIndex]
 row.action=$('action').value;row.note=$('note').value
 update()
}
$('save').onclick=()=>{
 const content=JSON.stringify(checkedSpace(sheet,data),null,2)
 const link=document.createElement('a')
 link.href=URL.createObjectURL(new Blob([content],{type:'application/json'}))
 link.download='guanluo-space-'+data.build+'.json';link.click()
 setTimeout(()=>URL.revokeObjectURL(link.href),30000)
 invalidate();status.textContent='已生成全表。未改动模型或签核。'
}
$('load').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const file=$('file').files[0]
 $('file').value=''
 if(!file)return
 invalidate()
 const at=token
 try{
   if(file.size>196608)throw Error()
   const text=await file.text()
   if(at!==token)return
   pending=checkedSpace(JSON.parse(text),data)
   const n=pending.items.filter(({action,note},i)=>action!==sheet.items[i].action||note!==sheet.items[i].note).length
   status.textContent='同版全表，有 '+n+' 项不同。确认后替换本页全部记录。'
   $('plan').hidden=false
 }catch{if(at===token)status.textContent='文件或版本不符。当前记录未更改。'}
}
$('cancel').onclick=invalidate
$('apply').onclick=()=>{
 if(!pending)return
 sheet=pending;invalidate();show();status.textContent='已读入全表。'
}
show()
