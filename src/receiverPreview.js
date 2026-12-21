import {atlasFamilies,familyVersion,localMinor} from './releaseFamilies.js'
import {parseScene} from './shareLink.js'
import {readingPath} from './relationPath.js'
import {channelLessons} from './channelLessons.js'

// A valid network address does not imply that its receiver has the same
// lesson catalogue. Describe only the features of tested release families.
export function receiverFeatures(target,version,full=false){
 const scene=parseScene(target?.original)
 if(scene?.kind!=='net'||!scene.end)return
 const result=(level,text,play=false,card=false,compose=false)=>({level,text,play,card,compose})
 const parsed=/^4\.(\d+)\.(\d+)(?:-preview\.\d+)?$/.exec(version)
 if(!parsed||+parsed[1]>localMinor)return result('unknown','版本未知。无法确认整段讲解、制卡或侧别。请先核对接收版本。')
 const minor=+parsed[1],patch=+parsed[2]
 if(target.reduced&&!full){
   const item=parseScene(new URL(target.url).hash)
   return result('location',(item.kind==='route'?'只能定位到':'仅打开单端图谱 · ')+item.label+'。不包含两端的关系课程。')
 }
 if(target.endpoints&&(minor<2||minor===2&&!patch))
   return result('crossing','此版本会混用侧别。请分别发送起点和终点，完整跨侧网络需 4.2.1 或更新版。')
 const path=readingPath(scene.root,scene.end)
 if(!path)return result('graph','可看关系图并逐条查阅。没有这条整段课程。')
 const minimum=path.kind==='bridge'?11:path.kind==='spaced'?6:path.kind==='neighbors'?4:2
 if(minor<minimum){
   // The old graph offered a channel lesson for some selected edges,
   // including when that edge was just one stop in a longer graph.
   if(minor<2&&['paired','channel'].includes(path.kind))
     return result('play','可看关系图和旧版经脉讲解，不能制卡。讲解按旧版默认侧别播放。',true)
   const related=minor<2&&channelLessons.get(path.edges[0]?.id)
   if(related)return result('partial','可看关系图。旧版播放按钮只讲“'+related.title+'”，不含整段。完整讲解和制卡需 4.'+minimum+' 或更新版。',true)
   return result('graph','可看关系图，不能播放这条完整课程或制卡。需要 4.'+minimum+' 或更新版。')
 }
 const edit=minor>=7
 return result('course','可看关系图、播放整段并制作动态关系卡。'+(edit?'可用整段创作。':''),true,true,edit)
}

export function receiverPreview(){
 const $=id=>document.getElementById(id)
 const box=$('shareCapabilities'),selector=$('receiverVersion')
 const version=document.querySelector('meta[name="guanluo-version"]')?.content
 const options=[[version,'与我同版 · '+version],...[...atlasFamilies].reverse().map(name=>[familyVersion(name),name]),['','版本未知']]
 selector.replaceChildren(...options.filter(([v],i)=>!i||!v||(version||'').split('-')[0]!==v).map(([v,label])=>new Option(label,v)))
 function close(){
   box.hidden=true
   $('checkReceiver').open=false
   selector.selectedIndex=0
   selector.onchange=null
 }
 function render(target,record,here){
   const actual=receiverFeatures(target,here?version:record?.version)
   if(!actual)return close()
   box.hidden=false
   const show=(id,caption,result)=>{
     const el=$(id)
     el.dataset.level=result.level
     el.textContent=caption+' · '+result.text
   }
   show('sentFeatures','当前链接',actual)
   selector.onchange=()=>{
     const v=selector.value
     show('predictedFeatures','用此链接',receiverFeatures(target,v))
     $('fullFeatures').hidden=!target.reduced
     if(target.reduced)show('fullFeatures','粘贴完整编号',receiverFeatures(target,v,true))
   }
   selector.onchange()
 }
 return {render,close}
}
