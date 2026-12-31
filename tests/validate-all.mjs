// Copy current tracked files into a fresh workspace. Browser tests create
// screenshots, simulated analytics builds and package fixtures there only.
import {constants as fileFlags} from 'node:fs'
import {preflightChrome} from './chrome-check.mjs'
import {totalmem,availableParallelism} from 'node:os'
import {lstat,copyFile,mkdir,mkdtemp,readFile,readdir,symlink} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {join,dirname,resolve} from 'node:path'
import {recordRun,cleanup,recordFocus,rotateFocus} from '../tools/workspace-cleanup.mjs'
import {officialId} from '../tools/analytics-config.mjs'

import {verifyCases,markdown,failureSummary} from './test-report.mjs'
import {logged,save,summarize} from './run-log.mjs'

import {changes,plan,retryPlan,untracked} from './test-plan.mjs'
import {setTimeout as wait} from 'node:timers/promises'
import {checkpoint,monitorLegacy,legacyBusy,reserve,shared,signature,concurrentSuccess} from './resources.mjs'
import {measure,durations} from './metrics.mjs'
import {shardKeys} from './shards.mjs'
const [requested='quick',flag,base,...rest]=process.argv.slice(2)
async function previous(name){
 if(name&&!/^(validation|focus)-[a-zA-Z0-9]{6}$/.test(name))throw Error('无效记录名')
 const runs=[]
 for(const d of await readdir('.work',{withFileTypes:true})){
   if(!d.isDirectory()||!/^(validation|focus)-[a-zA-Z0-9]{6}$/.test(d.name)||name&&d.name!==name)continue
   const file=join('.work',d.name,'results.json')
   const stat=await lstat(file).catch(e=>{if(e.code!=='ENOENT')throw e})
   if(stat?.isFile())runs.push({file,time:stat.mtimeMs})
 }
 const latest=runs.sort((a,b)=>b.time-a.time)[0]
 if(!latest)throw Error('找不到已完成的测试记录')
 console.log('复测依据',latest.file)
 return retryPlan(JSON.parse(await readFile(latest.file,'utf8')))
}
const shard=requested==='shard'
const revision=shard?execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim():null
if(shard&&execFileSync('git',['status','--porcelain']).length)throw Error('分片需要干净工作树')
if(shard||requested==='retry'?(base!==undefined):flag!==undefined&&(requested!=='changed'||flag!=='--base'||!base||rest.length))throw Error('用法 test:changed -- --base <commit>')
const {mode,keys,unmapped=[],compat,sample,bundle,upgrade}=shard?{mode:'shard',keys:shardKeys(flag)}:requested==='retry'?await previous(flag):plan(requested,requested==='changed'?changes(base):[])
const full=mode==='full'
if(full&&requested!=='full')throw Error('全量仅限明确指定 full')
if(unmapped.length)console.warn('这些文件缺少专门映射，补测首页、搜索和画面上下文。请核对剩余覆盖范围。',unmapped)
const started=Date.now()
await mkdir('.work',{recursive:true})
const cwd=await mkdtemp(resolve('.work',full?'validation-':'focus-'))
console.log('独立测试目录',cwd)
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
if(requested!=='full')files.push(...untracked().filter(p=>/^(src|tests|tools|docs|data|examples|proxy|speech)\//.test(p)))
for(const file of files){
 const stat=await lstat(file).catch(e=>{if(e.code!=='ENOENT')throw e})
 if(!stat)continue
 if(!stat.isFile())throw Error('仅支持复制普通文件 '+file)
 const dest=join(cwd,file)
 await mkdir(dirname(dest),{recursive:true})
 await copyFile(file,dest,fileFlags.COPYFILE_FICLONE)
}
await symlink(resolve('node_modules'),join(cwd,'node_modules'),process.platform==='win32'?'junction':'dir')
await mkdir(join(cwd,'.work'))
const env={...process.env}
for(const k of Object.keys(env))if(/^(GUANLUO_|DEEPSEEK_|PREVIEW_URL|RELOAD_OFFLINE|THEME_FILE|SPEED$|DEVICE$)/.test(k))delete env[k]
env.GUANLUO_MOCK_ONLY='1'
const parallel=process.env.TEST_SERIAL!=='1'&&availableParallelism()>=6&&totalmem()>=15*1024**3
const preview=['tests/preview-suite.mjs',...(parallel?['--parallel']:[])]
const jobs=[]
let writing=Promise.resolve()
async function run(name,args,extra={}){
 if(full)await checkpoint(cwd)
 const job=await logged(cwd,name,args,{...env,...extra})
 jobs.push(job)
 writing=writing.then(()=>save(cwd,'progress',{jobs,ms:Date.now()-started}))
 await writing
 if(job.status!==0)console.error('失败',name,job.log)
 else if(job.ms>30000)console.log('通过',name,Math.round(job.ms/1000)+'s')
 return job.status===0
}
const npm=process.env.npm_execpath
if(!npm)throw Error('请通过 npm run 调用相应的测试脚本')
const task=(name,...args)=>run(name,[npm,'run',name,...args])
const sharedRoot=shared()
const dedup=!full&&['version','core','changed'].includes(mode)&&keys?.length&&!process.env.CI&&process.env.TEST_FRESH!=='1'
const key=dedup?await signature(cwd,files,{mode,keys,sample,compat,bundle,upgrade,parallel,env:Object.entries(env).sort()}):null
const receipt=join(sharedRoot,'queue',key+'-receipt.json')
const queued=Date.now()
const release=await reserve(join(sharedRoot,'queue'),{mode,cwd})
let monitor
try{
if(full||keys?.length||compat||sample||mode==='frames'){
 let noted=false
 while(await legacyBusy(cwd)){
   if(!noted)console.log('同仓库其他工作区仍在测试，等待释放资源')
   noted=true
   await wait(15000)
 }
}
const prior=key&&await concurrentSuccess(receipt,started,key)
if(prior)console.log('相同的并发定向检查已通过，使用原始记录',prior)
else{
const queueMs=Date.now()-queued
try{
 preflightChrome({mode,keys,compat,sample},()=>{
   execFileSync(process.execPath,['tests/browser-isolation.mjs'],{stdio:'inherit',timeout:60000})
   console.log('Chrome 启动与临时档案隔离预检查通过')
 })
}catch(error){
 console.error(error.message)
 throw error
}
const finish=measure()
if(full){
 env.GUANLUO_TEST_OWNER=cwd
 monitor=monitorLegacy(cwd)
}
const previousTimes=await readFile(join(sharedRoot,'timings.json'),'utf8').then(JSON.parse).catch(()=>({}))
await save(cwd,'schedule',previousTimes.times||{})
if(mode==='frames'){
 if(await task('build'))await run('keyframes',['tests/film-keyframes.mjs'])
}else await run('unit',[npm,'test'])
if(!full&&(compat||sample)&&await task('build'))await run('receivers',['tests/compatVersions.mjs',...(sample?['--sample']:[])])
if(!full&&keys.length){
 console.log('定向检查',keys.join(' '))
 if(await task('review:engines')&&await task('review:kit')&&await task('acceptance:kit')){
   if(bundle)await run('acceptance-bundle',['tests/acceptanceBundle.mjs'])
   const site=upgrade||keys.some(k=>['site','v40'].includes(k.split('/')[0]))
   if(!site||await task('build:site')){
     if(upgrade)await run('reading-upgrade',['tests/readingUpgrade.mjs'])
     await run('preview',[...preview,...keys])
   }
 }
}
if(full){
 await task('check:model')
 await task('theme','--','check')
 await task('pack:check')
 await task('test:catalogs')
 await task('review:engines')
 await task('review:kit')
 await task('acceptance:kit')
 await run('acceptance-bundle',['tests/acceptanceBundle.mjs'])
 const site=await task('build:site')
 if(site){
  await task('check:budget')
  await task('check:receiver')
  await run('work-upgrade',['tests/upgradeWorks.mjs'])
  await run('reading-upgrade',['tests/readingUpgrade.mjs'])
  const receivers=run('receivers',['tests/compatVersions.mjs'])
  if(!parallel)await receivers
  await Promise.all([receivers,run('preview',preview)])
  // These two scripts intercept every browser request, including Google.
  // The instrumented builds stay inside the isolated workspace.
  for(const [name,mode] of [
    ['analytics-browser',{GUANLUO_GA4_ID:'G-TEST123456',GUANLUO_GA4_SITES:'https://atlas.example.org/TCMHolographic/'}],
    ['analytics-domains',{GUANLUO_GA4_ID:officialId}]
  ]){
    if(await run(name+'-build',['tools/site.mjs'],mode))await run(name,['tests/'+name+'.mjs'])
  }
  await run('restore-site',['tools/site.mjs'])
 }
}
const results=[],groups=[]
const checks=join(cwd,'.work/next')
for(const file of (await readdir(checks).catch(()=>[])).filter(f=>/^check-.*\.json$/.test(f))){
 const {group,id,version,tests}=JSON.parse(await readFile(join(checks,file),'utf8'))
 groups.push({group,id,version,tests})
 for(const test of tests)if(test.views){
   for(const view of test.views)console.log('联读回查',view.view==='desktop'?'桌面':'手机',Number(view.count),'课',Number(view.ms)+'ms')
 }
 for(const test of tests.filter(t=>t.code!==0)){
   const log=await readFile(join(cwd,test.log),'utf8').catch(()=>'')
   const failed=test.views?.find(t=>t.code!==0)
   console.error(failureSummary(group,failed||test,log))
 }
 results.push({group,id,version,total:tests.length,failed:tests.filter(t=>t.code!==0).map(t=>t.name)})
}
const previewJob=jobs.find(j=>j.name==='preview')
if(previewJob?.status===0){
 try{verifyCases(groups,keys)}
 catch(e){
   previewJob.status=1
   console.error('用例清单校验失败',e.message.slice(0,180))
   await save(cwd,'manifest-error',{error:e.message})
 }
}
const report={revision,signature:key,mode,parallel,...(unmapped.length?{unmapped}:{}),...(sample?{sample:true}:{}),ms:Date.now()-started,jobs,results,success:jobs.every(job=>job.status===0)}
const times=durations(groups)
const samples=finish()
const overlaps=monitor?await monitor.stop():[]
monitor=null
if(overlaps.length)console.warn('发现旧版并发任务，勿使用本轮做独占性能基准')
await save(cwd,'performance',{queueMs,overlaps,samples,times,previous:previousTimes,deltaMs:previousTimes.ms?report.ms-queueMs-previousTimes.ms:null})
if(full&&report.success&&!overlaps.length)await save(sharedRoot,'timings',{ms:report.ms-queueMs,times})
const summary=summarize(report)
if(unmapped.length)summary.unmapped=unmapped
await markdown(cwd,report,groups)
await save(cwd,'results',report)
await save(cwd,'summary',summary)
console.log(report.success?'通过':'失败',summary.jobs+' 项任务',summary.groups+' 组',summary.cases+' 个浏览器用例',Math.round(report.ms/1000)+'s')
if(!report.success){
 console.error('未通过',summary.failed.map(f=>f.name).join('、'),summary.casesFailed.join('、'))
 process.exitCode=1
}
// Publish the completion record only after all child processes exited.
// Cleanup diagnostics must not mask or turn a failed test into a pass.
if(full)try{
 await recordRun(resolve('.work'),cwd)
 await cleanup(resolve('.work'),{apply:true})
}catch(e){console.warn('保留回归副本，清理未完成。',e.message)}

if(!full)try{
 await recordFocus(resolve('.work'),cwd)
 await rotateFocus(resolve('.work'),{apply:true})
}catch(e){console.warn('保留增量副本，清理未完成。',e.message)}

if(key&&report.success)await save(join(sharedRoot,'queue'),key+'-receipt',{key,start:started,end:Date.now(),cwd})
}
}finally{try{await monitor?.stop()}finally{await release()}}
