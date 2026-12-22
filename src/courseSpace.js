import {word} from './timeWords.js'

// Public identifiers only. Tests compare these groups with the mesh audit,
// keeping the large face tables out of the classroom bundle.
export function courseSpace(lesson,step){
 const w=(cn,en)=>word(cn,en,lesson.lang)
 if(lesson.id==='pulmonary')return {
   title:w('左肺上叶 · 9 段待核','Left upper lobe · 9 segments pending review'),
   intro:w('可看分支走向。叶壳有开放边缘，以下分支只与外形并列看，不能据此判断是否在叶内。','Follow the branches. The lobe shell has open edges. Compare these branches alongside it without inferring containment.'),
   groups:[
     [w('三轴范围超出，待核静脉归属与叶界','Outside axial bounds. Check vein assignment and lobe boundaries.'),['FJ2943','FJ2942','FJ2941','FJ2939']],
     [w('仅斜向投影超出，待核静脉分段','Oblique projection only. Check vein segments.'),['FJ2940','FJ2934','FJ2935']],
     [w('仅斜向投影超出，待核动脉起点和气道归属','Oblique projection only. Check artery origin and airway assignment.'),['FJ2897','FJ2475']]
   ]}
 if(lesson.id!=='wrist-bridge'||!step?.quote||!['L','R'].includes(lesson.side))return
 const prefix='wrist-'+lesson.side+'-'
 return {
   title:lesson.side==='L'?w('左腕 · 视角待核','Left wrist · Views pending review'):w('右腕 · 视角待核','Right wrist · Views pending review'),
   intro:w('另查正中神经与月骨的固定视线。它们不能证明古文里的路线，也不能从投影判断接触。','Separate fixed views of the median nerve and lunate. Projections establish neither the route in the text nor tissue contact.'),
   groups:[
     [w('正面、背面各有共同命中点，仅该视线可比较前后','Front and back each have a shared hit. Compare depth only along that ray.'),[prefix+0,prefix+1]],
     [w('同侧外方、后上斜位没有共同命中点，只能并列看，前后待核','Lateral and upper rear oblique views lack a shared hit. Compare side by side. Depth remains unresolved.'),[prefix+2,prefix+3]]
   ]}
}
