// Conceptual relationships only. Keys refer to optional anatomy for orientation.
export const organs=[
 ['肝','木','胆','LR','GB','liver','gall','#78e0a9'],
 ['心','火','小肠','HT','SI','heart','small','#ff998b'],
 ['脾','土','胃','SP','ST','spleen','digestive','#f4c779'],
 ['肺','金','大肠','LU','LI','lungs','colon','#dae9f2'],
 ['肾','水','膀胱','KI','BL','kidneys','bladder','#84c4ff'],
 ['心包','','三焦','PC','TE',null,null,'#dea5ec']
]
export const modes=['相生','相克','表里']
export function relation(kind,i){
 const a=organs[i],b=kind===2?a:organs[(i+1+kind)%5]
 return {
  first:a[0]+a[1],last:kind===2?a[2]:b[0]+b[1],
  labels:[a[0],kind===2?a[2]:b[0]],
  targets:[a[5],kind===2?a[6]:b[5]].filter(Boolean),
  colors:[a[7],kind===2?'#ffbf8a':b[7]],
  meridians:[a[3],kind===2?a[4]:b[3]],
  verb:['生','克','与'][kind]
 }
}
export function matchRelation(q){
 const term=q.replace(/[\s，。？]/g,'')
 if(!/五[行脏藏]|六腑|脏腑|表里|相生|相克|[木火土金水肝心脾肺肾][生克]|(?:谁|什么)[生克][木火土金水肝心脾肺肾]|生我|克我/.test(term))return null
 let index=organs.findIndex(([name,element,pair])=>term.startsWith(name)||term.startsWith(pair)||element&&term.startsWith(element))
 if(/心包|三焦/.test(term))index=5
 else if(index<0)index=organs.slice(0,5).findIndex(([name,element,pair])=>term.includes(name)||term.includes(element)||term.includes(pair))
 const kind=index===5||/表里|六腑|脏腑/.test(term)?2:term.includes('克')?1:0
 if(index>=0&&kind!==2&&/谁[生克]|什么[生克]/.test(term))index=(index+4-kind)%5
 return {kind,index:Math.max(index,0)}
}
export function panel(kind,i,auto){
 const r=relation(kind,i),pair=kind===2
 let chart=''
 if(pair){
   chart='<div class="pairGrid">'+organs.map(([name,el,fu],n)=>'<button data-node="'+n+'" aria-pressed="'+(n===i)+'">'+name+'　↔　'+fu+'</button>').join('')+'</div>'
 }else{
   const ring=organs.slice(0,5)
   const points=ring.map((o,n)=>[160+110*Math.sin(n*2*Math.PI/5),126-98*Math.cos(n*2*Math.PI/5)])
   let edges='',nodes=''
   ring.forEach(([name,el,,,,,,c],n)=>{
     const [x,y]=points[n],next=(n+1+kind)%5,[u,v]=points[next]
     const theta=Math.atan2(v-y,u-x)
     const dx=Math.cos(theta),dy=Math.sin(theta)
     const s=n===i
     edges+='<path class="'+(s?'hot':'')+'" d="M'+(x+dx*30)+' '+(y+dy*30)+'L'+(u-dx*33)+' '+(v-dy*33)+'" marker-end="url(#'+(s?'goHot':'goDim')+')"/>'
     nodes+='<button style="left:'+x/3.2+'%;top:'+y/2.4+'%;--phase:'+c+'" aria-label="'+name+el+'" aria-pressed="'+s+'" data-node="'+n+'"><b>'+name+'</b><small>'+el+'</small></button>'
   })
   chart='<div class="wheel"><svg viewBox="0 0 320 240" aria-hidden="true"><defs>'+['Hot','Dim'].map((key,j)=>'<marker id="go'+key+'" markerWidth="7" markerHeight="8" refX="6" refY="4" orient="auto"><polygon points="0 1,6 4,0 7" fill="'+(j?'#4f707a':'#ffe3ae')+'"/></marker>').join('')+'</defs>'+edges+'</svg>'+nodes+'</div>'
 }
 const desc=!r.targets.length?'心包与三焦在本课只展示传统表里关系，未匹配独立解剖结构。':pair?'切换脏腑配对，可从下方进入对应的两条经脉。':'选择一个五行节点。箭头表示传统理论中的'+(kind?'制约':'资生')+'关系，人体只作位置对照。'
 return '<div class="tabs">'+modes.map((s,n)=>'<button data-kind="'+n+'" class="'+(kind===n?'selected':'')+'">'+s+'</button>').join('')+'</div>'+chart+
 '<div class="heroRow"><h3><span style="color:'+r.colors[0]+'">'+r.first+'</span><small>'+(pair?'↔':r.verb)+'</small><span style="color:'+r.colors[1]+'">'+r.last+'</span></h3><button id="cycle" aria-pressed="'+auto+'">'+(auto?'暂停轮播':'依次演示')+'</button></div>'+
 '<p class="note">'+desc+'</p><div class="routeBar bottom">'+r.meridians.map((id,j)=>'<button data-channel="'+id+'">'+r.labels[j]+'经 · '+id+' →</button>').join('')+'</div>'
}
export const info='<p>本页按照中医五行与脏腑表里理论编排。图中的脏腑概念与同名解剖组织含义不同，色彩与轮播时间没有生理量纲。肺为估算轮廓，胃与食管合并展示。</p>'+
 '<article><a href="https://www.hbucm.edu.cn/zhouaf/info/1018/1020.htm" target="_blank" rel="noreferrer">湖北中医药大学 · 五脏相关的理论基础及其指导意义</a></article>'+
 '<article><a href="https://xyw.njucm.edu.cn/_t168/2022/0302/c2352a96201/page.htm" target="_blank" rel="noreferrer">南京中医药大学 · 五行生克顺序</a></article>'+
 '<article><a href="https://jxjyxb.bucm.edu.cn/BZYAttachs/courseware/zhenjiuxue/a1/a1_4.htm" target="_blank" rel="noreferrer">北京中医药大学 · 脏腑表里与经脉</a></article>'
