import {lectures} from '../src/lectures.js'
import {edges,sources} from '../src/graph.js'
import {formulas,pathways} from '../src/study.js'
import {lessons} from '../src/cases.js'
import {references} from '../src/routes.js'
const lines=[]
const log=line=>lines.push(line)
const courses=Object.values(lectures)
log('# 观络 · 课堂讲稿复核清单\n')
log('共 '+courses.length+' 个专题，'+courses.flatMap(c=>c.slides).length+' 节。以下为离线讲稿，标注「可生成」的段落启用本机教师后措辞可能变化。请对照原文检查术语、讲解范围和画面。所有内容待审。\n')
log('复核人 __________　日期 __________　课程版本 __________\n')
for(const [n,c] of courses.entries()){
 log('## '+(n+1)+'　'+c.title+'\n')
 for(const [i,s] of c.slides.entries()){
   const refs=s.refs.map(k=>edges.find(e=>e.id===k).source)
   const keys=[...new Set([...refs,...(lessons[s.id]?.sources||[]),...(formulas[s.id]?.notes||[]),...(pathways[s.id]?.branches.map(b=>b.source)||[])])]
   const links=keys.map(k=>'['+sources[k].locator+']('+sources[k].url+')')
   if(s.route)links.push(...references.slice(1).map(([text,url])=>'['+text+']('+url+')'))
   log('- [ ] **'+(i+1)+'　'+s.title+'**　'+(s.question?'可生成':'固定讲稿')+'\n')
   log('  '+s.text+'\n')
   log('  '+s.refs.join('、')+'　'+links.join('　')+'\n')
 }
}
console.log(lines.join('\n').trimEnd())
