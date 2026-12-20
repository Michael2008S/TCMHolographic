// No production articles or names in the successful signing fixture.
import {blankRecord,sha256} from '../tools/edition-approval.mjs'
import {prepareEdition} from '../tools/edition-release.mjs'
export async function exampleEdition(){
 const rows=['one','two','excluded'].map((id,i)=>({
   key:'card/'+id,area:'card',name:'虚构篇目 '+id,description:i?'另一篇示例 '+id:'异体字 <img id=bad> & “样例” </script><script>throw 1</script>',
   details:[],roles:['medical'],sources:[{url:'https://example.org/'+id,locator:'例示 '+id}],
   refs:[],contentReady:true,ready:false,uses:['private-reference-do-not-copy']
 }))
 const report={rows,digest:sha256('fiction')}
 const prepared=await prepareEdition(report,['card/one','card/two'],'example')
 const record=blankRecord(prepared.plan)
 for(const s of record.subjects)for(const v of Object.values(s.decisions)){
   Object.assign(v,{decision:'approved',reviewer:'test-operator-do-not-copy',reference:'test-ref-do-not-copy',date:'2020-01-01'})
 }
 const raw=JSON.stringify(record)
 const registry={format:'guanluo-edition-register',version:1,approved:[{edition:record.edition,recordHash:sha256(raw)}]}
 return {prepared,raw,registry}
}
