import {series} from './topicBook.js'
import {nodes,pathBetween} from './graph.js'
export const interests=['LU','LI','ST','SP','HT','SI','BL','KI','PC','TE','GB','LR','CV','GV','heartSpleen','heartCase','liverCase','reverse','stomachCase','fireCase','yangCase','jgt','xys','sjzt']
export const pinKey='guanluo.library.v1.map'
export function cleanPins(value){
 if(!Array.isArray(value)||value.length>6||value.some(id=>!interests.includes(id)&&!(typeof id==='string'&&Object.hasOwn(series,id))))throw Error('探索主题不兼容')
 return [...new Set(value)]
}
export function pins(){
 try{return cleanPins(JSON.parse(localStorage.getItem(pinKey)||'[]'))}catch{return []}
}
const label=id=>nodes.get(id).name.replace(/^[手足]../,'')
export function trailPage(stars){
 const selected=pins(),seeds=selected.filter(id=>interests.includes(id))
 const known={lu:'LU',hands:'LI',routes:'ST',breath:'LU',feet:'KI',middle:'GV',eyes:'BL',heart:'HT',arm:'SI',qi:'LU'}
 const tips=[...new Set(stars.map(id=>known[id]))].filter(id=>id&&!seeds.includes(id))
 const choose=id=>`<button data-pin="${id}" aria-pressed="${selected.includes(id)}">${series[id]||nodes.get(id).name}</button>`
 const hub=seeds[0]
 let map='<p>从下面选择一个主题作为中心。再点其他感兴趣的主题，可查看图谱里的联系。最多保留六个，随时可取消。</p>'
 if(hub){
   const links=interests.filter(id=>id!==hub).map(id=>({id,steps:pathBetween(hub,id).length})).filter(x=>x.steps)
   const nearest=links.filter(x=>!seeds.includes(x.id)).sort((a,b)=>a.steps-b.steps)
   const ring=[...seeds.slice(1),...nearest.map(x=>x.id)].slice(0,5)
   const arc=(i)=>[50+33*Math.sin(i*Math.PI*2/ring.length),50-33*Math.cos(i*Math.PI*2/ring.length)]
   let lines='',buttons=''
   ring.forEach((id,i)=>{
     const [x,y]=arc(i)
     const count=links.find(v=>v.id===id)?.steps
     if(count)lines+=`<line x1="50" y1="50" x2="${x}" y2="${y}"/>`
     buttons+=`<button data-dest="${id}" style="left:${x}%;top:${y}%" class="${seeds.includes(id)?'chosen':''}">${label(id)}<small>${count?count+' 步关联':'独立主题'}</small></button>`
   })
   map=`<div id="trail"><svg viewBox="0 0 100 100" aria-hidden="true">${lines}</svg>${buttons}<button data-open="${hub}" class="core">${label(hub)}<small>进入主题</small></button></div>
   <p>金色为自选，青色为按图谱最短路径补充的主题。点外围查看路径和出处，连线不表示因果关系。</p>
   <div class="links">${seeds.slice(1).map(id=>`<button data-center="${id}">以${label(id)}为中心</button>`).join('')}<button id="clearMap">清空兴趣</button></div>`
 }
 return `<h3>我的兴趣关联 · ${selected.length} / 6</h3>${map}
 ${!hub&&selected.length?'<button id="clearMap">清空兴趣</button>':''}
 ${tips.length?'<h3>从收藏的问题出发</h3><div class="links">'+tips.map(choose).join('')+'</div>':''}
 <h3>选择兴趣</h3><div class="links" id="interests">${[...interests,...Object.keys(series)].map(choose).join('')}</div>
 <p>自选主题会用于首页「今日科普」，只保存在本机，随收藏备份。不记录对话、录音或搜索历史。</p><p role="status" id="mapNotice"></p>`
}
export function updateTrail(b,show,explore,open){
 const selected=pins()
 const {pin,dest,center}=b.dataset
 const hub=selected.find(id=>interests.includes(id))
 if(dest)return hub&&pathBetween(hub,dest).length?explore(hub,dest):open(dest)
 let next
 if(b.id==='clearMap')next=[]
 else if(center)next=[center,...selected.filter(i=>i!==center)]
 else if(pin)next=selected.includes(pin)?selected.filter(i=>i!==pin):[...selected,pin]
 if(!next)return
 try{localStorage.setItem(pinKey,JSON.stringify(cleanPins(next)))}
 catch{document.getElementById('mapNotice').textContent=next.length>6?'最多六项，请先取消一个主题。':'本机存储不可用。';return}
 window.dispatchEvent(new Event('guanluo:interests'))
 show('trail')
 if(pin){
   const button=document.querySelector('#interests [data-pin="'+pin+'"]')
   button?.focus({preventScroll:true})
   button?.scrollIntoView({block:'center'})
 }
}
