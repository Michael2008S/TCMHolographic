import {catalogueStory} from './lessonOrigin.js'
import {checkedLocalPlan} from './shotOptions.js'
import {word} from './timeWords.js'
import {cultureTalk} from './cultureTalk.js'
import {viewRequest} from './accessibleViews.js'
import {resolveLesson} from './lecture.js'
import {confirmedPair} from './lessonEdits.js'
import {wristLines,spoken} from './navigation.js'
import {bodyAlias} from './bodyAlias.js'
import {lessonRequest} from './lessonLanguage.js'

// Browser catalogue resolution is separate from the lightweight planner.
// Keep the user's most recent confirmed catalogue query in memory only.
export function localLesson(text,state,lang){
 const story=catalogueStory(text,lang,state?.wrist)
 if(story){
   const w=(a,b)=>word(a,b,lang)
   if(story.chooseSide)return {story,steps:[],clarification:{
     text:w('请选择腕侧，原文没有指定。','Choose a wrist. The text does not specify a side.'),
     choices:['左','右'].map((v,i)=>({label:w(v+'腕',i?'Right wrist':'Left wrist'),query:'用'+story.total+'秒讲解'+v+'腕后两线'}))
   }}
   return {story,steps:checkedLocalPlan(story.scenes.map(s=>s.key),story.scenes.map(({seconds},index)=>({index,seconds})))}
 }
 const culture=cultureTalk(text,lang,state?.topic)
 if(culture)return culture
 const view=viewRequest(text,lang)
 if(view&&!view.narrated)return view
 const result=resolveLesson(view?.narrated||text,state,lang)
 if(view)result.query=view.query
 return result
}
export function lessonContext(result,query){
 if(result.reading)return
 const wrist=wristLines(spoken(query))
 if(!result.steps.length&&!result.still&&!result.clarification?.choices?.length&&!wrist)return
 const basis=result.query||result.reference||bodyAlias(query)
 let next=confirmedPair(result.steps,basis)||basis
 if(wrist&&!lessonRequest(next))next='用20秒讲解'+(wrist.side==='R'?'右':wrist.side==='L'?'左':'')+'腕后两条线'
 return {query:next,choices:result.clarification?.choices}
}
