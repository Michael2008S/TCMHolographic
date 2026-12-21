import {word} from './timeWords.js'
import {studyText} from './studyLanguages.js'
import {breathControls} from './studyMotion.js'
import {lobeMenu} from './lungLobes.js'
import {muscleMenu,familyMembers,familyColor} from './handMuscles.js'
import {zaNotice,zaStudy,zaPart} from './zaParts.js'
import {studies,studyLabel,partHint,fingerSource} from './detailAtlas.js'

export function studyTabs(key){
 const tabs=Object.entries(studies).map(([id,d])=>'<button data-study="'+id+'" aria-pressed="'+(key===id)+'">'+d.title+'</button>').join('')
 return '<div class="studyTabs" role="group" aria-label="精细观察"><b>精细观察</b>'+tabs+'<button id="fieldOpen" aria-haspopup="dialog">全身分层</button></div>'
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
   '<div class="studyPager"><button id="studyPrev" aria-label="上一个部件">‹</button><span>'+(members?members.indexOf(focus)+1:focus+1)+' / '+(members||pieces).length+'</span><button id="studyNext" aria-label="下一个部件">›</button></div></div>'+
   '<p class="note">'+(solo>=0?'已隐藏参照结构。':'金色为选中部件，点模型切换。')+partHint(key,piece)+' 位置与标注待复核。</p>'+
   (['cage','pulmonary','cardiac'].includes(key)?'<button class="atlasLink" id="motionLesson" aria-haspopup="dialog">'+
      (key==='cardiac'?word('试读 · 二尖瓣何时打开？','Try · Mitral valve cycle'):key==='cage'?word('试读 · 膈肌的穹顶往哪儿走？','Try · Diaphragm motion'):word('试读 · 左肺上叶怎样变化？','Try · Left upper lobe'))+'</button>':'')+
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
     const button=bar.children[2],text=studyText(plate.solo<0?'单独看':'回原位')
     if(button.textContent!==text)button.textContent=text
     if(bar.offsetHeight){
       // The portrait bar is horizontally centered by a CSS transform.
       // offsetLeft measures the untransformed box and misses its left half.
       const r=bar.getBoundingClientRect(),s=stage.getBoundingClientRect()
       avoid.push([r.left-s.left-4,r.top-s.top-4,r.right-s.left+4,r.bottom-s.top+4])
     }
   }
   if(!plate?.study||!point||Math.abs(point.x)>1||Math.abs(point.y)>1)return
   const x=(1+point.x)*w/2,y=(1-point.y)*h/2
   label.textContent=studyText(studyLabel(plate,side))
   label.hidden=false
   const width=label.offsetWidth,height=label.offsetHeight
   function place(l,t){
     if(l<5||t<6||l+width>w-5||t+height>h-6||avoid.some(([a,b,c,d])=>l<c&&l+width>a&&t<d&&t+height>b))return false
     const endX=Math.max(l,Math.min(l+width,x)),endY=Math.max(t,Math.min(t+height,y))
     if(Math.hypot(x-endX,y-endY)<14)return false
     label.style.left=l+'px';label.style.top=t+'px'
     path.setAttribute('d','M'+x+' '+y+'m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0M'+x+' '+y+'L'+endX+' '+endY)
     return true
   }
   for(const dy of [-60,54,-24,12,-96,98])for(const sign of [x>w/2?-1:1,x>w/2?1:-1]){
     if(place(x+sign*Math.min(w*.11,68)-(sign<0?width:0),y+dy-height/2))return
   }
   // Long translated names may only fit above or below the selection.
   for(const top of [y-height-24,y+24,...avoid.flatMap(b=>[b[3]+4,b[1]-height-4])]){
     for(const left of [x-width/2,6,w-width-6,...avoid.flatMap(b=>[b[2]+4,b[0]-width-4])])if(place(left,top))return
   }
   label.hidden=true
 }
}
