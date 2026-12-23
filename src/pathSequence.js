import {diaphragmPeer,creatorClip} from './creatorClip.js'
import {parseScene} from './shareLink.js'
import {readingPath,readingPlan} from './relationPath.js'
import {nodeText,say,comparisonNote} from './relationLanguage.js'
import {anchorOf} from './graphSide.js'
import {endpointPlace} from './networkPaths.js'
import {fromStep,storySteps} from './extensionPacks.js'

// Rebuild from two public identifiers. Never copy a graph selection,
// browser history, draft metadata, notes or the sender's list of shots.
export function creatorSequence(hash,lang='zh-CN',resolveTrial){
 const peer=diaphragmPeer(hash)
 if(peer){
   const first=creatorClip(hash),second=creatorClip(peer.hash)
   if(!first||!second)return
   const scenes=[first,second].map(s=>fromStep({...s,seconds:10}))
   const tr=(cn,en)=>say(lang,cn,en)
   const title=tr('同阶段看膈肌','Diaphragm in two views')
   return {title,route:title,steps:storySteps({data:{scenes}}),scenes,ids:[first.id,second.id],
     source:tr('观络 · 胸廓与心肺定格，逐镜附出处','Guanluo · Thorax and pulmonary holds with shot sources'),
     note:tr('两幅各十秒，取景分别复位。对照同一阶段，不能推算距离、位移量或通气量。需 4.20 或更新版。','Two ten-second views at one phase. Cameras reset separately. No distance, displacement or volume estimates. Requires 4.20 or later.')}
 }
 const scene=parseScene(hash)
 if(scene?.kind!=='net'||!scene.end)return
 const {root,end,side}=scene
 const path=readingPath(root,end)||resolveTrial?.(root,end)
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
 const label=path.trial?tr('本机试读 · 未公开','Local trial · Unpublished'):''
 const trialSource=label?label+' · '+tr('中间项','Between')+' '+path.middle.join(' / ')+' · ':''
 const source=trialSource+tr('对读顺序','Reading order')+' · '+route+' · '+ids.join(' · ')+
   tr('。各条资料保持原方向。仅供科普，待复核。','. Source directions unchanged. For learning only. Pending review.')
 return {label,action:tr('用整段创作','Edit full lesson'),notice:(label?label+' · ':'')+tr('预览全部镜头，确认前保留当前草稿。','Preview all shots. Your draft stays as it is until you confirm.'),
   steps,scenes,ids,route,source,lang,title:route.length>50?route.slice(0,49).trimEnd()+'…':route,note:comparisonNote(path,lang)}
}
