// Prompt: prompts/six-shaoyang.prompt.md

export const shaoyangStyle=`
.wmN8{grid-template-columns:repeat(8,minmax(0,1fr))}
.syMap{grid-template-columns:minmax(12em,1fr) 1.45fr;align-items:center}
.syMap h3,.syPassage h3{font:600 18px/1.6 var(--serif);color:var(--gold)}
.syMarks{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}
.syTable1 .syMarks{grid-template-columns:repeat(5,minmax(0,1fr))}
.syTable1,.syTable2{grid-template-columns:minmax(11em,1fr) 2fr}
.syMark{display:grid;gap:4px;padding:10px 2px 6px;text-align:center;font-size:15px;border:1px solid #335a56;border-radius:12px;color:#bcdbcf}
.syMark.sySelected,.syPassage.sySelected{color:var(--gold);background:#19413e;border-color:#7fc4af}
.syDots{display:flex;justify-content:center;gap:5px;color:#a6d7c6}
.sySelected .syDots,#syCounted,#sySense{color:var(--gold)}
.syDots i{width:11px;height:11px;background:currentColor;border-radius:50%}
.sySite h3{display:flex;gap:16px;align-items:center;color:var(--sea);font-size:16px;line-height:1.4}
#syPart,.syFigure h3{color:var(--gold);font:600 30px/1.25 var(--serif)}
.syAspects,.syBoards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.syAspects,.syCell,.syGroup{border-top:1px solid #3b5b59;padding-top:9px}
.syAspects>div+div{border-left:1px solid #3b5b59;padding-left:16px}
.syAspects small{margin-right:16px}
.syAspects p{margin-top:3px;font-size:15px}
.syGroups,.syAnalogy{align-content:start;grid-template-rows:auto 1fr auto auto;align-items:center}
.syGroups{grid-template-rows:auto 1fr 1fr auto auto}
.syGroup{display:flex;gap:12px;align-items:center}
.syGroup>div{display:grid;gap:6px;margin-inline:auto;font-size:16px;word-spacing:min(3.5vw,16px)}
.syDotRow{display:flex;justify-content:space-between}
.syDotRow .syDots{width:1em}
.syDotRow i{flex:none}
.syGroup:has(#sySingles) .syDots+.syDots{width:2em}
.syGroups strong,.syAnalogy p,.syAnalogy>small{text-align:center}
.syAnalogy p{font-size:17px;color:var(--sea)}
.syFigure{display:grid;grid-template-columns:auto auto auto;align-items:center;justify-content:center;gap:2px 14px;margin:6px auto 0}
.syFigure svg{grid-row:1/3;width:94px;stroke:var(--gold);stroke-width:7}
.syFigure h3{grid-column:3;grid-row:1/3;font-size:24px}
.syFigure span{margin-left:4px}
.syAnalogy p.syAbsent,.syAbsent{font-size:15px;color:#afc7be}
.syPassage{grid-template-rows:auto 1fr auto}
.syPassage h3 small{margin-left:12px}
.syCell p{color:var(--light);margin-top:6px}
.syCell>b,.syCell>.syAbsent{display:block;margin-top:6px;font:600 21px/1.4 var(--serif)}
.syCell>.syAbsent{font:400 14px/2.1 sans-serif}
.syTheory>:last-child{flex:1;min-width:10em}
@media(max-width:760px){
 .wmN8{grid-template-columns:repeat(4,minmax(0,1fr))}
 .syMap{grid-template-columns:minmax(0,1fr)}
 .syMap>div:first-child{display:flex;align-items:center;gap:1px 8px;flex-wrap:wrap;justify-content:space-between}
}
@media(max-width:640px){
 .syBoards{grid-template-columns:minmax(0,1fr);gap:8px}
 .syMarks{gap:4px}
 .syMark,.syAspects p{font-size:14px}
 .syTable1 .syMark{font-size:13px}
 .sySite h3{gap:10px;font-size:15px}
 .syAspects>div+div{padding-left:8px}
 .syAspects small{margin-right:9px}
 .syAspects{grid-template-columns:auto auto;gap:6px}
 #syPart{font-size:24px}
 .syPassage{display:block}
 .syCell{padding-top:6px;margin-top:6px}
 .syCell:last-child{display:flex;align-items:center;gap:10px}
 .syCell:last-child .wmBar{display:contents}
 .syCell:last-child button{margin-left:auto;order:1}
 .syCell:last-child>:last-child{margin:0}
}
`
