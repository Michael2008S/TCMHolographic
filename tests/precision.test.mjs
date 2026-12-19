import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {surfaceIndex,scanTrack} from '../tools/precision.js'
const nearest=surfaceIndex([-1,-1,0,1,-1,0,0,1,0],[0,1,2])
test('最近三角面区分法线内外与边界',()=>{
 for(const z of [-.004,0,.009])assert.equal(nearest(new Vector3(0,0,z)).mm,z*1000)
})
test('检测向外、向内和急弯，按采样点归并',()=>{
 const path={id:'test',route:'LU',marks:[{key:'LU1_L',at:0}]}
 const {issues,probes}=scanTrack(path,[[0,0,.009],[0,.01,-.01],[0,0,.002]],nearest)
 assert.ok(probes>3)
 assert.equal(new Set(issues.map(f=>f.kind)).size,3)
 assert.ok(issues.some(f=>f.key==='LU1_L'))
 assert.equal(issues.length,new Set(issues.map(f=>f.kind+f.at)).size)
})
