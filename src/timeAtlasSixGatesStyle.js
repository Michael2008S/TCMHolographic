// Prompt: prompts/six-gates.prompt.md

// The diagram and all its motion ship only in the optional seminar.
export const gatesStyle=`
.gtHead button,.gtTools button,.gtChoices button,.gtLinks button,#gtRetry{
 border:1px solid #385d59;background:#123536;color:#ddf1eb;white-space:normal;min-width:0;
 font-size:15px;line-height:1.4;min-height:40px;padding:6px 10px;scroll-margin-top:88px}
.gtHead #gtMask,.gtHead #gtBack:first-of-type{margin-left:auto}
.gtHead button:hover,.gtTools button:hover,.gtChoices button:hover,.gtLinks button:hover,#gtRetry:hover{background:#225049}
.gtChoices,.gtLinks{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px}
.gtChoices button[aria-pressed=true],.gtTools button[aria-pressed=true]{background:#1e5147;color:#aff6dd;border-color:#7ccebc}
.gtModes{margin:14px 0 12px}
.gtModes button[aria-pressed=true]{font-weight:600;box-shadow:inset 0 -2px #7ccebc}
.gtChart{position:relative;isolation:isolate;overflow:hidden;height:286px;border:1px solid #365953;border-radius:14px;
 background:radial-gradient(ellipse at 50% -70%,#4a3923,transparent 67%),radial-gradient(ellipse at 50% 135%,#11443c,transparent 62%),#071e20}
.gtChart button{scroll-margin-top:90px}
.gtWires{position:absolute;inset:0;width:100%;height:100%;stroke-width:1.8;fill:none;pointer-events:none}
.gtArrowLine{stroke:#f2d18f;stroke-width:2.6;stroke-linejoin:round}
.gtPulse{display:none;fill:#f7e5af;stroke:#fff2d2;stroke-width:1}
.gtBand{position:relative;height:50%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));place-items:center;--hue:#f6ce84;--solid:#362e22;--muted:#886437}
.gtBand:last-child{--hue:#94ead1;--solid:#0e3834;--muted:#377863}
.gtBandLabel{position:absolute;top:7px;font:500 14px/1.55 var(--serif);color:var(--hue);background:#102323;padding:0 10px;border-radius:6px;letter-spacing:.09em}
.gtBand:last-child .gtBandLabel{top:auto;bottom:7px;background:#0c2826}
.gtBand button{display:grid;place-content:center;width:min(78%,148px);min-height:56px;color:var(--hue);
 background:var(--solid);border:1px solid var(--muted);border-radius:11px;padding:6px 2px}
.gtBand button b{font:600 18px/1.4 var(--serif)}
.gtBand button i{font-style:normal}
.gtBand button small{font-size:13px;color:#d1e0da}
.gtBand .gtPivot{border-radius:32px}
.gtBand .gtSame{border-style:dashed;border-color:var(--hue)}
.gtBand .gtPeer,.gtBand button:hover{border-color:var(--hue);box-shadow:inset 0 0 0 1px var(--hue)}
.gtBand button[aria-pressed=true]{background:var(--hue);color:#082527;box-shadow:0 0 0 3px var(--solid),0 0 0 4px var(--hue);border-color:transparent}
.gtBand button[aria-pressed=true] small{color:#163733}
.gtChart button:focus-visible{outline:2px solid white;outline-offset:6px}
.gtTurn,.gtCue{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);text-align:center}
.gtTurn{width:62%}
.gtCue{width:92%;color:#b4d0c8;font-size:14px;letter-spacing:.04em}
#sixPanel .gtTurn #gtDetail,#sixPanel .gtTools p,#sixPanel #gtReason,#sixPanel .gtReading p{margin:0;line-height:1.55}
#sixPanel .gtReading #gtDetail{margin-top:4px}
#gtArrow{font:600 20px/1.5 var(--serif);color:var(--gold)}
#gtDetail,.gtHint,#gtReason{color:var(--soft);font-size:14px}
.gtTools{display:flex;align-items:center;gap:8px;margin:12px 0 9px;color:var(--soft);font-size:14px}
#sixPanel .gtTools p{margin-right:auto}
.gtTools .gtChoices{flex:1;max-width:360px}
.gtTools button{padding-inline:9px}
#gtName{margin-left:6px;color:var(--sea);font:600 18px var(--serif)}
.gtReading{padding:11px 14px;background:#102f30;border-radius:8px;font-size:14px;color:var(--soft)}
.gtReading #gtPair{font-weight:600;margin-left:6px;font-size:16px;color:var(--light)}
.gtReading p{margin-top:2px}
.gtQuiz{margin:16px 0}
#gtQuestion{font:600 18px/1.55 var(--serif);color:#f3dfa9;margin-bottom:9px}
.gtFeedback{display:flex;align-items:baseline;gap:10px;margin:10px 0;font-size:14px}
#gtMark{color:var(--gold);flex:none}
#gtExampleText{border-left:3px solid var(--sea);background:#102f30;padding:10px 14px}
#gtExampleText b{color:var(--sea);margin-right:10px}
.gtLinks{border-top:1px solid #375453;padding:13px 0 10px;margin-top:14px}
.gtLinks #olFamily{margin:0;min-height:40px}
.gtLinks button,.gtLinks #olFamily{color:var(--gold);background:#302e25;border:1px solid #715d3f}
.gtLinks button:hover,.gtLinks #olFamily:hover{background:#42392b}
.gtWord{display:grid;place-items:center;width:126px;aspect-ratio:1;margin:24px auto;border-radius:50%;border:1px solid #7f724b;
 box-shadow:0 0 0 6px #173032;font:500 55px var(--serif);color:var(--gold)}
@media(prefers-reduced-motion:no-preference){
 .gtPlay .gtPulse{display:block;animation:gtPass 1.6s ease both}
 .gtPlay .gtBand button.gtFrom{animation:gtLight .8s ease}
 .gtPlay .gtBand button.gtTo{animation:gtLight .8s .9s ease}
 @keyframes gtPass{0%,18%{opacity:0;transform:translateY(0)}27%,74%{opacity:1}84%,100%{opacity:0;transform:translateY(75px)}}
 @keyframes gtLight{50%{box-shadow:0 0 0 2px var(--hue),0 0 24px var(--hue);filter:brightness(1.3)}}
}
@media(max-width:620px){
 .gtHead{grid-template-columns:minmax(0,1fr) auto auto}
 .gtHead #gtMask,.gtHead #gtBack{grid-row:1/3;margin:0}
 .gtHead #gtMask{grid-column:2}
 .gtHead #gtBack{grid-column:3}
 .gtHead button,.gtTools button,.gtChoices button,.gtLinks button,.gtLinks #olFamily{font-size:14px;padding:6px 3px;white-space:normal}
 .gtHead #olTitle{font-size:18px}
 .gtHead .olWhen{font-size:13px}
 .gtChoices,.gtLinks{gap:5px}
 .gtModes{margin:10px 0}
 .gtChart{height:264px}
 .gtBand button{width:86%;min-height:52px}
 .gtBand button b,#gtArrow,#gtName{font-size:16px}
 .gtBandLabel,.gtBand button small,.gtTurn #gtDetail,.gtCue{font-size:12px}
 .gtBand button small{white-space:normal}
 .gtArrowLine{stroke-width:3.2}
 .gtTurn{width:60%}
 .gtTools{gap:7px;flex-wrap:wrap}
 .gtTools .gtChoices{order:1;flex:1 0 100%;max-width:none}
 .gtLinks{grid-auto-flow:row;grid-template-columns:repeat(2,minmax(0,1fr))}
 .gtReading{padding:9px}
 .gtReading #gtPair{font-size:14px}
 .gtQuiz{margin:12px 0}
 #gtQuestion{font-size:16px}
}
@media(max-width:389px){
 .gtHead #olTitle{font-size:16px;letter-spacing:0}
 .gtHead button,.gtQuiz button{font-size:13px}
 .gtBand button b{font-size:15px}
 .gtBand button i{font-size:12px}
 #gtArrow{font-size:15px}
 .gtBand .gtPivot{border-radius:19px}
}
`
