export function bodyAlias(raw,search=false){
 if(typeof raw!=='string')return raw
 const text=raw.trim()
 if(/^(?:用(?:一分钟|\d{2,3}秒)讲解|讲解)?二尖瓣的?开合$/.test(text))
   return search?'二尖瓣':text.includes('讲解')?text:'讲解二尖瓣的开合'
 return text.replace(/^([左右]?)(?:脚脚踝|足踝关节|踝关节)$/,'$1脚踝')
}
