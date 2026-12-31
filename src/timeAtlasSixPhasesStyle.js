// Prompt: prompts/six-phases.prompt.md

export const phaseStyle=`
.phHead #phBack,.phBody button{border:1px solid #3d615d;background:#103032;color:var(--ink);
 min-width:0;min-height:39px;white-space:normal;line-height:1.45;padding:6px 10px;scroll-margin-top:94px}
.phHead #phBack{margin-left:auto}
.phHead #phBack:hover,.phBody button:hover{background:#1c4845}
.phBody button[aria-pressed=true]{background:#1e4842;color:var(--sea);border-color:#76ccb9}
.phBody{line-height:1.6;margin-top:14px}
.phBody small,.phPairs,.phCaption{font-size:14px;color:var(--soft)}
.phBody b,.phBase b,#phTotal,#phReveal,#phPeak,#phCommon,#phPlace,#phMark{color:var(--gold);font-weight:600}
.phBody .ol2{grid-template-columns:repeat(2,minmax(0,1fr));margin:0}
.phFacts,.phTools,.phSummary,.phTask,.phBase{display:flex;flex-wrap:wrap;align-items:center;gap:5px 14px}
.phFacts,.phBase{font-size:17px;color:var(--light);margin-bottom:6px}
.phFacts,.phTools,.phSummary{justify-content:space-between}
#phTotal,.phBase b,#phPlace{font:600 19px/1.55 var(--serif)}
.phPairs #phPairs,#phMembers{color:var(--sea);white-space:nowrap}
.phBand,.phChart,.phQuiz{background:#081f21;border:1px solid #325551;border-radius:12px;margin-top:12px;padding:12px}
.phYin,.phYang{display:inline-block;width:16px;height:7px;background:var(--sea);border-radius:8px}
.phYang{background:var(--gold);border-radius:1px}
.phTools .ol2{grid-template-columns:auto auto}
.phColumns{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:5px;margin:11px 0 8px}
.phColumns button{padding:3px 0;border-color:transparent;background:#102c2d;font-size:14px}
.phColumns button b{display:block;font:600 18px/1.5 var(--serif);color:var(--light)}
.phColumns button.phPeak{text-decoration:underline;text-underline-offset:3px;color:var(--gold)}
.phColumns button.phOutside{background:transparent;color:#9cb0ac}
.phColumns button.phOutside b{color:#b2c4c1}
.phColumns .phOutside i{opacity:.48}
.phColumns button span{display:flex;flex-direction:column-reverse;align-items:center;gap:3px;height:28px;margin:6px 0}
.phSummary{font-size:14px;color:var(--soft)}
.phSummary>span:nth-child(2){margin-left:auto}
.phSummary #phPeak{margin-right:auto;margin-left:-6px}
.phTask{margin:14px 0 7px;gap:4px 9px}
.phTask small{margin-left:auto}
.phQuestions{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:7px}
.phNote{margin-top:8px;background:#123333;padding:9px 12px;border-radius:6px}
.phLinks{margin:13px 0;grid-template-columns:repeat(4,minmax(0,1fr))}
.phLinks button{border-color:#406360;color:#b6ebdf;scroll-margin-top:94px}
.phInk0{--ph:var(--gold)}
.phInk1{--ph:var(--sea)}
.phInk2{--ph:#abd6ff}
.phChart{display:grid;grid-template-columns:5.4em repeat(12,minmax(0,1fr));padding:10px 14px 12px}
.phChart>div{display:grid;grid-auto-rows:36px;place-items:center;border-left:1px solid #284849}
.phChart>div:first-child{padding-top:36px;justify-items:start;border:0}
.phChart span,.phScale span,.phTrack span{color:var(--ph)}
.phChart b{font:600 17px var(--serif);color:var(--soft)}
.phChart .phCurrent{background:#193a3a;border-radius:6px;box-shadow:inset 0 0 0 1px #649587}
.phChart .phCurrent b{color:var(--gold)}
.phChart i{width:100%;height:14px;display:block}
.phChart i.phInk0{background:var(--ph)}
.phChart i.phInk1{border-block:1px solid var(--ph);background:repeating-linear-gradient(90deg,var(--ph) 0 5px,transparent 5px 9px) center/100% 2px no-repeat}
.phChart i[class]{border-radius:4px}
.phChart i.phInk2{width:14px;border-radius:50%;border:1px solid var(--ph);background:radial-gradient(circle,var(--ph) 3px,transparent 4px)}
.phTrack,.phScale{display:grid;grid-template-columns:7.6em 7em 1fr;align-items:center;gap:3px 12px;margin-top:9px}
.phTrack button[aria-pressed=true],.phScale button[aria-pressed=true]{border-color:var(--ph);color:var(--ph);background:#173936}
.phTrack span,.phScale div>span{font:600 17px/1.5 var(--serif)}
.phTrack #phCondition{color:var(--light);font:inherit}
.phAside{grid-column:2/-1}
.phQuiz{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:5px 14px}
.phQuiz .ol2{max-width:280px;justify-self:center;width:100%}
.phQuiz small{grid-column:1/-1}
.phBase small{margin-left:auto}
.phScale{grid-template-columns:7.6em 1fr;border-top:1px solid var(--line);padding-top:10px}
.phScale small{margin-left:10px}
.phStrip,.phMoons{display:grid;grid-template-columns:repeat(12,minmax(0,1fr));gap:3px;margin-top:6px}
.phStrip i,.phMoons span{background:#102d2f;color:#a3bdbb;text-align:center;line-height:24px;border-radius:4px;font-size:13px;font-style:normal}
.phScale .phLit{color:#071f21;background:var(--ph);font-weight:600}
.phMoons{grid-template-columns:repeat(4,minmax(0,1fr))}
.phInterval{grid-column:1/-1;display:flex;align-items:center;gap:10px;line-height:24px;font-size:13px;color:var(--ph);margin-top:6px}
.phInterval i{flex:1;height:9px;border-inline:2px solid;background:linear-gradient(var(--ph),var(--ph)) center/100% 1px no-repeat}
.phMoons i{display:inline-block;width:12px;height:12px;vertical-align:-1px;margin-right:5px;border-radius:50%;border:1px solid currentColor}
.phMoons span:nth-child(2) i{background:linear-gradient(90deg,transparent 50%,currentColor 50%)}
.phMoons span:nth-child(3) i{background:currentColor}
.phMoons span:nth-child(4) i{background:linear-gradient(90deg,currentColor 50%,transparent 50%)}
.phLocation>.phTools:first-child{margin-bottom:5px}
.phLocation>.phTools:last-child{border-top:1px solid var(--line);margin-top:7px;padding-top:8px}
@media(max-width:620px){
 .phHead #phBack{grid-area:1/2/3/3;padding-inline:7px}
 .phBody{margin-top:10px}
 .phBody small,.phPairs,.phCaption,.phSummary{font-size:13px}
 .phBody button,.phLinks button{font-size:14px;padding:5px 6px}
 .phLinks{grid-template-columns:1fr 1fr}
 .phLinks button{font-size:13px;padding-inline:3px}
 .phFacts,.phBase{font-size:15px;gap:2px 8px}
 .phBase small,.phTask small{margin-left:0}
 .phColumns{grid-template-columns:repeat(6,minmax(0,1fr));gap:4px;margin:6px 0}
 .phColumns button{padding:3px 0}
 .phColumns button b{font-size:16px;display:inline-block;margin-right:4px}
 .phColumns button span{margin:3px auto;display:flex;width:28px;height:6px;flex-direction:row;justify-content:center;gap:2px}
 .phColumns i{width:7px;height:6px}
 .phQuestions{grid-auto-flow:row;gap:4px}
 .phQuestions button{text-align:left;padding-left:10px}
 .phBand,.phQuiz{padding:8px 9px}
 .phChart{grid-template-columns:4.5em repeat(12,minmax(0,1fr));font-size:13px;padding:6px}
 .phChart b{font-size:14px}
 .phChart>div{grid-auto-rows:29px}
 .phChart>div:first-child{padding-top:29px}
 .phChart i{height:11px}
 .phChart i.phInk2{width:11px}
 .phTrack{grid-template-columns:6.25em 1fr;gap:4px 10px}
 .phTrack button{grid-row:1/3}
 .phTrack>small,.phTrack #phCondition{grid-column:2}
 .phTrack span,.phScale div>span{font-size:16px}
 .phQuiz{grid-template-columns:1fr auto}
 .phQuiz .ol2{grid-column:1/-1;max-width:none}
 #phMark{grid-area:1/2}
 .phScale{grid-template-columns:6.25em 1fr;gap:8px}
 .phScale>div{display:contents}
 .phScale small{grid-column:1/-1;margin-left:0}
 .phStrip,.phMoons{grid-column:1/-1;margin:0;gap:2px}
 .phStrip i{font-size:12px;line-height:24px}
 .phLocation .phTools{gap:6px}
}
@media(max-width:380px){
 .phStrip{grid-template-columns:repeat(6,minmax(0,1fr))}
 .phSummary{gap:3px 8px}
 .phTools .ol2{width:100%}
}
`
