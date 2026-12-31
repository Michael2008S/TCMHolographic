// Prompt: prompts/six-evidence.prompt.md

// Ship the board with the optional seminar, including on offline revisits.
export const evidenceStyle=`
#evBack{margin-left:auto;padding:9px 13px;color:var(--ink);background:#183e3b;border:1px solid #3e635e}
.evTopics .olRow,.evCards,.evLinks{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.evTopics .olRow button{background:none;border-radius:0;color:var(--soft);border:0;border-bottom:2px solid #365652;font-size:17px}
.evTopics .olRow button[aria-pressed=true]{color:var(--gold);border-color:currentColor}
.evBar,.evSource,.evCard>div,.evPreview{display:flex;align-items:center;justify-content:space-between;gap:10px}
.evSource,.evTools,.evCard>div,.evPreview{color:var(--soft);font-size:14px}
.evSource{margin-top:12px}
.evSource .olRow{flex:1;margin:0}
.evSource .olRow button{min-height:36px}
.evTools{margin:12px 0 9px}
.evBar button,.evLinks button{background:#133837;border:1px solid #456a63;min-height:36px;color:var(--sea);padding:5px 12px;font-size:14px}
.evLinks button,#evPeer{border-color:#756242;background:#302e25;color:var(--gold)}
.evTable{width:100%;border-spacing:0;table-layout:fixed;border:1px solid #365852;border-radius:10px;overflow:hidden;text-align:center}
.evTable th,.evTable td{padding:0;font-weight:400;line-height:1.35}
.evTable :is(td,th)+:is(td,th){border-left:1px solid #31524e}
.evTable tbody :is(td,th){border-top:1px solid #31524e}
.evTable th:first-child{width:16%}
.evTable button{padding:5px 0;width:100%;min-height:44px;border-radius:0;white-space:normal;line-height:1.3}
.evTable thead{background:#0e3030;color:#b5e2d7}
.evTable svg{margin-right:7px;vertical-align:-3px}
.evTable td{color:var(--light);padding:4px 2px;overflow-wrap:anywhere}
.evTable tr[data-reading="主读"]{background:#194742}
.evTable tr[data-reading="参照"]{background:#302f26}
.evTable [data-reading="主读"] button{color:#a1efdc}
.evTable [data-reading="参照"] button{color:#f6d49a}
.evTable small{color:inherit;font-size:13px}
.evTable small::before{content:' · '}
.evLinks #olFamily{margin:0}
.evLinks #olFamily:hover,.evLinks #evOutline:hover{background:#484133}
.evTable [aria-pressed=false] svg,.evUnknown,.evHidden{color:#aec5c1;font-size:14px}
.evHidden{border-bottom:1px dashed currentColor}
#sixPanel .evTable button:focus-visible{outline-offset:-3px}
.evPair{margin:16px 0 10px}
.evBar h3{font:600 18px/1.5 var(--serif)}
.evPair h3{color:var(--gold)}
.evCards{margin-bottom:16px}
.evCard{border-left:3px solid #7fcebb;background:#123733;border-radius:6px;padding:12px 15px}
.evCard+.evCard{border-color:#d4b77a;background:#152f2f}
.evCard b{font-size:16px;font-weight:500;color:var(--sea)}
.evCard+.evCard b,#evMark{color:var(--gold)}
.evCard p{margin-top:6px}
.evQuiz{margin-bottom:15px}
.evQuiz small{color:var(--sea);font:500 14px/1.6 sans-serif;margin-right:10px;display:inline-block}
#evMark{white-space:nowrap;font-weight:500}
#evReason{color:var(--soft)}
.evLinks{gap:8px}
.evPreview #olTogether{margin:0}
#outlineView button{scroll-margin-top:86px}
@media(max-width:620px){
 #evBack{grid-column:2;grid-row:1/3;padding:9px}
 .evCards{grid-template-columns:1fr;gap:8px}
 .evTopics .olRow button{font-size:16px}
 .evBar h3{font-size:16px}
 .evTable{font-size:14px}
 .evTable th:first-child{width:17%}
 .evTable button{min-height:46px}
 .evTable small{font-size:12px;display:block}
 .evTable small::before{content:none}
 .evTable svg{display:block;margin:0 auto 2px;height:15px}
 .evCard{padding:10px 12px}
 .evTools,.evHidden,.evUnknown{font-size:13px}
 .evTools,.evSource{margin-top:9px}
 .evSource>span{width:2em;line-height:1.25}
 .evSource,.evBar{gap:6px}
 .evBar button,.evLinks button{padding-inline:8px;min-height:39px}
 .evPreview{display:block}
 .evLinks{margin-top:7px}
}
@media(max-width:475px){
 .evFour{display:inline-block;max-width:2.15em;vertical-align:middle}
}
@media(max-width:365px){
 .evTable{font-size:13px}
 .evTable th:first-child{width:16%}
 .evTable td{padding-inline:1px}
 .evTable button{font-size:13px}
 .evSource .olRow button{font-size:13px}
}
`
