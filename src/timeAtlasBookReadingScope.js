import {options,caseLesson} from './timeAtlasSeminarCase.js'
import {decide,rails,detail} from './timeAtlasBookSteps.js'
import {reading} from './timeAtlasSeminarKit.js'
import {ledger} from './timeAtlasSeminarInquiry.js'

const tags=['本题记录','背景说明','另一问题','用途未核']
const items=['甲组亲自观察叶芽的方向','学生写下学习这张图的缘由','乙组讨论同一词的另一种用法','一条没有说明用途的附注']
const states=['未载入','核对通过','旧包未知','已经移除']
const matches=['同一观察','只有同词','对象待查']
function problem(s){
 const {slip:i,pack:p,tie:t}=s,known=p===1&&i!==3,usable=known&&!i&&!t
 const link=known?i===1?1:0:2
 const basis=usable?0:known&&(i!==0||t===1)?1:2
 const menu=[['本机可查','有合适的用途和版本，可以主动查看这一项。'],['只读背景','背景留给主动选读，不能变成课堂的必读。'],['暂不提供','先核对版本和用途。旧链接本身不能恢复内容。']]
 const count=[['支持本题','可用的亲察记录与所问对象、事件均相符。'],['另作参考','背景、其他问题或同名对象各有范围。不能据此加一份凭据。'],['还需核对','还缺可用的说明或明确的对应关系，先保留问题。']]
 return {focus:'哪一条可以带回课堂',subject:'核对叶芽观察的来路',
   controls:options(s,['pack','模拟本机资料',states,2],['slip','选择一张模拟纸条',tags,2]),
   diagram:done=>ledger([['所问','甲组这次记下了什么？'],['纸条',items[i],tags[i]],['目录',states[p],done?menu[link][0]:'用下方连线核对对象',known]])+
     rails('点选纸条与本题的联系',matches.map((x,j)=>['纸条',x,'本题',!j,['tie',j,t===j]]))+
     detail('当前 · '+matches[t]+(done?'　'+count[basis][0]:'　图中为模拟材料')),
   questions:[
     decide('desk'+p+i,'这张纸条在本机如何查读？',link,menu,p),
     decide('use'+p+i+(i===0&&known?t:''),'把它带回当前问题，应当怎样处理？',basis,count,2*i+1)
   ],
   before:'载入状态为练习条件，不会改动实际研读包。虚线只标记未能建立的关系。',
   instruction:'先辨能否查看。再看纸条有没有直接描述甲组这次观察，点击一行可换联系。',
   after:'能查到的说明可能只回答另一个问题。载入、移除资料均不改写原先的观察。',
   sources:['PAR6NKKN8','PARTFW7RK'],witnesses:['methods.4 观察与解释','methods.6 同序与同构'],
   links:[reading('按问题找课',218),reading('看旁读与原件',220)],
   quiz:['移除本机资料后，先前的详情入口怎样处理？',['从旧页取回','回目录重选','改用同名项'],1,'离开目录时保留问题，返回时重新确认资料可用。']}
}
export const readingScope=caseLesson(223,{pack:1,slip:0,tie:0},problem,
 s=>({pack:s.pack===1?3:1,slip:(s.slip+1)%4,tie:(s.tie+1)%3}),'查读与基本关系',[
 '课堂用虚构纸条说明读法。','原有研读材料用于辨别举例和独立判断，文件状态在此模拟。',
 '既要有可查的记录，还要核对主体和事件。','资料未核时保留内置讲解，不能从词语相同推定出处。'
])
