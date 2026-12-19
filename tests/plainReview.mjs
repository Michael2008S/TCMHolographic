import {preview} from './preview.mjs'
import {readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {parseNotes} from '../tools/review-notes.mjs'
import {reviewSnapshot} from '../tools/review-snapshot.mjs'

const report=await reviewSnapshot(),keys=new Set(report.rows.map(row=>row.key))
for(const phone of [true,false])await preview(async({p,tap,wait,shot})=>{
 await tap('#openEasy')
 await wait(600)
 assert.match(await p.innerText('#easyTitle'),/心肺/)
 assert.equal(await p.isVisible('#tools'),false)
 await shot('plain-card')
 await tap('#easyNext')
 await tap('#easyTerm')
 assert.equal(await p.inputValue('#termSearch'),'气道')
 await tap('#closeTerms')
 await tap('#easyWhy')
 assert.match(await p.innerText('.whyPanel'),/待专业复核/)
 await tap('.whyPanel summary')
 await p.fill('.whyPanel textarea','复核测试 · 请注明资料版本')
 const download=p.waitForEvent('download')
 await tap('.whyPanel button[type=submit]')
 const raw=await readFile(await (await download).path(),'utf8')
 assert.equal(parseNotes(raw,report.digest,keys).get('simple/1').comment,'复核测试 · 请注明资料版本')
 await tap('#close')
 await tap('#easyExit')
 await tap('#terms')
 await p.fill('#termSearch','lu9')
 assert.match(await p.innerText('#glossary dl'),/太渊/)
 await tap('[data-place="point:LU9"]')
 assert.match(await p.innerText('#headline'),/太渊/)
 await tap('#source')
 assert.match(await p.innerText('.whyPanel'),/原典对读/)
 await shot('public-review')
},{phone})
