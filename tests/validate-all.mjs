// Copy current tracked files into a fresh workspace. Browser tests create
// screenshots, simulated analytics builds and package fixtures there only.
import {copyFile,mkdir,mkdtemp,readFile,readdir,symlink,writeFile} from 'node:fs/promises'
import {execFileSync,spawnSync} from 'node:child_process'
import {join,dirname,resolve} from 'node:path'
import {recordRun,cleanup} from '../tools/workspace-cleanup.mjs'
import {officialId} from '../tools/analytics-config.mjs'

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
function run(name,args,extra={}){
 console.log('\n开始检查',name)
 const start=Date.now()
 const {status,signal,error}=spawnSync(process.execPath,args,{cwd,env:{...env,...extra},stdio:'inherit'})
 if(error)throw error
 jobs.push({name,status,signal,ms:Date.now()-start})
 if(status!==0)console.error('检查失败',name)
 return status===0
}
const npm=process.env.npm_execpath
if(!npm)throw Error('请使用 npm run test:full')
const task=(name,...args)=>run(name,[npm,'run',name,...args])
run('unit',[npm,'test'])
task('check:model')
task('theme','--','check')
task('pack:check')
task('test:catalogs')
task('review:engines')
task('review:kit')
task('acceptance:kit')
run('acceptance-bundle',['tests/acceptanceBundle.mjs'])
const site=task('build:site')
if(site){
 task('check:budget')
 task('check:receiver')
 run('work-upgrade',['tests/upgradeWorks.mjs'])
 run('reading-upgrade',['tests/readingUpgrade.mjs'])
 run('receivers',['tests/compatVersions.mjs'])
 run('preview',['tests/preview-suite.mjs'])
 // These two scripts intercept every browser request, including Google.
 // The instrumented builds stay inside the isolated workspace.
 for(const [name,mode] of [
   ['analytics-browser',{GUANLUO_GA4_ID:'G-TEST123456',GUANLUO_GA4_SITES:'https://atlas.example.org/TCMHolographic/'}],
   ['analytics-domains',{GUANLUO_GA4_ID:officialId}]
 ]){
   if(run(name+'-build',['tools/site.mjs'],mode))run(name,['tests/'+name+'.mjs'])
 }
 run('restore-site',['tools/site.mjs'])
}
const results=[]
const checks=join(cwd,'.work/next')
for(const file of (await readdir(checks).catch(()=>[])).filter(f=>/^check-.*\.json$/.test(f))){
 const {group,id,version,tests}=JSON.parse(await readFile(join(checks,file),'utf8'))
 results.push({group,id,version,total:tests.length,failed:tests.filter(t=>t.code!==0).map(t=>t.name)})
}
const report={jobs,results,success:jobs.every(job=>job.status===0)}
await writeFile(join(cwd,'results.json'),JSON.stringify(report,null,2)+'\n')
console.table(results)
console.log('完整检查记录',join(cwd,'results.json'))
if(!report.success){
 console.error('未通过',jobs.filter(j=>j.status!==0).map(j=>j.name).join('、'))
 process.exitCode=1
}
// Publish the completion record only after all child processes exited.
// Cleanup diagnostics must not mask or turn a failed test into a pass.
try{
 await recordRun(resolve('.work'),cwd)
 await cleanup(resolve('.work'),{apply:true})
}catch(e){console.warn('保留回归副本，清理未完成。',e.message)}
