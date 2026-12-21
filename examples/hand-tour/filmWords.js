import {traditionalText} from '../../src/chineseScript.js'

export function filmVoice(voices,lang){
 const local=voices.filter(v=>v.localService)
 const pattern=lang==='en'?/^en(?:$|[-_])/i:lang==='zh-Hant'?/^zh[-_](?:TW|Hant|HK|MO)(?:$|[-_])/i:/^zh[-_](?:CN|Hans)(?:$|[-_])/i
 return local.find(v=>pattern.test(v.lang))
}

export function filmWords(lang){
 const say=(cn,en)=>lang==='en'?en:lang==='zh-Hant'?traditionalText(cn):cn
 // The five captions share the same four time intervals in all languages.
 return {
   say,motto:say('观察中医的文化脉络','Chinese medicine and its culture'),
   title:say('一条肺经，<br>为何画到两指？','One channel,<br> two fingers?'),
   words:say('沿着手臂走到腕后，看看一条主线和一条支脉，怎样分别走向拇指与食指。','Follow the Lung channel to the wrist. Where do the two lines lead?'),
   chapters:[
     [0,6,4,say('先看胸前，<br>找到中府。','Begin at the chest'),
       say('从体表段看起，跟着金色光点，从胸前的中府出发。','Follow the gold dot. The surface route begins at Zhongfu (LU1) on the chest.'),say('从胸前出发','Chest')],
     [6,15,14,say('顺着手臂，<br>来到腕后。','Remember the wrist'),
       say('沿着上肢内侧前缘往下看。记住腕后这个位置，等会儿还要回到这里。','Look along the front edge of the inner arm. Remember this spot by the wrist.'),say('走到腕后','Wrist')],
     [15,21,20,say('沿着主线，<br>走到拇指。','Follow the gold line'),
       say('金色实线经过鱼际，走到拇指末端。图谱把这里标作少商。','The solid line passes the base of the thumb. It ends at Shaoshang (LU11) on the thumb.'),say('拇指主线','Thumb')],
     [21,30,29,say('再看支脉，<br>走向食指。','Where does it branch?'),
       say('回到腕后。青色虚线走向食指。现在能看出主线和支脉的区别了吗？','Back at the wrist, the dashed teal line heads to the index finger. Compare the two endings.'),say('食指支脉','Index')]
   ],
   voiceOn:say('朗读开','Audio on'),voiceOff:say('朗读关','Audio off'),noVoice:say('未找到本机中文语音','No local English voice'),
   start:say('看 30 秒演示','Watch 30 s'),pause:say('暂停演示','Pause'),resume:say('继续演示','Resume'),again:say('再看一遍','Replay')
 }
}

// Scope these labels to the in-app film. The web teaser has its own
// controls, public review links, installation panel and offline URL.
export function filmLabels(root,copy,lang){
 const $=id=>root.getElementById(id),t=copy.say
 root.querySelector('main').lang=lang
 root.querySelector('header span').textContent=t('手太阴肺经','Lung channel')
 root.querySelector('footer .line:last-child span').textContent=t('传统经脉示意 · 空间标注待审，不能用于针刺定位','Traditional diagram · Placement pending review. No needling guidance.')
 root.querySelector('footer .line:last-child span+span').textContent=t('概念预览','Preview')
 for(const [key,value] of Object.entries({
   exit:t('← 返回','← Back'),more:t('读原文','Texts'),tip:t('拇指 · 主线','Thumb'),fork:t('食指 · 支脉','Index finger'),
   reset:t('回正 ↺','Reset ↺'),saveHand:t('保存画面','Save'),shareHand:t('分享','Share'),
   notesTitle:t('怎么看这两条线？','How to read the lines'),close:t('回到演示','Back to film'),
   handKey:t('金色实线表示图谱中的肺经体表主线，青色虚线表示腕后支脉。光点仅提示阅读方向。模型不能说明人体内存在同形管道。',
     'Gold marks the main surface path of the Lung channel. Dashed teal marks the branch from the wrist. The dot guides your eye. These drawings do not establish the existence of anatomical ducts.'),
   handCredit:t('资料据观络课程草稿「体表主线」「腕后支脉」，模型 hm08-lu-01。体表改编自 MakeHuman，渲染使用 Three.js。',
     'Guanluo course drafts on the main path and wrist branch. Model hm08-lu-01. Body surface adapted from MakeHuman. Rendered with Three.js.')
 }))$(key).textContent=value
 for(const [id,label] of [['noteExit',t('返回短片','Back to film')],['art',t('拖动旋转人体或用滚轮缩放，拖动时自动暂停','Drag to rotate or scroll to zoom. Dragging pauses the film.')],['bar',t('演示进度','Film position')]])$(id).setAttribute('aria-label',label)
 copy.chapters.forEach((row,i)=>{$('segments').children[i].lastChild.textContent=row[5]})
}
