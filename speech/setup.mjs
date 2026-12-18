import {folder,install,verify,available} from './assets.mjs'
if(!available)throw Error('请先执行 npm ci --prefix speech --ignore-scripts')
if(process.argv[2]||!await verify().then(()=>true,()=>false)){
 console.log('准备 Kokoro 中文音色，约 147 MB。')
 let step=0
 await install({archive:process.argv[2],progress:n=>{if(n>=step+10000000){step=n;console.log(Math.round(n/1e6)+' MB')}}})
}
console.log('语音模型就绪',folder)
