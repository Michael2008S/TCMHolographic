// Prompt: prompts/six-sleep.prompt.md

export const sleepStyle=`
.wmHead #wmBack,.wmLesson button{color:var(--ink);background:#123435;border:1px solid #416462;padding:7px 6px;font-size:15px;line-height:1.45;min-height:40px;min-width:0;white-space:normal;scroll-margin-top:92px}
.wmHead #wmBack{margin-left:auto;padding-inline:14px}
.wmHead #sixArrival{color:var(--soft)}
.wmHead #wmBack:hover,.wmLesson button:hover{background:#204944}
.wmLesson button[aria-pressed=true]{background:#234d47;color:#a9eed7;border-color:#83c4b3;font-weight:600}
.wmLesson,.wmRow,.wmBoard,.wmCard,.wmAside,.wmPieces{display:grid;gap:8px;min-width:0}
.wmLesson{margin:14px 0;gap:12px;grid-template-columns:minmax(0,1fr)}
.wmLesson .olRow{margin:0}
.wmN2{grid-template-columns:repeat(2,minmax(0,1fr))}
.wmN3,.wmPieces{grid-template-columns:repeat(3,minmax(0,1fr))}
.wmN4{grid-template-columns:repeat(4,minmax(0,1fr))}
.wmBoard{grid-template-columns:2fr 3fr;gap:12px}
.wmCard{border:1px solid #395d5b;border-radius:12px;background:#102f30;padding:12px 14px;gap:10px}
.wmCard b,#wmWhy,#wmChoices,.wmLayers strong{color:var(--sea)}
.wmLesson small,.wmNote,.wmRef small{font-size:13px;line-height:1.55;color:#aecac3}
.wmBar,.wmPair{display:flex;align-items:center;gap:8px}
.wmBar{justify-content:space-between;flex-wrap:wrap}
.wmBar button{padding:5px 10px;min-height:35px;font-size:14px}
.wmPair>*{flex:1}
.wmPair>.wmRow{flex:2}
.wmLesson .wmFold{position:relative;display:grid;grid-template-columns:minmax(0,1fr) 22px;align-content:center;gap:3px;min-height:68px;text-align:left;padding:10px 12px;border-radius:9px}
.wmFold .wmSign{grid-column:2;grid-row:1;justify-self:end;font-size:17px;line-height:1.2;color:var(--sea)}
.wmLabel{font-size:14px;color:#a1e8d4;font-weight:600}
.wmFold strong,.wmFold small{grid-column:1/-1}
.wmFold strong{font:600 18px/1.5 var(--serif);color:var(--gold)}
.wmLesson .wmFold[aria-expanded=false]{background:#092527;border-style:dashed}
.wmWords .wmFold{grid-template-columns:4em minmax(0,1fr) 22px;align-items:center}
.wmWords .wmFold strong{grid-column:2}
.wmWords .wmFold small{grid-column:2;line-height:1.4}
.wmWords .wmFold .wmSign{grid-column:3}
.wmWords,.wmAside{grid-template-rows:auto}
.wmAside{align-content:start}
.wmAside:has(.wmExplain){align-content:stretch}
.wmExplain{padding:0;border:0}
.wmExplain .wmFold[aria-expanded=true],.wmNotes{border-color:#476465}
.wmNotes p{margin:2px 0;padding:10px 12px;background:#0b2628;border-left:3px solid #759d91;color:var(--gold);font:500 18px/1.6 var(--serif)}
.wmRef b{color:var(--sea)}
.wmRef small{margin-left:auto}
.wmPieces .wmFold{min-height:105px}
.wmLines{text-align:center;align-items:center;background:#0b2528}
.wmLines>div:first-child{color:var(--soft);font-size:14px}
#wmFigure{font:600 25px/1.3 var(--serif);color:var(--gold);margin-left:8px}
.wmHalf{display:grid;grid-template-columns:auto minmax(0,1fr);gap:14px;align-items:center;text-align:left}
.wmFire{color:var(--gold)}
.wmEarth{color:var(--sea)}
.wmHalf svg{width:100%;max-width:148px;display:block;justify-self:center}
.wmLayers{padding:0 12px;gap:0}
.wmLayers .wmFold{border:0;background:transparent;padding:13px 6px;min-height:78px}
.wmLayers .wmFold+.wmFold{border-top:1px solid #375856;border-radius:0}
.wmLayers .wmFold[aria-expanded=false]{background:transparent}
.wmLayers .wmFold:hover,.wmLesson .wmFold[aria-expanded=false]:hover{background:#193e3c}
.wmLayers p{align-self:center;margin:6px 6px 15px;color:var(--soft)}
.wmSun{position:absolute;right:23px;top:50%;transform:translateY(-50%);width:31%;max-width:122px;max-height:calc(100% - 8px)}
#wmImage[aria-expanded=true]{padding-right:40%}
#wmImage .wmSign{position:absolute;top:13px;right:6px}
#wmImage strong{font-size:17px}
.wmQuiz b,.wmTask h3,#wmScore,#wmResult{color:var(--gold);font-size:18px}
#wmMark,#wmStep,.wmMore b{color:var(--sea)}
#wmHeading,#wmWhy{scroll-margin-top:92px}
.wmMore{border-top:1px solid #395658;margin-top:4px;padding-top:12px}
.wmTask,.wmResultCard{padding:16px;gap:14px}
.wmTask p{display:flex;align-items:center;gap:16px;border-top:1px solid #395958;padding-top:10px;font-size:17px}
.wmTask p b{font:600 19px/1.4 var(--serif)}
.wmResultCard p,.wmTask h3{line-height:1.7}
#wmRemove,#wmReveal,#wmNext,#wmAgain{background:#234d47;color:#b5f6e1;border-color:#73bfa9}
@media(max-width:700px){
 .wmBoard{grid-template-columns:minmax(0,1fr)}
 .wmWords{grid-template-columns:repeat(3,minmax(0,1fr));gap:6px}
 .wmWords .wmBar{grid-column:1/-1}
 .wmWords .wmFold{grid-template-columns:minmax(0,1fr) 18px;align-content:start;padding:9px}
 .wmWords .wmFold .wmSign{grid-column:2}
 .wmWords .wmFold small,.wmWords .wmFold strong{grid-column:1/-1}
 .wmLines{grid-template-columns:minmax(0,1fr) minmax(0,1.6fr)}
 .wmLines>div:first-child,#wmSwap{grid-column:1}
 .wmLines>div:first-child{grid-row:1}
 #wmSwap{grid-row:2}
 .wmHalf{grid-column:2;gap:8px;font-size:14px}
 .wmHalf svg{max-width:110px}
 .wmLayers{padding:0 8px}
 .wmLayers .wmFold{min-height:58px;padding-block:8px}
 .wmN4{grid-template-columns:repeat(2,minmax(0,1fr))}
 .wmBar .wmN2{width:100%}
 .wmLesson .wmRow button{font-size:14px;padding-inline:4px}
}
@media(max-width:620px){
 .wmHead #wmBack{grid-column:2;grid-row:1/3;font-size:13px;max-width:7em;padding-inline:7px}
 .wmHead #olTitle{font-size:19px}
 .wmHead .olWhen{font-size:13px}
 .wmHead small#sixArrival{font-size:12px}
 .wmLesson{gap:8px;margin:9px 0}
 .wmBoard,.wmAside,.wmRow,.wmCard,.wmPieces,.wmPair{gap:6px}
 .wmCard:not(.wmExplain):not(.wmLayers){padding:10px}
 .wmQuiz b,.wmFold strong,.wmNotes p,.wmTask h3{font-size:16px}
 .wmQuiz .wmBar{gap:1px 6px}
 .wmPieces .wmFold{padding:8px;align-content:start}
 .wmRef{font-size:14px}
 .wmRef small{width:100%}
}
@media(max-width:405px){
 .wmHalf{grid-template-columns:1fr;gap:4px;text-align:center}
 .wmHalf svg{max-width:90px}
 .wmWords .wmFold,.wmPieces .wmFold{padding:7px 5px}
 .wmWords .wmFold small{font-size:12px}
 .wmPieces .wmLabel{font-size:13px}
 #wmImage strong{font-size:15px}
 .wmLesson .wmRow button,.wmPair button{font-size:13px;padding-inline:2px}
}
`
