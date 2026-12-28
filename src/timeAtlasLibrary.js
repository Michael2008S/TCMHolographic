// Only the catalogue is needed before the first request. A bare topic maps
// to a local lesson. A sentence containing the topic is never a command.
export const shelves=[
 {version:25,name:'两册联读',words:{'原位返回':{},'同题联读':{},'图50对读':{tab:2},'两册图50':{tab:2}},from:[19,20,15,24],teachers:{water:{tab:2,volume:1},R24:{tab:2,volume:1},R26:{channel:0,shu:1,side:0,layer:1}}},
 {version:26,name:'取象与九种藏象线索',words:{'九种取象':{},'取象比类':{},'肺的三种配法':{tab:1},'木与肝':{tab:2},'取象的边界':{tab:3},'藏象的九种线索':{}},from:[13,20],teachers:{variants:{tab:1},methods:{},R09:{tab:2},R19:{tab:1},R20:{clue:5},R32:{tab:3},R33:{tab:3,limit:1}}},
 {version:27,name:'脏气法时与五行休王',words:{'脏气法时':{},'五行休王':{source:1},'五行旺相休囚死':{source:1},'肝与四时三例':{tab:1},'法时与休王':{}},from:[20],teachers:{R12:{tab:1},R13:{}}},
 {version:28,name:'气化、营卫与精血津液',words:{'四种气化':{tab:1},'营卫分布':{tab:2,ask:1},'精血关系':{tab:3,pair:3},'气机与气化':{term:3},'气与炁':{},'津血':{tab:3,pair:2}},from:[14,15],teachers:{qi:{},blood:{tab:3},fluids:{tab:3,pair:2},jing:{tab:3,pair:0},substances:{tab:1}}},
 {version:29,name:'脏腑协作与水液分路',words:{'三条出路':{},'图50反查':{},'胃气七义':{tab:2},'脉有胃气':{tab:2,meaning:4},'肺与大肠':{tab:3},'六腑传化':{tab:3,pair:2},'升降三对':{tab:4}},from:[13,14,15,17],teachers:{Q21:{tab:3,pair:3},stomach:{tab:2},water:{},lungs:{tab:1},pair:{tab:3},R24:{route:7,at:0,notes:1},R27:{tab:4},R39:{tab:1,object:0}}},
 {version:30,name:'面、舌、眼、掌的不同图式',words:{'面舌眼掌':{},'舌的分区':{tab:1},'五轮':{tab:2},'右眼八卦':{tab:3},'八廓':{tab:3,gloss:1},'五轮八廓':{tab:2},'掌八卦':{tab:4}},from:[13,23],teachers:{D12:{tab:2},Q11:{}}},
 {version:31,name:'爻位关系与医理类比',words:{'爻位关系':{},'爻位三才':{},'承乘与比':{rule:2},'萃卦的邻爻':{tab:1},'中正与相应':{rule:1},'医易解经':{tab:3}},from:[17,21],teachers:{Q27:{rule:1},R01:{tab:1,lessonCase:2},R02:{tab:1,lessonCase:3},R03:{},R04:{tab:1,lessonCase:4},R05:{rule:3},R06:{tab:1},R10:{tab:2},R23:{tab:2,example:1},R34:{tab:1,lessonCase:1}}},
 {version:32,name:'太极分层与时间尺度',words:{'太极分层':{},'月相与月序':{scale:1},'四象与四时':{scale:3,spoke:6},'脾土配时':{tab:1},'四季之末':{tab:1,earth:2,spoke:4},'同温两读':{tab:2},'格拒和转化':{tab:3}},from:[21,20],teachers:{R04:{scale:3,spoke:3},R28:{tab:2},R30:{},Q24:{tab:1}}},
 {version:33,name:'五行生克的条件与互藏',words:{'二十脏对':{tab:1},'五行生克的条件':{tab:2},'过生和不生':{tab:2,sample:1},'五行反生':{tab:2,trial:2,sample:3},'纳音表':{tab:3},'纳音五行':{tab:3}},from:[20,13],teachers:{variants:{},M1:{organ:0},M2:{organ:1},M3:{organ:2},M4:{organ:3},M5:{organ:4,inner:0},R14:{tab:2},R35:{tab:2,trial:1},R40:{},mutual:{}}},
 {version:34,name:'形神、五志与气机',words:{'听钟的六步':{},'记忆与魄志':{tab:1},'定魂还是定魄':{tab:1,firstIssue:4,otherIssue:3},'意起与意藏':{tab:1,firstIssue:1},'思的两义':{tab:1,moment:3},'五志与气机':{tab:2},'五脏与胆的神名':{tab:3,reference:3}},from:[16,13],teachers:{thinking:{},mind:{tab:2},R29:{tab:1},R37:{tab:1,firstIssue:4,otherIssue:3},F05:{tab:3},F08:{tab:1,firstIssue:1},F14:{tab:1,firstIssue:3},D13:{tab:2},spirit:{tab:3,reference:1}}},
 {version:35,name:'肾精、命门与冲任',words:{'命门三义':{},'命门图':{},'命门穴':{layer:1},'内景命门':{layer:2},'君火与相火':{tab:1,fire:1},'少火与壮火':{tab:1},'精髓脑':{tab:2},'天癸与冲任':{tab:2,branch:2},'七序与八序':{tab:3}},from:[13,17,18],teachers:{jingx3:{tab:2,branch:0,nodeNo:0},jingx4:{tab:2,branch:0,nodeNo:2},jing:{tab:2,branch:0},F15:{tab:2},Z5:{}}},
 {version:36,name:'经络溯源、属络与分层',words:{'经络溯源':{},'点线相合':{account:2},'肺经支脉':{tab:1,excerpt:2},'起于中焦':{tab:1,excerpt:1},'经文分段':{tab:1},'属络与别络':{tab:2,layer:2},'心经络小肠':{tab:2,channel:4,layer:2},'奇经依据':{tab:3}},from:[18,19],teachers:{pair:{tab:2,layer:2},LU10:{tab:1},HT9:{tab:1,channel:4},SI1:{tab:1,channel:5}}},
 {version:37,name:'穴名、经水与三种顺序',words:{'同穴三序':{},'六十穴反查':{catalog:1},'鱼际的三种顺序':{},'经水与时辰':{tab:1},'胆配甲子':{tab:1,channel:10,readRing:2},'穴名三类':{tab:2},'通谷辨名':{tab:3},'窍阴辨名':{tab:3,duet:1},'水泉与涌泉':{tab:3,duet:2},'血海与冲脉':{tab:3,duet:3}},from:[18,19,20,25,36],teachers:{R26:{},R31:{tab:1,channel:10,readRing:2}}},
 {version:38,name:'四诊观察与脉象辨词',words:{'四诊分项':{},'听到与问到':{tab:1},'脉象辨词':{tab:2},'脉象九方面':{tab:2},'滑与涩':{tab:2,dimension:4},'结促代':{tab:2,dimension:8},'濡与弱':{tab:3},'相兼脉':{tab:3,mixed:3}},from:[23,13,30],teachers:{Q11:{}}},
 {version:39,name:'体质、病邪与证的演变',words:{'甲乙三时':{},'图65体质与证':{tab:1},'病势与质势':{tab:2},'六淫兼夹':{tab:3,causeMode:1},'痰瘀的形成':{tab:3,causeMode:2},'阳水与阴水':{tab:4},'提壶揭盖':{tab:4,waterMode:1}},from:[22,23,15],teachers:{R15:{tab:1},R16:{tab:2},Q09:{tab:3,causeMode:2},R25:{tab:4,waterMode:1}}},
 {version:40,name:'传变、辨机与治则',words:{'病位与病性':{},'传与变':{},'六经病':{tab:1},'卫气营血传变':{tab:1,frame:1},'三焦传变':{tab:1,frame:2},'辨机回放':{tab:2},'七例病机':{tab:3},'标本缓急':{tab:4},'正治与反治':{tab:4,rule:1},'三因制宜':{tab:4,rule:5}},from:[23,22,17,21,39],teachers:{R36:{tab:1,frame:2}}},
 {version:41,name:'五脏所藏五行之药与诸象合参',words:{'五脏所藏五行之药':{},'五脏之土药':{},'五脏之水药':{chartNo:1},'五脏之火药':{chartNo:2},'五脏之木药':{chartNo:3},'五脏之金药':{chartNo:4},'山药两册对读':{tab:1},'紫苏与紫苏叶':{tab:2},'诸象合参':{tab:3}},from:[24,20,33,26],teachers:{R17:{tab:3},R18:{tab:1},R32:{tab:3,trial:1},R33:{tab:3,trial:2}}},
 {version:42,name:'跨章方意与多种配伍读法',words:{'跨册同方':{},'桂枝汤两册对读':{},'太极丸两册对读':{pair:1},'麻黄附子细辛汤对读':{pair:0},'九幅散图':{tab:1},'八图节选':{tab:2},'砂仁在三图':{tab:1,fragment:5},'方中两个降':{tab:2,chart:7,spot:2},'象会阵象对读':{tab:3,lens:4},'从取象到方解':{tab:4}},from:[24,15,20,25,29,40,41],teachers:{R05:{},lungs:{tab:1,fragment:2},R32:{tab:4,stopNo:3}}},
 {version:43,name:'证候的前景与背景',words:{'显候与隐候':{},'总候与分候':{tab:1},'内候与外候':{tab:1},'撤去物候':{leaf:0},'证候盲比':{tab:2}},from:[39,23,38,40],teachers:{R15:{tab:1},R16:{tab:1},R28:{},Q11:{tab:2}}},
 {version:44,name:'从识象到法象',words:{'人为拟象':{tab:1},'形象与征象':{},'艮取山和止':{material:1,question:2},'道简理详':{tab:2},'拟象与法象':{tab:1}},from:[26,31,37,41],teachers:{methods:{},R08:{material:1,question:2},R09:{question:2},R32:{tab:2},R33:{material:2},R38:{tab:2,argument:1}}},
 {version:45,name:'一气、本态与聚态',words:{'本态与聚态':{},'功能态':{tab:0,aspect:2},'气滞与血瘀':{tab:1},'陷的两路':{tab:2,word:2},'肝郁例':{tab:3}},from:[28,14,39,22,40],teachers:{qi:{},qix4:{tab:2},qix5:{tab:0,aspect:1},blood:{tab:1},fluids:{tab:1,object:1},Q09:{tab:1}}},
 {version:46,name:'肝升、脾升与中焦',words:{'肝升与脾升':{},'升清与升举':{subject:1},'脾虚生湿与湿困脾土':{tab:2},'中焦为轴':{tab:1}},from:[13,29,33,44,45],teachers:{R11:{},circle:{tab:1,mode:1},Q13:{tab:1},Q22:{tab:2},R35:{tab:2},F01:{},F06:{subject:1},R27:{tab:1}}},
 {version:47,name:'一份血，几种分工',words:{'血的五种分工':{},'心主血脉三条件':{tab:1},'脾生血与统血':{job:4},'朝百脉的朝':{job:3}},from:[13,14,28,33,45,46],teachers:{bloodRoles:{},blood:{},F02:{job:1},F04:{tab:1},F07:{job:2},F12:{job:3}}},
 {version:48,name:'肺司呼吸与肾纳气',words:{'肺与肾怎样分工':{},'摄纳肺气':{breath:3},'肺为气之主肾为气之根':{breath:3,root:1},'图51与纳气':{tab:3},'宗气助心':{tab:2}},from:[13,14,15,28,29,35,47],teachers:{Q25:{},F09:{},F17:{breath:3},F16:{tab:1},F12:{tab:2},qi:{breath:2},lungs:{},waterRoles:{tab:1}}},
]
export const shelfNames=['联读','变化','辨析','候与用']
export function topicBook(word){
 for(const {version,name,words} of shelves){
   if(name===word)return {mode:7,version,selection:{}}
   if(Object.hasOwn(words,word))return {mode:7,version,selection:words[word]}
 }
}
export function bookSeminars(id){
 return shelves.filter(s=>Object.hasOwn(s.teachers,id)).map(s=>({mode:7,name:s.name,version:s.version,selection:s.teachers[id]}))
}
export function goDeeper(version,s){
 const options=[]
 for(const item of shelves){
   if(!item.from.includes(version))continue
   let selection={},label=item.name
   if(item.version===25){
     if(version===19){
       if(s.tab===3)continue
       selection={channel:s.channel,shu:s.shu,side:s.side,tab:0}
       label=s.tab===2?'换到本经五输对读':'带着此穴换一层'
     }
     if(version===20){selection={tab:1,organ:s.organ,inner:s.inner};label='查本脏取象的依据'}
     if(version===15){selection={tab:2,volume:1};label='第二册图 50 · 核对图文'}
     if(version===24){selection={tab:2,volume:0};label='换例 · 第一册图 50'}
   }
   if(item.version===26){
     if(s.organ===3){selection={tab:1,basis:version===20&&s.inner===1?2:1};label='肺的配属从何而来'}
     else if(s.organ===0){selection={tab:2};label='从肝回到木的取象'}
     else label='另看九种取象线索'
   }
   if(item.version===27){
     const organ=s.organ??0
     if(organ)selection={tab:2,other:organ-1,season:organ}
     label=organ?'按脏查法时转引':'肝木 · 比较法时和休王'
   }
   if(item.version===28){
     if(version===15){selection={tab:3,pair:2};label='另问津与血'}
     else if(s.tab===2){selection={tab:3,readingNo:s.direction?3:({4:0,2:2,3:1}[s.job]??0)};label='换问生成、运行和固摄'}
     else if(s.tab===1){selection={tab:3,pair:[0,0,1,2,2][s.fluid]};label='读两个概念之间的关系'}
     else if(s.qi>=10&&s.qi<=13){selection={tab:2,kind:s.qi-10};label='保留气名，换问题'}
     else if(s.qi===24)selection={tab:1}
     else if(s.qi===1)selection={tab:2}
   }
   if(item.version===29){
     if(version===15){
       const route=[3,0,2,4,1,5,6,7][s.route],at=s.at+[0,3,4,0,2,0,0,0][s.route]
       selection=route===6&&at===2?{route:3,at:4}:{route,at,notes:Number(route===7)}
       label='保留节点 · 反查图线'
     }else if(version===13){
       selection=s.organ===3&&s.part===0&&s.role===1?{tab:1,object:s.breath}:{tab:3,pair:s.organ}
       label=selection.tab===1?'按表 4 对读宣降':'对读本脏与表里腑'
     }else if(version===17){selection={route:3,at:5};label='换问三焦布散'}
     else{selection={route:3,at:3};label='换问脾的转输'}
   }
   if(item.version===30){
     if(version===13&&s.part===2&&s.aspect===0&&s.organ===0){selection={tab:2};label='从目读五轮'}
     else if(version===13&&s.part===2&&s.aspect===0&&s.organ===1){selection={tab:1,whole:1};label='从舌窍换到分区'}
     else label='另看局部分区示意'
   }
   if(item.version===31){
     if(version===17){selection={tab:2,example:1};label='另读水火类比'}
     else{selection={rule:3};label='对读既济和未济的应'}
   }
   if(item.version===32){
     if(version===20){selection={tab:1};label='另读脾土配时'}
     else if(s.tab===2&&[3,5,2].includes(s.kind)){selection={tab:3,timing:[3,5,2].indexOf(s.kind),side:s.side};label='保留术语 · 比较先后和同时'}
     else if(s.tab===1){selection={scale:3,spoke:[3,6,9,0][s.season]};label='同一季节 · 四正对读'}
   }
   if(item.version===33){
     if(version===20&&s.tab===0){selection={organ:s.organ,inner:s.inner};label='保留本格 · 分读三问'}
     else if(version===13){selection={organ:s.organ,inner:s.organ};label='从本脏的本行开始'}
     else{selection={tab:2};label='换问过生、不生和反生'}
   }
   if(item.version===34){
     if(version===13||s.tab===2){selection={tab:2,organ:version===13?s.organ:s.cell%5};label='同一脏 · 所藏、所应与气机'}
     else if(s.tab===3){selection={moment:s.stepIndex};label='同一步 · 查图 24 依据'}
     else{selection={tab:3,reference:s.tab===1?1:s.form===2?2:0};label='转读心与神的不同所指'}
   }
   if(item.version===35){
     if(version===17&&s.tab===1&&s.addendum){selection={tab:2,branch:3};label='精室的不同所指'}
     else if(version===17&&s.tab===1&&s.item===5||version===18&&s.tab===1&&[0,2].includes(s.vessel)){selection={tab:2,branch:2};label='冲任与女子胞'}
     else if(version===13&&s.organ===4&&s.part===0&&s.role===0){selection={tab:2,branch:0};label='从肾精看两支'}
     else if(version===18&&s.tab===1&&s.vessel===1){selection={layer:1};label='督脉上的命门穴'}
     else label='另读命门三义'
   }
   if(item.version===36){
     if(version===18&&s.tab===1){selection={tab:3,pathNo:s.vessel,focus:s.segment};label='同一奇经 · 查依据'}
     else if(version===18&&s.tab===3&&(s.luo>=12||s.fine)){selection={tab:2,layer:3};label='另看肺经的别络与络穴'}
     else if(version===18&&s.tab>1){
       selection={tab:2,channel:s.channel,layer:[0,0,4,3,5,6][s.tab],side:s.side,section:s.segment};label='保留本经 · 分读层次'
     }else{selection={tab:1,channel:s.channel,side:s.side};label='同一经 · 换看经文节选'}
   }
   if(item.version===37){
     if(version===19&&s.tab===3){selection={tab:2,side:s.side,kind:[0,1,2,2][s.sample],example:[0,0,0,1][s.sample]};label='原例 · 看同类取名'}
     else if(version===19||version===25&&s.tab===0){selection={tab:version===19&&s.tab===2?1:0,channel:s.channel,shu:s.shu,side:s.side};label='留经与角色 · 读三序'}
     else if(version===18&&s.tab!==1&&(s.tab!==3||s.luo<12)||version===36&&[1,2].includes(s.tab)){selection={tab:1,channel:s.channel,side:s.side};label='同经 · 查经水与时辰'}
     else label='另看鱼际的三种顺序'
   }
   if(item.version===38){
     if(version===23&&s.tab===0){selection={clue:s.clue,aspect:[3,6,4,6,5,7,1,8][s.clue]};label='保留记录 · 分开来源'}
     else if(version===30){selection={clue:6,aspect:s.tab===1?2:1};label='另读望色与形态'}
     else if(version===13&&s.organ===1){selection={tab:2};label='换读脉象九方面'}
     else{selection={tab:1};label='另查同一记录的来源'}
   }
   if(item.version===39){
     if(version===15){selection={tab:4};label='对照表 5 · 阳水与阴水'}
     else if(version===23&&s.tab===3){selection={story:s.example+2};label='两份材料 · 试着撤下记录'}
     else if(version===22){
       if(s.tab===1){selection={story:s.sample};label='同一故事 · 加入前后'}
       else if(s.tab===2)selection={tab:3,element:s.evil}
       else if(s.tab===3)selection={tab:3,causeMode:2,product:s.trace}
       else selection={tab:1}
     }
   }
   if(item.version===40){
     if(version===23&&s.tab===3){selection={tab:2,story:s.example,passage:s.branch?s.branch+1:1};label='记录回放 · 同题撤证'}
     else if(version===23&&s.tab===2){selection={tab:2,scope:s.mech};label='用咳嗽两段练习辨机'}
     else if(version===39&&s.tab===0&&s.story>=2){selection={tab:2,story:s.story-2,passage:1};label='同题 · 从分歧点回放'}
     else if(version===17){selection={tab:1,frame:2};label='另读辨证三焦'}
     else if(version===21||version===22){selection={tab:4,rule:version===22?5:s.tab===2&&s.kind===3?1:3};label='另读治则用语'}
   }
   if(item.version===41){
     if((version===20||version===33)&&s.tab===0){selection={chartNo:[3,2,0,4,1][s.inner],organ:s.organ};label='同一格 · 另读第一册的药图'}
     else if(version===24&&s.tab===1){selection={tab:1,material:s.right===1?s.left:s.right,dimension:[0,1,3][s.reveal]};label='固定山药 · 重看七例'}
     else if(version===24&&s.tab===0){selection={tab:3,facet:s.facet};label='同一维度 · 反例与合参'}
     else if(version===26){selection={tab:3,trial:2};label='再看舍去候选的条件'}
     else label='另看图 105 · 山药'
   }
   if(item.version===42){
     if(version===24&&s.tab===3){selection={tab:2,chart:s.chart,spot:s.spot};label='同一图位 · 查节选范围'}
     else if(version===24&&s.tab===4){selection={tab:3,lens:[0,3,4,5][s.reading]};label='同种读法 · 方意对读'}
     else if(version===25&&s.tab===2&&!s.volume){selection={pair:2};label='同方 · 对读第二册图 66'}
     else if(version===15||version===29){selection={tab:1,fragment:2};label='另读图 42 · 三个焦位'}
     else if(version===20){selection={tab:3,lens:3};label='另读方意里的轴与轮'}
     else if(version===40||version===41){selection={tab:4,stopNo:version===40?2:3};label='固定材料 · 从取象到方解'}
     else label='另读桂枝汤两幅图'
   }
   if(item.version===43){
     if(version===39&&s.tab!==0||version===38&&s.tab>1||version===40&&s.tab!==2)continue
     label=version===39&&s.story===1?'保留怕冷 · 逐条撤背景':'换例 · 分清显候与背景'
     if(version===39)selection={prior:s.story===1?s.prior:0}
   }
   if(item.version===44){
     if(version===37&&s.tab!==2||version===41&&s.tab!==3||version===31&&s.tab!==0)continue
     if(version===26&&s.tab===2){selection={question:2,ground:Number(s.trait!==1),bark:Number(s.trait===1)};label='同一棵树 · 识象与法象'}
     if(version===31)selection={material:1}
     if(version===41)selection={tab:2}
   }
   if(item.version===45){
     if(version===22&&s.tab!==3||version===39&&s.tab!==3||version===40&&s.tab!==2)continue
     if(version===28){label='从气化换问本态与聚态';selection=s.tab===0&&s.term===3?{tab:2}:{aspect:Number(s.tab===1)}}
     else if(version===40)selection={tab:3}
     else selection={tab:1,object:Number(version===14?s.fluid>=3:!!s.product||!!s.trace)}
   }
   if(item.version===46){
     if(version===13&&![0,2].includes(s.organ)||version===29&&s.tab<2||version===33&&s.tab!==2||version===44&&s.material!==0)continue
     if(version===29)selection={tab:1,mode:s.tab===4?s.mode:2}
     if(version===13)selection={subject:Number(s.organ===2)}
     if(version===33)selection={tab:2,first:Number(s.trial===1&&s.sample===1)}
     label=version===33?'同图交换脾、湿的先述项':'锁定升 · 核对肝与脾'
   }
   if(item.version===47){
     if(version===13){
       const job=['1.0','0.1','2.1','3.3','2.0'].indexOf(s.organ+'.'+s.role)
       if(s.part!==0||job<0)continue
       selection={job}
     }else if(version===14){
       if(s.tab!==2&&!(s.tab===1&&s.fluid===2))continue
       if(s.tab===2&&!s.direction)selection={job:s.job}
     }else if(version===28&&s.tab!==3||version===33&&s.tab!==1||version===45&&(s.tab!==1||s.object))continue
     if(version===46)selection={job:4}
     label='沿血的分工 · 分别撤据'
   }
   if(item.version===48){
     if(version===13&&![3,4].includes(s.organ)||version===14&&s.qi!==11||version===28&&s.tab!==2||version===47&&s.job!==3)continue
     if(version===29&&s.tab===0){selection={tab:1,route:s.route,at:s.at,notes:s.notes,outlet:s.outlet};label='保留节点 · 肺肾换题'}
     else if(version===15)selection={...options.find(t=>t.version===29).selection,tab:1}
     else if(version===35||version===13&&s.organ===4)selection={breath:3}
     else if(version===47)selection={tab:2}
     else if(version===14||version===28)selection={breath:2}
   }
   options.push({version:item.version,selection,label})
 }
 return options
}
