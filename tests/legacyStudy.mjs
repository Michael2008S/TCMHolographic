// A precise copy of the field list in previous worksheet revisions.
export function legacyStudy(version,build,n){
 const blank=(keys,measure=[])=>Object.fromEntries(keys.split(' ').map(k=>[k,measure.includes(k)?null:0]))
 const person=()=>blank('wrist explain link peer save return resume barrier seconds'+
   (n>=2?' motion model':'')+(n>=3?' course':'')+(n>=4?' helps side verse pair original recall week reopen restore':'')+(n>=5?' findPair drawing readPeer bookmark continuePair restorePair':''),['seconds','helps'])
 const device=()=>blank('cold qr rotate resume offline cache memory fallback ms eco smooth high ultra'+(n>=4?' groupQr paste legacy video sheet layers archive wristMs readyMs':'')+(n>=5?' pairLink pairSheet':''),
   ['ms','eco','smooth','high','ultra','wristMs','readyMs'])
 return {format:'guanluo-study/'+n,version,build,people:Array.from({length:5},person),phones:{ios:device(),android:device()}}
}
