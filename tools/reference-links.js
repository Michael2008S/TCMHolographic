import * as T from 'three'
const el=id=>document.getElementById(id)
export function association(point,markers){
 if(!point||point.method==='proxy'||![1,2].includes(markers.length))throw Error('需要可复核的穴位与参照点')
 for(const {item,result} of markers){
   if(!item.basis.trim())throw Error('请先补充参照依据')
   if(markers.length===1?item.kind!=='骨性'||item.layer!=='bones':item.kind!=='肌腱参照')throw Error('选择一个骨性标志或两个肌腱参照点')
   if(point.side!=='M'&&result.point.x*(point.side==='L'?1:-1)<-.000004)throw Error('参照点与穴位侧别不符')
 }
 const origin=new T.Vector3(...point.surface),ends=markers.map(m=>m.result.point)
 if(ends.length===2&&ends[0].distanceTo(ends[1])<.00001)throw Error('肌腱参照线的两个端点不能重合')
 const closest=ends.length===1?ends[0]:new T.Line3(...ends).closestPointToPoint(origin,true,new T.Vector3())
 return {origin,closest,ends,mm:origin.distanceTo(closest)*1000}
}
export function mountLinks({scene,render,anchors,resolve}){
 let links=[],items=[],current,revision=0
 const lines=new T.Group()
 scene.add(lines)
 const msg=s=>{el('assocInfo').textContent=s}
 function clear(){
   revision++
   for(const m of lines.children){m.geometry.dispose();m.material.dispose()}
   lines.clear();msg('');render()
 }
 function draw(points,color){
   const line=new T.Line(new T.BufferGeometry().setFromPoints(points),new T.LineBasicMaterial({color,depthTest:false,transparent:true}))
   line.renderOrder=22;lines.add(line)
 }
 async function evaluate(link,list=items,point=anchors.find(a=>a.key===link.key)){
   if(!Array.isArray(link.refs))throw Error('关联格式错误')
   const markers=await Promise.all(link.refs.map(async id=>{
     const item=list.find(x=>x.id===id)
     if(!item)throw Error('参照标志不存在')
     return {item,result:await resolve(item)}
   }))
   return {...association(point,markers),markers}
 }
 const title=link=>link.refs.map(id=>items.find(x=>x.id===id)?.name).join(' — ')
 function refresh(){
   clear()
   el('assoc').hidden=!current||current.method==='proxy'
   const list=links.filter(l=>l.key===current?.key)
   el('assocList').replaceChildren(...list.map((l,i)=>new Option(title(l),i)))
   el('assocRemove').disabled=!list.length
   el('assocList').onchange=async()=>{
     clear()
     const rev=revision,link=list[el('assocList').value]
     if(!link)return
     try{
       const data=await evaluate(link,items,current)
       if(rev!==revision)return
       if(data.ends.length===2)draw(data.ends,0xff8a56)
       draw([data.origin,data.closest],0x73f9ed)
       msg(current.key+' · '+(data.ends.length===2?'人工肌腱参照线':'骨性参照')+' · '+data.mm.toFixed(2)+' 模型毫米 · 待复核 · '+data.markers.map(m=>m.item.basis).join(' / '))
       render()
     }catch(e){if(rev===revision)msg(e.message)}
   }
   el('assocRemove').onclick=()=>{
     links=links.filter(l=>l!==list[el('assocList').value]);refresh()
   }
   if(list.length)el('assocList').onchange()
 }
 el('associate').onclick=async()=>{
   const link={key:current.key,refs:[el('refList').value]}
   if(el('refEnd').value)link.refs.push(el('refEnd').value)
   const rev=revision
   try{
     await evaluate(link)
     if(rev!==revision)return
     links=[link,...links.filter(l=>l.key!==link.key||JSON.stringify(l.refs)!==JSON.stringify(link.refs))]
     refresh()
   }catch(e){msg(e.message)}
 }
 return {
   current(point){current=point;refresh()},
   list(next,drop){
     items=next
     if(drop)links=links.filter(l=>!l.refs.includes(drop))
     el('refEnd').replaceChildren(new Option('骨性单点（或选择肌腱终点）',''),...items.filter(i=>i.kind==='肌腱参照').map(i=>new Option(i.name,i.id)))
     refresh()
   },
   async merge(next,incoming=[]){
     if(!Array.isArray(incoming)||incoming.length>8192)throw Error('关联数量异常')
     const combined=new Map()
     for(const l of [...links,...incoming]){
       await evaluate(l,next)
       combined.set(JSON.stringify([l.key,l.refs]),{key:l.key,refs:l.refs})
     }
     links=[...combined.values()]
   },
   export(){return links}
 }
}
