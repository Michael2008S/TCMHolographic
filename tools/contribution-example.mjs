// Build a reproducible editorial handoff using the pre-change catalogue.
// No reviewer identity, approval or decision is generated.
import {readFile} from 'node:fs/promises'
import {adoption,contribution,handoff} from './contribution.mjs'
const old=JSON.parse(await readFile(process.argv[2],'utf8'))
const before=contribution(old,'413-fingers')
if(before.proposed.en!=='Follow the dashed teal line from the wrist. It is a visual guide.')throw Error('请使用修改前的腕后目录')
const after=structuredClone(before)
after.proposed.en='From the wrist, follow the dashed teal line to the index finger. The editors added this line as a guide.'
const change={format:'guanluo-revision/1',before,after,reason:'编辑演练。指明次指的图示终点和虚线的编者身份。'}
console.log(JSON.stringify(handoff(adoption(JSON.stringify(change),old,['en']),old),null,2))
