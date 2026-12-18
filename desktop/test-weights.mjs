// The CI runner downloads only the fixed upstream model. No weights in Git or artifacts.
import {manager} from '../tools/models.mjs'
import {verify,modelFile,weights} from '../runtime/weights.mjs'
import {appendFile} from 'node:fs/promises'
import {setTimeout as delay} from 'node:timers/promises'
import assert from 'node:assert/strict'

assert.equal(process.env.GITHUB_ACTIONS,'true')
assert(process.env.GITHUB_ENV)
const models=await manager()
assert(!(await models.snapshot()).installed,'Expected an empty test environment')
for(let attempt=1;attempt<=3;attempt++){
 console.log('Download',weights.name,'attempt',attempt)
 await models.action('download')
 const state=await models.snapshot()
 if(state.verified)break
 if(attempt===3)throw Error(state.error)
 await delay(attempt*3000)
}
await verify()
console.log('Verified',weights.size,'bytes, SHA-256',weights.sha256)
await appendFile(process.env.GITHUB_ENV,'GUANLUO_TEST_GGUF='+modelFile+'\n')
