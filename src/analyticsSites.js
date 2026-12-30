export const primarySite='https://michael2008s.github.io/TCMHolographic/'
export const officialSites=[
 primarySite,
 'https://guanluo-340ytzin.edgeone.dev/',
 'https://guanluo.vercel.app/',
 'https://guanluo.dpdns.org/',
 'https://www.guanluo.dpdns.org/'
]

export function matchSite(location,bases=[primarySite]){
 for(const base of bases){
   const {origin,pathname:root,hostname}=new URL(base)
   if(location.origin!==origin)continue
   const p=location.pathname
   const page=p===root||p===root+'index.html'?'home':p===root+'atlas.html'?'atlas':null
   if(page)return {page,origin,root,hostname,base}
 }
}
