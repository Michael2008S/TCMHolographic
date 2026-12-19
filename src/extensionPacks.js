import {checkedPlan,shotKey} from './shotOptions.js'
import {catalog} from './structures.js'
import {translationBase} from './phrases.js'

export const packageKey='guanluo.extensions.v1'
export const limit=512*1024
export const kinds={story:'科普分镜',resource:'补充资料',locale:'翻译',palette:'视觉主题',model:'三维模型'}
export const licenses=['CC-BY-4.0','CC0-1.0','Apache-2.0','MIT']
const safe=(value,n)=>typeof value==='string'&&value.length<=n&&value.trim().length>0&&
 !/[<>&\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value)
function must(ok,message='字段或内容不合法'){if(!ok)throw Error(message)}
function fields(value,allowed,required=allowed){
 must(value&&typeof value==='object'&&!Array.isArray(value)&&Object.keys(value).every(k=>allowed.includes(k))&&
   required.every(k=>Object.hasOwn(value,k)),'扩展包缺少必填项或含有未知字段')
}
const between=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
const validateColor=s=>typeof s==='string'&&/^#[a-f0-9]{6}$/i.test(s)
function readable(hex){
 if(!validateColor(hex))return false
 const rgb=hex.slice(1).match(/../g).map(x=>parseInt(x,16)/255).map(x=>x<.04045?x/12.92:((x+.055)/1.055)**2.4)
 const l=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722
 return l>.48
}
function stepList(list){
 must(Array.isArray(list)&&between(list.length,1,6),'需要一至六镜')
 for(const s of list){
   fields(s,['key','seconds','view','axis','note'],['key','seconds'])
   must(typeof s.key==='string'&&(!Object.hasOwn(s,'note')||safe(s.note,100)),'请检查镜头编号和作者说明')
   must(!Object.hasOwn(s,'view')||/^(organ|part):/.test(s.key),'只有器官或结构可以指定观察方向')
   must(!Object.hasOwn(s,'axis')||s.key.startsWith('slice:'),'只有剖面可以指定切入方向')
 }
 const keys=list.map(s=>s.key)
 try{return checkedPlan(keys,list.map(({seconds,view,axis},index)=>({index,seconds,view,axis})))}
 catch{throw Error('请检查镜头、时长（4 至 20 秒）和方向')}
}
export const storySteps=p=>stepList(p.data.scenes)
export function fromStep(s){
 return {key:shotKey(s),seconds:Math.min(20,s.seconds??(s.kind==='route'?10:7)),...(s.view?{view:s.view}:{}),...(s.axis?{axis:s.axis}:{})}
}
const checkModel=data=>{
 fields(data,['vertices','triangles','color','anchor'])
 must(catalog.some(row=>row[0]===data.anchor)&&validateColor(data.color),'模型须绑定内置结构并提供十六进制颜色')
 const {vertices,triangles}=data
 must(Array.isArray(vertices)&&between(vertices.length,3,6000)&&vertices.every(p=>Array.isArray(p)&&p.length===3&&p.every(n=>Number.isFinite(n)&&Math.abs(n)<=2)),'顶点超限或包含无效坐标')
 must(Array.isArray(triangles)&&between(triangles.length,1,10000)&&triangles.every(t=>{
   if(!Array.isArray(t)||t.length!==3||!t.every(i=>between(i,0,vertices.length-1)))return false
   const [p,q,r]=t.map(i=>vertices[i])
   const [a,b,c]=p.map((n,i)=>q[i]-n),[x,y,z]=p.map((n,i)=>r[i]-n)
   return Math.hypot(b*z-c*y,c*x-a*z,a*y-b*x)>1e-9
 }),'三角形退化、索引越界或规模超限')
}
export function validatePack(p){
 fields(p,['format','api','requires','kind','id','version','title','author','license','source','data'])
 must(p.format==='guanluo-pack'&&p.api===1&&p.requires==='3.0','仅支持 guanluo-pack v1，目标为观络 3.0')
 must(typeof p.kind==='string'&&Object.hasOwn(kinds,p.kind),'不支持的扩展类型')
 must(typeof p.id==='string'&&/^[a-z][a-z0-9-]{1,47}$/.test(p.id)&&!['constructor','prototype'].includes(p.id),'编号须为 2 至 48 位小写英文、数字或短横线')
 must(typeof p.version==='string'&&/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(p.version),'版本须为三段数字')
 must(safe(p.title,50)&&safe(p.author,70)&&safe(p.source,210),'请注明名称、作者和资料来源，勿填写代码或控制字符')
 must(licenses.includes(p.license),'不支持的授权标识')
 const d=p.data
 switch(p.kind){
   case 'story':
     fields(d,['scenes']);storySteps(p)
     break
   case 'resource':
     fields(d,['entries'])
     must(Array.isArray(d.entries)&&between(d.entries.length,1,40),'补充资料数量为 1 至 40 条')
     for(const item of d.entries){
       fields(item,['name','text','source','key'])
       must(safe(item.name,36)&&safe(item.text,360)&&safe(item.source,150),'请核对补充资料和出处')
       stepList([{key:item.key,seconds:8}])
     }
     break
   case 'locale':
     fields(d,['language','strings'])
     must(typeof d.language==='string'&&/^[a-z]{2,3}(?:-[A-Z][a-z]{3})?(?:-[A-Z]{2})?$/.test(d.language)&&!['zh-CN','en'].includes(d.language),'语言代码无效或与内置语言重复')
     fields(d.strings,Object.keys(translationBase),['home','journeys','saved','topics','language'])
     must(Object.values(d.strings).every(v=>safe(v,50)),'翻译含非法字符或过长')
     break
   case 'palette':
     fields(d,['accent','highlight'])
     must([d.accent,d.highlight].every(readable),'深色背景的强调色需要足够的亮度')
     break
   case 'model':checkModel(d);break
 }
 must(new TextEncoder().encode(JSON.stringify(p)).length<=limit,'文件不得超过 512 KiB')
 return p
}
export function parsePack(raw){
 must(typeof raw==='string'&&raw.length<=limit,'文件过大')
 let pack
 try{pack=JSON.parse(raw)}catch{throw Error('无法读取 JSON 扩展包')}
 return validatePack(pack)
}
export function readPacks(store=localStorage){
 const all=JSON.parse(store.getItem(packageKey)||'[]')
 must(Array.isArray(all)&&all.length<=12,'本地扩展目录损坏')
 const ids=new Set(),langs=new Set()
 for(const item of all){
   fields(item,['enabled','pack'])
   const p=validatePack(item.pack)
   must(!ids.has(p.id)&&typeof item.enabled==='boolean','目录中存在重复编号或未知开关')
   ids.add(p.id)
   if(p.kind==='locale'){
     must(!langs.has(p.data.language),'目录中已有同名语言')
     langs.add(p.data.language)
   }
 }
 return all
}
export function enabledPacks(){
 try{return readPacks().filter(s=>s.enabled).map(s=>s.pack)}catch{return []}
}
export function changePack(command,id,pack,store=localStorage){
 const items=readPacks(store),index=items.findIndex(item=>item.pack.id===id)
 if(command==='install'){
   const p=validatePack(pack)
   must(p.id===id&&index<0&&items.length<12,'编号已存在或已满 12 个包。请先移除旧包。')
   must(p.kind!=='locale'||!items.some(item=>item.pack.kind==='locale'&&item.pack.data.language===p.data.language),'该语言已经安装')
   items.push({enabled:true,pack:p})
 }else{
   must(index>=0,'扩展不存在')
   if(command==='remove')items.splice(index,1)
   else if(command==='toggle')items[index].enabled=!items[index].enabled
   else throw Error('不支持此操作')
 }
 if(items.length)store.setItem(packageKey,JSON.stringify(items))
 else store.removeItem(packageKey)
 return items
}
