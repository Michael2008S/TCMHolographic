import {parseScene} from './shareLink.js'
import {readingPath,readingPlan} from './relationPath.js'
import {nodeText,say,comparisonNote} from './relationLanguage.js'
import {anchorOf} from './graphSide.js'
import {endpointPlace} from './networkPaths.js'
import {fromStep,storySteps} from './extensionPacks.js'

// Rebuild from two public identifiers. Never copy a graph selection,
// browser history, draft metadata, notes or the sender's list of shots.
export function creatorSequence(hash,lang='zh-CN'){
 const scene=parseScene(hash)
 if(scene?.kind!=='net'||!scene.end)return
 const {root,end,side}=scene
 const path=readingPath(root,end)
 if(!path)return
 const plan=readingPlan(path,side)
 if(!plan.length||plan.length>6)return
 const scenes=plan.map(s=>fromStep({...s,seconds:10}))
 let steps
 try{steps=storySteps({data:{scenes}})}catch{return}
 const anchor={id:anchorOf(root,end),side}
 const tr=(cn,en)=>say(lang,cn,en)
 const pair=[root,end].map(id=>{
   const place=endpointPlace(anchor,id)
   const prefix={L:tr('左侧','Left '),R:tr('右侧','Right '),M:tr('正中','Midline ')}[place]||''
   return prefix+nodeText(id,lang)
 })
 const route=pair.join(' / ')
 const ids=path.edges.map(e=>e.id)
 const source=tr('对读顺序','Reading order')+' · '+route+' · '+ids.join(' · ')+
   tr('。各条资料保持原方向。仅供科普，待复核。','. Source directions unchanged. For learning only. Pending review.')
 return {action:tr('用整段创作','Edit full lesson'),notice:tr('预览全部镜头，确认前保留当前草稿。','Preview all shots. Your draft stays as it is until you confirm.'),
   steps,scenes,ids,route,source,lang,title:route.length>50?route.slice(0,49).trimEnd()+'…':route,note:comparisonNote(path,lang)}
}
