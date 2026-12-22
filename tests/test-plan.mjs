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
const modules=[
 [/^(library|learning|coursePlaces)/,'v4141/restoreGuard v413/versePlaces story/visitBackup story/daily core/explore v441/bookmarkSide'],
 [/^(atlasIndex|atlasNames|finder|courseSearch)/,'core/finder v45/finderPair v413/cultureFinder v413/fieldFinder v401/guideSearch v40/findDetails'],
 [/^(course|wristGuide|wristCard|wristQuestion)/,'v414/bridgeLesson v414/motionLesson v413/verseGuide v413/versePlaces v413/verseShare'],
 [/^(migration)/,'v410/worksJourney v4101/archiveRestore v412/fieldFile v35/observationPrivacy story/visitBackup'],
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
 else if(mode==='version')keys=['v4121','v413','v414',...releases]
 else if(mode==='changed'){
   for(const path of paths){
     if(/^(docs\/.*\.md|README\.md|tests\/[^/]+\.test\.mjs)$/.test(path))continue
     // Map the versioned manifest explicitly. The runner unit tests check
     // selection, lanes, duplicates and completeness against these same lists.
     if(['tests/suite-groups.mjs','tests/test-plan.mjs'].includes(path)){
       keys.push(...releases)
       continue
     }
     if(path==='tests/compatCatalog.mjs'){
       keys.push('v47/receiverPreview','v421/defaultReceiver')
       continue
     }
     const file=path.match(/^src\/(\w+)\.(js|css)$/)?.[1]
     const matches=file?modules.filter(([re])=>re.test(file)).flatMap(([,value])=>value.split(' ')):
       Object.entries(groups).flatMap(([group,names])=>names.filter(n=>path==='tests/'+n+'.mjs').map(n=>group+'/'+n))
     if(!matches.length)return {mode:'full',reason:path}
     keys.push(...matches)
     if(file&&/^(field|course|wrist|verse|atlasIndex|atlasNames|finder|library|migration)/.test(file))keys.push(...releases)
   }
 }else if(mode!=='quick')throw Error('未知模式 '+mode)
 select(keys)
 return {mode,keys:[...new Set(keys)],sample:paths.some(p=>p==='tests/compatCatalog.mjs'||/^src\/(share|receiver|releaseFamilies|verseLink|deckLink)/.test(p))}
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
// a shared dependency and still falls back to the full run.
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
   // or other change to either manifest still triggers the full run.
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
 if(failed.some(name=>!['preview','unit','receivers'].includes(name))||
    (failed.includes('preview')&&!keys.length))return {mode:'full',reason:'上游失败或缺少用例索引'}
 select(keys)
 return {mode:'retry',keys,compat:failed.includes('receivers')}
}
