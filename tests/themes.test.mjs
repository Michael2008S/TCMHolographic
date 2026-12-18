import assert from 'node:assert/strict'
import test from 'node:test'
import {themes,compileThemes,themePage} from '../src/themes.js'
import catalog from '../data/themes.json' with {type:'json'}
const demo=catalog.find(t=>t.id==='lung-two-fingers')
test('在册分镜专题均可定位原有镜头、资料与合适的对读篇目',()=>{
 assert.equal(themes.length,catalog.length)
 const lesson=themes.find(t=>t.id===demo.id)
 assert.equal(lesson.seconds,30)
 assert.equal(lesson.note.key,'LU-fork')
 assert.deepEqual(lesson.steps.map(s=>s.id),['LU1','LU','LU'])
 assert(themePage().includes('R05'))
})
test('拒收无法追溯、远程代码、错配摘句、复用编号和无效镜头',()=>{
 assert.throws(()=>compileThemes([demo,demo]))
 const first=demo.scenes[0]
 const scene=patch=>({scenes:[{...first,...patch},...demo.scenes.slice(1)]})
 for(const invalid of [
   {title:'<script>'},{credit:''},{review:'已证实'},{id:'bad-id!'},{reading:'LU-deep'},{library:'http://localhost'},{reading:'LI-surface'},
   scene({refs:['G86']}),scene({refs:[]}),scene({key:'point:__proto__'}),scene({seconds:61}),scene({axis:'y'}),scene({raw:'code'}),
   {scenes:[{key:'fork:LU',refs:['R05'],seconds:7}]}
 ])assert.throws(()=>compileThemes([{...demo,...invalid}]))
})
