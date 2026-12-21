// Only a complete duration is converted. Keep unrelated digits (point
// codes, stage numbers) in the subject passed to the catalogue.
const digits='零一二三四五六七八九'
function value(text){
 if(/^\d{1,3}$/.test(text))return Number(text)
 if(text==='两')return 2
 if(text==='〇')return 0
 if(text?.length===1&&digits.includes(text))return digits.indexOf(text)
 const hundred=/^一百(?:零([一二三四五六七八九])|([一二三四五六七八])十([一二三四五六七八九])?)?$/.exec(text)
 if(hundred)return 100+10*digits.indexOf(hundred[2]||'零')+digits.indexOf(hundred[1]||hundred[3]||'零')
 const tens=/^([二三四五六七八九]?)十([一二三四五六七八九]?)$/.exec(text)
 if(tens)return (tens[1]?digits.indexOf(tens[1]):1)*10+digits.indexOf(tens[2]||'零')
}

// For a mixed duration the seconds part is bounded independently.
export function lessonSeconds(words){
 if(typeof words!=='string'||words.length>40)return
 const text=words.normalize('NFKC').replaceAll('鐘','钟').replaceAll('兩','两').replace(/\s+/g,'')
 if(text==='半分钟')return 30
 const m=/^([123一二两三])分(?:钟)?(?:(半)钟?|([零〇一二两三四五六七八九十\d]{1,3})秒钟?)$/.exec(text)
 let n
 if(m){
   const s=m[2]?30:value(m[3].replace(/^[零〇](?=[一二三四五六七八九]$)/,''))
   if(!Number.isInteger(s)||s>=60||/^\d{3}$/.test(m[3]))return
   n=value(m[1])*60+s
 }else if(/^[123一二两三]分钟$/.test(text))n=value(text[0])*60
 else if(/秒钟?$/.test(text))n=value(text.replace(/秒钟?$/,''))
 if(Number.isInteger(n)&&n>=20&&n<=180)return n
}

const span=/半\s*分钟|[零〇一二两三四五六七八九十百\d]+\s*(?:分钟?\s*(?:半钟?|[零〇一二两三四五六七八九十\d]+\s*秒钟?)|分钟|秒钟?)/g
export function lessonTiming(input){
 const spans=[...input.matchAll(span)]
 if(!spans.length)return {query:input,total:60,explicit:false}
 if(spans.length!==1)return
 const {index,0:duration}=spans[0]
 const total=lessonSeconds(duration)
 const prefix=input.slice(0,index)
 if(!total||/[.+\-−]\s*$/.test(prefix))return
 const query=prefix.replace(/(?:用|花上?|拿出)\s*$/,'')+input.slice(index+duration.length)
 return {query,total,explicit:true}
}
