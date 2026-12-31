import {question} from './timeAtlasSeminarCase.js'
import {pick} from './timeAtlasStudyKit.js'

// The identity includes the material under review. Rotation changes only
// presentation, and an option always travels with its own explanation.
export function decide(key,title,answer,choices,seed=0){
 const at=i=>choices[(answer+i)%3]
 return question(key,title,seed+answer,at(0),at(1),at(2))
}

// A row of buttons on the drawing, also operable with a keyboard. A
// withheld edge means missing evidence, never a blocked physical route.
export function rails(title,items){
 return '<div class="studyTracks" role="group" aria-label="'+title+'">'+items.filter(Boolean).map(([from,via,to,known=true,control])=>{
   const parts='<span>'+from+'</span><span>'+via+'</span><span>'+to+'</span>'
   return control?pick(control[0],control[1],parts,control[2],known?'':' data-gap="1"'):
    '<div'+(known?'':' data-gap="1"')+'>'+parts+'</div>'
 }).join('')+'</div>'
}
export const detail=msg=>'<p class="studyWitness">'+msg+'</p>'
