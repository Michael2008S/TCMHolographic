import {mountLinks} from './reference-links.js'
import * as T from 'three'

function triangle(geometry,face){
 if(!Number.isInteger(face)||face<0||face*3+2>=geometry.index.count)throw Error('网格面号无效')
 return new T.Triangle(...[0,1,2].map(j=>new T.Vector3().fromBufferAttribute(geometry.attributes.position,geometry.index.getX(face*3+j))))
}
export function resolveReference(item,mesh){
 const {face,weights}=item
 if(!Array.isArray(weights)||weights.length!==3||weights.some(w=>!Number.isFinite(w)||w< -1e-6||w>1.000001)||Math.abs(weights.reduce((s,w)=>s+w,0)-1)>1e-6)throw Error('重心权重无效')
 const tri=triangle(mesh.geometry,face)
 if(!tri.getArea())throw Error('退化面')
 const point=new T.Vector3().addScaledVector(tri.a,weights[0]).addScaledVector(tri.b,weights[1]).addScaledVector(tri.c,weights[2])
 const part=mesh.userData.ranges?.find(p=>p.start<=3*face&&p.start+p.count>3*face)
 return {point,part,normal:tri.getNormal(new T.Vector3())}
}
export function validateLibrary(data,stamp){
 if(data?.version!==1||data.stamp!==stamp||!Array.isArray(data.items)||data.items.length>4096)throw Error('模型版本或标志库格式不符')
 const ids=new Set()
 for(const item of data.items){
   if(typeof item.id!=='string'||!item.id||ids.has(item.id)||!['body','bones','muscles'].includes(item.layer)||
     typeof item.name!=='string'||!item.name.trim()||item.name.length>72||typeof item.basis!=='string'||item.basis.length>400||
     !['表面','骨性','肌腱参照','肌肉'].includes(item.kind)||item.kind==='骨性'&&item.layer!=='bones')throw Error('标志名称、类型或编号无效')
   ids.add(item.id)
 }
 return data.items
}
export function library({stamp,anchors,body,scene,load,canvas,camera,pose,render,save,cancelPick}){
 const el=id=>document.getElementById(id),message=text=>{el('refStatus').textContent=text}
 let items=[],selected=null,mode=null,token=0
 const marker=new T.Mesh(new T.SphereGeometry(.0024,16,10),new T.MeshBasicMaterial({color:0xff89e4,depthTest:false,transparent:true}))
 marker.visible=false;marker.renderOrder=20;scene.add(marker)
 async function resolve(item){
   const mesh=item.layer==='body'?body:(await load(item.layer)).children.find(m=>m.name===item.mesh)
   if(!mesh)throw Error('找不到部件')
   return resolveReference(item,mesh)
 }
 const links=mountLinks({scene,render,anchors,resolve})
 function list(id,drop){
   links.list(items,drop)
   el('refList').replaceChildren(new Option('新增标志',''),...items.map(r=>new Option(r.name+' · '+r.kind,r.id)))
   el('refList').value=id||''
 }
 function show(item,result){
   selected=item
   marker.visible=!!result
   if(result){
     const {point,part}=result
     marker.position.copy(point)
     message([point.x>.000004?'左':point.x<-.000004?'右':'中',part?.name||'体表',part?.source,part?.fma,'面 '+item.face].filter(Boolean).join(' · '))
   }else message('请选择图层并在模型上取点。')
   render()
 }
 function cancel(){
   mode=null;token++;el('refPick').textContent='模型取点'
 }
 el('refList').onchange=async()=>{
   cancel()
   const rev=token,item=items.find(r=>r.id===el('refList').value)
   el('refName').value=item?.name||''
   el('refBasis').value=item?.basis||''
   el('refKind').value=item?.kind||'表面'
   el('refLayer').value=item?.layer||'body'
   show(null)
   if(item){
     const result=await resolve(item)
     if(rev!==token)return
     show({...item},result)
     pose(result.point,.18,result.normal)
   }
 }
 el('refLayer').onchange=cancel
 el('refPick').onclick=async()=>{
   if(mode){cancel();return}
   cancelPick()
   const rev=++token,layer=el('refLayer').value
   try{
     if(layer!=='body'){
       const slider=el(layer)
       slider.value='72'
       await slider.oninput()
     }
     const meshes=layer==='body'?[body]:(await load(layer)).children
     if(rev!==token)return
     mode={layer,meshes}
     el('refPick').textContent='取消取点';message('点击目标表面。不会移动穴位。')
   }catch{message('图层加载失败')}
 }
 canvas.addEventListener('pointerdown',event=>{
   if(!mode)return
   event.stopImmediatePropagation()
   const r=canvas.getBoundingClientRect(),ray=new T.Raycaster()
   ray.setFromCamera({x:2*(event.clientX-r.left)/r.width-1,y:1-2*(event.clientY-r.top)/r.height},camera)
   const hit=ray.intersectObjects(mode.meshes,false)[0]
   if(!hit){message('未命中当前图层，请重新选择。');return}
   const weights=triangle(hit.object.geometry,hit.faceIndex).getBarycoord(hit.point,new T.Vector3())?.toArray()
   if(!weights)return
   const item={id:el('refList').value||crypto.randomUUID(),mesh:hit.object.name,layer:mode.layer,face:hit.faceIndex,weights}
   if(item.layer==='bones')el('refKind').value='骨性'
   else if(item.layer==='muscles')el('refKind').value='肌肉'
   else el('refKind').value='表面'
   cancel();show(item,resolveReference(item,hit.object))
 },true)
 el('refSave').onclick=()=>{
   if(!selected){message('请先取点');return}
   const item={...selected,kind:el('refKind').value,name:el('refName').value.trim(),basis:el('refBasis').value.trim()}
   const next=[...items.filter(r=>r.id!==item.id),item]
   try{
     validateLibrary({version:1,stamp,items:next},stamp)
     items=next;selected=item;list(item.id,item.id);message('已暂存 '+items.length+' 项，关闭页面前请导出。')
   }catch(e){message(e.message)}
 }
 el('refRemove').onclick=()=>{
   items=items.filter(r=>r.id!==el('refList').value)
   list(null,el('refList').value);el('refList').onchange()
 }
 el('refExport').onclick=()=>save({version:1,stamp,items,links:links.export()},'landmarks')
 el('refImport').onchange=async e=>{
   const file=e.target.files[0]
   if(!file)return
   try{
     const data=JSON.parse(await file.text())
     const incoming=validateLibrary(data,stamp)
     for(const item of incoming)await resolve(item)
     const merged=new Map(items.map(r=>[r.id,r]))
     for(const r of incoming){
       if(merged.has(r.id)&&JSON.stringify(r)!==JSON.stringify(merged.get(r.id)))throw Error('标志编号冲突，未合并')
       merged.set(r.id,r)
     }
     await links.merge([...merged.values()],data.links)
     items=[...merged.values()]
     list();el('refList').onchange();message('当前 '+items.length+' 项')
   }catch(error){message('未导入 · '+error.message)}
   e.target.value=''
 }
 list()
 return {reset(){cancel();marker.visible=false;render()},current:links.current}
}
