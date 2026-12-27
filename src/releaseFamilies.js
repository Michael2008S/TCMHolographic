import pkg from '../package.json' with {type:'json'}

// Freeze the verified 4.x line. The 5.0–5.5 milestones are not standalone
// receivers. Only expose the local application in addition to actual releases.
const current=pkg.version.split('-')[0].replace(/\.0$/,'')
const patches=['4.0.1','4.2.1','4.4.1','4.6.1','4.8.1','4.10.1','4.12.1','4.14.1','4.16.1','4.18.1','4.20.1','4.22.1','4.24.1','4.26.1','4.28.1','4.30.1','4.32.1','4.34.1']
const previous=Array.from({length:38},(_,i)=>'4.'+i).flatMap(name=>[
 name,...patches.filter(p=>p.startsWith(name+'.'))
])
export const atlasFamilies=[...new Set([...previous,current])]
export const familyVersion=name=>name.split('.').length===2?name+'.0':name
const known=new Set(atlasFamilies.map(familyVersion))
export function receiverRelease(version){
 if(typeof version!=='string')return null
 const release=version.replace(/-preview\.[1-9]\d*$/,'')
 if(!known.has(release))return null
 const [major,minor,patch]=release.split('.').map(Number)
 return {major,minor,patch}
}
