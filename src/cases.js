import {studySources} from './study.js'
export const citations={
 sleepBoth:[studySources.sleepBoth.locator,studySources.sleepBoth.url],
 stomach:['北京市中医药管理局 · 反流病的中医病机举例','https://zyj.beijing.gov.cn/sy/wxxw/201912/t20191219_1322641.html'],
 belch:['烟台市政府 · 脾胃虚弱，胃气上逆段','https://www.yantai.gov.cn/art/2024/3/29/art_92362_3178586.html'],
 warming:['北京市中医药管理局 · 五更泻中的脾肾阳虚段','https://zyj.beijing.gov.cn/sy/whkp/202101/t20210125_2232358.html'],
 fire:['北京市中医药管理局 · 鼓楼医院春季咳嗽科普，木火刑金段','https://zyj.beijing.gov.cn/sy/whkp/202004/t20200408_1798084.html'],
 liver:['北京市中医药管理局 · 五更泻文中肝郁脾虚段','https://zyj.beijing.gov.cn/sy/whkp/202101/t20210125_2232358.html'],
 spleen:['北京中医药大学 · 逍遥散，证治机理段','https://tcmculture.bucm.edu.cn/zyywhkp/yxsbj/80624.htm'],
 heart:['北京市中医药管理局 · 失眠，心肾不交病机分析','https://zyj.beijing.gov.cn/ylfw/ysbj/201912/t20191223_1412935.html'],
 kidney:['北京市卫健委 · 更年期科普，心肾不交段','https://wjw.beijing.gov.cn/bmfw_20143/jkzs/jksh/202504/t20250422_4071672.html'],
 lung:['北京市中医药管理局 · 咳嗽，外感与内伤段','https://zyj.beijing.gov.cn/sy/whkp/202312/t20231214_3500799.html'],
 qi:['河南中医药大学 · 肺的宣发肃降','https://zjcxzx.hactcm.edu.cn/info/1035/1918.htm']
}
export const lessons={
 heartSpleen:{title:'心脾两虚',targets:['heart','spleen'],colors:['#ff8b75','#ffc570'],sources:['sleepBoth'],channels:['HT','SP'],
 normal:['心脾协调','金色和红色弧线分别标出脾与心的观察区域。只作中医理论对照。'],
 steps:[
 ['脾气亏虚','先看脾侧的金色弧线缩短，提示本例所谈的脾气不足。'],
 ['心血不足','再看心侧的红色弧线收短。两个区域依次强调，不代表发病次序。'],
 ['营失濡养','心侧光圈提示本课的观察重点。资料从营阴不足解释睡不实、易醒等表现。']]},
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
,
 stomachCase:{title:'胃气上逆',targets:['digestive'],colors:['#f1b36e'],sources:['stomach','belch'],channels:['ST'],
 normal:['胃气和降','蓝线向下表示和降。胃与食管作为方位参照，箭头没有测量胃内容物。'],
 steps:[
 ['胃失和降','先看下行箭头缩短，提示和降失常。这里选取反流相关资料中的一种解释。'],
 ['胃气上逆','橙色箭头由胃脘向上展开。注意与肺气上逆的起始区域区别。'],
 ['嗳气举例','上方光圈提示嗳气这一表现。不能据此判断是否患有胃食管反流病。']]},
 yangCase:{title:'脾肾阳虚',targets:['spleen','kidneys'],colors:['#ffc570','#80baff'],sources:['warming'],channels:['SP','KI'],
 normal:['温煦与运化','暖色弧线联系肾与脾的方位，扇形箭头表示脾的运化功能。'],
 steps:[
 ['温煦不足','以五更泻资料为例。由下向上的暖色弧线缩短，表达温煦不足。'],
 ['运化失常','脾侧箭头收短，示意中医所说的运化失常。'],
 ['脘腹冷痛','光圈标出脘腹观察区域。冷痛可出现在这一理论描述中，单凭冷痛不能定证。']]},
 fireCase:{title:'肝火犯肺',targets:['liver','lungs'],colors:['#79c79c','#7fcdde'],sources:['fire','lung'],channels:['LR','LU'],
 normal:['疏泄与肃降','绿色弧线表示肝的疏泄，蓝色箭头表示肺的肃降。可暂停比较两种方向。'],
 steps:[
 ['郁久化火','选取情志不遂、肝失条达这一例。肝侧光圈表示本步的观察重点。'],
 ['肝火犯肺','橙线联系肝与肺的方位，提示传统理论中的木火刑金。'],
 ['肺失肃降','蓝线收短，上行箭头提示气逆。对照肺气上逆一课，比较咳嗽的不同理论解释。']]}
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
 '<div class="routeBar bottom">'+l.channels.map(code=>'<button data-channel="'+code+'">查看 '+code+' 经脉 →</button>').join('')+(id==='reverse'?'<button data-go="cough">咳嗽辨析 →</button>':id==='stomachCase'?'<button data-go="reflux">反流资料 →</button>':'')+'</div>'+
 '<button class="atlasLink related" data-graph="'+id+'">查看关联知识图谱 →</button>'+
 '<p class="note">顺序用于分步讲解，不表示实际病程。脏腑与同名器官含义不同，动画不模拟生理流量。</p>'
}
export function caseInfo(id){
 return '<p>本课按中医理论选取一种解释，用色彩、箭头与分段时间辅助讲解。结构轮廓、线条位置和时长均为示意，未模拟个体病情。资料及标注待审。</p>'+lessons[id].sources.map(k=>'<article><a target="_blank" rel="noreferrer" href="'+citations[k][1]+'">'+citations[k][0]+'</a></article>').join('')
}
