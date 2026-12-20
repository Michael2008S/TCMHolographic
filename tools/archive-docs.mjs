// Read the isolated checkout passed by preview.py. Return replacements
// for the ZIP writer without editing the original checkout or any receipts.
import {readFile} from 'node:fs/promises'
import {buildInfo} from './build-info.mjs'
import {archiveRecord,archiveSection} from './downloads.mjs'

const version=JSON.parse(await readFile('package.json','utf8')).version
const {id}=buildInfo(await readFile('dist/index.html','utf8'),version)
const record=archiveRecord(version,id,process.argv[2])
const block=archiveSection(record)
const files={'docs/published-preview.json':JSON.stringify(record,null,2)+'\n'}
for(const name of ['README.md','docs/desktop.md']){
 const pattern=/<!-- published-preview -->[\s\S]*?<!-- \/published-preview -->/g
 const original=await readFile(name,'utf8')
 if(original.match(pattern)?.length!==1)throw Error('缺少唯一的下载说明段 '+name)
 const updated=original.replace(pattern,block)
 if(/\/releases\/download\/v\d/.test(updated))throw Error('归档内还有旧的下载地址 '+name)
 if(name==='README.md'&&!updated.split('\n')[2].includes('**'+version+'**'))throw Error('README 顶部不是当前源码版本')
 files[name]=updated
}
process.stdout.write(JSON.stringify(files))
