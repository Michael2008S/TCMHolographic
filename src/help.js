import {starterMarkup} from './contributionTasks.js'
import {review} from './reviewPanel.js'
import {publicProgress,progressMarkup} from './reviewProgress.js'
import {activeLanguage} from './studyLanguages.js'
import {downloadText} from './storySheet.js'
import {zaNotice} from './zaParts.js'
import {themes} from './themes.js'
const start=themes.find(t=>t.id==='lung-two-fingers')
export const destinations=[
 ['collection','分镜专题','逐镜查出处'],
 ['classic','古籍对读','原文与图解'],
 ['lab','病机沙盘','同案改条件'],
 ['clock','十二时辰','时辰与节律'],
 ['terms','二十四节气','看节气与人体'],
 ['seasons','四季','三站看一季'],
 ['life','人生阶段','一生中的变化'],
 ['land','内经图','听二十景'],
 ['inside','人体内部','气道与主动脉'],
 ['illustrate','阴阳气血五行','看传统意象'],
 ['trail','探索地图','回到上次画面']
]
const topics=destinations.map(([key,label,action])=>
 `<button data-guide="${key}"><strong>${label}</strong><small>${action}　↗</small></button>`).join('')

const intro=start?`<section class="quickWalk">
 <small>初次体验　/　${start.seconds} 秒</small>
 <h3>一条肺经，为何画到两指？</h3>
 <p>看到手臂时点「插问」，试试“这里为什么分开”和“叠加手骨”。点「继续」回到刚才的位置，或点「保存」留到下次。</p>
 <button id="tryGuide">▶　试一遍</button><small>无需模型或麦克风</small>
</section>`:''

const content=`<section id="manual">
 ${intro}
 <h3>选一个主题</h3>
 <div class="guideTopics">${topics}</div>
 <h3>使用与设置</h3>
 <details id="reviewProgress" hidden><summary></summary><div></div><button type="button" id="progressFile"></button></details>
 <details id="practicePacks" hidden><summary></summary><div></div><button type="button" id="practicePreview"></button></details>
 <details id="guideFlash"><summary>提问会联网吗？</summary>
   <p id="guideChatState" class="chatMode" role="status"></p>
   <p id="guideChatInfo"></p>
   <p>联网编排分镜、云端导读和测试连接各自需要操作，独立于共享对话开关。可在设置里管理本机密钥。开启表示允许使用，不代表网络连通。</p>
 </details>
 <details><summary>画面、图层与节律</summary>
   <p>点顶部「水墨」（手机上是「墨」）切换东方水墨与全息模式。切换会保留镜头和图层，只在本机记住画面偏好。水墨会改变颜色和边缘的画法，判断图层请看名称。再次点按即可还原。</p>
   <p>在首页左上角单独开关呼吸或心跳，点「暂停」同时停下。开启系统的减少动态效果后，部分动画需自行播放。节律和光点速度均为示意。</p>
   <p>点「图层」调整透视、选择经络或传统意象。在「全部专题 → 人体解剖」选中结构，可用「结构拆解」查看已分组的部件。内部漫游按模型截面绘制，仅供观察示意。</p>
 </details>
 <details><summary>用文字操控三维演示</summary>
   <p>在图谱问答输入“肺经经过哪里”或“先看肺部，再看剖面，最后沿肺经漫游”。点「播放三维演示」后可逐步观看，点「听讲解」开启朗读。如果无法确定“这里”的位置，请先点选图中标记。</p>
   <p>插问时可以放大或转动模型。回到演示前，勾选「继续时保留叠加」即可保留新加的结构。收起插问后仍可调整进度。</p>
   <p>离线可用文字、预设讲解和图谱。已配置的本机服务还可选择模型导读或编排。联网编排与导读单独确认。问答是否使用 Flash 请看输入框旁的状态提示。请勿输入病情或个人信息。</p>
 </details>
 <details id="dataGuide"><summary>换设备、备份与清理</summary>
   <p>浏览器、站点、端口和安装方式不同，保存的数据通常相互独立。换设备前按类别导出，确认新设备上的记录可打开，再清理旧设备。备份文件是明文，请妥善保管。</p>
   <h4>收藏与学习</h4>
   <p>本机备份包含问题和关系路径、兴趣、位置、足迹、地图进度、学习与测验记录、教学偏好。含足迹的备份导入后会暂停自动记录。“清空收藏”保留足迹和学习记录，分别到探索地图和学习中心的教学偏好清理。</p>
   <div class="links"><button data-manage="library">管理收藏与备份</button></div>
   <h4>观察与身体年轮</h4>
   <p>七天打卡、关注和年轮档案单独备份，默认不含自述备注。仅本次的记录不导出。导入会覆盖三类本机数据，缺少备注的文件也会移除旧备注。清空观察数据同时清除本页临时记录。</p>
   <div class="links"><button data-manage="observations">观察数据与隐私</button></div>
   <h4>扩展、对话与配置</h4>
   <p>扩展包请逐包导出，上一版单独保存。对话、密钥、自动记录授权、录音和复核笔记均不随上述两种备份迁移。清除上下文不删除密钥。关闭 Flash 和删除本机配置是独立操作。</p>
   <div class="links"><button data-manage="packs">管理扩展包</button><button data-manage="settings" hidden>DeepSeek 设置</button></div>
   <p>删除本机记录不会删除下载的文件。清理站点数据可能同时删除本机档案和离线缓存。</p>
 </details>
 <details><summary>保存和接着看</summary>
   <p>点画面上的书签或「保存」，到「我的收藏」选择位置。恢复时画面先暂停，麦克风保持关闭。自动记录默认关闭，开启后可在「探索地图」查看或清空足迹。</p>
   <p>换设备前请先查看上方「换设备、备份与清理」，核对两种备份及扩展包的导出范围。</p>
 </details>
   <details><summary>十二经脉与人体解剖</summary><p>从「十二经总览」选择路线，按交接提示进入下一经。十二经加任督两脉共 362 个穴名，按教学顺序切换，跨支线时光点短暂隐去，暗线表示遮挡部分。人体解剖支持单独查看与多选叠加。经脉和解剖结构分别建模，课程跳转不代表两者等同。</p></details>
   <details><summary>语音问答与自动讲课</summary><p>点「AI 教师」，选择专题后开始讲课。点进度条可跳节。Mac 本机教师可选「开启实时对话」，停顿时自动发送，回答时也可插问。开启「答完续讲」后会倒计时回到课堂，可点提示取消，也可点「打断」继续提问。按 Esc 停止对话，离开页面会关闭麦克风。点麦克风先听写，核对后再发送，也可输入“继续讲课”“下一节”“重讲本节”“结束讲课”。插问后点继续，从当前句重听。朗读回答需手动开启，讲课可勾选仅字幕。</p></details>
   <details><summary>测验与学习中心</summary><p>选「随堂测验」，点选或说“选二”“下一题”“复习错题”。可查看依据、回听小节或说“继续讲课”。在「学习中心」查看进度、指定学习方向或调整打断灵敏度、等待时长。问“我学到哪了”可听个人学习建议。学习记录保存在当前浏览器，点「清空」只结束当前课堂并清空对话。重置学习记录请进入教学偏好。</p></details>
   <details><summary>方剂配伍与症状推演</summary><p>在配伍图点药名或选择分组，点另一方查看同名与独有药材。推演时点左右两列切换资料，按四步对照线索和解释。可从三维演示返回原图。仅供对读，无诊断、选药或加减功能。</p></details>
   <details><summary>方药归经与 AI 教师</summary><p>从方药归经选择药材后，点经名可暂停轮播。亮度和时序只用于标记，不能推断药物分布。点击问答框上方的 AI 教师打开课堂。启动教师服务后由本机 Qwen3 在资料范围内生成讲解。单文件只显示图谱原文整理。对话只在当前页面保留。</p></details>
   <details><summary>病机推演与知识图谱</summary><p>推演中可选择步骤、常态对照、拖动进度或暂停。图谱按箭头展示资料原意，点击节点继续浏览，点依据查看原始出处。可问“失眠和太溪的关系”。路径只展示已有联系，不用于判断病情或选择方药。勾选本机语义匹配后，系统也可用口语查找部分图谱节点。</p></details>
   <details><summary>体表循行</summary><p>点击金色穴点或右侧穴名，查看次序和侧别。按“聚焦”拉近，按“复核笔记”记录标注问题。左右以人体自身为准。</p><p>麦克风仅在点击后启动。Mac 教师版优先用本机听写，音频只交给本机服务，最长 20 秒。停顿或再点麦克风结束。其他模式尝试浏览器本机听写。请核对文字后发送。</p><p>拖动旋转，滚轮或双指缩放，右键或双指拖动平移。按空格播放或暂停，点击时间轴逐段查看。选中画布后可用方向键操作，按 0 复位。</p></details>
   <details><summary>图层与证据</summary><p>总览中的颜色用来区分经脉，全息模式下金色是肺经体表路线，胸腔结构是解剖参照。气机箭头代表中医理论，速度和光效均为示意。图谱查表用本机目录。开启 Flash 后，查表结果可能随后续提问发送。可在“查阅出处”查看来源。</p></details>
 <article><h3>素材与使用边界</h3><p>${zaNotice}</p><p>人体改编自 MakeHuman hm08（CC0），经络和标记沿用观络教学模型。体表点位、整理的知识和跨模型配准未经专业审核，不能用于诊疗、进针或给药。</p><p>BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International. 使用 PART-OF 和 IS-A 4.0 网格，肺轮廓为估算示意。原网格，按教学需要选择、配准、量化并合并。<br><a href="https://dbarchive.biosciencedbc.jp/en/bodyparts3d/download.html" target="_blank" rel="noreferrer">原始数据</a>　<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noreferrer">CC BY 4.0</a></p><p>渲染使用 Three.js · MIT</p></article>
</section>`

export function openGuide({chat,dialog,version,play,visit,observation,packs}){
 dialog('使用观络',version+content)
 const panel=document.getElementById('manual')
 const section=panel.querySelector('#reviewProgress')
 if(review){
   const stamp=key=>document.querySelector('meta[name="guanluo-'+key+'"]').content
   const data=publicProgress(review,stamp('version'),stamp('build'))
   const language=activeLanguage(),en=language==='en',tw=language==='zh-Hant'
   section.hidden=false
   section.querySelector('summary').textContent=en?'Review progress for this build':tw?'本版複核進度':'本版复核进度'
   section.querySelector('div').innerHTML=progressMarkup(data,language)
   const download=section.querySelector('#progressFile')
   download.textContent=en?'Save counts · JSON':tw?'儲存統計 · JSON':'保存统计 · JSON'
   const practice=panel.querySelector('#practicePacks')
   practice.hidden=false
   practice.querySelector('summary').textContent=en?'First contribution':tw?'第一次參與貢獻':'第一次参与贡献'
   practice.querySelector('div').innerHTML=starterMarkup(language)
   practice.querySelector('button').textContent=en?'Preview a local pack':tw?'在擴充管理中預覽':'在扩展管理中预览'
   download.onclick=()=>downloadText('guanluo-'+data.version+'-'+data.build+'-progress.json',JSON.stringify(data,null,2)+'\n')
 }
 const update=()=>{
   const info=chat.status(),state=panel.querySelector('#guideChatState')
   state.dataset.mode=info.mode
   state.textContent=info.label
   panel.querySelector('#guideChatInfo').textContent=info.disclosure
   panel.querySelector('[data-manage=settings]').hidden=info.mode==='static'
 }
 update()
 panel.closest('dialog').addEventListener('close',chat.subscribe(update),{once:true})
 panel.onclick=event=>{
   const b=event.target.closest('button')
   if(!b)return
   event.stopPropagation()
   const action=b.id==='practicePreview'?'packs':b.dataset.manage
   if(action){
     const open={observations:observation,packs,library:()=>document.getElementById('saved').click(),
       settings:()=>document.getElementById('models').click()}[action]
     if(!open)return
     const modal=panel.closest('dialog')
     modal.addEventListener('close',open,{once:true})
     modal.close()
   }else if(b.id==='tryGuide'){
     document.getElementById('dialog').close()
     play(start.steps)
   }else if(b.dataset.guide)visit(b.dataset.guide)
 }
}
