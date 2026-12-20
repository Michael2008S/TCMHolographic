import test from 'node:test'
import assert from 'node:assert/strict'
import {starterTasks,starterMarkup} from '../src/contributionTasks.js'
import {parsePack,storySteps} from '../src/extensionPacks.js'
import {catalogRequirement} from '../src/packCatalog.js'
import {lockedPhrases} from '../src/phrases.js'

test('三份入门模板在简、繁、英下导出的文件一致，实际使用的目录版本与说明相符',()=>{
 const packs=starterTasks.map(t=>t.pack)
 assert.equal(new Set(packs.map(p=>p.id)).size,3)
 for(const lang of ['zh-CN','zh-Hant','en']){
   const text=starterMarkup(lang)
   const files=[...text.matchAll(/download="([a-z-]+)\.json" href="data:application\/json;charset=utf-8,([^"]+)"/g)]
   assert.deepEqual(files.map(m=>m[1]),packs.map(p=>p.id))
   assert.deepEqual(files.map(m=>parsePack(decodeURIComponent(m[2]))),packs)
   assert.match(text,/4\.0/)
   assert.match(text,/3\.9/)
 }
 assert.deepEqual(packs.map(p=>catalogRequirement(p)?.version),['4.0','3.9',undefined])
 const [story,resource,locale]=structuredClone(packs)
 story.data.scenes[0].seconds=10
 assert.deepEqual(storySteps(story).map(({side,seconds})=>[side,seconds]),[['R',10],['L',8]])
 assert.equal(resource.data.entries[0].key,'frame:qi.in')
 const labels=Object.keys(locale.data.strings)
 assert.equal(labels.length,5)
 assert(!labels.some(k=>lockedPhrases.includes(k)))
})
