export function seasonPlace(season,section,at,step=0,term=null,via,peer){
 if(!Number.isInteger(season)||season<0||season>3||!['shape','opening'].includes(section)||
    ![0,1].includes(at)||![0,1,2].includes(step)||
    term!==null&&(!Number.isInteger(term)||term<0||term>23||Math.floor(term/6)!==season))throw Error('未知篇章位置')
 if(via!==undefined&&(term!==null||!Number.isInteger(via)||via<0||via>23||Math.floor(via/6)!==season))throw Error('节气入口已失效')
 if(peer!==undefined&&(section!=='opening'||!Number.isInteger(peer)||peer<0||peer>3||peer===season))throw Error('未知对照季')
 const anchor=section==='shape'?['suwen-1-ju','suwen-2-huan'][at]:'opening-'+(at?(peer??3-season):season)
 return {season,section,at,step,term,anchor,...(via===undefined?{}:{via}),...(peer===undefined||peer===3-season?{}:{peer})}
}
export function checkedSeason(p){
 const row=seasonPlace(p.season,p.section,p.at,p.step,p.term,p.via,p.peer)
 if(Object.keys(p).length!==Object.keys(row).length||Object.keys(row).some(k=>p[k]!==row[k]))throw Error('篇章书签已失效')
 return row
}
// Topic steps refer to model views. A term has one view but its reading
// may retain any of the three stops on the originating seasonal tour.
export function topicPassage(topic){
 if(topic?.passage===undefined)return
 const p=checkedSeason(topic.passage)
 if(topic.kind==='term'&&topic.index===p.term||
    topic.kind==='season'&&p.term===null&&topic.index===p.season&&topic.step===p.step)return p
 throw Error('原文与当前专题不符')
}

export const passagePrefix='#scene/1/passage/1/'
export function seasonCode(item){
 const p=checkedSeason(item)
 return passagePrefix+['s',p.season,p.section,p.at,p.step,p.via===undefined?p.term??'-':'t'+p.via,p.anchor,...(p.peer===undefined?[]:['p'+p.peer])].join('/')
}
