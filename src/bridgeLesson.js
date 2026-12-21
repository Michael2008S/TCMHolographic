import {word,timeLang} from './timeWords.js'
import {edges} from './graph.js'
import {readingPath} from './relationPath.js'
import {edgeReading} from './relationLanguage.js'
import {versePair} from './verseCatalog.js'
import {edition,readingLink} from './readings.js'
import {ranges} from './segments.js'
import {parseScene} from './shareLink.js'

// This editorial path quotes existing records. Reversing the itinerary
// never changes the direction, source or meaning of an individual edge.
const chain=['G78','G29','G31','G30']
export function isWristPath(path){
 if(path?.kind!=='bridge'||!path.member||path.member.point!=='LU7'||!path.toRoute)return false
 const order=path.reverse?[...chain].reverse():chain
 return path.edges.length===order.length&&path.edges.every((e,i)=>e.id===order[i])
}
export function bridgeLesson(side='L',lang=timeLang(),reverse=false){
 const path=readingPath(reverse?'LI':'LU7',reverse?'LU7':'LI')
 if(!isWristPath(path)||!['L','R'].includes(side))return
 const w=(cn,en)=>word(cn,en,lang)
 const title=reverse?w('从大肠经回看腕后，箭头会反过来吗？','From the Large Intestine channel to the wrist. Do the arrows reverse?'):
   w('从腕后读到大肠经，线和箭头各说什么？','From the wrist to the Large Intestine channel. What do the arrows mean?')
 const limit=w('编者选读。读图顺序不等于原文顺序。人体只供辨认位置，图中没有从穴位直通脏器的管道。讲稿与位置待复核。','Editorial sequence, independent of textual order. Anatomy is for orientation. The diagram shows no duct from a point to an organ. Text and positions await review.')
 const pair=versePair(0,lang),hand=side==='R'?w('右侧','Right'):w('左侧','Left')
 const reading=pair.lines.map(({reading})=>reading)
 function step(ids,label,part,text,cue,address,groups,extra,overlay){
   const hash='#scene/1/'+address,scene=parseScene(hash)
   if(!scene)throw Error('Unknown bridge view '+hash)
   const refs=ids.map(id=>edgeReading(edges.find(e=>e.id===id),lang))
   if(refs.some(v=>!v))throw Error('Missing source for '+ids.join(' '))
   const models=groups.map(key=>key+' · '+ranges(key).map(row=>row.source).join(', '))
   const sources=refs.map(({id,locator,url})=>({label:id+' · '+locator,url}))
   const arrows=refs.map(({id,a,b,verb})=>id+' · '+a+' — '+verb+' → '+b)
   const reviews=[...ids.map(id=>'graph/'+id),...extra].map(key=>[label,key])
   return {label,part,text,cue,hash,scene,models,reviews,sources,arrows,overlay}
 }
 const start=step(['R03','R04','R05'],w('腕后分支','Wrist branch'),hand+' · '+pair.title,
   w('先找原句里的“大指”和“次指”。金色到拇指，青色指向食指。颜色与虚线是编者加的。','Find 大指 and 次指. Gold leads to the thumb and teal to the index finger. Colour and dashes are editorial.'),
   w('原句写腕后，未指定列缺。接下来选列缺作目录示例，不能用它替代原文的区域。','The passage says “behind the wrist”. It does not name LU7. We use LU7 as a catalogue example, without equating it with this region.'),
   'shot/fork/LU.hands/'+side+'/840',['hands'],['reading/LU-surface','reading/LU-fork','shot/fork/LU.hands'])
 start.quote=reading.map(r=>'「'+r.line+'」').join('　')
 for(const r of reading)start.sources.push({label:edition.chapter+' · '+r.heading+' · '+w('第 '+r.start+' 字起','character '+r.start),url:readingLink(r)})
 const steps=[start,
   step(['G78'],w('穴位归属','Catalogue'),hand+' · '+w('列缺 LU7','Lieque LU7'),
    w('看腕边的标记。LU7 的字母告诉我们，列缺列在肺经目录里。数字用来查找。','Look for the wrist marker. LU places Lieque in the Lung channel catalogue. The number identifies the entry.'),
    w('这一箭头从列缺指向肺经，依据是名称与编号。它不描述两点间的距离。','The arrow points from LU7 to its channel. It records a name and code, without measuring distance.'),
    'route/LU/LU7/'+side,[],['route/LU','shot/belongs/G78']),
   step(['G29'],w('经与脏','Channel and organ'),hand+' · '+w('肺经与肺','Lung channel and Lung'),
    w('从腕边把视野放大，沿肺经回看胸前。图中另放肺的轮廓，帮助辨认位置。','Widen the view from the wrist to the chest. The separate lung outline is a visual landmark.'),
    w('“属”记录传统配属。轮廓的位置不能说明经线在体内怎样走。','The recorded link is a traditional association. The lung outline does not map an internal route.'),
    'route/LU/-/'+side,['lungs'],['route/LU','organ/lungs','shot/chain/G29'],'lungs'),
   step(['G31'],w('表里关系','Traditional pair'),w('肺与大肠','Lung and Large Intestine'),
    w('暂时收起经线。两个形状帮助找到不同部位。“表里”是这里要查的传统关系。','Set the channel lines aside. Locate the two shapes and check the traditional interior–exterior pairing.'),
    w('“肺 → 大肠”沿资料方向列出。两者在同一画面上，是为了对照概念，不能从图上推出物理连接。','The stored arrow runs from Lung to Large Intestine. Showing both shapes compares concepts and cannot establish a physical connection.'),
    'parts/lungs,colon/-/L/-',['lungs','colon'],['organ/lungs','organ/colon','shot/relation/G31']),
   step(['G30'],w('换一条经','Other channel'),hand+' · '+w('大肠经与大肠','Large Intestine channel and Large Intestine'),
    w('看大肠经的体表线，再找单独显示的大肠。沿这条线回看食指一端。','Find the surface line and the separate colon model. Follow the line towards the index finger.'),
    w('这一步按“大肠经 → 大肠”核对“属”。若从大肠查回大肠经，阅读顺序反过来，资料方向仍不变。','Check the channel → organ link. Looking up the channel from the organ reverses the reading order while preserving the source arrow.'),
    'route/LI/-/'+side,['colon'],['route/LI','organ/colon','shot/chain/G30'],'colon'),
   step(['G83'],w('回看食指','Index finger'),hand+' · '+w('商阳 LI1','Shangyang LI1'),
    w('找到食指一端的商阳。它列在大肠经。再回到两句原文，哪一句也写到了食指？','Find Shangyang near the index fingertip. LI1 belongs to the Large Intestine channel. Which of the two passages also mentions the index finger?'),
    w('把商阳与“次指”放在一起读，是编者的提问。两条目录记录没有新增一条从列缺到商阳的直接关系。','Pairing LI1 with 次指 is an editorial question. The two entries do not create a direct LU7 to LI1 link.'),
    'route/LI/LI1/'+side,[],['route/LI','shot/belongs/G83'])]
 if(reverse)steps.reverse()
 return {id:'wrist-bridge',kind:'bridge',lang,side,reverse,title,limit,steps}
}
