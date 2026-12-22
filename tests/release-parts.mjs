import {chromium} from './chrome.mjs'
import {execFileSync} from 'node:child_process'
import {mkdtemp,writeFile,readFile,rm} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join,basename,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {createHash,randomBytes} from 'node:crypto'
import assert from 'node:assert/strict'

const python=process.platform==='win32'?'python':'python3'
const temp=await mkdtemp(join(tmpdir(),'guanluo-parts-'))
const source=process.argv[2]?resolve(process.argv[2]):join(temp,'GuanLuo-2.2.0-preview.1-mac-arm64.dmg')
const name=basename(source),out=join(temp,'out')
const digest=async file=>createHash('sha256').update(await readFile(file)).digest('hex')
let browser
try{
 if(!process.argv[2])await writeFile(source,randomBytes(100001))
 execFileSync(python,['tools/release-parts.py',out,source])
 const zips=[1,2].map(i=>join(out,name+'.part'+i+'.zip'))
 for(const file of zips)execFileSync(python,['-m','zipfile','-e',file,temp])
 const parts=[1,2].map(i=>join(temp,name+'.00'+i))
 browser=await chromium.launch({channel:'chrome'})
 const p=await browser.newPage({offline:true,viewport:{width:320,height:640}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('unexpected request')})
 await p.goto(pathToFileURL(join(temp,'合并安装包.html')).href)
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
 async function check(files,ok){
   await p.setInputFiles('#files',files)
   await p.waitForSelector('#choose:enabled')
   assert.equal(await p.isVisible('#save'),ok,await p.innerText('#status'))
   if(!ok)return
   const done=p.waitForEvent('download')
   await p.click('#save')
   const download=await done
   assert.equal(download.suggestedFilename(),name)
   assert.equal(await digest(await download.path()),await digest(source))
 }
 await check(zips.slice().reverse(),true)
 await check(parts.slice(0,1),false)
 await check(parts,true)
 const damaged=await readFile(parts[0])
 damaged[0]^=1
 await writeFile(parts[0],damaged)
 await check(parts,false)
 await check([zips[1],parts[1]],false)
 await check([zips[0],parts[1]],true)
 assert.deepEqual(errors,[])
 console.log(name,'离线分卷、乱序、混选、缺卷、重复、损坏和下载摘要通过')
}finally{
 await browser?.close()
 await rm(temp,{recursive:true,force:true})
}
