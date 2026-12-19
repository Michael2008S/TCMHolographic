import {readFileSync} from 'node:fs'
import {book,course} from '../src/knowledge.js'
import {files,sha} from './atlas-anchors.mjs'
import {task} from './atlas-tasks.mjs'

const code=name=>sha(readFileSync('src/'+name+'.js'))
export function pathTasks(paths){
 const result=[]
 const input=[files['lung-meridian.glb'],code('materials'),code('scene'),book.relations.slice(0,5)]
 const add=(id,title,check)=>result.push(task({key:'path/'+id,title,category:'循行路径',check},input))
 for(const [i,side] of ['L','R'].entries()){
   const label=i?'右':'左',path=paths[i]
   if(path.length!==11||path.some((k,j)=>k!=='LU'+(j+1)+'_'+side))throw Error('主线顺序或侧别异常 '+side)
   add('main-'+side,label+'侧主线',path.join(' → ')+'。正侧面逐段核对胸前、肘、腕及拇指端，记录遮挡与穿模。')
   add('branch-'+side,label+'侧腕后支脉','R04、R05。查看掌侧与手背。投影虚线和光点需重合，检查腕后至食指端有无浮空、跨掌或误接拇指。')
   add('switch-'+side,label+'侧主支切换','检查分出区域及双线同显，关闭支脉后虚线与端点须消失。勿把示意起点绑定为特定穴位。')
 }
 add('inner','体内联系','R01。切到体内联系，撤销体表动画。核对文字及深度未定提示，不补画未配准的内部轨迹。')
 add('junction','肺经与大肠经','从食指端切至大肠经，核对左右侧及交接提示，区分传统表里关系与解剖连接。')
 return result
}

import {edges} from '../src/graph.js'
import {resolve,evidence} from '../src/knowledge.js'
export function contentTasks(graph=edges){
 const cards=Object.entries(course.cards)
 const out=book.relations.map(e=>{
   const used=cards.filter(([,c])=>c.edges.includes(e.id)).map(([key])=>key)
   const matches=graph.filter(x=>x.id===e.id)
   const expected=['medicine','tcm'].includes(e.domain)
   if(matches.length!==Number(expected)||matches.some(x=>['from','to','relation','context','domain','source'].some(k=>x[k]!==e[k])))throw Error('图谱与课程不一致 '+e.id)
   const ref=book.sources[e.source]
   if(!ref?.url||!ref.locator)throw Error('缺少资料 '+e.id)
   return task({key:'lung/'+e.id,category:'知识关系',title:evidence(e).join(' → '),cards:used,inGraph:!!matches.length,
    check:[e.context,ref.locator,'分别记录 AI 检索、语音和公开展示范围'].join('。')},[e,ref,matches])
 })
 for(const [id,c] of cards){
   const card=resolve(id)
   if(card.key!==id||card.edges.length!==c.edges.length)throw Error('卡片引用失效 '+id)
   const check=[c.text,'动作 '+c.action,'关系 '+(c.edges.join('、')||'无，独立核对兜底提示'),'资料状态 '+c.review,'核对文字、画面和朗读限定语'].join(' · ')
   out.push(task({key:'card/'+id,title:c.tab,category:'课程卡片',check},[card,card.sources.map(k=>book.sources[k])]))
 }
 return out
}

export function registrationTasks(){
 return ['胸廓','脊柱','气道','肺部血管','食管与胃','肺估算轮廓'].map((title,i)=>task({
  key:'registration/'+i,title,category:'解剖配准',check:'逐层独显再叠加。对照新旧体表，记录左右、前后深度、穿模与估算范围。'
 },[files['lung-meridian.glb'],files['anatomy.bin'],files['anatomy.json'],files['atlas.bin'],files['atlas.json'],code('scene')]))
}
