// Topological order is shared by the formal digest builder and the
// offline change preview. No cryptographic or signing code runs in the form.
export const dependsOn={quote:[],source:['quote'],model:[],script:['source','model'],
 'zh-Hant':['script'],en:['script'],rights:['source','script','zh-Hant','en','model']}
export function facetValues(group,compute){
 const values={}
 for(const [key,deps] of Object.entries(dependsOn)){
   const {rows,files=[]}=group.facets.find(f=>f.key===key)
   values[key]=compute(['group/1',group.id,group.kind,key,rows,files,deps.map(k=>values[k])])
 }
 return values
}
