import {matchFieldName} from './fieldSearch.js'
import {simplifiedCommand} from './chineseScript.js'
import {flipPair,localPair,viewDirection} from './fieldDepth.js'
import {fieldLayers} from './fieldCatalog.js'

// Parse whole clauses. “From the right” is a camera instruction. “Switch
// to the right” selects the subject's right side, including the reference.
const phrases=[
 ['question','nearby',/^(?:它|这[个项]|这一个|那个)(?:的)?(?:旁边|边上|附近)(?:有|是)什么$|^what(?: is|'s) (?:next to|beside|near) (?:it|this|that)$/],
 ['question','parts',/^(?:这两(?:个|项|个结构)|它们|这是什么|[这那]个|这两者|金色和青色|当前画面|现在|现在这两个|现在看到什么|谁是谁|左右侧|哪一?侧|哪个方向|what(?: am i seeing| is selected| are these(?: two)?(?: called)?| are their names)|which side|which view|what now)(?:分别|各自|都)?(?:叫(?:什么|啥)(?:名字)?|是(?:什么|谁|哪两个结构)|有什么不同|有什么区别|在哪一侧|在哪边|怎么看)?$/],
 ['question','depth',/^(?:(?:这两[个项者]|它们|两者|这两种颜色|这里|现在|圆圈里|圆圈内|这个角度)(?:为什么|怎么|是|会|有|真的|是否)?)?(?:谁(?:在前面?|更靠前(?:面)?|更近|更靠近(?:我|镜头)|离我更近)|哪(?:一)?[个项](?:在前面?|更靠前(?:面)?|更近|离我近|更靠近镜头)|重叠(?:了)?|投影重叠|真的接触|接触|碰在一起|相交|挨在一起|前后关系|空间关系|(?:有|有什么)关系|是什么关系|怎么看|为什么(?:会)?重叠|which(?: one)? is (?:in front|closer(?: to the camera)?|nearer|further forward)|do they (?:touch|overlap)|why do they overlap|are they touching|who is closer|which one is closer|which comes first)(?:了|吗|么)?$/],
 ['question','source',/^(?:查看|看看|核对|显示)?(?:来源|出处|原始编号|依据|模型来源|来源编号|source|sources|show sources|where is this from)$/],
 ['question','point',/^(?:这个点|十字|标记|十字标记|我点的|选点|刚才点的|圆圈|白圈|这个十字|标记的点|what did i pick|what is marked|marked point)(?:是(?:什么|哪一项|谁)|在哪[里个部件]*|呢)?$/],
 ['region','wrist',/^(?:看|看看|换到|打开|近看)?(?:腕部|手腕|腕后|wrist|show (?:the )?wrist)(?:近看)?$/],
 ['region','hip',/^(?:看|看看|换到|打开|近看)?(?:腰髋|髋部|hip|show (?:the )?hip)(?:近看)?$/],
 ['view','reverse',/^(?:反向看|翻到另一面|转到另一面|换个方向|反过来看|reverse|turn around|reverse view)$/],
 ['view','front',/^(?:切换到|转到|从|看|转向)?正面(?:看)?$|^(?:from the front|front(?: view)?)$/],
 ['view','back',/^(?:切换到|转到|从|看|转向)?(?:背面|后面)(?:看)?$|^(?:from the back|back view|rear view)$/],
 ['view','right',/^(?:从右(?:侧|边)?看|右视图|from the right|right view)$/],
 ['view','left',/^(?:从左(?:侧|边)?看|左视图|from the left|left view)$/],
 ['view','above',/^(?:从上(?:面|方)?看|俯视|from above|top view)$/],
 ['side','swap',/^(?:这两[个项]|两[个项]|都|一起|把它们|把它){0,3}(?:切换侧别|换侧|交换左右|另一[侧边]|对侧|换到?另(?:一)?[侧边]|swap sides|other side|switch sides)$/],
 ['side','L',/^(?:把它们|把它|都|一起)?(?:看看?|换到?|切到|切换到|移到)?左(?:边|侧|手)?$|^(?:(?:switch to|show) (?:the )?)?left(?: side)?$/],
 ['side','R',/^(?:把它们|把它|都|一起)?(?:看看?|换到?|切到|切换到|移到)?右(?:边|侧|手)?$|^(?:(?:switch to|show) (?:the )?)?right(?: side)?$/],
 ['mode','pair',/^(?:只看|单看|仅看|保留|只保留)(?:这|那)?两(?:个|项|者)(?:结构)?$|^(?:pair only|only these two|isolate both|both only)$/],
 ['mode','context',/^(?:还原背景|看背景|显示背景|显示周围|show context|restore context)$/],
 ['mode','unpin',/^(?:取消参照|取消固定|去掉参照|unpin)$/],
 ['mode','focus',/^(?:单看|只看|只保留|仅看)(?:金色|第一[个项]|选中|当前)(?:的|项|结构)?$|^(?:isolate|only|show only) (?:the )?(?:first|gold|selection)$/],
 ['mode','pin',/^(?:单看|只看|只保留|仅看)(?:青色|第二[个项]|参照|固定)(?:的|项|结构)?$|^(?:isolate|only|show only) (?:the )?(?:second|teal|reference)$/],
 ['mode','solo',/^(?:单看|只看它|单看它|isolate)$/],
 ['undo',true,/^(?:回退|返回|撤销|退回|恢复|回到刚才|刚才那两个|上一步|undo|go back|back)$/]
]
export function fieldIntent(raw){
 if(typeof raw!=='string'||!raw.trim()||raw.length>140)return
 const plan={}
 const sentence=simplifiedCommand(raw.normalize('NFKC').toLowerCase()).replace(/[嗎麼]/g,c=>c==='嗎'?'吗':'么')
 // A dangling connector is an incomplete request. Never run the prefix.
 if(/(?:然后|并且|接着|再|\b(?:and|then))[\s,、;。?!.]*$/.test(sentence))return
 const parts=sentence
   .replace(/(?:打开|看看?|换到|切换到)?([左右])(?:侧|边)?(腕部|手腕|腕后|腰髋|髋部)/g,'$2|$1')
   .replace(/(?:show )?(?:the )?(left|right) (hip|wrist)(?=\s*(?:$|[,，、;；。?？！!]|\b(?:and|then)\b))/g,'$2|$1')
   .replace(/(腕部|手腕|腰髋|髋部)(换到?[左右])/g,'$1|$2')
   .replace(/(?:[，,、;；。?？！!]|然后|并且|接着|再(?=\s*(?:看|换|转|只|从|切|单|问|显示|反向|俯视|保留|取消|哪|谁))|\band then\b|\band\b|\bthen\b)+/g,'|').split('|')
 for(const token of parts){
   const clause=token.trim().replace(/^(?:请(?:帮我)?|帮我|please )/,'').replace(/(?:呢|吧)$/,'').replace(/\s+/g,' ')
   if(!token.trim())continue
   const found=phrases.find(([, ,match])=>match.test(clause))
   if(!found){
     const match=clause.match(/^(?:只看|单看|仅看|isolate |(?:show )?only )(.{1,96})$/)
     if(!match||plan.mode)return
     plan.mode='named'
     plan.term=match[1]
     continue
   }
   const [key,value]=found
   if(key==='question'&&plan.question==='parts'&&value==='depth')delete plan.question
   if(plan[key]&&plan[key]!==value)return
   plan[key]=value
 }
 if(plan.question==='nearby'&&Object.keys(plan).length!==1)return
 if(!Object.keys(plan).length||plan.undo&&Object.keys(plan).length!==1||plan.region&&plan.side==='swap')return
 return plan
}

export function planField(items,selection,plan){
 if(!plan||plan.undo)return
 let {current,pin,solo}=selection
 if(plan.region){
   const pair=localPair(items,plan.region,plan.side||current.side||'L')
   if(!pair)return
   ;({current,pin}=pair);solo=true
 }else if(plan.side){
   if(!current.side)return
   if(plan.side!=='swap'&&pin?.side&&pin.side!==current.side)return
   if(plan.side!==current.side){
     const next=flipPair(items,current,pin)
     if(!next)return
     ;({current,pin}=next)
   }
 }
 if(plan.mode==='named'){
   const matched=matchFieldName([current,pin],plan.term,fieldLayers)
   if(!matched)return
   current=matched;pin=null
 }
 if(['pin','pair'].includes(plan.mode)&&(!pin||pin===current))return
 if(plan.mode==='pin')current=pin
 if(['focus','pin','unpin'].includes(plan.mode))pin=null
 if(plan.mode)solo=!['context','unpin'].includes(plan.mode)
 return {current,pin,solo}
}
const directions={front:[0,0,1],back:[0,0,-1],left:[1,0,0],right:[-1,0,0],above:[0,1,0]}
export function fieldLook(view,direction){
 if(view==='reverse')return direction.map(v=>-v)
 return directions[view]||direction
}

export function describeField({current,pin,solo},pose,plot,mark,question,say,name){
 const parts=[...new Set([current,pin].filter(Boolean))]
 const lines=parts.map((p,i)=>{
   const [cn,en]=fieldLayers[p.type]
   const label=i?say('青色','Teal'):say('金色','Gold')
   return label+' · '+name(p)+' · '+say(cn,en)+' · ZA-'+p.id
 })
 lines.push(say('观察方向','Viewed from')+' · '+viewDirection(pose.direction,say)+' · '+
   (solo?parts.length===2?say('只看两项','Pair only'):say('单看','Isolated'):say('分层显示','Layer view')))
 if(question==='source'){
   lines.push('Z-Anatomy · Lluís Vinent Juanico · CC BY-SA 4.0')
   lines.push(say('原网格经简化、量化与着色，名称和空间对应待复核。展开“网格来源与位置说明”核对源名和面数。','Meshes simplified, quantized and tinted. Names and alignment await review. Expand Source and position notes for source names and face counts.'))
   return lines
 }
 if(question==='point'){
   const p=mark?.part
   if(p&&parts.includes(p)){
     const n=mark.triangle-p.start/3+1
     lines.push(say('三视图十字','Three-view cross')+' · '+name(p)+' · ZA-'+p.id+' · '+say('简化面 ','simplified face ')+n+
       (mark.corner?say(' 的顶点',' · vertex'):''))
   }else if(!plot?.sample?.marked)lines.push(say('还没有选点。请展开三方向核对并点一处彩色网格。','No point selected. Open the three views and tap a colored mesh.'))
 }
 if(parts.length<2){
   if(plot&&!plot.hits[0])lines.push(say('取景内未采到此项，请点定位。','Selection not sampled in the frame. Use Fit.'))
   if(question==='depth'||pin===current)lines.push(say('尚无第二项。固定参照后另选一项，或试试“腕部”。','No second part. Pin a reference and select another part or try “wrist”.'))
   return lines
 }
 if(!plot)return lines
 const {hits,overlap,near,sample}=plot
 if(hits.includes(0))lines.push(say('画面内未同时采到两项，请定位或换角度。','Both parts were not sampled in this frame. Fit or rotate.'))
 else if(!overlap)lines.push(say('这个角度没有采到投影重叠。转动再问一次。','No overlapping projections sampled at this angle. Rotate and ask again.'))
 else{
   lines.push(say('两项在屏幕上有投影重叠。','The two projections overlap on screen.')+
     (near[0]&&near[1]?say('不同位置的前后次序会变。','Depth order varies across the overlap.'):''))
   if(sample){
     const where=sample.marked?say('白圈处','At the white circle'):say('其中一条采样视线','One sampled ray')
     lines.push(where+' · '+(sample.near===2?say('难以分辨先后','Depth order unresolved'):
       name(parts[sample.near])+say('更靠近镜头',' is closer to the camera'))+' · '+
       sample.points.map(({face})=>say('简化面 ','simplified face ')+face).join(' / '))
   }
 }
 lines.push(say('只比较两项简化网格的投影。细枝可能漏采，不能据此判断接触或经脉位置。','Only the two simplified projections are compared. Fine branches may be missed. This cannot establish contact or channel locations.'))
 return lines
}

export function fieldRequest(raw){
 const m=/^(?:全身分[层層]|[双雙][结結][构構][对對]照|body layers)\s*[,，:：、\s]\s*(.+)$/i.exec(raw.trim())
 if(!m)return
 const plan=fieldIntent(m[1])
 if(plan?.region&&plan.mode!=='named')return m[1]
}
