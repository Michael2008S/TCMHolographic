import {materiaMedica,facets,sweet,pairTerms,layouts} from '../src/timeAtlasStudyMateriaMedica.js'
import {reasoning,clues} from '../src/timeAtlasStudyReasoning.js'
import {constitution,evils} from '../src/timeAtlasStudyConstitution.js'
import {yinYang,changes} from '../src/timeAtlasStudyYinYang.js'
import {elements,inside,axes} from '../src/timeAtlasStudyElements.js'
import {edges} from '../src/graphData.js'
import {rivers,shuRows} from '../src/timeAtlasStudyRivers.js'
import {channels,routes} from '../src/routes.js'
import {markedPoint,collaterals,unions,surfacePair,vessels} from '../src/timeAtlasStudyChannels.js'
import {network} from '../src/timeAtlasStudyNetwork.js'
import {fuLesson,special,officers} from '../src/timeAtlasStudyFu.js'
import {mind,spirits,thinking} from '../src/timeAtlasStudyMind.js'
import {water,waterNodes,waterEdges,paths as waterPaths} from '../src/timeAtlasStudyWater.js'
import {material,dimensions} from '../src/timeAtlasStudyMaterial.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {lessons,studyTopic} from '../src/timeAtlasStudy.js'
import {zang,roles,dispositions,correspondences} from '../src/timeAtlasStudyZang.js'
import {organs} from '../src/relations.js'
import {hours} from '../src/timeAtlasCycles.js'

function checkView(lesson,selection){
 const state={...lesson.initial,...selection}
 const view=lesson.render(state)
 for(const key of ['title','controls','plot','caption','bodyText','contrast','refs']){
   assert.equal(typeof view[key],'string',key)
   assert(view[key].length>1,key)
   assert.doesNotMatch(view[key],/undefined|null|NaN|Infinity|<script/)
 }
 const [question,choices,correct,detail]=view.quiz
 assert(question&&choices[correct]&&detail)
 assert.equal(new Set(choices).size,choices.length)
 for(const i of view.scene?.routes||[])assert(routes[i],String(i))
 for(const [mesh,c,label] of view.scene?.lights||[])assert(mesh&&c&&label)
 return view
}

test('研习目录、每项离线问句和练习均可用，原有入口和个人请求不被抢答',()=>{
 assert.deepEqual(lessons.map(l=>l.version),lessons.map((_,i)=>i+13))
 for(const l of lessons){
   assert.equal(studyTopic(l.name).version,l.version)
   checkView(l)
   for(const [word,s] of Object.entries(l.words)){
     const result=studyTopic('请问什么是'+word+'？')
     assert.deepEqual(result,{mode:7,version:l.version,selection:s},word)
     checkView(l,result.selection)
   }
 }
 assert.deepEqual(studyTopic('五运六气'),{mode:0})
 assert.deepEqual(studyTopic('脾升胃降'),{mode:3})
 for(const q of ['肺气宣发','心肾不交','肝郁脾虚','四君子汤配伍','肺与大肠为什么在中医里有关联','我的肝藏血正常吗','瘀血怎么治','胸痛是不是心主血脉有问题','给我开药','__proto__','<script>','']){
   assert.equal(studyTopic(q),undefined,q)
 }
})
test('V5.13 五脏主功能 3 + 2 + 3 + 6 + 4，三种宣降对读',()=>{
 assert.deepEqual(roles.map(r=>r.length),[3,2,3,6,4])
 assert.equal(dispositions.length,5)
 assert.equal(correspondences.length,5)
 for(const [organ,items] of roles.entries()){
   items.forEach(([name],role)=>{
     const v=checkView(zang,{organ,role})
     assert.equal(v.title,organs[organ][0]+name)
     assert.equal(v.scene.lights[0][0],organs[organ][5])
   })
   checkView(zang,{organ,role:0,part:1})
   for(let aspect=0;aspect<6;aspect++){
     const v=checkView(zang,{organ,role:0,part:2,aspect})
     assert.equal(!!v.scene.spot,aspect<2)
     if(aspect===5){
       assert.deepEqual(v.scene.routes.map(n=>hours[n].id),organs[organ].slice(3,5))
       assert.equal(v.scene.lights[1][0],organs[organ][6])
     }
   }
 }
 for(const [breath,key] of ['吸入清气','向下、向内通降','清肃呼吸道'].entries()){
   assert(checkView(zang,{breath}).plot.includes(key))
 }
 for(const word of ['肺主行水','肝藏血','心主血脉','脾统血','肾主纳气','肺朝百脉']){
   assert.equal(studyTopic(word).version,13,word)
 }
})

test('V5.14 三种来源、四类气、五项作用与精气血津液，气血分工回查主功能',()=>{
 assert.deepEqual(dimensions.map(d=>d[1].length),[3,4,5])
 for(const [i,key] of [...'精气血津液'].entries()){
   assert(checkView(material,{tab:1,fluid:i}).title.startsWith(key))
 }
 for(const [job,name] of ['心主血脉','肝藏血','脾统血','肺朝百脉','脾运化'].entries()){
   const v=checkView(material,{tab:2,job})
   const source=checkView(zang,v.links[0].selection)
   assert.equal(source.title,name)
   assert.equal(source.links[0].selection.job,job)
   assert.deepEqual(v.scene.lights.map(x=>x[0]),[organs[v.links[0].selection.organ][5]])
 }
 assert.equal(studyTopic('营气').selection.qi,12)
 assert.equal(studyTopic('卫气').selection.qi,13)
})

test('V5.15 水液八条读法覆盖每个节点、分支和来回方向，心仅作正文补读',()=>{
 const edges=new Set()
 const all=new Set()
 for(const [route,[,steps]] of waterPaths.entries()){
   steps.forEach((v,at)=>{
     all.add(v)
     if(at)edges.add(steps[at-1]+'-'+v)
     const view=checkView(water,{route,at})
     assert(view.title.startsWith(waterNodes[v][0]))
     if(v===8)assert.deepEqual(view.scene.lights,[])
     const s={...water.initial}
     water.change(s,'node',v)
     assert.equal(waterPaths[s.route][1][s.at],v)
   })
 }
 assert.equal(waterPaths.length,8)
 assert.equal(all.size,waterNodes.length)
 assert.deepEqual(edges,new Set(waterEdges.map(([a,b])=>a+'-'+b)))
 assert(!waterEdges.some(([a,b])=>a===14||b===14))
 assert.equal(checkView(water).links[0].selection.role,1)
 assert.equal(studyTopic('三焦水道').selection.at,5)
})

test('V5.16 同字分义，五神和五志逐项回查。元神、识神及认知步骤不标脑区',()=>{
 assert.deepEqual(spirits,[...'魂神意魄志'])
 assert.deepEqual(thinking.map(r=>r[0]),[...'心意志思虑智'])
 for(let cell=0;cell<10;cell++){
   const v=checkView(mind,{tab:2,cell})
   const target=checkView(zang,v.links[0].selection)
   assert.equal(target.scene.lights[0][0],v.scene.lights[0][0])
   assert(target.title.includes(cell<5?spirits[cell]:correspondences[cell-5][4]))
 }
 for(let stepIndex=0;stepIndex<6;stepIndex++)assert(!checkView(mind,{tab:3,stepIndex}).scene)
 for(const kind of [0,1])assert(!checkView(mind,{kind}).scene)
 assert(!checkView(mind,{tab:0,form:1}).scene)
 assert.equal(checkView(mind,{tab:0,form:2}).scene.lights[1][0],'brain')
})

test('V5.17 三焦五种读法，胆的双重分类，奇恒六项与十二官',()=>{
 const modes=Array.from({length:5},(_,lens)=>checkView(fuLesson,{lens}))
 assert.equal(hours[modes[0].scene.routes[0]].id,'TE')
 assert(!modes[1].scene&&!modes[2].scene)
 assert(modes[4].bodyText.includes('中焦')&&modes[4].bodyText.includes('下焦'))
 for(let region=0;region<3;region++)assert.equal(studyTopic(['上焦如雾','中焦如沤','下焦如渎'][region]).selection.region,region)
 assert.deepEqual(special.map(v=>v[0]),['脑','髓','骨','脉','胆','女子胞'])
 for(let item=0;item<special.length;item++)checkView(fuLesson,{tab:1,item})
 assert.equal(officers.length,12)
 assert.equal(officers.filter(r=>r[1]==='仓廪').length,2)
 for(let officer=0;officer<officers.length;officer++)checkView(fuLesson,{tab:2,officer})
})

test('V5.18 八脉、六合、经筋、皮部及十五络穴的编号、分支和同名经对照',()=>{
 assert.deepEqual(vessels.map(x=>x[0]),['任脉','督脉','冲脉','带脉','阴跷脉','阳跷脉','阴维脉','阳维脉'])
 for(const [vessel,v] of vessels.entries()){
   for(const segment of v[2].keys()){
     const view=checkView(network,{tab:1,vessel,segment})
     if(vessel<2)assert.equal(routes[view.scene.routes[0]].id,vessel?'GV':'CV')
     else assert(!view.scene)
   }
 }
 assert.equal(studyTopic('带脉').selection.vessel,3)
 assert.equal(studyTopic('带脉穴'),undefined)
 assert.equal(studyTopic('GB26'),undefined)
 assert.deepEqual(collaterals.map(id=>markedPoint(id).mark.name),'列缺 偏历 丰隆 公孙 通里 支正 飞扬 大钟 内关 外关 光明 蠡沟 鸠尾 长强 大包'.split(' '))
 assert.equal(new Set(unions).size,6)
 for(let channel=0;channel<12;channel++){
   assert.equal(unions[channel],unions[channel^1])
   assert.equal(surfacePair(surfacePair(channel)),channel)
   assert.notEqual(surfacePair(channel),channel^1)
   for(const tab of [0,2,4,5]){
     const view=checkView(network,{channel,tab})
     assert.equal(view.scene.routes[0],channel)
   }
 }
 for(const luo of collaterals.keys())for(const side of [0,1]){
   const {scene}=checkView(network,{tab:3,luo,side})
   const {id,index,side:s}=scene.mark
   const r=routes[scene.routes[0]]
   assert.equal(channels[r.id].points[index].id,id)
   if(r.sides)assert.equal(r.sides[s].marks[index].id,id)
 }
 for(const fine of [1,2])assert(!checkView(network,{tab:3,fine}).scene)
 assert.throws(()=>markedPoint('GB999'))
 const state={...network.initial}
 for(let i=0;i<12;i++){
   network.change(state,'channel',i)
   network.change(state,'tab',3)
   assert.equal(state.luo,i)
   network.change(state,'tab',5)
   for(let n=0;n<6;n++){
     network.change(state,'surface',n)
     assert.equal(routes[state.channel].name[0],routes[i].name[0])
   }
 }
})

test('V5.19 十二经水与两册五输表逐名核对，60 个点各有唯一所属，切读法不换侧',()=>{
 const names=[
  '少商 鱼际 太渊 经渠 尺泽','商阳 二间 三间 阳溪 曲池','厉兑 内庭 陷谷 解溪 足三里','隐白 大都 太白 商丘 阴陵泉',
  '少冲 少府 神门 灵道 少海','少泽 前谷 后溪 阳谷 小海','至阴 足通谷 束骨 昆仑 委中','涌泉 然谷 太溪 复溜 阴谷',
  '中冲 劳宫 大陵 间使 曲泽','关冲 液门 中渚 支沟 天井','足窍阴 侠溪 足临泣 阳辅 阳陵泉','大敦 行间 太冲 中封 曲泉'
 ]
 assert.equal(shuRows.map(x=>x.river[0]).join(''),'河江海湖济淮清汝漳漯渭渑')
 assert.equal(new Set(shuRows.flatMap(x=>x.points.map(p=>p.code))).size,60)
 for(const [channel,r] of shuRows.entries()){
  assert.equal(r.id,routes[channel].id)
  assert.equal(r.points.map(p=>p.name).join(' '),names[channel])
  assert.equal(r.points.map(p=>p.phase).join(''),['LU','SP','HT','KI','PC','LR'].includes(r.id)?'木火土金水':'金水木火土')
  const water=checkView(rivers,{channel,tab:2})
  assert(!water.scene.mark)
  assert(water.title.includes(r.river))
  for(const [shu,point] of r.points.entries()){
    assert.equal(point.role,'井荥输经合'[shu])
    assert.deepEqual(edges.filter(e=>e.from===point.code&&e.relation==='归属').map(e=>e.to),[r.id])
    for(const side of [0,1]){
      const a=checkView(rivers,{channel,tab:0,shu,side})
      const b=checkView(rivers,{channel,tab:1,shu,side})
      for(const key of ['id','name','index','side'])assert.equal(a.scene.mark[key],b.scene.mark[key])
      assert.equal(b.scene.mark.side,side)
      assert.equal(a.scene.mark.id,point.code)
    }
  }
 }
 assert.deepEqual(shuRows.flatMap(r=>r.points.filter(p=>p.alias).map(p=>p.code)),['BL66','GB44'])
 assert.equal(studyTopic('鱼际为什么叫鱼际').selection.sample,0)
 assert.equal(studyTopic('LU10'),undefined)
})

test('V5.20 逐脏读互藏、区分生克和乘侮、逐栏读类象、十干两种口径',()=>{
 assert.equal(inside.length,5)
 assert.equal(axes.length,16)
 const phases='木火土金水'
 for(let organ=0;organ<5;organ++){
  assert.equal(inside[organ].length,5)
  for(let inner=0;inner<5;inner++){
   const v=checkView(elements,{organ,inner})
   assert.deepEqual(v.scene.lights.map(a=>a[0]),[organs[organ][5]])
   assert(v.title.endsWith(phases[organ]+'中之'+phases[inner]))
   const pair=checkView(elements,{tab:1,organ,tie:inner})
   assert.equal(pair.scene.lights[1][0],organs[(organ+[1,2,2,3,2][inner])%5][5])
  }
  for(let axis=0;axis<16;axis++){
   assert.equal(axes[axis][1].length,5)
   assert(checkView(elements,{tab:2,organ,axis}).title.endsWith(axes[axis][1][organ]))
  }
 }
 for(const [stem,z] of ['胆','肝','小肠','心','胃','脾','大肠','肺','膀胱','肾'].entries()){
  const view=checkView(elements,{tab:3,stem})
  assert(view.title.endsWith(z+phases[stem>>1]+'与'+'土金水木火'[stem%5]+'运'))
 }
 assert.equal(studyTopic('五行互藏').version,20)
 assert.equal(studyTopic('五志').version,16)
})

test('V5.21 太极分线、四时轮替和六类失调，讲义均不使用个人测量',()=>{
 for(const [depth,count] of [2,4,8,64].entries()){
  const v=checkView(yinYang,{focus:3,depth})
  assert.equal(v.plot.match(/transform="rotate/g).length,count)
 }
 for(let move=0;move<6;move++){
  for(let season=0;season<4;season++){
   const v=checkView(yinYang,{tab:1,move,season})
   assert(v.plot.includes('春夏秋冬'[season]+' · ')&&v.plot.includes('春夏秋冬'[(season+2)%4]+' · '))
   assert.equal(v.scene,undefined)
  }
 }
 assert.equal(changes.length,6)
 changes.forEach(([key,...pairs],kind)=>{
  for(const side of [0,1]){
   const v=checkView(yinYang,{tab:2,kind,side})
   assert.equal(v.title,pairs[side]+' · '+pairs[side+2],key)
   assert.equal(studyTopic(pairs[side]).selection.kind,kind)
  }
 })
})

test('V5.22 固定故事与三种尺度、六淫与主气不混排、痰瘀按语义分叉',()=>{
 for(let period=0;period<3;period++)assert(!checkView(constitution,{period}).scene)
 for(let sample=0;sample<2;sample++)for(let phase=0;phase<3;phase++){
  const {plot}=checkView(constitution,{tab:1,sample,phase})
  assert.equal(plot.includes('待揭示'),!phase)
  const s={sample,phase}
  constitution.change(s,'sample',1-sample)
  assert.deepEqual(s,{sample:1-sample,phase:0})
 }
 assert.equal(evils.map(a=>a[0]).join(''),'风寒暑湿燥火')
 evils.forEach(([k],evil)=>{
  const v=checkView(constitution,{tab:2,evil})
  assert(v.plot.includes('厥阴风木、少阴君火、少阳相火、太阴湿土、阳明燥金、太阳寒水'))
  assert(v.title.startsWith(k+'邪'))
 })
 for(const [trace,key] of ['瘀血','痰饮','狭义痰','有形痰','无形痰'].entries()){
  assert.equal(studyTopic(key).selection.trace,trace)
  assert(checkView(constitution,{tab:3,trace}).title.startsWith(key))
 }
 assert.equal(studyTopic('我怕冷是什么体质'),undefined)
})

test('V5.23 依来源分诊，八纲与病证症机分层，撤掉线索恢复资料不足',()=>{
 for(let clue=0;clue<8;clue++){
  const v=checkView(reasoning,{clue})
  assert.equal(v.quiz[2],[0,2,1,2,1,3,0,3][clue])
  assert(v.quiz[0].includes(clues[clue][0]))
 }
 for(const method of [0,1,2,3]){
  checkView(reasoning,{method})
  checkView(reasoning,{tab:1,pair:method})
  checkView(reasoning,{tab:2,layer:method})
  assert(checkView(reasoning,{tab:2,layer:3,mech:method}).bodyText.includes(['病机','证机','症机','时机'][method]))
 }
 for(let example=0;example<3;example++){
  const s={tab:3,example,branch:1}
  for(let branch=1;branch<=2;branch++){
   const v=checkView(reasoning,{...s,branch})
   assert(v.refs.match(/[A-Z]+\d+/))
   assert(!v.title.includes('资料不足'))
  }
  reasoning.change(s,'example',(example+1)%3)
  assert.equal(s.branch,0)
  assert(checkView(reasoning,s).title.endsWith('资料不足'))
 }
 assert.equal(studyTopic('帮我根据舌象辨证'),undefined)
})

test('V5.24 十四个角度、甘平七例、七情、八幅方意与四种读法',()=>{
 const lesson=materiaMedica
 assert.deepEqual([facets.length,sweet.length,pairTerms.length,layouts.length],[14,7,7,8])
 for(const [facet,[key]] of facets.entries())assert(checkView(lesson,{facet}).title.startsWith(key))
 for(const [left,[a]] of sweet.entries())for(const [right,[b]] of sweet.entries()){
  if(left===right)continue
  const s={tab:1,left,right,reveal:2}
  const v=checkView(lesson,s)
  assert(v.plot.includes(sweet[left][1])&&v.plot.includes(sweet[right][1]))
  assert.equal(v.title,a+' 与 '+b)
  lesson.change(s,'left',right)
  assert.deepEqual([s.left,s.right,s.reveal],[right,left,0])
  assert(!checkView(lesson,s).plot.includes(sweet[left][1]))
 }
 for(let pair=0;pair<7;pair++)checkView(lesson,{tab:2,pair})
 layouts.forEach(([name,,page,,nodes],chart)=>{
  assert.equal(page,['BKX8YN84','BKJKFTAL','BK5WLLLW','BK4T6SZN','BK46FT36','BK97MLGX','BKBY3HYW','BKPHNGQC'][chart])
  nodes.forEach((node,spot)=>{
   const v=checkView(lesson,{tab:3,chart,spot})
   assert(v.bodyText.includes(node[4]))
   assert(v.refs.includes('图 '+[358,417,315,371,314,365,330,328][chart]))
   assert.doesNotMatch(v.bodyText+v.plot,/[0-9]+\s*(克|毫升|剂)|每日|煎服/)
  })
  assert.equal(studyTopic(name+'方意图').selection.chart,chart)
 })
 for(let reading=0;reading<4;reading++)checkView(lesson,{tab:4,reading})
 for(const q of ['我可以吃甘草吗','白虎汤用多少克','我适合小柴胡汤吗'])assert.equal(studyTopic(q),undefined)
})
