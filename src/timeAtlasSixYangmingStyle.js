// Prompt: prompts/six-yangming.prompt.md

export const yangmingStyle=`
.ymBoards,.ymCompare{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.ymScene{text-align:center;grid-template-rows:auto 1fr auto}
.ymActive{background:#133a37;border-color:#91d8c1}
.ymScene b small{margin-left:6px;color:#a8d9ce}
.ymPicture{display:grid;place-content:center;justify-items:center;min-height:116px;gap:2px}
.ymPicture svg{height:86px;width:106px}
.ymPicture strong,.ymDrawing strong,.ymFrames h3,.ymNode strong{color:var(--gold);font:600 23px/1.25 var(--serif)}
.ymDrawing{display:grid;grid-template-columns:auto auto auto;align-items:center;justify-content:center;column-gap:17px;min-height:108px}
.ymDrawing svg{grid-row:1/3;grid-column:1;width:116px;fill:none;stroke:var(--gold);stroke-width:7}
.ymDrawing div,.ymDrawing small{grid-column:2;white-space:nowrap}
.ymDrawing div span{margin-left:5px}
.ymDrawing strong{grid-column:3;grid-row:1/3}
.ymIdea{align-content:space-between}
.ymIdea p{text-align:center;align-self:center}
.ymFrames .wmPair button{flex:auto;white-space:nowrap}
.ymFrames h3{font-size:21px}
.ymRecord{display:grid;grid-template-columns:auto 1fr 1fr;gap:8px;align-items:center;padding:11px 12px;border-radius:8px;background:#0b2729}
.ymCell{display:flex;align-items:center;justify-content:center;gap:5px}
.ymCell>span:first-child{color:#b4d0c9}
.ymCell i{width:18px;height:18px;border-radius:50%;border:2px solid var(--gold)}
.ymFull{background:var(--gold)}
.ymChain{display:grid;grid-template-columns:1fr minmax(14px,6%) 1fr minmax(14px,6%) 1fr;align-items:center}
.ymNode{display:grid;grid-template-rows:1fr auto;align-items:center;gap:4px;align-self:stretch;text-align:center;padding:7px;background:#173d3a;border:1px solid #4f7770;border-radius:9px}
.ymNode>span,.ymNode>small{font-size:14px;line-height:1.4}
.ymNode button{font-size:14px;min-height:34px;padding:3px}
.ymMissing{border-style:dashed;background:transparent}
.ymLine{height:1px;background:#8cd8c3;position:relative}
.ymLine:before,.ymLine:after{content:"";width:5px;height:5px;border-radius:50%;background:#94e6cd;position:absolute;top:-2px}
.ymLine:before{left:0}
.ymLine:after{right:0}
.ymRelations{display:grid;grid-template-columns:1fr 1fr;text-align:center;color:var(--sea);font-size:14px}
.ymRelations:empty{display:none}
#ymEdge1{grid-column:2}
.ymTheory p{text-align:center}
@media(max-width:620px){
 .ymBoards,.ymCompare{grid-template-columns:1fr;gap:7px}
 .ymScene{grid-template-columns:68px 1fr;text-align:left;gap:3px 7px;align-items:center}
 .ymScene .wmBar{grid-column:1/-1;gap:4px}
 .ymPicture{grid-column:1;grid-row:2/4;min-height:68px}
 .ymPicture svg{width:58px;height:46px}
 .ymPicture strong{font-size:17px}
 .ymScene>span,.ymScene>small{grid-column:2;grid-row:2/4;line-height:1.55}
 .ymIdea{gap:12px}
 .ymDrawing{column-gap:11px}
 .ymDrawing svg{width:102px}
 .ymFrames .wmPair button{padding-inline:6px}
 .ymNode{padding:5px 2px}
 .ymNode>span,.ymNode>small{font-size:13px}
}
`
