// Compare one pair at a time. The order of each group is a question for
// the learner, independent of the order of the teaching records.
const routes=[
 ['从饮食说起',[[1,'受纳'],[2,'传下'],[3,'向脾'],[4,'向大肠']]],
 ['谁在配合',[[6,'脾与肺'],[14,'肾与脾'],[10,'肝与三焦'],[11,'布散']]],
 ['升降与分路',[[12,'降至肾'],[13,'回到肺'],[9,'接三焦'],[15,'接膀胱']]],
 ['比较去向',[[5,'大便'],[16,'尿'],[7,'汗'],[8,'呼气']]]
]
export function waterDrawing(focus,edge){
 const line=typeof edge==='object'&&edge?edge:null
 const ribbon=line?`<svg viewBox="0 0 320 72" role="img" aria-label="${line.from}，${line.verb}，${line.to}">
  <rect width="320" height="72" rx="12" fill="#102d32"/>
  <g text-anchor="middle" font-size="16" fill="#abf1df">
   <text x="49" y="42">${line.from}</text><text x="269" y="42">${line.to}</text>
   <text x="160" y="30" fill="#fed19b" font-size="14">${line.verb}</text>
  </g><path d="M93 43H227l-9 -6m9 6l-9 6" stroke="#fed19b" stroke-width="2" fill="none"/>
 </svg>`:''
 return ribbon+routes.map(([name,pairs])=>`<div class="waterChoices" role="group" aria-label="${name}">
  <small>${name}</small>${pairs.map(([id,label])=>`<button type="button" data-water="${id}" aria-pressed="${id===focus}">${label}</button>`).join('')}
 </div>`).join('')
}
