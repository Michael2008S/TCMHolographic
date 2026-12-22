// Offline character table for in-app catalogue text. Initial pairs were
// generated with Foundation’s Simplified-Traditional transform. Keep
// contextual terms here and preserve source quotations and user input.
const hans='万与专业东丝丢两个丰临为举么义习书乱于亏云仅从仑仓们价众优会传伤体侧储儿关兴养内写军农冲决况减几凭击刘则刚创删别剂剑办务动势区医华协单占卫却历压厦参双发变叙叠叶号后吗听启响喽嗳围国图圆场坏块声处备复够头夹妇婴学宁宝实审宫对寻导寿将尝层属巩师带帧帮干并广库应开异弃张弥弯弹强归当录征径忆怀态总悬惊惫惯愿户执扩扫扰护报担拟拢择挡损换据摄摆撑敛数斗断无旧时昼显晒晕暂术机杀杂权杆条来极构枢枫标栏树样桡档桥检棱楼横欢残气汇汤沉没泻浅测济浏浓涌涡润渐渗温湿滚滞满灯灵炉点炼烟烦烧牵犊状独狭献环现电画畅疗盖盘眦着码础确离种积称稳窦竖笔筛签简类紧纠红约级纪纲纳纵纹纺线练组细织终绍绎经绑结绕绘给络统继绩绪续维绷综绿缓编缘缝缩网职联肃肠肤肾胀胆胫脉脏脑脚脱脸腭艺节苏范荐荫药获营蓝虑虚蛰衔补装见观规视览觉触计订认讨让训议记讲许论设访证评识诉诊词译试诗诚话询该详语误说请诸读课谁调谈谢谱败账质贴费资赋趋踪躯车转轮软轴轻载较辅辐辑输辞边达迁过运还这进远连迟迹适选递遥邮邻采释针钟钥钩钮钱铁铛铜链销锁锅锐错锚键镜长门闪闭问间闷闾阅阙阳阴阶际陈险随隐难静韧页顶项顺须顾顿预颅颈颌频颗题颜额颧风飞饭饮饱馆馈验骤髋鱼鸣鹊麦黄齐龄龈龙准里余台粘划纤绳乡侠兑劳厉厌哑孙宾扬攒沟泺泽浆渊渎玑窍筑胁荣贞辄颊颔鬓鸠丛冈泪皱睑耻腘茎蜗贵锥锯阔颏颞髌'
const hant='萬與專業東絲丟兩個豐臨為舉麼義習書亂於虧雲僅從侖倉們價眾優會傳傷體側儲兒關興養內寫軍農衝決況減幾憑擊劉則剛創刪別劑劍辦務動勢區醫華協單佔衛卻歷壓廈參雙發變敘疊葉號後嗎聽啟響嘍噯圍國圖圓場壞塊聲處備複夠頭夾婦嬰學寧寶實審宮對尋導壽將嘗層屬鞏師帶幀幫幹並廣庫應開異棄張彌彎彈強歸當錄徵徑憶懷態總懸驚憊慣願戶執擴掃擾護報擔擬攏擇擋損換據攝擺撐斂數鬥斷無舊時晝顯曬暈暫術機殺雜權桿條來極構樞楓標欄樹樣橈檔橋檢稜樓橫歡殘氣匯湯沈沒瀉淺測濟瀏濃湧渦潤漸滲溫濕滾滯滿燈靈爐點煉煙煩燒牽犢狀獨狹獻環現電畫暢療蓋盤眥著碼礎確離種積稱穩竇竪筆篩簽簡類緊糾紅約級紀綱納縱紋紡線練組細織終紹繹經綁結繞繪給絡統繼績緒續維繃綜綠緩編緣縫縮網職聯肅腸膚腎脹膽脛脈臟腦腳脫臉齶藝節蘇範薦蔭藥獲營藍慮虛蟄銜補裝見觀規視覽覺觸計訂認討讓訓議記講許論設訪證評識訴診詞譯試詩誠話詢該詳語誤說請諸讀課誰調談謝譜敗賬質貼費資賦趨蹤軀車轉輪軟軸輕載較輔輻輯輸辭邊達遷過運還這進遠連遲跡適選遞遙郵鄰採釋針鐘鑰鈎鈕錢鐵鐺銅鏈銷鎖鍋銳錯錨鍵鏡長門閃閉問間悶閭閱闕陽陰階際陳險隨隱難靜韌頁頂項順須顧頓預顱頸頜頻顆題顏額顴風飛飯飲飽館饋驗驟髖魚鳴鵲麥黃齊齡齦龍準裡餘臺黏劃纖繩鄉俠兌勞厲厭啞孫賓揚攢溝濼澤漿淵瀆璣竅築脅榮貞輒頰頷鬢鳩叢岡淚皺瞼恥膕莖蝸貴錐鋸闊頦顳髕'
const chars=new Map([...hans].map((c,i)=>[c,hant[i]]))
export function traditionalText(value){
 return Array.from(value,c=>chars.get(c)||c).join('')
   .replaceAll('谷雨','穀雨').replaceAll('表裡','表裏').replaceAll('恢複','恢復').replaceAll('答複','答覆')
   .replaceAll('書簽','書籤').replaceAll('複原','復原').replaceAll('繫統','系統')
   .replaceAll('關系','關係').replaceAll('聯系','聯繫')
   .replaceAll('裡程','里程').replaceAll('合並','合併').replaceAll('並發','併發')
}

// Use this only for matching local commands. Display and storage retain
// the original question. Ambiguous prose and source records are untouched.
const reverse=new Map([...chars].map(([cn,tw])=>[tw,cn]))
export function simplifiedCommand(value){
 return Array.from(value.replaceAll('書籤','书签').replaceAll('穀雨','谷雨').replaceAll('關係','关系').replaceAll('聯繫','联系').replaceAll('恢復','恢复').replaceAll('表裏','表里'),c=>reverse.get(c)||c).join('')
}
