// Prompt: prompts/six-bearing.prompt.md

export const bearingStyle=`
.tyBoard{grid-template-columns:106px minmax(0,1fr) auto;align-items:center}
.tyFigure{text-align:center}
.tyFigure b,.tyWords b,.tyPoint strong,#tyPair,.tyTree div+div strong,#tyTotal{color:var(--gold)}
.tyFigure small{margin-left:8px}
.tyFigure svg{display:block;width:92%;margin:10px auto 0;stroke:#a8e4d1;stroke-width:8}
.tyTree{display:grid;grid-template-columns:14% minmax(0,1fr);gap:14px 10px;align-items:center}
.tyTree svg{height:100%;width:100%;grid-row:span 2;stroke:#73b99d;stroke-width:2;fill:none}
.tyTree strong,.tyCard strong{display:block;color:var(--sea);font-size:17px}
.tyTree small{display:block;margin:2px 0}
.tyTree div>span{word-break:keep-all}
.tyTree div>span,.tyBlank{line-height:1.8;font-size:14px}
.tyTools,.tyCards{display:grid;gap:8px}
.tyTools button{padding-inline:12px}
.tyWords,.tyWord,.tyCard{display:grid;align-items:center}
.tyWords{gap:6px;padding:0 6px;grid-template-columns:minmax(0,1fr)}
.tyWord,.tyCard{grid-template-columns:24px minmax(0,1fr) auto auto;gap:8px}
.tyWord{border-top:1px solid #365553;padding-top:6px}
.tyWord small,.tyCard small{display:block;margin-top:2px}
.tyWord button,.tyCard button{padding:5px 14px;min-height:36px;font-size:14px}
.tyWord button:only-of-type{grid-column:4}
.tyWheel{display:flex;align-items:center;justify-content:center;background:#0b2426;gap:5%;border-radius:10px;padding:8px 4%}
.tyWheel svg{width:156px;max-width:46%;color:var(--gold);text-anchor:middle;font-size:14px;fill:var(--soft)}
.tyWheel .tyDirect{fill:var(--sea)}
.tyWheel .tyAcross{fill:var(--gold)}
.tyWheel circle+text{fill:var(--base);font-weight:600}
.tyWheel div{max-width:18em;flex:1}
#tyPair{display:block;font:600 23px/1.6 var(--serif)}
.tyPoint{padding:8px 10px;background:#0b2426;border-radius:8px;text-align:center}
.tyStrips{display:grid;grid-template-columns:4em 2fr 3fr;align-items:center;text-align:center;gap:6px 0}
.tyStrips b{font-size:14px;text-align:left}
.tyStrips div{position:relative;height:19px;background:#223c42;border-inline-end:2px solid #102f30}
.tyStrips div.tyLit{background:#4e9984;background-image:repeating-linear-gradient(135deg,transparent 0 6px,#b2e7d32b 6px 8px)}
.tyStrips i{position:absolute;width:14px;height:14px;border-radius:50%;top:50%;margin-top:-7px;background:var(--gold);border:2px solid #0f2727;right:3px}
.tyStrips div+div i{left:3px}
.tyFifth{display:flex;gap:5px;text-align:center}
.tyFifth span{flex:1;padding:13px 0;border-radius:8px;background:#16393b}
.tyFifth span:nth-child(3){color:var(--gold);box-shadow:inset 0 0 0 1px #b49867}
.tyCard{grid-template-columns:24px minmax(0,1fr) auto;border:1px solid #395d5b;border-radius:12px;background:#102f30;padding:11px 14px}
.tyCard>b{font:600 19px/1.5 var(--serif);color:var(--soft)}
.tyActive{border-color:#b49867;background:#153233}
.tyActive>b{color:var(--gold)}
.tyAside,.tyScale{justify-content:flex-start}
.tyAside span{font-size:14px}
@media(max-width:655px){
 .tyBoard{grid-template-columns:82px minmax(0,1fr)}
 .tyTools{grid-column:1/-1;grid-template-columns:1fr 1.2fr 1fr;gap:6px}
 .tyFigure small{display:block;margin-left:0}
 .tyTools button,.tyWord button,.tyCard button{font-size:13px;padding:6px}
 .tyTree{gap:8px 5px;grid-template-columns:10% minmax(0,1fr)}
 .tyTree strong,.tyCard strong{font-size:15px}
 .tyWords{padding:0}
 .tyWord,.tyCard{gap:4px;grid-template-columns:18px minmax(0,1fr) auto auto}
 .tyCard{padding:10px 8px;grid-template-columns:20px minmax(0,1fr) auto}
 .tyWord small{font-size:12px}
 .tyWheel{padding:6px;gap:8px;font-size:14px}
 .tyWheel svg{max-width:49%}
 .tyPoint,.tyCard,.tyFifth{font-size:14px}
 .tyScale button{width:100%}
}
@media(max-width:405px){
 .tyBoard{grid-template-columns:56px minmax(0,1fr)}
 .tyTree div>span,.tyBlank{font-size:13px}
 .tyTools button,.tyWord button{padding-inline:4px}
 .tyWord>div{font-size:14px}
 .tyStrips{grid-template-columns:3.5em 2fr 3fr}
}
`
