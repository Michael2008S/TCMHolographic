import {bridgeSequence,catalogueStory} from './lessonOrigin.js'
import {textStory,cultureTalk} from './cultureTalk.js'
import {word} from './timeWords.js'
import {citationFor} from './lessonSources.js'
import {storySteps} from './extensionPacks.js'
import {sources} from './graphData.js'

export function sampleCourses(lang,side='R'){
 const w=(a,b)=>word(a,b,lang)
 const wrist=bridgeSequence({id:'wrist-bridge',side,step:0},lang)
 const digits=textStory(cultureTalk('用30秒讲解两个大指',lang))
 const pair=catalogueStory('用30秒讲解心包与三焦的关系',lang)
 return [
   [w('腕后两句与表里','Wrist passages and pairing'),wrist,
    w('表里配对的依据是？','Which source supports pairing?'),
    [w('原句中的“次指”','The word 次指'),w('G31 关系记录','Pair record G31')],1,
    w('先从“大指”和“次指”读方向，再查 G31。两个指端不能证明两经直接相连。','Read the finger names for direction. Check G31 for the pairing. No physical connection is implied.'),'G31'],
   [w('两个“大指”','Two meanings of 大指'),digits,
    w('怎样辨别“大指”指哪里？','How can we identify 大指?'),
    [w('结合段名中的手足','Check 手 and 足 in the headings'),w('只看同一个字','Use the isolated word')],0,
    w('第一段读“足”，第二段读“手”和“魚際”。同一个词在不同篇段分别指向足趾和拇指。','Read 足 in the first heading, 手 and 魚際 in the second passage. Compare the big toe with the thumb.')],
   [w('心包与三焦的概念边界','Pericardium and Triple Energizer'),pair,
    w('G37 说明了什么？','What does G37 show?'),
    [w('两个器官的空间接触','Physical contact'),w('传统概念的配对','A traditional pairing')],1,
    w('“入”和“出”分属两段。G35、G36 说明归属，G37 说明表里。这里不把三焦指派给单个现代器官。','Read 入 and 出 in their own passages. G35 and G36 describe affiliation, G37 a pairing. No single organ is assigned to 三焦.'),'G37']
 ].map(([title,story,question,answers,correct,why,edge])=>{
   const scenes=story.scenes
   return {title,question,answers,correct,why,edge,sequence:{title,route:title,source:story.source,
     scenes,ids:scenes.map(s=>s.key),steps:storySteps({data:{scenes}}),note:why}}
 })
}

export function courseShelf(host,lang,compose,side,edge){
 const w=(a,b)=>word(a,b,lang)
 const add=(parent,tag,text)=>{
   const el=document.createElement(tag)
   el.textContent=text;parent.append(el);return el
 }
 const link=(parent,url,title)=>{
   const a=add(parent,'a',title+' ↗');a.href=url;a.target='_blank';a.rel='noreferrer'
 }
 const group=add(host,'details','')
 group.dataset.courses='';group.style.overflowWrap='anywhere'
 add(group,'summary',w('读两句 · 查依据 · 试着复述','Read, check and retell'))
 for(const row of sampleCourses(lang,side)){
   if(edge&&edge!==row.edge&&!(edge==='G28'&&!row.edge))continue
   const section=add(group,'details','')
   add(section,'summary',row.title)
   for(const s of row.sequence.scenes){
     const r=citationFor(s,lang)
     if(!r)continue
     add(section,'blockquote','「'+r.quote+'」')
     link(section,r.url,r.ref)
     add(section,'p',r.plain)
   }
   if(row.edge)link(section,sources.PAIR.url,row.edge+' · '+w('关系资料','Pairing source'))
   add(section,'p',row.question)
   const answer=document.createElement('p')
   answer.setAttribute('aria-live','polite')
   row.answers.forEach((label,i)=>{
     const b=add(section,'button',label);b.type='button'
     b.onclick=()=>{answer.textContent=(i===row.correct?w('答对了。','Correct. '):w('再看依据。','Check the evidence. '))+row.why}
   })
   section.append(answer)
   const explain=add(section,'button',w('跳过自测，查看解释','Skip to explanation'))
   explain.onclick=()=>{answer.textContent=row.why}
   const action=add(section,'button',w('预览分镜并写下复述','Preview and retell'))
   action.dataset.retell=row.edge||'digits'
   action.onclick=()=>compose({sequence:row.sequence,retell:true,question:row.question})
 }
}
