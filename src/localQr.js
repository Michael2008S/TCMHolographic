import qrcode from 'qrcode-generator'

// Integer-sized modules and the four-module border keep exports decodable.
// The only input is a URL serialized as ASCII by URL, plus our scene token.
export function drawQr(canvas,url,limit=512){
 if(typeof url!=='string'||!/^[!-~]{1,780}$/.test(url))throw Error('二维码地址无效')
 const matrix=qrcode(0,'M')
 matrix.addData(url,'Byte')
 matrix.make()
 const n=matrix.getModuleCount(),step=Math.max(1,Math.floor(limit/(n+8)))
 canvas.width=canvas.height=(n+8)*step
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='#fff'
 ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.fillStyle='#081b23'
 for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(matrix.isDark(r,c))ctx.fillRect((c+4)*step,(r+4)*step,step,step)
 return canvas
}

// Both variants encode the same validated public record. A specialised
// orientation has only one compatible receiver, so it never gets a switch.
export function receiverChoice(host,options,lang,onChange){
 if(!options||options.length<2)return
 const select=document.createElement('select')
 select.className='guideReceiverChoice'
 const en=lang==='en',tw=lang==='zh-Hant'
 select.setAttribute('aria-label',en?'Receiver':tw?'接收頁':'接收页')
 for(const {receiver} of options){
   const label=receiver==='popup'
     ?'V2 Plus · '+(en?'Popup':tw?'彈窗版':'弹窗版')
     :'V3 · '+(en?'Quick view':'快速版')
   select.add(new Option(label,receiver))
 }
 select.onchange=()=>{
   const selected=options.find(o=>o.receiver===select.value)
   if(selected)onChange(selected)
 }
 host.prepend(select)
}
