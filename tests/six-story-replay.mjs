import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {at,read,dateOf,clock} from '../src/timeAtlasCycles.js'
import {outlineContext as context,takeSixTime} from '../src/timeAtlasSixWindows.js'
import {startOutline,enterLesson,changeOutline,outlineHtml,linkFor,studyLink,figureDestination,lessonFeedback} from '../src/timeAtlasSixOutlines.js'
import {lessons as yi} from '../src/timeAtlasYiFigures.js'
import {lessons} from '../src/timeAtlasStudy.js'
import {materialIndex} from '../src/timeAtlasStudyContext.js'
import {seminars} from '../src/timeAtlasSeminars.js'

const file=path=>readFileSync(new URL(path,import.meta.url),'utf8')
const shell=file('../src/timeAtlas.html')
const parent=startOutline(context.find('丑'))
const view=s=>outlineHtml(s,context,false,false)

// Derive the title from the destination's own rendered selection. The browser
// replay additionally checks the actual buttons, focus, clock and live labels.
function destination(s,id){
 const figure=figureDestination(s,id,context)
 if(figure)return yi[figure.section].name
 const study=studyLink(s,id)
 if(study){
   const [version,selection]=study
   const lesson=lessons.concat(seminars).find(l=>l.version===version)
   const {controls,title}=lesson.render({...lesson.initial,...selection},materialIndex)
   if(version===15)return title
   return controls.match(/<button data-study="tab"[^>]*aria-pressed="true"[^>]*>([^<]+)/)[1]
 }
 if(id==='olTime')return shell.match(/<button data-mode="0"[^>]*>([^<]+)/)[1]
 if(id==='olYi')return yi[2].name
 if(id==='olGrid')return shell.match(/<h2 id="sixTitle"><span>([^<]+)/)[1]
 const to=linkFor(s,id)
 const next=id===s.kind+'Back'?parent:to&&enterLesson(to,s,context,undefined,id)
 if(next)return view(next).match(/<h2 id="olTitle"><span>([^<]+)/)[1]
}

// The wall clock is inserted by the panel after the template is rendered.
// Exercise that same hook, including its decision to omit the practice stamp.
function withArrival(s,html){
 const fields=Object.fromEntries([...html.matchAll(/<span id="(\w+)">([^<]*)<\/span>/g)]
   .map(([,name,textContent])=>[name,{textContent}]))
 let stamp=''
 const title={},when={insertAdjacentHTML(_,markup){stamp=markup}}
 const clockId=s.kind+'Clock'
 const nodes={...fields,[clockId]:{},sixBoard:{hidden:true},sixAnnounce:{},
   hour:{value:clock(at('2026-12-31','02:18'))},olTitle:{querySelector:()=>title},
   sixPanel:{querySelector:selector=>selector==='.olWhen'?when:null}}
 lessonFeedback(id=>nodes[id],s)
 if(!stamp)return html
 assert.equal(title.id,s.kind+'Host')
 return html.replace('<h2 id="olTitle"><span>','<h2 id="olTitle"><span id="'+title.id+'">')+
   stamp.replace('></span>','>'+nodes[clockId].textContent+'</span>')
}

function checkNode(html,check){
 const [op,selector,attr]=check
 const [tag,id]=selector.split('#')
 const tags=[...html.matchAll(new RegExp('<'+tag+' [^>]*id="'+id+'"[^>]*>','g'))]
 if(op==='html_count')return assert.equal(tags.length,check.at(-1),selector)
 assert.equal(tags.length,1,selector)
 if(op==='html_exists')return
 assert.equal(check.at(-2),'=')
 const [match]=tags
 const text=html.slice(match.index+match[0].length).split('</'+tag+'>')[0].trim()
 if(op==='html_attr')assert(match[0].includes(' '+attr+'="'+check[4]+'"'),selector)
 else{
   assert.equal(op,'html_text')
   assert.equal(text,check[3],selector)
 }
}

export function replayStory(lesson,key,stem,totals){
 const slug='six-'+lesson+'-'+key
 const {steps,entry_path}=JSON.parse(file('./'+slug+'.json'))
 assert.equal(entry_path,'prompts/six-'+lesson+'.prompt.md')
 const story=file('../user_stories/'+slug+'.md')
 const criteria=[...story.matchAll(/^\d+\. \*\*(.+?)\*\*/gm)].map(m=>m[1])
 const states=new Map(),covered=new Set()
 let count=0
 for(const step of steps){
   const {state,event}=step.input
   const source=event&&states.get(state.$step.split('#')[0])
   const id=event?.target
   const checks=Object.entries(step.checks||{}).flatMap(([name,items])=>{
     if(items.length)covered.add(name)
     return items
   })
   count+=checks.length
   if(id){
     assert.match(view(source),new RegExp('<button [^>]*id="'+id+'"'),step.id)
     const host=destination(source,id)
     if(host){
       const t=read(at('2026-12-31','02:18'))
       const ms=id==='olTime'||id==='olYi'?takeSixTime(t,source.branch):t.ms
       assert.equal(dateOf(ms),'2026-12-31')
       const arrival=[['html_text','span#'+stem+'Host','=',host],['html_text','span#'+stem+'Clock','=',clock(ms)]]
       // A revealed exercise may also check the passage it opened.
       if(id===stem+'Locate'&&checks.length>arrival.length){
         assert.deepEqual(checks.slice(0,arrival.length),arrival)
         const passage=view(enterLesson(stem,source,context,undefined,id))
         for(const check of checks.slice(arrival.length))checkNode(passage,check)
       }else assert.deepEqual(checks,arrival)
       continue
     }
   }
   const s=event?changeOutline(source,id):enterLesson(stem,parent,context)
   states.set(step.id,s)
   const html=view(s)
   const panel=checks.some(([,selector])=>selector==='span#'+stem+'Clock')?withArrival(s,html):html
   for(const check of checks)checkNode(panel,check)
 }
 assert.equal(criteria.length,totals[0])
 assert.deepEqual(covered,new Set(criteria))
 assert.equal(steps.length,totals[1])
 assert.equal(count,totals[2])
}
