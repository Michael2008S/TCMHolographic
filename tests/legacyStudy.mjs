// A precise copy of the field list in previous worksheet revisions.
export function legacyStudy(version,build,n){
 const blank=(keys,measure=[])=>Object.fromEntries(keys.split(' ').map(k=>[k,measure.includes(k)?null:0]))
 const person=()=>blank('wrist explain link peer save return resume barrier seconds'+
   (n>=2?' motion model':'')+(n>=3?' course':''),['seconds'])
 const device=()=>blank('cold qr rotate resume offline cache memory fallback ms eco smooth high ultra',
   ['ms','eco','smooth','high','ultra'])
 return {format:'guanluo-study/'+n,version,build,people:Array.from({length:5},person),phones:{ios:device(),android:device()}}
}
