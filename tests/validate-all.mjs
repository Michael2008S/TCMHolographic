// Copy current tracked files into a fresh workspace. Browser tests create
// screenshots, simulated analytics builds and package fixtures there only.
import {copyFile,mkdir,mkdtemp,readFile,readdir,symlink} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {join,dirname,resolve} from 'node:path'
import {recordRun,cleanup} from '../tools/workspace-cleanup.mjs'
import {officialId} from '../tools/analytics-config.mjs'

import {logged,save,summarize} from './run-log.mjs'

const started=Date.now()
await mkdir('.work',{recursive:true})
const cwd=await mkdtemp(resolve('.work','validation-'))
console.log('独立测试目录',cwd)
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean)
for(const file of files){
 const dest=join(cwd,file)
 await mkdir(dirname(dest),{recursive:true})
 await copyFile(file,dest)
}
await symlink(resolve('node_modules'),join(cwd,'node_modules'),process.platform==='win32'?'junction':'dir')
await mkdir(join(cwd,'.work'))
const env={...process.env}
for(const k of Object.keys(env))if(/^(GUANLUO_|DEEPSEEK_|PREVIEW_URL|RELOAD_OFFLINE|THEME_FILE|SPEED$|DEVICE$)/.test(k))delete env[k]
env.GUANLUO_MOCK_ONLY='1'
const jobs=[]
async function run(name,args,extra={}){
 const job=await logged(cwd,name,args,{...env,...extra})
 jobs.push(job)
 await save(cwd,'progress',{jobs,ms:Date.now()-started})
 if(job.status!==0)console.error('失败',name,job.log)
 else if(job.ms>30000)console.log('通过',name,Math.round(job.ms/1000)+'s')
 return job.status===0
}
const npm=process.env.npm_execpath
if(!npm)throw Error('请使用 npm run test:full')
const task=(name,...args)=>run(name,[npm,'run',name,...args])
await run('unit',[npm,'test'])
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
 await run('receivers',['tests/compatVersions.mjs'])
 await run('preview',['tests/preview-suite.mjs'])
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
const results=[]
const checks=join(cwd,'.work/next')
for(const file of (await readdir(checks).catch(()=>[])).filter(f=>/^check-.*\.json$/.test(f))){
 const {group,id,version,tests}=JSON.parse(await readFile(join(checks,file),'utf8'))
 results.push({group,id,version,total:tests.length,failed:tests.filter(t=>t.code!==0).map(t=>t.name)})
}
const report={mode:'full',ms:Date.now()-started,jobs,results,success:jobs.every(job=>job.status===0)}
const summary=summarize(report)
await save(cwd,'results',report)
await save(cwd,'summary',summary)
console.log(report.success?'通过':'失败',summary.jobs+' 项任务',summary.groups+' 组',summary.cases+' 个浏览器用例',Math.round(report.ms/1000)+'s')
if(!report.success){
 console.error('未通过',summary.failed.map(f=>f.name).join('、'),summary.casesFailed.join('、'))
 process.exitCode=1
}
// Publish the completion record only after all child processes exited.
// Cleanup diagnostics must not mask or turn a failed test into a pass.
try{
 await recordRun(resolve('.work'),cwd)
 await cleanup(resolve('.work'),{apply:true})
}catch(e){console.warn('保留回归副本，清理未完成。',e.message)}
