import * as T from 'three'
import {channels} from './routes.js'
import {channelShortName} from './bodyMentions.js'

// 首页三维人体上的「可 @ 引用」标签。每帧把模型坐标投影到屏幕，点击后打开顾问助手并预填 @名称。
// 标签只指向图谱已有的经脉，不引入新的空间断言；穴位标签沿用 scene.js 已有的 .label。
const v=new T.Vector3()
// 每条经脉一个锚点：取该经中段某个穴位的模型坐标（来自 paths.json 的标注，待复核）。
// 肺经没有 sides.marks（走 GLB 动画路径），由 scene.js 在加载后用 addAnchor 追加。
function channelAnchor(code){
 const r=channels[code]
 const marks=r?.sides?.[0]?.marks
 if(!marks?.length)return null
 return marks[Math.floor(marks.length*.42)].position
}
export function createBodyTags(host,onMention){
 const root=document.createElement('div')
 root.id='bodyTags'
 root.setAttribute('aria-label','身体部位标签，点击可引用')
 host.append(root)
 const tags=[]
 function add(data,anchor,{color='#78deca',model}={}){
  const el=document.createElement('button')
  el.type='button'
  el.className='bodyTag'
  // 不用 data-kind：app.js 的全局 click 分发器会把 dataset.kind 当作「五行生克」按钮处理并跳转页面。
  el.dataset.mention=data.kind
  const dot=document.createElement('i');dot.style.background=color
  el.replaceChildren(dot,document.createTextNode(data.name))
  el.setAttribute('aria-label','引用'+data.name+'提问')
  el.title='点击把「@'+data.name+'」填入顾问助手'
  el.onclick=()=>onMention(data)
  // 标签浮在画布上方：阻止指针事件落到 #atlas（画布的 pointerup 会选中下方经脉并跳转页面）。
  for(const type of ['pointerdown','pointerup','pointermove'])el.addEventListener(type,e=>e.stopPropagation())
  el.addEventListener('pointerdown',e=>e.preventDefault())
  root.append(el)
  const tag={data,anchor,model,el,box:null}
  tags.push(tag)
  return tag
 }
 for(const r of Object.values(channels)){
  const anchor=channelAnchor(r.id)
  if(anchor)add({kind:'channel',id:r.id,name:channelShortName(r)},anchor,{color:'#78deca'})
 }
 // 体表区域（头面、胸腔、腹部、手部、足部）沿用首页已有的 #pins 热点，由 app.js 为其补右键/长按 @ 引用，避免重复标签。
 return {
  tags,
  add,
  setBounds(id,box){for(const t of tags)if(t.model===id)t.box=box},
  place(camera,w,h,avoid){
   const taken=[...avoid]
   // 体表区域热点（头面/胸腔/腹部/手部/足部）优先占位：经脉标签不得遮挡它们，否则热点点左右键都点不到。
   for(const pin of host.querySelectorAll('#pins button')){
    if(pin.hidden||!pin.offsetParent)continue
    const r=pin.getBoundingClientRect(),origin=host.getBoundingClientRect()
    if(r.width&&r.height)taken.push([r.left-origin.left-3,r.top-origin.top-3,r.right-origin.left+3,r.bottom-origin.top+3])
   }
   for(const tag of tags){
    if(!tag.anchor){tag.el.hidden=true;continue}
    v.fromArray(tag.anchor).project(camera)
    if(Math.abs(v.x)>1||Math.abs(v.y)>1||Math.abs(v.z)>1){tag.el.hidden=true;continue}
    const x=(v.x+1)*w/2,y=(1-v.y)*h/2
    const width=tag.el.offsetWidth||72,height=tag.el.offsetHeight||24
    const box=[x-width/2-4,y-height/2-4,x+width/2+4,y+height/2+4]
    if(taken.some(a=>box[0]<a[2]&&box[2]>a[0]&&box[1]<a[3]&&box[3]>a[1])){tag.el.hidden=true;continue}
    taken.push(box)
    tag.el.hidden=false
    tag.el.style.transform='translate('+Math.round(x-width/2)+'px,'+Math.round(y-height/2)+'px)'
   }
  },
  show(on){root.hidden=!on}
 }
}
