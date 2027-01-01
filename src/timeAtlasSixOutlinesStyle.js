// Prompt: prompts/six-outlines.prompt.md

// Only the reading pane needs these rules. Leave loading and grid controls in the shell.
export const readingStyle=`
#olTitle span[aria-hidden]{color:#708880;font-weight:400}
.olWhen{color:var(--sea)}
.olRow{display:grid;gap:7px;margin-top:10px}
.ol6{grid-template-columns:repeat(6,minmax(0,1fr))}
.ol3{grid-template-columns:repeat(3,minmax(0,1fr))}
.olRow button{background:#133637;min-width:0;min-height:40px;line-height:1.35;white-space:normal;padding:7px 4px;border:1px solid transparent;scroll-margin-top:84px}
.olRow button:hover{background:#214946}
.olRow button[aria-pressed=true]{background:#214b44;color:var(--sea);border-color:#60af9f}
.olHead+.ol6 button{font:600 18px/1.4 var(--serif)}
.olHead+.ol6 button[aria-pressed=true]{background:var(--sea);color:var(--base)}
.olHead+.ol6+.olRow button{background:none;color:var(--soft);border-bottom:2px solid var(--line);border-radius:0}
.olHead+.ol6+.olRow button[aria-pressed=true]{color:var(--gold);border-bottom-color:var(--gold)}
.olBody{padding:18px 0 16px}
.olBody h3{font:600 19px/1.55 var(--serif);margin-bottom:6px}
.olBody h3 small{color:var(--sea);font:500 14px/1.5 sans-serif;margin-right:6px}
.olNote,.olLayers{background:#102f30;padding:13px 16px;border-radius:9px}
.olNote{margin-top:12px;border-left:3px solid var(--sea)}
.olNote b,.olLayers b,#olMark,.olPath{color:var(--gold);font-weight:500}
.olNote p{margin-top:4px}
.olPath{display:flex;align-items:baseline;gap:12px}
#olValue{font:600 19px/1.5 var(--serif);color:var(--light)}
#olFamily{margin-top:13px}
#olFamily small{margin-left:9px}
.olLayers{margin-bottom:14px}
.olLayers p{display:grid;grid-template-columns:4.5em 1fr;gap:12px}
.olLayers p+p,#olExtra,#olAdded{margin-top:8px}
#olExtra{font-size:14px;padding:5px 10px;min-height:36px}
#olAdded{padding-top:9px;border-top:1px dashed #54726a}
#olAdded b{color:var(--sea)}
.olFeedback{display:flex;gap:12px;font-size:14px;margin-top:10px;align-items:baseline}
#olMark{white-space:nowrap}
#olReason,#olTogether{color:var(--soft)}
.olPreview{border-top:1px solid #375453;padding-top:10px}
.cxEntry{display:block;width:100%;margin:7px 0;scroll-margin-top:94px}
#olTogether{font-size:14px}
#olTogether b{font-weight:500;color:var(--sea);margin-right:5px}
.olActions button{border-color:#41635f;background:transparent}
#olTime{background:#1d4946}
#olYi{background:var(--sea);color:var(--base)}
#olTime:hover{background:#285b56}
#olYi:hover{background:#aaf1dd}
.olMore{display:grid;grid-template-columns:1.7fr 1fr;gap:7px;margin-bottom:14px}
.olMore #olEvidence{grid-column:auto;margin:0}
.olPhaseEntry{display:grid;grid-template-columns:1.6fr 1fr 1fr;align-items:center;gap:6px}
.olPhaseEntry+.evLinks{margin-top:7px}
#sixPanel .evLinks{grid-template-columns:repeat(3,auto);gap:6px}
#sixPanel .evLinks button{padding-inline:6px;white-space:normal}
@media(max-width:620px){
 .olFeedback{gap:7px}
 .olMore{grid-template-columns:1fr}
 .olPhaseEntry{grid-template-columns:1fr 1fr}
 #olTogether{grid-column:1/-1}
 #sixPanel .evLinks{grid-template-columns:1fr 1.15fr 1fr}
 #sixPanel .evLinks button,#sixPanel .olPhaseEntry button{font-size:13px;padding-inline:2px}
 #olEvidence{padding-inline:3px;font-size:14px}
 .olHead+.ol6 button{font-size:16px}
 .olRow{gap:5px;margin-top:8px}
 .olRow button{min-height:39px;font-size:14px;padding:6px 2px}
 .ol6 button{padding-inline:0}
 .olBody{padding:13px 0}
 .olBody h3{font-size:17px}
 .olLayers,.olNote{padding:10px}
 .olLayers p{gap:6px;grid-template-columns:4.2em 1fr}
 .olPath{flex-wrap:wrap;gap:4px}
 #olValue{font-size:16px}
 .olActions button{font-size:13px}
}
@media(max-width:365px){
 .ol6{grid-template-columns:repeat(3,minmax(0,1fr))}
 .olActions{grid-template-columns:1fr 1fr}
 #olGrid{grid-column:1/-1}
}
`
