import test from 'node:test'
import assert from 'node:assert/strict'
import {fileURLToPath} from 'node:url'
import {build} from 'esbuild'

const repoRoot=fileURLToPath(new URL('..',import.meta.url))
const result=await build({
 entryPoints:['src/guideUI.js'],
 absWorkingDir:repoRoot,
 bundle:true,
 write:false,
 format:'esm',
 platform:'node',
 loader:{'.css':'text'},
 // In Node, data/ JSON imports work cleanly via esbuild bundling.
 logLevel:'silent'
})
const modUrl='data:text/javascript;base64,'+Buffer.from(result.outputFiles[0].text).toString('base64')
const {guideCopy,proofTypeLabel}=await import(modUrl)

const CJK=/[\u3400-\u9fff\uf900-\ufaff]/
const ALL_PROOF_TYPES=[
 '现代解剖','模型参照','传统图示','古籍','古籍对读','原典',
 '知识关系','图谱关系','传统关系','传统关联','估算外形','编号依据',
 '创作演示','演示范围','专题资料','指骨对照','节律资料','心动周期',
 '心脏资料','局部网格','改编许可','解剖资料'
]

function sampleValue(key,fn){
 if(key==='duration')return fn(30)
 if(key==='localVerified')return fn(1)
 if(key==='shotsAndSources')return fn(4)
 if(key==='reviewShot')return fn(4)
 if(key==='viewPassage')return fn(1)
 if(key==='exportVerified')return fn('English',4,30,true)
 if(key==='planned')return fn(30)
 if(key==='activeTime')return fn('30.0')
 if(key==='steps')return fn(2)
 return ''
}

test('guideCopy supports zh-CN, zh-Hant, en and falls back to zh-CN',()=>{
 const cn=guideCopy('zh-CN')
 const hant=guideCopy('zh-Hant')
 const en=guideCopy('en')
 const fallback=guideCopy('fr')
 assert.deepEqual(Object.keys(hant).sort(),Object.keys(cn).sort())
 assert.deepEqual(Object.keys(en).sort(),Object.keys(cn).sort())
 assert.equal(fallback.receiverTitle,cn.receiverTitle)
 assert.equal(fallback.close,cn.close)
})

test('guideCopy en strings contain zero CJK outside classical term 大指 in themes.digits',()=>{
 const en=guideCopy('en')
 const check=(path,val)=>{
   if(typeof val==='string'){
     assert.ok(val.trim().length>0,'empty en string at '+path)
     if(path==='themes.digits'){
       assert.equal(CJK.test(val.replaceAll('大指','')),false,'unexpected CJK in '+path+': '+val)
     }else{
       assert.equal(CJK.test(val),false,'CJK leaked in en UI string '+path+': '+val)
     }
     return
   }
   if(typeof val==='function'){
     const out=sampleValue(path.split('.').at(-1),val)
     assert.ok(out.trim().length>0,'empty en output at '+path)
     assert.equal(CJK.test(out),false,'CJK leaked in en UI output '+path+': '+out)
     return
   }
   if(val&&typeof val==='object'){
     for(const [k,v] of Object.entries(val))check(path?path+'.'+k:k,v)
   }
 }
 check('',en)
})

test('guideCopy zh-Hant uses Traditional UI labels distinct from zh-CN',()=>{
 const cn=guideCopy('zh-CN')
 const hant=guideCopy('zh-Hant')
 assert.equal(cn.close,'关闭')
 assert.equal(hant.close,'關閉')
 assert.equal(cn.receivedLabel,'收到导览')
 assert.equal(hant.receivedLabel,'收到導覽')
 assert.equal(cn.startTour,'开始播放')
 assert.equal(hant.startTour,'開始播放')
 assert.match(hant.localVerified(1),/本機已完成核驗/)
 assert.match(hant.reviewShot(4),/回看第 4 鏡/)
 assert.match(hant.viewPassage(1),/檢視第 1 段/)
 assert.match(hant.invalidCode,/編號無效/)
 assert.equal(hant.shareSummary,'分享與離線讀本')
})

test('proofTypeLabel maps every known proof type in all three languages with no CJK in en',()=>{
 for(const type of ALL_PROOF_TYPES){
   const cn=proofTypeLabel(type,'zh-CN')
   const hant=proofTypeLabel(type,'zh-Hant')
   const en=proofTypeLabel(type,'en')
   assert.ok(cn.trim().length>0,'empty cn proofType '+type)
   assert.ok(hant.trim().length>0,'empty hant proofType '+type)
   assert.ok(en.trim().length>0,'empty en proofType '+type)
   assert.equal(CJK.test(en),false,'CJK leaked in en proofType '+type+': '+en)
 }
 assert.equal(proofTypeLabel('现代解剖','en'),'Modern anatomy')
 assert.equal(proofTypeLabel('模型参照','en'),'Model reference')
 assert.equal(proofTypeLabel('传统图示','en'),'Traditional diagram')
 assert.equal(proofTypeLabel('古籍','en'),'Classical text')
 assert.equal(proofTypeLabel('知识关系','en'),'Knowledge relation')
 assert.equal(proofTypeLabel('未知类型','en'),'Reference')
})

test('guideCopy includes required localized labels for receiver, quiz, share and completion',()=>{
 const en=guideCopy('en')
 assert.equal(en.receiverTitle,'GuanLuo · Interactive tour')
 assert.equal(en.close,'Close')
 assert.equal(en.startTour,'Start tour')
 assert.equal(en.localVerified(1),'Local verification · 1 step')
 assert.equal(en.localVerified(3),'Local verification · 3 steps')
 assert.equal(en.authorLogExcluded,'Author activity log not included.')
 assert.equal(en.reviewShot(4),'Review shot 4')
 assert.equal(en.viewPassage(2),'View passage 2')
 assert.equal(en.replayTour,'Replay from start')
 assert.equal(en.shareSummary,'Share & offline reader')
 assert.equal(en.continuous,'Continuous playback')
 assert.equal(en.partway,'Partway or skipped')
 assert.equal(en.audioRequested,'Audio requested')
 assert.equal(en.captionsOnly,'Captions only')
 assert.equal(en.invalidCode,'Invalid or incompatible tour code. Ask for a matching code or offline reader.')
})
