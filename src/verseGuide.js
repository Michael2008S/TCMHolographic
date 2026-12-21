import {timeLang,word} from './timeWords.js'
import {pairIds} from './verseCatalog.js'

// Editorial prompts keyed to the actual pair. Quotations, locations and
// source links come exclusively from readings.js.
const notes={
 'LU-surface_LU-fork':[
   '先找两处“指”。“大指”在这句里说拇指，“次指”说食指。读到“腕后”，再看两句分别写到哪里。',
   'Find 指 in both lines. Here 大指 means thumb and 次指 means index finger. Follow the two descriptions from the wrist.',
   '金色主线和青色虚线是编者区分两段的画法。原句只用文字写方向。',
   'The gold line and teal dashes distinguish two passages. The text describes directions in words.'],
 'LI-surface_TE-surface':[
   '两句都有“之间”。先找“骨”和“指”，再说出各用了什么作参照。',
   'Both lines say “between”. Look for 骨 (bones) and 指 (fingers) to see what frames each space.',
   '在手背看两处间隙。两个镜头各随原段取景，不能凭“之间”二字把它们连起来。',
   'Compare the gaps on the back of the hand. Each view follows its own passage. The shared word does not connect the two.'],
 'SP-surface_SI-surface':[
   '摘句只说“大指”和“小指”。回看段名里的“足”和“手”，才能辨认这里说的是脚趾还是手指。',
   'Look at 足 (foot) and 手 (hand) in the section names to tell whether each line describes a toe or a finger.',
   '对照脚和手的末端。手足的提示来自两段的上下文，摘句里没有直接写出。',
   'Compare the tips of the foot and hand. The surrounding passages provide that distinction.'],
 'BL-surface_GB-surface':[
   '两处都从“目”写起。内眦指靠鼻梁的眼角，锐眦在这里指外眼角。',
   'Both begin at the eye. 內眥 means the corner near the nose. Here 銳眥 means the outer corner.',
   '先找鼻梁，再比较画面中的内外。转动模型后，屏幕左右会变。',
   'Find the bridge of the nose first, then compare the two corners. Screen directions change as the model turns.'],
 'HT-surface_PC-surface':[
   '留意“出”和“入”后面跟的部位。一句说腋下，另一句说肘中。',
   'Notice what follows 出 (emerge) and 入 (enter). One line names the armpit, the other the elbow.',
   '分别看腋下和肘部。这里的体表线只帮助读方向，不能表示内部深度。',
   'Look at the armpit and the elbow separately. Surface lines help with direction. They do not show internal depth.'],
 'KI-surface_LR-surface':[
   '“足心”写脚底中央一带，“足跗”指足背。再读“斜走”和“上循”，看看方向怎样改变。',
   'Compare 足心 (the middle of the sole) with 足跗 (the top of the foot). Notice the verbs for oblique and upward travel.',
   '分别转到脚底和足背看。参照标记帮助辨认区域，无法给出精确位置。',
   'Turn the model to inspect the sole and the top of the foot. The markers indicate areas only.'],
 'ST-surface_LU-deep':[
   '“下”在两句里都提示方向。鼻外有可辨认的外形，中焦是原文中的传统概念。',
   '下 points downward in both lines. The side of the nose is visible. 中焦 is a traditional concept in the text.',
   '鼻旁有体表参照。中焦只读文字，图中不为它设置坐标，也不要把它当成中府。',
   'The nose has a surface reference. Read the 中焦 passage as text. No coordinate is assigned to it, and it differs from 中府.']
}
export function verseGuide(i,lang=timeLang()){
 const row=notes[pairIds[i]]
 if(!row)return
 return {words:word(row[0],row[1],lang),drawing:word(row[2],row[3],lang)}
}
