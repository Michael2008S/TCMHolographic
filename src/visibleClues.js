import {Vector3} from 'three'

// Each row is a mesh the renderer is actually drawing, after side, clip,
// window and frustum checks. No pixel readback or text leaves this tab.
const pigments={
 红:'heart liver kidneys diaphragm arteries armFlow legFlow torso upper lower palm sole ocular forearm calf',
 蓝:'vessels veins',青:'lungs airway iris',绿:'gall lungs airway',黄:'pancreas bladder nerves orbital',
 白:'airway ribs spine pelvis arms legs skull jaw eyes hands feet',粉:'brain spleen',橙:'digestive small colon'
}
const targets={中央:[0,0],中间:[0,0],中心:[0,0],正中:[0,0],左上:[-.5,.5],右上:[.5,.5],左下:[-.5,-.5],右下:[.5,-.5]}
const quantify=points=>points.reduce((v,p)=>v.add(p),new Vector3()).divideScalar(points.length)
export function clueIntent(q,labels){
 const between=q.match(/^(?:(.+?)(?:和|与|跟)(.+?)|这两个(?:结构|器官)?|它们)(?:的)?(?:之间|中间)(?:还)?(?:有|是)(?:什么|哪些)(?:结构|器官|东西)?$/)
 if(between){
   const ids=between[1]?[labels.get(between[1]),labels.get(between[2])]:[]
   if(ids.every(Boolean)&&(!ids.length||ids[0]!==ids[1]))return {op:'between',ids}
 }
 const clue=q.match(/^(?:现在|当前)?(?:画面|屏幕|镜头)?(?:上|里|中)?(?:的)?(?:那个|这个)?(左上|左下|右上|右下|中央|正中|中间|中心|最靠近镜头|离我最近|细长|扁平|近圆|圆圆|成对|[红蓝青绿黄白粉橙]色?)(?:角|方|部)?(?:的)?(?:那个|这个|那块|这块|那条|那两个)?(?:结构|器官|部位|部分|东西)?(?:是啥|是什么|叫什么|是哪一个|有哪些|有谁|是什么结构|有什么)$/)
 if(!clue)return null
 const key=clue[1].replace('色','').replace('圆圆','近圆')
 return {op:'clue',key,color:Object.hasOwn(pigments,key)}
}

export function betweenRows(rows,[a,b]){
 const ends=[a,b].map(id=>rows.find(r=>r.id===id))
 if(ends.some(r=>!r))return {reason:'outside'}
 const [p,q]=ends.map(r=>quantify(r.points))
 const axis=q.sub(p),len=axis.length()
 if(len<.003)return {reason:'close'}
 const limit=Math.min(.055,len*.22)
 const candidates=[]
 for(const row of rows){
   if(ends.includes(row))continue
   let best=Infinity,hits=0
   for(const point of row.points){
     const offset=point.clone().sub(p)
     const t=axis.dot(offset)/(len*len)
     if(t<.12||t>.88)continue
     const gap=offset.addScaledVector(axis,-t).length()
     if(gap>limit)continue
     hits++
     best=Math.min(best,gap)
   }
   if(hits>=2)candidates.push({...row,score:best})
 }
 return {choices:candidates.sort((a,b)=>a.score-b.score)}
}
export function projectedRows(rows,camera,{key}){
 const goal=targets[key],colors=pigments[key]?.split(' ')
 const candidates=[]
 for(const row of rows){
   if(colors&&!colors.includes(row.id))continue
   const pts=row.points.map(p=>p.clone().project(camera))
   const xs=pts.map(p=>p.x),ys=pts.map(p=>p.y)
   const w=(Math.max(...xs)-Math.min(...xs))*camera.aspect,h=Math.max(...ys)-Math.min(...ys)
   const ratio=w/Math.max(.00001,h)
   if(key==='细长'&&ratio>=.48&&ratio<=2.1)continue
   if(key==='扁平'&&ratio<1.85)continue
   if(key==='近圆'&&(ratio<.77||ratio>1.3))continue
   if(key==='成对'&&!(row.points.filter(p=>p.x<-.01).length>4&&row.points.filter(p=>p.x>.01).length>4&&
     ['lungs','kidneys','eyes','iris','arms','legs','hands','feet','palm','sole','calf','forearm','upper','lower','armFlow','legFlow'].includes(row.id)))continue
   const score=goal?Math.min(...pts.map(p=>Math.hypot(p.x-goal[0],p.y-goal[1]))):
     ['最靠近镜头','离我最近'].includes(key)?Math.min(...pts.map(p=>p.z)):-w*h
   if(goal&&score>.32)continue
   candidates.push({...row,score})
 }
 return {choices:candidates.sort((a,b)=>a.score-b.score)}
}
export function clueReply(intent,s,visible,query,entries){
 const between=intent.op==='between'
 const say=(text,source='',prompts=['当前有哪些图层'],choices)=>({text,source,prompts,choices})
 if(!visible.length||s.anatomy?.plate||!query)return say('请先打开人体解剖或透视图层，回到结构原位后再问。','',['看看心脏','心脏和肺一起看'])
 if(intent.color&&s.ink)return say('水墨模式会改变原有配色，请按屏幕方位或外形提问。','',['画面中央是什么'])
 if(between){
   const ids=intent.ids.length?intent.ids:visible
   if(ids.length!==2)return say('请指定两个参照结构，例如「心脏和膈肌之间有什么」。')
   if(!ids.every(id=>visible.includes(id)))return say('请先同时显示这两个参照结构。')
   if(visible.length===2)return say('目前只显示两个参照结构。请再叠加感兴趣的图层，我才能比较。')
   intent={...intent,ids}
 }
 const source=between?'按两组可见采样中心的三维连线，在中段附近查找其他表面。不能推断组织接触。':
   '本机模型估算，依据'+(intent.color?'图层基础配色，光照、透视和高亮可能改变观感':intent.key==='成对'?'目录和两侧采样':'当前投影范围、外接框或深度')+'。未识别像素或排除全部遮挡。'
 const {reason,choices=[]}=query({state:s,intent,visible})
 if(reason==='loading')return say('局部模型载入中，请等画面稳定后再问。')
 if(reason==='outside'||reason==='close')return say('这两个参照结构在当前镜头里无法可靠区分。请缩小或转动模型。',source)
 if(!choices.length)return say('当前可见样本中没有足够匹配的结构。请调整图层或视角再问。',source)
 const options=choices.slice(0,2).map(({id})=>({label:entries.get(id).label,topic:entries.get(id).channel,action:{type:'parts',ids:[id],side:s.anatomy?.closeSide}}))
 const heading=between?intent.ids.map(id=>entries.get(id).label).join('与')+'之间':intent.key+(intent.color?'色':'')
 return say('按「'+heading+'」筛选，候选为'+options.map((o,i)=>(i?'第二个 ':'第一个 ')+o.label).join('，')+'。'+(choices.length>2?'另有 '+(choices.length-2)+' 组可能。':'')+'请点选确认。',source,options.map((o,i)=>i?'看看第二个':'看看第一个'),options)
}
