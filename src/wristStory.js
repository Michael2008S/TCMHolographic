import {lessonRequest} from './lessonLanguage.js'
import {versePair} from './verseCatalog.js'
import {word} from './timeWords.js'
import {readingLink} from './readings.js'

// Editorial order, side and camera timing are distinct from the quotations.
export function wristStory(raw,lang,context){
 const request=lessonRequest(raw)
 if(!request||request.linked||request.total>120)return
 const match=/^([左右])?(?:侧)?(?:手)?腕后(?:的)?两(?:条)?线$/.exec(request.text)
 if(!match)return
 const side=match[1]?(match[1]==='右'?'R':'L'):context?.side
 if(!['L','R'].includes(side))return {chooseSide:true,total:request.total}
 const w=(a,b)=>word(a,b,lang)
 const title=w((side==='R'?'右':'左')+'腕后两线 · 大指与次指',(side==='R'?'Right':'Left')+' wrist · Thumb and index')
 const lines=versePair(0,lang).lines
 const refs=lines.map(({reading:r,plain})=>({ref:r.heading+' · '+r.start,quote:r.line,note:plain,url:readingLink(r)}))
 const keys=['route:LU','point:LU10','point:LU11','fork:LU.hands']
 const notes=[w('先读段名，沿手太阴肺经找到手腕。图解待核。','Read the heading. Follow the Lung channel to the wrist. Diagram pending review.'),
   '「'+refs[0].quote+'」 · '+w('先找魚際。','Look for 魚際.'),
   w('大指指拇指。穴位标记为编者参照。','大指 means thumb. Point markers are editorial.'),
   '「'+refs[1].quote+'」 · '+w('次指指食指。虚线为编者示意。','次指 means index finger. The dotted line is editorial.')]
 if(request.total>80){
   keys.push('belongs:G83')
   notes.push(w('再核对次指端，参照点由编者选择。','Revisit the index fingertip. The marker is editorial.'))
 }
 if(request.total>100){
   keys.push('route:LI')
   notes.push(w('沿另一经回看食指。','Review the index finger along the other channel.'))
 }
 const scenes=keys.map((key,i)=>({key:key+':'+side,note:notes[i],...(i===1||i===3?{citation:i===1?'w0':'w1'}:{}),seconds:Math.floor(request.total*(i+1)/keys.length)-Math.floor(request.total*i/keys.length)}))
 if(context?.reverse){scenes.reverse();refs.reverse()}
 const source=w('《灵枢·经脉第十》观络整理稿，','Lingshu · Jingmai 10, Guanluo transcription, ')+refs.map(r=>r.ref).join(' / ')+w('。腕侧、穴位参照和镜头为编者选取，待核。','. Side, points and shots are editorial. Pending review.')
 return {title,source,scenes,refs,side}
}
