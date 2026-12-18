// Keep the identity and order of required frames out of the model's hands.
// A compact local model only needs to choose valid shot settings by key.
const select=items=>({type:typeof items[0]==='number'?'integer':'string',enum:items})
const object=properties=>({type:'object',properties,required:Object.keys(properties),additionalProperties:false})
const timings={
 fork:[10,12,15],route:[10,12,15,18],organ:[5,6,8,10],slice:[5,6,8,10],point:[4,5,6,8]
}
const views=['auto','front','rear','side'],axes=['x','y','z']
function camera(kind){
 const properties={seconds:select(timings[kind])}
 if(kind==='organ')properties.view=select(views)
 if(kind==='slice')properties.axis=select(axes)
 return object(properties)
}
export function shotSchema(keys,choices){
 const frames=keys.map((key,i)=>['s'+i,camera(key.split(':')[0])])
 const more=keys.length<6?choices.slice(keys.length).map(c=>c.index):[]
 if(more.length)frames.push(['extra',object({index:select([-1,...more]),after:select(keys.map((_,i)=>i))})])
 const format=object(Object.fromEntries(frames))
 const options=choices.map(({index,name,required})=>[required?'s'+index:index,name])
 const messages=[
   {role:'system',content:'为人体科普短片选择镜头参数。只按要求返回 JSON。s0 起为必选，循行留足时间。view 为观察角度。axis 的 x、y、z 依次表示矢状、横断、冠状。若有 extra，可选一个编号紧接在 after 对应的必选镜头之后，不需要时 index 选 -1。不重复已有内容。'},
   {role:'user',content:JSON.stringify({options,format})}
 ]
 return {format,messages}
}
function check(spec,value){
 if(spec.enum){
   if(!spec.enum.includes(value))throw Error('setting')
   return
 }
 if(!value||Array.isArray(value)||typeof value!=='object'||Object.keys(value).length!==spec.required.length)throw Error('fields')
 for(const name of spec.required){
   if(!Object.hasOwn(value,name))throw Error('missing')
   check(spec.properties[name],value[name])
 }
}
export function fromSettings(format,keys,settings){
 check(format,settings)
 const shots=keys.map((_,index)=>({index,...settings['s'+index]}))
 const extra=settings.extra
 if(extra&&extra.index!==-1)shots.splice(extra.after+1,0,{index:extra.index,seconds:6})
 return shots
}
