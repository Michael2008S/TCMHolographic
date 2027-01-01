// Prompt: prompts/six-taiyang.prompt.md

export const taiyangStyle=`
.hsOrgans button{display:flex;align-items:center;justify-content:center;gap:10px}
.hsOrgans svg{width:52px;height:52px}
.hsTopic strong{font:600 20px var(--serif);color:var(--gold);margin-right:14px}
.hsBoards section{align-content:space-between;line-height:1.65}
.hsFigure,.hsSources,.hsSources b{display:flex;align-items:center;gap:12px}
.hsFigure{justify-content:space-evenly;line-height:1.9}
.hsFigure span,#hsStacked,#hsWhole{color:var(--gold)}
.hsFigure svg{width:min(48%,120px);stroke:var(--sea);stroke-width:9;fill:none}
.hsCenter{stroke:var(--gold)}
.hsCycle svg{fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.hsSources b{gap:4px}
.hsSources b:has(#hsSource1){color:#ffd088}
.hsSources b:has(#hsSource2){color:#a7dbff}
.hsSources svg{width:22px;height:22px;stroke-width:1.6}
.hsSide{display:grid;justify-items:center;align-content:center;gap:6px;padding:10px;border-radius:8px;background:#0b2527;min-height:68px;text-align:center}
.hsSide svg{color:#8bd6ca;width:min(100%,158px);stroke-width:2.6}
#hsWhole{text-align:center}
@media(max-width:700px){
 .hsOrgans button{gap:4px}
 .hsOrgans svg{width:36px;height:36px}
 .hsBoards{grid-template-columns:minmax(0,1fr)}
 .hsBoards .wmBar button,.hsCycle .wmBar button{padding-inline:8px}
 .hsSources{gap:8px}
 .hsSide{padding:8px 5px;font-size:14px}
 .hsSide svg{width:min(100%,126px)}
}
@media(max-width:405px){
 .hsOrgans svg{width:28px;height:28px}
 .hsSources{gap:6px}
 .hsSources b{gap:1px;font-size:14px}
 .hsSources svg{width:17px;height:17px}
 .hsTopic strong{margin-right:8px;font-size:17px}
 .hsTopic{font-size:14px}
}
`
