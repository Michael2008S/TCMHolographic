import {directionWords} from './spatial.js'

const reference=/^(?:这|它|这个|这里|此处|这儿|(?:这个)?器官|(?:这个)?穴位|(?:这个)?部位|(?:这个)?结构|这块骨头|当前结构|当前部位|选中的结构|金色的部件|这个标注|这个点|这部分|这块)?$/
const suffix='(?:又|都)?(?:还有什么|还有哪些|有什么|是什么|有哪些|是哪里|有谁|是哪一块|有什么别的|是哪个|是哪一个)(?:其他|别的)?(?:结构|器官|穴位|标注|部件|部位|骨头|东西)?'
const location=new RegExp('^(.*?)(左|右|前|后|上|下)(?:边|侧|面|方|头)?(?:的)?(?:'+suffix+')?$')
const around=new RegExp('^(.*?)(?:旁边|附近|周围|边上|周边|四周|相邻)(?:的)?(?:'+suffix+')$')

export function spatialIntent(q,labels){
 const together=q.match(/^(?:把)?(.+?)(?:和|与|跟)(.+?)(?:放在一起看|一起看|叠加对照)$/)
 const pair=q.match(/^(?:(屏幕|画面)(?:上|里|中)?)?(.+?)(?:和|与|跟)(.+?)(?:谁|哪个|哪一个)(?:相对|在)?(?:更)?(?:靠|偏)?(左|右|前|后|上|下)(?:侧|面|边|方)?$/)
 if(together||pair){
   const names=together?together.slice(1):pair.slice(2,4)
   const ids=names.map(s=>labels.get(s))
   if(ids.every(Boolean)&&ids[0]!==ids[1])return pair?{op:'compare',ids,direction:pair[4],frame:pair[1]?'screen':'body'}:{op:'together',ids}
 }
 const screenSide=q.match(/^(?:现在|当前)?(?:画面|屏幕|我)(?:上|里)?(?:的)?(左|右)(?:边|侧|面)?(?:对应|是|相当于)(?:人体|模型|身体)(?:的)?(?:哪边|哪一边|哪侧|哪一侧|哪个方向)$/)
 if(screenSide)return {op:'orientation',side:screenSide[1]}
 const nth=q.match(/^(?:刚刚|刚才|上面|刚才提到的)?第([一二12])(?:个|项|处|个部件|个结构|个标注)$/)||q.match(/^(?:再|接着)?(?:帮我)?(?:看|看看|查看|选|选中|切到|聚焦|单独看看|单独看|显示|打开)(?:刚才的|刚才说的|刚说的)?第([一二12])(?:个|项|处|个部件|个结构|个标注)$/)
 if(nth)return {op:'choice',index:'一1'.includes(nth[1])?0:1}
 if(/^(?:我|我们)?(?:当前|现在|刚才|刚刚)?(?:看到的|看见的|选中的|看的|正在看的|点的|点到的|在看|选了|点了|高亮的|金色的|亮起来的)(?:这块|这个|这里|这个结构|这个部位|这个器官|这部分)?(?:到底)?(?:是)?(?:啥|什么|哪里|哪儿|哪个|哪一块|哪块)(?:器官|结构|部位|骨头|穴位|部件)?$/.test(q))return {op:'describe'}
 if(/^(?:画面|屏幕)(?:里|中|上)?(?:选中|高亮|金色|发亮|亮起来)的(?:部件|结构|这个|这部分)?(?:是哪里|是什么|叫什么)$/.test(q))return {op:'describe'}
 if(/^(?:换到|切到|换成|看看|换|看)?(?:另一个手腕|另一只手|另一只手腕|对侧手腕|另一边的手腕)$/.test(q))return {op:'swap',wrist:true}
 if(/^(?:换到|切到|换成|看看|换|看)?(?:另一只脚|另一只足|对侧足踝|另一侧足踝|另一边的脚)$/.test(q))return {op:'swap',ankle:true}
 const text=q.replace(/^(?:现在|目前|当前|此刻|接下来|然后)/,'').replace(/^(?:告诉我|我想知道|再说说|再看看|请说说|说说|请告诉我)/,'')
 const match=text.match(around)||text.match(location)
 if(!match)return null
 let prefix=match[1].replace(/^(?:刚才选中的|刚刚选中的|刚刚|刚才|刚选的|当前选中的|选中的)(?:的)?/,'').replace(/的$/,'')
 const frames=prefix.match(/(?:从|按|在)?(?:人体自身|人体|身体|模型自身|模型|屏幕画面|屏幕|画面|现在的角度|我的视角|我的角度|我看到的|我这边|镜头)(?:方向|视角)?(?:看|上|里|中)?/g)||[]
 if(frames.length>1)return null
 const frame=frames.some(t=>/屏幕|画面|我|镜头|现在的角度/.test(t))||prefix==='我'?'screen':'body'
 if(frames.length)prefix=prefix.replace(frames[0],'')
 prefix=prefix.replace(/^(?:相对|对于|在|从)/,'').replace(/的$/,'')
 if(prefix==='我')prefix=''
 const id=labels.get(prefix)
 if(!reference.test(prefix)&&!id)return null
 if(!match[2])return {op:'near',...(id?{id}:{}),...(frame==='screen'?{frame}:{})}
 return {op:'direction',direction:match[2],frame,...(id?{id}:{})}
}

export function spatialAnswer({intent,state,subject,name,query,topic}){
 const screen=intent.frame==='screen',direction=intent.direction
 const route=!!state.path
 const frame=screen?'屏幕':'人体'
 const where=direction?frame+directionWords[direction]:screen?'画面中附近':'附近'
 const source=route?'按当前经脉的模型标注比较，位置待复核。':
   '依据本机模型表面采样和相对方向估算，肺轮廓为示意。不能据此判断组织接触或临床关系。'
 const say=(text,prompts=[],extra={})=>({text,prompts,source,topic,...extra})
 if(!query)return say('暂时没有当前视角的网格数据，请打开模型后再问。')
 const {reason,choices,lesson}=query({state,intent,subject})
 if(reason==='loading')return say('局部网格还没载入，请等模型显示后再问。')
 if(reason==='outside')return say('当前镜头里看不到足够的'+name+'采样点，请先复位或缩小画面。')
 if(reason==='empty')return say('当前切面或图层没有足够的'+name+'采样点，无法可靠比较。')
 const prefix='以'+name+'为参照，'
 if(!choices?.length)return say(prefix+where+'没有足够的模型数据可供比较。'+(screen?'可以缩小画面或改问人体方向。':'可以转动模型，或尝试其他方向。'),['当前有哪些图层','镜头状态'])
 const prompts=['看看第一个',choices.length>1?'看看第二个':'','回到刚才'].filter(Boolean)
 const refs=choices.map(({label,action,topic})=>({label,action,topic}))
 const labels=choices.map(({label,hidden},i)=>(i?'第二个是':'第一个是')+label+(hidden?'（未显示）':'')).join('，')
 if(!direction&&!screen&&!route&&!state.layers?.xray&&!state.anatomy.plate&&!state.anatomy.slice){
   const ids=[subject,...choices.map(c=>c.id)]
   const text=lesson?'模型把心脏画在两侧肺轮廓之间。已叠加肺轮廓和气道。':
     name+'附近可对照'+choices.map(c=>c.label).join('、')+'，已一起显示。'
   return say(text,topic?['它对应哪条经脉','看看第一个','回到刚才']:prompts,
     {choices:refs,action:{type:'parts',ids,side:state.anatomy.closeSide,anchor:subject}})
 }
 const note=screen?'按镜头投影比较，遮挡处可能看不清。':''
 return say(prefix+where+'可对照以下'+(route?'标注':'结构')+'。'+labels+'。'+note,prompts,{choices:refs,anchor:subject})
}
