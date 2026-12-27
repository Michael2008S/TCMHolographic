import {mkdtemp,writeFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {spawnSync} from 'node:child_process'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {shotKey,availableShots} from '../src/shotOptions.js'
import {catalogHint,catalogRequirement,shotMinimum} from '../src/packCatalog.js'
import {parsePack} from '../src/extensionPacks.js'
import {storySheet} from '../src/storySheet.js'
import pkg from '../package.json' with {type:'json'}
import samples from '../data/addon-samples.json' with {type:'json'}
test('扩展格式保持 v1，各种目录要求按实际镜头编号计算',()=>{
 const levels=availableShots().map(s=>shotMinimum(shotKey(s)))
 for(const [version,count] of [['3.0',399],['3.4',1698],['3.6',1782],['3.8',1900],['3.9',1928],['4.0',2198],['4.1',2225],['4.2',3282],['4.20',3286],['4.26',3294]]){
   assert.equal(levels.filter(v=>v.localeCompare(version,'en',{numeric:true})<=0).length,count,version)
 }
 for(const [key,version] of Object.entries({'route:LU':'3.0','route:LU:R':'3.4','detail:wrist.40':'3.6','solo:pulmonary.25':'3.8','frame:qi.out':'3.9','frame:cardiac.4.eject.solo':'4.1','belongs:G78:R':'4.2','chain:G31':'4.0','solo:ankle.2:L':'4.0'}))assert.equal(shotMinimum(key),version)
 assert.throws(()=>shotMinimum('chain:__proto__'))
 const p=structuredClone(samples.find(s=>s.kind==='story'))
 p.data.scenes=['frame:qi.in','detail:ankle.0:R','chain:G31'].map(key=>({key,seconds:8}))
 assert.deepEqual(parsePack(JSON.stringify(p)),p)
 assert.deepEqual(catalogRequirement(p),{version:'4.0',indices:[2,3]})
 assert.match(storySheet(p),/镜头 2、3 .*4\.0/)
 assert.match(catalogHint(p,'en'),/Shots 2, 3.*4\.0/)
 const r={kind:'resource',data:{entries:p.data.scenes}}
 assert.match(catalogHint(r,'zh-Hant'),/條目 2、3.*4\.0/)
 assert.equal(catalogRequirement({kind:'palette'}),null)
})

test('投稿命令可指定目标版本，失败原因指向需要新版本的镜头',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'pack-target-'))
 try{
   const p=structuredClone(samples.find(s=>s.kind==='story'))
   p.data.scenes=[{key:'frame:qi.in',seconds:8}]
   const path=join(dir,'story.json')
   await writeFile(path,JSON.stringify(p))
   const current=pkg.version.split('.').slice(0,2).join('.')
   const supported=['3.9','4.0.1','4.2.1','4.4.1','4.6.1','4.8.1','4.10.1','4.12.1',...Array.from({length:38},(_,i)=>'4.'+i),current]
   for(const target of ['3.8','3.8.1',...supported,'4.4.2','4.38','4.04','5.0','5.5','5.7','x']){
     const {status,stdout}=spawnSync(process.execPath,['tools/validate-pack.mjs','--target='+target,path],{encoding:'utf8'})
     assert.equal(status,supported.includes(target)?0:1,target)
     if(target.startsWith('3.8'))assert.match(stdout,/镜头 1 .*3\.9/)
   }
 }finally{await rm(dir,{recursive:true,force:true})}
})
