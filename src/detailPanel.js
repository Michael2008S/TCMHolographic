import {breathControls} from './studyMotion.js'
import {lobeMenu} from './lungLobes.js'
import {muscleMenu,familyMembers,familyColor} from './handMuscles.js'
import {zaNotice,zaStudy,zaPart} from './zaParts.js'
import {studies,studyLabel,partHint,fingerSource} from './detailAtlas.js'

export function studyTabs(key){
 const tabs=Object.entries(studies).map(([id,d])=>'<button data-study="'+id+'" aria-pressed="'+(key===id)+'">'+d.title+'</button>').join('')
 return '<div class="studyTabs" role="group" aria-label="精细观察"><b>精细观察</b>'+tabs+'</div>'
}
export function studyPanel({plate,closeSide}){
 const {study:key,focus,pieces,solo}=plate,piece=pieces[focus],study=studies[key]
 const members=plate.family?familyMembers(piece):null
 const groups=new Map()
 for(const i of members||pieces.keys()){
   const p=pieces[i],color=i===focus?'#ffcd70':members?familyColor(i):p.color
   if(!groups.has(p.group))groups.set(p.group,[])
   groups.get(p.group).push('<button class="tissue" data-detail="'+i+'" aria-pressed="'+(focus===i)+'"><i style="background:'+color+'"></i>'+p.label+'</button>')
 }
 const title=studyLabel(plate,closeSide)
 const side=study.bilateral?'<button id="studySide">换到'+(closeSide==='R'?'左':'右')+(key==='ankle'?'足':'腕')+'</button>':''
 const items=piece.items.map(i=>'<p>'+i.source+' · '+i.fma+'<br>'+i.name+'</p>').join('')
 const count=piece.items.reduce((n,i)=>n+i.count/3,0)
 const text='<section class="platePanel studyPanel">'+studyTabs(key)+
   '<div class="heroRow"><h3>'+title+'</h3><button id="plateBtn" class="atlasLink">退出精细观察</button></div>'+
   '<div class="sliceBox">'+side+'<button id="studySolo" aria-pressed="'+(solo>=0)+'">'+(solo>=0?'回到原位':'单独观察')+'</button>'+
   '<button id="studyPrev" aria-label="上一个部件">‹</button><span>'+(members?members.indexOf(focus)+1:focus+1)+' / '+(members||pieces).length+'</span><button id="studyNext" aria-label="下一个部件">›</button></div>'+
   '<p class="note">'+(solo>=0?'已隐藏参照结构。':'金色为选中部件，点模型切换。')+partHint(key,piece)+' 位置与标注待复核。</p>'+
   breathControls(plate)+
   (key==='wrist'?muscleMenu(plate):key==='pulmonary'?lobeMenu(plate):'')+
   '<details class="partIds"><summary>'+piece.items.length+' 个部件 · '+count.toLocaleString('zh-CN')+' 个源三角面 · 来源</summary>'+
   (piece.source?'<p><a href="'+piece.source.url+'" target="_blank" rel="noreferrer">'+piece.source.label+' ↗</a></p>':'')+
   (zaPart(piece)||solo<0&&!plate.family&&zaStudy(key)?'<p>'+zaNotice+'</p>':'')+
   (piece.finger?'<p><a href="'+fingerSource.url+'" target="_blank" rel="noreferrer">'+fingerSource.label+' ↗</a></p>':'')+
   (piece.group==='腕骨'||piece.finger?'<p>显示时对每个源三角面平滑细分为 16 面。插值仅用于外观。</p>':'')+
   (piece.lobe?'<p>分支对照编号 · '+piece.lobe+'（仅用于切换视图）</p>':'')+
   (piece.parent?'<p>肺叶归属 · '+piece.parent+'（PART-OF 4.0）</p>':'')+items+'</details>'+
   [...groups].map(([group,rows])=>'<h4>'+group+'</h4><div class="tissues">'+rows.join('')+'</div>').join('')+'</section>'
 return {title,html:text}
}

// Avoid clipping the annotation against the mobile controls or the panel.
// The SVG leader is independent of the route label pool.
export function studyCallout(stage){
 const label=document.createElement('span')
 const path=document.createElementNS('http://www.w3.org/2000/svg','path')
 label.id='studyLabel';label.hidden=true
 path.id='studyLeader'
 path.style.stroke='var(--amber)'
 stage.querySelector('#leaders').append(path)
 const bar=document.createElement('div')
 bar.id='studyQuick';bar.hidden=true
 bar.setAttribute('role','group')
 bar.setAttribute('aria-label','精细观察快捷操作')
 for(const [id,name] of [['studyPrev','上一项'],['studySide','换侧'],['studySolo','单独看'],['studyNext','下一项'],['plateBtn','退出']]){
   const btn=document.createElement('button')
   btn.dataset.for=id;btn.textContent=name
   btn.onclick=()=>document.getElementById(id)?.click()
   bar.append(btn)
 }
 stage.append(label,bar)
 return (plate,side,point,w,h,avoid)=>{
   label.hidden=true
   path.removeAttribute('d')
   bar.hidden=!plate?.study||!point||document.body.classList.contains('projecting')
   if(!bar.hidden){
     bar.children[1].hidden=!studies[plate.study].bilateral
     const button=bar.children[2],text=plate.solo<0?'单独看':'回原位'
     if(button.textContent!==text)button.textContent=text
     if(bar.offsetHeight)avoid.push([bar.offsetLeft,bar.offsetTop,bar.offsetLeft+bar.offsetWidth,bar.offsetTop+bar.offsetHeight])
   }
   if(!plate?.study||!point||Math.abs(point.x)>1||Math.abs(point.y)>1)return
   const x=(1+point.x)*w/2,y=(1-point.y)*h/2
   label.textContent=studyLabel(plate,side)
   label.hidden=false
   const width=label.offsetWidth,height=label.offsetHeight
   for(const dy of [-60,54,-24,12,-96,98])for(const sign of [x>w/2?-1:1,x>w/2?1:-1]){
     const l=x+sign*Math.min(w*.11,68)-(sign<0?width:0),t=y+dy-height/2
     if(l<5||t<6||l+width>w-5||t+height>h-6||avoid.some(([a,b,c,d])=>l<c&&l+width>a&&t<d&&t+height>b))continue
     label.style.left=l+'px';label.style.top=t+'px'
     path.setAttribute('d','M'+x+' '+y+'m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M'+x+' '+y+'L'+(sign<0?l+width:l)+' '+(t+height/2))
     return
   }
   label.hidden=true
 }
}
