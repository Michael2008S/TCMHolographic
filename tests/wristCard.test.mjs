import test from 'node:test'
import {sampleVersions} from './receiver-cache.mjs'
import {receivers} from './compatCatalog.mjs'
import assert from 'node:assert/strict'
import {bridgeLesson} from '../src/bridgeLesson.js'
import {versePair} from '../src/verseCatalog.js'
import {verseTarget} from '../src/verseLink.js'
import {publicAtlas} from '../src/shareLink.js'
import {readPublicInput} from '../src/deckLink.js'
import {publicDestination} from '../src/receiverPolicy.js'
import {parseWrist,wristHash,wristTarget,wristMode,wristHint} from '../src/wristLink.js'
import {wristSheet} from '../src/wristCard.js'

test('增量接收保留对读、试读和直接定位三个版本边界',()=>{
 const boundary=['4.13.0-preview.1','4.14.0-preview.1','4.15.0-preview.1']
 const versions=[...receivers.filter(([v])=>!boundary.includes(v)),...boundary.map(v=>[v]),['4.16.0-preview.1']]
 const subset=sampleVersions(versions,'4.0.0-preview.1')
 for(const target of boundary)assert(subset.some(([v])=>v===target))
 assert(subset.length<versions.length)
})
const item={side:'R',step:3,reverse:false}
const code='#scene/1/wrist/1/R/read/G31'
const png=()=> 'data:image/png;base64,YQ=='
test('腕后文化卡固定三个选择，逐幅核对资料方向与三语离线页',()=>{
 const seen=new Set()
 for(const side of ['L','R'])for(const reverse of [true,false])for(let step=0;step<6;step++){
   const value={side,step,reverse}
   const hash=wristHash({...value,question:'PRIVATE',extra:'PRIVATE'})
   assert(!seen.has(hash))
   seen.add(hash)
   assert.deepEqual(parseWrist(hash),{...value,kind:'wristLesson'})
   assert.deepEqual(readPublicInput(' '+publicAtlas+hash+' '),parseWrist(hash))
   for(const lang of ['zh-CN','zh-Hant','en']){
     const lesson=bridgeLesson(side,lang,reverse).steps[step]
     assert.equal(hash.split('/').at(-1),lesson.reviews[0][1].slice(6))
     const sheet=wristSheet({...value,title:'PRIVATE'},lang,'group',url=>{
       assert.equal(url,verseTarget(0,'group'))
       return png()
     })
     assert(sheet.includes(hash))
     assert(sheet.includes(lesson.text))
     assert(sheet.includes(wristHint(value,'group',lang).label))
     for(const {reading} of versePair(0,lang).lines)assert(sheet.includes(reading.line))
     assert.doesNotMatch(sheet,/PRIVATE|<script|<iframe|file:|localStorage/)
   }
 }
 assert.equal(seen.size,24)
 assert.equal(wristHash(item),code)
 assert.equal(wristHash({...item,step:2,reverse:true}),'#scene/1/wrist/1/R/back/G31')
})
test('拒绝错码、冗余字段、非 HTTPS 外链及非图片数据',()=>{
 for(const bad of [null,{},1,code+'?q=1',code+'/',code+'#',code+'%00',code+'\n',code.toLowerCase(),code.replace('G31','G32'),code.replace('R/','X/'),code.replace('read','reverse'),code.replace('wrist/1','wrist/2')])assert.equal(parseWrist(bad),null)
 for(const prefix of ['file:','javascript:','http://a.com/','https://u@a.com/','https://a.com/?q=x'])assert.equal(readPublicInput(prefix+code),null)
 for(const field of [{side:'R1'},{reverse:1},{step:6},{step:-1},{step:0.5}])assert.throws(()=>wristHash({...item,...field}))
 assert.throws(()=>wristSheet(item,'zh-CN','here',png))
 assert.throws(()=>wristSheet(item,'zh-CN','first',()=>png()+'" onerror="alert(1)'))
 assert.throws(()=>wristTarget(item,'here','https://127.0.0.1/test/index.html'))
 assert.equal(wristTarget(item,'here','https://demo.example.org/app/?PRIVATE#x'),'https://demo.example.org/app/'+code)
})
test('接收取决于目标站能力，旧版退到两句或单句，未核版本不承诺直达',()=>{
 for(const [version,mode] of [['4.0.0','first'],['4.12.1','first'],['4.13.0','group'],['4.14.1','group'],['4.15.0-preview.1','step'],['4.16.0','step'],['','first']]){
   assert.equal(wristMode(publicDestination(publicAtlas,version)),mode)
 }
 assert.equal(wristMode({state:'stale'}),'first')
 assert.equal(wristTarget(item,'step'),publicAtlas+code)
 for(const via of ['first','second','group'])assert.equal(wristTarget(item,via),verseTarget(0,via))
 assert.match(wristHint(item,'group','zh-CN').note,/4.13.*离线卡.*4.14.*腕侧.*4.15/)
 assert.match(wristHint({...item,reverse:true},'group','zh-CN').note,/反读/)
})

import {handoff} from '../src/wristLink.js'
test('交接文字只接受本机重建的整份资料，兼容单行粘贴，不使用私人字段',()=>{
 for(const side of ['L','R'])for(const reverse of [false,true])for(let step=0;step<6;step++){
   const p={side,reverse,step}
   for(const mode of ['first','second','group','step'])for(const lang of ['zh-CN','zh-Hant','en']){
     const note=handoff({...p,private:'PRIVATE'},mode,lang)
     assert(note.length<800&&!note.includes('PRIVATE')&&note.includes(wristTarget(p,mode)))
     for(const s of [note,note.replaceAll('\n','')])assert.deepEqual(readPublicInput(s),parseWrist(wristHash(p)))
     assert.equal(readPublicInput(note.replace(publicAtlas,'https://other.invalid/')),null)
     const link=wristTarget(p,mode)
     for(const sep of ['\n',' ','','\r\n'])assert.deepEqual(readPublicInput(note.replaceAll('\n',sep)+sep+link),parseWrist(wristHash(p)))
     assert.equal(readPublicInput(note+' '+link+'x'),null)
     assert.equal(readPublicInput(note+'\n'+wristTarget({...p,side:side==='R'?'L':'R'},'step')),null)
     assert.equal(readPublicInput(note+' x'),null)
   }
 }
})

test('腕后双幅按接收端主版本区分 4.24.1 分界和已验证的 5.x，未知系列仍退回单句',()=>{
 for(const [version,single,pair] of [
   ['4.13.0','group','group'],['4.15.0','step','single'],['4.24.0','step','single'],
   ['4.24.1','step','step'],['4.37.0-preview.2','step','step'],
   ['5.6.0-preview.1','step','step'],['5.6.0-preview.2','step','step'],['5.12.0-preview.1','step','step'],
   ['5.24.0-preview.1','step','step'],['5.13.0','first','first'],['5.23.0','first','first'],
   ['5.42.0-preview.1','step','step'],['5.25.0','first','first'],['5.41.0','first','first'],
   ['5.66.0-preview.1','step','step'],['5.43.0','first','first'],['5.65.0','first','first'],
   ['5.96.0-preview.1','step','step'],['5.67.0','first','first'],['5.95.0','first','first'],
   ['5.132.0-preview.1','step','step'],['5.97.0','first','first'],['5.99.0','first','first'],
   ['5.100.0','first','first'],['5.101.0','first','first'],['5.131.0','first','first'],
   ['5.258.0-preview.1','step','step'],['5.133.0','first','first'],['5.222.0','first','first'],
   ['5.223.0','first','first'],['5.257.0','first','first'],['5.258.1','first','first'],
   ['5.259.0-preview.1','step','step'],['5.259.1','first','first'],['5.260.0','first','first'],
   ['5.7.0','first','first'],['5.11.0','first','first'],['5.12.1','first','first'],
   ['5.0.0','first','first'],['6.0.0','first','first']
 ]){
   const site=publicDestination(publicAtlas,version)
   assert.equal(wristMode(site),single,version)
   assert.equal(wristMode(site,true),pair,version)
 }
})
