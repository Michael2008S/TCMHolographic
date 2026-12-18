// Kokoro v1.1 zh tokens. GB/T 12346—2021, appendix (pinyin index).
// Only exact compound entries are overridden. Never change a character globally.
const tones={俞:'ㄕ ㄨ 1',郄:'ㄒ ㄧ 4',龈:'阴 2',少:'ㄕ ㄠ 4',阙:'ㄑ 月 4',椎:'ㄓ 为 1',膻:'ㄉ ㄢ 4',
 膀:'ㄆ ㄤ 2',术:'ㄓ ㄨ 2',参:'ㄕ ㄣ 1',桔:'ㄐ ㄝ 2',薄:'ㄅ ㄛ 4',荷:'ㄏ ㄜ 5',当:'ㄉ ㄤ 1',散:'ㄙ ㄢ 3',子:'ㄗ ㄭ 3'}
export const terms=(
 '肺俞 肾俞 脾俞 心俞 督俞 膈俞 肝俞 胆俞 胃俞 腰俞 肓俞 臑俞 俞府 肩外俞 肩中俞 厥阴俞 三焦俞 气海俞 大肠俞 关元俞 小肠俞 膀胱俞 中膂俞 白环俞 背俞穴 '+
 '少商 少海 少府 少冲 少泽 少阴 少阳 阴郄 浮郄 郄门 郄穴 神阙 巨阙 龈交 大椎 膻中 孔最 列缺 经渠 肺经 合谷 足三里 '+
 '人参 白术 茯苓 甘草 桔梗 柴胡 当归 薄荷 紫苏叶 芍药 逍遥散 四君子汤 桔梗汤'
).split(' ')
export function supplement(raw){
 const dict=new Map(raw.trim().split(/\r?\n/).map(row=>{
   const i=row.indexOf(' ')
   return [row.slice(0,i),row.slice(i+1)]
 }))
 for(const word of terms){
   const phones=Array.from(word,ch=>tones[ch]||dict.get(ch))
   if(phones.some(p=>!p))throw Error('缺少读音 '+word)
   dict.set(word,phones.join(' '))
 }
 return Array.from(dict,([word,phones])=>word+' '+phones).join('\n')+'\n'
}
