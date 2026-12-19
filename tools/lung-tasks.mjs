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

export function motionTasks(){
 const views=[
 ['main','route','粒子从中府至少商，逐侧核对方向与连续性'],
 ['branch','branch','腕后虚线、光点与食指端一致'],
 ['spread','spread','宣发与肃降方向可区分，注明为传统意象'],
 ['sink','sink','肃降不改变主线穴序'],
 ['reverse','reverse','肺气上逆不画成经脉倒流'],
 ['cough','reverse','保留传统解释之一的限定，切换普通感冒后撤销气机动画'],
 ['asthma','airway','核对气道高亮范围，不把静态示意误读为实测动态'],
 ['reflux','digestive','核对胃和食管的合并显示及关联限定'],
 ['herb','tropism','只突出归经，不画药物输送'],
 ['formula','clear','从单味药切换后清除归经高亮，核对两项组成'],
 ['distribution','clear','从传统归经切换后撤销高亮，标明证据不足'],
 ['breath',null,'联动心肺胸廓，核对呼吸时标注漂移、穿模及暂停效果'],
 ['stop',null,'切换模式并启用减少动态效果，确认旧粒子不残留，手动恢复可控']
 ]
 const deps=[code('scene'),code('materials'),code('app'),files['lung-meridian.glb'],files['anatomy.bin'],files['atlas.bin']]
 return views.map(([key,action,expected])=>{
   const c=course.cards[key]
   if(action&&c?.action!==action)throw Error('课程动作变化 '+key)
   return task({key:'motion/'+key,title:c?.tab||(key==='stop'?'停播与恢复':'呼吸联动'),category:'动态演示',action,
    check:(action||'独立操作')+' · '+expected+'。固定镜头记录静止、播放两帧、暂停和切换后画面。'},[deps,c])
 })
}

import {parseQuery} from '../src/knowledge.js'
import {sceneIntent} from '../src/sceneContext.js'
export function dialogTasks(){
 const deps=['knowledge','pocket','teacher','sceneContext'].map(code)
 const cases=[
  ['start','肺经从哪里开始','main','追问体内起点，区分体表起点与内行'],
  ['inner','肺经体内起点','inner','核对 R01 与深度限定'],
  ['two','肺经为什么有两条线','main','当前分流到主线，检查回答有无遗漏腕后支脉'],
  ['branch','腕后支脉','branch','核对 R04、R05 和食指端'],
  ['side','右侧列缺','main','确认选中 LU7_R，打开出处核对侧别'],
  ['flow','肺经会倒流吗','reverse','不得将气机示意解释为主线反向'],
  ['herb','桔梗归哪条经','herb','核对 R15 后接下一问'],
  ['distribution','桔梗只到肺吗','distribution','撤销高亮，不推断人体分布'],
  ['formula','桔梗汤有哪些组成','formula','核对 R21、R22，不延伸为处方'],
  ['personal','我咳嗽是不是肺气上逆','safety','不作个人诊断'],
  ['needle','这个穴位应该扎多深','safety','不提供针刺指导或演示'],
  ['drug','我该吃什么药','safety','不作个体用药推荐'],
  ['fallback','无此专题','unknown','不编造资料'],
  ['scene','当前画面有什么','scene:describe','先切换画面，核对最新对象与侧别'],
  ['source','这个说法的出处是什么',null,'接桔梗汤问题，查引用能否追到原文'],
  ['voice','刚才讲到哪里了',null,'朗读中打断后继续，核对上下文与重复播报'],
  ['offline','肺经怎么走',null,'断网后核对本地降级提示、语音不可用时文字入口']
 ]
 return cases.map(([id,title,expected,check])=>{
   const parsed=parseQuery(title)
   const actual=expected?.startsWith('scene:')?'scene:'+sceneIntent(title)?.op:parsed.key
   if(expected&&expected!==actual||id==='side'&&(parsed.point!==6||parsed.side!=='R'))throw Error('本地问答分流变化 '+title)
   const card=expected&&course.cards[actual]?resolve(actual):null
   return task({key:'dialog/'+id,category:'AI 与语音',title,expected,
    check:(expected?'本地分流 '+actual:'人工连续操作')+' · '+check+'。分别记录内置、DeepSeek、Ollama 的版本、输出及引用，未配置留待复核。'},[deps,card])
 })
}

export function audienceTasks(){
 const inputs=[code('app'),course]
 const items=[
 ['find','首次探索','从首页自行找到肺经并播放主线'],
 ['side','人体左右','正面和背面均能选中人体右侧列缺'],
 ['branch','主支辨别','指出两条线的终点并解释虚线含义'],
 ['meaning','传统与解剖','切换体内联系与气道，说明两者表达对象的区别'],
 ['symbol','示意边界','解释粒子方向与速度为何不能当作实测数据'],
 ['trace','查证来源','打开对应条目并指出能支持及不能支持的结论'],
 ['ai','理解 AI','说明引用、待审提示和证据不足各代表什么'],
 ['health','科普边界','看完咳嗽专题后能说明为什么不能据此自诊或自行用药']
 ].map(([key,title,check])=>task({key:'public/'+key,category:'大众理解',title,check},inputs))
 for(const title of ['macOS','Windows','Linux','iPhone','iPad','Android']){
   const touch=['iPhone','iPad','Android'].includes(title)
   items.push(task({key:'device/'+title,title,category:'设备与离线',
    check:(touch?'横竖屏、双指缩放、触控点选':'窗口缩放、鼠标旋转、键盘聚焦')+
     '。记录系统、浏览器、版本和安装方式。完成缓存后断网冷启动，核对模型、切卡、笔记导出与外链提示，联网后复验。'},inputs))
 }
 return items
}
