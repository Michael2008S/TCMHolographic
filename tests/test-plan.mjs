import {groups} from './suite-groups.mjs'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'

// Always resolve group/test pairs against the checked-in manifest. No user paths.
export function select(keys=[]){
 const chosen=new Map()
 for(const key of keys.length?keys:Object.keys(groups)){
   const [group,name,...rest]=key.split('/')
   if(rest.length||!Object.hasOwn(groups,group)||name!==undefined&&!groups[group].includes(name))
     throw Error('未知测试 '+key)
   const wanted=new Set([...(chosen.get(group)||[]),...(name?[name]:groups[group])])
   chosen.set(group,groups[group].filter(n=>wanted.has(n)))
 }
 return chosen
}
const releases=['v4141','v415','v416'].filter(k=>Object.hasOwn(groups,k))
const smoke=['core/welcome','core/finder','core/sceneContext']
const modules=[
 [/^(timeAtlas|journeys)/,'time/clockComparison'],
 [/^timeAtlas(?:$|Book|Library|Study|Seminar|SixWindows|SixOutlines|SixEvidence|SixGates|SixPhases|SixKeys|SixContext|SixSpatial|SixTiming|SixSleep|SixTransition|SixBearing|SixShaoyang|SixYangming|SixTaiyang|SixLevels|SixRecheck|SixEntries|Stage)/,'time/linkedBooks'],
 [/^timeAtlas(?:SixOutlines|SixWindows|SixEvidence|SixGates|SixPhases|SixKeys|SixContext|SixSpatial|SixTiming|SixSleep|SixTransition|SixBearing|SixShaoyang|SixYangming|SixTaiyang|SixLevels|SixRecheck|SixEntries|Stage|Seminars)/,'site/meshDemand site/timeSite'],
 [/^timeAtlas$/,'core/browser core/explore'],
 [/^(guideTask|guideConstraints|guideDecision|guideScript|guideUI|guideRunner|guideTools|guideQuiz|guideEvidence|guideDraft|guideTrace|guideEdition|guideShelf|localQr|guideVerify|guidePlayback|guideTiming|guideDelivery|voice|staticSpeech|narrator|chatKnowledge)$/,'core/welcome core/finder core/sceneContext roadmap/roadmapAI'],
 [/^(agentSchemas|agentKernel|agentBus|agentAdapters|agentBridgeClient|agentRouter|agentModeUI|agentMode|agentPlannerClient|agentPlannerCore|agentByokClient|agentLocale|agentMemory|agentAudit|chatPromptCore|guideStepCore)$/,'core/welcome core/sceneContext roadmap/roadmapAI'],
 [/^(dialogue|models|planCard|guideCard)$/,'core/welcome core/sceneContext roadmap/roadmapAI'],
 [/^interlude$/,'core/welcome core/sceneContext roadmap/roadmapAI roadmap/creator'],
 [/^sceneContext$/,'core/sceneContext roadmap/roadmapAI'],
 [/^cultureClass$/,'v414/bridgeLesson roadmap/creator'],
 [/^timedStory$/,'v4101/longTour roadmap/creator'],
 [/^deviceCheck$/,'site/deviceCheck'],
 [/^(sourceContext|readingEdition|storyboard|shotEvidence)$/,'core/welcome core/finder core/sceneContext roadmap/creator roadmap/roadmapAI'],
 [/^(lessonWebm|lessonMovie|lessonReview|lessonOrigin|lessonEdition|lessonSources|wristStory|creator|storySheet|extensionPacks|lessonReceiver|lessonResume|shortLesson)$/,'roadmap/creator'],
 [/^lessonPhrases$/,'core/finder core/sceneContext roadmap/creator roadmap/roadmapAI'],
 [/^phaseSequence$/,'v414/motionLesson roadmap/creator'],
 [/^cultureLinks$/,'v411/cultureLinks'],
 [/^(meshChunks|renderQuality|meshData|surfaceShader|tissueNames)/,'core/renderQuality core/spatial site/meshDemand v412/surfaceShader'],
 [/^(learning|library|readingMode|bookmark)/,'story/visitBackup story/visits v441/bookmarkSide v37/progressLessons v39/revisit'],
 [/^(frameShots|accessibleViews|motionTerms|packCatalog|heldLesson)$/,'v43/diaphragmPeer v39/frameShots v414/motionLesson'],
 [/^(air|valve|studyCycle|motionCue)/,'v38/studyBreath v38/valveCycle v414/motionLesson'],
 [/^firstWalk$/,'story/firstWalk v413/verseGuide v415/wristGuide'],
 [/^(almanac|seasonPlaces|lifeStages)$/,'time/terms time/seasons time/life v411/seasonCulture'],
 [/^readingMode$/,'core/renderQuality'],
 [/^(app|home|shell|style)$/,'core/welcome core/compact core/finder core/sceneContext story/firstWalk'],
 [/^journal/,'v36/languages story/visits story/visitBackup story/visitLayers v39/revisit site/peerJourney'],
 [/^(chineseScript|languages)$/,'v36/languages v40/studyLanguages v42/relationLanguage'],
 [/^(courseStop|cultureBook|fieldWrist|motionLesson)$/,'v416/courseLook'],
 [/^sceneMedia$/,'core/sceneMedia'],
 [/^scene$/,'core/sceneMedia core/sceneContext core/spatial v38/studyBreath v38/valveCycle v414/motionLesson'],
 [/^readings$/,'body/readings v412/versePairs v413/verseGuide v413/versePlaces site/peerJourney'],
 [/^lobeViewer$/,'v38/lungLobes v40/lobeFit v414/motionLesson'],
 [/^(library|libraryPositions|learning|coursePlaces)/,'v4141/restoreGuard v413/versePlaces story/visitBackup story/daily core/explore v441/bookmarkSide'],
 [/^(atlasIndex|atlasNames|finder|courseSearch)/,'core/finder v45/finderPair v413/cultureFinder v413/fieldFinder v401/guideSearch v40/findDetails'],
 [/^(course|wristGuide|wristCard|wristLink|wristQuestion)/,'v414/bridgeLesson v414/motionLesson v413/verseGuide v413/versePlaces v413/verseShare'],
 [/^(migration)/,'v410/worksJourney v4101/archiveRestore v412/fieldFile v35/observationPrivacy story/visitBackup'],
 [/^(verse|culture|seasonCulture|timeWords|handSources)/,'v413 v412/versePairs v412/handSources v411/seasonCulture v411/timeWords'],
 [/^(field|groupReview|trial|reviewProgress)/,'v414 v413/fieldFinder v412/fieldJourney v412/fieldFile v412/fieldPlanes v35/fieldKit'],
 [/^(motionLesson|bridgeLesson|lessonEdits|lessonDuration|studyMotion)/,'v414 v4121 v412/compoundLesson'],
 [/^(observation|personalMap|revisit|visits)/,'v35 roadmap/personalMap v39/revisit story/visitBackup'],
 [/^(ringScene|bodyRings)$/,'v35/observation v35/ringEdit v35/observationPrivacy'],
 [/^(theory|symbols)$/,'body/theory v38/qiDirections'],
 [/^(network|relation|pairedPaths|pathSequence)/,'core/networkLink body/networkPairs v42 v411/pairedPaths site/networkSite'],
 [/^(cultureTalk|localLesson|creator)$/,'roadmap/roadmapAI'],
 [/^(teacher|pocket)/,'roadmap/teacherReading'],
 [/^(pocket|lecture|sceneAnswer|teacher|shotLanguages)/,'roadmap/roadmapAI v414/fieldChat v39 v34 v461'],
 [/^(welcome|navigation|publicScene|quickstart)/,'core/welcome roadmap/publicScene story/navigation story/quickstart story/firstWalk'],
 [/^(deckLink|courseStop|qiDirections)$/,'v38/qiDirections v414/motionLesson'],
 [/^(deckLink|viewDeck|workArchive|works|viewCreator|viewPlanes)/,'v410 v4101 v48 v412/deckLink v412/deckSheet site/deckSite'],
 [/^(shar|receiver|releaseFamilies)/,'core/sharing v47/receiverPreview v421/defaultReceiver site/pwa']
]
export function plan(mode,paths=[]){
 if(mode==='full')return {mode}
 if(mode==='frames')return {mode,keys:[]}
 const unmapped=[]
 let keys=[],bundle=false,upgrade=false
 if(mode==='core')keys=['core','roadmap']
 else if(mode==='version')keys=['v4121','v413','v414',...releases]
 else if(mode==='changed'){
   for(const path of paths){
     if(path==='.pdd/.gitignore'||path==='pdd.json'||path==='tests/six-story-replay.mjs'||/^tests\/timeAtlasSix(?:Shaoyang|Yangming|Taiyang|Levels)\.test\.mjs$/.test(path)||/^(?:prompts\/six-(?:evidence|gates|phases|keys|context|spatial|timing|sleep|transition|bearing|shaoyang|yangming|taiyang|levels)\.prompt\.md|prompts\/views\/six-(?:evidence|gates|phases|keys|context|spatial|timing)__board\.ui\.svg|prompts\/views\/six-(?:sleep|transition|bearing|shaoyang|yangming|taiyang|levels)__reading\.ui\.svg|\.pdd\/(?:cards\/six-(?:evidence|gates|phases|keys|context|spatial|timing|sleep|transition|bearing|shaoyang|yangming|taiyang|levels)\.prompt\.svg|records\/prompts\/six-(?:evidence|gates|phases|keys|context|spatial|timing|sleep|transition|bearing|shaoyang|yangming|taiyang|levels)\.json))$/.test(path)||
        /^(?:user_stories|tests)\/six-levels-(?:terms|pair|notes|practice|links)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-taiyang-(?:organs|figure|cycle|practice|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-yangming-(?:scales|figures|flow|practice|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-shaoyang-(?:tables|figures|pulse|practice|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-bearing-(?:words|seasons|hours|practice|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-transition-(?:conditions|seasons|records|practice|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-sleep-(?:words|passages|figures|practice|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-timing-(?:layers|compare|withdraw|practice|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-spatial-(?:route|places|records|guide|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-context-(?:season|routes|formula|chapters|blind|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-keys-(?:scope|clue|samples|five|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-phases-(?:scope|relative|scales|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-gates-(?:roles|relation|link)\.(?:md|json)$/.test(path)||
        /^(?:user_stories|tests)\/six-evidence-(?:food|thirst|link)\.(?:md|json)$/.test(path)){
       keys.push(...smoke,'time/clockComparison','time/linkedBooks','site/meshDemand','site/timeSite')
       continue
     }
     if(/^prompts\/(?:six-(?:windows|outlines)\.prompt\.md|views\/six-(?:windows|outlines)__board\.ui\.svg)$/.test(path)||
        /^(?:user_stories|tests)\/six-(?:windows-(?:compare|link)|outlines-(?:read|link))\.(?:md|json)$/.test(path)||
        /^\.pdd\/(?:cards\/six-(?:windows|outlines)\.prompt\.svg|records\/prompts\/six-(?:windows|outlines)\.json)$/.test(path)){
       keys.push('time/clockComparison','time/linkedBooks')
       continue
     }
     if(/^(desktop\/pwa\/icon-(192|512)\.png|tools\/(pwa|pwa-server|site|web-assets|web-compression|web-seminars|web-paths|offline)\.mjs|tools\/(offline\.js|start-pwa\.command)|vercel\.json|src\/install\.html)$/.test(path)){
       keys.push('site/pwa','site/pwa-update','site/site','site/mobile-site')
       continue
     }
     if(['prompts/paired-practice.prompt.md','user_stories/paired-practice.md','tests/paired-practice.json','.pdd/cards/paired-practice.prompt.svg'].includes(path)){
       keys.push('time/linkedBooks')
       continue
     }
     if(path==='src/timeAtlasLibraryData.json'){
       keys.push('time/clockComparison','time/linkedBooks','roadmap/teacherReading')
       continue
     }
     if(path==='data/teacher-readings.json'){
       keys.push('core/sceneContext','roadmap/roadmapAI','roadmap/teacherReading','site/meshDemand','site/pwa')
       continue
     }
     if(/^src\/mobile(Guide|Scene|Assets|Speech|Cache)\.(js|html)$/.test(path)||path==='tests/mobile-guide.mjs'){
       keys.push('site/mobile-site','site/meshDemand')
       continue
     }
     if(path==='tools/mesh-chunks.mjs'||path==='tests/meshChunks.test.mjs'){
       keys.push('site/meshDemand','core/renderQuality','core/spatial')
       continue
     }
     if(path==='src/staticAudioManifest.json'||/^speech\/static-audio\/tts-[0-9a-f]{16}\.mp3$/.test(path)||path==='tools/build-static-audio.mjs'){
       keys.push('core/welcome','core/sceneContext','roadmap/roadmapAI','site/pwa')
       continue
     }
     if(/^tests\/(resources|preview-lanes|preview-suite|browser-pool|metrics|artifacts|shards|verify-shards|run-log|preview)\.mjs$/.test(path)){
       keys.push(...smoke)
       continue
     }
     if(['desktop/build.mjs','desktop/mac-distribution.mjs','desktop/mac-sign.mjs','desktop/test-mac.sh','desktop/test-windows.ps1','tests/mac-package.test.mjs'].includes(path)){
       keys.push('core/portable')
       continue
     }
     if(path==='tests/compatVersions.mjs'){
       keys.push('v47/receiverPreview','v421/defaultReceiver')
       continue
     }
     if(path==='tests/pixels.mjs'){
       for(const [group,names] of Object.entries(groups)){
         for(const name of names){
           const source=readFileSync(new URL('./'+name+'.mjs',import.meta.url),'utf8')
           if(source.includes('./pixels.mjs'))keys.push(group+'/'+name)
         }
       }
       continue
     }
     if(['tools/cloud_preview.py','.github/workflows/cloud-preview.yml','desktop/release-check.mjs','desktop/collect.mjs','.github/workflows/desktop.yml','tools/portable.py','docs/guide-trial.html','tools/downloads.mjs','docs/published-preview.json'].includes(path)){
       keys.push('core/portable')
       continue
     }
     if(/^(docs\/.*\.md|README\.md|AGENTS\.md|CHANGELOG\.md|tests\/[^/]+\.test\.mjs)$/.test(path))continue
     if(/^(?:package(?:-lock)?\.json|\.github\/workflows\/checks\.yml|tools\/(?:build|pwa|site)\.mjs|tests\/(?:validate-all|test-report|chrome|chrome-check|browser-isolation)\.mjs)$/.test(path)){
       keys.push(...smoke,'site/pwa')
       continue
     }
     if(/^tools\/(field-(study|review|journey)|reading-trial)\.mjs$/.test(path)||path==='tests/legacyStudy.mjs'){
       keys.push('v35/fieldKit','v414/groupReview')
       continue
     }
     if(path==='tests/upgradeWorks.mjs'){
       keys.push('site/pwa-update','site/pwa')
       continue
     }
     if(path==='tests/readingUpgrade.mjs'){
       upgrade=true
       keys.push('v413/versePlaces',...releases)
       continue
     }
     if(/^tools\/(?:space[-.]|contribution[-.]|field-kit\.|field-sheet\.html$|acceptance[-.]|functional[-.]|review-kit\.|review-catalog\.|review-snapshot\.|group-dependencies\.)/.test(path)||
        /^(?:tests\/(?:acceptanceBundle|webkit)\.mjs|data\/space-rays\.json|THIRD_PARTY_NOTICES\.md)$/.test(path)){
       bundle=true
       keys.push('v35/fieldKit','v414/groupReview',...releases)
       continue
     }
     // Map the versioned manifest explicitly. The runner unit tests check
     // selection, lanes, duplicates and completeness against these same lists.
     if(['tests/suite-groups.mjs','tests/test-plan.mjs'].includes(path)){
       keys.push(...releases)
       continue
     }
     if(/^tools\/(group-catalog|review-groups|group-work|group-page|functional-cases)\.mjs$/.test(path)){
       keys.push('v414/groupReview','v35/fieldKit',...releases)
       continue
     }
     if(path==='tests/verseReceivers.mjs'){
       keys.push('v413/verseShare',...releases)
       continue
     }
     if(path==='data/public-receiver.json'||path==='tools/check-receiver.mjs'){
       keys.push('core/sharing','v47/receiverPreview','v421/defaultReceiver')
       continue
     }
     if(path==='tests/compatCatalog.mjs'||path==='tests/receiver-cache.mjs'){
       keys.push('v47/receiverPreview','v421/defaultReceiver')
       continue
     }
     if(/^proxy\//.test(path)||path==='tools/chat.mjs'||path==='tools/agentStep.mjs'||path==='tools/planner.mjs'||path==='tools/ollama.mjs'||path==='tools/agent-bridge.mjs'||path==='tools/mcp-server.mjs'||path==='tools/mcp-http.mjs'||path==='tools/mcp-config.mjs'||path==='tools/mcp-demo.mjs'||path==='tools/serve.mjs'||path==='tools/dictation.mjs'||/^tests\/fixtures\/guide-v1\//.test(path)||
        /^tests\/(competition-delivery|guide-trial|guideQr|guide-public|guide-i18n-receiver|guide-g3-interactions|guide-resilience|guide-g5-speech|guide-integration|guide-flash-real|agent-mcp-e2e|agent-first-ui|agent-system2-real|agent-system2-compare|agent-mcp-http-e2e|agent-byok-static-e2e|static-voice-e2e)\.mjs$/.test(path)){
       // Keep paid/public/browser-only guide scripts isolated from suite-groups;
       // map them to offline core/roadmap checks when changed.
       keys.push('core/welcome','core/sceneContext','roadmap/roadmapAI')
       continue
     }
     if(/^tools\/popup\//.test(path)||/^src\/guidePopup\.(js|html)$/.test(path)||path==='tests/guide-popup.mjs'||path==='tools/guide-page.mjs'||path==='tools/guide-release-check.mjs'){
       keys.push('site/pwa','site/site','site/mobile-site')
       continue
     }
     if(path==='tests/timeAtlasCheck.mjs'||path==='tests/six-story-replay.mjs'||path==='tests/six-keys-quiz.mjs'){
       keys.push('time/clockComparison')
       continue
     }
     const file=path.match(/^src\/(\w+)\.(js|css|html)$/)?.[1]
     const matches=file?modules.filter(([re])=>re.test(file)).flatMap(([,value])=>value.split(' ')):
       Object.entries(groups).flatMap(([group,names])=>names.filter(n=>path==='tests/'+n+'.mjs').map(n=>group+'/'+n))
     if(!matches.length){
       unmapped.push(path)
       keys.push(...smoke)
       continue
     }
     keys.push(...matches)
     if(file&&/^(field|course|wrist|verse|atlasIndex|atlasNames|finder|library|migration)/.test(file))keys.push(...releases)
   }
 }else if(mode!=='quick')throw Error('未知模式 '+mode)
 select(keys)
 return {mode,keys:[...new Set(keys)],unmapped,bundle,upgrade,sample:paths.some(p=>p==='tests/compatCatalog.mjs'||p==='tests/compatVersions.mjs'||p==='tests/receiver-cache.mjs'||p==='tests/verseReceivers.mjs'||/^src\/(shar|receiver|releaseFamilies|verseLink|deckLink|wristCard|wristLink)/.test(p))}
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024})
export const untracked=()=>git('ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean)
export function versionOnly(previous,current){
 const a=JSON.parse(previous),b=JSON.parse(current)
 if(typeof b.version!=='string'||a.version===b.version)return false
 a.version=b.version
 if(a.packages?.[''])a.packages[''].version=b.version
 return JSON.stringify(a)===JSON.stringify(b)
}
// Resolve only changes wholly inside existing entry-point registrations.
// The rest of app.js (including the renderer and scene restoration) remains
// a shared dependency and runs the application smoke checks.
export function entryPoints(before,after){
 const modules=[]
 const sections=[
   ['finder','setupFinder({','modelPanel(dialog,chat)'],
   ['versePairs','function openVerses(','const observation=setupObservation('],
   ['library','const favorites=library(','setupDaily({'],
   ['sharing','const sharing=setupSharing({','  series:{']
 ]
 const imports=/^import \{[^{}\n]+\} from '\.\/(?:timeWords|coursePlaces|courseRoom|wristCard|migration)\.js'\n/gm
 let left=before.replace(imports,''),right=after.replace(imports,'')
 for(const [name,start,end] of sections){
   const slice=s=>{
     const a=s.indexOf(start),b=s.indexOf(end,a+start.length)
     if(a<0||b<0||a!==s.lastIndexOf(start))return
     return s.slice(a,b)
   }
   const a=slice(left),b=slice(right)
   if(!a||!b||a===b)continue
   modules.push('src/'+name+'.js')
   left=left.replace(a,'');right=right.replace(b,'')
 }
 return modules.length&&left===right?modules:['src/app.js']
}
export function changes(base='HEAD'){
 const rev=git('rev-parse','--verify','--end-of-options',base+'^{commit}').trim()
 return [...git('diff','--no-renames','--name-only','-z',rev,'--').split('\0').filter(Boolean),...untracked()].flatMap(path=>{
   if(path==='src/app.js')return entryPoints(git('show',rev+':'+path),readFileSync(path,'utf8'))
   // A version bump must check real receiver builds. Any script, dependency
   // or other change to either manifest gets the build and PWA checks.
   if(path==='package.json'||path==='package-lock.json'){
     try{
       if(versionOnly(git('show',rev+':'+path),readFileSync(path,'utf8')))return 'tests/compatCatalog.mjs'
     }catch{}
   }
   return path
 })
}

export function retryPlan({jobs,results,success}){
 const failed=jobs.filter(j=>j.status!==0).map(j=>j.name)
 if(success!==false||!failed.length)throw Error('所选记录没有失败任务')
 const keys=results.flatMap(r=>r.failed.map(name=>r.group+'/'+name))
 if(failed.some(name=>!['preview','unit','receivers','reading-upgrade','acceptance-bundle'].includes(name))||
    (failed.includes('preview')&&!keys.length))throw Error('缺少可定位的失败用例，请检查报告并按改动复测。未启动全量回归。')
 const upgrade=failed.includes('reading-upgrade'),bundle=failed.includes('acceptance-bundle')
 if(upgrade)keys.push('v413/versePlaces')
 if(bundle)keys.push('v35/fieldKit')
 select(keys)
 return {mode:'retry',keys:[...new Set(keys)],compat:failed.includes('receivers'),sample:failed.includes('receivers'),upgrade,bundle}
}
