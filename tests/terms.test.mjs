import test from 'node:test'
import assert from 'node:assert/strict'
import {supplement,terms} from '../speech/terms.mjs'
test('语音词典按完整术语覆盖，保留单字和日常读音',()=>{
 const base=[...new Set(terms.join(''))].map(c=>c+' base').join('\n')+'\n术语 ㄕ ㄨ 4 ㄩ 3\n少商 old'
 const text=supplement(base)
 const get=word=>text.split('\n').filter(r=>r.startsWith(word+' ')).map(r=>r.slice(word.length+1))
 for(const term of terms)assert.equal(get(term).length,1)
 for(const [term,phones] of Object.entries({肺俞:'base ㄕ ㄨ 1',郄门:'ㄒ ㄧ 4 base',少商:'ㄕ ㄠ 4 base',龈交:'阴 2 base',白术:'base ㄓ ㄨ 2',神阙:'base ㄑ 月 4',术语:'ㄕ ㄨ 4 ㄩ 3',俞:'base'}))assert.deepEqual(get(term),[phones])
})
