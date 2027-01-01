import pkg from '../package.json' with {type:'json'}

// Only list verified receiver families and the local version.
// 5.0–5.5, 5.7–5.11, 5.13–5.23, 5.25–5.41, 5.43–5.65, 5.67–5.95, 5.97–5.131 and 5.133–5.257 are teaching milestones within packaged releases.
const current=pkg.version.split('-')[0].replace(/\.0$/,'')
const patches=['4.0.1','4.2.1','4.4.1','4.6.1','4.8.1','4.10.1','4.12.1','4.14.1','4.16.1','4.18.1','4.20.1','4.22.1','4.24.1','4.26.1','4.28.1','4.30.1','4.32.1','4.34.1']
const previous=Array.from({length:38},(_,i)=>'4.'+i).flatMap(name=>[
 name,...patches.filter(p=>p.startsWith(name+'.'))
])
export const atlasFamilies=[...new Set([...previous,'5.6','5.12','5.24','5.42','5.66','5.96','5.132','5.258',current])]
export const familyVersion=name=>name.split('.').length===2?name+'.0':name
const known=new Set(atlasFamilies.map(familyVersion))
export function receiverRelease(version){
 if(typeof version!=='string')return null
 const release=version.replace(/-preview\.[1-9]\d*$/,'')
 if(!known.has(release))return null
 const [major,minor,patch]=release.split('.').map(Number)
 return {major,minor,patch}
}
