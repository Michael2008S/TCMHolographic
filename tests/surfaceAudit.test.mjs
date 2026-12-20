import test from 'node:test'
import assert from 'node:assert/strict'
import {surfaceAudit} from '../tools/surface-audit.mjs'
import {compareModels} from '../tools/model-versions.mjs'
import baseline from './model-baseline.json' with {type:'json'}

test('原始、仅曲线、附加踝部候选各自重算，全部问题可定位，保留固定底稿',()=>{
 const {versions,geometry,rows,comparisons,draft,ankles}=surfaceAudit()
 assert.deepEqual(versions.map(v=>v.score.overall.flags),[63,1,0])
 assert.deepEqual(versions[0].score.readings,baseline.original)
 assert.deepEqual(versions[1].score.readings,baseline.candidate)
 assert.deepEqual(new Set(rows.map(r=>r.key)),new Set(Object.keys(baseline.original)))
 assert.deepEqual(rows.filter(r=>r.remaining).map(r=>r.key),['mirror/BL59'])
 assert(rows.every(r=>r.point.length===3&&r.point.every(Number.isFinite)))
 for(const v of versions)v.geometry=geometry
 for(const [i,d] of comparisons.entries())assert.deepEqual(compareModels(versions[i],versions[i+1]),d)
 assert.equal(comparisons[0].points.length,0)
 assert.equal(comparisons[1].points.length,2)
 assert(ankles.every(a=>a.move<=1&&Math.abs(a.after-a.before)<=.25))
 assert(!Object.hasOwn(draft,'approvals'))
})
