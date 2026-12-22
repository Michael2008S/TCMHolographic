import {word} from './timeWords.js'
import {simplifiedCommand} from './chineseScript.js'

// The finder needs names and navigation IDs, never a scene, mesh or camera.
// The course header uses the same strings. It cannot drift away from search.
const titles={
 cage:['膈肌的穹顶往哪儿走？','Which way does the dome move?'],
 pulmonary:['左肺上叶的轮廓怎样变化？','How does the upper left lobe change?'],
 cardiac:['二尖瓣何时打开？','When does the mitral valve open?'],
 forward:['从腕后读到大肠经，线和箭头各说什么？','From the wrist to the Large Intestine channel. What do the arrows mean?'],
 reverse:['从大肠经回看腕后，箭头会反过来吗？','From the Large Intestine channel to the wrist. Do the arrows reverse?']
}
export const courseTitle=(id,lang)=>word(...titles[id],lang)
const aliases={
 cage:['膈肌的穹顶','膈肌试读','膈肌的穹顶往哪走','diaphragm lesson'],
 pulmonary:['左肺上叶的轮廓','左肺上叶试读','upper left lobe lesson'],
 cardiac:['二尖瓣试读','二尖瓣什么时候打开','mitral valve lesson'],
 forward:['从腕后读到大肠经','腕后到大肠经','从列缺读到大肠经','wrist to large intestine'],
 reverse:['从大肠经回看腕后','大肠经到腕后','大肠经回看列缺','large intestine to wrist']
}
const questions=term=>['哪个','哪根','哪一个','哪一根'].flatMap(which=>[
 term+'是'+which+'手指',term+'指的是'+which+'手指',which+'手指是'+term,which+'是'+term
]).concat('which finger is '+term)
export const fingerTerms={'LU-surface':questions('大指'),'LU-fork':questions('次指')}
export const wristTerms=['腕后两句','腕后这两句','腕后两句话','大指和次指有什么区别','大指与次指的区别','大指次指','two lines at the wrist','thumb and index finger',...Object.values(fingerTerms).flat()]
const normalize=s=>simplifiedCommand(s.normalize('NFKC').toLowerCase()).replace(/[\s,，.。?？!！:：“”「」·]/g,'')
const relations=new Set(['表里','相表里','肺和大肠为什么相表里','肺与大肠为什么相表里','肺和大肠相表里','肺与大肠相表里','为什么肺和大肠相表里','interior and exterior','lung and large intestine pairing'].map(normalize))
const catalog=Object.entries(titles).map(([id,[title,english]])=>{
 const bridge=['forward','reverse'].includes(id)
 const words=[title,english,courseTitle(id,'zh-Hant'),...aliases[id]]
 return {id,title,english,bridge,terms:new Set(words.map(normalize))}
})
export function courseEntries(raw,section,pair,edges){
 const q=normalize(raw).replace(/^(请问|我想看|查看|看看|搜索)/,'')
 const entries=[],concept=relations.has(q),all=section==='全部'
 if(concept&&(all||section==='知识')){
   const broad=['表里','相表里','interiorandexterior'].includes(q)
   for(const edge of edges){
     if(edge.relation!=='表里'||!broad&&edge.id!=='G31')continue
     const entry=pair(edge.from+'和'+edge.to,'知识')?.matches?.find(e=>e.via.length===1&&e.via[0]===edge.id)
     if(entry)entries.push({...entry,rank:-2,choose:true})
   }
 }
 for(const {id,title,english,bridge,terms} of catalog){
   const group=bridge?'漫游':'人体'
   if(!all&&section!==group)continue
   const named=terms.has(q)
   const side=bridge&&!named?q.match(/^(左|右|left|right)(?:侧|边|side)?(?:的)?/)?.[0]:null
   const which=side?(/^(右|right)/.test(side)?'R':'L'):null
   if(!named&&!(bridge&&concept)&&!(side&&terms.has(q.slice(side.length))))continue
   for(const hand of bridge?(which?[which]:['L','R']):[null]){
     const reverse=id==='reverse'
     const detail=bridge?(hand==='L'?'左侧':'右侧')+' · '+(reverse?'反读':'正读')+' · 六幅试读':'阶段试读 · 定格与连看'
     const enDetail=bridge?(hand==='L'?'Left':'Right')+' · '+(reverse?'Reverse':'Forward')+' · 6 steps':'Stage lesson · Stops and playback'
     entries.push({rank:-2,kind:'course',key:bridge?'wrist-bridge':id,reverse,side:hand,section:group,title,english,detail,enDetail,
       culture:true,choose:bridge&&!which})
   }
 }
 return entries
}
