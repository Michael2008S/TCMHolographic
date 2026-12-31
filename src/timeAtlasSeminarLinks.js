import {sampleBranch,spotOfBranch} from './timeAtlasStudyFormulaSpots.js'
import {fromList} from './timeAtlasStudyLists.js'
import {waterGap} from './timeAtlasStudyWaterLines.js'
import {fromDuty} from './timeAtlasStudyDuties.js'
// 仅在旧课出现对应问题时推荐下一课。依赖课可以从任一页接续。
const arrivals={
 97:{"46.1":{},"45.2":{},"71.0":{"tab":2},"29.4":{"tab":1},"75.2":{"tab":1}},
 98:{"29.1":{},"48.0":{"tab":1},"69.1":{"object":2},"72.1":{"tab":1},"84.0":{"object":1}},
 99:{"17.0":{},"51.0":{"tab":1},"51.1":{"tab":2},"51.3":{"tab":1},"69.2":{"tab":1}},
 100:{"15.0":{},"29.0":{},"48.1":{},"67.0":{},"69.2":{"tab":1},"88.0":{"tab":1}},
 101:{"14.2":{},"28.3":{},"47.0":{},"47.1":{},"78.1":{"tab":2}},
 102:{"14.0":{},"28.2":{},"45.0":{"tab":1},"48.0":{},"68.1":{"tab":1},"69.1":{"tab":2}},
 103:{"78.0":{},"78.3":{},"81.1":{"tab":1},"50.0":{"tab":1,"group":1},"95.0":{"tab":2},"95.2":{"tab":2}},
 104:{"35.0":{},"37.2":{"tab":2},"85.2":{"tab":1},"17.1":{"tab":1}},
 105:{"35.1":{"tab":1},"50.1":{"ask":1},"82.1":{},"32.0":{}},
 106:{"42.1":{},"94.2":{"tab":1},"96.0":{"tab":1},"96.2":{"tab":2},"35.1":{"tab":1}},
 107:{"35.2":{"tab":1},"48.0":{},"75.0":{"tab":2},"78.0":{},"85.2":{"tab":1},"17.1":{"tab":1}},
 108:{"35.3":{},"35.2":{"tab":1},"78.2":{"tab":1},"85.0":{"tab":1},"86.0":{"tab":2},"32.0":{"tab":2}},
 109:{"26.0":{"tab":1},"26.1":{},"72.1":{"tab":2},"80.1":{},"84.0":{"tab":2}},
 110:{"13.0":{},"30.2":{},"30.3":{"tab":2},"36.2":{"tab":1},"70.0":{"tab":2},"74.2":{}},
 111:{"17.2":{},"29.3":{},"31.0":{"tab":1},"49.0":{},"49.1":{"tab":2,"account":2}},
 112:{"16.0":{},"34.0":{"meaning":2},"34.3":{"tab":1},"77.2":{"tab":1},"17.2":{"tab":2}},
 113:{"16.1":{},"34.2":{},"47.0":{},"77.0":{"tab":1},"77.1":{"tab":2}},
 114:{"20.2":{},"76.0":{},"76.2":{"tab":2},"77.1":{"tab":2},"89.1":{"tab":1},"74.0":{"tab":1}},
 115:{"22.2":{},"57.3":{"tab":2},"87.2":{},"81.1":{"tab":2,"word":2},"90.2":{"tab":1}},
 116:{"22.1":{},"39.1":{},"39.2":{"tab":1},"56.1":{},"56.2":{"tab":1},"87.1":{}},
 117:{"38.2":{},"38.3":{"tab":1},"58.0":{"tab":1},"58.1":{},"58.2":{"tab":2},"58.3":{"tab":2},"71.1":{}},
 118:{"43.1":{"tab":1},"43.2":{},"59.2":{},"89.2":{"tab":2},"90.0":{"tab":1},"90.3":{},"40.0":{}},
 119:{"21.2":{},"32.3":{},"40.4":{"tab":1},"64.3":{"tab":1,"term":2},"81.1":{},"81.2":{}},
 120:{"60.0":{"tab":1},"60.1":{"tab":2},"60.2":{},"84.1":{"tab":2},"90.0":{},"43.2":{}},
 121:{"18.2":{"tab":1},"18.3":{"tab":1,"layer":1},"18.4":{"tab":1,"layer":2},"18.5":{"tab":1,"layer":3},"36.0":{"tab":2},"36.1":{},"36.2":{"tab":1},"53.2":{"tab":2}},
 122:{"19.1":{"tab":1},"25.0":{"tab":1},"37.0":{"tab":1},"37.3":{},"86.1":{},"86.2":{"tab":2}},
 123:{"31.0":{"tab":1},"31.2":{"tab":2},"49.1":{},"52.2":{"caseNo":1},"65.0":{"caseNo":3},"94.1":{"caseNo":5}},
 124:{"32.0":{"tab":1},"54.0":{},"55.0":{},"79.1":{"tab":2},"86.0":{"tab":1,"scale":1}},
 125:{"20.2":{},"32.1":{},"33.2":{"tab":1},"80.1":{"tab":2},"83.2":{"tab":1}},
 126:{"27.0":{"tab":1},"27.1":{"tab":2},"27.2":{"tab":1},"27.3":{},"79.2":{"tab":2},"83.2":{}},
 127:{"24.0":{"tab":1},"41.1":{},"41.3":{},"92.1":{},"93.0":{}},
 128:{"62.0":{},"62.1":{},"62.2":{"tab":2},"92.0":{},"92.1":{"tab":2}},
 129:{"91.0":{},"92.2":{},"93.1":{},"75.0":{"tab":2}},
 130:{"33.0":{},"33.1":{},"41.0":{},"61.1":{"tab":2},"64.3":{"tab":2,"method":2},"91.1":{}},
 131:{"47.0":{},"64.3":{"tab":1},"94.2":{"tab":1},"95.0":{"tab":2},"96.2":{"tab":2}},
 132:{"42.1":{},"69.1":{"tab":1},"72.0":{"tab":1},"87.1":{"tab":1},"94.2":{"tab":2},"96.0":{"tab":2},"96.2":{"tab":2}},
}

// 与课程一同按需加载。传入当前目录，避免在联读包里再复制一份。
export function seminarLinks(shelves,version,s){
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
     if(version===15){selection={tab:2,volume:1};label='第二册图 338 · 核对图文'}
     if(version===24){selection={tab:2,volume:0};label='换例 · 第一册图 338'}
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
       label=selection.tab===1?'按表 383 对读宣降':'对读本脏与表里腑'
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
     else if(s.tab===3){selection={moment:s.stepIndex};label='同一步 · 查图 442 依据'}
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
     if(version===15){selection={tab:4};label='对照表 447 · 阳水与阴水'}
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
     else label='另看图 355 · 山药'
   }
   if(item.version===42){
     if(version===24&&s.tab===3){selection={tab:2,chart:s.chart,spot:s.spot};label='同一图位 · 查节选范围'}
     else if(version===24&&s.tab===4){selection={tab:3,lens:[0,3,4,5][s.reading]};label='同种读法 · 方意对读'}
     else if(version===25&&s.tab===2&&!s.volume){selection={pair:2};label='同方 · 对读第二册图 405'}
     else if(version===15||version===29){selection={tab:1,fragment:2};label='另读图 432 · 三个焦位'}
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
   if(item.version===49){
     if(version===13&&s.organ!==0||version===17&&!(s.tab===2&&[0,2,3].includes(s.officer)||s.tab===1&&s.item===4)||version===20&&s.organ!==0||version===29&&!(s.tab===3&&s.pair===0)||version===37&&s.channel!==10||version===44&&s.tab!==1)continue
     if(version===17&&s.tab===2)selection={person:[2,3,0].indexOf(s.officer),timing:0}
     if(version===37||version===32||version===44)selection={tab:1,period:version===37?1:2}
     label='取决于胆 · 职官与春生'
   }
   if(item.version===50){
     if(version===31&&!(s.tab===0&&[42,21].includes(s.pattern)||s.tab===2&&s.example===1)||version===40&&!(s.tab===3&&s.caseNo===3)||version===48&&s.tab!==0)continue
     if(version===31)selection={tab:1,order:Number(s.tab===0&&s.pattern===21),choice:s.tab===2?s.choice:0}
     if(version===40)selection={below:4}
     label=version===40?'保留肾阴示例 · 对照三路':'心肾 · 换卦与换条件'
   }
   if(item.version===51){
     if(version===17&&s.tab!==0||version===29&&!(s.tab===0||s.tab===3&&s.pair===5)||version===40&&!(s.tab===1&&s.frame===2)||version===48&&s.tab!==1||version===50&&s.tab!==1)continue
     if(version===17&&s.lens>=3)selection={tab:3,context:Number(s.lens===4)}
     else if(version===36||version===17&&s.lens===0)selection={tab:2,passage:1}
     else if(version===40)selection={tab:3,context:1}
     else if(version===50||version===48)selection={passage:1}
     label='复核三焦 · 形、用与枢'
   }
   if(item.version===52){
     if(version===31&&s.tab!==0||version===40&&s.tab!==1||version===51&&s.tab!==2)continue
     if([18,36,37].includes(version)){
       const at=[7,11,3,4,8,0].indexOf(s.channel)
       if(at<0||version===36&&![1,2].includes(s.tab))continue
       selection={at,side:s.side}
     }else if(version===31)selection={at:s.at}
     else if(version===40||version===51)selection={tab:3}
     else if(version===49)selection={tab:1}
     label='图 305 · 另问局部与次序'
   }
   if(item.version===53){
     if(version===36&&s.tab===0)selection={tab:2,kind:0,material:0}
     else if(version===36&&s.tab===2)selection={tab:2,kind:2,material:2}
     else if(version===44)selection={tab:1}
     else if(version===52&&s.at!==5||[18,36,37].includes(version)&&s.channel!==0)continue
     else selection={side:s.side,source:version===36&&s.excerpt!==0?1:0}
     label='肺经例 · 感、见与解释'
   }
   if(item.version===54){
     if(version===13&&s.organ!==3||version===28&&s.tab!==2||version===29&&s.tab!==1||version===48&&s.tab!==0)continue
     if(version===13)selection={tab:1,role:s.role===4?1:0}
     if(version===28)selection={cycle:2}
     if(version===38)selection={cycle:1}
     if(version===32&&s.tab===2)selection={tab:2,context:[0,2,1][s.context]}
     label='肺主治节 · 另读图 399'
   }
   if(item.version===55){
     if(version===13)selection={tab:2,organ:s.organ}
     if(version===27)selection=s.season===2?{tab:2,organ:2}:{tab:1,season:s.season-(s.season>2?1:0),caseNo:s.caseNo}
     if(version===21)selection={season:s.season}
     if(version===32&&s.tab===2)selection={lock:1}
     if(version===31)selection={tab:3}
     if(version===46)selection={tab:1}
     if(version===54&&s.tab===0&&s.solar!==24)selection={season:Math.floor(s.solar/6)}
     label=version===13?'保留本脏 · 核对外应':'换视野 · 复查时位'
   }
   if(item.version===56){
     if(version===39&&s.tab>2||version===22&&s.tab>1||version===43&&s.tab!==0)continue
     if(version===39&&s.tab===2)selection={tab:2,tendency:s.tendency}
     else if(version===39)selection={tab:1,story:s.story===1?1:0,prior:s.prior,later:s.later}
     else if(version===43)selection={tab:1,story:1,person:s.person,prior:s.prior}
     else if(version===22)selection={tab:1,story:Number(s.sample===1)}
     label='分清目标、平素与一次记录'
   }
   if(item.version===57){
     if(version===22&&s.tab<2||version===39&&s.tab<3||version===45&&![1,3].includes(s.tab))continue
     if(version===29||version===39&&s.tab===4)selection={tab:2,comparison:2,teapot:version===39?s.teapot:0}
     if(version===28||version===22&&s.tab===2)selection={tab:3}
     if(version===39&&s.tab===3&&s.causeMode===2&&s.product||version===22&&s.tab===3&&s.trace)selection={tab:1,effect:Number((s.product||s.trace)===4)}
     label='反查依据 · 因缘与命名'
   }
   if(item.version===58){
     if(version===23&&s.method!==3||version===29&&!(s.tab===2&&s.meaning===4)||version===38&&s.tab<2||version===54&&s.cycle!==1)continue
     if(version===38&&s.tab===3){
       selection=s.wrist?{tab:2,arm:s.arm+1}:s.mixed<2?{depthWord:s.mixed+1}:{tab:1,phrase:s.mixed+1}
     }else if(version===44)selection={tab:4}
     else if(version!==38)selection={tab:3}
     label='五难 · 哪一项仍未记'
   }
   if(item.version===59){
     if(version===23&&s.tab!==2||version===31&&s.tab!==0||version===36&&![1,2].includes(s.tab)||version===39&&s.tab>2||version===57&&s.tab!==0)continue
     if(version===36)selection={termNo:[3,1,1,3,4,0,0,4,5,2,2,5][s.channel],limb:Number([2,3,6,7,10,11].includes(s.channel))}
     if(version===52)selection={termNo:[4,5,3][s.at%3],limb:Number(s.at<3)}
     if(version===40&&s.tab===1)selection={tab:2,frame:s.frame,readingMode:s.readingMode,timing:Number(s.readingMode!==0)}
     if(version===50)selection={tab:1,termNo:4}
     if(version===51)selection={tab:2,frame:2}
     if(version===23||version===57)selection={tab:1}
     label='同名再问 · 只看材料辨机'
   }
   if(item.version===60){
     if(version===23&&s.tab!==2||version===39&&s.tab!==0||version===40&&s.tab!==2||version===53&&s.tab!==1||version===58&&s.tab!==3||version===59&&s.tab!==1)continue
     if(version===53||version===57)selection={tab:1,question:1}
     if(version===38||version===58||version===43)selection={tab:1,question:2}
     if(version===59)selection={tab:2}
     label='追问采集、回报与观察的时点'
   }
   if(item.version===61){
     if(version===20){
       if(s.tab!==2||s.axis!==2)continue
       selection={taste:[3,4,2,0,1][s.organ]}
       label='保留此味 · 换到引文外层'
     }else if(version===30){
       if(s.tab!==1||s.fromBook||s.whole)continue
       label='同页图 340 下的另一段'
     }else if(version===24&&s.tab>1||version===33&&s.tab!==0||version===41&&s.tab>1||version===44&&s.tab!==2||version===46&&s.tab!==1||version===57&&s.tab!==0)continue
     else if(version===41||version===33)selection={tab:1,taste:2}
     else if(version===44||version===57)selection={tab:2}
   }
   if(item.version===62){
     if(version===24&&s.tab>1||version===31&&s.tab!==0||version===32&&s.tab!==0||version===52&&s.tab!==0||version===61&&s.tab!==1)continue
     if(version===41){
       if(s.tab===2&&s.candidate>=2)selection={part:[4,2,6][s.candidate-2]}
       else if(s.tab===1)selection={tab:1}
       else if(s.tab===3)selection={tab:2}
       else if(s.tab===0&&s.chartNo===2&&s.organ===1)selection={plant:1,part:3}
       else if(s.tab===0&&(s.chartNo!==3||s.organ!==3))continue
     }else if(version===52||version===31)selection={part:s.at}
     else if(version===61&&s.taste===2&&s.sub===0||version===24&&s.tab===1)selection={tab:1}
     label=selection.tab===1?'图 412 · 甘草合参':selection.tab===2?'另读花与子的反例':'对读草木部位与六爻'
   }
   if(item.version===63){
     if(version===24&&s.tab!==0||version===41&&s.tab!==3||version===54&&s.tab!==2||version===59&&s.tab!==3||version===62&&s.tab!==0)continue
     if(version===24||version===41){
       if(s.facet>=10&&s.facet<=12)selection={tab:2,dimension:s.facet-10}
       else if(s.facet===3)selection={tab:1}
       else if(s.facet!==9)continue
     }
     if(version===32){
       if(s.tab!==0||s.scale!==3||s.spoke%3)continue
       selection={tab:1,season:(s.spoke/3+3)%4}
     }
     if(version===55)selection={tab:1,season:s.season}
     if(version===62)selection={sourceNo:4}
     if(version===59)selection={sourceNo:5}
     label=selection.tab===1?'图 434 与 320 · 两种读法':'生成、采集、用时说分读'
   }
   if(item.version===64){
     if(version===21&&s.tab===0&&s.focus!==2||version===24&&s.tab<2||version===32&&s.tab!==3||version===35&&s.tab!==1||version===40&&s.tab!==4||version===44&&s.tab!==1||version===61&&s.tab!==2||version===62&&s.tab!==1)continue
     if(version===42){
       if(s.tab===1&&s.fragment===4)selection={tab:1,part:s.part,passage:s.wordsOn?2:0}
       else if(s.tab===3&&s.lens===1)selection={level:1}
       else continue
     }else if(version===35)selection={tab:1,passage:2}
     else if(version===32||version===40)selection={tab:3}
     else if(version===24)selection={level:s.tab===2?1:2}
     else if(version===50)selection={eye:1}
     label=selection.tab===1?'图 426 · 图位与方名分读':selection.tab===3?'辨格拒与反佐':'由鱼眼重选一条解释'
   }
   if(item.version===65){
     if(version===25&&(s.tab!==2||s.volume)||version===31&&(s.tab!==0||s.rule!==3)||version===44&&s.tab!==1||version===49&&s.tab!==1||version===55&&s.tab!==3||version===59&&s.tab!==3||version===64&&s.tab!==0)continue
     if(version===42){
       if(!(s.tab===0&&s.pair===2||s.tab===1&&s.fragment===8))continue
       selection={tab:1,part:s.part,layer:[0,4,2,7][s.part],volume:s.tab===1?1:0,mask:s.wordsOn?7:0}
     }else if([49,55,59].includes(version))selection={layer:8}
     else if(version===31)selection={layer:1}
     else if(version===64)selection={layer:s.level===0?0:s.level===1?1:6,part:s.level===2?1:0}
     label=version===42?'从本图位反查九应':'读第一册图 338 的九应'
   }
   if(item.version===66){
     if(version===24||version===42){
       if(version===24&&s.tab===3||version===42&&s.tab===2){
         if(s.chart<5)continue
         selection={chart:s.chart,spot:s.spot}
       }else if(version===42&&s.tab===3&&s.lens===3){
         const chart=5+s.example
         selection=s.chart===chart?{chart,spot:s.spot}:{chart,pending:1}
       }else if(version===42&&s.tab===3&&s.lens>=4)selection={tab:2,material:s.lens===4?s.example:0,conditions:Number(s.lens===5)}
       else if(version!==24||s.tab!==4)continue
     }else if(version===29&&s.tab!==4||version===41&&s.tab!==3||version===46&&s.tab!==1||version===60&&s.tab!==1||version===63&&s.tab!==2||version===64&&s.tab!==1||version===65&&s.tab!==1)continue
     else if(version===29||version===46)selection={tab:1,motion:1}
     else if(version===41||version===63)selection={tab:2}
     else if(version===60)selection={tab:3}
     label=selection.tab===3?'试答一则陌生材料':selection.tab===2?'换题 · 象会与运方':'并看三方圆转'
   }
   if(item.version===67){
     if(version===29&&s.tab===3&&s.pair===3)selection={tab:2}
     else if(version===25&&s.tab===2&&s.volume)selection={claim:1}
     else if(version===14&&s.tab===1&&s.fluid>=3)selection=s.fluid===3?{claim:1,route:1,at:3}:{}
     else if(version===29&&s.tab===0||version===48&&s.tab===1||version===15){
       const pos=version===15?options.find(o=>o.version===29).selection:s
       if(!(pos.at===2&&pos.route<=3||pos.at===3&&pos.route===1))continue
       selection={route:pos.route,at:pos.at,claim:Number(pos.at===3)}
     }else continue
     label=selection.tab===2?'传导和呼吸 · 交换主语':'大小肠 · 查主津与主液'
   }
   if(item.version===68){
     if(version===46&&!(s.tab===0&&s.subject===1&&!s.task)||version===29&&s.tab!==0||version===28&&s.tab!==2||version===47&&s.job!==4)continue
     if(version===67||version===29||version===15)selection={water:1}
     if(version===47||version===28)selection={tab:1}
     label=selection.tab?'生化来源 · 水谷与四气':'脾散精 · 核对两条讲法'
   }
   if(item.version===69){
     if(version===29&&!(s.tab===1&&s.object===2||s.tab===0&&s.route===0&&s.at===5&&!s.outlet))continue
     if(version===48&&!(s.tab===1&&s.route===0&&s.at===5&&!s.outlet)||version===28&&!(s.tab===2&&s.kind===3)||version===57&&!(s.tab===2&&s.comparison===2)||version===51&&s.tab>1||version===54&&s.tab!==1||version===67&&!(s.tab===0&&s.route===0&&s.at===5))continue
     if(version===28||version===54)selection={tab:1}
     if(version===51||version===57)selection={tab:2}
     label='从汗孔读到腠理'
   }
   if(item.version===70){
     if(version===20&&!(s.tab===2&&s.axis===13)||version===13&&!(s.part===2&&s.aspect===4)||version===14&&!(s.tab===1&&s.fluid>=3)||version===29&&!(s.tab===0&&s.route===0&&s.at===5&&!s.outlet)||version===47&&s.job!==0)continue
     if(version===20||version===13)selection={fluid:s.organ}
     else if(version===14)selection={tab:2,medium:Number(s.fluid===4)}
     else if(version===67)selection={tab:1}
     else selection={fluid:1}
     label=selection.tab===1?'换一对 · 口津能否独定':'反查五液 · 各段的详略'
   }
   if(item.version===71){
     if(version===29&&s.tab!==2||version===38&&s.tab<2||version===46&&s.tab!==1||version===58&&s.tab!==3||version===59&&s.tab>1||version===66&&(s.tab!==0||s.chart===6))continue
     if(version===29)selection={meaning:s.meaning}
     else if(version===38||version===58)selection={tab:1,arm:s.wrist?s.arm+1:0}
     else if(version===59||version===65||version===66)selection={tab:2,part:version===59?s.termNo:version===65?0:s.chart===5?3:2,other:Number(version===66&&s.chart===5)}
     else selection={meaning:version===46?1:2}
     label=selection.tab===2?'同篇对读 · 顾胃的说法':selection.tab?'保留脉词 · 核四项':'回到胃气七义的外展'
   }
   if(item.version===72){
     if(version===13&&s.organ!==3||version===48&&s.tab===3||version===47&&s.job!==3||version===29&&s.tab!==1||version===54&&s.tab!==1||version===58&&s.tab!==3||version===70&&(s.tab!==0||s.fluid!==1))continue
     if(version===48)selection={strip:s.tab===2?5:s.tab===1?4:s.breath===2?2:1}
     else if(version===47)selection={strip:5}
     else if(version===54||version===58)selection={tab:2,frame:Number(version===54)}
     else if(version===68||version===67)selection={strip:4}
     else if(version===69||version===70)selection={strip:3}
     else if(version===29)selection={strip:[1,4,3][s.object]}
     label=selection.tab===2?'四条常解 · 回看七组材料':'读肺的七组材料 · 分拣纸条'
   }
   if(item.version===73){
     if(version===13&&!(s.part===2&&[1,2].includes(s.aspect))||version===20&&!(s.tab===2&&s.axis===10)||version===17&&!(s.tab===1&&s.item<=2&&!s.addendum||s.tab===2&&s.officer===9)||version===35&&!(s.tab===2&&s.branch===1)||version===47&&!(s.tab===0&&s.job===1)||version===70&&s.tab!==0)continue
     if(version===17||version===35)selection={tab:2}
     else if(version===47)selection={tab:1}
     else if(version===13&&s.aspect===2&&[0,3,4].includes(s.organ))selection={tab:1,site:[2,0,0,1,0][s.organ],organ:s.organ}
     else selection={organ:version===70?s.fluid:s.organ}
     label=selection.tab===2?'作强与伎巧 · 区分引释':selection.tab?'追问所华与受养':'分清所合、所华与应象'
   }
   if(item.version===74){
     if(version===30&&s.tab>2||version===38&&!(s.tab===0&&s.clue===0)||version===23&&!(s.tab===0&&s.method===0)||version===20&&!(s.tab===2&&[3,11].includes(s.axis))||version===70&&s.tab!==1||version===73&&!(s.tab===0&&s.organ===1))continue
     if(version===30)selection=s.tab===0?{sector:s.sector,viewpoint:s.viewpoint}:s.tab===1?{tab:1}:{tab:2,lens:3}
     else if(version===70||version===20&&s.axis===11)selection={tab:1}
     else if(version===23||version===38)selection={field:3}
     label=selection.tab===2?'眼睑 · 回到肉轮':selection.tab?'舌与心 · 三种理由':'面部 · 分区与整面的不同根据'
   }
   if(item.version===75){
     if(version===13&&s.part!==1||version===33&&s.tab!==0||version===46&&s.tab===2||version===50&&s.tab!==2||version===55&&s.tab!==2||version===68&&s.tab!==0)continue
     if(version===46)selection=s.tab?{tab:2}:{organ:s.subject?2:0}
     else if(version===68)selection={organ:2,ask:2}
     else if(version===50)selection={organ:4,ask:2}
     else selection={organ:s.organ}
     label=selection.tab?'肝肺与脾胃 · 分外围与中部':'锁定'+['肝','心','脾','肺','肾'][selection.organ]+' · 问的是本性还是所宜'
   }
   if(item.version===76){
     if(version===34&&s.tab!==2||version===16&&![2,3].includes(s.tab)||version===49&&(s.tab||s.person!==2||!s.office))continue
     if(version===34)selection={emotion:s.organ,mask:s.organ===0?0:2}
     if(version===49)selection={mask:1}
     if(version===16)selection=s.tab===3?{tab:1}:s.cell===4?{tab:2,word:1}:s.cell===2?{tab:1,sense:0}:{emotion:s.cell%5,mask:2}
     label=selection.tab===1?'比较思考与情志':selection.tab===2?'分开志与恐':version===49?'另问五志从何而发':'把用词、所应和气机分开问'
   }
   if(item.version===77){
     if(version===34&&s.tab>1||version===16&&s.tab===0)continue
     if(version===34&&s.tab===1)selection={tab:1,kind:s.firstIssue===4||s.otherIssue===4?2:0}
     else if(version===16&&s.tab!==3)selection={where:s.tab===2&&s.cell===3?1:s.tab===2&&s.cell===4?3:2}
     else selection={where:[0,0,3,1,2,1][s.moment??s.stepIndex]}
     label=selection.tab?'记忆旁注 · 分辨两种说法':'听同一声钟 · '+['听见','随声而动','梦中变化','醒后能述'][selection.where]
   }
   if(item.version===78){
     if(version===35&&s.tab!==2||version===28&&s.tab!==3||version===13&&(s.organ!==4||s.part!==0)||version===48&&s.tab!==0||version===64&&s.tab!==0||version===47&&(s.tab!==0||s.job!==4))continue
     if(version===35)selection=s.branch===4?{axis:s.nodeNo===2?3:2,caseNo:s.nodeNo===1?1:0}:s.branch===1?{tab:1}:{axis:1}
     if(version===28)selection=s.pair===3?{tab:1}:{axis:0}
     if(version===13||version===48)selection={axis:2,caseNo:version===48||s.role===2?1:0}
     if(version===64)selection={axis:3,equal:1}
     if(version===47)selection={tab:1,stage:2}
     label=selection.tab?'从生髓化血再问来源':selection.axis===3?'从归类能否推出相等':'两张卡 · 换问范围、来源和职分'
   }
   if(item.version===79){
     if(version===43&&s.tab!==0||version===27&&s.tab!==1||version===32&&s.tab!==2||version===44&&s.tab!==2||version===54&&s.tab===1||version===55&&s.tab!==1||version===56&&s.tab!==1)continue
     if(version===43)selection={person:s.person,leaf:s.leaf,weather:s.weather,show:s.prior,phase:s.leaf?0:1}
     if(version===27||version===55)selection={tab:2,caseNo:s.caseNo}
     if(version===54)selection=s.tab===2?{tab:1}:{phase:2,when:s.solar===14?1:0}
     if(version===32)selection={phase:1,leaf:0}
     if(version===56)selection={person:s.person,phase:0,show:s.prior}
     label=selection.tab===2?'换三例 · 还可以保留什么':selection.tab?'只凭历表少了什么':'压成一句 · 从三义读记录'
   }
   if(item.version===80){
     if(version===52&&s.tab!==0||version===32&&s.tab!==0||version===20&&s.tab!==0||version===30&&s.tab!==4||version===55&&s.tab>2||version===59&&(s.tab!==0||s.termNo<3||s.use!==0))continue
     if(version===52)selection={tab:2,at:s.at}
     if(version===59)selection={tab:2,at:[2,0,1][s.termNo-3]+(s.limb===0?3:0)}
     if(version===20||version===55&&s.tab===2)selection={tab:1,organ:s.organ,layer:1}
     if(version===30)selection={tab:1,organ:3,layer:1}
     if(version===55&&s.tab<2)selection={phase:2,bits:s.tab===1?1:[1,3,2,0][s.season]}
     label=selection.tab===2?'锁定这一爻 · 换三种列名':selection.tab===1?'同一脏还可怎样取象':'数两画 · 加上位置再读'
   }
   if(item.version===81){
     if(version===21&&(s.tab!==2||s.kind===4)||version===32&&s.tab<2||version===55&&s.tab!==0||version===64&&s.tab!==0)continue
     if(version===21)selection=s.kind===2?{tab:1,first:s.side+1}:s.kind>=3?{tab:2,inside:s.side}:{sign:s.side^s.kind,left:s.kind,right:1-s.kind,cover:0}
     if(version===32&&s.tab===3)selection=s.timing===2?{tab:1,first:s.side+1}:{tab:2,inside:s.side}
     if(version===55)selection={sign:Number(s.season>=2)}
     if(version===64)selection={tab:1,first:0}
     label=selection.tab===1?'只看终幅 · 能倒推先后吗':selection.tab===2?'同一时刻 · 分开里与外':'去掉参照线还剩几种解释'
   }
   if(item.version===82){
     if(version===31&&(s.tab!==1||s.lessonCase<1)||version===44&&s.tab!==2||version===64&&s.tab!==0)continue
     if(version===31)selection=s.lessonCase===2?{tab:1,way:s.detail}:s.lessonCase===3?{method:s.detail===1?0:1}:s.lessonCase===4?{tab:1,stage:3}:{member:1}
     else selection={tab:2,assume:0}
     label=selection.tab===1?'给原画编号再移位':selection.tab?'能否从数推出损益之义':'合看师、比、同人、大有'
   }
   if(item.version===83){
     if(version===33&&s.tab!==2||version===20&&s.tab!==1||version===27&&s.tab!==1||version===46&&s.tab!==2||version===55&&s.tab!==1)continue
     if(version===33&&s.trial===3)selection={tab:1,water:0}
     if(version===33&&s.trial<2)selection={tab:2,chain:s.trial,extra:s.trial?1:Math.min(2,s.sample)}
     if(version===27||version===55)selection={metal:1}
     if(version===46)selection={tab:2,chain:1,extra:1}
     if(version===20)selection={tab:2,chain:2}
     label=selection.tab===1?'成材条件 · 再问金在哪儿':selection.tab===2?'加入第三项 · 能再走一步吗':'保留火和金 · 只换阶段'
   }
   if(item.version===84){
     if(version===53&&s.tab!==1||version===26&&s.tab!==1||version===44&&s.tab!==2||version===51&&s.tab>1||version===60&&s.tab!==2)continue
     if(version===53)selection={scheme:1,card:s.record===1?0:4,ask:3}
     if(version===26)selection={card:1}
     if(version===44)selection={tab:1,point:1}
     if(version===51)selection={card:3,ask:1}
     if(version===60)selection={tab:2,topic:s.method===1?1:0}
     label=selection.tab===2?'药理同名 · 问题也相同吗':selection.tab===1?'作者论辩还缺哪些核验':'保留材料 · 换一种分组'
   }
   if(item.version===85){
     if(version===36&&(s.tab!==3||s.pathNo>2)||version===17&&s.tab!==1||version===18&&(s.tab!==1||s.vessel>2)||version===53&&s.tab!==1)continue
     if(version===36||version===18)selection={vessel:version===36?s.pathNo:s.vessel,focus:version===18?3:1}
     if(version===17)selection=s.addendum?{tab:2}:{tab:1,item:s.item}
     if(version===35)selection=s.tab===2?{vessel:s.branch===2?2:1,focus:1}:{tab:2,kind:1}
     if(version===53)selection={focus:2,subject:1}
     label=selection.tab===1?'奇恒六项各按什么分类':selection.tab===2?'两种精室怎样相参':'同一脉 · 哪一层可画'
   }
   if(item.version===86){
     if(version===37&&!((s.tab===1&&[0,10].includes(s.channel))||(s.tab===3&&s.duet<2))||version===19&&![0,6,10].includes(s.channel)||version===32&&s.tab!==0||version===36&&s.tab!==1||version===53&&s.tab!==1)continue
     if(version===37)selection=s.tab===3?{tab:1,duet:s.duet}:{branch:Number(s.channel===10),ruler:[1,2,0][s.readRing]}
     if(version===19)selection=s.channel===6?{tab:1}:s.tab===2?{branch:Number(s.channel===10),ruler:2}:{tab:2,compareNo:s.channel===10?1:0}
     if(version===32)selection={branch:Number(s.spoke===0),ruler:s.scale===2?1:0}
     if(version===36)selection={branch:Number(s.channel===10),gloss:0}
     if(version===53||version===54)selection={gloss:0,ruler:1}
     label=selection.tab===1?'同字先核三项':selection.tab===2?'五输与经水怎样分读':'保留经名 · 另换月候'
   }
   if(item.version===87){
     if(version===39&&(s.tab!==3||s.causeMode===2)||version===22&&s.tab!==2||version===43&&s.tab!==0||version===54&&s.tab!==2||version===56&&s.tab!==2||version===57&&s.tab!==3)continue
     if(version===39||version===22){
      const x=version===39?s.element:s.evil
      selection=s.causeMode===1&&s.mixture<3?{tab:1,meaning:1,pair:s.mixture}:x?{tab:2,feature:[1,2,0,2,3,0][x],item:x}:{pattern:1}
     }
     if(version===43||version===54)selection={tab:2,weather:0,feature:1}
     if(version===56)selection={tab:1,meaning:1}
     if(version===57)selection={tab:2,feature:0,item:5}
     label=selection.tab===1?'兼夹保留哪些特征':selection.tab===2?'一个共同点 · 反查六淫':'只改一处 · 风象辨义'
   }
   if(item.version===88){
     if(version===57&&s.tab===3||version===22&&s.tab!==3||version===39&&(s.tab!==3||s.causeMode!==2)||version===45&&s.tab!==1)continue
     if(version===57)selection=s.tab===0?{mask:s.clue}:s.tab===1?{tab:1,sight:s.sense?2:s.effect?3:0}:s.comparison?{tab:2}:{}
     if(version===22)selection=s.trace?{tab:1,sight:s.trace===3?2:s.trace===4?3:0}:{}
     if(version===39)selection=s.product?{tab:1,next:Number(s.causeStep>0)}:{forward:Number(s.causeStep>0)}
     if(version===45)selection={tab:1,next:1}
     label=selection.tab===1?'痰作为下一问 · 另查回边':selection.tab===2?'痰的本与变':'先分观察与形成条件'
   }
   if(item.version===89){
     if(version===38)selection=s.tab===1&&s.subjectMatter===0?{tab:1,via:Number(s.sourceMode===1)}:s.tab>=2?{tab:2,mask:8}:{}
     if(version===23)selection=s.tab===0?{tab:2,mask:1<<s.method}:{}
     if(version===43)selection=s.tab===2?{tab:1,via:1}:{}
     if(version===58)selection={tab:2,mask:8}
     if(version===59)selection={}
     label=selection.tab===1?'同一声响 · 谁听见':selection.tab===2?'这一诊能补哪一栏':'只有一句话 · 下一问'
   }
   if(item.version===90){
     if(version===40&&s.tab!==2||version===23&&s.tab!==2||version===43&&s.tab!==1||version===45&&s.tab!==1||version===55&&s.tab!==1||version===59&&s.tab!==1||version===60&&s.tab!==2)continue
     if(version===40||version===23){
       const scope=version===40?s.scope:s.layer===3?s.mech:[2,1,0][s.layer]
       selection=scope===3?{tab:3,meaning:1}:{tab:2,scope}
     }
     if(version===45||version===55)selection={tab:1,mask:version===55?(s.reason===0?2:s.reason===1?1:3):0}
     if(version===59||version===43)selection={tab:3}
     if(version===60)selection={tab:0,broad:1}
     label=selection.meaning===1?'时机还需要什么记录':selection.tab===1?'同名能否选出解释':selection.tab===2?'回答对应哪一层':selection.tab===3?'证名还缺哪些材料':'收紧或放宽组合'
   }
   if(item.version===91){
     if(version===24&&s.tab>1||version===41&&s.tab>1||version===61&&s.tab===1)continue
     if(version===24)selection=s.tab===1?{tab:1,left:s.left,right:s.right}:{lock:Number(s.facet===1)}
     if(version===41)selection={tab:2,sense:s.tab===0?1:0}
     if(version===61)selection=s.tab===0?{lock:1}:{tab:2,sense:1}
     label=selection.tab===1?'换一对 · 还须分程度吗':selection.tab===2?'气味是哪一种记录':'固定一项，另一项还相同吗'
   }
   if(item.version===92){
     if(version===41&&s.tab!==3&&!(s.tab===0&&s.chartNo===3&&s.organ===0)||version===24&&s.tab>1||version===44&&s.tab>0)continue
     if(version===41)selection=s.tab===3?{tab:2,exception:Number(s.argumentNo!==0)}:{tab:2,caseNo:1}
     if(version===24)selection=s.tab===1?{tab:1,example:1}:{}
     if(version===62)selection=s.tab===0?{tab:2,plant:s.plant,part:s.part}:s.tab===2?{tab:2,exception:1}:{tab:1,example:1}
     if(version===44)selection={tab:1,example:0}
     label=selection.tab===2?'部位或反例怎样改写判断':selection.tab===1?'从观察到比拟还差什么':'在上与向上怎样分'
   }
   if(item.version===93){
     if(version===63&&s.tab!==2||version===24&&s.tab>1||version===41&&s.tab!==1||version===62&&s.tab!==0)continue
     if(version===63)selection=s.dimension===2?{tab:1,topic:2}:{stateNo:s.dimension===1?2:1}
     if(version===41||version===24&&s.tab===1)selection={other:1}
     if(version===62)selection={tab:1,topic:0}
     label=selection.other?'固定产地，换到山药':'同一味 · 状态与地点分开'
   }
   if(item.version===94){
     if(version===24&&s.tab!==2)continue
     if(version===24)selection={relation:s.pair,duo:Number(s.pair!==0)}
     if(version===42)selection={tab:2,book:Number(s.tab===3&&s.example===2)}
     if(version===64)selection={tab:1,kind:1}
     if(version===65||version===66)selection={tab:2,proof:0}
     label=selection.tab===2?'角色需要另一份依据':selection.tab===1?'收起参卦再读材料':'交换主语 · 关系词还适用吗'
   }
   if(item.version===95){
     if(version===64&&!(s.tab===0&&(s.level===1&&s.axis<2||s.level===2&&s.axis===1))||version===35&&s.tab!==2||version===42&&s.tab!==3||version===66&&s.tab!==3)continue
     if(version===64)selection={tab:2,axis:s.axis,level:s.level,eye:s.eye,reveal:s.reveal}
     if(version===35)selection={dispute:2}
     if(version===42)selection={dispute:0}
     if(version===66)selection={tab:3}
     label=version===64?'这张鱼眼卡只讲了哪一层':'六味地黄丸 · 核对说话层次'
   }
   if(item.version===96){
     if(version===42&&s.tab!==2||version===24&&s.tab!==3||version===66&&![0,3].includes(s.tab))continue
     if(version===65||version===66&&s.tab===3)selection={tab:2}
     else if(s.chart<5){
      selection={chart:s.chart,branchNo:sampleBranch(s.chart,s.spot),named:1}
     }else selection={tab:1,leftDiagram:0,rightDiagram:s.chart}
     label=selection.tab===2?'换段答辩 · 只比较图的分工':selection.tab?'保留圆转图 · 换一组对照':'保留此处 · 逐条看方向'
   }
   if(arrivals[item.version]&&version<97){
     const destination=arrivals[item.version][version+'.'+(s.tab??0)]
     if(!destination)continue
     selection={...destination}
   }
   if(item.version===97){
     if(version===71)selection={tab:2,meaning:s.meaning}
     label=selection.tab===2?'这个胃气能画方向吗':'脾胃 · 哪一个箭头能改'
   }
   if(item.version===98){
     if(version===29)selection={object:s.object,column:s.direction}
     if(version===48)selection={tab:1,column:s.breath===0?1:0}
     label=version===97?'从方向再问对象':'对照宣与肃的两列'
   }
   if(item.version===99){
     if(version===17)selection=s.lens===4?{tab:1,context:1}:{region:s.region}
     if(version===51&&s.tab===3)selection={tab:1,context:s.context}
     label='三焦 · 拿掉位置再看动作'
   }
   if(item.version===100){
     if(version===15||version===29||version===48||version===67){
      const i=version===15?({1:0,2:3,4:2})[s.route]:s.route===0?(s.outlet||0):({1:2,2:3})[s.route]
      if(i!=null)selection={left:i,right:i===3?0:3}
      if(s.route===7)selection={tab:1}
     }
     if(version===98)selection=s.tab===2?{tab:2}:{left:s.object===0?1:0}
     label='固定两个去向 · 逐边反查'
   }
   if(item.version===101){
     if(version===14||version===47&&s.tab===0){
      if(s.job===1||s.job===2)selection={tab:1,aspect:s.job===1?1:0}
      else selection={predicate:s.job===4?1:2}
     }
     label=selection.tab===1?'统和藏在哪里相交':'看同一主语下的不同动词'
   }
   if(item.version===102){
     if(version===14||version===28){
      const kind=version===28?s.kind:s.qi-10
      if(kind>=0&&kind<4)selection={pair:[0,0,1,2][kind],focus:kind?1:0}
     }
     if(version===101)selection={tab:2,job:1}
     if(version===98&&s.object===2)selection={tab:2}
     label='水谷这一笔 · 根本、参与还是充养'
   }
   if(item.version===103){
     if(version===78&&s.tab===0)selection={role:s.caseNo,equal:s.axis===3?s.equal:0}
     if(version===95&&s.tab===0&&s.bridge)selection={tab:2,role:Number(s.bridge>2),equal:Number(!(s.bridge%2))}
     label='保留问题 · 检查分类与等同'
   }
   if(item.version===104){
     if(version===35){
      const i=s.school
      selection=s.layer?{tab:2,meaning:s.layer===1?2:3}:i===4?{tab:2,meaning:0}:i===5?{tab:1}:{school:[2,0,1,3][i],role:[3,0,2,1][i]}
     }
     label='按位置、职分和穴名分开核对'
   }
   if(item.version===105){
     if(version===35)selection=s.fire===3?{tab:2}:{tab:1,term:s.fire===2?2:s.fire===1?0:1}
     if(version===82)selection={ask:1}
     label='一爻在哪端 · 上下能否相接'
   }
   if(item.version===106){
     if(version===42&&s.fragment>=5&&s.fragment<=7){
      const formula=s.fragment-5
      selection={formula,material:Number(s.part===[3,2,2][formula])}
     }
     label='固定一个名称 · 试换方解'
   }
   if(item.version===107){
     if(version===85)selection={tab:1,kind:s.kind}
     if(version===103&&s.caseNo===0)selection={tab:2}
     if(version===104)selection={tab:1,kind:1}
     label='问清动作的对象和条件'
   }
   if(item.version===108){
     if(version===35&&s.tab===3&&s.sequence<2)selection={sequence:s.sequence,passage:s.passage}
     if(version===32)selection={tab:2,spoke:s.spoke,scale:s.scale===4?1:s.scale===2?2:0}
     label='并排看分期和消长的刻度'
   }
   if(item.version===109){
     if(version===26)selection=s.tab?{basis:s.basis,side:1}:{tab:1,clue:s.clue}
     if(version===98)selection={basis:2,openSide:s.both&1,side:s.object===1?1:0}
     if(version===100)selection={basis:1}
     label='从哪一面说肺 · 换准则再归类'
   }
   if(item.version===110){
     if(version===30&&s.tab===2)selection={whole:0,part:s.part}
     if(version===36)selection={tab:1,reason:0}
     if(version===74)selection={part:0,whole:0}
     label='把开窍、五轮和泪各放一栏'
   }
   if(item.version===111){
     if(version===17&&[2,3,0].includes(s.officer))selection={person:[2,3,0].indexOf(s.officer)}
     if(version===49&&!s.tab)selection={person:s.person}
     if(version===31)selection={tab:1,at:s.at,pattern:s.pattern}
     label='谁提议，谁裁决 · 怎样读中正'
   }
   if(item.version===112){
     if(version===16)selection=s.form===2?{tab:1}:{meaning:s.form}
     if(version===17)selection=s.officer===4?{tab:2}:{meaning:1}
     if(version===111)selection={meaning:1}
     label='先认心字 · 形体、职官或意识'
   }
   if(item.version===113){
     if(version===34)selection={target:s.organ===3?1:0}
     if(version===77)selection=s.tab&&s.kind===2?{tab:2}:{tab:1,caseNo:s.tab||s.where===3?2:s.where===2?0:1}
     label='区分所藏、所依和所谈的活动'
   }
   if(item.version===114){
     if(version===20)selection={organ:s.organ,slot:Math.max(0,[1,14,15,12].indexOf(s.axis))}
     if(version===76&&!s.tab)selection={organ:s.emotion,slot:3}
     if(version===77)selection={tab:2,kind:1}
     if(version===89)selection={tab:1,via:s.via}
     label='分清音、声、变和志 · 再问来路'
   }
   if(item.version===115){
     if(version===87)selection={limit:s.feature===0?1:0,weather:s.weather}
     if(version===57)selection={tab:2,word:s.word===0?1:s.word===1?0:2}
     if(version===22)selection={limit:[0,0,2,2,3,4][s.evil]}
     label='留住共同点，再看限定条件'
   }
   if(item.version===116){
     if((version===39||version===56)&&s.tab===2)selection={tab:1,tendency:s.tendency}
     if(version===56&&s.tab===1)selection={person:s.person,prior:s.prior,current:s.event}
     label='先保留两路 · 何时才够区分'
   }
   if(item.version===117){
     if(version===58&&s.tab===0)selection={tab:1,depth:s.depthWord}
     if(version===38)selection=s.tab===2?{phrase:s.dimension}:{tab:s.mixed===3?2:1,depth:s.mixed<2?s.mixed+1:0}
     label='从描述反找列名 · 哪些仍未知'
   }
   if(item.version===118){
     if(version===89)selection={tab:2,mask:s.mask}
     if(version===90&&s.tab===3)selection={moment:s.time?1:2}
     label='换时间与主次 · 保留材料来源'
   }
   if(item.version===119){
     if(version===81)selection=s.tab===2?{merged:1,inside:s.inside,ask:1}:{merged:Number(!s.first),ask:0,reverse:Number(s.first===2)}
     if(version===21)selection={ask:1,inside:s.side}
     if(version===40&&s.rule===1)selection={tab:1,term:1}
     if(version===32)selection={ask:1,inside:s.side}
     label='时点、内外、主次分开读'
   }
   if(item.version===120){
     if(version===60&&s.tab===0)selection={tab:1,sample:s.sample,report:s.report,observe:s.observe}
     if(version===118)selection={clock:s.moment===0?0:s.moment===1?1:2}
     label='保留原名，复核两次比较的条件'
   }
   if(item.version===121){
     if(version===18)selection={tab:1,layer:s.tab-2,side:s.side,channel:s.tab===3&&s.luo<12?s.luo:s.channel,extra:s.tab===3&&s.luo>=12?s.luo-11:0}
     if(version===36)selection=s.tab===0?{tab:2,account:s.account}:s.tab===1||s.layer<3?{channel:s.channel,side:s.side}:{tab:1,channel:s.channel,side:s.side,layer:[1,0,2,3][s.layer-3]}
     label='保留已知点 · 哪一段能画'
   }
   if(item.version===122){
     if([19,25,37].includes(version)&&!(version===37&&s.tab===3))selection={tab:1,channel:s.channel,shu:s.shu,side:s.side}
     if(version===37&&s.tab===3)selection=s.duet<2?{duet:s.duet,side:s.side}:{tab:2,side:s.side}
     if(version===86&&s.tab===1)selection={duet:s.duet,mask:s.mask}
     label='省称能排除谁 · 换表头须重核'
   }
   if(item.version===123){
     if(version===31&&!s.tab||version===111&&s.tab===1)selection={tab:1,pattern:s.pattern,at:s.at}
     if(version===31&&s.tab===2&&!s.example)selection={tab:2,why:s.choice}
     if(version===65)selection={caseNo:s.layer===8?0:s.layer===3?4:3}
     if(version===122)selection={caseNo:1}
     label='先说按什么连线 · 再看应'
   }
   if(item.version===124){
     if(version===32||version===108)selection={tab:1,spoke:s.spoke,scale:Number(version===32&&s.scale===1)}
     if(version===55)selection={dir:s.season*2}
     if(version===54&&s.solar!==24)selection={dir:(Math.floor(s.solar/3)+7)%8}
     label='八节看方位 · 年月各读各的单位'
   }
   if(item.version===125){
     if(version===124)selection={dir:s.dir}
     if(version===32&&s.earth)selection={tab:2,question:1,earth:s.earth}
     label='中央是注记 · 看艮位为何另说'
   }
   if(item.version===126){
     if(version===27)selection={...selection,source:s.source,season:s.season,organ:s.tab===2?s.other+1:0,caseNo:s.caseNo}
     if(version===79)selection={tab:2,caseNo:s.caseNo,season:1}
     label='交换我生、生我 · 原表和设例分开'
   }
   if(item.version===127){
     if(version===41&&s.tab===1&&s.material===2)selection={tab:2}
     if(version===93&&s.other)selection={part:2,hue:4}
     label='颜色排除了几项 · 缺记另列'
   }
   if(item.version===128){
     if(version===62&&s.tab===0&&s.part===6)selection={tab:1}
     if(version===62&&s.tab===2)selection={tab:2,exception:s.exception?1:0}
     if(version===127&&s.tab===2)selection={tab:1}
     label='一根拆段 · 同为子还差什么'
   }
   if(item.version===129){
     if(version===97)selection={tab:2}
     if(version===127&&s.tab===2)selection={mask:1}
     label='共用的条件能说明多少 · 名称需另核'
   }
   if(item.version===130){
     if(version===41)selection={chartNo:s.chartNo,organ:s.organ}
     if(version===33)selection={chartNo:[3,2,0,4,1][s.inner],organ:s.organ}
     if(version===61)selection={tab:2,taste:s.taste}
     if(version===125)selection={chartNo:0,organ:2}
     if(version===128)selection={tab:1,organ:3}
     label='图位与归经分栏 · 查同名条'
   }
   if(item.version===131){
     if(version===101&&s.tab===1)selection={basis:s.extra}
     if(version===64)selection={tab:1,challenge:1}
     if(version===130)selection={tab:2}
     label='保留主旨 · 只标被质疑的一条理由'
   }
   if(item.version===132){
     if(version===98)selection={tab:1,question:s.object===2?0:1}
     if(version===115)selection={moment:2}
     if(version===129)selection={tab:2}
     if(version===131)selection={tab:2,other:1}
     label='先锁防风 · 换时点再看角色'
   }
   if(item.version===133){
     if(version===19&&s.tab===3||version===25&&s.tab!==0||version===37&&s.tab>1||version===122&&s.tab!==1)continue
     selection={channel:s.channel,shu:s.shu,side:s.side}
     label='带入练习 · 五输换经'
   }
   if(item.version===134){
     if(version===20&&s.tab!==0||version===25&&s.tab!==1||version===33&&s.tab>1)continue
     const {organ,inner}=s
     const lens=version===33&&s.tab===1?s.lens:0
     const clue=lens===2?9:lens===1?5+inner-Number(inner>organ):inner
     selection={organ,clue}
     label='带入练习 · 互藏辨向'
   }
   if(item.version===135){
     if(version===20?s.tab!==2:s.tab!==0)continue
     if(version===20)selection={axis:s.axis,target:s.axis===14?1:14,organ:s.organ}
     if(version===70)selection={axis:13,target:11,organ:s.fluid}
     if(version===73)selection={axis:10,target:8,organ:s.organ}
     if(version===114)selection={axis:[1,14,15,12][s.slot],target:[14,1,12,15][s.slot],organ:s.organ}
     label='带入练习 · 跨栏找同列'
   }
   if(item.version===136){
     selection=fromDuty(version,s)
     if(!selection)continue
     label='带入练习 · 职分辨词'
   }
   if(item.version===137){
     selection=waterGap(version,s)
     if(!selection)continue
     label='带入练习 · 水液补路'
   }
   if(item.version===138){
     if(version===23&&s.tab===0||version===38&&s.tab===0)selection={clue:s.clue}
     else if(version===38&&s.tab===1)selection={clue:[2,6,4,5][s.subjectMatter],variant:[0,1,5][s.sourceMode]}
     else if(version===89&&s.tab===1)selection={clue:2,variant:s.via}
     else if(version===118&&s.tab===0)selection={clue:2,variant:s.copy?2:[0,3,4][s.moment]}
     else if(version===118&&s.tab===2&&s.mask&(1<<s.keyNo))selection={clue:[0,2,3,5][s.keyNo]}
     else continue
     label=version===23||version===38&&s.tab===0?'带入练习 · 四诊核源':'换例练习 · 四诊核源'
   }
   if(item.version===139){
     let kind=-1
     if(version===14&&s.tab===0&&s.qi<3)selection={sourceNo:[2,0,1][s.qi],extra:0}
     else if(version===14&&s.tab===0&&s.qi>=10&&s.qi<=13)kind=s.qi-10
     else if(version===28&&s.tab===2)kind=s.kind
     else if(version===102&&s.tab===1&&s.mask&(1<<s.source))selection={sourceNo:[0,2,1][s.source],extra:0}
     else if(version===102&&s.tab===2)selection={sourceNo:0,extra:s.job===0&&s.together?9:[8,6,7][s.job]}
     else continue
     if(kind>=0)selection={sourceNo:[1,2,3,3][kind],extra:version===28&&s.ask===2?5+kind:1+kind}
     label='带入练习 · 诸气筛选'
   }
   if(item.version===140){
     if(version===13&&s.organ===0&&(s.part===1||s.part===0&&s.role<2))selection={pair:0}
     else if(version===26&&s.tab===2&&s.trait!==1)selection={pair:3}
     else if(version===46&&s.tab===0&&s.subject===0&&!s.swap)selection={pair:3}
     else if(version===75&&s.tab===0&&s.organ===0)selection={pair:[0,3,1][s.ask]}
     else if(version===75&&s.tab===1)selection={pair:1}
     else if(version===136&&s.checked&&s.organ===0&&s.role<2)selection={pair:0}
     else continue
     label='带入练习 · 肝的体用与刚柔'
   }
   if(item.version===141){
     if(version===21&&s.tab===1&&s.move>=4)selection={season:s.season,span:s.move===5?3:1}
     else if(version===55&&s.tab===0&&!s.lock)selection={season:s.season,span:1}
     else if(version===32&&s.tab===0&&s.scale===3&&s.spoke%3===0)selection={season:(s.spoke/3+3)%4,span:2}
     else continue
     selection.reference=(selection.season+3)%4
     label='带入练习 · 阴阳参照与转折'
   }
   if(item.version===142){
     if(version===23&&s.tab===1)selection={axis:s.pair}
     else if(version===40&&s.tab===0)selection={term:2,axis:2,extra:s.nature?2:1,scope:1}
     else if(version===118&&s.tab===0&&!s.copy)selection={term:0,axis:2,extra:1,scope:[0,1,3][s.moment]}
     else if(version===119&&s.tab===0&&s.ask===0)selection={term:s.merged||!s.reverse?7:6,axis:0,extra:s.merged||!s.reverse?1:2,scope:s.merged?0:1}
     else continue
     label=version===23?'带入练习 · 八纲拆读':'换例练习 · 八纲拆读'
   }
   if(item.version===143){
     let layer,section=0,atlas=1,channel=s.channel
     if(version===18&&s.tab!==1){
       if(s.tab===3){
         if(s.fine||s.luo>=12)continue
         channel=s.luo
       }
       layer=[0,-1,1,2,3,4][s.tab]
       if(layer===1||layer===3)section=s.segment
     }else if(version===36&&s.tab===2&&s.layer>=2){
       layer=[0,0,0,2,1,3,4][s.layer]
       if(layer===1||layer===3)section=s.section
     }else if(version===121&&s.tab===1&&s.listed&&!s.extra){
       layer=s.layer+1;atlas=s.loc
     }else continue
     selection={channel,layer,section,side:s.side,atlas}
     label='带入练习 · 经络层次'
   }
   if(item.version===144){
     if(version===24&&s.tab===1)selection={material:s.left,slip:[0,2,3][s.reveal]}
     else if(version===41&&s.tab===1)selection={material:s.material,slip:s.dimension}
     else if(version===62&&s.tab===1)selection={material:0,slip:s.aspect===1||s.aspect===2?0:2}
     else if(version===93&&s.tab===0&&s.other===1)selection={material:1,slip:2}
     else if(version===127&&s.tab===2&&s.mask)selection={material:2,slip:s.mask&1?2:1}
     else if(version===130&&s.tab===0&&s.chartNo===0&&s.organ===3)selection={material:1,slip:3,table:Number(s.check===2)}
     else continue
     label=version===24?'带甲入题 · 药象观察':'带入练习 · 药象观察'
   }
   if(item.version===145){
     selection=fromList(version,s)
     if(!selection)continue
     label=version===99?'换问分类 · 脏腑分类对读':'带入练习 · 脏腑分类对读'
   }
   if(item.version===146){
     if(version===22&&s.tab===2)selection={evil:s.evil}
     else if(version===20&&s.tab===2&&s.axis===5)selection={evil:[0,2,3,4,1][s.organ],frame:0}
     else if(version===39&&s.tab===3&&!s.causeMode)selection={evil:s.element,frame:3}
     else if(version===87&&s.tab===2)selection={evil:s.item,frame:s.weather?2:3}
     else if(version===115&&s.tab===0&&s.limit>=2)selection={evil:[2,4,5][s.limit-2],frame:s.weather?2:3}
     else continue
     label='带入练习 · 六气与六淫辨义'
   }
   if(item.version===147){
     let card=-1
     if(version===16&&s.tab===2)card=s.cell+6
     if(version===16&&s.tab===3)card=s.stepIndex
     if(version===20&&s.tab===2&&s.axis===12)card=11+s.organ
     if(version===34&&s.tab===0)card=s.moment
     if(version===34&&s.tab===2)card=11+s.organ
     if(version===76&&s.tab===0)card=11+s.emotion
     if(version===76&&s.tab===1&&s.sense!==2)card=s.sense?13:3
     if(version===76&&s.tab===2)card=[15,10,14][s.word]
     if(version===114&&s.tab===0&&s.slot===3)card=11+s.organ
     if(card<0)continue
     selection={card,target:card>=11||card===8?0:card===3||card>=6?2:1}
     label='带入练习 · 形神辨义'
   }
   if(item.version===148){
     if(version===59&&(s.tab===1||s.tab===0&&s.use===2)){
       selection={left:s.termNo,right:(s.termNo+2)%6,record:0}
       label='带入练习 · 三栏词卡对读'
     }else if(version===40&&s.tab===1||version===59&&s.tab===2){
       selection={left:[0,6,10][s.frame],right:[2,7,12][s.frame],record:0}
       label='同栏换例 · 三栏词卡对读'
     }else if(version===17&&s.tab===0&&s.lens===4){
       selection={left:12,right:11,record:0}
       label='换例练习 · 三栏词卡对读'
     }else continue
   }
   if(item.version===149){
     if(version===54&&s.tab===0&&s.solar<24)selection={solar:s.solar,layer:0}
     else if(version===124&&s.tab===0)selection={solar:(3*s.dir+3+(s.dir%2?0:s.place))%24,layer:0}
     else continue
     label='同节气换课堂年 · 时位与记录'
   }
   if(item.version===150){
     if(version===24&&s.tab===3||version===42&&s.tab===2)selection={chart:s.chart,spot:s.spot}
     else if(version===42&&s.tab===0&&s.pair===1)selection={chart:0,spot:s.part}
     else if(version===66&&s.tab===0&&!s.pending&&(s.mask&1<<(s.chart-5)))selection={chart:s.chart,spot:s.spot}
     else if(version===96&&s.tab===0&&s.named)selection={chart:s.chart,spot:spotOfBranch(s.chart,s.branchNo)}
     else continue
     label='保留这一组 · 方意对读'
   }
   if(item.version===151){
     if(version===136&&s.organ===0&&s.role===0||version===140||version===26&&s.tab===2)selection={caseNo:0}
     else if(version===136&&s.organ===3&&s.role===1||version===109||version===26&&s.tab===1)selection={caseNo:1}
     else continue
     label='辨认来路 · '+(selection.caseNo?'肺的宣发':'肝的疏泄')
   }
   if(item.version===152){
     if(version===151)selection={rightNote:s.image?0:2}
     else if(version===41&&s.tab===0&&s.chartNo===4||version===44&&s.tab===0&&s.material===1)selection={object:1}
     else if(version===127)selection={rightNote:s.mask===3?0:2}
     else if(version===144||version===92&&s.tab===0)selection={aim:1}
     else continue
     label='另取一例 · 取象与撤线'
   }
   if(item.version===153){
     if(version===28&&s.tab<3)selection={term:s.tab===2?4:s.tab===1||s.term===4?2:s.term===3?0:1}
     else if(version===14&&s.tab===0||version===139)selection={term:4}
     else if(version===45&&s.tab===0)selection={term:s.aspect===1?1:5}
     else if(version===151)selection={term:6}
     else continue
     label='分清问法 · 气的层次'
   }
   if(item.version===154){
     if(version===13)selection={organ:s.organ,axis:1}
     else if(version===17&&s.tab===1)selection={axis:2}
     else if(version===21&&s.tab===0||version===78&&s.tab===0&&s.axis===3)selection={place:1}
     else if(version===103&&s.tab===0)selection={organ:4,axis:s.role?1:0}
     else if(version===151)selection={organ:s.caseNo?3:0,axis:1}
     else continue
     label='带上比较项 · 阴阳归类'
   }
   if(item.version===155){
     if(version===27&&s.tab===1&&s.caseNo===2)selection={tile:2}
     else if(version===103&&s.tab===1&&!s.group)selection={tile:[5,4,7,6][s.form]}
     else if(version===142&&[2,4].includes(s.term))selection={missing:3}
     else if(version===90&&s.tab===2)selection={extra:1}
     else if(version===55&&s.tab===1)selection={tile:7}
     else if(version===78&&s.tab===0&&s.axis===3)selection={tile:6}
     else if(version===151&&s.caseNo)selection={tile:0}
     else continue
     label='同词在说谁 · 换对象'
   }
   if(item.version===156){
     if(version===21&&s.tab===2)selection={pattern:s.kind===2?1:0,time:s.kind===3?0:1,side:s.side,term:[1,1,0,2,s.side?4:5,3][s.kind]}
     else if(version===119&&s.tab===0)selection={side:s.inside,time:s.ask===1?s.visible?0:3:s.merged?0:1,flip:s.reverse}
     else if(version===32&&s.tab===3||version===81&&s.tab===1)selection={time:1}
     else if(version===141&&s.span>0)selection={time:1,pattern:1}
     else if(version===151&&s.record)selection={time:2}
     else continue
     label='分清两端 · 偏盛与先后'
   }
   if(item.version===157){
     if(version===29&&s.tab===4)selection={pair:s.mode===2?2:1}
     else if(version===31&&s.tab===2)selection={pair:s.example?0:2,lens:1}
     else if(version===50&&s.tab===1)selection={pair:0,motion:s.order?1:0}
     else if(version===97&&s.tab<2)selection={pair:2,lens:Number(s.tab===1&&s.ask>=2)}
     else if(version===98&&s.tab===0)selection={pair:1,mask:2}
     else if(version===151)selection={pair:1,mask:s.caseNo?2:1}
     else if(version===154)selection={pair:[1,0,2,1,0][s.organ]}
     else continue
     label='并看两端 · 三组升降'
   }
   if(item.version===158){
     if(version===13&&s.organ===1)selection={spot:s.part===2?1:2}
     else if(version===47&&s.tab===0)selection={mode:2,spot:s.job}
     else if(version===74&&s.tab!==3)selection={spot:s.tab===1?1:0}
     else if(version===101&&s.tab===1)selection={mode:2,spot:1}
     else if(version===114&&s.tab===0&&[1,2].includes(s.slot))selection={mode:3,spot:s.slot,organ:s.organ}
     else if(version===151&&!s.caseNo)selection={mode:2,spot:1}
     else if(version===154&&s.organ===1)selection={mode:4}
     else continue
     label='比较来路 · 心与血'
   }
   if(item.version===159){
     if(version===13&&s.organ===2)selection={job:0}
     else if(version===31&&s.tab===2&&!s.example)selection={example:1}
     else if(version===51&&s.tab===0&&s.mask&4)selection={job:0}
     else if(version===68&&s.tab===0)selection={job:1-s.verb}
     else if(version===97&&s.tab<2)selection=s.tab?{example:2}:{angle:2}
     else if(version===151)selection={angle:3}
     else if(version===153&&s.term===2)selection={job:1}
     else if(version===157&&s.pair===2)selection={angle:2,example:s.lens===1?1:0}
     else continue
     label='比较运与化的理由'
   }
   if(item.version===160){
     if([15,67,100,137].includes(version)){
       if(version===100&&s.tab===1)selection={edge:13,layer:s.aside?4:0}
       else{
         const gap=version===137?s:waterGap(version,s)
         if(!gap||![5,6,10,11,12,13].includes(gap.edge)||gap.edge===6&&gap.outlet)continue
         selection={edge:gap.edge,trace:Number(!gap.missing)}
       }
     }else if(version===68&&s.tab===0||version===159)selection={edge:5,layer:1}
     else if(version===28&&s.tab===1||version===153&&s.term===2)selection={edge:10,layer:5}
     else if(version===157&&s.pair===0)selection={edge:11,layer:4}
     else continue
     label='在原段分读水、湿与解释'
   }
   if(item.version===161){
     if(version===48&&s.tab===3)selection={job:2,card:s.source}
     else if(version===48&&s.tab===0)selection={job:0}
     else if(version===107&&s.tab===0&&s.verb<2)selection={job:s.verb}
     else if(version===85&&s.tab===2||version===104&&s.tab===2||version===35&&s.tab===0)selection={job:2,card:5}
     else if(version===154&&s.organ===4)selection={job:1}
     else if(version===151&&s.caseNo)selection={job:0}
     else continue
     label='核对摄纳、封藏与称谓'
   }
   if(item.version===162){
     if(version===17&&s.tab<2)selection=s.tab?{set:1,query:1}:{query:2}
     else if(version===51&&s.tab===1&&s.job<3)selection={query:2,job:s.job}
     else if(version===99&&s.tab===1)selection={query:2,job:0}
     else if(version===145&&[s.left,s.right].includes(1))selection={set:Number([s.left,s.right].includes(2)),unique:s.unique,query:1}
     else if(version===151)selection={idea:Number(!!s.image)}
     else if(version===153&&s.term===4)selection={query:2}
     else if(version===160)selection={query:2,job:1}
     else continue
     label='查名单与计数 · 三焦'
   }
   if(item.version===163){
     if(version===16&&s.tab===1)selection={entry:s.kind?2:1}
     else if(version===34)selection={entry:s.tab===2?8:s.tab===3?3:s.moment===1?5:6}
     else if(version===77&&s.tab<2)selection={entry:s.tab?6:2}
     else if(version===112&&s.tab===0)selection={entry:s.meaning===1?3:2}
     else if(version===113&&s.tab===0&&!s.target)selection={entry:4}
     else if(version===147)selection={entry:[5,4,8][s.target]}
     else if(version===151&&!s.caseNo)selection={entry:10}
     else if(version===154&&s.organ===1)selection={entry:3}
     else continue
     label='先问词义 · 元神与意志'
   }
   if(item.version===164){
     if(version===32&&s.tab===2)selection={slip:3}
     else if(version===38&&s.tab===1)selection={slip:[0,2,4][s.sourceMode]}
     else if(version===54&&s.tab===1)selection={slip:5}
     else if(version===58&&s.tab===3)selection={slip:3,sampled:0}
     else if(version===89&&s.tab<=2)selection={slip:s.tab===1&&s.via?2:1,viewer:1}
     else if(version===138)selection={slip:2,viewer:2}
     else if(version===151&&s.record===1)selection={slip:2}
     else if(version===152&&s.object===2)selection={slip:4}
     else continue
     label='换个叙述人 · 辨观察来路'
   }
   if(item.version===165){
     if(version===23&&s.tab===2)selection={level:s.layer===3?3:s.layer}
     else if(version===40&&s.tab===2)selection={level:6}
     else if(version===43&&s.tab===1)selection={level:1}
     else if(version===90&&s.tab<=1)selection={level:s.tab?3:0}
     else if(version===118&&s.tab===2)selection={left:1,right:1}
     else if(version===142&&s.extra)selection={right:2}
     else if(version===154&&s.axis===1)selection={level:1}
     else if(version===164&&s.slip===1)selection={level:0}
     else continue
     label='固定一项 · 比较两种解释'
   }
   if(item.version===166){
     if(version===31&&s.tab===0)selection={lens:3,point:s.at}
     else if(version===40&&s.tab===1)selection={frame:s.frame,event:s.readingMode===2?2:1}
     else if(version===52&&s.tab===0)selection={lens:3,point:s.at}
     else if(version===59&&s.tab===2)selection={frame:s.frame}
     else if(version===118&&s.tab===0)selection={event:[2,0,1][s.moment]}
     else if(version===148)selection={frame:s.left<6?0:s.left<10?1:2,event:[4,0,3,2,1][s.record]}
     else if(version===164&&s.slip===4)selection={event:1}
     else if(version===165&&s.level>=3)selection={lens:2}
     else continue
     label='对齐三轨 · 哪些阶段有根据'
   }
   if(item.version===167){
     if(version===22&&s.tab===0)selection={window:s.period?5:0}
     else if(version===56&&s.tab===2)selection={window:6}
     else if(version===60&&s.tab===0)selection={window:s.sample?2:1}
     else if(version===116)selection={window:s.tab===2?7:s.prior?5:0}
     else if(version===120&&s.tab===0)selection={study:[0,4,1][s.rule]}
     else if(version===164&&s.viewer===2)selection={window:1}
     else if(version===165&&s.level===1)selection={window:5}
     else continue
     label='从一人到一组 · 改观察窗口'
   }
   if(item.version===168){
     if(version===30&&s.tab===4&&s.palmCell<8)selection={kind:1,cell:s.palmCell,face:s.hand}
     else if(version===37&&s.tab===3&&s.duet===4)selection={kind:3,entry:s.member===1?1:0}
     else if(version===37&&s.tab===0&&!s.channel&&s.shu===1)selection={kind:3,entry:2}
     else if(version===92&&!s.tab)selection={kind:s.word===0?1:0}
     else if(version===125&&s.tab===0)selection={kind:1,cell:s.dir}
     else if(version===143&&s.channel===0)selection={kind:3,entry:2,atlas:s.atlas}
     else if(version===154&&s.axis===0)selection={kind:1}
     else if(version===164&&s.slip===5)selection={kind:2}
     else continue
     label='图例辨词 · 方向和位置'
   }
   if(item.version===169){
     if(version===24&&s.tab===0)selection={focus:s.facet===1?1:s.facet===8?3:0}
     else if(version===41&&s.tab>=2)selection={focus:2,mask:4}
     else if(version===44&&s.tab===0)selection={side:s.material===2?2:3}
     else if(version===92&&s.tab===0)selection={focus:3,side:4}
     else if(version===127&&s.tab===0)selection={focus:0,side:2}
     else if(version===152&&s.object===0)selection={side:2}
     else if(version===164&&s.slip===4)selection={mask:4}
     else continue
     label='辨药象 · 同一个通字'
   }
   if(item.version===170){
     if(version===41&&s.tab===1)selection={left:1,right:s.material}
     else if(version===63&&s.tab===2)selection={mode:1}
     else if(version===64&&s.tab===2)selection={mode:4}
     else if(version===92&&s.tab===1)selection={mode:1,tagNo:1}
     else if(version===93&&s.tab===2)selection={mode:3,tagNo:2}
     else if(version===127&&s.tab<=1)selection={left:5,right:6}
     else if(version===144)selection={left:s.material,right:s.material===3?4:3}
     else if(version===152&&s.object===0)selection={mode:1,mask:5}
     else if(version===169&&s.focus===0)selection={mode:2,tagNo:0}
     else continue
     label='一物多解 · 核对各自的材料'
   }
   if(item.version===171){
     if(version===62&&s.tab===2)selection={kind:s.exception,packet:s.detail?1:0}
     else if(version===41&&s.tab===3)selection={packet:1}
     else if(version===63&&s.tab===2)selection={aspect:s.dimension===2?5:2}
     else if(version===92&&s.tab===2)selection={packet:s.exception?1:0,kind:Number(s.part===6)}
     else if(version===126&&s.tab===2)selection={aspect:2}
     else if(version===128&&s.tab===2)selection={kind:s.exception,packet:s.mask&1?1:0}
     else if(version===152&&s.aim===1)selection={aspect:1}
     else if(version===169&&s.side===4)selection={aspect:3}
     else continue
     label='反例进来后 · 修改概括'
   }
   if(item.version===172){
     if(version===42&&s.tab===1&&!s.fragment)selection={variant:1}
     else if(version===94&&s.tab===1)selection={caseNo:1,slip:2}
     else if(version===95&&s.tab===1)selection={slip:1}
     else if(version===150)selection={mask:s.reveal?6:2,slip:1}
     else if(version===152&&s.aim===2)selection={mask:4,slip:2}
     else if(version===169&&s.focus===2)selection={mask:2,slip:1}
     else continue
     label='这张方名签能证明什么'
   }
   if(item.version===173){
     if(version===42&&s.tab===1&&s.fragment<=1)selection={pair:s.fragment}
     else if(version===42&&s.tab===0&&s.pair===2)selection={pair:5}
     else if(version===50&&s.tab===1)selection={task:1}
     else if(version===96&&s.tab===1)selection={pair:3,task:2}
     else if(version===105&&s.tab===0)selection={pair:6,task:1}
     else if(version===119&&s.tab===2)selection={pair:2}
     else if(version===132&&s.tab===1)selection={pair:1,task:1}
     else if(version===150&&s.chart===2)selection={pair:4}
     else if(version===157&&!s.pair)selection={pair:0,task:1}
     else if(version===172&&!s.caseNo)selection={pair:0,task:2}
     else continue
     label='两幅方意 · 查主体和两根轴'
   }
   if(item.version===174){
     if(version===150)selection={chart:s.chart,spot:s.spot,layer:s.phrase,notes:s.reveal}
     else if(version===60&&s.tab===2)selection={chart:8,layer:1}
     else if(version===95&&s.tab===1)selection={chart:8,notes:Number(!!s.chronicle)}
     else if(version===96&&s.tab===0)selection={chart:s.chart,layer:0}
     else if(version===120&&s.tab===2)selection={chart:8,layer:2}
     else if(version===131&&s.tab>0)selection={chart:8}
     else if(version===167&&s.study===4)selection={chart:8,layer:2}
     else if(version===172&&s.slip===2)selection={chart:7,layer:1}
     else if(version===173&&s.pair===4)selection={chart:2,layer:1}
     else continue
     label='从图内到旁注 · 哪一层有据'
   }
   if(item.version===175){
     if(version===33&&s.tab===3)selection={col:s.col,main:s.stemPair,peer:(s.stemPair+1)%6}
     else if(version===33&&s.tab===2)selection={col:[0,3,4,2,3][s.trial],main:[5,1,1,4,3][s.trial]}
     else if(version===20&&s.tab===1)selection={col:2,main:4}
     else if(version===83)selection=s.tab===0?{col:4,main:1}:{col:s.tab===1?2:0,main:s.tab===1?4:5}
     else if(version===134&&s.organ===3)selection={col:2}
     else if(version===152&&s.object===0)selection={col:1,main:1}
     else if(version===157&&s.pair===1)selection={col:2,main:4}
     else continue
     label='物象对读 · 缺了哪项条件'
   }
   if(item.version===176){
     if(version===20&&s.tab===0)selection={organ:s.organ,inner:s.inner}
     else if(version===20&&s.tab===2&&s.axis>=8&&s.axis<=11)selection={axis:s.axis-8,organ:s.organ}
     else if(version===22&&s.tab===0)selection={mode:4}
     else if(version===30&&s.tab===0)selection={mode:1,inner:s.sector}
     else if(version===30&&s.tab===2)selection={mode:3,inner:[2,1,3,0,4][s.part]}
     else if(version===110)selection={mode:3}
     else if(version===134)selection={organ:s.organ}
     else if(version===154)selection={organ:s.organ}
     else if(version===175)selection={organ:[4,0,3,2,1][s.col]}
     else continue
     label='同一列换对象 · 再分五类'
   }
   if(item.version===177){
     const rows=[0,1,3,4,5,6,7]
     if(version===20&&s.tab===2&&rows.includes(s.axis))selection={task:1,element:s.organ,axis:rows.indexOf(s.axis)}
     else if(version===21&&s.tab===1)selection={task:0}
     else if(version===75&&s.tab===0)selection={task:1,element:s.organ}
     else if(version===80&&s.tab===1)selection={task:0,element:s.organ}
     else if(version===135&&rows.includes(s.axis))selection={task:1,element:s.organ,axis:rows.indexOf(s.axis)}
     else if(version===153&&s.term===6)selection={task:2}
     else if(version===154)selection={task:0,element:s.organ}
     else if(version===175)selection={element:[4,0,3,2,1][s.col]}
     else if(version===176)selection={task:1,element:s.organ}
     else continue
     label='分清形质、动作与取象'
   }
   if(item.version===178){
     if(version===54&&s.tab===0&&s.solar<24)selection={solar:s.solar,scale:2}
     else if(version===124&&s.tab===0)selection={solar:(3*s.dir+3+(s.dir%2?0:s.place))%24,scale:0}
     else if(version===125&&s.tab===0)selection={solar:(3*s.dir+3)%24,scale:0}
     else if(version===146&&s.frame===1)selection={scale:1}
     else if(version===149)selection={year:s.year,solar:s.solar,scale:1,record:s.sample===3?3:s.sample===6?1:s.sample===1?2:0}
     else if(version===153&&s.term===0)selection={scale:2}
     else if(version===164&&s.slip!==5)selection={record:s.slip===2?1:s.slip===3?2:0}
     else continue
     label='锁住交节时点 · 核对分期'
   }
   if(item.version===179){
     if(version===30&&s.tab===0)selection={markNo:s.sector===3?1:0,yaw:s.viewpoint?0:4}
     else if(version===55&&s.tab===0)selection={yaw:[0,7,3][s.viewpoint],top:1}
     else if(version===80&&s.tab===1&&[0,3].includes(s.organ))selection={markNo:s.organ===3?1:0}
     else if(version===124&&s.tab===0)selection={yaw:(s.dir+6)%8,top:1}
     else if(version===154&&[0,3].includes(s.organ))selection={markNo:s.organ===3?1:0}
     else if(version===178)selection={markNo:2}
     else continue
     label='换站位与图面 · 拆开左右'
   }
   if(item.version===180){
     if(version===21&&s.tab===0)selection={mode:[0,1,3,2][s.focus],stage:s.focus===2?1:0}
     else if(version===32&&s.tab===0)selection={mode:4,stage:2}
     else if(version===64&&s.tab===0)selection={mode:3,stage:1}
     else if(version===80&&s.tab===0)selection={mode:2,stage:1}
     else if(version===81&&s.tab===1)selection={mode:3,stage:1}
     else if(version===141)selection={mode:4,stage:1,slot:[6,0,2,4][s.season]}
     else if(version===178)selection={mode:4,stage:1}
     else if(version===179)selection={mode:2,slot:s.yaw,reverse:s.top}
     else continue
     label='换图问法 · 取样与分层'
   }
   if(item.version===181){
     if(version===31&&s.tab===0)selection={node:8+(s.pattern>>(s.at<3?3:0)&7)}
     else if(version===52)selection={mode:2,node:8}
     else if(version===80&&s.tab===0)selection={node:4+s.bits}
     else if(version===157&&s.pair===0)selection={mode:3,node:13}
     else if(version===180&&s.mode===2){
       const cell=(s.slot+(s.edge===0?7:0))%8
       const value=[7,3,2,1,0,4,5,6][s.reverse?(12-cell)%8:cell]
       selection={node:(8+value)>>(2-s.stage)}
     }else continue
     label='逐层添画 · 计数与关键画'
   }
   if(item.version===182){
     if(version===26&&s.tab===1)selection={topic:2,caseNo:s.basis===2?5:4}
     else if(version===80&&s.tab===1)selection={dir:[0,2,3,4,6][s.organ]}
     else if(version===109&&s.tab===0)selection={dir:4,topic:s.basis===1?0:2,caseNo:s.basis===2?5:4}
     else if(version===125&&s.tab===0)selection={dir:s.dir}
     else if(version===177)selection={dir:[0,2,3,4,6][s.element],topic:s.task===2?1:0}
     else if(version===181&&s.node>=8)selection={lock:1,dir:[3,7,6,1,0,2,4,5][s.node-8]}
     else continue
     label='并看两图 · 锁定不同对象'
   }
   if(item.version===183){
     if(version===31&&s.tab===0)selection={pattern:s.pattern,at:s.at,rule:[4,3,0,2][s.rule]}
     else if(version===98&&s.tab===0)selection={subject:1}
     else if(version===111&&s.tab===1||version===123&&s.tab===1)selection={pattern:s.pattern,at:s.at,rule:3}
     else if(version===140)selection={subject:0}
     else if(version===157&&s.pair!==2)selection={subject:s.pair?1:2}
     else if(version===181&&s.node>=8)selection={pattern:(s.node-8)*8+(s.node^7)%8,rule:2}
     else continue
     label='让画位和脏职各自作答'
   }
   if(item.version===184){
     if(version===31&&s.tab===0)selection={pattern:s.pattern,op:s.at+4}
     else if(version===31&&s.tab===1&&s.lessonCase===3)selection={pattern:[55,19,28,13,57,34][s.detail],op:[1,2,0,3,9,2][s.detail]}
     else if(version===44&&s.tab===2)selection={pattern:17,caseNo:2}
     else if(version===82&&s.tab===0)selection={pattern:[16,2,47,61][s.member],op:s.method?1:2}
     else if(version===123&&s.tab===1)selection={pattern:s.pattern,op:s.at+4}
     else if(version===181&&s.node>=8)selection={pattern:(s.node-8)*9,op:0}
     else if(version===183)selection={pattern:s.pattern,op:s.at+4}
     else continue
     label='选修 · 原形不动，换一种读法'
   }
   if(item.version===185){
     if(version===44&&s.tab===2)selection={supply:s.ground?0:2}
     else if(version===60&&s.tab===0)selection={supply:s.sample?0:1}
     else if(version===79&&s.tab===0)selection={third:s.person?4:2}
     else if(version===84&&s.tab===2)selection={aim:2}
     else if(version===120)selection={aim:s.tab===2?2:0}
     else if(version===150&&s.chart===1)selection={topic:2,station:1}
     else if(version===152&&s.object===0)selection={supply:s.left===s.right?1:0}
     else if(version===160)selection={topic:1,reverse:s.trace===1?1:0}
     else if(version===165)selection={third:s.left===2||s.right===2?1:s.left||s.right?5:0}
     else if(version===167)selection={supply:s.window===1?1:0,third:s.study===4?4:0}
     else if(version===174&&s.chart===1)selection={topic:2,supply:s.notes?0:2}
     else if(version===177&&s.element===0)selection={aim:s.task===2?1:0,station:1}
     else if(version===184&&s.caseNo===2)selection={model:1}
     else continue
     label='从三张材料走到修订，再沿原路查证'
   }
   if(item.version===186){
     if(version===13&&s.organ===4)selection={term:6}
     else if(version===25&&s.tab===0||version===133)selection={term:4,intent:1}
     else if(version===31&&s.tab===0||version===182)selection={term:2,intent:2}
     else if(version===103)selection={term:0,intent:2}
     else if(version===144)selection={term:4,intent:1}
     else if(version===148)selection={term:5,intent:1}
     else if(version===150||version===151)selection={term:4,intent:3}
     else if(version===153)selection={term:0,intent:1}
     else if(version===163)selection={term:1,intent:s.angle?2:0}
     else if(version===165)selection={term:3,intent:s.level?2:1}
     else if(version===166)selection={term:5,intent:s.event===1?3:0}
     else if(version===178)selection={term:8,intent:s.edge===0?3:0}
     else if(version===185)selection={term:[4,2,4][s.topic],intent:s.aim===2?3:2}
     else continue
     label='同一个词，先分清查什么'
   }
   if(item.version===187){
     if(version===13&&s.organ===3&&s.part===0)selection={frame:s.role===2?3:s.role===3?2:s.role===0?0:1}
     else if(version===54)selection=s.tab===1?{frame:s.role===1||s.role===2?1:0,aim:s.role===3?3:s.role===2?1:0}:{aim:3}
     else if(version===69&&s.tab===1)selection={aim:2}
     else if(version===72&&s.tab===2)selection={frame:s.frame}
     else if(version===72&&s.tab===3)selection={sheet:[2,0,1][s.proofStep]}
     else if(version===75&&s.tab===0&&s.organ===3)selection={duty:Number(s.ask===2)}
     else if(version===136&&s.organ===3)selection={frame:s.role===2?3:s.role===3?2:1}
     else if(version===164)selection={sheet:s.slip===2?1:s.sampled?0:2}
     else if(version===178)selection={sheet:s.record===1?1:0,aim:3}
     else continue
     label='治节 · 两张纸记了几个时点'
   }
   if(item.version===188){
     if(version===13&&s.part===2&&s.aspect===2&&[0,1,4].includes(s.organ))selection={site:s.organ===4?0:s.organ+3}
     else if(version===13&&s.part===2&&s.aspect===4&&[0,2,4].includes(s.organ))selection={site:s.organ?2:1,edge:Number(s.organ!==2)}
     else if(version===30&&s.tab<4)selection={site:s.tab===0?4:s.tab===1?5:1,edge:s.tab>1?2:0}
     else if(version===70&&s.tab===1)selection={site:2,clue:s.clue===3?0:s.clue,edge:s.clue===2?1:0}
     else if(version===70&&!s.tab&&[0,2,4].includes(s.fluid))selection={site:s.fluid?2:1,edge:Number(s.fluid!==2)}
     else if(version===73&&s.tab===0&&[0,1,4].includes(s.organ))selection={site:s.organ===4?0:s.organ+3}
     else if(version===73&&s.tab===1&&(s.site===0||s.site===2))selection=s.site?{site:3}:{edge:s.word,hide:(~s.mask)&3}
     else if(version===107&&s.tab===0)selection={edge:2}
     else if(version===110)selection={site:1,edge:s.tab===2?1:s.tab===0?2:0}
     else if(version===158&&s.mode===0&&s.spot!==2)selection={site:s.spot+4}
     else if(version===187)selection={ask:Number(s.aim===2)}
     else continue
     label='从外候反查，分开各条理由'
   }
   if(item.version===189){
     if(version===49)selection={person:s.person,season:[1,2,3,0][s.period],slip:s.office?0:2,time:s.timing}
     else if(version===111&&s.tab===0)selection={person:s.person}
     else if(version===111&&s.tab===1)selection={board:2,at:s.at,pattern:s.pattern}
     else if(version===111)selection={board:[1,0,0,2][s.account]}
     else if(version===145&&s.subjectNo===5)selection={board:1,merge:s.unique}
     else if(version===162&&s.set===1)selection={board:1,merge:s.unique}
     else if(version===183&&s.rule===3)selection={board:2,at:s.at,pattern:s.pattern}
     else if(version===188&&s.site===1)selection={person:0}
     else continue
     label='谋、断与统摄 · 哪一组材料可用'
   }
   if(item.version===190){
     if(version===20&&s.tab===0&&s.organ===3)selection={cell:s.inner}
     else if(version===33&&s.organ===3&&s.tab<2)selection={cell:s.inner,peer:[0,1,2,1,3][s.inner],edge:s.tab?s.lens:0}
     else if(version===109&&s.tab===0)selection={cell:s.basis===2?s.side:3,record:s.openSide?0:1}
     else if(version===134&&s.organ===3)selection=s.clue<5?{cell:s.clue}:s.clue===9?{edge:2}:{peer:s.clue-5,edge:1}
     else if(version===176&&!s.mode&&s.organ===3)selection={cell:s.inner}
     else if(version===177&&s.element===3)selection={cell:3,term:0}
     else if(version===188&&s.site===1&&s.edge===2)selection={cell:3}
     else continue
     label='锁定肺，分别核对兼性和施受'
   }
   if(item.version===191){
     if(version===50&&s.tab===1)selection={board:1,exchange:1-s.order}
     else if(version===104)selection={board:2,school:s.school}
     else if(version===105&&s.tab===0)selection={board:1,position:s.mask&1?s.position:2,exchange:s.mask&2?s.exchange:2}
     else if(version===105&&s.tab===1)selection=s.term===0?{strength:2}:s.term===1?{role:1}:{role:2}
     else if(version===106)selection={board:1,position:1}
     else if(version===157&&s.pair===0)selection={board:1,exchange:s.mask===3?1:2,swap:s.swap}
     else if(version===173&&[0,2,4].includes(s.pair))selection={board:s.pair===2?0:1,swap:s.swap}
     else if(version===190&&s.cell===1)selection={role:1,strength:2}
     else continue
     label='火字分问 · 位置能回答强弱吗'
   }
   if(item.version===192){
     if(version===15||version===29&&s.tab===0||version===100&&s.tab===0){
       const k=waterGap(version,s)?.edge
       if(![0,1,4,5,6,10,12,13].includes(k))continue
       selection={edge:k}
     }else if(version===46&&s.tab===0)selection={angle:8}
     else if(version===51)selection={angle:s.tab===3?7:1}
     else if(version===75&&s.tab===2)selection={angle:9}
     else if(version===97)selection=s.tab===0?{motion:s.motion}:{angle:2}
     else if(version===99&&s.tab===0)selection={angle:[4,3,5][s.region]}
     else if((version===137||version===160)&&[0,1,4,5,6,10,12,13].includes(s.edge))selection={edge:s.edge,trace:version===137?1-s.missing:s.trace}
     else if(version===148)selection={angle:7}
     else if(version===157)selection={angle:s.pair===2?0:9}
     else if(version===159)selection={angle:s.job===0?0:2}
     else if(version===187&&s.frame===3)selection={edge:6,angle:1}
     else if(version===188&&s.site===2)selection={angle:1}
     else if(version===191&&s.board===1)selection={angle:9}
     else continue
     label='从汗、尿两端反查共用段'
   }
   if(item.version===193){
     if(version===14&&s.tab===0)selection={kind:s.qi>=10&&s.qi<14?s.qi-10:0,lens:s.qi>=20?1:0}
     else if(version===28&&s.tab===1)selection={form:s.form}
     else if(version===28&&s.tab===2)selection={kind:s.kind,lens:s.ask===2?1:0}
     else if(version===29&&s.tab===2)selection={sense:1,lens:5}
     else if(version===35&&s.tab===2)selection={lens:2}
     else if(version===45&&s.tab===0)selection={sense:3,lens:5}
     else if(version===69&&s.tab===1)selection={kind:3,lens:2}
     else if(version===71&&s.tab===0&&s.meaning===3)selection={sense:1,lens:5}
     else if(version===78&&s.tab===0)selection={lens:s.axis===3?4:s.axis===2?3:2,given:Number(s.axis!==1)}
     else if(version===95&&s.tab===0&&s.dispute===2)selection={lens:4}
     else if(version===102&&s.tab===0)selection={kind:[[0,1],[0,2],[0,3],[1,2],[1,3],[2,3]][s.pair][s.focus]}
     else if(version===103)selection={lens:4}
     else if(version===132&&s.tab===0)selection={kind:3,lens:1}
     else if(version===139&&s.extra)selection={kind:(s.extra-1)%4,lens:Number(s.extra>4)}
     else if(version===153)selection={lens:5,sense:s.given?3:2}
     else if(version===192&&[10,11].includes(s.angle))selection={middle:s.angle===10?3:4}
     else continue
     label='先辨来路，再补气化两端'
   }
   if(item.version===194){
     if(version===14&&s.tab===2)selection={job:s.job}
     else if(version===28&&s.tab===3&&s.pair>0)selection=s.pair!==1?{panel:2,alternative:s.pair===2?s.readingNo:0}:s.readingNo===3?{panel:1,mask:2}:{job:[4,3,2][s.readingNo]}
     else if(version===45&&s.tab===2)selection={panel:1}
     else if(version===47&&s.tab===0)selection={job:s.job,mask:Number(!!(s.mask&16))+2*Number(!!(s.mask&8))}
     else if(version===48&&s.tab===2||version===72&&s.tab===2)selection={job:3}
     else if([67,69,70,137].includes(version))selection={panel:3,alternative:Number(version===67&&s.claim===0)}
     else if(version===98&&s.tab===0)selection=s.object===1?{panel:3}:{job:3}
     else if(version===101)selection=s.tab===1?{job:2}:{panel:4,alternative:Number(s.predicate>=2)}
     else if(version===102&&s.tab===0&&[0,3,4].includes(s.pair))selection={job:3}
     else if(version===136&&s.role<=1)selection={job:[1,0,s.role===0?4:2,3,4][s.organ]}
     else if(version===139&&[2,3,6,7].includes(s.extra))selection=[2,6].includes(s.extra)?{job:3}:{panel:2}
     else if(version===158&&s.mode===2)selection={job:s.spot}
     else if(version===193&&s.kind===1&&s.lens<=1)selection={job:3}
     else continue
     label='同一份血，换动词逐条核对'
   }
   if(item.version===195){
     if(version===16)selection=s.tab===3?{index:s.stepIndex}:s.tab===2?{layer:s.cell<5?1:2,index:s.cell%5}:{layer:4,index:s.tab===1?s.kind+1:3}
     else if(version===34)selection=s.tab===0?{index:s.moment}:s.tab===2?{layer:2,index:s.organ}:{layer:3,index:s.firstIssue===4?2:1}
     else if(version===76)selection=s.tab===1?(!s.sense?{index:3}:{layer:2,index:2}):s.tab===2?{layer:s.word===1?1:2,index:s.word===2?3:4}:{layer:2,index:s.emotion}
     else if(version===77)selection=s.tab===1?{layer:3,index:s.kind===2?2:1}:{layer:3}
     else if(version===112&&s.tab===0)selection={layer:4,index:3}
     else if(version===113)selection=s.tab===0?{layer:1,index:s.target?3:0}:{layer:3,index:s.tab===2?2:0}
     else if(version===114)selection=s.organ?{layer:2,index:s.organ}:{layer:5,index:s.slot===3?2:0}
     else if(version===147)selection=s.card<6?{index:s.card}:s.card<11?{layer:1,index:s.card-6}:{layer:2,index:s.card-11}
     else if(version===163)selection=s.missing?{layer:6}:s.entry<4?{layer:4,index:s.entry}:s.entry<=7?{layer:1,index:[0,2,4,4][s.entry-4]}:{layer:5,index:s.entry===10?3:2}
     else if(version===164&&s.slip<=2)selection={narrator:s.slip}
     else continue
     label='保留听闻记录，另换神志问法'
   }
   if(item.version===196){
     if(version===17&&s.tab===1&&(s.addendum||[0,4,5].includes(s.item)))selection=s.addendum?{subject:1}:{subject:s.item===0?3:s.item===4?2:0,vessel:s.item===0?1:0}
     else if(version===35&&[0,3].includes(s.tab))selection={subject:s.tab===0||s.sequence===1?1:0,kind:Number(!s.tab)}
     else if(version===85&&s.tab===0)selection={vessel:s.vessel,subject:s.subject,given:s.subject?s.extend:1,kind:s.subject,basis:Number(s.focus===3),paint:s.paint}
     else if(version===85&&s.tab===2||version===107&&s.tab===1)selection={subject:1,kind:s.kind}
     else if(version===104&&s.tab===0)selection={subject:1,kind:1,given:s.proof}
     else if(version===108&&s.tab<2)selection={subject:Number(s.sequence===1)}
     else if(version===145&&[5,11,15,17].includes(s.subjectNo))selection={subject:[15,17,5,11].indexOf(s.subjectNo),count:1+s.unique}
     else if(version===162&&s.set===1)selection={subject:2,count:1+s.unique}
     else continue
     label='把名单、联系、位置分栏'
   }
   if(item.version===197){
     if(version===18&&s.tab===1)selection={layer:5+s.vessel,atlas:1}
     else if(version===18&&s.tab!==3)selection={channel:s.channel,side:s.side,layer:s.tab===0?0:s.tab-1,atlas:1,file:0}
     else if(version===18&&!s.fine&&s.luo<12)selection={channel:s.luo,side:s.side,layer:2,atlas:1,file:0}
     else if(version===36&&s.tab===0)selection={account:s.account}
     else if(version===36&&s.tab===2)selection={channel:s.channel,side:s.side,layer:[0,0,0,2,1,3,4][s.layer],file:0}
     else if(version===53)selection={side:s.side,file:s.tab===0&&s.source===1?4:s.tab===1?8:1}
     else if(version===85&&s.tab===0||version===196)selection={layer:5+s.vessel,atlas:s.paint,file:0}
     else if(version===121&&s.tab===0)selection={channel:s.channel,side:s.side,file:(s.mask&3)+(s.mask&8?4:0)}
     else if(version===121&&s.tab===1&&!s.extra&&s.listed)selection={channel:s.channel,side:s.side,layer:s.layer+1,atlas:s.loc,file:0}
     else if(version===121&&s.tab===2)selection={account:s.account}
     else if(version===143)selection={channel:s.channel,layer:s.layer,side:s.side,atlas:s.atlas,file:0}
     else if(version===168&&s.kind===3&&s.entry===2)selection={file:Number(!!(s.shown&&s.atlas))}
     else continue
     label='先选可展示的范围，再看参照'
   }
   if(item.version===198){
     if(version===19&&s.tab<3||version===37&&s.tab<2||version===122&&s.tab===1||version===133){
       selection={channel:s.channel,shu:s.shu,side:s.side,topic:Number(s.tab===0)}
     }else if(version===19&&s.tab===3||version===37&&s.tab===2)selection={topic:4,mode:version===37?s.kind:Math.min(2,s.sample),side:s.side}
     else if((version===86&&s.tab===1||version===122&&s.tab===0||version===37&&s.tab===3)&&s.duet<2){
       selection={topic:3,pair:s.duet,channel:s.duet?10:6,shu:s.duet?0:1,side:s.side??0}
     }else if(version===86&&s.tab===0)selection={channel:s.branch?10:0}
     else if(version===122&&s.tab===2||version===37&&s.tab===3&&[2,4].includes(s.duet))selection={topic:2,channel:7,shu:0,pair:Number(version===122||s.duet===2),side:s.side}
     else if(version===168&&s.kind===3)selection=s.entry===2?{topic:4,atlas:s.atlas}:{topic:2,channel:7,shu:0,atlas:s.atlas}
     else if(version===179&&s.markNo<2)selection=s.markNo?{channel:0}:{channel:11}
     else if(version===197&&!s.layer&&(s.file&3))selection={channel:s.channel,side:s.side,shu:s.file&1?1:4}
     else continue
     label='锁定五输列，另读经水和循行'
   }
   if(item.version===199){
     if(version===29&&s.tab===2&&s.meaning===4||version===71&&s.tab===0&&s.meaning===4)selection={term:9}
     else if(version===38)selection={term:s.tab===2?s.dimension:s.tab===0?[10,12,11,12,11,3,10,5][s.clue]:s.tab===3?2:12}
     else if(version===58&&s.tab===2)selection={arm:s.arm,place:s.place,level:s.level,copy:!s.arm?5:!s.level?4:2}
     else if(version===58&&s.tab===0)selection={term:0,copy:s.depthWord?2:4}
     else if(version===89)selection={term:s.tab===1?11:12}
     else if(version===114&&s.tab===1)selection={term:11}
     else if(version===117)selection={term:s.tab===0?s.phrase:2}
     else if(version===138)selection={term:[10,12,11,12,11,3,10,5][s.clue],copy:[2,1,0,3,7,8][s.variant]}
     else if(version===164)selection={term:s.slip===3?13:12,copy:[2,1,0,3,7,6][s.slip]}
     else if(version===187)selection={copy:[3,0,8,2,6][s.sheet]}
     else continue
     label='分开腕格、描述和观察来路'
   }
   if(item.version===200){
     if(version===22&&s.tab===0)selection={window:Number(s.period===1)}
     else if(version===39&&s.tab===0)selection={prior:s.prior}
     else if((version===39||version===56)&&s.tab===2||version===116&&s.tab===1)selection={trend:s.tendency}
     else if(version===40&&s.tab===2)selection={trend:4}
     else if(version===43&&s.tab===0||version===116&&s.tab===0)selection={person:s.person,prior:s.prior,third:s.person,today:version===43?0:[1,0,2][s.current]}
     else if(version===56&&s.tab===1)selection={window:1}
     else if(version===116&&s.tab===2)selection={trend:2}
     else if(version===165&&s.level===0)selection={today:s.left===1?1:s.left===2?2:0}
     else if(version===167)selection={window:s.window===0?1:s.window===1?2:0,trend:s.window===6?4:s.window===7?3:0,prior:Number(s.window>=5)}
     else if(version===199&&[0,1,2,3].includes(s.copy))selection={third:s.copy===3?2:0,count:1}
     else continue
     label='换人或缩短窗口，再看平素和两势'
   }
   if(item.version===201){
     if(version===22&&s.tab===2||version===146)selection={panel:2,feature:[1,2,0,2,3,0][s.evil]}
     else if(version===87&&s.tab===0)selection={pattern:s.pattern}
     else if(version===87&&s.tab===2)selection={panel:2,feature:s.feature,weather:s.weather}
     else if(version===115&&s.tab===0)selection={panel:1,feature:s.limit,weather:s.weather}
     else if(version===115&&s.tab===2)selection={panel:2,feature:5}
     else if(version===149)selection={solar:s.solar,weather:[0,1,2,3,3,3,4][s.sample]}
     else if(version===178)selection={solar:s.solar,weather:s.record===2?1:s.record===3?3:0}
     else if(version===200)selection={panel:2,feature:5,weather:0}
     else continue
     label='把节气和观察分栏，另查所用的描述'
   }
   if(item.version===202){
     if(version===39&&s.tab===3&&s.causeMode===2||version===67)selection={}
     else if(version===45&&s.tab===1)selection={topic:s.object?0:2}
     else if(version===45&&s.tab===3&&s.pass)selection={topic:s.pass}
     else if(version===57&&s.tab===1)selection={topic:1,seen:s.sense,effect:s.effect}
     else if(version===57&&s.tab===0)selection={topic:2,edge:0}
     else if(version===57&&s.tab===2)selection={topic:s.comparison?0:2}
     else if(version===88&&s.tab===0)selection={topic:2,edge:s.forward,seen:[2,3,1,1,3][s.look]}
     else if(version===88&&s.tab===1)selection={topic:1,seen:[1,3,2,0][s.sight],edge:s.next?(s.loop?2:1):0}
     else if(version===88&&s.tab===2)selection={topic:3,organ:s.part}
     else if(version===138)selection={topic:1,seen:[1,1,2,2,2,3,1,3][s.clue]}
     else if(version===165&&s.level===6)selection={topic:1,edge:2}
     else if(version===199)selection={topic:2,seen:s.copy===8?0:3,dates:s.copy===0?2:0}
     else if(version===201&&s.panel===1)selection={}
     else continue
     label='分清命名、见闻与后续解释'
   }
   if(item.version===203){
     if(version===23&&s.tab===2)selection={scope:[0,1,2,0][s.layer],asked:Number(s.layer!==3)}
     else if(version===40&&s.tab===2)selection={scope:[2,1,0,1][s.scope]??0}
     else if(version===59&&s.tab===0)selection={scope:2,asked:Number(s.use===2)}
     else if(version===90&&s.tab===1)selection={mode:1,claim:s.mask===3?0:1}
     else if(version===90&&s.tab===2)selection={scope:2-s.scope}
     else if(version===118&&s.tab===1)selection={scope:s.ask===3?s.scope?2:0:2-s.ask,asked:Number(s.ask!==3||s.scope)}
     else if(version===165&&s.level<3)selection={scope:s.level,mode:1,claim:s.left===1||s.right===1?1:0}
     else if(version===166)selection={scope:s.event===4?0:2,material:s.event===1?1:3}
     else if(version===186&&s.term===3)selection={scope:s.intent===1?0:1,asked:s.shown}
     else if(version===199)selection={mode:1,claim:s.copy===9?0:s.copy<=1?2:1}
     else if(version===200)selection={scope:s.window?0:1}
     else if(version===202&&s.topic===2)selection={scope:s.edge?1:0,reason:0}
     else continue
     label='保持登记，改圈解释的范围'
   }
   if(item.version===204){
     if(version===32&&s.tab===3)selection={pattern:s.timing?2:1,dates:s.timing?0:2}
     else if(version===40&&s.tab===0)selection={pattern:s.site+2*s.nature}
     else if(version===40&&s.tab===1)selection={frame:s.frame,dates:s.readingMode===2?2:1}
     else if(version===59&&s.tab===2)selection={frame:s.frame,dates:s.timing?0:1}
     else if(version===118&&s.tab===0)selection={dates:s.copy?4:[2,0,1][s.moment]}
     else if(version===148)selection={dates:[1,0,3,2,1][s.record],frame:s.left<6?0:s.left<10?1:2}
     else if(version===166)selection={frame:s.frame,dates:[0,0,2,3,1][s.event],mid:Number(s.event===0),note:Number(s.lens===3)}
     else if(version===203&&s.asked)selection={mid:Number(Boolean(s.material&2)),dates:s.scope===2?0:1}
     else continue
     label='分两轨核差异，再查日期'
   }
   if(item.version===205){
     if(version===23&&s.tab===0)selection={ask:s.method===2?0:2}
     else if(version===43&&s.tab===0)selection={personal:Number(!s.prior)}
     else if(version===60)selection=s.tab===0?{ask:2,stamp:s.sample}:{ask:2,talk:s.tab===1?3:1}
     else if(version===84&&s.tab===1)selection={ask:s.point===2?2:1,talk:s.point===1?4:1}
     else if(version===120)selection=s.tab===0?{ask:1,sample:[1,2,3][s.rule]}:s.tab===1?{unit:2,sample:s.sample?4:0,copy:Number(!s.sample)}:{ask:2,talk:2}
     else if(version===164)selection={personal:Number(s.viewer!==0),copy:Number(s.slip===2)}
     else if(version===167)selection={ask:1,flip:s.display,sample:s.study===4?2:s.study===5?1:!s.study?1:3}
     else if(version===185&&s.station===4)selection={talk:5,ask:1}
     else if(version===199)selection={copy:Number(s.copy===0),unit:1}
     else if(version===200)selection={unit:s.count,copy:Number(!s.third),sample:[0,1,4][s.third]}
     else if(version===203)selection={ask:s.mode?2:s.scope?1:0,talk:s.mode?3:0}
     else continue
     label='按人、事件和测次重新归并'
   }
   if(item.version===206){
     if(version===27&&s.season!==2)selection={solar:[0,6,0,12,18][s.season],trial:s.tab===1?s.caseNo+1:0,organ:s.tab===2?s.other+1:0,lens:s.tab===0?s.source:0}
     else if(version===55&&s.tab===1)selection={solar:0,trial:s.caseNo+1}
     else if(version===55&&s.tab===2)selection={organ:s.organ,trial:0,aside:1}
     else if(version===124&&s.tab===1)selection={aside:s.scale?3:2}
     else if(version===126&&s.season!==2)selection={solar:[0,6,0,12,18][s.season],trial:!s.organ&&s.tab===2?s.caseNo+1:0,organ:s.organ,lens:s.tab===1?s.source:0}
     else if(version===149&&s.year===2)selection={solar:s.solar,lens:2}
     else if(version===178&&s.year===2)selection={solar:s.solar,edge:s.edge,lens:s.scale===1?2:0}
     else if(version===201)selection={solar:s.solar,lens:2}
     else if(version===204&&s.note===1)selection={aside:2}
     else continue
     label='锁定一刻，对照法时和休王'
   }
   if(item.version===207){
     if(version===21)selection=s.tab===0?{panel:1}:s.tab===1?{panel:s.move===0?3:0,time:s.move===5?1:0}:{panel:s.kind===0?3:0,time:s.kind===5?1:0}
     else if(version===32&&s.tab>=2)selection={time:s.tab===3&&s.timing?1:0}
     else if(version===64&&s.tab===0)selection={panel:1,stance:s.eye?1:2}
     else if(version===81&&s.tab<=2)selection=s.tab===0?{mask:s.cover?1:3}:{time:s.tab===1?2:0}
     else if(version===119&&s.tab===0)selection={time:s.merged?0:1,flip:s.reverse}
     else if(version===141)selection={mask:s.reference===4?1:3,time:s.span===0?3:1}
     else if(version===154)selection={mask:s.one+2*s.two}
     else if(version===155)selection={panel:4,mask:s.missing===1?1:3}
     else if(version===156)selection={time:s.time,flip:s.flip}
     else if(version===180&&s.mode===3)selection={panel:1,eyes:Number(s.stage!==0)}
     else if(version===204)selection={time:[1,2,0,1,3,2][s.dates],flip:Number(s.dates===3)}
     else if(version===206)selection={time:1,base:s.edge===0?1:0}
     else continue
     label='只改参照端或观点，再看原图'
   }
   if(item.version===208){
     if(version===20&&s.tab===1)selection={model:Number(s.tie!==0),edge:0}
     else if(version===33&&s.tab===2)selection={model:Number(s.trial>=2),edge:s.trial===2?2:s.trial===0&&s.sample===3?1:0,limit:s.sample%4}
     else if(version===33&&s.tab===3)selection={col:s.col}
     else if(version===83)selection=s.tab===0?{model:1,phase:s.metal+1,edge:2}:s.tab===1?{model:1,limit:s.water?1:0}:{limit:s.extra%3}
     else if(version===123)selection={probe:s.tab===2?3:0}
     else if(version===175)selection={col:s.col,probe:s.mask?0:2}
     else if(version===177)selection={col:[1,4,3,2,0][s.element],probe:s.show?0:2}
     else if(version===190)selection={probe:s.ask?3:0,col:2}
     else if(version===207)selection={probe:s.panel===3?1:0}
     else continue
     label='拆开归组框和三条作用线'
   }
   if(item.version===209){
     if(version===31&&s.tab===0)selection={mode:1,note:s.rule===3?1:3}
     else if(version===44&&s.tab===0)selection={seen:Number(!s.bark),note:s.question>=2?4:0}
     else if(version===123)selection={mode:1,note:s.tab===1?3:1}
     else if(version===151)selection={pair:Number(s.record===0),note:6}
     else if(version===152)selection={seen:Number(s.rightNote!==2),look:s.words,pair:s.rightNote===1?2:0}
     else if(version===169)selection={aim:s.side===4?2:s.side===5?1:0,pair:3}
     else if(version===177)selection={seen:s.show,aim:Number(s.task===1),extra:s.motion}
     else if(version===185)selection={pair:s.third===4?3:s.third===0?0:1,seen:Number(s.supply!==3),look:s.reverse}
     else if(version===187)selection={note:6,seen:s.note}
     else if(version===208)selection={mode:Number(s.probe!==3),note:s.probe===3?6:3}
     else continue
     label='保留最小相似点，再换一例'
   }
   if(item.version===210){
     if(version===26)selection={target:1,mask:s.tab===2&&s.trait!==1?4:0}
     else if(version===31&&s.tab>=2)selection={note:s.tab===3?4:1,record:Number(s.tab===3)}
     else if(version===80)selection={target:Number(s.tab===1),note:5}
     else if(version===84&&s.tab===0)selection={direction:s.scheme,mask:s.structure?1:0}
     else if(version===169)selection={target:2,mask:16}
     else if(version===184)selection={direction:Number(s.op===2),note:5}
     else if(version===185)selection={target:s.topic,direction:s.reverse,note:s.station===1?2:0}
     else if(version===209)selection={note:s.note===4?2:5,mask:s.seen?1:0}
     else continue
     label='保留同一图框，另核相反方向'
   }
   if(item.version===211){
     if(version===61&&s.tab<2)selection={field:0}
     else if(version===91)selection={field:s.tab===0?0:4}
     else if(version===127&&s.tab===0)selection={field:3,third:3}
     else if(version===127&&s.tab===2)selection={field:3,left:2,third:1}
     else if(version===144)selection={left:s.material,field:s.slip===2?3:s.slip===1?4:1}
     else if(version===169)selection={left:2,field:s.side===4?4:3}
     else if(version===170&&!s.mode)selection={left:s.left,right:s.right,hide:Number(!s.b)}
     else if(version===170&&s.mode<3)selection={left:s.mode===1?3:4,field:3}
     else if(version===209&&!s.mode)selection={third:s.pair?1:0,field:4}
     else continue
     label='只锁一个字段，再加第三例'
   }
   if(item.version===212){
     if(version===62&&s.tab===0)selection={part:s.plant?s.part===7?4:3:s.part===6?2:s.part===4?1:0,axis:1}
     else if(version===62&&s.tab===2)selection={module:2+s.exception,proof:Number(s.detail)}
     else if(version===63&&s.tab===2)selection={module:4,context:[1,3,4][s.dimension]}
     else if(version===92&&s.tab===0)selection={axis:[1,2,0][s.word]}
     else if(version===92&&s.tab===2)selection={part:s.plant?3:1,axis:1}
     else if(version===93&&s.tab===1)selection={module:4,context:[0,1,3][s.topic]}
     else if(version===128&&s.tab===0&&s.segment<3)selection={part:s.segment+5,axis:1,module:1}
     else if(version===129)selection={module:4,context:1}
     else if(version===171)selection={module:2+s.kind,proof:s.packet}
     else if(version===211)selection={module:0,mass:s.field===3?1:0}
     else continue
     label='分开看长势、所取之处和所述方向'
   }
   if(item.version===213){
     if(version===20&&s.tab===0)selection={organ:s.organ,inner:s.inner,kind:1}
     else if(version===41&&s.tab===0)selection={organ:s.organ,kind:2,inner:[2,4,1,0,3][s.chartNo]}
     else if(version===61&&s.tab<2)selection={taste:s.taste,inner:s.tab?s.sub:2,rule:s.tab}
     else if(version===91&&s.tab===0)selection={taste:s.lock?0:[0,2,3,4,1][s.a],kind:0}
     else if(version===130)selection=s.tab===2?{taste:s.taste,rule:1}:s.tab===1?{organ:s.organ,inner:3,kind:2+s.viewpoint}:{organ:s.organ,inner:[2,4,1,0,3][s.chartNo],kind:2}
     else if(version===134&&s.clue<5)selection={kind:1,organ:s.organ,inner:s.clue}
     else if(version===176&&!s.mode)selection={kind:1,organ:s.organ,inner:s.inner}
     else if(version===190)selection={kind:1,organ:3,inner:s.cell}
     else if(version===211)selection={taste:2,rule:1,kind:0}
     else continue
     label='固定味或脏位，换表头再反查'
   }
   if(item.version===214){
     if(version===42&&s.tab===2)selection={chart:s.chart,spot:s.spot}
     else if(version===66&&s.tab===0)selection={chart:s.chart,spot:s.spot}
     else if(version===95&&s.tab===1)selection={edition:1,clock:1}
     else if(version===96&&s.tab===0)selection={chart:s.chart,mask:s.named?7:6}
     else if(version===132)selection={clock:s.tab===0&&s.moment!==2?3:1}
     else if(version===150)selection={chart:s.chart,spot:s.spot,mask:s.reveal?7:3}
     else if(version===172)selection={edition:s.variant,mask:s.variant?s.extra:s.mask}
     else if(version===174&&s.chart<8)selection={chart:s.chart,spot:s.spot,mask:s.notes?7:3}
     else if(version===210)selection={clock:s.record===1?2:1}
     else if(version===212&&s.module===4)selection={edition:1,neighbor:1}
     else continue
     label='守住本格，再查后说落在哪一稿'
   }
   if(item.version===215){
     if(version===24&&s.tab===3)selection={mode:5,chart:s.chart,spot:s.spot}
     else if(version===24&&s.tab===2)selection={other:1}
     else if(version===65)selection={mode:1,other:1}
     else if(version===66&&s.tab===0)selection={mode:5,chart:s.chart,spot:s.spot}
     else if(version===94)selection={other:1,swap:s.tab===0?s.reverse:0}
     else if(version===106)selection={material:s.material,mode:Number(s.formula===2)}
     else if(version===131)selection={mode:4,challenge:s.challenge}
     else if(version===132&&s.tab===0)selection={mode:3,moment:s.moment}
     else if(version===150)selection={mode:5,chart:s.chart,spot:s.spot,mask:s.reveal?3:1}
     else if(version===173)selection={mode:s.pair===4?2:0,swap:s.swap}
     else if(version===174&&s.chart<8)selection={mode:5,chart:s.chart,spot:s.spot,mask:s.notes?3:1}
     else if(version===191)selection={mode:2,swap:s.swap}
     else if(version===214)selection={mode:5,chart:s.chart,spot:s.spot,mask:Number(Boolean(s.mask&2))+2*Number(Boolean(s.mask&4))}
     else continue
     label='两条说明逐边查，换位看哪一条待核'
   }
   if(item.version===216){
     if(version===60)selection={goal:3,talk:1}
     else if(version===63)selection={goal:0,talk:3}
     else if(version===84)selection={goal:s.tab===2&&s.topic===1?3:0,talk:1}
     else if(version===92||version===212)selection={goal:1,talk:6}
     else if(version===93)selection={goal:2,talk:5}
     else if(version===127||version===169)selection={goal:2,third:0}
     else if(version===131||version===214||version===215)selection={goal:3,talk:4}
     else if(version===170||version===213)selection={goal:0}
     else if(version===185)selection={third:s.third===5?0:s.supply===1?1:3,goal:s.aim===2?3:1}
     else if(version===205)selection={goal:3,talk:1,third:s.copy?1:0}
     else if(version===211)selection={axis:Number(s.field===2),third:s.third===7?0:3}
     else continue
     label='另用七例中的两项检验概括'
   }
   if(item.version===217){
     if(version===31&&s.tab===1&&s.lessonCase===1)selection={pattern:[63,50,30][s.detail],at:4}
     else if(version===31&&s.tab===0)selection={pattern:s.pattern,at:s.at,lens:[4,3,0,5][s.rule]}
     else if(version===82)selection={lens:s.tab===1?11:9}
     else if(version===111&&s.tab===1)selection={lens:3,at:s.at,pattern:s.pattern}
     else if(version===123&&s.tab===1)selection={pattern:s.pattern,at:s.at,lens:5}
     else if(version===183)selection={pattern:s.pattern,at:s.at,lens:[0,0,5,3,1][s.rule]}
     else if(version===184)selection={pattern:s.pattern,at:s.op>=4&&s.op<10?s.op-4:4,lens:s.op>=4&&s.op<10?11:1}
     else if(version===185)selection={lens:2,mask:s.supply===2?1:3}
     else if(version===209)selection={lens:s.mode?5:10}
     else if(version===210)selection={lens:7,mask:s.layer?3:0}
     else continue
     label='在六画图上分别框全图、局部和附说'
   }
   if(item.version===218){
     if(version===25)selection={term:s.tab===0?3:0,guide:1}
     else if(version===151||version===187)selection={term:0,intent:version===187&&s.aim===1?2:1}
     else if(version===160)selection={term:0,guide:2,intent:1}
     else if(version===163||version===185)selection={term:2,guide:4,intent:2}
     else if(version===165||version===203)selection={term:1,intent:version===203&&!s.asked?0:3}
     else if(version===168||version===198)selection={term:3,guide:1,intent:version===198&&s.topic===0?3:1}
     else if(version===186)selection={term:s.term===0?2:s.term===3?1:0,intent:s.intent,request:s.request}
     else if(version===181||version===217)selection={guide:5}
     else continue
     label='四组词在目录中分别找课和回题'
   }
   if(item.version===219){
     if(version===54&&s.tab===1)selection={caseNo:s.role===2?1:0}
     else if(version===72||version===187)selection={caseNo:s.frame===1?1:0}
     else if(version===28)selection={caseNo:s.tab===3&&s.pair===3?2:4}
     else if(version===47)selection={caseNo:s.job===3?3:s.job===1?2:4}
     else if(version===194)selection={caseNo:!s.panel&&s.job===3?3:!s.panel&&s.job===1?2:4}
     else if(version===48||version===136)selection={caseNo:3}
     else if(version===51)selection={caseNo:s.tab===3?5+s.context:7}
     else if(version===37||version===133||version===198)selection={caseNo:10,channel:s.channel,shu:s.shu}
     else if(version===122)selection={caseNo:8}
     else if(version===164)selection={backTo:3}
     else if(version===186||version===218)selection={caseNo:version===218&&s.term===3?8:9,backTo:1}
     else continue
     label='核对原行、题位和返回的位置'
   }
   if(item.version===220){
     if(version===50||version===157)selection={topic:1,margin:6,show:1}
     else if(version===84)selection={topic:4,margin:14,show:1}
     else if(version===97)selection={margin:9,show:1}
     else if(version===106||version===173)selection={margin:3,show:1}
     else if(version===118)selection={topic:2,copy:s.copy||0,show:1}
     else if(version===163)selection={margin:s.entry===8?8:s.entry===2?1:7,show:1}
     else if(version===165||version===203)selection={topic:2,margin:13,show:1}
     else if(version===170)selection={margin:2,show:1}
     else if(version===174)selection={margin:12,show:1}
     else if(version===185)selection={topic:4,margin:s.supply===6?15:14,copy:Number(s.supply===1),show:1}
     else if(version===186||version===218)selection={topic:2,show:1}
     else if(version===194)selection={edge:Number(s.job===3)}
     else if(version===198)selection={topic:3}
     else if(version===219)selection={topic:[8,10].includes(s.caseNo)?3:0,edge:Number(s.caseNo===3)}
     else continue
     label='点一条关系看所据，换一张旁读再数'
   }
   if(item.version===221){
     if(version===151)selection={target:2,aim:1,slip:s.record}
     else if(version===160||version===192)selection={reverse:s.trace}
     else if(version===165||version===203)selection={aim:1,review:3}
     else if(version===170||version===216)selection={target:1}
     else if(version===177)selection={target:2,review:2}
     else if(version===185)selection={target:s.topic===1?2:1,slip:Number(s.supply===1),aim:1}
     else if(version===186)selection={review:4}
     else if(version===220)selection={aim:1,slip:s.copy}
     else continue
     label='保留自己选的理由，换张图再判断'
   }
   if(item.version===222){
     if(version===138||version===164||version===220)selection={topic:5}
     else if(version===167||version===205)selection={topic:3}
     else if(version===185||version===186)selection={topic:1}
     else if(version===192)selection={topic:0}
     else if(version===198)selection={topic:1}
     else if(version===204)selection={topic:2}
     else if(version===211)selection={topic:4}
     else if(version===221)selection={topic:s.aim?5:s.topic===1?4:0}
     else continue
     label='回看第一次理由，再做一例'
   }
   if(item.version===223){
     selection={slip:version===220?2:version===218?1:0}
     label='试分这题能用的材料'
   }
   if(item.version===224){
     selection={edge:version===220?1:version===223?s.tie===1?2:0:version===219?3:0}
     label='核对这一项能说明什么'
   }
   if(item.version===225){
     selection={entry:version===135?6:version===192?2:version===35?3:version===46||version===67?5:version===224&&s.edge===3?7:0}
     label='比较问题和来路'
   }
   if(item.version===226){
     selection={sense:version===225&&s.entry===4?1:0,origin:version===35||version===193||version===225&&s.entry===4?1:0}
     label='把相资的两个方向拆开'
   }
   if(item.version===227){
     selection={arrow:version===193?2:version===186?4:version===40?1:0,note:version===88?1:0}
     label='用方向图辨别命名条件'
   }
   if(item.version===228){
     const lane=version===47?[1,3,2,1,0][s.job]??0:version===67||version===70?3:version===194&&s.panel===0?1:0
     selection={lane,index:[0,5,6,9][lane]}
     label='按一项结果反查所有来路'
   }
   if(item.version===229){
     selection={focus:version===75||version===46?1:version===228?3:2,role:version===111||version===189?3:2,time:version===49?3:0}
     label='把疏泄的一支收起再问'
   }
   if(item.version===230){
     selection={pair:version===75||version===159?2:0,ask:version===229?1:version===46||version===192?2:0}
     label='逐项核脾升，再换燥润参照'
   }
   if(item.version===231){
     selection={pair:version===119||version===100?1:0,liquid:version===67||version===228?1:0,mask:version===18||version===36||version===143?1:7}
     label='把经脉、分工和协作分层读'
   }
   if(item.version===232){
     selection={region:version===99?s.region:0,model:version===51||version===219?1:0,mask:version===139?1:version===192?2:3}
     label='换一张签，核三焦所问'
   }
   if(item.version===233){
     selection={branch:version===192?s.branch:version===100&&s.left===0?0:1,fromEnd:version===192?s.trace:version===137?1:0,note:version===160?3:version===232?2:0}
     label='点出水路首个缺项'
   }
   if(item.version===234){
     selection={place:version===35?0:2,topic:version===112||version===196?1:version===195&&s.layer===3&&s.index===2?2:0}
     label='同一经历换解释，部位另外核'
   }
   if(item.version===235){
     const channel=Number.isInteger(s.channel)&&s.channel<12?s.channel:0
     const layer=[0,1,0,2,3][s.layer]||0
     selection={channel,source:channel,side:s.side===1?1:0,layer,line:version===197&&s.atlas?1:0}
     label='锁住两张点签，换经再查'
   }
   if(item.version===236){
     const channel=s.channel>=0&&s.channel<12?s.channel:0
     const shu=version===235?[[1,4],[0,2],[3,4]][s.position][0]:s.shu>=0&&s.shu<5?s.shu:1
     selection={channel:version===235?s.source:channel,shu,side:s.side===1?1:0,field:version===86?6:version===198&&s.topic===0?4:1}
     label='固定一格，反查所有候选'
   }
   if(item.version===237){
     selection={window:version===200&&s.window?2:0,season:version===201?Math.floor(s.solar/6):0,today:version===200&&s.today===1?2:0}
     label='把平素和当次各放一行'
   }
   if(item.version===238){
     selection={panel:version===202&&s.topic===2||version===88&&s.tab===0?1:0,scope:version===202&&!s.topic?[1,2,0][s.sense]??0:2}
     label='核名称范围，再查先后'
   }
   if(item.version===239){
     const panel=Number([30,71,74].includes(version))
     selection={panel,peek:version===199?1:0,...(version===30?{aT:s.tongueZone,bT:s.tongueZone}:{})}
     label='选甲乙两格，分查位置和时间'
   }
   if(item.version===240){
     selection={scope:version===203?s.scope:version===204?2:version===239?0:1,aim:version===205?1:0}
     label='同名的两种解释各查一遍'
   }
   if(item.version===241){
     selection={object:version===177?s.element:version===190?3:0,base:version===207&&s.base===2?0:1}
     label='用同一份材料分别作答'
   }
   if(item.version===242){
     const start=version===241?s.object:version===190?3:version===208?(s.model?3:4):version===20||version===134?s.organ:0
     selection={start,layer:Number(version===190||version===134||version===20&&s.tab===0),inner:version===20?s.inner:version===190?s.cell:version===134&&s.clue<5?s.clue:(start+2)%5}
     if(version===20&&s.tab===1){
       if(s.tie===3){selection.start=(start+3)%5;selection.reverse=1}
       selection.degree=Number(s.tie===2||s.tie===3)
     }
     label='锁住两端，分查方向和程度'
   }
   if(item.version===243){
     if([178,201,206].includes(version))selection={solar:s.solar,edge:version===201?1:s.edge,organ:version===206?s.organ:0}
     else if(version===27||version===126)selection={solar:[0,6,6,12,18][s.season],special:Number(s.season===2),organ:version===27?(s.tab===2?s.other+1:0):s.organ}
     else if(version===237)selection={solar:s.season*6}
     else if(version===242)selection={organ:s.start}
     else selection={mode:version===125?2:0}
     label='顺两栏找第一处分歧'
   }
   if(item.version===244){
     const pattern=[31,183,184,217].includes(version)&&Number.isInteger(s.pattern)?s.pattern:42
     selection={pattern,at:Number.isInteger(s.at)&&s.at>=0&&s.at<6?s.at:1,firstOp:version===184&&s.op<=3?s.op:0,scope:Number(version===217&&s.lens===4)}
     label='并排记两路，再倒查可能的起图'
   }
   if(item.version===245){
     const target=version===151?(s.caseNo?1:2):version===229||version===210?2:version===109?1:0
     selection={target,packet:target,way:version===26||version===109?s.clue:version===244||version===184?6:4}
     label='按职分回查九种来路'
   }
   if(item.version===246){
     const note=({240:0,239:1,164:1,245:2,241:3,210:3,224:4,220:4,209:5,185:5,222:6,205:7,236:7})[version]
     selection={note,shown:1}
     if(version===220&&s.topic<2)Object.assign(selection,{topic:s.topic,edge:s.edge,mask:s.mask,copy:s.copy})
     label='选一条追问，核对原件数'
   }
   if(item.version===247){
     const left=[91,170,211].includes(version)?s.left:version===144?s.material:version===216?s.third:3
     selection={target:Number.isInteger(left)&&left>=0&&left<7?left:3,mask:version===211?[0,1,2,32,64][s.field]:version===127?32:128,field:version===224?7:6}
     label='带回七例，自己挑下一栏'
   }
   if(item.version===248){
     const index=version===247?s.target:version===91?s.left:1
     selection={sample:Number.isInteger(index)&&index>=0&&index<7?index:1,field:version===61?5:version===129?3:version===63?2:4,stage:version===93&&s.stateNo===0?2:0}
     label='只改一个字段，重核两张材料卡'
   }
   if(item.version===249){
     if(version===212)selection={part:s.part,axis:[0,1,4][s.axis],kind:Number(s.module===3),proof:[1,3,2,0][s.proof]}
     else if(version===171)selection={kind:s.kind===1?1:0,season:s.season?2:0,proof:[1,3,2,0][s.packet]}
     else if(version===128)selection={part:5+Math.min(2,s.segment),axis:1}
     else if(version===63)selection={season:s.season,axis:5}
     else selection={axis:version===248?4:0}
     label='把长势和寒温分开，再换时地'
   }
   if(item.version===250){
     if(version===213)selection={taste:s.taste,rule:s.rule,kind:s.kind,organ:s.organ,inner:s.inner,mask:s.shown?7:6}
     else if(version===41||version===130)selection={kind:2,organ:s.organ,inner:[2,4,1,0,3][s.chartNo]}
     else if(version===61)selection={rule:1,taste:s.taste,inner:s.sub}
     else if(version===242)selection={kind:1,organ:s.start,inner:s.inner}
     else selection=version===190?{kind:1,organ:3,inner:s.cell}:{}
     label='固定对象，点格检查不同层的依据'
   }
   if(item.version===251){
     const relation=version===94?s.relation:version===24?s.pair:3
     selection={event:[0,1,2,3,3,4,5][relation],speaker:Number((relation===4)!==Boolean(version===94&&s.reverse)),time:version===215&&s.moment===0?0:1}
     label='换叙述角度，保留同一条关系'
   }
   if(item.version===252){
     const edition=Number(version===106?s.formula===1:version===215?s.mode===1:version===251&&s.plan===1)
     selection={edition,['t'+edition]:Number(!(version===215&&s.mode===3&&!s.moment||version===251&&!s.time))}
     label='发起异议，再找独立支持'
   }
   if(item.version===253){
     const term=version===71?7:version===243?6:[194,228].includes(version)?5:[19,122,236].includes(version)||version===198&&s.topic===4?4:version===80?3:version===26||version===20?2:[77,163,234].includes(version)||version===186&&s.term===1?1:0
     const ask=term===7?Number(s.meaning===5):term===6?Number(s.mode===2):term===5?version===194?Math.min(3,s.job):s.lane===2?2:s.index===5?3:0:term===4?Number(version===236||version===19&&s.tab===1):term===3?Number(s.tab===0):term===2?Number(version===20):term===1?Number(version===234):version===198?2:0
     selection={term,ask}
     label='保留这个对象，重选要问的那一层'
   }
   if(item.version===254){
     const unit=[44,217,244].includes(version)?0:[185,226,249].includes(version)?2:version===243?3:[206,230,234,253].includes(version)?4:version===245?6:5
     selection={unit,sheet:version===230?4:version===234?s.topic===2?3:2:version===236?2:version===249?3:version===250?1:0}
     label='换例回放所见、特征和条件'
   }
   if(item.version===255){
     const topic=[220,246].includes(version)?s.topic:version===240?2:version===254?s.unit===4?3:4:version===222||version===195?0:4
     selection={topic,seen:2,marked:1}
     label='用四个短句重讲，请同伴指出依据'
   }
   if(item.version===256){
     const way=version===221?[0,3,2][s.topic]:version===220||version===255?[2,2,5,1,4][s.topic]:({192:0,198:1,204:4,205:4,211:3,228:2,233:0,236:1,237:4,240:5,247:3})[version]
     selection={way}
     label='从头比较两种图的依据'
   }
   if(item.version===257){
     const index=[192,198,204,205,211,220,226,230,235,239,242,251].indexOf(version)
     selection={topic:version===222?s.topic:version===256?[1,0,4,7,2,3][s.way]:index}
     label='分开看首答、用提示与未见例'
   }
   if(item.version===258){
     selection={}
     label='跨图盲练 · 先选依据再揭题'
   }
   options.push({version:item.version,selection,label,...(item.practice?{practice:true}:{})})
 }
 return options
}
