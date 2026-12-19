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
