import pkg from '../package.json' with {type:'json'}

// Current and previous 4.x minor families share the same list in the
// receiver preview and the command-line extension checker.
export const localMinor=Number(pkg.version.split('.')[1])
const patches=['4.0.1','4.2.1','4.4.1','4.6.1','4.8.1','4.10.1','4.12.1','4.14.1','4.16.1','4.18.1','4.20.1','4.22.1','4.24.1','4.26.1','4.28.1','4.30.1','4.32.1','4.34.1']
export const atlasFamilies=Array.from({length:localMinor+1},(_,i)=>'4.'+i).flatMap(name=>[
 name,...patches.filter(p=>p.startsWith(name+'.'))
])
export const familyVersion=name=>name.split('.').length===2?name+'.0':name
