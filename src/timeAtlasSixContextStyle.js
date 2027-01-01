// Prompt: prompts/six-context.prompt.md

export const contextStyle=`
.cxHead #cxBack,.cxLesson button{
 border:1px solid #3d625e;border-radius:8px;background:#113133;color:var(--ink);
 white-space:normal;line-height:1.4;min-height:39px;min-width:0;padding:7px 10px;scroll-margin-top:93px
}
.cxHead #cxBack{margin-left:auto}
.cxHead #cxBack:hover,.cxLesson button:hover{background:#204946}
.cxLesson button[aria-pressed=true]{background:#21544f;color:#bcf6e6;border-color:#84d9c5}
.cxLesson button:focus-visible,.cxHead #cxBack:focus-visible{outline:2px solid var(--gold);outline-offset:2px}
.cxLesson{line-height:1.56;margin-top:13px}
.cxLesson p{font-size:14px;color:#c1dbd5;line-height:1.62;margin-top:6px}
.cxLesson small,.cxLesson #cxLevel,.cxLesson #cxRecord{font-size:14px;color:var(--soft)}
.cxLesson b,.cxPending,#cxCount{color:var(--gold)}
.cxLesson .cxYes,.cxBase b,#cxRef,#cxWord,#cxReading,#cxHouse,#cxScore,.cxReview b{color:var(--sea)}
.cxLesson strong{font-weight:600;color:var(--light);font-size:16px}
.cxBar,.cxStudies,.cxVerdict{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:5px 10px}
.cxOptions,.cxLens,.cxPair,.cxBreakdown,.cxAside{display:grid;align-items:stretch;gap:8px;margin-top:10px}
.cxOptions button{padding-inline:4px}
.cxOptions.cxN2,.cxPair,.cxBreakdown{grid-template-columns:repeat(2,minmax(0,1fr))}
.cxOptions.cxN3{grid-template-columns:repeat(3,minmax(0,1fr))}
.cxN4{grid-template-columns:repeat(4,minmax(0,1fr))}
.cxN5,.cxLinks{grid-template-columns:repeat(5,minmax(0,1fr))}
.cxN6{grid-template-columns:repeat(6,minmax(0,1fr))}
.cxN12{grid-template-columns:repeat(12,minmax(0,1fr));gap:5px}
.cxLesson>.cxOptions{margin:0 0 14px}
.cxLesson>.cxOptions button{font-weight:600}
.cxBody>.cxBar{min-height:31px}
.cxBody>.cxBar>b,.cxMore b{font-size:17px}
.cxCard,.cxQuiz,.cxReview{border:1px solid #355d59;border-radius:12px;padding:12px;background:linear-gradient(155deg,#143638,#0a2022)}
.cxCard .cxOptions{gap:5px}
.cxCard .cxOptions button{font-size:14px;padding-inline:2px}
.cxCard .cxBar button{font-size:14px;min-height:34px;padding:5px 8px}
.cxCard svg{display:block;color:var(--sea)}
.cxRef>div{display:flex;align-items:center;gap:6px}
.cxRef svg{width:54px;flex:none}
#cxRef,#cxWord,#cxReading,#cxResult,#cxWay{font:600 20px/1.45 var(--serif)}
#cxFit,#cxFact,#cxHelp{color:var(--light)}
.cxAside{align-items:center;grid-template-columns:auto 1fr;gap:10px}
.cxAside p{margin:3px 0 0}
.cxPath,.cxTask,.cxReview{margin-top:12px}
.cxPath>.cxBar{justify-content:flex-start;gap:6px 22px}
.cxPath #cxFact{font-size:16px}
.cxBreakdown{border-block:1px solid #365a57;margin:0 0 12px;padding:10px 0;grid-template-columns:1fr 2fr}
.cxBreakdown>div+div{border-left:1px solid #365a57;padding-left:14px}
#cxHouse{font-size:16px}
.cxMap{display:flex;width:100%;justify-content:center;align-items:center;gap:6px;text-align:center;margin:14px auto}
.cxMap b{color:#fee0a8;font-size:15px;font-weight:500;flex:1}
.cxMap b+b{display:flex;align-items:center;justify-content:space-around;gap:4px}
.cxMap b+b:before{content:'→';font-size:16px;color:#b5a37d}
.cxParallel b+b:before{content:none}
.cxParallel b+b{border-left:1px solid #567569}
.cxLens{grid-template-columns:auto 1fr;align-items:center;gap:16px}
.cxLens .cxOptions{margin-top:0}
.cxBase strong,.cxEssay strong{display:block;font-size:17px;margin:9px 0 4px;text-align:center}
.cxBase,.cxEssay{display:flex;flex-direction:column;justify-content:center}
.cxBase>b,.cxEssay>.cxBar{margin-bottom:auto}
.cxBase>b{min-height:34px;display:flex;align-items:center}
.cxBase strong{color:var(--sea)}
.cxEssay strong{color:var(--gold)}
.cxBase svg{height:44px;max-width:100%;margin:14px 0}
.cxBase svg text{font-size:15px;fill:currentColor;stroke:none;text-anchor:middle}
.cxBase p,.cxEssay p{margin-top:auto;padding-top:5px}
.cxGap{background:#0b2223;border-style:dashed;border-color:#638780}
.cxQuiz{margin-top:14px;background:#091f21}
.cxQuiz strong{flex:1 1 64%}
.cxStudies{margin-top:9px;justify-content:flex-end;gap:6px}
.cxStudies small{margin-right:auto}
.cxMore{margin-top:12px;padding:11px 0;border-top:1px solid #345956}
.cxLinks button{font-size:14px}
.cxTask h3,.cxReview h3{font:600 20px/1.5 var(--serif);color:var(--light);margin:12px 0}
.cxTask .cxAside{display:flex;justify-content:flex-end;flex-wrap:wrap}
.cxTask #cxHelp{margin-right:auto}
.cxTask .cxOptions button{font-size:16px}
.cxVerdict{border-top:1px solid #3e6360;padding-top:12px}
.cxTask p+.cxBar{margin-top:12px}
#cxNext,#cxAgain,#cxShow{background:#21544f;border-color:#6cae9e;color:#c6f9ed}
#cxNext,#cxAgain{width:100%;margin-top:12px}
.cxReview{background:#0a2222}
.cxReview h3{display:inline-block;font-size:18px;margin:0 16px 0 0}
.cxReview ol{padding-left:23px}
.cxReview li{margin:9px 0 0}
@media(max-width:620px){
 .cxHead #cxBack{grid-column:2;grid-row:1/3;padding:7px}
 .cxHead #olTitle{font-size:18px}
 .cxHead .olWhen{font-size:13px}
 .cxOptions,.cxPair,.cxLens{gap:6px}
 .cxLesson button{padding:6px;font-size:14px}
 .cxLesson .cxOptions button{padding-inline:2px}
 .cxLesson>.cxOptions,.cxLinks,.cxCard .cxN4+.cxN4{grid-template-columns:1fr 1fr}
 .cxN6{grid-template-columns:repeat(3,minmax(0,1fr))}
 .cxN12{grid-template-columns:repeat(6,minmax(0,1fr))}
 .cxN5{grid-template-columns:repeat(4,minmax(0,1fr)) 1.9fr}
 .cxLinks button:last-child{grid-column:1/-1}
 .cxPair{grid-template-columns:1fr}
 .cxCard,.cxQuiz,.cxReview{padding:10px}
 .cxBreakdown{grid-template-columns:1fr}
 .cxBreakdown>div+div{border:0;border-top:1px solid #365a57;padding:7px 0 0}
 .cxBar small,.cxStudies small{font-size:13px}
 .cxLesson strong,.cxLesson .cxBase strong,.cxLesson .cxEssay strong{font-size:15px}
 .cxTask h3{font-size:18px}
 .cxBase>b{min-height:0}
 .cxBase svg{height:32px;margin:6px 0 0}
 .cxMap{margin:9px auto}
 .cxMap b{font-size:14px}
 .cxPath>.cxBar{display:block}
 .cxPath #cxFact,.cxPath>.cxBar small{display:block;margin-top:4px}
 .cxStudies button{font-size:13px}
}
`
