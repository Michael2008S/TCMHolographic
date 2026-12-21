// Formatted catalogue sources in legacy v1 packs are carried in source.
export const trialLabel=/^(?:本[机機]試[讀读]|本机试读|Local trial) · /
export const generated=s=>trialLabel.test(s)||/^(对读顺序|對讀順序|Reading order) · /.test(s)
export const orderOf=pack=>pack.data.scenes.map(s=>s.key).join('|')
export function alignOrigin(pack,fallback,replaced=false,previous){
 const {source,data}=pack
 if(!generated(source))return
 const keys=data.scenes.map(s=>s.key.split(':')[1])
 const ids=source.match(/\bG\d+\b/g)||[]
 if(replaced){pack.source=fallback;return}
 if(previous&&previous!==orderOf(pack)||ids.some(id=>!keys.includes(id))||ids.length>1&&keys.filter(k=>ids.includes(k)).join()!==ids.join()){
   const label=trialLabel.test(source)?source.split(' · ').slice(0,2).join(' · ')+' · ':''
   pack.source=label+fallback
 }
}
