import {row,compare} from './timeAtlasStudyKit.js'
import {reading} from './timeAtlasSeminarKit.js'
import {studio,sources,on,ledger,fork} from './timeAtlasSeminarInquiry.js'
import {regions,wheels} from './timeAtlasBookRegions.js'

const routes=['经脉文字','肝血涵养','木气条达']
const notes=['从传统行文里经脉与目的联系入手。','从血对目的濡养出发讨论。','取木的舒展来说明一种功能联系。']
const material=mask=>sources('三条整体理由各自展开',mask,routes)
const plate=(c,i)=>regions.render({...regions.initial,tab:2,part:i,plane:1},c).plot
const choose=i=>row('眼图只标这个部位','part',wheels.map(x=>x[0]),i,3)
const wheel=i=>reading('在五轮图中看这一处',30,{tab:2,part:i})
const bids=b=>['BRJ9ZWFJ','ARJLACHV',b?'BRF7PQKD':'',on(b,0)?'BRMNH5CB':'',on(b,1)?'BRLS3B9T':'',on(b,2)?'BREXY24A':''].join(' ')
function eye({whole:w,mask:b,part:i},c){
 const [area,name,link]=wheels[i]
 const note=w?b?'留下的是开窍的理由，五轮仍可按各部来读。':'三条解释已收起，分区材料仍在。':area+'按'+name+'这格联系'+link+'。'
 return {title:(w?'整目':'只看'+area)+' · '+name+'作参照',
  controls:choose(i)+row('本题所问','whole',['这一处','整目'],w,2)+material(b),
  plot:plate(c,i)+ledger(routes.map((n,j)=>[n,on(b,j)?notes[j]:'收起',on(b,j)?w?'用于整体讨论':'另问整目':'',on(b,j)&&!!w])),
  caption:'眼图上的选区只代表所选一轮。切到整目，改读下面三条理由。',bodyText:note,
  contrast:'开窍和局部分候各有所问。眼部一格不能代替全部联属。',bids:bids(b),
  quiz:['现在可以回答哪一层问题？',['所选一轮','整目的开窍理由','没有展开的整体理由','整眼只归一脏'],w?b?1:2:0,note],
  wrong:{3:'局部与整体的范围不同。换到另一个部位再看。'},links:[wheel(i),reading('整面与局部',74,{whole:w})]}
}
function branches({reason:i,mask:b},c){
 const ok=on(b,i)
 return {title:routes[i]+' · '+(ok?'保留':'待核'),controls:material(b)+row('核对其中一路','reason',routes,i),
  plot:fork('三条理由分列，连线不代表身体路线','肝与目',routes.map((x,j)=>[['联系','濡养','取象'][j],x,on(b,j)]))+
    compare('当前理由',ok?notes[i]:'这一路已经收起','体表图谱',c.short[11]+'的体表节选没有提供眼部终点。'),
  bodyText:ok?notes[i]:'只撤去选中的理由，其他各路仍可单独检查。',caption:'只核对文字，图上不增设眼部点位。',
  contrast:'传统说明与模型的覆盖范围要分开。',bids:bids(b),
  quiz:['眼下能用“'+routes[i]+'”作这一路的理由吗？',['能','暂时不能','可画到眼内'],ok?0:1,ok?notes[i]:'这项材料未列。'],
  links:[reading('核对肝经体表节选',36,{tab:1,channel:11}),reading('查肝经文字层',36,{tab:2,channel:11,layer:0})]}
}
function tears({part:i,tear:t},c){
 return {title:wheels[i][1]+' · '+(t?'泪另列':'仅分区'),controls:choose(i)+row('五液联属','tear',['收起','列出'],t,2),
  plot:plate(c,i)+ledger([['按部位',wheels[i][0]+' · '+wheels[i][2]],['按五液',t?'肝与泪的联属':'该项未列','',!!t],['实际观察','未提供']]),
  caption:'两栏各自查材料。',bodyText:'讨论泪与目的联系，不能反推眼部某一分区的实测情况。',
  contrast:'五轮按部位，八廓另有方位规则。',bids:'ARJLACHV AR7SZVBD '+(t?'BRQDEPRC BRY7QYZJ':''),
  quiz:['能从这张图填入个人的流泪情况吗？',['能','没有观察材料'],1,'这里展示的是传统联系。'],
  links:[reading('五液的泪',70,{fluid:0}),reading('换到方位读法',30,{tab:3,eye:1})]}
}
export const eyeReasons=studio(110,{whole:1,mask:7,part:3,reason:0,tear:1},'PBRF7PQKD PBRJ9ZWFJ PARJLACHV PBRQDEPRC PAR7SZVBD PBRPNSE4P PBR6UFUV7 PBRL3966E',
 'D12.0 D12.2 F02.3 pair.5 Q11.1',[
 ['整目与五轮',eye],['三路各查',branches],['泪另列',tears]
])
