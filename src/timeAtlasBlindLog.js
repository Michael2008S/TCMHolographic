// One shuffled set of three distinct boards per area. Reversing a diagram,
// posing its second question or replaying a response never deals a new board.
const numeric=['first','edge','second','gap']
const empty=()=>({first:-1,edge:-1,second:-1,gap:-1,checked:0,hint:0,used:0})
export function blindSession(random=Math.random){
 let deck=[],at=-1,revision=0,saved
 const responses=new Map()
 function shuffle(xs){
   const out=xs.slice()
   for(let j=out.length-1;j>0;j--){
     const other=Math.floor(random()*(j+1))
     ;[out[other],out[j]]=[out[j],out[other]]
   }
   return out
 }
 function start(){
   if(!deck.length){
     const groups=[0,1,2,3,4,5]
     const startOrder=shuffle([0,1,2,0,1,2])
     for(const shift of shuffle([0,1,2])){
       const round=shuffle(groups)
       if(deck.length&&Math.floor(deck.at(-1)/3)===round[0])round.push(round.shift())
       for(const subject of round)deck.push(subject*3+(startOrder[subject]+shift)%3)
     }
     at=0
   }
   return saved?{...saved}:enter(0)
 }
 const index=s=>2*s.code+s.again
 const entry=s=>responses.get(index(s))
 const active=s=>at>=0&&s.revision===revision&&s.code===deck[at]&&[0,1].includes(s.again)
 // Preserve an unfinished answer across a return from another course.
 // A previous route may refer to the same board before the reveal.
 function keep(s){
   if(!active(s))return
   revision++
   s.revision=revision
   saved=Object.fromEntries(['run','revision','code','again',...Object.keys(empty())].map(k=>[k,s[k]]))
 }
 function enter(again){
   const code=deck[at]
   if(code==null)return
   const prior=entry({code,again})
   saved={...empty(),code,again,revision:++revision,run:1,
     ...(prior?{...prior.last.choices,used:prior.last.used,checked:1}:{})}
   return {...saved}
 }
 function next(s){
   if(!active(s)||!s.checked||!responses.has(2*s.code)||at+1>=deck.length)return
   at++
   return enter(0)
 }
 function switchQuestion(s){
   if(active(s)&&s.checked&&responses.has(2*s.code))return enter(1-s.again)
 }
 const hinted=new Set()
 function hint(s){
   if(active(s))hinted.add(index(s))
 }
 function record(s,answers){
   if(!active(s)||s.checked||!numeric.every(k=>Number.isInteger(s[k])&&s[k]>=0&&s[k]<3))return
   const choices=Object.fromEntries(numeric.map(k=>[k,s[k]]))
   const errors=numeric.map((k,j)=>choices[k]===answers[j]?-1:j).filter(j=>j>=0)
   const used=Number(hinted.has(index(s))),note={choices,errors,used}
   const prior=entry(s)
   const current=prior||{code:s.code,again:s.again,fresh:at>=6&&!s.again,first:note,tries:0}
   if(prior&&current.first.errors.length&&used&&!errors.length)current.corrected=true
   current.last=note
   current.tries++
   responses.set(index(s),current)
   return true
 }
 function clear(){
   revision++
   at=-1
   deck=[]
   saved=undefined
   responses.clear()
   hinted.clear()
 }
 function overview(){
   const all=[...responses.values()],original=all.filter(o=>!o.again)
   const firstRight=r=>!r.first.errors.length&&!r.first.used
   const fresh=original.filter(r=>r.fresh)
   return {position:at+1,count:original.length,independent:original.filter(firstRight).length,
    withHint:original.filter(o=>o.first.used).length,corrected:original.filter(o=>o.corrected).length,
    fresh:fresh.length,freshRight:fresh.filter(firstRight).length,
    extras:all.length-original.length,remaining:18-original.length,roundEnd:(at+1)%6===0,
    all:all.map(r=>({...r,first:{...r.first},last:{...r.last}}))}
 }
 return {start,next,active,keep,switchQuestion,record,hint,overview,clear}
}
