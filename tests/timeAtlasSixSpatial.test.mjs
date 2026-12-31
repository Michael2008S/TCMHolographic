import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {build} from 'esbuild'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {outlineContext as context} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,lessonKey,linkFor,targetPassage} from '../src/timeAtlasSixOutlines.js'
import {questionSet} from '../src/timeAtlasSixContext.js'
import {spatialReading} from '../src/timeAtlasSixSpatial.js'
import {neckRegion,fitRegion} from '../src/timeAtlasSixSpatialStage.js'
import {localGuide} from '../src/timeAtlasSixSpatialSpeech.js'
import {spatialTools} from '../src/timeAtlasStage.js'
import {plan} from './test-plan.mjs'
import {replayStory} from './six-story-replay.mjs'

const cases={route:[4,12,31],places:[4,10,40],records:[4,15,32],guide:[4,13,26],link:[4,14,32]}
for(const [key,totals] of Object.entries(cases)){
 test('六经三维辨读 · 故事回放 · '+key,()=>replayStory('spatial',key,'sp',totals))
}

const nameList=['太阴','少阴','厥阴','少阳','太阳','阳明']
const slots=['亥子丑','子丑寅','丑寅卯','寅卯辰','巳午未','申酉戌']
const branches='亥子丑寅卯辰巳午未申酉戌'
const gua=['坤','复','临','泰','大壮','夬','乾','姤','遯','否','观','剥']
const open=(name='太阴',branch='丑')=>enterLesson('sp',startOutline(context.find(branch),name),context)
const press=(s,...ids)=>ids.reduce((state,id)=>changeOutline(state,id),s)
const view=(s,concealed=false)=>outlineHtml(s,context,concealed,false)
const visit=(s,id)=>enterLesson(linkFor(s,id),s,context,undefined,id)

test('每个镜头、手足和文字开关互不代答。撤图后不留控件、图名或画布',()=>{
 for(let i=0;i<64;i++){
   let s=press(open(),'spGuide','spAnswer0')
   for(const [k,key] of ['spTurn','spScale','spRoute1','spMore','spMap','spMask'].entries())if((i>>k)&1)s=press(s,key)
   const r=spatialReading(s),html=view(s)
   const name=i&4?'手太阳小肠经':'足太阳膀胱经'
   assert.equal(r.site,'头项')
   assert.equal(r.word,i&32?undefined:'拘紧、疼痛')
   assert.equal(r.idea,!(i&32)&&i&8?'借足经贯通上下举例，手经仍可对看':undefined)
   assert.equal(r.mark,i&32?'未作答':'答对了')
   if(i&32)assert.doesNotMatch(html,/id="spWhy"/)
   else assert.match(html,/id="spWhy">描述里写着“拘紧、疼痛”/)
   assert.equal(r.frame,i&16?undefined:(i&1?'侧面':'背面')+' · '+(i&2?'全身':'局部'))
   assert.equal(r.legend,i&16?undefined:name)
   assert.equal(r.mapLine,r.legend)
   if(i&16){
     assert.doesNotMatch(html,/id="sp(Scene|Legend|Route[01]|Region|MapLine|Frame|Scale|Turn)"|手太阳小肠经|足太阳膀胱经|颈后/)
     for(const id of ['spRoute0','spRoute1','spScale','spTurn'])assert.equal(press(s,id),s)
     const back=press(s,'spMap')
     assert.equal(spatialReading(back).legend,name)
     assert.deepEqual(press(back,'spMap'),s)
   }
   if(i&32){
     assert.doesNotMatch(html,/拘紧|疼痛|脉位偏浮|怕冷|贯通上下|id="sp(Word|More|Trace|Idea)"/)
     assert.equal(press(s,'spMore'),s)
     assert.equal(linkFor(s,'spTrace'),undefined)
     assert.equal(enterLesson('ol',s,context,undefined,'spTrace'),s)
     assert.equal(spatialReading(press(s,'spAnswer1')).mark,'答对了')
     assert.match(view(press(s,'spAnswer1')),/id="spWhy">部位只回答在哪里。缺了描述/)
     assert.equal(press(s,'spAnswer1','spMask').answer,null)
   }
   assert.equal(press(s,'spMode0'),s)
 }
})

test('少阳三处的原词、动作和取象分开。答后换部位、遮词再切换都不泄露旧材料',()=>{
 for(const [i,[site,word,act,region,idea]] of [
    ['口','苦','说话时张合','口部','借火味说苦'],
    ['咽','干','吞咽','咽部','借近火易干作比'],
    ['目','眩','眨眼','眼部','借动摇联想风与火']].entries()){
   const s=press(open('少阳','卯'),'spSpot'+i,'spTurn','spGuide','spMore','spAnswer0')
   const r=spatialReading(s)
   assert.deepEqual([r.site,r.word,r.act,r.region,r.idea,r.mapLine],[site,word,act,region,idea,region])
   assert.equal(press(s,'spSpot'+i),s)
   assert.doesNotMatch(view(s),/id="sp(Legend|Route[01])"|太阳膀胱经|太阳小肠经/)
   const next=press(s,'spSpot'+(i+1)%3)
   assert(view(s).includes('id="spWhy">描述里写着“'+word+'”'))
   assert.equal(next.answer,null)
   assert.doesNotMatch(view(next),/id="spWhy"/)
   assert(next.more&&next.side&&next.guide)
   const hidden=press(s,'spMask','spAnswer1','spSpot'+(i+2)%3)
   assert.equal(hidden.answer,null)
   assert.equal(spatialReading(hidden).line,'只见部位，描述已遮。')
   assert.doesNotMatch(view(hidden),/苦|干|眩|吞咽|眨眼|说话时|借开合说枢|id="sp(Act|Hinge|Idea|Trace|Word|More)"/)
   for(const id of ['spRoute0','spRoute1','spMore','spCol1'])assert.equal(press(hidden,id),hidden)
   const restored=press(hidden,'spMap','spMask')
   assert.doesNotMatch(view(restored),/id="sp(Region|Scene|MapLine|Act|Hinge|Idea)"/)
   assert.equal(press(restored,'spSpot'+i).spot,i)
   const reset=press(restored,'spMode2','spMode1')
   assert.deepEqual(reset,press(open('少阳','卯'),'spGuide'))
 }
})

test('三栏的八种组合 × 三问 × 两答。只认所问栏，遮住后讲解和反馈也撤回原值',()=>{
 const values=['我觉得怕冷','旁人见他加衣','36.6 ℃']
 const lines=['怕冷见于自述。','加衣见于他人观察。','数值见于测量。']
 for(let bits=0;bits<8;bits++)for(let i=0;i<3;i++){
   let s=press(open(),'spMode2','spAsk'+i,'spGuide')
   for(let j=0;j<3;j++)if(bits&(1<<j))s=press(s,'spCol'+j)
   const missing=!!(bits&(1<<i))
   const r=spatialReading(s)
   assert.equal(r.mark,'未作答')
   assert.equal(r.line,missing?'本问所需的一栏已遮。':lines[i])
   const title=['自述','观察','测量'][i]
   const reason=missing?'缺的是'+title+'。':'这一问有'+title+'作依据。'
   assert.doesNotMatch(view(s),/id="spWhy"/)
   for(let n=0;n<2;n++){
     const chosen=press(s,'spAnswer'+n),html=view(chosen)
     assert.equal(spatialReading(chosen).mark,n===+missing?'答对了':'再想一想')
     assert(html.includes('id="spWhy">'+reason))
     assert.doesNotMatch(view(press(chosen,'spAsk'+(i+1)%3)),/id="spWhy"/)
     assert.doesNotMatch(view(press(chosen,'spCol'+i)),/id="spWhy"/)
     assert.doesNotMatch(html,/id="sp(Scene|Legend|Trace|Map|Region|Word|Site|More|Mask|MapLine)"/)
     for(const [j,value] of values.entries()){
       assert.equal(html.includes(value),!(bits&(1<<j)))
       assert.equal(press(chosen,'spCol'+j).answer,null)
       assert.equal(press(chosen,'spAsk'+j).answer,i===j?n:null)
     }
     assert.equal(press(chosen,'spGuide').answer,n)
     assert.doesNotMatch(view(press(chosen,'spGuide')),/id="sp(Line|Voice|Listen)"/)
   }
 }
})

test('试读六行十八个时相位，进出六课不移动教材。回查只查当处提纲',()=>{
 const links={Outline:'ol',Evidence:'ev',Gates:'gt',Phases:'ph',Keys:'mk',Context:'cx'}
 for(const [i,slot] of slots.entries())for(const [j,branch] of [...slot].entries()){
   const s=open(nameList[i],branch)
   assert.equal(s.mode,+(i===3))
   assert.equal(press(s,'olHour'+j),s)
   assert(view(s).includes('id="spGua">'+gua[branches.indexOf(branch)]+'</span>'))
   for(const [n,name] of nameList.entries()){
     const target=press(s,'spName'+n)
     assert.equal(target.branch,slots[n].includes(branch)?branch:slots[n][0])
     assert.equal(target.name,name)
     assert.deepEqual(spatialReading(s),spatialReading(target))
   }
   for(const [button,key] of Object.entries(links)){
     const id='sp'+button
     assert(view(s).includes('id="'+id+'"'))
     assert(targetPassage(s,key,id),id+' 同行同支也要保留三维课回程')
     const dest=visit(s,id)
     assert.deepEqual([lessonKey(dest),dest.name,dest.branch],[key,s.name,s.branch])
     assert(view(dest).includes('id="'+key+'Spatial"'))
     assert(targetPassage(dest,'sp',key+'Spatial'),key+'Spatial 同行同支仍按当前行另开材料')
     assert.deepEqual(visit(dest,key+'Spatial'),s)
   }
   for(const [mode,spot,name,clue] of [[0,0,'太阳',1],[1,0,'少阳',0],[1,1,'少阳',1],[1,2,'少阳',2]]){
     const here=press(s,'spMode'+mode,'spSpot'+spot)
     assert(targetPassage(here,'ol','spTrace'))
     const traced=visit(here,'spTrace'),range=slots[nameList.indexOf(name)]
     assert.deepEqual([traced.name,traced.clue,traced.branch],[name,clue,range.includes(branch)?branch:range[0]])
   }
 }
})

test('盲练揭晓后按题行和题列进入，离开时相、遮名和配经遮挡三种情形互相隔离',()=>{
 const s=open()
 for(const [i,branch] of [...branches].entries()){
   let round=press(visit(s,'spBlind'),'cxCol'+i)
   assert.equal(round.mode,3)
   for(const [index,question] of questionSet(branch).entries()){
     assert.equal(round.at,index)
     assert.doesNotMatch(view(round),/id="cxSpatial"|spScene|spHost|spClock/)
     assert.equal(linkFor(round,'cxSpatial'),undefined)
     assert.equal(enterLesson('sp',round,context,undefined,'cxSpatial'),round)
     const shown=press(round,'cxGuess0','cxShow')
     assert(targetPassage(shown,'sp','cxSpatial'))
     const target=visit(shown,'cxSpatial')
     assert.deepEqual([target.name,target.branch,target.mode],[question.name,branch,+(question.name==='少阳')])
     round=press(shown,'cxNext')
   }
 }
 const gated=press(visit(s,'spGates'),'gtMask')
 const undated=press(visit(s,'spPhases'),'phMode2','phDay')
 for(const [item,id] of [[gated,'gtSpatial'],[undated,'phSpatial']]){
   assert(!view(item).includes('id="'+id+'"'))
   assert.equal(linkFor(item,id),undefined)
   assert.equal(enterLesson('sp',item,context,undefined,id),item)
 }
 const guided=press(s,'spGuide')
 assert.doesNotMatch(view(guided,true),/足太阳膀胱经|手太阳小肠经|id="sp(MapLine|Scene|Legend|Map|Route[01])"/)
 for(const id of ['spRoute1','spMap','spTurn','spScale'])assert.equal(changeOutline(guided,id,true),guided)
 assert(view(press(guided,'spMode1'),true).includes('id="spRegion">口部'))
})

test('原人体网格上的四个区域。侧视中心均落在轮廓内，换线与撤图不保留别的路线',async()=>{
 const bytes=readFileSync(new URL('../data/lung-meridian.glb',import.meta.url))
 const model=await new GLTFLoader().parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')
 const body=model.scene.getObjectByName('Body')
 const tools=spatialTools({geometry:body.geometry,lungSides:[]})
 const {Ray,vector,regions,routes,routeLayer,Group}=tools
 assert.equal(tools.source.geometry,body.geometry)
 assert.equal(neckRegion([]),undefined)
 assert.equal(neckRegion([{id:'BL',sides:[{line:[]},{line:[]}]}]),undefined)
 const neck=neckRegion(routes)
 assert(Math.abs(neck[0][0])<.005&&neck[0][1]>.53&&neck[0][1]<.60&&neck[0][2]<0)
 for(const [i,region] of [neck,...regions].entries()){
   const [[x,y,z],radius]=fitRegion(region,body,Ray,vector)
   const range=[[.53,.60],[.62,.65],[.54,.59],[.67,.70]][i]
   assert(y>range[0]&&y<range[1])
   assert(Math.abs(z-region[0][2])<radius)
   const edges=[1,-1].map(dir=>new Ray(vector([x,y,dir]),vector([0,0,-dir])).intersectObject(body)[0].point.z)
   assert(z<edges[0]&&z>edges[1],'轮廓内 '+i)
   assert(new Ray(vector([1,y,z]),vector([-1,0,0])).intersectObject(body).length>0)
 }
 const group=new Group(),show=routeLayer(group,tools.source,true)
 const counts=[]
 for(const code of ['BL','SI',null,'BL']){
   show(code?[routes.findIndex(r=>r.id===code)]:[])
   const tubes=[]
   group.traverseVisible(obj=>{
     assert(!obj.isLine,'不含全身经线底图')
     if(obj.isMesh)tubes.push(obj.geometry)
   })
   if(code){
     const expected=routes.find(r=>r.id===code).sides.flatMap(s=>[s.line,s.branch].filter(Boolean))
     assert.equal(tubes.length,2*expected.length)
     for(const [j,tube] of tubes.entries()){
       const points=tube.parameters.path.points.map(v=>v.toArray())
       assert.deepEqual(points,expected[Math.floor(j/2)])
     }
   }
   counts.push(tubes.length)
 }
 assert.deepEqual(counts,[8,4,0,8])
})

test('本机朗读拒绝网络和非中文，不抢占别的声音。撤词后迟到的结束和错误回调不能影响新句',()=>{
 const guide=localGuide(),spoken=[],messages=[]
 let cancels=0
 const remote={lang:'zh-CN',localService:false},local={lang:'zh-CN',localService:true}
 const engine={speak:m=>spoken.push(m),cancel:()=>cancels++,getVoices:()=>[remote,{lang:'en',localService:true},{lang:'zh',localService:'yes'}]}
 const system={speechSynthesis:engine,SpeechSynthesisUtterance:class{constructor(text){this.text=text}}}
 const say=t=>guide.listen(system,t,(active,failed)=>messages.push([active,failed]))
 say('只见部位，描述已遮。')
 assert.deepEqual(messages.pop(),[false,true])
 engine.getVoices=()=>[remote,local]
 engine.speaking=true
 say('旧句')
 guide.stop()
 assert.equal(cancels,0)
 assert.equal(spoken.length,0)
 engine.speaking=false
 say('第一句')
 assert.equal(guide.active,true)
 assert.equal(spoken[0].voice,local)
 spoken[0].onstart()
 guide.stop()
 assert.equal(cancels,1)
 say('第二句')
 assert.equal(spoken[1].text,'第二句')
 assert.equal(spoken[1].voice,local)
 const count=messages.length
 spoken[0].onend()
 spoken[0].onerror()
 assert.equal(messages.length,count)
 assert.equal(guide.active,true)
 spoken[1].onstart()
 spoken[1].onend()
 assert.equal(guide.active,false)
 assert.deepEqual(messages.pop(),[false,false])
 say('只有结束事件')
 spoken[2].onend()
 assert.deepEqual(messages.pop(),[false,true])
 say('取消')
 say('不要排队')
 assert.equal(cancels,2)
 assert.equal(spoken.length,4)
 engine.speak=()=>{throw Error('未能启动')}
 say('回退')
 assert.deepEqual(messages.pop(),[false,true])
 guide.stop()
 assert.equal(cancels,3)
})

test('无效动作无副作用，含隐藏栏和越界状态。内容与研读资料、患者资料和网络分离',async()=>{
 const secret={title:'内部材料甲',excerpt:'内部材料乙',subject:'内部材料丙'}
 const s=open()
 for(const state of [s,press(s,'spMap','spMask'),press(s,'spMode1','spGuide','spMore'),
   press(s,'spMode2','spCol2','spAsk2','spGuide','spAnswer1')]){
   const before=structuredClone(state)
   for(const id of ['spName6','spRoute2','spSpot3','spMode3','spCol3','spAsk3','spAnswer2','olHour3','spMask ','spSpot00','spGuide0','__proto__',null,{},1]){
     assert.equal(press(state,id),state)
     assert.equal(linkFor(state,id),undefined)
   }
   assert.deepEqual(state,before)
   const html=view(state)
   assert.equal(outlineHtml({...state,private:secret},{...context,archive:secret},false,false),html)
   assert.doesNotMatch(html,/内部材料|ISBN|file:\/\/|\/Users\/|<script|<img|data-study|data-source|data-share|data-book|<input/)
   const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
   assert.equal(ids.length,new Set(ids).size)
 }
 const {metafile}=await build({entryPoints:['src/timeAtlasSixWindows.js'],external:['./timeAtlasSeminars.js'],bundle:true,metafile:true,write:false,format:'esm'})
 assert(!Object.keys(metafile.inputs).some(f=>f.includes('SixSpatial')))
 for(const path of ['','View','Style','Stage','Speech'].map(s=>'src/timeAtlasSixSpatial'+s+'.js').concat(
   'src/timeAtlasSixEntries.js','src/timeAtlasStage.js',
   'prompts/six-spatial.prompt.md','prompts/views/six-spatial__board.ui.svg','.pdd/cards/six-spatial.prompt.svg',
   '.pdd/records/prompts/six-spatial.json',...Object.keys(cases).flatMap(k=>['user_stories/six-spatial-'+k+'.md','tests/six-spatial-'+k+'.json']))){
   const result=plan('changed',[path])
   assert.deepEqual(result.unmapped,[],path)
   for(const key of ['time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite'])assert(result.keys.includes(key),path+' / '+key)
 }
})
