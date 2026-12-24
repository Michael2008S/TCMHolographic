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
import {checkedSeason} from './passageAnchor.js'
function stepList(list){
 must(Array.isArray(list)&&between(list.length,1,6),'需要一至六镜')
 for(const s of list){
   fields(s,['key','seconds','view','axis','note','own','citation','paraphrase','start','peer','origin','pauseAt','uid'],['key','seconds'])
   must(typeof s.key==='string'&&(!Object.hasOwn(s,'note')||safe(s.note,100)),'请检查镜头编号和作者说明')
   if(Object.hasOwn(s,'own'))must(s.own===true&&!!s.note,'作者复述须包含文字')
   if(Object.hasOwn(s,'uid'))must(typeof s.uid==='string'&&/^[0-9a-f]{24}$/.test(s.uid),'镜头标识无效')
   if(s.key.startsWith('reading:'))must(s.key==='reading:'+s.citation&&/^t1(h[01]|d[012])$/.test(s.citation)&&between(s.seconds,4,20),'请核对文字镜头')
   if(Object.hasOwn(s,'pauseAt'))must(between(s.pauseAt,0,1000),'无效暂停位置')
   if(Object.hasOwn(s,'origin')){
     const p=checkedSeason(s.origin)
     must(p.section==='opening'&&p.anchor==='opening-'+s.citation?.slice(1)&&(s.key==='topic:season.'+s.citation.slice(1)+'.'+p.step||p.term!==null&&p.at===0&&s.key==='topic:term.'+p.term+'.0'),'请核对原文来路')
   }
   if(Object.hasOwn(s,'peer'))must(s.peer===true&&!s.start,'对照镜与起点不能相同')
   if(Object.hasOwn(s,'start'))must(s.start===true,'请检查起点')
   if(Object.hasOwn(s,'citation'))must(typeof s.citation==='string'&&/^(w0b|w[01]|s[0-3]|h([0-9]|1[01])|t1(h[01]|d[012])|g(22|25|28|31|34|37)[01])$/.test(s.citation),'引用已失效')
   if(Object.hasOwn(s,'paraphrase'))must(Object.hasOwn(s,'citation')&&safe(s.paraphrase,160),'请核对引用与白话')
   must(!Object.hasOwn(s,'view')||/^(organ|part):/.test(s.key),'只有器官或结构可以指定观察方向')
   must(!Object.hasOwn(s,'axis')||s.key.startsWith('slice:'),'只有剖面可以指定切入方向')
 }
 const ids=list.map(s=>s.uid).filter(Boolean)
 must(new Set(ids).size===ids.length,'重复镜头标识')
 must(list.filter(s=>s.pauseAt!=null).length<=1,'只能记录一处暂停')
 must(list.filter(s=>s.start).length<=1,'只能指定一个起点')
 must(list.filter(s=>s.peer).length<=Number(list.some(s=>s.start)),'请选择一个起点和一个对照端')
 if(list.some(s=>s.key.startsWith('reading:')))return list.map(s=>s.key.startsWith('reading:')?
   {kind:'reading',id:s.citation,seconds:s.seconds}:modelSteps([s])[0])
 return modelSteps(list)
}
function modelSteps(list){
 const keys=list.map(s=>s.key)
 try{return checkedPlan(keys,list.map(({seconds,view,axis},index)=>({index,seconds,view,axis})))}
 catch{throw Error('请检查镜头、时长（4 至 20 秒）和方向')}
}
export const storySteps=p=>stepList(p.data.scenes)
export function fromStep(s){
 if(s.seconds>20)throw Error('单镜超过 20 秒，请先选择分段或缩短。')
 return {key:shotKey(s),seconds:s.seconds??(s.kind==='route'?10:7),...(s.view?{view:s.view}:{}),...(s.axis?{axis:s.axis}:{})}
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
 must(p.format==='guanluo-pack'&&p.api===1&&p.requires==='3.0','仅支持 guanluo-pack v1，格式基线为观络 3.0，具体镜头另行核对')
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
 must(typeof raw==='string'&&raw.length<=limit&&new TextEncoder().encode(raw).length<=limit,'文件过大')
 let pack
 try{pack=JSON.parse(raw)}catch{throw Error('无法读取 JSON 扩展包')}
 return validatePack(pack)
}
export function checkUpgrade(before,after){
 const a=validatePack(before),b=validatePack(after)
 must(a.id===b.id&&a.kind===b.kind,'升级须使用相同编号与扩展类型。')
 must(a.kind!=='locale'||a.data.language===b.data.language,'不能更换原翻译包的语言。')
 const left=a.version.split('.').map(Number),right=b.version.split('.').map(Number)
 const diff=right.findIndex((n,i)=>n!==left[i])
 must(diff!==-1&&right[diff]>left[diff],'同编号仅支持升级到更高版本。')
}
export function readPacks(store=localStorage){
 const all=JSON.parse(store.getItem(packageKey)??'[]')
 must(Array.isArray(all)&&all.length<=12,'本地扩展目录损坏')
 const ids=new Set(),langs=new Set()
 for(const item of all){
   fields(item,['enabled','pack','previous'],['enabled','pack'])
   const p=validatePack(item.pack)
   if(Object.hasOwn(item,'previous'))checkUpgrade(item.previous,p)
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
export function changePack(command,id,pack,store=localStorage,expected){
 const raw=store.getItem(packageKey)
 const items=readPacks({getItem:()=>raw}),index=items.findIndex(item=>item.pack.id===id)
 const current=items[index]
 const stale='扩展目录已变更。请重新打开管理页核对后再操作。'
 if(expected!==undefined)must(JSON.stringify(current)===JSON.stringify(expected),stale)
 if(command==='install'){
   const p=validatePack(pack)
   must(p.id===id&&index<0&&items.length<12,'编号已存在或已满 12 个包。请先移除旧包。')
   must(p.kind!=='locale'||!items.some(item=>item.pack.kind==='locale'&&item.pack.data.language===p.data.language),'该语言已经安装')
   items.push({enabled:true,pack:p})
 }else{
   must(index>=0,'扩展不存在')
   if(command==='remove')items.splice(index,1)
   else if(command==='toggle')current.enabled=!current.enabled
   else if(command==='upgrade'){
     checkUpgrade(current.pack,pack)
     items[index]={enabled:current.enabled,pack,previous:current.pack}
   }else if(command==='rollback'){
     must(current.previous,'没有可恢复的上一版本。')
     items[index]={enabled:current.enabled,pack:current.previous}
   }else throw Error('不支持此操作')
 }
 // Last check before a single atomic localStorage write. In particular, never
 // remove or disable the working version to free space for an upgrade.
 const result=JSON.stringify(items)
 must(store.getItem(packageKey)===raw,stale)
 try{
   if(items.length)store.setItem(packageKey,result)
   else store.removeItem(packageKey)
 }catch{throw Error('本机空间不足或存储不可用，扩展目录未更改。')}
 return items
}
