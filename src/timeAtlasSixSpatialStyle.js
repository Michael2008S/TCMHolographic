// Prompt: prompts/six-spatial.prompt.md

export const spatialStyle=`
#sixPanel:has(.spHead){width:min(928px,96vw)}
.spHead #spBack,.spLesson button{
 background:#103131;border:1px solid #406663;color:var(--ink);
 min-width:0;min-height:39px;padding:7px 11px;white-space:normal;scroll-margin:91px 0 7px
}
.spHead #spBack{margin-left:auto}
.spHead #spBack:hover,.spLesson button:hover{background:#214c46}
.spLesson button[aria-pressed=true]{background:#245650;border-color:var(--sea);color:#b6f7e7}
.spLesson{margin-top:14px}
.spLesson h3{font-size:16px;font-weight:600;color:var(--sea);margin:0}
.spLesson b{color:var(--gold);font-weight:600}
.spLesson p{font-size:14px;color:#c1d8d3;line-height:1.65;margin:7px 0}
.spLesson small,#spFrame,#spMark{font-size:14px;color:var(--soft)}
.spChoice,.spRecords,.spSpread{display:grid;gap:8px}
.spChoice{margin-top:9px}
.spN2{grid-template-columns:repeat(2,minmax(0,1fr))}
.spN3,.spRecords,.spLinks{grid-template-columns:repeat(3,minmax(0,1fr))}
.spN6{grid-template-columns:repeat(6,minmax(0,1fr))}
.spChoice button{padding-inline:5px}
.spLesson>.spChoice:first-child button{font-size:16px;font-weight:600;padding-block:10px}
.spSpread{grid-template-columns:minmax(0,1fr) minmax(0,1.02fr);margin:17px 0;gap:22px}
.spBar{display:flex;align-items:center;flex-wrap:wrap;justify-content:space-between;gap:6px}
.spMap,.spWithdraw,.spQuiz,.spRecords>div,.spPair{
 background:#0b2527;border:1px solid #355956;border-radius:12px;padding:13px
}
.spMap{display:flex;flex-direction:column;background:#082223}
.spBar .spChoice,.spMap .spChoice{margin:0}
.spBar .spChoice button{padding-inline:12px;min-height:35px}
#spFrame,#spMark,#spRegion{white-space:nowrap}
#spScene{
 position:relative;flex:1;margin-bottom:7px;min-height:clamp(238px,33vh,320px);isolation:isolate;overflow:hidden;
 background:radial-gradient(ellipse closest-side,#3f857940,transparent),radial-gradient(#497e773b .8px,transparent 1px) center/16px 16px
}
#spScene canvas,#spScene svg{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#spScene svg{fill:none;stroke:#a7f6e1;stroke-width:1.15}
#spScene ellipse{stroke-dasharray:5 3;stroke-width:1.7;fill:#76fbe52b}
#spRegion{position:absolute;right:5%;top:37%;color:#adf8e6;font-weight:600;line-height:1.4;text-shadow:0 1px 3px #001719}
#spFallback{position:absolute;left:0;right:0;text-align:center;top:54%}
#spScene:has(#spFallback:not([hidden])) #spRegion{inset:36% 0 auto;text-align:center}
.spCaption{padding:6px 0 10px;margin-bottom:12px;border-bottom:1px solid #355956}
#spLegend,.spPair span,.spRecords span{display:block;margin-top:4px;font:600 20px/1.45 var(--serif);color:var(--gold)}
.spPair{display:flex;gap:clamp(28px,4vw,60px);align-items:center;background:#102f2e;margin:10px 0;padding:10px 16px}
.spReading>small{display:block;margin-top:10px}
.spIdea{margin-top:12px;padding:4px 13px;border-left:2px solid var(--sea);background:#123232}
.spIdea span{color:var(--gold)}
.spWithdraw{display:grid;align-content:center;justify-items:center;text-align:center;gap:6px}
.spWithdraw .spChoice{justify-self:stretch;margin:0 0 12px}
.spPractice{margin-block:18px}
.spRecords{margin:9px 0}
.spRecords>div{display:flex;flex-direction:column;align-items:stretch;gap:10px;background:#102f2e}
.spRecords span{flex:1;overflow-wrap:anywhere}
.spRecords .spMissing{color:var(--soft);font-size:16px}
.spQuiz{padding:12px 16px}
.spQuiz p{margin-bottom:0}
.spGuide{display:flex;gap:8px 16px;align-items:center;flex-wrap:wrap;padding:13px 0;margin-bottom:10px;border-bottom:1px solid #355956}
.spGuide div{flex:1;min-width:160px}
.spGuide small{display:block}
#spListen,#spBlind{color:var(--sea)}
#spVoice:empty{display:none}
#spBlind{width:100%;margin-top:8px}
@media(max-width:740px){
 .spSpread{gap:12px}
 .spMap{padding:9px}
 .spBar .spChoice button{padding-inline:6px}
}
@media(max-width:620px){
 .spHead #spBack{grid-column:2;grid-row:1/3;padding:6px}
 .spHead .olWhen{font-size:13px}
 .spLesson{margin-top:8px}
 .spChoice,.spRecords{gap:5px}
 .spLesson>.spChoice:first-child button{font-size:14px;padding:8px 2px}
 .spChoice button{padding-inline:2px}
 .spSpread,.spRecords{grid-template-columns:1fr;gap:9px;margin:10px 0}
 #spScene{min-height:224px}
 .spCaption{padding-top:0;padding-bottom:4px;margin-bottom:7px}
 .spCaption h3,#spLegend{display:inline;margin-right:9px}
 .spPair,.spQuiz{padding:10px 12px}
 .spGuide{gap:7px 10px}
 .spRecords>div{display:grid;grid-template-columns:1fr auto;padding:9px 12px;gap:2px}
 .spRecords button{grid-row:1/3;grid-column:2;align-self:center}
 .spRecords span{font-size:18px;margin:0}
 .spN6{grid-template-columns:repeat(3,minmax(0,1fr))}
 .spLinks{grid-template-columns:1fr 1fr}
 .spLesson small,#spMark,#spFrame{font-size:13px}
}
@media(max-width:380px){
 .spBar .spChoice button{padding-inline:5px}
 .spBar .spChoice.spN3{min-width:48%}
 .spGuide div{order:2;flex-basis:100%}
 #spVoice{order:3}
 .spLesson>.spChoice:first-child button{font-size:13px}
}
`
