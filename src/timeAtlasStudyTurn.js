// Prompt: prompts/paired-practice.prompt.md

const choice=n=>Number.isInteger(n)&&n>=0&&n<=2
const slot=n=>n===-1||choice(n)

// The answer key is supplied by the current exercise, never stored on the trail.
export function turn(input){
 let {first,second,answers,action,value}=input??{}
 const picking=action==='first'||action==='second'
 if(!slot(first)||!slot(second)||!Array.isArray(answers)||answers.length!==2||
    !choice(answers[0])||!choice(answers[1])||
    (picking?!choice(value):!['check','reset'].includes(action)||Object.hasOwn(input,'value'))){
   throw Object.assign(new Error('练习选项无效'),{code:'invalid_turn'})
 }
 if(action==='reset')first=second=-1
 if(action==='first')first=value
 if(action==='second')second=value
 const phase=first===-1||second===-1?'picking':action==='check'?'review':'ready'
 const marks=phase==='review'?[Number(first===answers[0]),Number(second===answers[1])]:[-1,-1]
 return {first,second,phase,marks}
}
