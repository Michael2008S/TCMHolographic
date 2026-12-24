// Frozen text and translations. Assign new IDs to editorial revisions.
const readings={
 "zh-CN": {
  "t1h0": {
   "id": "t1h0",
   "quote": "故能形與神俱",
   "plain": "读“俱”，看“形”和哪个字并列。这里把形与神放在一起读。",
   "url": "https://zh.wikisource.org/zh/黃帝內經/素問第一卷#上古天真論篇第一",
   "ref": "《素问》 · 上古天真论篇第一",
   "revision": "4.31 / 1"
  },
  "t1h1": {
   "id": "t1h1",
   "quote": "被髮緩形",
   "plain": "转到春段，读“缓”怎样修饰“形”。两处同字的语境不同，图中没有对应的定位点。",
   "url": "https://zh.wikisource.org/zh/黃帝內經/素問第一卷#四氣調神大論篇第二",
   "ref": "《素问》 · 四气调神大论篇第二 · 春段",
   "revision": "4.31 / 1"
  },
  "t1d0": {
   "id": "t1d0",
   "quote": "起於大指之端",
   "plain": "先在段名找“足”，再看句尾的“大指”。这里读作足的大趾。",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E8%84%BE%E8%B6%B3%E5%A4%AA%E9%99%B0%E4%B9%8B%E8%84%88,%E8%B5%B7%E6%96%BC%E5%A4%A7%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 脾足太陰之脈 · 8",
   "revision": "4.31 / 1"
  },
  "t1d1": {
   "id": "t1d1",
   "quote": "起於小指之端",
   "plain": "这段的段名写“手”，小指指手的小指。两句开头相同，所说的部位不同。",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E5%B0%8F%E8%85%B8%E6%89%8B%E5%A4%AA%E9%99%BD%E4%B9%8B%E8%84%88,%E8%B5%B7%E6%96%BC%E5%B0%8F%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 小腸手太陽之脈 · 9",
   "revision": "4.31 / 1"
  },
  "t1d2": {
   "id": "t1d2",
   "quote": "循魚際，出大指之端",
   "plain": "段名是“肺手太陰”，还有“魚際”作提示。这里读作拇指。把三句并列是编者的选择。",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E8%82%BA%E6%89%8B%E5%A4%AA%E9%99%B0%E4%B9%8B%E8%84%88,%E5%BE%AA%E9%AD%9A%E9%9A%9B%EF%BC%8C%E5%87%BA%E5%A4%A7%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 肺手太陰之脈 · 70",
   "revision": "4.31 / 1"
  }
 },
 "zh-Hant": {
  "t1h0": {
   "id": "t1h0",
   "quote": "故能形與神俱",
   "plain": "讀“俱”，看“形”和哪個字並列。這裡把形與神放在一起讀。",
   "url": "https://zh.wikisource.org/zh/黃帝內經/素問第一卷#上古天真論篇第一",
   "ref": "《素问》 · 上古天真論篇第一",
   "revision": "4.31 / 1"
  },
  "t1h1": {
   "id": "t1h1",
   "quote": "被髮緩形",
   "plain": "轉到春段，讀“緩”怎樣修饰“形”。兩處同字的語境不同，圖中沒有對應的定位點。",
   "url": "https://zh.wikisource.org/zh/黃帝內經/素問第一卷#四氣調神大論篇第二",
   "ref": "《素问》 · 四氣調神大論篇第二 · 春段",
   "revision": "4.31 / 1"
  },
  "t1d0": {
   "id": "t1d0",
   "quote": "起於大指之端",
   "plain": "先在段名找“足”，再看句尾的“大指”。這裡讀作足的大趾。",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E8%84%BE%E8%B6%B3%E5%A4%AA%E9%99%B0%E4%B9%8B%E8%84%88,%E8%B5%B7%E6%96%BC%E5%A4%A7%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 脾足太陰之脈 · 8",
   "revision": "4.31 / 1"
  },
  "t1d1": {
   "id": "t1d1",
   "quote": "起於小指之端",
   "plain": "這段的段名寫“手”，小指指手的小指。兩句開頭相同，所說的部位不同。",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E5%B0%8F%E8%85%B8%E6%89%8B%E5%A4%AA%E9%99%BD%E4%B9%8B%E8%84%88,%E8%B5%B7%E6%96%BC%E5%B0%8F%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 小腸手太陽之脈 · 9",
   "revision": "4.31 / 1"
  },
  "t1d2": {
   "id": "t1d2",
   "quote": "循魚際，出大指之端",
   "plain": "段名是“肺手太陰”，還有“魚際”作提示。這裡讀作拇指。把三句並列是編者的選擇。",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E8%82%BA%E6%89%8B%E5%A4%AA%E9%99%B0%E4%B9%8B%E8%84%88,%E5%BE%AA%E9%AD%9A%E9%9A%9B%EF%BC%8C%E5%87%BA%E5%A4%A7%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 肺手太陰之脈 · 70",
   "revision": "4.31 / 1"
  }
 },
 "en": {
  "t1h0": {
   "id": "t1h0",
   "quote": "故能形與神俱",
   "plain": "Look at 俱. Which character stands alongside 形? Read 形 and 神 as a pair.",
   "url": "https://zh.wikisource.org/zh/黃帝內經/素問第一卷#上古天真論篇第一",
   "ref": "《素问》 · Suwen · Chapter 1",
   "revision": "4.31 / 1"
  },
  "t1h1": {
   "id": "t1h1",
   "quote": "被髮緩形",
   "plain": "In the spring passage, see how 緩 modifies 形. The contexts differ. Neither gives a model location.",
   "url": "https://zh.wikisource.org/zh/黃帝內經/素問第一卷#四氣調神大論篇第二",
   "ref": "《素问》 · Suwen · Chapter 2 · Spring",
   "revision": "4.31 / 1"
  },
  "t1d0": {
   "id": "t1d0",
   "quote": "起於大指之端",
   "plain": "Find 足 (foot) in the heading. Here 大指 refers to the big toe.",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E8%84%BE%E8%B6%B3%E5%A4%AA%E9%99%B0%E4%B9%8B%E8%84%88,%E8%B5%B7%E6%96%BC%E5%A4%A7%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 脾足太陰之脈 · 8",
   "revision": "4.31 / 1"
  },
  "t1d1": {
   "id": "t1d1",
   "quote": "起於小指之端",
   "plain": "手 (hand) in this heading places 小指 at the little finger. The shared verb does not put them in the same place.",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E5%B0%8F%E8%85%B8%E6%89%8B%E5%A4%AA%E9%99%BD%E4%B9%8B%E8%84%88,%E8%B5%B7%E6%96%BC%E5%B0%8F%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 小腸手太陽之脈 · 9",
   "revision": "4.31 / 1"
  },
  "t1d2": {
   "id": "t1d2",
   "quote": "循魚際，出大指之端",
   "plain": "Here 手 and 魚際 give context. Read 大指 as the thumb. Comparing these three excerpts is an editorial choice.",
   "url": "https://www.zhongyidianji.com/books/huang-di-nei-jing/jing-mai/#:~:text=%E8%82%BA%E6%89%8B%E5%A4%AA%E9%99%B0%E4%B9%8B%E8%84%88,%E5%BE%AA%E9%AD%9A%E9%9A%9B%EF%BC%8C%E5%87%BA%E5%A4%A7%E6%8C%87%E4%B9%8B%E7%AB%AF",
   "ref": "《灵枢·经脉》 · 肺手太陰之脈 · 70",
   "revision": "4.31 / 1"
  }
 }
}
export const textEdition=(lang="zh-CN")=>readings[lang]??readings["zh-CN"]
