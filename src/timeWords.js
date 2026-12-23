import {traditionalText} from './chineseScript.js'
import {channelName} from './atlasNames.js'

export const timeLang=()=>globalThis.document?.documentElement?.lang||'zh-CN'
export const word=(cn,en,lang=timeLang())=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
export const hourSource='https://www.bucm.edu.cn/kxyj/9e6db65cac31466f9fbe1b5a19a9597a.htm'
const periods={
 LU:['Yin','Follow the line to the thumb, then find the branch from the wrist to the index finger.'],
 LI:['Mao','Trace the back of the hand from the index finger. Turn to the side and follow the line toward the nose.'],
 ST:['Chen','Follow the nose, trunk and leg to the top of the foot. A gap in the drawing has no connecting line.'],
 SP:['Si','Follow the big toe and inner foot. Compare the same wording in the Lung passage about the hand.'],
 HT:['Wu','Trace the inner arm from the armpit to the little finger. Compare the outer arm in the next period.'],
 SI:['Wei','Turn toward the back to see the bends near the shoulder. Start at the little finger.'],
 BL:['Shen','Find the inner corner of the eye. Turn to the back to follow two rows in catalogue order.'],
 KI:['You','Look at the sole, then follow the inner leg upward. Compare the back in the previous period.'],
 PC:['Xu','Trace the chest, elbow and middle finger. Pause at the elbow to read the passage.'],
 TE:['Hai','Follow the back of the hand from the ring finger. Turn to see the route near the ear.'],
 GB:['Zi','Move from 23:00 to midnight. Both times share this period. Start at the outer corner of the eye.'],
 LR:['Chou','Follow the top of the foot to the inner leg. The next period returns to the Lung path shown from the chest.']
}
export function hourWords(h,lang=timeLang()){
 const [label,guide]=periods[h.id]
 return {...h,label:word(h.label,label,lang),name:channelName(h.id,lang),guide:word(h.guide,guide,lang)}
}
// The source line keeps the transcription’s character forms. Paraphrases
// and visual instructions are always labelled separately from that line.
const excerpts={
 'LU-surface':['Along the raised area at the base of the thumb to its tip.','Turn the palm toward you. Follow the main line to the thumb.'],
 'LI-surface':['The passage describes Hegu between two bones.','Look at the back of the hand near the Hegu marker.'],
 'ST-surface':['The route descends beside the nose.','Find the line beside the nose.'],
 'SP-surface':['The first digit here is the big toe. Compare the thumb in the Lung passage.','Start at the end of the big toe.'],
 'HT-surface':['The route descends and emerges near the armpit.','Find the surface segment by the armpit.'],
 'SI-surface':['The route begins at the tip of the little finger.','Look at the little finger.'],
 'BL-surface':['Start at the inner corner of the eye, near the nose. Compare the outer corner in the Gallbladder passage.','Look at the inner corner of the eye.'],
 'KI-surface':['The line runs diagonally toward the middle of the sole. The atlas shows selected markers.','Turn toward the sole of the foot.'],
 'PC-surface':['The line passes through the middle of the elbow area.','Look at the bend near the elbow.'],
 'TE-surface':['Moving up from the finger mentioned earlier, the path emerges between two fingers.','Look between the fingers from the back of the hand.'],
 'GB-surface':['The passage starts at the outer corner of the eye.','Compare the outer corner of the eye.'],
 'LR-surface':['Follow the upper edge of the top of the foot.','Follow the top of the foot.'],
 'LU-deep':['This line begins with the Middle Jiao and describes a link to the large intestine. Middle Jiao and Zhongfu are distinct terms.','There is no reviewed model location for the Middle Jiao. Only text is shown.'],
 'LU-fork':['A branch leaves the wrist for the inner side of the index finger. Compare the main path to the thumb.','From the wrist, follow the dashed teal line to the index finger. The editors added this line as a guide.']
}
export function readingWords(r,lang=timeLang()){
 const [plain,hint]=excerpts[r.key]
 return {...r,plain:word(r.plain,plain,lang),hint:word(r.hint,hint,lang)}
}
const science=[
 ['The length of a day','Many processes in the body repeat on a cycle close to 24 hours. These are called circadian rhythms.'],
 ['Light as a cue','The eyes send information about light to the brain. Changes in light help align the body clock with the environment.'],
 ['Preparing to wake','For someone active by day and asleep at night, changes in cortisol help prepare for waking. Timing varies.'],
 ['Temperature changes','Body temperature varies over a day. One reading cannot show a daily pattern.'],
 ['Why we feel sleepy','Time awake matters alongside the body clock. Sleep pressure builds while awake and falls during sleep.'],
 ['While we are awake','Adenosine builds up in the brain during wakefulness and contributes to sleep pressure.'],
 ['Crossing time zones','After crossing several time zones, local daylight may be out of step with an earlier sleep schedule. This helps explain jet lag.'],
 ['Shift work','Night work can conflict with a sleep schedule. At the same local time people may feel quite different.'],
 ['As light fades','In a typical light and dark cycle, dimming light helps melatonin rise as the body prepares for sleep.'],
 ['Light at night','Bright light at night can alter melatonin rhythms. A clock cannot tell how much light a person received.'],
 ['Two factors in sleep','The body clock and sleep pressure both matter. Two people at midnight may have been awake for very different lengths of time.'],
 ['Age and sleep','Melatonin timing often shifts later in teenagers compared with younger children. Sleep preferences vary.']
]
export function scienceWords(card,index,lang=timeLang()){
 const [title,text]=science[index]
 return {title:word(card.title,title,lang),text:word(card.text,text,lang),source:{...card.source,
   name:word(card.source.name,card.source.name.startsWith('NHLBI')?'NHLBI · Body clock':'NIGMS · Circadian rhythms',lang)}}
}
