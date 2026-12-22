import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFile,readdir} from 'node:fs/promises'
import {preflightChrome,requireChromeHost} from './chrome-check.mjs'

test('沙箱内启动前拒绝所有浏览器计划，纯单测无需浏览器',()=>{
 const sandbox={CODEX_SANDBOX:'seatbelt'}
 let attempts=0
 const probe=()=>attempts++
 for(const plan of [{mode:'full'},{mode:'frames'},{keys:['core']},{sample:true},{compat:true}]){
   assert.throws(()=>preflightChrome(plan,probe,sandbox),/已阻止沙箱内/)
 }
 for(const mode of ['quick','changed'])preflightChrome({mode,keys:[]},probe,sandbox)
 assert.equal(attempts,0)
})
test('沙箱外只探测一次，启动异常阻止后续任务',()=>{
 const outside={CODEX_SANDBOX_NETWORK_DISABLED:'1'}
 requireChromeHost(outside)
 let attempts=0
 const plan={mode:'full'}
 assert.throws(()=>preflightChrome(plan,()=>{attempts++;throw Error('模拟启动失败')},outside),/不再重复启动/)
 assert.equal(attempts,1)
 preflightChrome(plan,()=>attempts++,outside)
 assert.equal(attempts,2)
})
test('直接运行的 Chrome 测试也必须使用受保护的入口',async()=>{
 const files=(await readdir('tests')).filter(f=>f.endsWith('.mjs')&&f!=='chrome.mjs').map(f=>'tests/'+f)
 files.push('examples/hand-tour/test.mjs')
 for(const file of files){
   const text=await readFile(file,'utf8')
   if(/\bchromium\.(?:launch\w*|connect)\(/.test(text))
     assert.match(text,/import \{chromium[^}]*\} from ['"](?:\.\/|\.\.\/\.\.\/tests\/)chrome\.mjs['"]/,file)
 }
})
