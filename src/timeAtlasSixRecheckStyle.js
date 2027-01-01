// Prompt: prompts/six-sleep.prompt.md

export const recheckStyle=`
.wmHead button,.wmLesson button{color:var(--ink);background:#123435;border:1px solid #416462;padding:7px 6px;font-size:15px;line-height:1.45;min-height:40px;min-width:0;white-space:normal;scroll-margin-top:92px}
.wmHead button{margin-left:auto;padding-inline:14px}
.wmHead #sixArrival{color:var(--soft)}
.wmHead button:hover,.wmLesson button:hover{background:#204944}
.wmLesson button[aria-pressed=true]{background:#234d47;color:#a9eed7;border-color:#83c4b3;font-weight:600}
.wmLesson,.wmRow,.wmCard{display:grid;gap:8px;min-width:0}
.wmLesson{margin:14px 0;gap:12px;grid-template-columns:minmax(0,1fr)}
.wmLesson .olRow{margin:0}
.wmN2{grid-template-columns:repeat(2,minmax(0,1fr))}
.wmN3{grid-template-columns:repeat(3,minmax(0,1fr))}
.wmN4{grid-template-columns:repeat(4,minmax(0,1fr))}
.wmCard{border:1px solid #395d5b;border-radius:12px;background:#102f30;padding:12px 14px;gap:10px}
.wmCard b,.wmQuiz p,.wmResultCard p:nth-child(2) span{color:var(--sea)}
.wmLesson small,.wmNote{font-size:13px;line-height:1.55;color:#aecac3}
.wmBar,.wmPair{display:flex;align-items:center;gap:8px}
.wmBar{justify-content:space-between;flex-wrap:wrap}
.wmBar button{padding:5px 10px;min-height:35px;font-size:14px}
.wmPair>*{flex:1}
.wmPair>.wmRow{flex:2}
.wmQuiz b,.wmTask h3,.wmResultCard>span,.wmResultCard p:first-child span{color:var(--gold);font-size:18px}
.wmQuiz .wmBar>span,.wmTask .wmBar span:last-child,.wmMore b{color:var(--sea)}
.wmTask h3,.wmQuiz p span{scroll-margin-top:92px}
@media(min-width:701px){
 .wmLinks{grid-template-columns:repeat(6,minmax(0,1fr))}
 .wmLinks button{grid-column:span 2}
 .wmLinks button:last-child:nth-child(3n+1){grid-column:1/-1}
 .wmLinks button:nth-last-child(2):nth-child(3n+1),.wmLinks button:last-child:nth-child(3n+2){grid-column:span 3}
}
.wmMore{border-top:1px solid #395658;margin-top:4px;padding-top:12px}
.wmTask,.wmResultCard{padding:16px;gap:14px}
.wmTask p{display:flex;align-items:center;gap:16px;border-top:1px solid #395958;padding-top:10px;font-size:17px}
.wmTask p b{font:600 19px/1.4 var(--serif)}
.wmResultCard p,.wmTask h3{line-height:1.7}
.wmTask~button,.wmResultCard+.wmPair button:last-child{background:#234d47;color:#b5f6e1;border-color:#73bfa9}
@media(max-width:700px){
 .wmLinks,.wmN4{grid-template-columns:repeat(2,minmax(0,1fr))}
 .wmLinks button:last-child:nth-child(odd){grid-column:1/-1}
 .wmBar .wmN2{width:100%}
 .wmLesson .wmRow button{font-size:14px;padding-inline:4px}
}
@media(max-width:620px){
 .wmHead button{grid-column:2;grid-row:1/3;font-size:13px;max-width:7em;padding-inline:7px}
 .wmHead #olTitle{font-size:19px}
 .wmHead .olWhen{font-size:13px}
 .wmHead small#sixArrival{font-size:12px}
 .wmLesson{gap:8px;margin:9px 0}
 .wmRow,.wmCard,.wmPair{gap:6px}
 .wmCard:not(.wmExplain):not(.wmLayers){padding:10px}
 .wmQuiz b,.wmTask h3{font-size:16px}
 .wmQuiz .wmBar{gap:1px 6px}
}
@media(max-width:405px){
 .wmLesson .wmRow button,.wmPair button{font-size:13px;padding-inline:2px}
}
`
