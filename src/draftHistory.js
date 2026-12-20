// These snapshots exist only in the current editor. They contain the draft,
// never the export checkbox, file handles, input prompts or storage state.
export function draftHistory(draft){
 const records=[JSON.stringify(draft)]
 let cursor=0,group=null
 function read(){return JSON.parse(records[cursor])}
 return {
   get canUndo(){return cursor>0},
   get canRedo(){return cursor<records.length-1},
   record(value,edit){
     const copy=JSON.stringify(value)
     if(copy===records[cursor])return
     records.splice(cursor+1)
     if(edit&&group===edit&&cursor){
       if(records[cursor-1]===copy){records.pop();cursor--;group=null;return}
       records[cursor]=copy
     }else{
       records.push(copy)
       if(records.length>31)records.shift()
       else cursor++
     }
     group=edit
   },
   undo(){group=null;if(cursor>0)cursor--;return read()},
   redo(){group=null;if(cursor<records.length-1)cursor++;return read()}
 }
}
