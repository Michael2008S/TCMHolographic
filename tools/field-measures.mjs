// A numeric form aid, never a device identity, proof of a real test, or
// a source of checked boxes. Empty measurements replace stale numbers.
const keys=['ms','wristMs','readyMs','eco','smooth','high','ultra']
export function readingsFile(value,version,build){
 const reject=()=>{throw Error('请核对本机测量文件、版本及数值。')}
 if(!value||Array.isArray(value)||value.format!=='guanluo-draws/1'||
    Object.keys(value).length!==5||value.version!==version||value.build!==build||
    !Array.isArray(value.times)||value.times.length!==3||
    !Array.isArray(value.rates)||value.rates.length!==4)reject()
 const data=[...value.times,...value.rates]
 if(data.every(n=>n===null))reject()
 for(const [i,n] of data.entries()){
   if(n!==null&&(!Number.isInteger(n)||n<1||n>[600000,600000,600000,31,46,61,61][i]))reject()
 }
 if(data[0]&&data[1]&&data[1]<data[0])reject()
 return Object.fromEntries(keys.map((k,i)=>[k,data[i]]))
}
export function previewReadings(values,device){
 return (device==='ios'?'iPhone':'Android')+' · '+keys.map((key,i)=>
   ['首帧','腕后','离线','节能','流畅','高清','极致'][i]+' '+(values[key]===null?'未测':values[key]+(i<3?' ms':' 帧/秒'))).join('，')+
   '。确认后替换这台设备的 7 个数值，未测项会清空。保留手工任务，相关场景实机复查需要重新确认。'
}
