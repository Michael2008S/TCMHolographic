import assert from 'node:assert/strict'
import {test} from 'node:test'
import {adaptiveColors} from '../tools/ink-palette.mjs'

test('水墨色板只处理颜色声明，保留选择器、遮罩和原始颜色回退值',()=>{
 const source='#fab:hover{color:#ace;background:linear-gradient(#112233,#112233a4);mask:linear-gradient(#0003,#fff);box-shadow:0 2px 3px #0008}.day{background:url(#aaa);color:white}'
 const sheet=adaptiveColors(source)
 assert(sheet.startsWith('#fab:hover{color:var(--wash-'))
 assert(sheet.includes('mask:linear-gradient(#0003,#fff)'))
 assert(sheet.includes('box-shadow:0 2px 3px #0008'))
 assert(sheet.includes('background:url(#aaa)'))
 const [base,ink]=sheet.split('\n:root[data-art="ink"]')
 assert.equal(base.replace(/var\((--wash-[\w-]+),([^)]+)\)/g,(_,name,fallback)=>{
   assert(ink.includes(name+':'))
   return fallback
 }),source)
 assert.match(ink,/--wash-[a-z]+-a4:#[\da-f]{6}a4/)
})
