import {enabledPacks} from './extensionPacks.js'
import {channels} from './routes.js'
import {normalize} from './knowledge.js'
import {catalog} from './structures.js'
import {sources} from './graph.js'
import {shotEvidence} from './shotEvidence.js'

export const glossary=[
 ['经脉','传统理论中的循行路线。图中用彩线和光点标出阅读顺序，不代表可见的血管或神经。','all','看经脉路线'],
 ['穴位','图谱把传统穴名标在模型上。编号便于查找，位置待复核，不能用来指导针刺。','LU','看肺经上的穴名'],
 ['透视','调低体表的不透明度，就可以同时观察皮肤和内部结构。不同模型的相对位置是配准示意。','anatomy','看人体分层'],
 ['归经','这里记录中医文献怎样把药物与经脉联系起来。图中高亮只表示这一分类，不说明药物在人体内的去向。','herb','看归经示意'],
 ['病机','传统理论对现象之间联系的解释。图谱并列展示可能的推演路径，不能据此自行诊断。','pathways','看多条路径'],
 ['待审','条目、位置或演示尚未完成专业复核。进入专题可以查阅依据，原文、讲解和动画需分别理解。'],
 ['循行','沿传统记载阅读一条经脉的先后顺序。拖动时间条可逐段观察。','LU','看路线'],
 ['支脉','传统记载中的分支。腕后示例用青色虚线提示阅读方向。','LU','看肺经'],
 ['主线','图中连续亮起的主要路线。与虚线分支分开观察。','LU','看肺经'],
 ['流注','图谱中十二条经脉依次展示的传统顺序，与现代昼夜节律分栏阅读。','all','看路线'],
 ['脏腑','传统理论中的概念。图谱中的同名解剖结构仅提供位置参照。','relations','看关联'],
 ['表里','图谱用来连接两条经脉的传统配对关系。关系网可以查阅连线依据。','graph','看网络'],
 ['组方','打开一张方剂，逐项查看资料中列出的组成。','formula','看组成'],
 ['配伍','在同一首方里比较各项的分工。图谱不提供个体用药选择。','formula','看配伍'],
 ['辨证','对照多条传统解释时，需要结合专业判断。示例路径不能当作自己的诊断。','pathways','看示例'],
 ['图层','可以单独开关的一组画面，例如骨骼或肌肉。','anatomy','试图层'],
 ['配准','把不同来源的模型放进同一个坐标系，方便比较位置。局部仍可能错位。','anatomy','看模型'],
 ['剖面','想象用一张平面切过模型。金色显示切缘，空白处只表示此处没有绘制表面。','anatomy','看模型'],
 ['矢状面','在图谱里选择左右方向切入时使用的切面。','anatomy','看模型'],
 ['冠状面','在图谱里选择前后方向切入时使用的切面。','anatomy','看模型'],
 ['横断面','在图谱里选择上下方向切入时使用的切面。','anatomy','看模型'],
 ['侧别','标注的左与右以模型自身为准。转动镜头后，屏幕方向会改变。'],
 ['知识图谱','把条目作为节点，把资料中的关系画成连线。可点开连线查证。','graph','进入图谱'],
 ['节点','网络里可以点选的一个条目，例如一条经脉或一味药。','graph','看网络'],
 ['路径','沿着几条连线从一个条目到另一个条目，不能据此推断因果关系。','graph','看网络'],
 ['原典','图谱引用的古籍摘句。可通过篇名、段落和字位回到整理本。'],
 ['白话','对原句的通俗转述，可以与原句逐句比较。'],
 ['时辰','一天分成十二段的传统计时方法。图谱将配属、古籍摘句和现代资料分开列出。'],
 ['节气','这里的二十四个时令入口各有一幅人体观察画面。景物与部位是创作搭配。'],
 ['分镜','一段演示中的一个镜头，点击播放标题可查本镜的讲稿和依据。'],
 ['离线','已存到设备的图谱可以在没有网络时使用。外部资料与部分语音服务仍需联网。']
]
const hints={lungs:'估算轮廓，观察两侧形态和气道的位置。',heart:'围绕心脏旋转，比较正面、侧面和背面的外形。',diaphragm:'可在心肺联动中对照膈肌轮廓的起伏。',hands:'把视角转到掌侧，对照手指和腕部。',airway:'从粗到细观察分支，试试转到背面。',feet:'转向足底，沿脚跟看到脚趾。',ribs:'从侧面观察肋骨围出的空间。',eyes:'可与颅面骨和虹膜叠加观察。'}
const aliases={lungs:'肺 肺部',heart:'心',liver:'肝',kidneys:'肾 肾脏',eyes:'眼球',hands:'手掌',feet:'脚',skull:'头骨 颅骨',digestive:'胃',airway:'气管',ribs:'肋骨'}
let index
export function dictionary(){
 if(index)return index
 const list=glossary.map(([name,note,topic,link],i)=>({name,note,topic,link,group:'入门',key:'glossary/'+i,source:'观络 · 图谱导读'}))
 for(const [id,name] of catalog)list.push({name,note:hints[id]||'可在人体图层中单独查看这一组结构，旋转模型比较轮廓。',alias:aliases[id],group:'人体',key:'organ/'+id,place:'organ:'+id,
   source:id==='lungs'?'观络 · 估算外形':'BodyParts3D 4.0 · 模型分组'})
 for(const r of Object.values(channels)){
   list.push({name:r.name,alias:r.id,note:r.summary,group:'经脉',key:'route/'+r.id,place:'route:'+r.id,source:'传统图解 · '+r.id+' · '+r.direction})
   r.points.forEach(({name,id},i)=>list.push({name,alias:id,note:r.name+'的第 '+(i+1)+' 个图谱标记。模型位置仅供观察。',group:'穴名',key:'route/'+r.id,place:'point:'+id,source:'GB/T 12346—2021 · '+id,url:sources.STD.url}))
 }
 index=list
 return list
}
export function findTerms(raw,group='全部',extras=[]){
 const q=normalize(raw)
 const items=dictionary().concat(extras).filter(row=>group==='全部'||row.group===group)
 if(!q)return items
 const rank=row=>{
   const words=[row.name,...(row.alias||'').split(' ')].map(normalize)
   if(words.includes(q))return 0
   if(words.some(s=>s.includes(q)))return 1
   return normalize(row.note).includes(q)?2:3
 }
 return items.map(row=>({row,score:rank(row)})).filter(v=>v.score<3).sort((a,b)=>a.score-b.score).map(v=>v.row)
}
export function bindDictionary(){
 const $=id=>document.getElementById(id)
 const dialog=$('glossary'),dl=dialog.querySelector('dl'),input=$('termSearch'),group=$('termGroup'),more=$('moreTerms')
 for(const kind of ['全部','入门','人体','经脉','穴名'])group.add(new Option(kind,kind))
 let limit=6,extras=[]
 function render(reset=true){
   if(reset){limit=input.value||group.value!=='全部'?30:6;dialog.scrollTop=0}
   const list=findTerms(input.value,group.value,extras)
   $('termCount').textContent=list.length?'共 '+list.length+' 条 · 按图谱目录整理，待复核':'没有找到，试试换一个词或编号'
   dl.replaceChildren()
   for(const item of list.slice(0,limit)){
     const dt=document.createElement('dt'),dd=document.createElement('dd')
     dt.textContent=item.name+(item.group==='穴名'?' '+item.alias:'')
     if(item.topic||item.place){
       const b=document.createElement('button')
       b.textContent=(item.link||'定位')+' ↗'
       if(item.topic)b.dataset.topic=item.topic
       if(item.place)b.dataset.place=item.place
       b.onclick=()=>{
         dialog.close()
         window.dispatchEvent(new CustomEvent('guanluo:dictionary',{detail:item}))
       }
       dt.append(b)
     }
     dd.textContent=item.note
     const ref=document.createElement('small')
     ref.textContent=item.source+' · '+item.key
     const url=item.group==='经脉'?shotEvidence({kind:'route',id:item.alias}).find(r=>r.type==='古籍对读')?.url:item.url
     if(url){
       const a=document.createElement('a')
       a.href=url;a.rel='noreferrer noopener';a.target='_blank';a.textContent=' 查阅资料 ↗'
       ref.append(a)
     }
     dd.append(ref);dl.append(dt,dd)
   }
   more.hidden=limit>=list.length
 }
 more.onclick=()=>{limit+=30;render(false)}
 input.oninput=group.onchange=()=>render()
 $('terms').onclick=()=>{
   extras=enabledPacks().filter(p=>p.kind==='resource').flatMap(pack=>pack.data.entries.map(entry=>({
     group:'扩展',name:entry.name,note:entry.text,source:'扩展 · 待复核 · '+pack.author+' · '+entry.source,
     key:pack.id,place:'addon:'+entry.key,link:'看参考画面'
   })))
   group.querySelector('[value="扩展"]')?.remove()
   if(extras.length)group.add(new Option('扩展','扩展'))
   group.value='全部';input.value=''
   dialog.showModal();render()
 }
 $('closeTerms').onclick=()=>dialog.close()
}
