import {test} from 'node:test'
import assert from 'node:assert/strict'
import {traditional,easyTraditional,guidedWalk,guideLabels,guideText} from '../src/guideLanguages.js'
import {translationBase,easyEnglish} from '../src/phrases.js'
import {easySteps} from '../src/easyView.js'
import {walkGuide} from '../src/firstWalk.js'

test('内置繁体、英文逐站匹配简体漫游与导览，并且所有操作保留回退原文',()=>{
 assert.deepEqual(Object.keys(traditional).sort(),Object.keys(translationBase).sort())
 for(const rows of [easyEnglish,easyTraditional]){
   assert.equal(rows.length,easySteps.length)
   assert(rows.every(pair=>pair.length===2&&pair.every(s=>s.trim())))
 }
 for(const steps of Object.values(guidedWalk)){
   assert.equal(steps.length,walkGuide.length)
   assert(steps.every(row=>row.length===3&&row.every(s=>s.trim())))
 }
 assert.equal(new Set(guideLabels.map(row=>row[0])).size,guideLabels.length)
 for(const [s,en,hant] of guideLabels){
   assert.equal(guideText(s,'en'),en)
   assert.equal(guideText(s,'zh-Hant'),hant)
   assert.equal(guideText(s,'fr'),s)
 }
 assert.equal(guideText('制作连续卡 · 2 镜','en'),'Make sequence · 2')
 assert.equal(guideText('接着看 · 讲解　列缺','zh-Hant'),'接著看 · 讲解　列缺')
})
