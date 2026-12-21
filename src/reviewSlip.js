import {parseScene} from './shareLink.js'
import {studyView} from './studyViews.js'
import {trialScope} from './trialPath.js'
import {nodes,sources} from './graph.js'
export function reviewSlip(item,version,build){
 const scene=parseScene(item.hash)
 const lines=['观络 '+version+' · '+build,'本机试编 · 未公开 · 待专业复核']
 if(scene?.kind==='net'){
   const resolve=trialScope(item)
   if(!resolve)return
   for(const [a,b] of [[scene.root,scene.end],[scene.end,scene.root]]){
     const path=resolve(a,b)
     lines.push([a,...path.middle,b].map(id=>nodes.get(id).name+' '+id).join(' / '))
     for(const e of path.edges)lines.push(e.id+'　'+e.from+' → '+e.to+'　'+sources[e.source].locator+' '+sources[e.source].url)
   }
   lines.push('□ 中间项与原方向　□ 侧别与正中　□ 三语讲稿与卡片　□ 旧版接收')
 }else{
   const view=studyView(item.hash)
   if(!view||item.stage!=='consider')return
   lines.push(view.label,...view.sources.map(r=>r.label+' '+r.url),...view.reviews.map(r=>r.join('　')),
     '□ 三向网格参照　□ 动画与原位　□ 恢复背景　□ 左右侧及遮挡')
 }
 return [...lines,'□ iPhone 重开　□ Android 重开　□ 来源与范围　□ 记录待修项','本单仅供核查，不改变签核状态。'].join('\n')
}
