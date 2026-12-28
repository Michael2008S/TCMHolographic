// 原图按功能关系重绘。几何位置为阅读排版，编号与“图50原线”中的关系一致。
export function waterDrawing(focus,context='study'){
 const nodes=[
  [55,40,'水谷'],[55,131,'胃'],[55,224,'小肠'],[55,316,'大肠'],[55,404,'大便'],
  [189,164,'脾'],[322,48,'肺'],[322,319,'肾'],[506,152,'三焦'],[493,249,'肝'],
  [613,152,'全身'],[515,47,'汗、呼气'],[502,319,'膀胱'],[502,404,'尿']]
 const lineSet=[
  [1,0,1,'M55 64V104'],[2,1,2,'M55 154V198'],[3,2,5,'M96 208L151 181','分清',138,216],
  [4,2,3,'M55 248V290','别浊',86,275],[5,3,4,'M55 341V378'],[6,5,6,'M213 141L294 74','升',235,96],
  [7,6,11,'M362 47H452','宣',405,35],[9,6,8,'M357 65L472 133'],
  [10,9,8,'M493 225L504 179','疏',470,206],[11,8,10,'M546 152H570','通道',557,136],
  [12,6,7,'M309 76V287','降',287,133],[13,7,6,'M336 290V78','升',359,246],
  [14,7,5,'M296 298L211 191'],[15,7,12,'M364 319H460','浊中之浊',412,305],[16,12,13,'M502 343V379']]
 const sel=focus===8?7:focus
 const active=lineSet.find(a=>a[0]===sel)
 const mark=on=>context+(on?'Focus':'Base')
 const marker=(on,c)=>`<marker id="${mark(on)}" viewBox="0 0 10 10" markerWidth="6" markerHeight="6" refX="8" refY="5" orient="auto"><path d="M0 0L10 5L0 10Z" fill="${c}"/></marker>`
 const paths=lineSet.map(([num,, ,d,label,x,y])=>{
  const on=sel===num
  return `<g data-water="${num}" style="cursor:pointer"><path d="${d}" fill="none" stroke="transparent" stroke-width="24"/><path d="${d}" stroke="${on?'#b5531c':'#507b76'}" stroke-width="${on?4:2}" fill="none" marker-end="url(#${mark(on)})"/>${label?`<text x="${x}" y="${y}" fill="${on?'#a34312':'#335c51'}">${label}</text>`:''}</g>`
 }).join('')
 const chips=nodes.map(([x,y,name],i)=>{
  const on=active&&(active[1]===i||active[2]===i)
  const w=name.length>3?112:74
  return `<g transform="translate(${x} ${y})"><rect x="${-w/2}" y="-21" width="${w}" height="42" rx="${[1,2,3,5,6,7,8,9,12].includes(i)?21:5}" fill="${on?'#155d51':'#fffefb'}" stroke="${on?'#155d51':'#8ba69d'}"/><text fill="${on?'white':'#18473d'}" y="7" font-weight="600" font-size="20">${name}</text></g>`
 }).join('')
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 666 448" width="100%" text-anchor="middle" font-size="17" font-family="system-ui, sans-serif" role="img" aria-label="图50关系重绘。左右分支与水液出口，中央肺降肾升。下方另有逐线文字。"><rect width="666" height="448" fill="#f2f6f1" rx="16"/><defs>${marker(false,'#507b76')}${marker(true,'#b5531c')}</defs>${paths}<g fill="#335c51"><text x="282" y="160" style="writing-mode:vertical-rl" text-anchor="start">清中之浊</text><text x="362" y="130" style="writing-mode:vertical-rl" text-anchor="start">浊中之清</text><text x="322" y="363">气化</text></g>${chips}</svg>`
}
