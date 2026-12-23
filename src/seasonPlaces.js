import {shapeReading,seasonReading,termWords} from './seasonCulture.js'
import {word,timeLang} from './timeWords.js'

export function seasonPlace(season,section,at,step=0,term=null,via,peer){
 if(!Number.isInteger(season)||season<0||season>3||!['shape','opening'].includes(section)||
    ![0,1].includes(at)||![0,1,2].includes(step)||
    term!==null&&(!Number.isInteger(term)||term<0||term>23||termWords(term,'zh-CN').season!==season))throw Error('未知篇章位置')
 if(via!==undefined&&(term!==null||!Number.isInteger(via)||via<0||via>23||termWords(via,'zh-CN').season!==season))throw Error('节气入口已失效')
 if(peer!==undefined&&(section!=='opening'||!Number.isInteger(peer)||peer<0||peer>3||peer===season))throw Error('未知对照季')
 const anchor=section==='shape'?['suwen-1-ju','suwen-2-huan'][at]:'opening-'+(at?(peer??3-season):season)
 return {season,section,at,step,term,anchor,...(via===undefined?{}:{via}),...(peer===undefined||peer===3-season?{}:{peer})}
}
export function checkedSeason(p){
 const row=seasonPlace(p.season,p.section,p.at,p.step,p.term,p.via,p.peer)
 if(Object.keys(p).length!==Object.keys(row).length||Object.keys(row).some(k=>p[k]!==row[k]))throw Error('篇章书签已失效')
 return row
}
export function passageRows(p,lang=timeLang()){
 return p.section==='shape'?shapeReading(lang):seasonReading(p.season,lang,p.peer).entries
}
export function seasonLabel(p,lang=timeLang()){
 const row=passageRows(p,lang)[p.at]
 const origin=p.term!==null?termWords(p.term,lang).name:seasonReading(p.season,lang,p.peer).entries[0].line
 return [p.via===undefined?origin:termWords(p.via,lang).name+' → '+origin,...(p.peer===undefined?[]:[seasonReading(p.season,lang,p.peer).entries[1].line]),word('第 '+(p.step+1)+' 站','Stop '+(p.step+1),lang),row.ref,row.quote].join(' · ')
}
