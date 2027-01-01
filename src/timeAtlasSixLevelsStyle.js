// Prompt: prompts/six-levels.prompt.md

export const levelsStyle=`
.wmN6:has(#lvName0){grid-template-columns:repeat(6,minmax(0,1fr))}
.lvSheet{gap:16px;padding-block:15px}
.lvSheet b{display:flex;gap:9px;align-items:center}
.lvSheet svg{width:24px;fill:none;stroke:currentColor;stroke-width:1.5}
.lvSheet p{line-height:1.6;font-size:15px}
.lvWords{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5%;text-align:center}
.lvWords button{font-size:17px;min-height:60px;padding-inline:2px}
.lvWords [aria-pressed=true]{box-shadow:inset 0 -3px var(--sea)}
#lvGap{place-self:center;color:#afccc4;font-size:14px}
.lvJoined{background:radial-gradient(circle at 32.5% 50%,var(--sea) 2px,transparent 3px),radial-gradient(circle at 67.5% 50%,var(--sea) 2px,transparent 3px),linear-gradient(var(--sea),var(--sea)) center/76% 1px no-repeat}
.lvPair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:10px;text-align:center}
#lvBefore,.lvPair svg{grid-column:1/-1;justify-self:center}
#lvBefore,.lvPair div,.lvPages p{background:#092426;padding:10px;border-radius:8px;line-height:1.6}
#lvBefore{color:var(--gold);padding-inline:20px}
.lvPair svg{width:100%;height:31px;stroke:var(--sea);fill:none;stroke-width:.65}
.lvPair div{display:grid;align-content:center}
#lvRewrite,#lvExtent{display:block;color:var(--sea);font-size:14px}
.lvPages section{grid-template-rows:auto 1fr auto}
.lvPages .wmRow{align-self:start}
.lvPages .wmN5{grid-template-columns:repeat(5,minmax(0,1fr))}
.lvPages .wmRow button{padding-inline:0}
.lvPages p{min-height:69px;border-left:3px solid var(--sea)}
.lvPages section+section p{border-color:var(--gold)}
@media(max-width:700px){
 .wmN6:has(#lvName0){grid-template-columns:repeat(3,minmax(0,1fr))}
 .lvPages{grid-template-columns:minmax(0,1fr)}
 .lvPages p{min-height:0}
 .lvSheet>.wmBar small{order:1;width:100%;text-align:center}
 .lvWords{gap:4%}
 .lvWords button{font-size:15px}
 .lvPair div,#lvBefore{font-size:15px;padding-inline:5px}
}
@media(max-width:405px){
 .lvWords button,#lvGap,.lvSheet p{font-size:14px}
}
@media(max-width:365px){
 #lvGap{max-width:4em}
}
`
