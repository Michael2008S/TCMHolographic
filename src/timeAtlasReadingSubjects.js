// The desk retains only one of these fixed subjects and a choice index.
// Further objects for practice do not become search aliases.
export const subjectRoutes=[
 ['水',[
  ['去向','汗与尿分开后该沿哪支找？','查分路',233,{branch:1,mask:0},'图中两路'],
  ['取象','只谈肺的行水一面，该取哪一象？','查互藏',20,{tab:0,organ:3,inner:4},'肺内再分'],
  ['经水','要查的是整条手太阴经与哪条水相合。','查整经',198,{channel:0,shu:1,topic:0,given:1,atlas:0},'整经外合'],
  ['五输','要解释从源头到汇流的比方。','查列序',19,{tab:1,channel:0,shu:1},'列序的比方']]],
 ['元神',[
  ['形神','与主动思量并读时，这个词说哪类活动？','查所指',163,{entry:1,angle:0},'语境中的活动'],
  ['心脑','这里要分清脑髓与心神的讨论。','查异说',234,{place:2,topic:1},'各说的范围']]],
 ['肺配火',[
  ['整行归类','两种旧有排法，哪一行把肺列入火？','查配表',26,{tab:1,basis:0},'两行配表'],
  ['宣发取象','只取向外发散的特点，为什么可借火讲？','查一面',20,{tab:0,organ:3,inner:1},'宣发一面']]],
 ['太阴与少阴',[
  ['肺的两说','两种读法分别在哪一层出现？','查用字',80,{tab:1,organ:3,layer:0},'转述和另解'],
  ['两画排法','只问上下两画怎样排。','查画序',80,{tab:0,bits:2,phase:0},'上下两画']]],
 ['鱼际',[
  ['名字','想知道为什么取这个名称。','查得名',19,{tab:3,sample:0,side:0},'名称与部位'],
  ['五输角色','这次要在手太阴一行找它在哪一列。','查角色',236,{channel:0,shu:1,field:1,join:0},'本经的列头']]],
 ['血',[
  ['心主','问的是谁居推动一端。','查推动',194,{panel:0,job:0},'心与推动'],
  ['肝藏','问的是贮备和调配。','查贮调',194,{panel:0,job:1},'肝与贮调'],
  ['脾统','要找约束的说明。','查统摄',228,{lane:2,index:6},'脾与约束'],
  ['肺助','要核对助心的一端。','查协助',228,{lane:1,index:5},'肺与协助']]],
 ['长夏',[
  ['单列一季','把它单列为一季，脾在何处？','查配时',243,{special:1,organ:2,mode:0},'单列的一季'],
  ['分期','改以各季末来谈土，变动的是哪条标准？','查分期',243,{special:1,organ:2,mode:2},'两种分段']]]
]
const alternatives=new Map([['太阴和少阴',3],['太阴少阴',3],...subjectRoutes.map(([word],i)=>[word,i])])
export const whichSubject=word=>alternatives.get(word)
export const pairOfMeanings=['胃气',[
 ['脉象','先确认所指是哪一项脉象观察。','查脉象',71,{tab:0,meaning:4},'脉的说法'],
 ['舌苔','这次要辨别对舌苔的解释。','查舌苔',71,{tab:0,meaning:5},'舌的说法']]]
