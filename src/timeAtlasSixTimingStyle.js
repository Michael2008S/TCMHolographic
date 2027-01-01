// Prompt: prompts/six-timing.prompt.md

export const timingStyle=`
#sixPanel:has(.tfHead){width:min(804px,96vw)}
.tfHead #tfBack,.tfLesson button{color:var(--ink);background:#133637;border:1px solid #294a49;padding:7px 6px;font-size:14px;line-height:1.4;min-height:38px;min-width:0;white-space:normal;scroll-margin-top:92px}
.tfHead #tfBack{margin-left:auto;padding-inline:15px}
.tfHead #tfBack:hover,.tfLesson button:hover{background:#214c46}
.tfLesson button[aria-pressed=true]{background:#214f49;color:#adf5e1;border-color:#64b4a2;font-weight:600}
.tfLesson,.tfMaterials,.tfChoices,.tfTools,.tfBoard,.tfJump,.tfQuiz,.tfVerdict{display:grid;gap:6px}
.tfLesson{margin:11px 0;gap:10px}
.tfLesson .olRow{margin:0}
.tfN2{grid-template-columns:repeat(2,minmax(0,1fr))}
.tfN3{grid-template-columns:repeat(3,minmax(0,1fr))}
.tfN4{grid-template-columns:repeat(4,minmax(0,1fr))}
.tfN6{grid-template-columns:repeat(6,minmax(0,1fr))}
.tfBoard{grid-template-columns:36% minmax(0,1fr);gap:13px}
.tfDial,.tfQuiz,.tfTask,.tfVerdict{margin:0;padding:10px 13px;border-radius:11px;border:1px solid #33504b;background:#102f30}
.tfDial{display:flex;flex-direction:column;align-items:center;justify-content:center;padding:10px 2px;background:radial-gradient(ellipse at center,#193d3c,#102c2c)}
.tfDial svg{width:min(232px,100%);display:block;font:600 15px var(--serif)}
.tfOuter{stroke:var(--gold);fill:var(--gold)}
.tfInner{stroke:var(--sea);fill:#102f30;stroke-width:1.8}
.tfOuter path{stroke-width:2.6}
.tfInner path{stroke-dasharray:4 4}
.tfCenter{font-size:24px;fill:var(--gold)}
.tfTrial{font:13px sans-serif;fill:var(--sea)}
.tfDial figcaption{display:flex;justify-content:space-evenly;width:100%;font-size:13px;min-height:21px;color:var(--soft)}
.tfDial:has(.tfOuter) span:first-child,#tfSlot,#tfMark,#tfScore{color:var(--gold)}
.tfDial span,#tfOther,.tfTask>span,.tfLesson h3,.tfQuiz p{color:var(--sea)}
.tfMaterials{gap:5px;grid-template-rows:repeat(5,1fr)}
.tfMaterials button{display:grid;grid-template-columns:var(--tfLabel,5em) minmax(0,1fr) 1.5em;text-align:left;align-items:center;padding:5px 9px;background:#102f30;border-left:3px solid #528278;border-radius:3px 8px 8px 3px}
.tfMaterials button[aria-expanded=false]{border-left-color:#375854;background:transparent}
#tfSource0[aria-expanded=true]{border-left-color:var(--gold)}
#tfSource1[aria-expanded=true]{border-left-color:var(--sea)}
.tfMaterials button:hover{background:#19403c}
.tfMaterials button>span:first-child{color:#c6e1d9;font-weight:600}
.tfMaterials b{font-size:16px;font-weight:600;color:var(--light)}
.tfMaterials button>span:last-child{color:var(--sea);font-size:19px;text-align:center}
.tfLesson small,#tfRecord,.tfHint{display:block;color:var(--soft);font-size:13px}
.tfTools{grid-template-columns:repeat(2,17.5%) 1fr;align-items:center}
.tfTools small{padding-left:8px}
.tfLine{display:flex;gap:8px;align-items:baseline;justify-content:space-between;margin:3px 0}
#tfMark{white-space:nowrap;font-size:14px}
.tfQuiz p{font-size:14px}
.tfJump{grid-auto-flow:column;grid-auto-columns:1fr}
.tfLesson h3{font-size:15px;font-weight:500;margin:1px 0 -3px}
.tfTask,.tfVerdict{padding:20px}
.tfTask h3{color:var(--light);font:600 21px/1.65 var(--serif);margin:12px 0 0}
.tfVerdict strong{color:var(--sea);font-size:18px}
#tfNext,#tfReveal,#tfAgain{background:var(--sea);color:#0b2727;font-weight:600}
#tfNext:hover,#tfReveal:hover,#tfAgain:hover{background:#b3f9e8}
@media(max-width:700px){
 .tfBoard{gap:7px;grid-template-columns:32% 1fr}
 .tfMaterials button{padding:5px;--tfLabel:4.6em}
 .tfMaterials b{font-size:15px}
 .tfTools{grid-template-columns:1fr 1fr 1.8fr}
 .tfN4{grid-template-columns:1fr 1fr}
}
@media(max-width:620px){
 .tfHead #tfBack{grid-column:2;grid-row:1/3;padding-inline:8px}
 .tfLesson{gap:8px}
 .tfBoard{grid-template-columns:minmax(0,1fr)}
 .tfDial{padding:3px}
 .tfDial svg{width:185px}
 .tfDial figcaption{max-width:235px}
 .tfLesson button{min-height:42px;padding-inline:3px}
 .tfMaterials{grid-template-rows:none}
 .tfMaterials button{padding-inline:7px}
 .tfQuiz{padding:8px}
 .tfChoices{gap:4px}
 .tfN6:has(#tfGuess0){grid-template-columns:repeat(3,1fr)}
 .tfTools{grid-template-columns:1fr 1fr}
 .tfTools small{grid-column:1/-1;padding:0;text-align:center}
 .tfTask,.tfVerdict{padding:13px}
}
@media(max-width:365px){
 .tfN6{grid-template-columns:repeat(3,1fr)}
 .tfMaterials button{--tfLabel:4.5em}
}
`
