import assert from 'node:assert/strict'
import {preview} from './preview.mjs'
import {shelves} from '../src/timeAtlasLibrary.js'

for(const phone of [false,true])await preview(async({p,tap,shot})=>{
 const ui=p.locator('#timeAtlas'),el=id=>ui.locator('#'+id)
 const text=key=>el(key).innerText()
 const button=(key,n)=>ui.locator(`[data-study="${key}"][data-value="${n}"]`)
 const act=(key,n)=>button(key,n).click()
 const has=async (key,re)=>assert.match(await text(key),re)
 const open=async v=>{
   if(phone)await el('studyChoose').selectOption(String(v))
   else{
     const shelf=v<25?0:1+Math.floor((v-25)/6)
     if(await button('shelf',shelf).getAttribute('aria-pressed')!=='true')await act('shelf',shelf)
     if(await el('studyChoose').inputValue()!==String(v))await act('lesson',v)
   }
   await el('studyQuiz').locator('button').first().waitFor()
   await has('studyVersion',new RegExp('V5\\.'+v+' '))
 }
 const fits=async()=>{
   for(const id of ['screen','studyPlot','studyPanel'])assert(await el(id).evaluate(e=>e.scrollWidth<=e.clientWidth+1),id+' '+await text('studyHeading'))
   const overlap=await el('studyGraphic').locator('button').evaluateAll(els=>{
     const boxes=els.filter(e=>e.offsetWidth).map(b=>b.getBoundingClientRect())
     return boxes.some((x,i)=>boxes.slice(i+1).some(y=>Math.min(x.right,y.right)>Math.max(x.left,y.left)+1&&Math.min(x.bottom,y.bottom)>Math.max(x.top,y.top)+1))
   })
   assert(!overlap,'图元重叠 '+await text('studyHeading'))
 }
 const closeBook=async()=>p.locator('#readingDesk').getByRole('button',{name:'关闭',exact:true}).click()
 await tap('#openTimeAtlas')
 await ui.locator('[data-mode="7"]').click()
 await open(19)
 await act('channel',11);await act('shu',4);await act('side',1);await act('answer',0)
 const feedback=await text('studyFeedback')
 await act('deeper',0)
 await el('studyHeading').getByText(/曲泉 · 按本经/).waitFor()
 await has('tags',/右侧/)
 await act('teacher',0)
 await p.locator('#readingDesk').getByText(/曲泉 · LR8/).first().waitFor()
 await closeBook()
 await act('layer',2);await act('inner',4)
 await act('related',1)
 await has('studyHeading',/肝 · 木中之水/)
 await act('back',0)
 await has('studyHeading',/换到脏象/)
 await act('back',0)
 await has('studyHeading',/LR8 曲泉/)
 await has('tags',/右侧/)
 assert.equal(await text('studyFeedback'),feedback)
 assert(await button('deeper',0).evaluate(b=>b.getRootNode().activeElement===b))
 await open(20);await act('organ',3);await act('inner',4);await act('related',0)
 await has('studyHeading',/肺行水/)
 await open(15);await act('route',6);await act('at',1);await act('deeper',0)
 await has('studyHeading',/Ⅱ 图 50/)
 await act('volume',0);await has('studyHeading',/桂枝汤/)
 await act('back',0);await has('studyHeading',/脾 · 气化温助/)
 await open(25);await act('tab',0);await act('layer',0)
 await fits()
 await shot('books-25-'+Number(phone))
 await open(26);await act('clue',5);await act('stage',2);await has('studyText',/少阴/);await fits()
 await act('tab',1);await act('basis',2);await has('studyHeading',/金中之火/)
 await act('teacher',0);await p.locator('#readingDesk .readingEdge').getByText(/金中可见/).waitFor();await closeBook()
 await act('tab',2);await act('trait',1);await has('studyHeading',/撤回/);await fits()
 await act('related',1);await has('studyHeading',/加入条件/);await act('back',0)
 await has('studyHeading',/撤回/)
 // Per-lesson interactions above complement this catalogue sweep.
 for(const {version} of shelves){
   await open(version);await fits()
   await act('answer',0);await has('studyFeedback',/答对|再想/)
   await el('studySource').getByRole('button',{name:'回查本课所引页'}).click()
   await p.locator('#readingDesk').getByText(/第[一二]册 PDF/).first().waitFor()
   await closeBook()
 }
 await el('leave').click()
},{phone})
