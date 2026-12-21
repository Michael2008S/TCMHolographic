// Run from the repository root after npm run build:site and npm run review.
// No model credentials, platform speech capture or remote host required.
import {createServer} from 'node:http'
import {spawn,execFileSync} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {once} from 'node:events'
import {buildInfo} from '../tools/build-info.mjs'
import pkg from '../package.json' with {type:'json'}

const groups={
 v414:['groupReview','bridgeLesson','motionLesson','fieldChat','fieldDepth'],
 v413:['verseShare','verseGuide','versePlaces','fieldFinder','cultureFinder'],
 v4121:['retryLesson','draftGuard'],
 v412:['deckLink','deckSheet','plateCatalog','fieldJourney','versePairs','fieldFile','fieldPlanes','studyTabs','handSources','filmLanguages','compoundLesson','cultureQuestions','surfaceShader','boneCompare'],
 v411:['continuousEdits','regionalLayers','cultureHome','field','timeWords','seasonCulture','pairedPaths','cultureLinks'],
 v4101:['pairContinuity','archiveRestore','longTour'],
 v410:['worksJourney'],
 v34:['lectureSide','relationShots','detailShots','topicShots','sourceTrail','flash','flashDefault'],
 v35:['returnHome','observationFlow','observation','ringEdit','observationPrivacy','fieldKit'],
 v36:['fingers','combinedMap','seriesCard','serviceCards','languages','packReview','packUpgrade','desktopRecovery'],
 v48:['ordinaryViews','studyCompare','viewDeck','viewPlanes','trialPanel','courseStudy','localCourses','trialCreator','trialCards'],
 v47:['choiceParity','creatorEvidence','phasePair','pathSequence','receiverPreview'],
 v461:['subjectFollowup','pointCodes','pocketViewport','creatorContrast'],
 v46:['spacedPoints','fieldReview'],
 v45:['spokenMotion','finderPair','relationFocus','pathReview'],
 v441:['bookmarkSide','namedPairs'],
 v44:['neighborCard'],
 v43:['diaphragmPeer'],
 v421:['graphSide','defaultReceiver'],
 v42:['pointLessons','relationPath','relationLanguage','relationCard'],
 v41:['heldLesson','wristShot'],
 v401:['guideSearch','creatorFallback'],
 v40:['lobeFit','surfaceAudit','footStudy','channelLessons','studyLanguages','findDetails','shotLanguages','sceneLanguages','dictationLanguage','creatorClip','creatorLanguages','reviewProgress','starterTasks'],
 v39:['publicQuestions','frameDialogue','frameShots','detailProgress','revisit'],
 v381:['frameShare','framePoster'],
 v38:['wristExtra','handMuscles','muscleGroups','lungLobes','studyBreath','valveCycle','qiDirections','qiComparison','reviewWork','reviewDiff','edition','editionViewer'],
 v37:['shareTarget','lessonLanguage','progressLessons','dataGuide'],
 workbench:['centerBrowser','detailsBrowser','modelQualityBrowser','lungWorkbench','zoomBrowser','release-parts'],
 roadmap:['publicScene','roadmapAI','personalMap','plainReview','flight','creator'],
 core:['labelClearance','sceneMedia','sceneContext','spatial','networkLink','sharing','welcome','renderQuality','compact','finder','browser','stage','explore','immersive','classroom','review','reviewNotes','inspection','portable','planner-browser'],
 body:['pulseStudy','sideCuts','sideChange','vitals','detailAtlas','networkPairs','plate','passage','layerRoutes','theory','twins','variations','scroll','day','readings'],
 story:['daily','orientation','firstWalk','quickstart','navigation','multiple','viewState','narrated','turns','liveGuide','fork','themes','visits','visitLayers','visitBackup'],
 exhibits:['landPause','visitLand','visitTube','visitHand'],
 time:['day','clockComparison','terms','seasons','life','ink','inkExhibits','sceneMedia'],
 site:['pwa-update','meshDemand','passageDemand','boneDemand','deviceCheck','peerJourney','deckSite','networkSite','timeSite','pwa','site','mobile-site','living','depth','immersive'],
 film:['film']
}
const args=process.argv.slice(2)
const selected=args.length?[...new Set(args)]:Object.keys(groups)
if(selected.some(k=>!Object.hasOwn(groups,k)))throw Error('请选择 '+Object.keys(groups).join('、'))
const env={...process.env,GUANLUO_MOCK_ONLY:'1'}
for(const name of Object.keys(env))if(/^(GUANLUO_(?!MOCK_ONLY$)|DEEPSEEK_|THEME_FILE$|PREVIEW_URL$|RELOAD_OFFLINE$|FAST$|NET_ONLY$)/.test(name))delete env[name]
const {id,version}=buildInfo(await readFile('dist/index.html','utf8'),pkg.version)
await mkdir('.work/next',{recursive:true})

async function siteServer(){
 const type={'index.html':'text/html','atlas.html':'text/html','icon-192.png':'image/png','icon-512.png':'image/png',
   'app.webmanifest':'application/manifest+json','sw.js':'text/javascript','credits.txt':'text/plain','progress.html':'text/html','review-progress.json':'application/json'}
 const html=await readFile('release/site/atlas.html','utf8')
 if(buildInfo(html,version).id!==id)throw Error('请先运行 npm run build:site，使站点和页面版本一致')
 const server=createServer(async(req,res)=>{
   const file=req.url.split('?')[0].slice(1)||'index.html'
   const model=/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/.test(file)
   if(!model&&!Object.hasOwn(type,file)||req.headers.host!=='127.0.0.1:'+server.address().port){
     res.writeHead(404);res.end();return
   }
   try{
     const body=await readFile('release/site/'+file)
     res.writeHead(200,{'Content-Type':model?'application/octet-stream':type[file],'Cache-Control':'no-cache'})
     res.end(body)
   }catch{res.writeHead(500);res.end()}
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 return server
}

const results=[]
for(const group of selected){
 if(group==='workbench'){
   // Keep operator-created review pages and their drafts untouched.
   for(const [name,args] of [['center',['tools/review-center.mjs']],['lung',['tools/review.mjs','--html']]]){
     const file='.work/next/validation-'+name+'.html'
     await writeFile(file,execFileSync(process.execPath,args,{env,maxBuffer:64*1024*1024}))
   }
 }
 const server=group==='site'?await siteServer():null
 const url=server?'http://127.0.0.1:'+server.address().port+'/':''
 const report={group,id,version,tests:[]}
 try{
   for(const name of groups[group]){
     console.log('开始',group,name,id)
     const script=['tests/'+name+'.mjs']
     if(group==='time'&&name==='sceneMedia')script.push('--ink')
     if(server&&!['pwa','peerJourney'].includes(name))script.push(url+(['site','mobile-site'].includes(name)?'':'atlas.html'))
     const started=Date.now()
     const child=spawn(process.execPath,script,{env:group==='workbench'?{...env,GUANLUO_TEST_PAGES:'1'}:env,stdio:'inherit',timeout:name==='film'?2400000:480000})
     const [code,signal]=await once(child,'exit')
     const item={name,code,signal,ms:Date.now()-started}
     report.tests.push(item)
     results.push(item)
     await writeFile('.work/next/check-'+group+'.json',JSON.stringify(report,null,2))
     console.log('结束',group,name,code===0?'通过':'失败',item.ms+'ms')
   }
 }finally{server?.close()}
}
const failed=results.filter(r=>r.code!==0)
console.log('图谱构建',id,'通过',results.length-failed.length,'/',results.length)
if(failed.length){console.error('需检查',failed.map(s=>s.name).join('、'));process.exitCode=1}
