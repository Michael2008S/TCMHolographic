import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {fieldModel,fieldName} from '../src/fieldModel.js'
import {fieldNames} from '../tools/field-names.mjs'
import {findEntries} from '../src/atlasIndex.js'
import {resultLabel} from '../src/atlasNames.js'

const {items}=fieldModel(gunzipSync(readFileSync('data/za-field.bin')))
test('轻量索引与打包网格逐项一致，三语全名、侧别及 ZA 来源可在全图查回',()=>{
 const text=readFileSync('data/za-field-names.json','utf8')
 assert.equal(text,fieldNames(items))
 assert(Buffer.byteLength(text)<110000)
 for(const p of items){
   const name=fieldName(p)
   const qs=new Set([name,'ZA-'+p.id,fieldName(p,'zh-Hant'),fieldName(p,'en'),name.replace(/^([左右])/,'$1侧')])
   for(const q of qs){
     const rows=findEntries(q).matches.filter(x=>x.kind==='field')
     assert.equal(rows[0]?.key,p.id,q)
     assert.equal(rows[0].side,p.side)
     assert.equal(resultLabel(rows[0],'en')[0],fieldName(p,'en'))
     assert.equal(resultLabel(rows[0],'zh-Hant')[0],fieldName(p,'zh-Hant'))
   }
 }
})
test('同名课与全身来源都可选，编号不会截断，仍保护安全和目录边界',()=>{
 const hits=q=>findEntries(q).matches
 const rows=hits('右正中神经')
 assert.equal(rows[0].kind,'study')
 assert(rows.some(r=>r.kind==='field'&&r.title==='右正中神经'))
 assert.equal(hits('全身分层')[0].kind,'field')
 assert.equal(hits('右边的坐骨神经')[0].title,'右坐骨神经')
 assert.equal(hits('左側坐骨神經')[0].title,'左坐骨神经')
 assert.equal(hits('坐骨神经').filter(r=>r.kind==='field').length,2)
 for(const q of ['ZA-47242002','针刺右坐骨神经','<img src=x>','左边右坐骨神经'])assert(!hits(q).some(r=>r.kind==='field'),q)
 assert.equal(findEntries('右坐骨神经','漫游').matches.length,0)
})
