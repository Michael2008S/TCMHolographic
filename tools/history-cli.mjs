import {history} from './model-history.mjs'
import {readFileSync} from 'node:fs'

const store=history()
const [action,id,arg]=process.argv.slice(2)
const read=path=>JSON.parse(readFileSync(path,'utf8'))
switch(action){
 case 'original':console.log(store.original());break
 case 'candidate':console.log(store.candidate(read(id)));break
 case 'review':console.log(store.review(id,read(arg)));break
 case 'activate':console.log(store.activate(id));break
 case 'rollback':console.log(store.rollback());break
 case 'verify':console.log(store.verify(id));break
 case 'render':process.stdout.write(store.render(id));break
 case 'restore':console.log(store.materialize(id));break
 case 'list':console.log(JSON.stringify(store.list(),null,2));break
 default:throw Error('使用 original / candidate / review / activate / rollback / verify / render / restore / list')
}
