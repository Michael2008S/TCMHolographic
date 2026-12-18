import test from 'node:test'
import assert from 'node:assert/strict'
import {buildInfo} from '../tools/build-info.mjs'
import {readFile} from 'node:fs/promises'
const template=await readFile(new URL('../src/shell.html',import.meta.url),'utf8')
const version='2.1.0-preview.1',id='0e7a6b51d3'
const page=template.replaceAll('@@VERSION@@',version).replaceAll('@@BUILD@@',id)
test('服务与安装包只能使用版本一致且含有构建标识的页面',()=>{
 assert.deepEqual(buildInfo(page,version),{version,id})
 for(const invalid of [template,'',page.replace(id,'-'),page.replaceAll(version,'1.0.0'),page.replace(id,id+'f')]){
   assert.throws(()=>buildInfo(invalid,version),/构建标识/)
 }
})
