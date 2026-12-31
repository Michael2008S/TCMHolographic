// Run from the repository root after npm run build:site and npm run review.
// No model credentials, platform speech capture or remote host required.
import {createServer} from 'node:http'
import {execFileSync} from 'node:child_process'
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {once} from 'node:events'
import {buildInfo} from '../tools/build-info.mjs'
import pkg from '../package.json' with {type:'json'}

import {lanePools} from './browser-pool.mjs'
import {select} from './test-plan.mjs'
import {replayKeys,failureSummary,caseLimit,caseViews,studyCount,combineViews} from './test-report.mjs'
import {withLane,schedule} from './preview-lanes.mjs'
import {checkpoint} from './resources.mjs'
import {logged} from './run-log.mjs'
const args=process.argv.slice(2)
const parallel=args[0]==='--parallel'
if(parallel)args.shift()
const selected=select(args.length===1&&args[0]==='--replay'?replayKeys(process.env.PREVIEW_CASES):args)
const env={...process.env,GUANLUO_MOCK_ONLY:'1'}
delete env.PREVIEW_CASES
for(const name of Object.keys(env))if(/^(GUANLUO_(?!MOCK_ONLY$)|DEEPSEEK_|THEME_FILE$|PREVIEW_URL$|RELOAD_OFFLINE$|FAST$|NET_ONLY$)/.test(name))delete env[name]
const {id,version}=buildInfo(await readFile('dist/index.html','utf8'),pkg.version)
await mkdir('.work/next',{recursive:true})

async function siteServer(){
 const type={'index.html':'text/html','atlas.html':'text/html','icon-192.png':'image/png','icon-512.png':'image/png',
   'app.webmanifest':'application/manifest+json','sw.js':'text/javascript','credits.txt':'text/plain','progress.html':'text/html','review-progress.json':'application/json'}
 const html=await readFile('release/site/atlas.html','utf8')
 if(buildInfo(html,version).id!==id)throw Error('请先运行 npm run build:site，使站点和页面版本一致')
 // The website with analytics also precaches its empty isolation page.
 if(html.includes('data-guanluo-analytics'))type['ga.html']='text/html'
 const server=createServer(async(req,res)=>{
   const file=req.url.split('?')[0].slice(1)||'index.html'
   const model=/^mesh-[a-z]+-[0-9a-f]{16}\.bin$/.test(file)
   const seminar=/^seminar-[a-f0-9]{16}\.js$/.test(file)
   if(!model&&!seminar&&!Object.hasOwn(type,file)||req.headers.host!=='127.0.0.1:'+server.address().port){
     res.writeHead(404);res.end();return
   }
   try{
     const body=await readFile('release/site/'+file)
     res.writeHead(200,{'Content-Type':seminar?'text/javascript':model?'application/octet-stream':type[file],'Cache-Control':'no-cache'})
     res.end(body)
   }catch{res.writeHead(500);res.end()}
 })
 server.listen(0,'127.0.0.1')
 await once(server,'listening')
 return server
}

execFileSync(process.execPath,['tests/browser-isolation.mjs'],{env,stdio:'inherit'})
const results=[]
const pools=lanePools()
async function execute(group,names,cwd){
 if(group==='workbench'){
   // Keep operator-created review pages and their drafts untouched.
   for(const [name,args] of [['center',['tools/review-center.mjs']],['lung',['tools/review.mjs','--html']]]){
     const file='.work/next/validation-'+name+'.html'
     await writeFile(file,execFileSync(process.execPath,args,{env,maxBuffer:64*1024*1024}))
   }
 }
 const server=group==='site'?await siteServer():null
 const url=server?'http://127.0.0.1:'+server.address().port+'/':''
 // Media switches also require the original launch and startup settling.
 // Playwright's Download.path() is local-launch only, even over loopback.
 const local=new Set()
 for(const name of names){
   const source=await readFile('tests/'+name+'.mjs','utf8')
   if(/\.(?:path|emulateMedia)\s*\(/.test(source))local.add(name)
 }
 const pool=local.size===names.length?null:await pools.get(cwd,group)
 const childEnv={...env,...(group==='workbench'?{GUANLUO_TEST_PAGES:'1'}:{}),
   ...(pool?{GUANLUO_GROUP_BROWSER:pool.wsEndpoint()}:{})}
 const report={group,id,version,tests:[]}
 try{
   for(const name of names){
     await checkpoint()
     console.log('开始',group,name,id)
     const script=['tests/'+name+'.mjs']
     if(group==='time'&&name==='sceneMedia')script.push('--ink')
     if(server&&!['pwa','peerJourney'].includes(name))script.push(url+(['site','mobile-site'].includes(name)?'':'atlas.html'))
     const limit=caseLimit(group,name)
     const rows=[]
     for(const view of caseViews(group,name)){
       const label='preview-'+group+'-'+name+(view?'-'+view:'')
       const args=view?[...script,view]:script
       const job=await logged('.work',label,args,local.has(name)?{...childEnv,GUANLUO_GROUP_BROWSER:''}:childEnv,{cwd,timeout:limit})
       const {status:code,signal,ms,log}=job
       const row={name,code,signal,ms,log:'.work/'+log,limit,view}
       if(view||code!==0){
         const output=await readFile(row.log,'utf8').catch(()=>'')
         if(view){
           row.count=studyCount(view,output)
           if(code===0&&!row.count)row.code=1
           console.log('分端回查',view,row.count,'课',ms+'ms')
         }
         if(row.code!==0)console.error(failureSummary(group,row,output))
       }
       rows.push(row)
     }
     const item=combineViews(group,name,rows)
     report.tests.push(item)
     results.push(item)
     await writeFile('.work/next/check-'+group+'.json',JSON.stringify(report,null,2))
     console.log('结束',group,name,item.code===0?'通过':'失败',item.ms+'ms')
   }
 }finally{server?.close()}
}
const timings=parallel?await readFile('schedule.json','utf8').then(JSON.parse).catch(()=>({})):{}
try{
if(parallel&&selected.size>1)await withLane(dir=>schedule(selected,[process.cwd(),dir],execute,timings))
else await schedule(selected,[process.cwd()],execute)
}finally{await pools.close()}
const failed=results.filter(r=>r.code!==0)
console.log('图谱构建',id,'通过',results.length-failed.length,'/',results.length)
if(failed.length){console.error('需检查',failed.map(s=>s.name).join('、'));process.exitCode=1}
