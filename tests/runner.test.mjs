import {test} from 'node:test'
import assert from 'node:assert/strict'
import {summarize} from './run-log.mjs'

test('摘要保留信号中止、分组同名用例和日志位置',()=>{
 const job={name:'preview',status:null,signal:'SIGTERM',log:'logs/preview.log'}
 const summary=summarize({jobs:[job],results:['body','time'].map(group=>({group,total:2,failed:['day']}))})
 assert.equal(summary.cases,4)
 assert.deepEqual(summary.casesFailed,['body/day','time/day'])
 assert.equal(summary.failed[0].log,job.log)
 assert.equal(summary.failed[0].signal,job.signal)
})
