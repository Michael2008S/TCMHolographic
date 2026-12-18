export const citations={
 liver:['北京市中医药管理局 · 五更泻文中肝郁脾虚段','https://zyj.beijing.gov.cn/sy/whkp/202101/t20210125_2232358.html'],
 spleen:['北京中医药大学 · 逍遥散，证治机理段','https://tcmculture.bucm.edu.cn/zyywhkp/yxsbj/80624.htm'],
 heart:['北京市中医药管理局 · 失眠，心肾不交病机分析','https://zyj.beijing.gov.cn/ylfw/ysbj/201912/t20191223_1412935.html'],
 kidney:['北京市卫健委 · 更年期科普，心肾不交段','https://wjw.beijing.gov.cn/bmfw_20143/jkzs/jksh/202504/t20250422_4071672.html'],
 lung:['北京市中医药管理局 · 咳嗽，外感与内伤段','https://zyj.beijing.gov.cn/sy/whkp/202312/t20231214_3500799.html'],
 qi:['河南中医药大学 · 肺的宣发肃降','https://zjcxzx.hactcm.edu.cn/info/1035/1918.htm']
}
export const lessons={
 liverCase:{title:'肝郁脾虚',targets:['liver','spleen'],colors:['#77e4ac','#ffcb76'],sources:['liver','spleen'],channels:['LR','SP'],
 normal:['疏泄与运化','绿线舒展、金线向外展开，分别提示肝的疏泄与脾的运化。'],
 steps:[
 ['肝失疏泄','从肝的疏泄功能切入。绿线逐渐缩短、回旋，用来表达气机不畅。'],
 ['肝脾失调','中医用木不疏土等说法描述这组关系。琥珀色弧线提示由肝及脾的理论联系。'],
 ['脾失健运','观察脾侧的短箭头。五更泻资料中可见腹痛、腹泻等描述，单个表现不能确定证候。']]},
 reverse:{title:'肺气上逆',targets:['lungs','airway'],colors:['#7ce6d6','#ffcb87'],sources:['lung','qi'],channels:['LU'],
 normal:['肺气肃降','双侧蓝色箭头向下、向内，表示肺气肃降。这里只演示一个方向。'],
 steps:[
 ['宣肃失常','以外邪影响肺的宣发与肃降为例。双侧下行的蓝色箭头逐渐缩短。'],
 ['肺气上逆','橙色箭头转向上方，表示气机上逆。气道仅作位置参照。'],
 ['咳嗽举例','高亮上方的咽喉区域。咳嗽有多种解释，可进入咳嗽辨析对照其他资料。']]},
 heartCase:{title:'心肾不交',targets:['heart','kidneys'],colors:['#ff8b75','#80baff'],sources:['heart','kidney'],channels:['HT','KI'],
 normal:['水火相济','蓝线由下向上、红线由上向下，对照肾水上济与心火下行的理论。'],
 steps:[
 ['肾水不足','以肾阴不足为例。观察蓝色上行线逐渐缩短，表示上济不足。'],
 ['水火失济','上下两组箭头之间出现空隙，提示心肾失于协调。'],
 ['心神不宁','心侧光晕提示本例的观察重点。文献以失眠、心悸为例，这些表现也可见于其他情况。']]}
}
export const phase=t=>Math.min(2,Math.floor(t*3))
export function stage(id,t,normal){
 const l=lessons[id],i=phase(t)
 return normal?l.normal:l.steps[i]
}
export function simulationPanel(id,normal){
 const l=lessons[id]
 return '<div class="caseTabs">'+Object.entries(lessons).map(([key,item])=>'<button data-case="'+key+'" aria-pressed="'+(id===key)+'">'+item.title+'</button>').join('')+'</div>'+
 '<div class="lessonMode"><button data-normal="0" aria-pressed="'+!normal+'">病机推演</button><button data-normal="1" aria-pressed="'+normal+'">常态对照</button></div>'+
 '<div class="steps">'+(normal?[l.normal]:l.steps).map(([title,desc],i)=>'<button data-stage="'+i+'"><small>0'+(i+1)+'</small><span><b>'+title+'</b><span>'+desc+'</span></span></button>').join('')+'</div>'+
 '<div class="routeBar bottom">'+l.channels.map(code=>'<button data-channel="'+code+'">查看 '+code+' 经脉 →</button>').join('')+(id==='reverse'?'<button data-go="cough">咳嗽辨析 →</button>':'')+'</div>'+
 '<button class="atlasLink related" data-graph="'+id+'">查看关联知识图谱 →</button>'+
 '<p class="note">顺序用于分步讲解，不表示实际病程。脏腑与同名器官含义不同，动画不模拟生理流量。</p>'
}
export function caseInfo(id){
 return '<p>本课按中医理论选取一种解释，用色彩、箭头与分段时间辅助讲解。结构轮廓、线条位置和时长均为示意，未模拟个体病情。资料及标注待审。</p>'+lessons[id].sources.map(k=>'<article><a target="_blank" rel="noreferrer" href="'+citations[k][1]+'">'+citations[k][0]+'</a></article>').join('')
}
