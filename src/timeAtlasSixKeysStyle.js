// Prompt: prompts/six-keys.prompt.md

export const keysStyle=`
.mkHead #mkBack,.mkLesson button{background:#133737;border:1px solid #40615f;color:var(--ink);line-height:1.4;
 min-width:0;min-height:39px;white-space:normal;padding:6px 8px;scroll-margin-top:94px}
.mkHead #mkBack{margin-left:auto}
.mkHead #mkBack:hover,.mkLesson button:hover{background:#214949}
.mkLesson button[aria-pressed=true]{color:var(--base);background:var(--sea);border-color:var(--sea);font-weight:600}
.mkChoices,.mkLessons,.mkStudies,.mkToggle,.mkPair,.mkTimeline,.mkInputs,.mkProbeGrid{display:grid;gap:8px;grid-auto-columns:minmax(0,1fr);grid-auto-flow:column}
.mkChoices,.mkLessons,.mkStudies,.mkInputs,.mkPair{margin-top:10px}
.mkLesson>.mkChoices:first-child button{font-size:16px;border:0;border-radius:0;background:none;border-bottom:2px solid var(--line);color:var(--soft)}
.mkLesson>.mkChoices:first-child button[aria-pressed=true]{color:var(--gold);border-color:var(--gold);background:#133231}
.mkReading{margin-top:14px}
.mkLesson b,.mkSide h3,.mkLine strong,.mkLine b{color:var(--gold);font-weight:600}
.mkLesson small,.mkWhy{font-size:14px;line-height:1.6;color:var(--soft)}
.mkWhy{margin-top:8px}
.mkLine,.mkCopy{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 12px}
.mkLine b{font:600 17px/1.5 var(--serif)}
.mkBand,.mkQuiz,.mkSide,.mkProbeGrid{border:1px solid #345753;border-radius:11px;padding:12px 14px;background:#0b2325;margin-top:12px}
.mkBand>.mkLine:first-child{justify-content:center;gap:6px 15px}
#mkTerm{font:600 19px/1.5 var(--serif)}
#mkFocus,.mkYes,#mkObserved,#mkPath,#mkAgain,.mkVisit>span:not(.mkChip){color:var(--sea)}
.mkBracket{margin:12px 0 4px;width:calc((100% - 16px)/3);height:10px;border:2px solid var(--gold);border-bottom:0;border-radius:6px 6px 0 0}
.mkBracket.mkWide{width:100%}
.mkBracket.mkBroken{border-style:dashed}
.mkVisit{display:flex;align-items:center;flex-direction:column;gap:3px;padding:8px 3px 10px;border:1px solid transparent;min-width:0;border-radius:8px;background:#102e2f}
.mkVisit.mkActive{border-color:#688579;background:#153534}
.mkVisit.mkGap{background:transparent;border:1px dashed #567570}
.mkVisit b{display:grid;place-items:center;min-height:39px}
.mkVisit>span,.mkVisit>small{line-height:1.6}
.mkVisit .mkChip{padding:0 6px;color:var(--soft)}
.mkVisit .mkPicked,.mkVisit.mkActive:not(.mkGap) #mkAgain,.mkTimeline .mkVisit.mkActive:last-child>span{color:var(--gold);background:#3c392d;border-radius:4px}
.mkVisit .mkOff{color:var(--soft);font-size:14px;background:transparent}
.mkVisit .mkPicked.mkOff{text-decoration:underline dashed var(--gold);text-underline-offset:4px}
#mkMiddle{min-width:70%;padding-inline:4px}
.mkBasis{margin-top:12px;font-size:14px}
#mkBasis,.mkWait,#mkCopies,#mkExplain{color:var(--gold)}
.mkInputs{align-items:center;grid-template-columns:1fr 1.16fr 1.28fr}
.mkInputs .mkChoices{margin:0}
.mkCopy{justify-content:space-around;gap:5px}
.mkSide{background:linear-gradient(155deg,#123434,#0b2526);min-width:0;margin:0}
.mkSide h3{font:600 19px/1.5 var(--serif);color:var(--light);margin:0 0 2px}
.mkCompare{display:grid;grid-template-columns:1fr 1fr .94fr 2.45fr;align-items:center;gap:6px;line-height:1.5;margin:9px 0;padding-top:10px;border-top:1px solid var(--line)}
.mkCompare svg{grid-column:3;grid-row:1/3;width:100%}
.mkCompare strong{grid-column:4;grid-row:1/3;font:600 18px/1.5 var(--serif);text-align:center}
.mkLesson :is(.mkSide,.mkStudies,.mkLessons) button,#mkEcho{width:100%;background:#0b292a;color:var(--sea);border-color:#416763}
#mkEcho{width:auto}
.mkLesson :is(.mkSide,.mkStudies,.mkLessons) button:hover,#mkEcho:hover{background:#1e4341}
.mkQuiz{background:#0d2c2d}
.mkQuiz>.mkLine strong{color:var(--light);font-size:16px}
.mkQuiz>small{display:block;margin-top:7px}
#mkMark{font-weight:600}
.mkSeparate{border-top:1px solid var(--line);padding-top:10px;margin-top:15px}
.mkSeparate,.mkReading>.mkLine{justify-content:flex-start}
.mkN6 button{font:600 17px/1.45 var(--serif)}
.mkSyntax{display:grid;grid-template-columns:1fr auto 1fr;text-align:center;align-items:center;gap:4px}
.mkSyntax>span{font-size:24px;color:var(--gold)}
.mkSyntax div{display:flex;align-items:center;justify-content:center;gap:6px 13px;flex-wrap:wrap}
.mkSyntax div span{font:600 19px/1.4 var(--serif);color:var(--sea)}
.mkExample p{border-top:1px solid var(--line);padding-top:10px;margin-top:9px}
.mkExample>small{display:block;margin-top:3px}
.mkProbe{margin-top:12px}
.mkProbeGrid{grid-template-columns:1.05fr 1.2fr;align-items:center;gap:18px}
.mkProbeChoice{min-width:0}
.mkSuppose{margin:8px 0 3px}
.mkSuppose small{margin-right:6px}
.mkWheel{position:relative;height:160px;max-width:340px;width:100%;justify-self:center}
.mkWheel svg{position:absolute;inset:0;width:100%;height:100%;stroke:#50716b}
.mkWheel .mkOn{stroke:var(--gold);stroke-width:2.6}
.mkWheel b,.mkWheel button{position:absolute}
.mkWheel b{left:50%;top:50%;transform:translate(-50%,-50%);display:grid;place-items:center;
 width:52px;height:52px;border:1px solid #9d895c;border-radius:50%;background:#2b342c}
.mkWheel button{width:25%;padding-inline:2px}
#mkVia0,#mkVia2{top:50%;transform:translateY(-50%)}
#mkVia0{left:0}
#mkVia2{right:0}
#mkVia1,#mkVia3{left:37.5%}
#mkVia1{top:0}
#mkVia3{bottom:0}
@media (max-width:735px){
 .mkInputs{grid-template-columns:1fr 1.15fr;grid-auto-flow:row}
 .mkInputs .mkChoices{grid-column:1/-1}
 .mkCompare{gap:3px}
 .mkCompare strong{font-size:16px}
 .mkSide{padding:10px}
 .mkLesson button{padding-inline:4px}
}
@media (max-width:620px){
 .mkHead #mkBack{grid-column:2;grid-row:1/3;padding-inline:8px}
 .mkLesson>.mkChoices:first-child{grid-template-columns:1fr 1fr 1.6fr}
 .mkLesson>.mkChoices:first-child button{font-size:14px;padding-inline:1px}
 .mkChoices,.mkStudies,.mkLessons,.mkTimeline,.mkToggle,.mkInputs{gap:5px}
 .mkLesson button,.mkVisit b{font-size:14px}
 .mkLesson small,.mkWhy,.mkBasis,.mkVisit .mkOff{font-size:13px}
 .mkLine{gap:3px 8px}
 .mkLine b,.mkQuiz>.mkLine strong{font-size:15px}
 .mkN5,.mkLessons,.mkProbeGrid,.mkPair{grid-auto-flow:row}
 .mkN5{grid-template-columns:repeat(6,1fr)}
 .mkN5 button{grid-column:span 2}
 .mkN5 button:nth-child(n+4){grid-column:span 3}
 .mkN6 button{font-size:15px;padding-inline:1px}
 .mkLessons{grid-template-columns:1fr 1fr}
 .mkProbeGrid{grid-template-columns:1fr;gap:10px}
 .mkSide,.mkBand,.mkQuiz,.mkProbeGrid{padding:10px;margin-top:9px}
 .mkPair{gap:8px}
 .mkSide{margin:0}
 .mkSide h3{font-size:17px}
 .mkBracket{width:calc((100% - 10px)/3)}
 .mkSyntax div{flex-direction:column;gap:1px}
 .mkCompare{gap:3px 6px;margin:6px 0;padding-top:6px}
 .mkCompare strong{font-size:17px}
 .mkVisit{padding:4px 1px}
 .mkVisit .mkChip{padding:0 1px}
 .mkStudies button{padding-inline:2px}
 .mkCopy{font-size:13px}
}
@media (max-width:420px){
 .mkInputs{grid-template-columns:1fr}
 .mkCopy{justify-content:space-between}
 .mkCopy #mkEcho{min-height:34px;padding:3px 12px}
 .mkN6{grid-auto-flow:row;grid-template-columns:repeat(3,1fr)}
 .mkStudies:has(button:nth-child(3)){grid-auto-flow:row;grid-template-columns:1fr 1fr}
 .mkStudies:has(button:nth-child(3)) #mkPriority{grid-column:1/-1}
 .mkWheel b{width:46px;height:46px}
}
`
