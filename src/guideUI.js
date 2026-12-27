import {editionLabel} from './guideEdition.js'
import {quizCaptions,showQuizChoice} from './guideQuiz.js'
import {guideRequest,parseTask,preflightTask,chooseTheme,themes} from './guideTask.js'
import {guideReader,prepareDelivery,importGuide,deliveryPreview} from './guideDelivery.js'
import {drawQr,receiverChoice} from './localQr.js'
import {downloadText} from './storySheet.js'
import {tourIntent,reviseGuide,confirmRevision,cueSource} from './guidePlayback.js'
import {formatTimingSummary} from './guideTiming.js'
import {local} from './models.js'
import {runGuide} from './guideRunner.js'
import {hasByokConfig,runByokGuideStep} from './agentByokClient.js'
import {activeLanguage} from './studyLanguages.js'
import {traditionalText} from './chineseScript.js'
import css from './guideUI.css'

const SUPPORTED_LANGS=['zh-CN','zh-Hant','en']
const normLang=lang=>SUPPORTED_LANGS.includes(lang)?lang:'zh-CN'

const proofTypes={
 现代解剖:{'zh-CN':'现代解剖','zh-Hant':'現代解剖',en:'Modern anatomy'},
 模型参照:{'zh-CN':'模型参照','zh-Hant':'模型參照',en:'Model reference'},
 传统图示:{'zh-CN':'传统图示','zh-Hant':'傳統圖示',en:'Traditional diagram'},
 古籍:{'zh-CN':'古籍','zh-Hant':'古籍',en:'Classical text'},
 古籍对读:{'zh-CN':'古籍对读','zh-Hant':'古籍對讀',en:'Classical text'},
 原典:{'zh-CN':'原典','zh-Hant':'原典',en:'Primary text'},
 知识关系:{'zh-CN':'知识关系','zh-Hant':'知識關係',en:'Knowledge relation'},
 图谱关系:{'zh-CN':'图谱关系','zh-Hant':'圖譜關係',en:'Atlas relation'},
 传统关系:{'zh-CN':'传统关系','zh-Hant':'傳統關係',en:'Traditional relation'},
 传统关联:{'zh-CN':'传统关联','zh-Hant':'傳統關聯',en:'Traditional association'},
 估算外形:{'zh-CN':'估算外形','zh-Hant':'估算外形',en:'Estimated shape'},
 编号依据:{'zh-CN':'编号依据','zh-Hant':'編號依據',en:'Point numbering'},
 创作演示:{'zh-CN':'创作演示','zh-Hant':'創作演示',en:'Editorial visualization'},
 演示范围:{'zh-CN':'演示范围','zh-Hant':'演示範圍',en:'Display scope'},
 专题资料:{'zh-CN':'专题资料','zh-Hant':'專題資料',en:'Topic reference'},
 指骨对照:{'zh-CN':'指骨对照','zh-Hant':'指骨對照',en:'Phalanx reference'},
 节律资料:{'zh-CN':'节律资料','zh-Hant':'節律資料',en:'Breathing reference'},
 心动周期:{'zh-CN':'心动周期','zh-Hant':'心動週期',en:'Cardiac cycle'},
 心脏资料:{'zh-CN':'心脏资料','zh-Hant':'心臟資料',en:'Heart reference'},
 局部网格:{'zh-CN':'局部网格','zh-Hant':'局部網格',en:'Adapted mesh'},
 改编许可:{'zh-CN':'改编许可','zh-Hant':'改編許可',en:'Adaptation license'},
 解剖资料:{'zh-CN':'解剖资料','zh-Hant':'解剖資料',en:'Anatomy reference'}
}
export function proofTypeLabel(type,lang='zh-CN'){
 const l=normLang(lang)
 if(Object.hasOwn(proofTypes,type))return proofTypes[type][l]
 if(l==='en')return 'Reference'
 return l==='zh-Hant'?traditionalText(String(type||'')):String(type||'')
}

const copies={
 'zh-CN':{
   makerTitle:'制作导览',
   receiverTitle:'观络 · 互动导览',
   close:'关闭',
   taskLabel:'导览任务',
   taskPlaceholder:'说出展项、受众和讲解时长',
   create:'制作',
   providerLabel:'编排方式',
   localRules:'本机规则',
   noProvider:'模型未配置或此版本不提供服务 · 本机规则',
   themes:{wrist:'腕后两线',digits:'两个大指',breath:'膈肌运动',frame:'当前画面'},
   languages:{'zh-CN':'简体中文','zh-Hant':'繁体中文',en:'英文'},
   audiences:{visitor:'游客',child:'儿童'},
   duration:s=>s+' 秒',
   receivedLabel:'收到导览',
   previewNote:'仅预览，未保存',
   localVerified:n=>'本机已完成核验 · '+n+' 步',
   authorLogExcluded:'原设备的操作日志未传入。',
   shotsAndSources:n=>'镜头与出处（'+n+'）',
   startTour:'开始播放',
   playTour:'播放导览',
   confirmPlay:'确认画面并播放',
   pendingReview:'镜头与资料已匹配 · 图示、释义及翻译待专业复核',
   aiSummary:'AI 编排与逐镜组稿 · 仅使用本镜依据和编者语句 · 待复核',
   aiFallback:'AI 编排时长与工具 · 动态组稿未通过，使用编者讲稿',
   aiNarration:'AI 依据式组稿 · 待复核',
   editorialNarration:'内置讲解',
   shortEditorial:'精简编者稿',
   childEditorial:'儿童版编者稿',
   source:'原文',
   editorialNote:'编者解释',
   references:'图示与出处',
   shotBasis:'本镜依据',
   reviewPending:'待复核',
   quizPrefix:'互动问题',
   quizCorrect:'回答正确。',
   quizWrong:'再看看原句与图示，核对后可重新作答。',
   reviewShot:n=>'回看第 '+n+' 镜',
   viewPassage:n=>'查看第 '+n+' 段',
   replayTour:'从头重播',
   shareSummary:'分享与离线读本',
   exportVerified:(langName,shots,seconds,hasQuiz)=>'已回读 · '+langName+' · '+shots+' 镜 · '+seconds+' 秒'+(hasQuiz?' · 含互动题':''),
   privacyNote:'仅分享目录镜头、讲稿版本、受众与题目。临时机位、用户提问、答题和私人记录不会传递。',
   qrNote:'扫码在手机打开 · 无需账号或模型密钥',
   codeNote:'公网接收页无法保证完整还原此稿，已停用扫码。请在同版观络粘贴编号，或保存离线读本。',
   codeAria:'分享导览编号',
   qrAria:'手机扫码打开互动导览',
   openBrowser:'在浏览器中打开导览 ↗',
   copyUrl:'复制公网链接',
   copyCode:'复制同版编号',
   saveReader:'保存离线读本',
   systemShare:'打开系统分享',
   copied:'已复制',
   copyManual:'请手动复制选中内容',
   shareCancelled:'分享已取消',
   shareUnavailable:'系统分享不可用，请复制编号',
   exportFailed:'无法完整交付',
   tourComplete:'导览结束',
   paused:'已暂停',
   planned:s=>'计划 '+s+' 秒',
   continuous:'连续播放',
   partway:'跳镜或从中途播放',
   audioRequested:'曾开启讲解',
   captionsOnly:'字幕模式',
   activeTime:sec=>'有效播放 '+sec+' 秒，已扣除暂停',
   saveTrial:'保存本次验收记录',
   saveTrialTitle:'仅含目录编号、编排模式和计时，不含提问与作答',
   receiveLog:'本机接收记录',
   makerLog:'制作记录',
   steps:n=>n+' 步',
   invalidCode:'编号无效或目录版本不同。请索取同版编号或离线读本。'
 },
 'zh-Hant':{
   makerTitle:'製作導覽',
   receiverTitle:'觀絡 · 互動導覽',
   close:'關閉',
   taskLabel:'導覽任務',
   taskPlaceholder:'說出展項、受眾和講解時長',
   create:'製作',
   providerLabel:'編排方式',
   localRules:'本機規則',
   noProvider:'模型未設定或此版本不提供服務 · 本機規則',
   themes:{wrist:'腕後兩線',digits:'兩個大指',breath:'膈肌運動',frame:'當前畫面'},
   languages:{'zh-CN':'簡體中文','zh-Hant':'繁體中文',en:'英文'},
   audiences:{visitor:'遊客',child:'兒童'},
   duration:s=>s+' 秒',
   receivedLabel:'收到導覽',
   previewNote:'僅預覽，未儲存',
   localVerified:n=>'本機已完成核驗 · '+n+' 步',
   authorLogExcluded:'不含原裝置操作紀錄。',
   shotsAndSources:n=>'鏡頭與出處（'+n+'）',
   startTour:'開始播放',
   playTour:'播放導覽',
   confirmPlay:'確認畫面並播放',
   pendingReview:'鏡頭與資料已配對 · 圖示、釋義及翻譯待專業複核',
   aiSummary:'AI 編排與逐鏡組稿 · 僅使用本鏡依據與編者語句 · 待複核',
   aiFallback:'AI 編排時長與工具 · 動態組稿未通過，使用編者講稿',
   aiNarration:'AI 依據式組稿 · 待複核',
   editorialNarration:'內建講解',
   shortEditorial:'精簡編者稿',
   childEditorial:'兒童版編者稿',
   source:'原文',
   editorialNote:'編者解釋',
   references:'圖示與出處',
   shotBasis:'本鏡依據',
   reviewPending:'待複核',
   quizPrefix:'互動問題',
   quizCorrect:'回答正確。',
   quizWrong:'再看看原句與圖示，核對後可重新作答。',
   reviewShot:n=>'回看第 '+n+' 鏡',
   viewPassage:n=>'檢視第 '+n+' 段',
   replayTour:'從頭重播',
   shareSummary:'分享與離線讀本',
   exportVerified:(langName,shots,seconds,hasQuiz)=>'已回讀 · '+langName+' · '+shots+' 鏡 · '+seconds+' 秒'+(hasQuiz?' · 含互動題':''),
   privacyNote:'僅分享目錄鏡頭、講稿版本、受眾與題目。臨時機位、使用者提問、答題與私人紀錄不會傳遞。',
   qrNote:'掃碼在手機開啟 · 無需帳號或模型金鑰',
   codeNote:'公網接收頁無法保證完整還原此稿，已停用掃碼。請在同版觀絡貼上編號，或儲存離線讀本。',
   codeAria:'分享導覽編號',
   qrAria:'手機掃碼開啟互動導覽',
   openBrowser:'在瀏覽器中開啟導覽 ↗',
   copyUrl:'複製公網連結',
   copyCode:'複製同版編號',
   saveReader:'儲存離線讀本',
   systemShare:'開啟系統分享',
   copied:'已複製',
   copyManual:'請手動複製選取內容',
   shareCancelled:'分享已取消',
   shareUnavailable:'系統分享不可用，請複製編號',
   exportFailed:'無法完整交付',
   tourComplete:'導覽結束',
   paused:'已暫停',
   planned:s=>'計劃 '+s+' 秒',
   continuous:'連續播放',
   partway:'跳鏡或從中途播放',
   audioRequested:'曾開啟講解',
   captionsOnly:'字幕模式',
   activeTime:sec=>'有效播放 '+sec+' 秒，已扣除暫停',
   saveTrial:'儲存本次驗收紀錄',
   saveTrialTitle:'僅含目錄編號、編排模式與計時，不含提問與作答',
   receiveLog:'本機接收紀錄',
   makerLog:'製作紀錄',
   steps:n=>n+' 步',
   invalidCode:'編號無效或目錄版本不同。請索取同版編號或離線讀本。'
 },
 en:{
   makerTitle:'Create tour',
   receiverTitle:'GuanLuo · Interactive tour',
   close:'Close',
   taskLabel:'Tour brief',
   taskPlaceholder:'Describe topic, audience, and duration',
   create:'Create',
   providerLabel:'Planner',
   localRules:'Local rules',
   noProvider:'Model unavailable in this build · Local rules',
   themes:{wrist:'Wrist · Two paths',digits:'Two readings of 大指',breath:'Diaphragm & breathing',frame:'Current view'},
   languages:{'zh-CN':'Simplified Chinese','zh-Hant':'Traditional Chinese',en:'English'},
   audiences:{visitor:'Visitor',child:'Child'},
   duration:s=>s+' s',
   receivedLabel:'Received tour',
   previewNote:'Preview only, not saved',
   localVerified:n=>'Local verification · '+n+' '+(n===1?'step':'steps'),
   authorLogExcluded:'Author activity log not included.',
   shotsAndSources:n=>'Shots & sources ('+n+')',
   startTour:'Start tour',
   playTour:'Play tour',
   confirmPlay:'Confirm view and play',
   pendingReview:'Pending specialist review',
   aiSummary:'AI-assisted sequence and narration · Based on verified shot sources · Pending review',
   aiFallback:'AI-assisted pacing · Script fell back to editorial narration',
   aiNarration:'AI-assisted narration · Pending review',
   editorialNarration:'Editorial narration',
   shortEditorial:'Concise editorial narration',
   childEditorial:'Child-friendly narration',
   source:'Source',
   editorialNote:'Editorial note',
   references:'Visual references',
   shotBasis:'Shot basis',
   reviewPending:'Pending review',
   quizPrefix:'Quick check',
   quizCorrect:'Correct.',
   quizWrong:'Not quite — check the passage and scene, then try again.',
   reviewShot:n=>'Review shot '+n,
   viewPassage:n=>'View passage '+n,
   replayTour:'Replay from start',
   shareSummary:'Share & offline reader',
   exportVerified:(langName,shots,seconds,hasQuiz)=>'Verified round-trip · '+langName+' · '+shots+' '+(shots===1?'shot':'shots')+' · '+seconds+' s'+(hasQuiz?' · Includes quiz':''),
   privacyNote:'Only catalog shots, script version, audience, and quiz are shared. Camera tweaks, questions, answers, and personal notes are excluded.',
   qrNote:'Scan on a phone to open · No account or API key needed',
   codeNote:'The public reader may change this tour. QR sharing is disabled. Paste the code in the same version of GuanLuo or save the offline reader.',
   codeAria:'Shareable tour code',
   qrAria:'Scan QR code to open interactive tour',
   openBrowser:'Open tour in browser ↗',
   copyUrl:'Copy public link',
   copyCode:'Copy tour code',
   saveReader:'Save offline reader',
   systemShare:'System share',
   copied:'Copied',
   copyManual:'Select and copy manually',
   shareCancelled:'Share cancelled',
   shareUnavailable:'System share unavailable',
   exportFailed:'Export failed',
   tourComplete:'Tour complete',
   paused:'Paused',
   planned:s=>'Planned '+s+' s',
   continuous:'Continuous playback',
   partway:'Partway or skipped',
   audioRequested:'Audio requested',
   captionsOnly:'Captions only',
   activeTime:sec=>'Active playback '+sec+' s (pauses excluded)',
   saveTrial:'Save trial log',
   saveTrialTitle:'Contains catalog IDs, mode, and timing only — no questions or answers',
   receiveLog:'Local verification log',
   makerLog:'Build log',
   steps:n=>n+' '+(n===1?'step':'steps'),
   invalidCode:'Invalid or incompatible tour code. Ask for a matching code or offline reader.'
 }
}
export function guideCopy(lang='zh-CN'){
 return copies[normLang(lang)]
}

const edgeRelationsEn={
 R03:'main path ends at',
 R04:'branch departs at',
 R05:'branch reaches'
}
function localizeRelation(e,lang){
 const l=normLang(lang)
 if(l==='en')return e.id+' · '+e.from+' '+(edgeRelationsEn[e.id]||'→')+' '+e.to+' · '+guideCopy(l).reviewPending
 const rel=l==='zh-Hant'?traditionalText(e.relation):e.relation
 const rev=l==='zh-Hant'?traditionalText(e.review==='pending'?'待复核':e.review):e.review
 return e.id+' · '+e.from+' '+rel+' '+e.to+' · '+rev
}
function localizeOrigin(r,lang){
 const c=guideCopy(lang)
 if(r.basis)return r.origin.startsWith('AI ')?c.aiNarration:editionLabel(lang)
 if(r.origin==='精简编者稿')return c.shortEditorial
 if(r.origin==='儿童版编者稿')return c.childEditorial
 return c.editorialNarration
}
function localizeCitationLabel(citation,lang){
 const l=normLang(lang)
 if(l==='zh-CN')return citation.ref+' · '+citation.edition+' · '+citation.revision
 if(l==='zh-Hant')return traditionalText(citation.ref)+' · '+traditionalText(citation.edition)+' · '+citation.revision
 const chapter=({
   w0:'Ling Shu · Jingmai (Ch. 10) · Lung channel · char 70',
   w1:'Ling Shu · Jingmai (Ch. 10) · Lung channel · char 84',
   t1d0:'Ling Shu · Jingmai (Ch. 10) · Spleen channel · char 8',
   t1d2:'Ling Shu · Jingmai (Ch. 10) · Lung channel · char 70'
 })[citation.id]
 return (chapter||citation.id)+' · '+citation.revision
}
function localizeProofLabel(proof,lang){
 const l=normLang(lang)
 if(l==='zh-CN')return proof.label
 if(l==='zh-Hant')return traditionalText(proof.label)
 const {type,label}=proof
 if(type==='模型参照')return 'BodyParts3D · Aligned reference model'
 if(type==='创作演示')return 'Camera, palette, alignment, and motion are authored by GuanLuo for cultural education.'
 if(type==='估算外形')return 'Lung outline · Derived from bronchial branches; not a measured lung surface or lobe geometry.'
 if(type==='传统关联')return 'Traditional channel–organ pairing shown alongside the model; anatomical and classical concepts are distinct.'
 if(type==='图谱关系')return 'R03 main path to thumb · R04 wrist branch · R05 branch to index finger. Lines illustrate sequence.'
 if(type==='古籍对读'){
   const pos=label.match(/第\s*(\d+)\s*字/)?.[1]
   return 'Ling Shu · Jingmai'+(pos?' · char '+pos:'')+' · Excerpt pending collation.'
 }
 if(type==='编号依据'){
   const range=label.match(/(LU\d+\s*至\s*LU\d+)/)?.[1]?.replace('至','to')||label.match(/([A-Z]{2,}\d+)/)?.[1]||''
   return 'GB/T 12346—2021 · Lung channel'+(range?' · '+range:'')+'. Model positions pending review.'
 }
 if(type==='现代解剖'){
   const fma=label.match(/(FMA\d+)/)?.[1]
   const count=label.match(/(\d+)\s*个(?:来源)?部件/)?.[1]
   const subject=label.includes('手骨')?'Hand bones':label.includes('膈肌')?'Diaphragm':'Anatomy'
   return subject+' · BodyParts3D 4.0'+(fma?' · '+fma:'')+(count?' · '+count+' parts':'')+'. Alignment pending review.'
 }
 if(type==='节律资料')return 'NHLBI · Diaphragm and rib cage motion during breathing'
 if(type==='演示范围')return 'Illustrative breathing amplitude · Alignment pending review'
 if(type==='心动周期')return 'NCBI Bookshelf · Cardiac cycle'
 if(type==='心脏资料')return 'NHLBI · How the heart beats'
 if(type==='指骨对照')return 'Johns Hopkins Medicine · Anatomy of the hand'
 if(/BodyParts3D/i.test(label))return 'BodyParts3D 4.0 · Alignment pending review'
 return 'Reference metadata · '+guideCopy(l).reviewPending
}

const toolNames={
 write_script:'按依据动态组稿',agent_step:'模型决策',search_classics:'检索古籍',query_knowledge:'查询知识关系',find_scene:'匹配三维镜头',
 find_readings:'匹配对读段落',create_storyboard:'编排分镜',generate_narration:'选配编者讲稿',
 verify_evidence:'核对时长与来源',check_evidence:'核验依据',recheck_edition:'复核版本',create_quiz:'生成互动题',
 revise_plan:'调整方案',fallback:'切换本机规则',narrow_scope:'缩小范围',switch_topic:'建议切换主题',
 stop_safe:'安全中止',control_3d:'调整三维画面',export_guide:'导览回读'
}
export function classifyTraceEvent(event){
 const tool=event?.tool||''
 const state=event?.state||''
 if(tool==='stop_safe'||state==='stopped')return {kind:'error',badge:'安全中止'}
 if(state==='error')return {kind:'error',badge:'异常'}
 if(state==='gap')return {kind:'fallback',badge:'依据缺口'}
 if(state==='confirm')return {kind:'retry',badge:'待确认'}
 if(tool==='agent_step'&&state==='ok')return {kind:'model',badge:'模型决策'}
 if(tool==='write_script'&&state==='ok')return {kind:'script',badge:'模型组稿'}
 if(tool==='recheck_edition')return {kind:'retry',badge:'复核版本'}
 if(state==='retry'||tool==='revise_plan')return {kind:'retry',badge:'重排修正'}
 if(tool==='fallback'||(tool==='write_script'&&state==='local'))return {kind:'fallback',badge:'本机回退'}
 if(tool==='switch_topic')return {kind:'narrow',badge:'切换主题'}
 if(tool==='narrow_scope'||state==='narrow'||state==='text_only')return {kind:'narrow',badge:'缩小范围'}
 if(tool==='check_evidence')return {kind:'local',badge:'核验依据'}
 return {kind:'local',badge:'本机规则'}
}
const NON_SHAREABLE_OUTCOMES=['text_only','switch_topic','stopped']
export function isNonShareableOutcome(draft){
 return NON_SHAREABLE_OUTCOMES.includes(draft?.outcome)||draft?.shareable===false
}
export function resolveTailOption(opt,intent){
 if(!opt||!opt.label||opt.whole)return null
 if(opt.from!=null){
   return {
     kind:'revise_from',
     from:opt.from,
     edit:{lang:opt.lang??intent?.lang,seconds:opt.seconds??intent?.seconds}
   }
 }
 if(opt.prompt)return {kind:'prompt',prompt:opt.prompt}
 if(opt.seconds){
   const langText=opt.lang==='en'?'改成英文，':opt.lang==='zh-Hant'?'改成繁体，':opt.lang==='zh-CN'?'改成中文，':''
   return {kind:'prompt',prompt:langText+'压缩到'+opt.seconds+'秒'}
 }
 return null
}
export function renderOutcomePanel(host,draft,lang='zh-CN',onSelectTopic){
 const l=normLang(lang),c=guideCopy(l)
 const outcome=draft?.outcome||'stopped'
 const titles={
   text_only:{'zh-CN':'仅提供文字对读','zh-Hant':'僅提供文字對讀',en:'Text reading only'},
   switch_topic:{'zh-CN':'建议切换导览主题','zh-Hant':'建議切換導覽主題',en:'Suggested topic switch'},
   stopped:{'zh-CN':'已安全中止，未生成可分享导览','zh-Hant':'已安全中止，未產生可分享導覽',en:'Safely stopped · Not shareable'}
 }
 const defaults={
   text_only:{'zh-CN':'当前依据不足以支持三维编排，仅保留可核对的文字内容。','zh-Hant':'目前依據不足以支援三維編排，僅保留可核對的文字內容。',en:'Available evidence supports text reading only, not a shareable 3D tour.'},
   switch_topic:{'zh-CN':'当前主题存在依据缺口，可改选以下可核验主题继续制作。','zh-Hant':'目前主題存在依據缺口，可改選以下可核驗主題繼續製作。',en:'This topic has an evidence gap. Choose a supported topic below.'},
   stopped:{'zh-CN':'核验未通过，已停止输出三维导览与分享链接。','zh-Hant':'核驗未通過，已停止輸出三維導覽與分享連結。',en:'Verification did not pass. No 3D tour or share link was generated.'}
 }
 const panel=add(host,'div','')
 panel.id='guideOutcomePanel'
 panel.dataset.guideOutcome=outcome
 panel.setAttribute('role','status')
 add(panel,'strong',(titles[outcome]||titles.stopped)[l])
 if(draft?.gap?.faultInjected){
   const badge=add(panel,'small',l==='en'?'Fault-injected drill':l==='zh-Hant'?'演練注入故障':'演练注入故障')
   badge.dataset.faultInjected='true'
 }
 const rawReason=draft?.gap?.reason
 const isCode=typeof rawReason==='string'&&/^[a-z0-9_]+$/.test(rawReason)
 const reason=(!isCode&&rawReason)||draft?.notice||draft?.gap?.detail||(defaults[outcome]||defaults.stopped)[l]
 add(panel,'p',reason)
 if(draft?.gap?.hint)add(panel,'small',draft.gap.hint)
 if(draft?.gap?.detail&&draft.gap.detail!==reason)add(panel,'small',draft.gap.detail)
 if(outcome==='switch_topic'&&Array.isArray(draft?.suggestedTopics)&&draft.suggestedTopics.length){
   const row=add(panel,'div','')
   row.className='suggestedTopics'
   for(const item of draft.suggestedTopics){
     const key=typeof item==='string'?item:item?.topic
     const label=typeof item==='string'?(c.themes[item]||themes[item]||item):(item?.label||c.themes[item?.topic]||themes[item?.topic]||item?.topic||'')
     if(!label)continue
     const btn=add(row,'button',label,()=>onSelectTopic?.(item))
     if(key)btn.dataset.suggestedTopic=key
   }
 }
 return panel
}
const evidenceCategoryLabels={
 primary:{'zh-CN':'原典','zh-Hant':'原典',en:'Primary text'},
 graph:{'zh-CN':'图谱关系','zh-Hant':'圖譜關係',en:'Atlas relation'},
 editorial:{'zh-CN':'编者解释','zh-Hant':'編者解釋',en:'Editorial note'},
 visual:{'zh-CN':'图示观察','zh-Hant':'圖示觀察',en:'Visual observation'},
 modern:{'zh-CN':'现代参照','zh-Hant':'現代參照',en:'Modern reference'},
 question:{'zh-CN':'引导提问','zh-Hant':'引導提問',en:'Guided prompt'}
}
function evidenceCategory(raw,lang='zh-CN'){
 const l=normLang(lang)
 const key=String(raw||'').trim()
 const map={
   primary:'primary',classic:'primary',source:'primary',citation:'primary',原典:'primary',古籍:'primary',古籍对读:'primary',古籍對讀:'primary',
   graph:'graph',relation:'graph',图谱关系:'graph',圖譜關係:'graph',知识关系:'graph',知識關係:'graph',传统关系:'graph',傳統關係:'graph',传统关联:'graph',傳統關聯:'graph',
   editorial:'editorial',note:'editorial',编者解释:'editorial',編者解釋:'editorial',
   visual:'visual',observation:'visual',diagram:'visual',图示观察:'visual',圖示觀察:'visual',传统图示:'visual',傳統圖示:'visual',创作演示:'visual',創作演示:'visual',
   modern:'modern',anatomy:'modern',现代参照:'modern',現代參照:'modern',现代解剖:'modern',現代解剖:'modern',模型参照:'modern',模型參照:'modern',节律资料:'modern',心動週期:'modern',心动周期:'modern',心脏资料:'modern',指骨对照:'modern',解剖资料:'modern',
   question:'question',prompt:'question',quiz:'question',引导提问:'question',引導提問:'question'
 }
 const kind=map[key]||map[key.toLowerCase()]||'editorial'
 return {kind,label:evidenceCategoryLabels[kind][l]}
}
function reviewLabel(status,lang='zh-CN'){
 const l=normLang(lang)
 if(!status||status==='pending'||status==='待复核'||status==='待专业复核'){
   return l==='en'?'Pending specialist review':l==='zh-Hant'?'待專業複核':'待专业复核'
 }
 return l==='zh-Hant'?traditionalText(String(status)):String(status)
}
export function formatCueEvidence(sourceResult,row,lang='zh-CN',cueEv=null){
 const l=normLang(lang)
 const proofs=(Array.isArray(row?.proof)?row.proof:[]).map(p=>({
   type:proofTypeLabel(p.type,l),
   rawType:p.type||'',
   label:localizeProofLabel(p,l),
   url:p.url||'',
   license:p.license||''
 }))
 const structured=cueEv?.items?.length?cueEv:(sourceResult?.evidence?.items?.length?sourceResult.evidence:null)
 if(structured){
   const items=structured.items.map((item,idx)=>{
     const cat=evidenceCategory(item.category||item.kind||item.type,l)
     return {
       category:cat.label,
       kind:cat.kind,
       id:item.id||'',
       title:item.title||item.label||'',
       quote:item.quote||'',
       ref:item.ref||'',
       edition:item.edition||'',
       revision:item.revision||'',
       url:item.url||'',
       note:item.note||item.plain||item.relation||'',
       reviewStatus:reviewLabel(item.review||item.reviewStatus||structured.review||structured.reviewStatus,l),
       index:idx
     }
   })
   const hasCitation=items.some(it=>it.kind==='primary'&&!!(it.quote||it.ref))
   const summary=structured.summary||(l==='en'
     ?items.length+' evidence '+(items.length===1?'item':'items')+' · Pending specialist review'
     :l==='zh-Hant'?'已列 '+items.length+' 項依據 · 待專業複核'
     :'已列 '+items.length+' 项依据 · 待专业复核')
   return {hasCitation,isStructured:true,summary,reviewStatus:reviewLabel(structured.review||structured.reviewStatus,l),items,proofs}
 }
 if(sourceResult&&(sourceResult.quote||sourceResult.ref||sourceResult.id)){
   const items=[]
   const primaryCat=evidenceCategory('primary',l)
   items.push({
     category:primaryCat.label,
     kind:primaryCat.kind,
     id:sourceResult.id||'',
     title:'',
     quote:sourceResult.quote||'',
     ref:sourceResult.ref||'',
     edition:sourceResult.edition||'',
     revision:sourceResult.revision||'',
     url:sourceResult.url||'',
     note:sourceResult.relation||'',
     reviewStatus:reviewLabel(sourceResult.review,l)
   })
   if(sourceResult.plain){
     const edCat=evidenceCategory('editorial',l)
     items.push({
       category:edCat.label,
       kind:edCat.kind,
       id:sourceResult.id?sourceResult.id+'-note':'',
       title:'',
       quote:'',
       ref:'',
       edition:'',
       revision:'',
       url:'',
       note:sourceResult.plain,
       reviewStatus:reviewLabel(sourceResult.review,l)
     })
   }
   const summary=l==='en'?'Source & visual reference · Pending specialist review'
     :l==='zh-Hant'?'原文引證與圖示參照 · 待專業複核'
     :'原文引证与图示参照 · 待专业复核'
   return {hasCitation:true,isStructured:false,summary,reviewStatus:reviewLabel(sourceResult.review,l),items,proofs}
 }
 const visCat=evidenceCategory('visual',l)
 const note=l==='en'
   ?'Editorial visual illustration (not a direct classical quotation).'
   :l==='zh-Hant'
   ?'當前為編者圖示與說明，非直接古籍引文。'
   :'当前为编者图示与说明，非直接古籍引文。'
 const summary=l==='en'?'Visual illustration · No direct classical quote · Pending specialist review'
   :l==='zh-Hant'?'編者圖示 · 無直接古籍引文 · 待專業複核'
   :'编者图示 · 无直接古籍引文 · 待专业复核'
 return {
   hasCitation:false,
   isStructured:false,
   summary,
   reviewStatus:reviewLabel('pending',l),
   items:[{
     category:visCat.label,
     kind:visCat.kind,
     id:'',
     title:'',
     quote:'',
     ref:'',
     edition:'',
     revision:'',
     url:'',
     note,
     reviewStatus:reviewLabel('pending',l)
   }],
   proofs
 }
}
export function renderConfirmEdit(reply,intent,{onConfirm,onKeep,actionsHost}={}){
 if(typeof reply.replaceChildren==='function')reply.replaceChildren()
 else if(Array.isArray(reply.children))reply.children=[]
 const box=add(reply,'div','')
 box.id='turnConfirmEdit'
 box.setAttribute('role','status')
 if(intent?.issue)add(box,'p',intent.issue)
 const unsupported=Array.isArray(intent?.unsupported)?intent.unsupported:[]
 if(unsupported.length){
   const row=add(box,'div','')
   row.className='confirmEditUnsupported'
   for(const item of unsupported){
     const text=typeof item==='string'?item:item?.text||''
     if(!text)continue
     const chip=add(row,'span','暂不支持：'+text)
     chip.className='traceBadge'
     chip.dataset.traceKind='retry'
     chip.dataset.confirmUnsupported=typeof item==='string'?'unsupported':(item?.kind||'unsupported')
   }
 }
 const preserved=Array.isArray(intent?.preserved)?intent.preserved:[]
 if(preserved.length){
   const row=add(box,'div','')
   row.className='confirmEditPreserved'
   for(const item of preserved){
     const label=item==='sources'?'全部出处':String(item)
     const chip=add(row,'span','已保留：'+label)
     chip.className='traceBadge'
     chip.dataset.traceKind='local'
     chip.dataset.confirmPreserved=String(item)
   }
 }
 const actions=actionsHost||add(box,'div','')
 if(!actionsHost)actions.className='confirmEditActions'
 const proceedBtn=add(actions,'button','按规范顺序继续改稿',()=>onConfirm?.(intent?.confirmPrompt))
 proceedBtn.dataset.confirmEditProceed=''
 const keepBtn=add(actions,'button','保留原稿',()=>onKeep?.())
 keepBtn.dataset.confirmEditKeep=''
 return box
}
export function describeTailError(err){
 const msg=String(err?.message||err||'')
 const options=Array.isArray(err?.options)?err.options:[]
 if(err?.code){
   const byCode={
     duplicate_shot:{reason:'当前镜头在方案中重复出现，无法唯一匹配起点',hint:'请改为“整课”重排，或切换到唯一镜头后再试'},
     shot_not_found:{reason:'目标方案中找不到当前镜头，无法从本镜续接',hint:'请改为“整课”重排'},
     duration_out_of_range:{reason:'剩余镜头无法容纳该时长（每镜需 4–20 秒）',hint:'请调整目标时长，或改为“整课”重排'},
     quiz_target_excluded:{reason:'原互动题的答案或回看目标不在剩余镜头内',hint:'请改为“整课”重排，以保留完整问答与回看目标'}
   }
   const mapped=byCode[err.code]
   return {
     code:err.code,
     reason:err.reason||mapped?.reason||msg||'剩余镜头无法单独重排',
     hint:err.hint||mapped?.hint||'可改为“整课”重排或保留原稿',
     options
   }
 }
 if(msg.includes('无法唯一匹配当前镜头')){
   return {
     code:'duplicate_shot',
     reason:'当前镜头在方案中重复出现，无法唯一匹配余段起点',
     hint:'请改为“整课”重排，或切换到其他唯一镜头后再试',
     options
   }
 }
 if(msg.includes('剩余镜头无法容纳该时长')){
   return {
     code:'duration_out_of_range',
     reason:'剩余镜头无法容纳该时长（每镜需 4–20 秒）',
     hint:'请调整时长，或改为“整课”重排',
     options
   }
 }
 if(msg.includes('测验缺少答案或回看目标')){
   return {
     code:'quiz_target_excluded',
     reason:'原互动题的答案或回看目标不在剩余镜头内',
     hint:'请改为“整课”重排，以保留完整问答与回看目标',
     options
   }
 }
 return {
   code:'unknown',
   reason:msg||'剩余镜头无法单独重排',
   hint:'可改为“整课”重排或保留原稿',
   options
 }
}
function providerName(id){
 if(id==='deepseek')return document.body.dataset.sleepFlash==='true'?'DeepSeek Flash':'DeepSeek'
 if(id==='byok')return '自定义 API (BYOK)'
 return id==='ollama'?'Ollama':'本机规则'
}

export function add(host,tag,text,click){
 const n=document.createElement(tag)
 n.textContent=text
 if(click){n.type='button';n.onclick=click}
 host.append(n)
 return n
}
export function setupGuide({capture,play,pause,player,scene,side,ask}){
 const modal=document.createElement('dialog')
 modal.id='guideMaker'
 modal.setAttribute('aria-labelledby','guideName')
 modal.innerHTML='<header><h2 id="guideName">制作导览</h2><button type="button" id="guideClose">关闭</button></header><form><textarea maxlength="780" rows="2" aria-label="导览任务" placeholder="说出展项、受众和讲解时长" required></textarea><button>制作</button></form><nav></nav><section aria-live="polite"></section>'
 document.body.append(modal)
 add(document.head,'style',css)
 const closeBtn=modal.querySelector('#guideClose')
 const input=modal.querySelector('textarea'),out=modal.querySelector('section')
 const mode=document.createElement('div')
 modal.querySelector('form').before(mode)
 function applyModalChrome(lang,isReceiver){
   const l=normLang(lang),c=guideCopy(l)
   modal.lang=l
   modal.querySelector('h2').textContent=isReceiver?c.receiverTitle:c.makerTitle
   closeBtn.textContent=c.close
   input.setAttribute('aria-label',c.taskLabel)
   input.placeholder=c.taskPlaceholder
   modal.querySelector('form button').textContent=c.create
 }
 function pickProvider(){
   mode.replaceChildren()
   const choices=local()?(document.body.dataset.planners||'').split(',').filter(v=>['ollama','deepseek'].includes(v)):(hasByokConfig()?['byok']:[])
   const status=add(mode,'div','')
   status.id='guideModeStatus'
   status.setAttribute('role','status')
   status.setAttribute('aria-live','polite')
   if(!choices.length){
     status.dataset.mode='local'
     status.textContent='当前模式：本机规则 · 不调用外部模型'
     add(mode,'small','模型未配置或此版本不提供服务 · 本机规则')
     return
   }
   const provider=add(mode,'select','')
   provider.setAttribute('aria-label','编排方式')
   add(provider,'option','本机规则').value=''
   for(const id of choices)add(provider,'option','同意使用 '+providerName(id)+' 编排').value=id
   provider.value=''
   mode.insertBefore(status,provider.nextSibling)
   const syncStatus=()=>{
     if(provider.value){
       status.dataset.mode='model'
       status.textContent='当前模式：已授权本次使用 '+providerName(provider.value)+' · 仅发送主题、语言、受众、时长、公开镜头与目录素材，不发送原始提问，不继承其他对话授权'
     }else{
       status.dataset.mode='local'
       status.textContent='当前模式：本机规则 · 不调用外部模型'
     }
   }
   provider.onchange=syncStatus
   syncStatus()
   add(mode,'small','默认使用本机规则；仅在你主动选择模型后，本次制作与确认改稿才会请求外部模型。')
 }
 document.addEventListener('guanluo:byok',()=>{if(modal.open&&!modal.dataset.reading)pickProvider()})
 const examples=[
   [themes.wrist,'用一分钟带我看懂肺经为什么分成两条线。'],
   ['英文导览','给外国游客制作一份英文中医文化导览。'],
   [themes.digits,'帮我比较古籍中的手大指和足大指。'],
   ['儿童呼吸','给小学生制作一段通俗的呼吸过程讲解。'],
   [themes.frame,'将当前三维画面制作成一段可以分享的科普内容。']
 ]
 closeBtn.onclick=()=>modal.close()
 const pocket=document.getElementById('pocket')
 const entry=add(pocket.querySelector('.dialogHead'),'button','制作导览',()=>{pocket.close();open()})
 entry.id='guideDoor'
 entry.setAttribute('aria-haspopup','dialog')
 pocket.querySelector('.dialogHead').insertBefore(entry,document.getElementById('pocketExpand'))
 // A shared code must never carry consent or a provider callback.
 const sessions=new WeakMap()
 let job,pendingTask,renderSeq=0,activeEditCtrl=null
 function abortInFlight(){
   renderSeq++
   job?.abort()
   activeEditCtrl?.abort()
   activeEditCtrl=null
 }
 modal.addEventListener('close',()=>{
   if(!modal.open){
     abortInFlight()
     modal.lang=normLang(activeLanguage())
   }
 })
 document.addEventListener('click',e=>{
   if(e.target.closest?.('#projectStop')){
     abortInFlight()
     if(!modal.open)modal.lang=normLang(activeLanguage())
   }
 })
 for(const [name,text] of examples)add(modal.querySelector('nav'),'button',name,()=>{
   abortInFlight()
   pendingTask=null
   out.replaceChildren()
   input.value=text
   input.focus()
 })
 async function render(t){
   const seq=++renderSeq
   job?.abort()
   const current=job=new AbortController()
   const isCurrent=()=>seq===renderSeq&&!current.signal.aborted
   pendingTask=t.issue||t.topic==='middle'?null:t
   out.replaceChildren()
   const result=preflightTask(t)||{}
   if(result.issue){
     if(t.blocked)input.value=''
     add(out,'p',result.issue)
     if(result.suggest)add(out,'button','改为 '+result.suggest+' 秒',()=>render({...t,seconds:result.suggest,explicit:true}))
     if(result.missingScene)add(out,'button','改用示例镜头 · 膈肌吸气末',()=>render({...t,hash:'#scene/1/study/cage/L/31/0~hold.inhale',sample:true}))
     return
   }
   if(t.sample)add(out,'small','使用示例镜头 · 膈肌吸气末')
   const provider=mode.querySelector('select')?.value
   const activeProvider=result.textOnly?null:provider
   const name=providerName(activeProvider)
   const info=[t.lang,t.audience==='child'?'儿童':'游客',t.topic==='middle'?'文字对读':!t.topic&&!t.explicit?'时长随主题确定':t.seconds+' 秒'].join(' · ')
   const label=add(out,'small',name+' · '+info)
   if(result.choose){
     const isSide=result.choose==='side'
     const prompt=isSide
       ?(result.reason==='dual'
         ?'当前导览每次仅展示一侧手腕，暂不支持双侧同时对照。请先选择左腕或右腕：'
         :'原文未指定左右。想观察哪一侧？')
       :'请选择导览主题。'
     add(out,'p',prompt)
     for(const [id,label] of Object.entries(isSide?{L:'左腕',R:'右腕'}:themes))
       add(out,'button',label,()=>render(isSide?{...t,side:id}:chooseTheme(t,id)))
     return
   }
   const start=performance.now()
   const run=add(out,'div','')
   run.id='guideRun'
   const headline=add(run,'strong',activeProvider?'等待 '+name+' 选择工具…':'正在匹配资料…')
   const summary=add(run,'small','')
   const log=add(out,'details','')
   log.dataset.guideTrace='creator'
   const progress=add(log,'summary','制作记录')
   const stop=add(out,'button','停止制作',()=>{renderSeq++;current.abort();stop.remove();headline.textContent='已取消制作'})
   let accepted=0,retries=0
   function report({seq:stepSeq,tool,detail,state,ms}){
     if(!isCurrent())return
     if((tool==='agent_step'||tool==='write_script')&&state==='ok')accepted++
     if(state==='retry')retries++
     const {kind,badge}=classifyTraceEvent({tool,state})
     const toolTitle=toolNames[tool]||tool
     progress.textContent='制作记录 · '+stepSeq+' 步'
     const row=add(log,'details','')
     row.dataset.traceKind=kind
     const sum=add(row,'summary','')
     const chip=add(sum,'span',badge)
     chip.className='traceBadge'
     chip.dataset.traceKind=kind
     sum.append(document.createTextNode(' '+toolTitle+' · '+ms+' ms'))
     add(row,'p',tool+' · '+detail)
     summary.textContent=(state==='ok'?'已完成 · ':'')+toolTitle+' · '+stepSeq+' 步'
   }
   try{
     const decide=activeProvider?async(context,signal,ms)=>{
       const timeout=new AbortController()
       const timer=setTimeout(()=>timeout.abort(),ms)
       const cancel=()=>timeout.abort()
       signal.addEventListener('abort',cancel)
       try{
         if(activeProvider==='byok'){
           return await runByokGuideStep({context,signal:timeout.signal})
         }
         const res=await fetch('/agent/step',{method:'POST',signal:timeout.signal,redirect:'error',
           headers:{'Content-Type':'application/json','X-Guanluo':document.body.dataset.models},
           body:JSON.stringify({consent:true,provider:activeProvider,context})})
         if(!res.ok)throw Error(res.status===429?'busy':'service')
         return await res.json()
       }catch(e){if(timeout.signal.aborted)throw Error('timeout');throw e}
       finally{clearTimeout(timer);signal.removeEventListener('abort',cancel)}
     }:null
     const plan=decide?async(...args)=>{
       const context=args[0]
       headline.textContent=name+' 正在'+(context.repair!=='none'?'修正方案':context.pending.length?'选择资料工具':'编排 '+context.kinds.length+' 镜节奏')+'…'
       return decide(...args)
     }:null
     const write=decide?async(...args)=>{
       headline.textContent=name+' 正在逐镜组稿…'
       return decide(...args)
     }:null
     const draft=await runGuide(t,{signal:current.signal,report,decide:plan,write})
     if(isCurrent()&&modal.open){
       const elapsed=((performance.now()-start)/1000).toFixed(1)
       const fallback=draft.trace.find(e=>e.tool==='fallback')
       if(isNonShareableOutcome(draft)){
         const statusLabel=draft.outcome==='switch_topic'?'建议切换主题':draft.outcome==='stopped'?'已安全中止':'仅文字对读'
         headline.textContent='未能生成三维导览 · '+statusLabel
       }else{
         const count=draft.rows.length+(t.topic==='digits'?' 段对读':' 个镜头')
         headline.textContent='导览就绪 · '+count+(draft.quiz?' · 1 道互动题':'')
       }
       run.dataset.mode=draft.mode
       summary.textContent=[fallback?.detail,accepted?'模型决策 '+accepted+' 次':'',retries?'重试 '+retries+' 次':'',
         draft.sources?.length?'原文 '+draft.sources.length+' 条':'','制作用时 '+elapsed+' 秒'].filter(Boolean).join(' · ')
       if(fallback)label.textContent='本机规则 · '+info
       if(draft.mode==='model')sessions.set(draft,{provider:name,decide})
       present(draft)
     }
   }catch(e){
     if(isCurrent()&&modal.open){log.open=true;headline.textContent='未完成制作';add(out,'p',e.message)}
   }finally{stop.remove()}
 }
 function present(draft,opts={}){
   const {rows=[],quiz,notice,task,relations=[]}=draft
   const isReceiver=!!opts.received||draft.mode==='received'
   const uiLang=isReceiver?normLang(task.lang):normLang(activeLanguage())
   const c=guideCopy(uiLang)
   if(isReceiver)applyModalChrome(uiLang,true)
   if(isNonShareableOutcome(draft)){
     renderOutcomePanel(out,draft,uiLang,item=>{
       if(typeof item==='string')render(chooseTheme(task,item))
       else if(item?.prompt)render(parseTask(item.prompt,{...capture(),lang:activeLanguage()}))
       else if(item?.topic)render(chooseTheme(task,item.topic))
     })
     if(rows.length){
       const list=add(out,'div','')
       for(const [i,r] of rows.entries()){
         const card=add(list,'details','')
         card.dataset.guideShot=i
         card.open=true
         add(card,'summary',(i+1)+'　'+r.title)
         const cit=r.citationData
         if(cit){
           const bq=add(card,'blockquote',cit.quote)
           bq.lang='zh-Hant'
           const a=add(card,'a',c.source+' · '+localizeCitationLabel(cit,uiLang))
           a.href=cit.url;a.target='_blank';a.rel='noreferrer'
           add(card,'p',c.editorialNote+' · '+cit.plain+' · '+cit.relation)
         }
       }
     }
     return
   }
   function start(index=0,paused=false,sound=false){
     if(!scene()){
       let noticeEl=out.querySelector('#guideNoWebglNotice')
       if(!noticeEl){
         noticeEl=add(out,'p','')
         noticeEl.id='guideNoWebglNotice'
         noticeEl.setAttribute('role','status')
       }
       noticeEl.textContent=uiLang==='en'
         ?'3D view is unavailable on this device. You can continue reading the shots, quiz, and offline reader here.'
         :uiLang==='zh-Hant'
         ?'目前裝置無法顯示三維畫面，可在此繼續閱讀分鏡、作答互動題或儲存離線讀本。'
         :'当前设备无法显示三维画面，可在此继续阅读分镜、作答互动题或保存离线读本。'
       noticeEl.scrollIntoView({block:'nearest'})
       return
     }
     if(sound)player.prepareGuide?.(draft,true)
     modal.close()
     if(!document.documentElement.hasAttribute('data-guide-popup'))return play(rows.map(r=>r.step),task.lang,index,paused,draft)
     play(rows.map(r=>r.step),task.lang,index,paused,draft,0,sound)
     if(sound&&player.paused&&!paused)player.pause(false)
   }
   if(isReceiver&&!opts.skipSummary){
     const summaryParts=[c.receivedLabel,c.themes[task.topic]||task.topic,c.languages[task.lang]||task.lang,c.duration(task.seconds)]
     const head=add(out,'p',summaryParts.join(' · '))
     head.id='guideSummary'
     if(draft.trace?.[0]){
       add(out,'small',c.localVerified(draft.trace.length)+' · '+c.authorLogExcluded)
     }
   }
   if(task.topic!=='digits'&&isReceiver){
     if(document.getElementById('loading')?.hidden===false){
       const box=add(out,'div','')
       box.id='guideDownload'
       box.lang=uiLang
       const label=add(box,'span',uiLang==='en'?'Preparing 3D…':uiLang==='zh-Hant'?'準備三維模型…':'准备三维模型…')
       label.id='guideDownloadLabel'
       const bar=add(box,'progress','')
       bar.max=100
       bar.setAttribute('aria-labelledby',label.id)
     }
     if(document.documentElement.hasAttribute('data-guide-popup')){
       player.prepareGuide?.(draft)
       const listen=uiLang==='en'?'Play with audio':uiLang==='zh-Hant'?'開始有聲導覽':'开始有声导览'
       const muted=uiLang==='en'?'Captions only':uiLang==='zh-Hant'?'僅看畫面':'仅看画面'
       const controls=add(out,'div','')
       controls.id='guideActions'
       const primary=add(controls,'button',listen,()=>start(0,false,true))
       primary.id='guideListen'
       const silent=add(controls,'button',muted,()=>start())
       silent.id='guidePlay'
       const loading=document.getElementById('loading')
       if(loading&&!loading.hidden){
         primary.disabled=silent.disabled=true
         const observer=new MutationObserver(()=>{
           if(!loading.hidden)return
           observer.disconnect()
           primary.disabled=silent.disabled=false
         })
         observer.observe(loading,{attributes:true,attributeFilter:['hidden']})
       }
     }else add(out,'button',notice?c.confirmPlay:c.startTour,()=>start()).id='guidePlay'
   }
   if(notice)add(out,'p',uiLang==='zh-CN'?notice:c.reviewPending)
   if(draft.script)add(out,'p',c.aiSummary)
   else if(draft.mode==='model')add(out,'p',c.aiFallback)
   add(out,'p',c.pendingReview)
   const listHost=isReceiver&&task.topic!=='digits'?add(out,'details',''):out
   if(listHost!==out){
     listHost.id='guideShots'
     add(listHost,'summary',c.shotsAndSources(rows.length))
   }
   const list=add(listHost,'div','')
   for(const [i,r] of rows.entries()){
     const card=add(list,'details','')
     card.dataset.guideShot=i
     add(card,'summary',(i+1)+'　'+r.title+' · '+r.seconds+' s')
     card.open=task.topic==='digits'
     const cit=r.citationData
     if(cit){
       const bq=add(card,'blockquote',cit.quote)
       bq.lang='zh-Hant'
       const a=add(card,'a',c.source+' · '+localizeCitationLabel(cit,uiLang))
       a.href=cit.url;a.target='_blank';a.rel='noreferrer'
       add(card,'p',c.editorialNote+' · '+cit.plain+' · '+cit.relation)
     }
     if(r.step.kind==='fork')for(const e of relations)add(card,'small',localizeRelation(e,uiLang))
     if(r.basis||r.step.kind!=='reading'){
       const script=add(card,'p',localizeOrigin(r,uiLang)+' · '+r.cues.map(cue=>cue[1]).join(task.lang==='en'?' ':''))
       if(r.basis){
         script.dataset.basis=r.basis
         add(card,'small',c.shotBasis+' · '+r.basis+' · '+(cit?localizeCitationLabel(cit,uiLang):localizeProofLabel(r.proof[0],uiLang)))
       }
       for(const proof of r.proof)add(card,'small',proofTypeLabel(proof.type,uiLang)+' · '+localizeProofLabel(proof,uiLang))
     }
   }
   if(task.topic!=='digits'&&!isReceiver)add(out,'button',notice?c.confirmPlay:c.playTour,()=>start()).id='guidePlay'
   if(quiz){
     const box=add(out,'details','')
     box.id='guideQuiz'
     add(box,'summary',c.quizPrefix+' · '+quiz.prompt)
     const reply=add(box,'p','')
     reply.id='guideQuizFeedback'
     reply.setAttribute('aria-live','polite')
     const choiceButtons=[]
     const captions=quizCaptions(task,quiz)
     quiz.choices.forEach((label,i)=>{
       const btn=add(box,'button','',()=>{
         for(const [bi,b] of choiceButtons.entries())b.setAttribute('aria-pressed',String(bi===i))
         const index=rows.findIndex(r=>r.uid===quiz.target)
         const ok=i===quiz.answer
         reply.dataset.guideAnswerState=ok?'correct':'wrong'
         reply.textContent=ok?c.quizCorrect:c.quizWrong
         const reviewBtn=add(reply,'button',task.topic==='digits'?c.viewPassage(index+1):c.reviewShot(index+1),()=>{
           if(task.topic!=='digits')return start(index,true)
           if(listHost!==out)listHost.open=true
           const el=list.children[index];if(el){el.open=true;el.scrollIntoView({block:'center'})}
         })
         reviewBtn.dataset.guideReview=''
         if(ok&&task.topic!=='digits'){
           const replayBtn=add(reply,'button',c.replayTour,()=>start(0,false))
           replayBtn.dataset.guideReplay=''
         }
       })
       showQuizChoice(btn,label,captions[i])
       btn.dataset.guideChoice=String(i)
       btn.setAttribute('aria-pressed','false')
       choiceButtons.push(btn)
     })
   }
   const box=add(out,'details','')
   box.id='guideExport'
   add(box,'summary',c.shareSummary)
   box.ontoggle=()=>{
     if(!box.open||box.children.length>1)return
     const startMs=performance.now()
     try{
       const {received,code,url,options}=prepareDelivery(draft)
       const traceDetail='已回读 · '+received.task.lang+' · '+received.rows.length+' 镜 · '+received.task.seconds+' 秒'+(received.quiz?' · 含互动题':'')
       draft.trace.push({seq:draft.trace.length+1,tool:'export_guide',state:'ok',detail:traceDetail,ms:Math.round(performance.now()-startMs)})
       const displayDetail=c.exportVerified(c.languages[received.task.lang]||received.task.lang,received.rows.length,received.task.seconds,!!received.quiz)
       add(box,'p',isReceiver?displayDetail:'export_guide · '+traceDetail)
       let currentUrl=url
       const previewLine=add(box,'small','')
       function previewVersion(option){
         const preview=deliveryPreview(received,uiLang,option?.receiver)
         previewLine.textContent=preview.summary+' · '+preview.detail
       }
       previewVersion(options[0])
       add(box,'small',c.privacyNote)
       add(box,'p',url?c.qrNote:c.codeNote)
       const field=add(box,'textarea','')
       field.readOnly=true;field.value=code;field.rows=3
       field.setAttribute('aria-label',c.codeAria)
       const status=add(box,'small','')
       status.role='status'
       function copy(label,value,attr){
         const btn=add(box,'button',label,async()=>{
           const text=typeof value==='function'?value():value
           try{await navigator.clipboard.writeText(text);status.textContent=c.copied}
           catch{field.value=text;field.select();status.textContent=c.copyManual}
         })
         if(attr)btn.dataset[attr]=''
       }
       if(url){
         const qr=add(box,'figure','')
         qr.id='guideQr'
         box.insertBefore(qr,field)
         const canvas=drawQr(document.createElement('canvas'),url,512)
         canvas.setAttribute('aria-label',c.qrAria)
         qr.append(canvas)
         const link=add(qr,'a',c.openBrowser)
         link.href=url;link.rel='noopener noreferrer';link.target='_blank'
         receiverChoice(qr,options,uiLang,option=>{
           drawQr(canvas,option.url,512)
           currentUrl=link.href=option.url
           previewVersion(option)
           field.value=code
           status.textContent=''
         })
         copy(c.copyUrl,()=>currentUrl,'guideCopyUrl')
       }
       copy(c.copyCode,code,'guideCopyCode')
       const readerBtn=add(box,'button',c.saveReader,()=>downloadText('GuanLuo-'+task.lang+'.html',guideReader(code),'text/html'))
       readerBtn.dataset.guideReader=''
       if(url&&navigator.share){
         const shareBtn=add(box,'button',c.systemShare,async()=>{
           try{await navigator.share({url:currentUrl})}
           catch(e){status.textContent=e.name==='AbortError'?c.shareCancelled:c.shareUnavailable}
         })
         shareBtn.dataset.guideShare=''
       }
     }catch(e){add(box,'p',c.exportFailed+' · '+e.message)}
   }
 }
 function receive(text){
   renderSeq++
   job?.abort()
   pendingTask=null
   out.replaceChildren()
   mode.replaceChildren()
   modal.dataset.reading='true'
   try{
     const d=importGuide(text)
     pendingTask=d.task
     applyModalChrome(d.task.lang,true)
     present(d,{received:true})
   }catch{
     const match=typeof text==='string'&&text.match(/#guide\/[^/]+\/[^/]+\/[^/]+\/(zh-CN|zh-Hant|en)(?:\/|$)/)
     const uiLang=match?match[1]:normLang(activeLanguage())
     const c=guideCopy(uiLang)
     applyModalChrome(uiLang,true)
     const err=add(out,'p',c.invalidCode)
     err.setAttribute('role','alert')
   }
 }
 function submit(){
   const code=input.value.trim()
   if(code.includes('#guide/'))return receive(code)
   const edit=pendingTask&&tourIntent(code)
   if(edit&&['edit','side'].includes(edit.op)){
     const {lang,seconds,side}=pendingTask
     return render({...pendingTask,lang:edit.lang||lang,seconds:edit.seconds||seconds,explicit:!!edit.seconds||pendingTask.explicit,side:edit.side||side})
   }
   render(parseTask(input.value,{...capture(),lang:activeLanguage()}))
 }
 modal.querySelector('form').onsubmit=e=>{e.preventDefault();submit()}
 function open(q=''){
   renderSeq++
   job?.abort()
   delete modal.dataset.reading
   applyModalChrome(activeLanguage(),false)
   pause()
   pendingTask=null
   pickProvider()
   input.value=q
   out.replaceChildren()
   add(out,'p','选择示例，输入任务或粘贴 #guide/ 导览编号。仅供文化科普，请勿输入个人信息或病情。')
   modal.showModal()
   modal.scrollTop=0
   if(q)submit()
   else input.focus()
 }
 document.addEventListener('click',e=>{if(e.target.closest?.('[data-make-guide]'))open()})
 const undo=new WeakMap()
 const $=id=>document.getElementById(id)
 function safeUrl(u){
   if(!u||typeof u!=='string')return ''
   if(u.startsWith('#')||u.startsWith('./')||u.startsWith('/'))return u
   try{
     const parsed=new URL(u)
     return ['http:','https:'].includes(parsed.protocol)?parsed.href:''
   }catch{return ''}
 }
 function activeCueEvidence(row,t){
   const list=row?.cueEvidence
   if(!Array.isArray(list)||!list.length)return null
   let chosen=null
   for(const entry of list){
     const at=Array.isArray(entry)?entry[0]:(entry?.t??entry?.at??entry?.cueStart)
     const ev=Array.isArray(entry)?entry[1]:entry
     if(typeof at==='number'?at<=t:true)chosen=ev
   }
   return chosen
 }
 function renderTurnEvidence(evBox,evData){
   const article=evBox.querySelector('article')
   article.replaceChildren()
   const sum=add(article,'p',evData.summary)
   sum.className='evidenceSummary'
   for(const item of evData.items){
     const card=add(article,'div','')
     card.className='evidenceItem'
     card.dataset.evKind=item.kind
     const head=add(card,'div','')
     head.className='evidenceHead'
     const cat=add(head,'span',item.category)
     cat.className='evidenceCat'
     if(item.id){
       const idEl=add(head,'small',item.id)
       idEl.className='evidenceId'
     }
     const rev=add(head,'span',item.reviewStatus)
     rev.className='evidenceReview'
     if(item.quote){
       const bq=add(card,'blockquote',item.quote)
       bq.lang='zh-Hant'
     }
     const meta=[item.title,item.ref,item.edition,item.revision].filter(Boolean).join(' · ')
     if(meta)add(card,'small',meta)
     if(item.note)add(card,'p',item.note)
     const href=safeUrl(item.url)
     if(href){
       const link=add(card,'a','核对原文 ↗')
       link.href=href;link.target='_blank';link.rel='noreferrer'
     }
   }
   if(evData.proofs.length){
     const proofsBox=add(article,'div','')
     proofsBox.className='evidenceProofs'
     for(const proof of evData.proofs){
       const row=add(proofsBox,'p','')
       row.className='evidenceProof'
       const strong=add(row,'strong',proof.type)
       row.append(document.createTextNode(' · '+proof.label+(proof.license?' · '+proof.license:'')))
       const href=safeUrl(proof.url)
       if(href){
         const link=add(row,'a',' ↗')
         link.href=href;link.target='_blank';link.rel='noreferrer'
       }
       void strong
     }
   }
   evBox.open=false
   evBox.hidden=false
 }
 function interrupt(raw,valid,signal,submitTurn){
   const intent=tourIntent(raw)
   if(!intent)return false
   const draft=player.tour,snapshot=player.snapshot(),{index,t,sound}=snapshot
   const session=sessions.get(draft)
   const started=performance.now()
   const record=(d,tool,detail,state='ok')=>d.trace.push({seq:d.trace.length+1,tool,state,detail,ms:Math.round(performance.now()-started)})
   const reply=$('turnReply'),choices=$('turnExamples'),evBox=$('turnEvidence')
   choices.replaceChildren()
   evBox.hidden=true
   evBox.open=false
   const say=text=>{reply.textContent=text;reply.scrollTop=0}
   const back=()=>{if(valid())player.pause(false)}
   const action=(label,fn)=>add(choices,'button',label,()=>{if(valid())fn()})
   function start(next,at,progress,keep=true){
     if(keep)undo.set(next,{draft,index,t})
     play(next.rows.map(r=>r.step),next.task.lang,at,true,next,progress,sound)
     return ask()
   }
   function revert(){
     const old=undo.get(draft)
     if(!old)return say('没有上一版可恢复。')
     if(old.draft.mode!=='model')sessions.delete(old.draft)
     start(old.draft,old.index,old.t,false)
     say('已恢复上一版与暂停位置。')
   }
   function source(){
     const {lang,seconds,topic}=draft.task
     if(lang!=='en'&&topic!=='frame'&&seconds>30){
       action('改成英文，压缩到30秒',()=>submitTurn('改成英文，压缩到30秒'))
     }
     action('分享',()=>submitTurn('分享'))
     action('继续',back)
     const row=draft.rows[index]
     const cueEv=activeCueEvidence(row,t)
     const c=cueSource(draft,index,t)
     const evData=formatCueEvidence(c,row,lang,cueEv)
     renderTurnEvidence(evBox,evData)
     const primary=evData.items.find(it=>it.kind==='primary'&&it.quote)
     if(!c&&!primary){
       say('当前为编者图示，没有直接引文。'+(row.proof.find(p=>p.type==='现代解剖'||p.type==='模型参照')?.label||''))
       return
     }
     const quoteText=c?.quote||primary.quote
     const refText=c?.ref||primary.ref||primary.edition||''
     const linkHref=safeUrl(c?.url||primary?.url)
     say('「'+quoteText+'」 '+refText+' · 整理稿待核。图示为编者参照。')
     if(linkHref){
       const a=add(reply,'a',' 核对原文 ↗')
       a.href=linkHref;a.target='_blank';a.rel='noreferrer'
     }
   }
   async function ready(check){
     const until=performance.now()+5000
     while(check()&&performance.now()<until){
       await new Promise(requestAnimationFrame)
       if(scene().captureReady())return
     }
     if(check())throw Error('未确认画面就绪，请等待模型加载。')
   }
   async function handle(){
     if(intent.op==='confirm_edit'){
       renderConfirmEdit(reply,intent,{
         actionsHost:choices,
         onConfirm:prompt=>{if(valid()&&prompt)submitTurn(prompt)},
         onKeep:back
       })
       reply.scrollTop=0
       return
     }
     if(intent.issue)return say(intent.issue)
     if(intent.op==='source')return source()
     if(intent.op==='undo')return revert()
     if(intent.op==='share')return review(draft)
     if(intent.op==='edit'){
       if(draft.mode==='received'){
         say('当前为收到的只读共享导览，暂不支持原地改稿。请回到“制作导览”新建任务或调整后重新分享。')
         action('保留原稿',back)
         return
       }
       if(draft.task.topic==='frame'&&!draft.task.hash){
         say('当前画面导览缺少原始场景定格，无法原地改写。请重新打开“制作导览”选择场景。')
         action('保留原稿',back)
         return
       }
       say('正在核对新稿…')
       let tail=null,tailError=null
       if(index&&!intent.whole){
         try{tail=await reviseGuide(draft,intent,index)}catch(e){tail=null;tailError=e}
       }
       const whole=await reviseGuide(draft,intent)
       if(!valid()||signal?.aborted||player.tour!==draft)return
       const tailInfo=tailError?describeTailError(tailError):null
       reply.replaceChildren()
       const previewBox=add(reply,'div','')
       previewBox.id='turnEditPreview'
       const addScope=(label,text)=>{
         const r=add(previewBox,'div','')
         r.className='editScopeRow'
         const l=add(r,'span',label)
         l.className='editScopeLabel'
         r.append(document.createTextNode(' '+text))
       }
       addScope('原稿',draft.task.lang+' · '+draft.rows.length+' 镜 · '+draft.task.seconds+' 秒')
       addScope('整课',whole.task.lang+' · '+whole.rows.length+' 镜 · '+whole.task.seconds+' 秒')
       if(tail)addScope('余段',tail.task.lang+' · '+tail.rows.length+' 镜 · '+tail.task.seconds+' 秒')
       if(tailInfo){
         const errEl=add(previewBox,'p','余段暂不可用：'+tailInfo.reason+'（'+tailInfo.hint+'）')
         errEl.className='editScopeError'
         errEl.dataset.tailErrorCode=tailInfo.code
       }
       add(previewBox,'small','原稿已保留；确认前不会调用外部模型。')
       reply.scrollTop=0
       let editCtrl=null,applying=false
       const apply=async preview=>{
         if(applying||!valid()||player.tour!==draft)return
         applying=true
         editCtrl?.abort()
         const ctrl=editCtrl=activeEditCtrl=new AbortController()
         const onSignalAbort=()=>ctrl.abort()
         signal?.addEventListener('abort',onSignalAbort,{once:true})
         choices.replaceChildren()
         say(session?'正在用 '+session.provider+' 重排镜头…':'正在应用新方案…')
         action('取消改稿',()=>{
           ctrl.abort()
           applying=false
           say('已取消改稿，已保留原稿。')
           back()
         })
         try{
           const next=await confirmRevision(preview,session?.decide,ctrl.signal,session?.decide)
           if(!valid()||ctrl.signal.aborted||player.tour!==draft)return
           if(next.mode==='model')sessions.set(next,session)
           record(next,'revise_plan',next.task.lang+' · '+next.task.seconds+'s')
           start(next,0,0)
           const origin=next.mode==='model'?session.provider+' 编排'+(next.script?'与组稿':' · 讲稿已回退'):session?'已改用本机规则':'本机规则'
           say('已更新 · '+origin+' · '+next.rows.length+' 镜 · '+next.task.seconds+' 秒')
           const line=add(reply,'div',next.rows[0].cues[0][1])
           line.lang=next.task.lang
         }catch(e){
           if(valid()&&!ctrl.signal.aborted&&player.tour===draft)say('已保留原稿。'+e.message)
         }finally{
           applying=false
           signal?.removeEventListener('abort',onSignalAbort)
           if(activeEditCtrl===ctrl)activeEditCtrl=null
         }
       }
       const suffix=session?' · '+session.provider:''
       if(tail)action('从本镜起 · '+tail.task.seconds+' 秒'+suffix,()=>apply(tail))
       action('整课 · '+whole.task.seconds+' 秒'+suffix,()=>apply(whole))
       if(tailInfo?.options?.length){
         for(const opt of tailInfo.options){
           const resolved=resolveTailOption(opt,intent)
           if(!resolved)continue
           if(resolved.kind==='revise_from'){
             action(opt.label,async()=>{
               if(applying||!valid()||signal?.aborted||player.tour!==draft)return
               say('正在按新起点核对余段…')
               try{
                 const nextPreview=await reviseGuide(draft,resolved.edit,resolved.from)
                 if(!valid()||signal?.aborted||player.tour!==draft)return
                 reply.replaceChildren()
                 const box=add(reply,'div','')
                 box.id='turnEditPreview'
                 const row=(label,text)=>{
                   const r=add(box,'div','')
                   r.className='editScopeRow'
                   const l=add(r,'span',label)
                   l.className='editScopeLabel'
                   r.append(document.createTextNode(' '+text))
                 }
                 row('原稿',draft.task.lang+' · '+draft.rows.length+' 镜 · '+draft.task.seconds+' 秒')
                 row('新起点','第 '+(resolved.from+1)+' 镜起 · '+nextPreview.task.lang+' · '+nextPreview.rows.length+' 镜 · '+nextPreview.task.seconds+' 秒')
                 add(box,'small','原稿已保留；确认前不会调用外部模型。')
                 choices.replaceChildren()
                 reply.scrollTop=0
                 action('确认应用 · '+nextPreview.task.seconds+' 秒'+suffix,()=>apply(nextPreview))
                 action('整课 · '+whole.task.seconds+' 秒'+suffix,()=>apply(whole))
                 action('保留原稿',back)
               }catch(e){
                 if(!valid()||signal?.aborted||player.tour!==draft)return
                 const nextErr=describeTailError(e)
                 say('该起点仍不可用：'+nextErr.reason+'（'+nextErr.hint+'）')
                 choices.replaceChildren()
                 action('整课 · '+whole.task.seconds+' 秒'+suffix,()=>apply(whole))
                 action('保留原稿',back)
               }
             })
           }else{
             action(opt.label,()=>submitTurn(resolved.prompt))
           }
         }
       }
       action('保留原稿',back)
       return
     }
     if(draft.task.topic!=='wrist')return say('当前不在腕后导览中，请选择腕后主题。')
     if(intent.op==='focus'){
       say('已暂停，正在聚焦手腕…')
       const orientation=draft.task.wristView
       scene().wrist()
       if(orientation)scene().portrait(orientation)
       await ready(valid)
       if(!valid())return
       const {eye,target}=scene().view()
       const dx=eye[0]-target[0],dz=eye[2]-target[2]
       if(orientation==='rear'&&dz>=0||orientation==='front'&&dz<=0||
          orientation==='side'&&Math.abs(dx)<Math.abs(dz))throw Error('手腕观察方向未能还原')
       $('plus').click()
       const label='临时查看手腕'+({rear:' · 背面',front:' · 正面',side:' · 侧面'}[orientation]||'')
       record(draft,'control_3d',label+' · 缩放 '+scene().view().zoom.toFixed(2))
       say(label+' · 继续时回到原镜。')
       const flip=draft.task.side==='R'?'换到左手，从背面看':'换到右手，从背面看'
       action(flip,()=>submitTurn(flip))
       action('这段话出自哪里？',()=>submitTurn('这段话出自哪里？'))
       action('继续',back)
       return
     }
     if(intent.op==='side'){
       const next=await reviseGuide(draft,intent)
       if(!valid())return
       if(session)sessions.set(next,session)
       const at=next.rows.findIndex(r=>r.key.slice(0,-2)===draft.rows[index].key.slice(0,-2))
       if(at<0)throw Error('当前镜头没有对应侧别。')
       const unchanged=start(next,at,t)
       const active=()=>unchanged()&&player.tour===next&&player.paused&&!$('turnPanel').hidden&&player.snapshot().index===at
       say('正在核对侧别和机位…')
       if(intent.view)scene().portrait(intent.view)
       try{
         await ready(active)
         if(!active())return
         const {eye,target}=scene().view()
         const dx=eye[0]-target[0],dz=eye[2]-target[2]
         if(side()!==intent.side||intent.view==='rear'&&dz>=0||intent.view==='front'&&dz<=0||
            intent.view==='side'&&Math.abs(dx)<Math.abs(dz))throw Error('机位不符')
         const message=(intent.side==='L'?'左手':'右手')+({rear:' · 背面',front:' · 正面',side:' · 侧面'}[intent.view]||'')
         record(next,'control_3d',message)
         say(message+'。侧别已写入新稿，机位只用于本次查看。可输入“撤销”。')
       }catch{
         if(active()){start(draft,index,t,false);say('未能确认新机位，已恢复原稿。')}
       }
     }
   }
   handle().catch(e=>{if(valid())say(e.message)})
   return true
 }
 function review(draft,trial){
   pendingTask=draft.task
   out.replaceChildren()
   input.value=''
   mode.replaceChildren()
   const isReceiver=draft.mode==='received'
   const uiLang=isReceiver?normLang(draft.task.lang):normLang(activeLanguage())
   const c=guideCopy(uiLang)
   if(isReceiver){
     modal.dataset.reading='true'
     applyModalChrome(uiLang,true)
   }
   add(out,'p',(trial?c.tourComplete:c.paused)+' · '+(c.languages[draft.task.lang]||draft.task.lang)+' · '+c.planned(draft.task.seconds))
   if(trial){
     const timingEl=add(out,'small',formatTimingSummary(trial,uiLang))
     timingEl.id='guideTiming'
     timingEl.dataset.audioStatus=trial.audioStatus||(trial.soundRequested?'requested':'captions_only')
     const save=add(out,'button',c.saveTrial,()=>{
       const data={mode:draft.mode,lang:draft.task.lang,topic:draft.task.topic,budget:draft.task.seconds,
         ...trial,shots:draft.rows.map(r=>({key:r.key,seconds:r.seconds,source:r.citation})),
         tools:draft.trace.map(({tool,state,ms})=>({tool,state,ms}))}
       downloadText('guanluo-guide-trial.json',JSON.stringify(data,null,2))
     })
     save.dataset.guideSaveTrial=''
     save.title=c.saveTrialTitle
   }
   const log=add(out,'details','')
   log.dataset.guideTrace=isReceiver?'received':'creator'
   add(log,'summary',(isReceiver?c.receiveLog:c.makerLog)+' · '+c.steps(draft.trace.length))
   if(isReceiver){
     add(log,'p',c.localVerified(draft.trace.length)+' · '+c.authorLogExcluded)
   }else{
     for(const event of draft.trace){
       const {kind,badge}=classifyTraceEvent(event)
       const row=add(log,'details','')
       row.dataset.traceKind=kind
       const sum=add(row,'summary','')
       const chip=add(sum,'span',badge)
       chip.className='traceBadge'
       chip.dataset.traceKind=kind
       sum.append(document.createTextNode(' '+(toolNames[event.tool]||event.tool)+' · '+event.ms+' ms'))
       add(row,'p',event.tool+' · '+event.detail)
     }
   }
   present(draft,{received:isReceiver,skipSummary:true})
   modal.showModal()
   const box=trial&&$('guideQuiz')||$('guideExport')
   box.open=true
   box.scrollIntoView({block:'start'})
 }
 function receiveLink(){
   if(!location.hash.startsWith('#guide/'))return
   if(!modal.hasAttribute('data-reading')&&document.querySelector('dialog[open]'))return
   if(!modal.open)open()
   modal.dataset.reading='true'
   input.value=''
   receive(location.hash)
   modal.scrollTop=0
   closeBtn.focus({preventScroll:true})
 }
 window.addEventListener('hashchange',receiveLink)
 if(document.readyState==='complete')queueMicrotask(receiveLink)
 else window.addEventListener('load',receiveLink,{once:true})
 return {complete:review,interrupt,request(q){if(!guideRequest(q))return false;open(q);return true}}
}
