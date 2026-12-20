import assert from 'node:assert/strict'
import test from 'node:test'
import {distinction,qiExamples,qiComparison} from '../src/qiComparison.js'
import {qiSource} from '../src/qiDirections.js'
import {breathingSource} from '../src/studyMotion.js'
import {studyPieces} from '../src/detailAtlas.js'
import {sceneLinks,sceneCatalog} from '../src/inspection.js'
import {sceneBasis} from '../src/reviewPanel.js'

test('气机与呼吸对照分别列出资料、解释边界和可打开的定格镜头',()=>{
 const text=qiComparison()
 for(const expected of [qiSource.url,breathingSource.url,distinction])assert(text.includes(expected))
 const key='motion/qi-compare'
 const targets=sceneLinks(key,sceneCatalog()).map(s=>s.token)
 assert.equal(targets.length,3)
 assert(targets.includes('symbol/qi'))
 for(const [id,{focus}] of Object.entries(qiExamples)){
   assert.equal(studyPieces(id)[focus].id,'diaphragm')
   assert(targets.includes('clip/detail/'+id+'.'+focus))
   const basis=sceneBasis({action:'anatomy',study:{id,focus}})
   assert(basis.entries.some(row=>row.id===key))
 }
})
