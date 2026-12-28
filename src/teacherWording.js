// The public catalogue is independent of the local bibliography. Scrub
// pasted legacy queries before echo, speech, or use as a suggestion.
const legacy={
 "2920764870": "作者",
 "2022035862": "作者",
 "1478148785": "出版方",
 "3167132693": "出版方",
 "1979224236": "出版方",
 "951922970": "出版方",
 "2738107911": "两册研读",
 "3636285287": "两册研读",
 "4229923508": "两册研读",
 "4095081414": "第二册专题",
 "4236567844": "第一册上篇",
 "1050796388": "第一册下篇",
 "824234872": "两册研读",
 "1858529943": "两册研读",
 "3220506920": "两册研读",
 "4070865847": "两册研读",
 "461141128": "两册研读",
 "2333425368": "两册研读",
 "2402792709": "出版方",
 "3671824185": "出版方",
 "1566191472": "出版方",
 "2457076206": "出版方",
 "3724333347": "按脏与五行辨药",
 "4176081370": "从一株草木看部位",
 "3032444102": "从观察到解释"
}
const lengths=new Set([2, 3, 4, 5, 6, 7, 8, 9])
function scrub(run){
 let out=''
 for(let i=0;i<run.length;){
   if(run.charCodeAt(i)<0x3400){out+=run[i++];continue}
   let hash=2166136261,n=1,label='',size=0
   for(let j=i;j<run.length&&size<9;j++){
     if(run.charCodeAt(j)<0x3400)continue
     hash=Math.imul(hash^run.charCodeAt(j),16777619)>>>0
     if(lengths.has(++size)&&legacy[hash]){label=legacy[hash];n=j-i+1}
   }
   out+=label||run[i]
   i+=n
 }
 return out
}
// Only replace matched spans, keeping spaces in surrounding prose and
// preserving shared lesson links and commands in the general input.
export function promptWording(text){
 if(typeof text!=='string')return text
 return text.replace(/[\u200b-\u200d\ufeff]/g,'')
   .replace(/[０-９Ａ-Ｚａ-ｚ]/g,c=>c.normalize('NFKC'))
   .replace(/(?:file:(?:\/\/|%2f%2f)|(?<![a-z0-9_.-])(?:\/(?:Users|home)\/|[a-z]:[\\/]))[^\n。！？]*/gi,'本机资料')
   .replace(/(^|[\s，。！？《》])[^\s，。！？《》]+(?:\.|%2e)(?:pdf|epub|mobi|azw3)\b(?:[?#][^\s，。！？]*)?/gi,'$1本机资料')
   .replace(/ISBN(?:-1[03])?\s*[:：]?\s*(?:[\dX][\s‐‑–—-]*){9,12}[\dX]|97[89](?:[\s‐‑–—-]*\d){10}/gi,'资料编号')
   .replace(/[\u3400-\u9fff][\u3400-\u9fff\s·•_.—–-]+/g,scrub)
   .replace(/《?(两册研读|第一册[上下]篇|第二册专题)》?/g,'$1')
   .replace(/两册研读(?:[ⅠⅡ一二12]\b|\s*[12]册)?\s*[.·-]?\s*([第][一二]册)/g,'$1')
   .replace(/[12]\d{3}\s*年(?:第\s*\d+\s*)?版/g,'所据版本')
}
export function studyWording(text){
 if(typeof text!=='string')return text
 return promptWording(text)
   .replace(/https?:\/\/[^\n。！？]+/gi,'本机资料')
   .replace(/书名里的元神/g,'引言中的元神')
}
