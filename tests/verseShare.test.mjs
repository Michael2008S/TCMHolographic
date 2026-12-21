import test from 'node:test'
import assert from 'node:assert/strict'
import {verseHash,verseTarget,verseDefault} from '../src/verseLink.js'
import {readPublicInput} from '../src/deckLink.js'
import {publicAtlas} from '../src/shareLink.js'
import {publicDestination} from '../src/receiverPolicy.js'
import {verseSheet} from '../src/verseSheet.js'
import {versePair,pairCount} from '../src/verseCatalog.js'
import {readingLink} from '../src/readings.js'

test('只认七个目录对读，陌生组合、额外字段和非安全链接不执行',()=>{
 for(let i=0;i<pairCount;i++){
   const code=verseHash(i)
   assert.deepEqual(readPublicInput(code),{kind:'versePair',index:i})
   assert.deepEqual(readPublicInput(publicAtlas+code),{kind:'versePair',index:i})
   for(const s of [code+'?x',code+'/extra',code.replace('verses/1','verses/2'),code+'#x','http://a.org/'+code,'https://user:password@a.org/'+code,'https://a.com/?patient=PRIVATE'+code,code.replace('_','%5F')])assert.equal(readPublicInput(s),null,s)
   assert.equal(verseTarget(i,'here','https://example.org/atlas.html?x=PRIVATE#old'),'https://example.org/atlas.html'+code)
   assert.throws(()=>verseTarget(i,'here','file:///private'))
   for(const [n,key] of ['first','second'].entries()){
     const {reading}=versePair(i,'zh-CN').lines[n]
     const scene=readPublicInput(verseTarget(i,key))
     assert.equal(scene.reading.key,reading.key)
     assert.equal(scene.reading.tab,reading.kind==='deep'?'plain':'sketch')
   }
 }
 for(const i of ['0',-1,7,null,{}])assert.throws(()=>verseHash(i))
 assert.equal(verseDefault(publicDestination(publicAtlas,'4.12.1')),'first')
 assert.equal(verseDefault(publicDestination(publicAtlas,'4.13.0-preview.1')),'group')
 assert.equal(verseDefault({state:'unknown'}),'first')
})
test('三语静态页保留两段文字、顺序、提问、整理稿及公开地址，不含脚本',()=>{
 for(const lang of ['zh-CN','zh-Hant','en'])for(let i=0;i<pairCount;i++)for(const mode of ['first','second','here','group']){
   const urls=[]
   const html=verseSheet(i,lang,mode,url=>{urls.push(url);return 'data:image/png;base64,AA=='})
   const pair=versePair(i,lang)
   assert(html.includes(pair.question))
   assert(html.includes(verseHash(i)))
   for(const {reading,plain} of pair.lines){
     assert(html.includes(readingLink(reading)))
     assert(html.includes(plain))
     assert(html.replace(/<\/?mark>/g,'').includes(reading.line))
   }
   assert.equal(urls.length,mode==='group'?3:2)
   assert(urls.every(v=>v.startsWith(publicAtlas)))
   assert(!/<script|<iframe|onload=|javascript:|file:|localStorage|answerShown|PRIVATE/i.test(html))
 }
})
