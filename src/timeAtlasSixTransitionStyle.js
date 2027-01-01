// Prompt: prompts/six-transition.prompt.md

export const transitionStyle=`
.jtPair,.jtLedger{display:grid;grid-template-columns:minmax(0,1fr) clamp(36px,9vw,68px) minmax(0,1fr);align-items:center}
.jtPair>div,.jtPair button,.jtRecord,.jtFigure{display:grid;gap:5px;text-align:center;align-content:center;justify-items:center;min-width:0}
.jtPair>div,.jtPair button{min-height:82px;padding:8px 4px;border-radius:10px}
.jtPair>div,.jtRecord,.jtFigure{background:#092629;border:1px solid #35534f;border-radius:10px}
.jtPair button{position:relative}
.jtPair button[aria-expanded=false]{border-style:dashed}
.jtPair button[aria-expanded=false] strong{font-size:15px;font-weight:400;color:var(--soft)}
.jtPair button i{position:absolute;right:8px;top:8px;font-style:normal;color:var(--sea)}
.jtPair button>span,.jtPair>div small{font-size:14px;color:#acd7ca}
.jtPair strong,.jtPair>div>span,.jtCalendar b,.jtRecord strong{font:600 21px/1.5 var(--serif);color:var(--gold)}
.jtArrow{font-size:13px;text-align:center;color:var(--sea)}
.jtArrow svg{display:block;fill:none;stroke:currentColor;stroke-width:2;width:80%;margin:2px auto}
.jtAnalogy,.jtNote{background:#1b3b37;border-left:3px solid #7ab7a4;padding:8px 12px;line-height:1.6}
.jtAnalogy{display:flex;align-items:center;gap:12px}
.jtAnalogy button{flex-shrink:0;padding-inline:12px}
.jtCalendar{text-align:center;gap:6px}
.jtFigure{padding:9px 6px;gap:10px}
.jtFigure svg{width:65%;max-width:152px;stroke:var(--sea);stroke-width:10}
.jtFigure:last-child svg{stroke:#ebce8d}
.jtFigure button{padding-inline:16px}
.jtMonths,.jtScope>div:nth-child(2){display:flex;justify-content:center;flex-wrap:wrap;gap:0 14px}
.jtMonths span:first-child,.jtScope>div:nth-child(2){color:var(--gold)}
.jtScope>div:nth-child(2){background:#0a2729;border-radius:7px;padding:6px;font-size:17px;font-variant-numeric:tabular-nums}
.jtScope small{text-align:center}
.jtLedger{align-items:stretch}
.jtLedger>span{align-self:center;text-align:center;font-size:23px;color:var(--sea)}
.jtRecord{color:var(--sea);padding:14px 3px;align-content:start;gap:9px}
.jtRecord>span:last-child{font-variant-numeric:tabular-nums;color:var(--ink)}
.jtMarks{display:flex;justify-content:center;gap:10px}
.jtMarks svg{width:25px;height:25px}
@media(max-width:700px){
 .jtPair strong,.jtPair>div>span,.jtRecord strong,.jtCalendar b{font-size:18px}
 .jtFigure button{padding-inline:7px;font-size:14px}
 .jtScope>div:nth-child(2){font-size:15px;gap:0 8px}
 .jtPair button>span{font-size:13px;padding-inline:12px}
 .jtPair button i{right:4px}
 .jtAnalogy,.jtNote{font-size:14px;padding:8px;gap:9px}
 .jtAnalogy button{padding-inline:8px}
 .jtMarks{gap:7px}
 .jtMarks svg{width:21px;height:21px}
}
@media(max-width:405px){
 .wmHead #olTitle{font-size:16px}
 .wmHead button{font-size:12px;padding-inline:5px}
 .wmHead .olWhen,.wmHead small#sixArrival{font-size:12px}
 .wmHead small#sixArrival{margin-left:4px}
 .jtPair strong,.jtPair>div>span,.jtRecord strong{font-size:16px}
 .jtRecord{font-size:14px}
 .jtPair button i{font-size:13px}
 .jtFigure{gap:7px}
 .jtMonths{font-size:14px}
}
`
