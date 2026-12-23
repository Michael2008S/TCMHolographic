import {shapeReading,seasonReading,termWords} from './seasonCulture.js'
import {word,timeLang} from './timeWords.js'

export {seasonPlace,checkedSeason,topicPassage} from './passageAnchor.js'
export function passageRows(p,lang=timeLang()){
 return p.section==='shape'?shapeReading(lang):seasonReading(p.season,lang,p.peer).entries
}
export function seasonLabel(p,lang=timeLang()){
 const row=passageRows(p,lang)[p.at]
 const origin=p.term!==null?termWords(p.term,lang).name:seasonReading(p.season,lang,p.peer).entries[0].line
 return [p.via===undefined?origin:termWords(p.via,lang).name+' → '+origin,...(p.peer===undefined?[]:[seasonReading(p.season,lang,p.peer).entries[1].line]),word('第 '+(p.step+1)+' 站','Stop '+(p.step+1),lang),row.ref,row.quote].join(' · ')
}
