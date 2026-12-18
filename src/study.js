// Each formula uses the ingredient names in one composition list. A separate
// commentary may use different names. Never merge those names for comparison.
export const studySources={
 SJ:{locator:'厦门大学朝花夕拾标本社 · 四君子汤，组方及方解',url:'https://zhxss.xmu.edu.cn/info/1594/2767.htm'},
 SJroles:{locator:'中国微生态学杂志 2023 年第 12 期 · 讨论中的四君子汤方解，君臣佐分工',url:'https://cjm.dmu.edu.cn/data/article/zgwstxzz/preview/pdf/12-19-WANGXiaoxia.pdf#page=4'},
 XYroles:{locator:'厦门大学朝花夕拾标本社 · 逍遥散，方论及异名对照',url:'https://zhxss.xmu.edu.cn/info/1594/2887.htm'},
 sleepBoth:{locator:'北京市中医药管理局 · 失眠，虚证中的心脾两虚和心肾不交',url:'https://zyj.beijing.gov.cn/ylfw/ysbj/201912/t20191223_1412935.html'}
}
export const formulas={
 sjzt:{name:'四君子汤',theme:'益气健脾',source:'SJ',notes:['SJroles'],
   edition:'依厦大组方栏列甘草。君、臣、佐参照期刊方解，使药据厦大方解。',
   roles:{人参:'君 · 补气',白术:'臣 · 健脾',茯苓:'佐 · 渗湿',gc:'使 · 调和'},
   groups:[
     {ids:['人参','白术'],title:'人参与白术',text:'从补气看健脾。人参居君位，白术以健脾、燥湿为辅，承接脾的运化这一主题。'},
     {ids:['白术','茯苓'],title:'苓术相配',text:'白术侧重燥湿，茯苓侧重渗湿。两味都围绕健脾展开，可以对照臣药与佐药的分工。'},
     {ids:['gc','人参','白术','茯苓'],title:'甘草与全方',text:'方解将甘草放在使药的位置，取调和诸药之意。回看前三味，分清补气、健脾和渗湿。'}
   ]},
 xys:{name:'逍遥散',theme:'疏肝 · 养血 · 健脾',source:'spleen',notes:['XYroles'],
   edition:'按北中医组成栏列七味，生姜另见用法。厦大方论写白芍、炙甘草，并谈到薄荷和生姜。图中保留两份资料的用词差别。',
   roles:{柴胡:'疏肝',当归:'养血',芍药:'原列药名',白术:'健脾',茯苓:'健脾',gc:'原列药名',薄荷:'疏散'},
   groups:[
     {ids:['柴胡','当归','芍药'],title:'疏与养',text:'厦大方论以柴胡疏肝，配当归、白芍养血柔肝。对照组成栏时，注意这里的“芍药”没有注明白芍。'},
     {ids:['白术','茯苓'],title:'健脾和中',text:'把视线从肝移到脾。方论将白术、茯苓并列，解释为何疏肝养血之外还要讲健脾。'},
     {ids:['薄荷','柴胡'],title:'疏散条达',text:'观察柴胡的疏肝和薄荷的辅助疏散。厦大方论还提到生姜，北中医在用法栏另记。'},
     {ids:['gc'],title:'核对甘草的写法',text:'组成栏列甘草，另一份方论用炙甘草说明调和之意。这里只对读原文，不能据此互换药材。'}
   ]},
 jgt:{name:'桔梗汤',theme:'宣肺 · 利咽',source:'JG',notes:[],
   edition:'按鼓楼中医医院介绍的《伤寒论》桔梗汤列两味。原文按药对解释，本图不另分君臣。',
   roles:{herb:'宣肺利咽',gc:'润肺缓急'},
   groups:[{ids:['herb','gc'],title:'桔梗配甘草',text:'先分看桔梗的宣肺利咽、甘草的润肺缓急，再合看资料中宣肺化痰、利咽止痛的配伍思路。'}]}
}
export function compareFormulas(a,b){
 const one=Object.keys(formulas[a].roles),two=Object.keys(formulas[b].roles)
 return [one.filter(id=>two.includes(id)),one.filter(id=>!two.includes(id)),two.filter(id=>!one.includes(id))]
}

// A branch points to cited edges, not a reversed diagnostic inference.
export const pathways={
 cough:{name:'咳嗽',scope:'外感与内伤举例',summary:'两条线都可讲到肺气上逆。前者从外邪影响肺的宣肃讲起，后者先看肝的疏泄。',
   branches:[
     {id:'reverse',source:'lung',refs:['R09','G60'],cue:'怕冷、流清涕',theme:'外感风寒',via:'肺失宣肃',explain:'以风寒为外感的一例。外邪影响肺的宣发和肃降，气机上逆，资料据此解释咳嗽。'},
     {id:'fireCase',source:'fire',refs:['CASE11','CASE10'],cue:'情绪激动时加重',theme:'郁久化火',via:'肺失肃降',explain:'这条线先谈肝失条达、郁久化火，再看肝火犯肺如何影响肃降，最后归到肺气上逆与咳嗽。'}
   ]},
 loose:{name:'腹泻',scope:'限定在五更泻资料中',summary:'同在黎明发生，资料既谈肝的疏泄，也谈肾阳的温煦。仅凭时间不能选定其中一条。',
   branches:[
     {id:'liverCase',source:'liver',refs:['G53','G51'],cue:'腹痛、肠鸣',theme:'肝失疏泄',via:'脾失健运',explain:'从肝气郁滞讲起。资料用肝气乘脾解释运化受影响，水谷不化，可伴腹痛、肠鸣和腹泻。'},
     {id:'yangCase',source:'warming',refs:['PATH1','CASE6'],cue:'脘腹冷痛',theme:'温煦不足',via:'运化失常',explain:'从肾阳不足、不能温煦脾阳讲起，再看水湿运化失常。文章还以脘腹冷痛说明温煦不足。'}
   ]},
 sleepless:{name:'失眠',scope:'虚证篇的两个例子',summary:'两条线都讨论睡眠。一个从心肾上下失调解释，另一个从心脾气血不足解释。伴随表现可能重叠。',
   branches:[
     {id:'heartCase',source:'sleepBoth',refs:['G57','G56'],cue:'难入睡、心烦',theme:'肾阴不足',via:'水火失济',explain:'本例从肾阴不足与心火偏盛讲起。上下不能相济，原文据此解释夜间难以入睡。'},
     {id:'heartSpleen',source:'sleepBoth',refs:['PATH2','PATH3'],cue:'易醒、乏力',theme:'心血脾气不足',via:'营失濡养',explain:'本例先谈心血不足、脾气亏虚，再谈营阴不足、阳不入阴。文中描述睡不实，醒后难以再睡。'}
   ]}
}
// Closed-book exercises check membership in a fixed, named text only.
export function exercise(mode,id,branch=0){
 if(mode==='formula'){
   const f=formulas[id]
   const options=[...new Set(Object.values(formulas).flatMap(item=>Object.keys(item.roles)))].sort()
   return {prompt:'复原'+f.name+'的组成栏',hint:'按本课版本选择全部药名。用法栏另列的材料不计入。',options,correct:Object.keys(f.roles),source:f.source,explain:f.edition}
 }
 const p=pathways[id],b=p.branches[branch]
 return {prompt:p.name+'课中，哪一条路径讲到“'+b.theme+'”？',hint:p.scope+'。按课程内容选择一项。',options:p.branches.map(item=>item.id),correct:[b.id],source:b.source,explain:b.explain}
}
export function checkExercise({correct},selected){
 return {missing:correct.filter(id=>!selected.includes(id)),extra:selected.filter(id=>!correct.includes(id))}
}
export function studyQuery(q){
 const f=Object.entries(formulas).find(([,v])=>q.includes(v.name))
 if(f&&/^(请|查看|展示|讲讲)?(桔梗汤|四君子汤|逍遥散)(的|如何|怎么|有哪些)?(君臣佐使|组成|组方|配伍|方解|有哪些药材|组方与配伍)?(图|可视化|分析)?$/.test(q))return ['formula',f[0]]
 if(/^(方剂配伍|方剂组方|君臣佐使|方剂组成)$/.test(q))return ['formula','sjzt']
 const p=Object.entries(pathways).find(([,v])=>q.includes(v.name))
 if(p&&/^(从|推演|分析|查看)?(失眠|咳嗽|腹泻)(的|到|有哪些|有什么)?(多路径|病机|教学|推演|分析|路径|对照|比较)+$/.test(q))return ['pathways',p[0]]
}
