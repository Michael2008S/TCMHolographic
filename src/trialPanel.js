import {reviewSlip} from './reviewSlip.js'
import {downloadText} from './storySheet.js'
import {parseScene} from './shareLink.js'
import {trialScope} from './trialPath.js'
import {studyView} from './studyViews.js'

function el(host,tag,text){
 const a=document.createElement(tag)
 a.textContent=text
 host.append(a)
 return a
}
// The list lasts for this page only. Importing never applies a model change,
// starts playback, publishes a lesson or updates a professional review.
export function trialPanel({openViews,openStudy,openCourse}){
 let report=null,revision=0,message=''
 function reset(){
   revision++
   report=null
   message=''
 }
 return host=>{
   const version=document.querySelector('meta[name=guanluo-version]').content
   const build=document.querySelector('meta[name=guanluo-build]').content
   host.innerHTML=`<summary>按匿名复查结果试编</summary>
     <p>只在本页核对相同构建的“含复查的结果”。文件不上传、不写入浏览器存储。复查选项需要人工如实填写，试编不会变更公开内容或专业复核状态。</p>
     <div class="makerTools"><button id="trialImport">选择复查文件</button><input type="file" id="trialFile" accept=".json,application/json" hidden><button id="trialClear">清空试编清单</button></div>
     <p id="trialStatus" role="status"></p><div id="trialRows"></div>`
   const $=id=>host.querySelector('#'+id)
   const rows=$('trialRows'),file=$('trialFile')
   const exit=fn=>()=>{
     if(!host.isConnected)return
     document.getElementById('dialog').close()
     fn()
   }
   function render(){
     $('trialStatus').textContent=message||report?.advice||('当前版本 '+version+' · '+build+'。请在配套验收表核对重复反馈、资料、配准和两类手机。')
     $('trialClear').disabled=!report&&!message
     rows.replaceChildren()
     if(!report)return
     if(!report.items.length)el(rows,'p','尚无两人提出的同一候选。')
     for(const item of report.items){
       const row=el(rows,'article','')
       row.dataset.stage=item.stage
       el(row,'strong',item.name)
       el(row,'p',item.reason)
       const tools=el(row,'div','')
       tools.className='makerTools'
       const scene=parseScene(item.hash)
       const slip=reviewSlip(item,version,build)
       if(slip)el(row,'button','保存复核单').onclick=()=>downloadText('review-'+build+'.txt',slip,'text/plain')
       if(scene?.kind==='net'&&item.kind==='course'){
         el(tools,'button','逐条查阅').onclick=exit(()=>openStudy(scene))
         const resolveTrial=trialScope(item)
         if(resolveTrial&&openCourse)el(tools,'button','本机试读').onclick=exit(()=>openCourse(scene,resolveTrial))
       }
       if(scene?.kind==='study'&&studyView(item.hash)){
         el(tools,'button','核对原画面').onclick=exit(()=>openStudy(scene))
         if(item.stage==='consider')el(tools,'button','用这组原画面试编').onclick=exit(()=>openViews(item.hash))
       }
     }
   }
   $('trialClear').onclick=()=>{reset();render()}
   $('trialImport').onclick=()=>file.click()
   file.onchange=async()=>{
     const f=file.files?.[0]
     file.value=''
     if(!f)return
     reset()
     const turn=revision
     message='正在核对文件与本机目录…'
     render()
     try{
       if(f.size>32768)throw Error()
       const {trialIntake}=await import('./trialIntake.js')
       const result=await trialIntake(JSON.parse(await f.text()),version,build)
       if(turn!==revision)return
       report=result;message=''
     }catch{
       if(turn!==revision)return
       message='无法使用此文件。请核对版本、构建编号、字段和完整性。本页试编清单已清空。'
     }
     if(host.isConnected)render()
   }
   render()
 }
}
