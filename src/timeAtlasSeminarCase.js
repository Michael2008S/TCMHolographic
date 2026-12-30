import {evidenceLesson} from './timeAtlasSeminarEvidence.js'
import {ask} from './timeAtlasSeminarPractice.js'
import {row} from './timeAtlasStudyKit.js'

// The key describes what is being judged. Two different observations may
// have the same correct option. A mere change of layout has no new key.
export function question(key,title,seed,answer,other,third){
 return {key,...ask(title,seed,answer,other,third)}
}

export function options(s,...groups){
 return groups.map(([key,title,items,cols])=>row(title,key,items,s[key],cols??Math.min(3,items.length))).join('')
}

function same(a,b){
 return a.key===b.key&&a.label===b.label&&a.correct===b.correct&&
   a.choices.every(([word],j)=>word===b.choices[j][0])
}

export function caseLesson(version,defaults,problem,next,section,scope,adjust){
 return evidenceLesson(version,defaults,problem,(s,key,value,c)=>{
   if(key==='nextPair'){
     Object.assign(s,next(s,c))
     return
   }
   // A diagram control (such as a stroke) can update a derived field.
   const patch=adjust?.(s,key,value,c)??{[key]:value}
   if(!Object.keys(patch).every(k=>Object.hasOwn(defaults,k)))return false
   const before=problem(s,c).questions
   Object.assign(s,patch)
   const after=problem(s,c).questions
   const first=same(before[0],after[0]),second=same(before[1],after[1])
   if(first&&second)return false
   if(first)return 'second'
   if(second)return 'first'
 },section,scope)
}
