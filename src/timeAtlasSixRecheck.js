// Prompt: prompts/six-sleep.prompt.md

// A round belongs to one reading. Only the second reveal writes a score.
// Never share mutable answers between visits, even across the same exercise.
export const picks=['支持','相反','不足']
const unanswered={first:null,pick:null,shown:false}
export const fresh=()=>({...unanswered,at:0,round:[]})

export const quiz=(question,labels,reasons,correct)=>({question,labels,correct,why:reasons[correct]})

export function practise(s,id,exercises){
 if(!id.startsWith(s.kind))return s
 const action=id.slice(s.kind.length)
 if(s.shown){
   if(s.at===exercises.length-1)return action==='Again'?{...s,...fresh()}:s
   return action==='Next'?{...s,...unanswered,at:s.at+1}:s
 }
 const match=/^Pick([0-2])$/.exec(action)
 if(match&&+match[1]!==s.pick)return {...s,pick:+match[1]}
 if(s.pick==null)return s
 if(action==='Remove'&&s.first==null)return {...s,first:s.pick,pick:null}
 if(action==='Reveal'&&s.first!=null)return {...s,shown:true,round:[...s.round,[s.first,s.pick]]}
 return s
}
