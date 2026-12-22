import {readFileSync} from 'node:fs'
import {groups} from './suite-groups.mjs'
import {execFileSync} from 'node:child_process'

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
const modules=[
 [/^(meshChunks|renderQuality|meshData|surfaceShader|tissueNames)/,'core/renderQuality core/spatial site/meshDemand v412/surfaceShader'],
 [/^(learning|library|readingMode|bookmark)/,'story/visitBackup story/visits v441/bookmarkSide v37/progressLessons v39/revisit'],
 [/^(air|valve|studyCycle|motionCue)/,'v38/studyBreath v38/valveCycle v414/motionLesson'],
 [/^(verse|culture|seasonCulture|timeWords|handSources)/,'v413 v412/versePairs v412/handSources v411/seasonCulture v411/timeWords'],
 [/^(field|groupReview|trial|reviewProgress)/,'v414 v413/fieldFinder v412/fieldJourney v412/fieldFile v412/fieldPlanes v35/fieldKit'],
 [/^(motionLesson|bridgeLesson|lessonEdits|lessonDuration|studyMotion)/,'v414 v4121 v412/compoundLesson'],
 [/^(observation|personalMap|revisit|visits)/,'v35 roadmap/personalMap v39/revisit story/visitBackup'],
 [/^(network|relation|pairedPaths|pathSequence)/,'core/networkLink body/networkPairs v42 v411/pairedPaths site/networkSite'],
 [/^(pocket|lecture|sceneAnswer|teacher|shotLanguages)/,'roadmap/roadmapAI v414/fieldChat v39 v34 v461'],
 [/^(welcome|navigation|publicScene|quickstart)/,'core/welcome roadmap/publicScene story/navigation story/quickstart story/firstWalk'],
 [/^(deckLink|viewDeck|workArchive|works|viewCreator|viewPlanes)/,'v410 v4101 v48 v412/deckLink v412/deckSheet site/deckSite'],
 [/^(share|receiver|releaseFamilies)/,'core/sharing v47/receiverPreview v421/defaultReceiver site/pwa']
]
export function plan(mode,paths=[]){
 if(mode==='full')return {mode}
 if(mode==='frames')return {mode,keys:[]}
 let keys=[]
 if(mode==='core')keys=['core','roadmap']
 else if(mode==='version')keys=['v4121','v413','v414']
 else if(mode==='changed'){
   for(const path of paths){
     if(/^(docs\/.*\.md|AGENTS\.md|README\.md|tests\/[^/]+\.test\.mjs)$/.test(path))continue
     if(/^tests\/(resources|validate-all|test-plan|preview-lanes|preview-suite|browser-pool|receiver-cache|compatVersions|metrics|artifacts|shards|verify-shards|run-log|test-report|preview)\.mjs$/.test(path))continue
     if(/^(desktop\/pwa\/icon-(192|512)\.png|tools\/(pwa|site|web-assets)\.mjs|vercel\.json|src\/install\.html)$/.test(path)){
       keys.push('site/pwa','site/pwa-update','site/site','site/mobile-site')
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
     const file=path.match(/^src\/(\w+)\.(js|css)$/)?.[1]
     const matches=file?modules.filter(([re])=>re.test(file)).flatMap(([,value])=>value.split(' ')):
       Object.entries(groups).flatMap(([group,names])=>names.filter(n=>path==='tests/'+n+'.mjs').map(n=>group+'/'+n))
     if(!matches.length)return {mode:'full',reason:path}
     keys.push(...matches)
   }
 }else if(mode!=='quick')throw Error('未知模式 '+mode)
 select(keys)
 return {mode,keys:[...new Set(keys)],sample:paths.some(p=>/^src\/(share|receiver|releaseFamilies|verseLink|deckLink)/.test(p))}
}
const git=(...args)=>execFileSync('git',args,{encoding:'utf8',maxBuffer:16*1024*1024})
export const untracked=()=>git('ls-files','--others','--exclude-standard','-z').split('\0').filter(Boolean)
export function changes(base='HEAD'){
 const rev=git('rev-parse','--verify','--end-of-options',base+'^{commit}').trim()
 return [...git('diff','--no-renames','--name-only','-z',rev,'--').split('\0').filter(Boolean),...untracked()]
}

export function retryPlan({jobs,results,success}){
 const failed=jobs.filter(j=>j.status!==0).map(j=>j.name)
 if(success!==false||!failed.length)throw Error('所选记录没有失败任务')
 const keys=results.flatMap(r=>r.failed.map(name=>r.group+'/'+name))
 if(failed.some(name=>!['preview','unit','receivers'].includes(name))||
    (failed.includes('preview')&&!keys.length))return {mode:'full',reason:'上游失败或缺少用例索引'}
 select(keys)
 return {mode:'retry',keys,compat:failed.includes('receivers')}
}
