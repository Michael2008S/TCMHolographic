// Only isolate a side when every visible layer belongs to the same extremity.
// A custom selection containing both a hand and a foot needs the full bounds.
export function limbFor(keys){
 if(!keys.length)return ''
 if(keys.every(id=>id==='hands'||id==='palm'))return 'hand'
 if(keys.every(id=>id==='feet'||id==='sole'))return 'foot'
 return ''
}
