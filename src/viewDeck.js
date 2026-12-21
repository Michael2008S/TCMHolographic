import {studyChoices} from './studyViews.js'

const format='guanluo-views/1'
export const viewDeckKey='guanluo.creator.views.v1'
export const viewDeckLimit=24
function check(ok){
 if(!ok)throw Error('请检查原画面对照文件、部件和阶段。')
}
// Only successful canonical lookups are memoized, bounded by the catalogue.
// The cache contains no received strings other than public, re-encoded IDs.
const groups=new Map()
export function deckChoices(origin){
 if(groups.has(origin))return groups.get(origin)
 const main=studyChoices(origin)
 if(!main?.comparisons.length)return
 const choices=Object.freeze([origin,...main.comparisons.map(c=>c.hash)])
 groups.set(origin,choices)
 return choices
}
// Only original catalogue tokens cross the boundary. The order is editable,
// but an unrelated anatomical view can never be attached to the original.
export function checkedDeck(value){
 const {origin,views}=value||{}
 check(value?.format===format&&Object.keys(value).length===3&&['origin','views','format'].every(k=>Object.hasOwn(value,k)))
 const choices=deckChoices(origin)
 check(choices&&Array.isArray(views)&&views.length>=2&&views.length<=choices.length)
 const allowed=new Set(choices)
 check(views.includes(origin)&&Array.from(views).every(v=>allowed.delete(v)))
 return {format,origin,views:[...views]}
}
export function deckFile(deck){
 return JSON.stringify(checkedDeck(deck),null,2)
}
export function newDeck(origin,second){
 const choices=deckChoices(origin)
 check(choices)
 return checkedDeck({format,origin,views:[origin,second??choices[1]]})
}
export function readDecks(storage){
 const saved=storage.getItem(viewDeckKey)
 if(!saved)return []
 check(saved.length<=65536)
 const list=JSON.parse(saved)
 check(Array.isArray(list)&&list.length<=viewDeckLimit)
 return list.map(checkedDeck)
}
export function saveDeck(storage,deck){
 const valid=checkedDeck(deck)
 const list=readDecks(storage)
 if(list.some(d=>JSON.stringify(d)===JSON.stringify(valid)))return false
 if(list.length>=viewDeckLimit)throw Error('本机已存满 24 份对照作品，请先导出再移除不用的作品。')
 storage.setItem(viewDeckKey,JSON.stringify([valid,...list]))
 return true
}
export function removeDeck(storage,deck){
 const valid=JSON.stringify(checkedDeck(deck))
 const list=readDecks(storage)
 storage.setItem(viewDeckKey,JSON.stringify(list.filter(d=>JSON.stringify(d)!==valid)))
}
