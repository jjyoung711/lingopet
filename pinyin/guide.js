'use strict';
window.makePinyinGuide = function({Shell, Sound, Pet, WordArt, ART, h, mark, speakIcon, stop, play, grade, toLibrary, toHub}) {
  const chapters = [
  "Tone and vowels",
  "First consonants",
  "Vowel endings",
  "Similar consonants",
  "Glides with i",
  "Glides with u and ü",
  "Words in connected speech"
];
  const lexicon = {
  "左": {
    "p": "zuǒ",
    "en": "left",
    "ko": "왼쪽",
    "clip": "zuo3"
  },
  "茶": {
    "p": "chá",
    "en": "tea",
    "ko": "차",
    "clip": "cha2"
  },
  "猫": {
    "p": "māo",
    "en": "cat",
    "ko": ""
  },
  "帽子": {
    "p": "màozi",
    "en": "hat",
    "ko": "모자"
  },
  "苹果": {
    "p": "píngguǒ",
    "en": "apple",
    "ko": "사과"
  },
  "爸爸": {
    "p": "bàba",
    "en": "dad",
    "ko": "아빠"
  },
  "鼻子": {
    "p": "bízi",
    "en": "nose",
    "ko": "코"
  },
  "雨伞": {
    "p": "yǔsǎn",
    "en": "umbrella",
    "ko": "우산"
  },
  "铅笔": {
    "p": "qiānbǐ",
    "en": "pencil",
    "ko": "연필"
  },
  "面包": {
    "p": "miànbāo",
    "en": "bread",
    "ko": "빵"
  },
  "兔子": {
    "p": "tùzi",
    "en": "rabbit",
    "ko": "토끼"
  },
  "牛奶": {
    "p": "niúnǎi",
    "en": "milk",
    "ko": "우유"
  },
  "咖啡": {
    "p": "kāfēi",
    "en": "coffee",
    "ko": "커피"
  },
  "火车": {
    "p": "huǒchē",
    "en": "train",
    "ko": "기차"
  },
  "老师": {
    "p": "lǎoshī",
    "en": "teacher",
    "ko": "선생님"
  },
  "香蕉": {
    "p": "xiāngjiāo",
    "en": "banana",
    "ko": "바나나"
  },
  "人": {
    "p": "rén",
    "en": "person",
    "ko": "사람",
    "clip": "ren2"
  },
  "椅子": {
    "p": "yǐzi",
    "en": "chair",
    "ko": "의자"
  },
  "水": {
    "p": "shuǐ",
    "en": "water",
    "ko": "물",
    "clip": "shui3"
  },
  "西瓜": {
    "p": "xīguā",
    "en": "watermelon",
    "ko": "수박"
  },
  "家": {
    "p": "jiā",
    "en": "home",
    "ko": "집",
    "clip": "jia1"
  },
  "球": {
    "p": "qiú",
    "en": "ball",
    "ko": "공",
    "clip": "qiu2"
  },
  "熊": {
    "p": "xióng",
    "en": "bear",
    "ko": "곰",
    "clip": "xiong2"
  },
  "窗户": {
    "p": "chuānghu",
    "en": "window",
    "ko": "창문"
  },
  "问": {
    "p": "wèn",
    "en": "to ask",
    "ko": "",
    "clip": "wen4"
  },
  "月": {
    "p": "yuè",
    "en": "moon",
    "ko": "달",
    "clip": "yue4"
  },
  "裙子": {
    "p": "qúnzi",
    "en": "skirt",
    "ko": ""
  },
  "耳朵": {
    "p": "ěrduo",
    "en": "ear",
    "ko": "귀"
  },
  "水果": {
    "p": "shuǐguǒ",
    "en": "fruit",
    "ko": "과일"
  },
  "不是": {
    "p": "bú shì",
    "en": "is not",
    "ko": ""
  },
  "不安": {
    "p": "bù'ān",
    "en": "uneasy",
    "ko": ""
  },
  "不用": {
    "p": "bú yòng",
    "en": "no need",
    "ko": ""
  },
  "不行": {
    "p": "bù xíng",
    "en": "won't do",
    "ko": ""
  },
  "一定": {
    "p": "yídìng",
    "en": "certainly",
    "ko": ""
  },
  "一般": {
    "p": "yìbān",
    "en": "usual",
    "ko": ""
  },
  "一半": {
    "p": "yíbàn",
    "en": "half",
    "ko": ""
  },
  "一起": {
    "p": "yìqǐ",
    "en": "together",
    "ko": ""
  }
};
  const lessons = [
  {
    "ch": 0,
    "id": "level-falling",
    "title": "High or falling?",
    "labels": [
      "1 · high",
      "4 · falling"
    ],
    "model": [
      "ma1",
      "ma4"
    ],
    "transfer": [
      "猫",
      "mao4"
    ],
    "word": "帽子",
    "cue": "Hold your voice high for mā. Start high and drop for mà.",
    "wordCue": "Listen to the drop on mào.",
    "game": "tones"
  },
  {
    "ch": 0,
    "id": "rising-low",
    "title": "Rising or low?",
    "labels": [
      "2 · rising",
      "3 · low"
    ],
    "model": [
      "ma2",
      "ma3"
    ],
    "transfer": [
      "yu2",
      "yu3"
    ],
    "word": "苹果",
    "cue": "Lift your voice for má. For mǎ, let it go low; the end can rise when you say it alone.",
    "wordCue": "Píng rises and guǒ goes low.",
    "game": "tones"
  },
  {
    "ch": 0,
    "id": "a-o",
    "title": "Open or round?",
    "labels": [
      "a",
      "o"
    ],
    "model": [
      "ba1",
      "bo1"
    ],
    "transfer": [
      "pa1",
      "po1"
    ],
    "word": "爸爸",
    "cue": "Open your mouth for a. Round your lips for o.",
    "wordCue": "Listen to the open a in bà.",
    "game": "vowels"
  },
  {
    "ch": 0,
    "id": "e-i",
    "title": "Hear e and i",
    "labels": [
      "e",
      "i"
    ],
    "model": [
      "e1",
      "yi1"
    ],
    "transfer": [
      "le4",
      "li4"
    ],
    "word": "鼻子",
    "cue": "For e, keep your tongue farther back. For i, lift it toward the front.",
    "wordCue": "The vowel in bí is i.",
    "game": "vowels"
  },
  {
    "ch": 0,
    "id": "u-umlaut",
    "title": "Two rounded vowels",
    "labels": [
      "u",
      "ü"
    ],
    "model": [
      "lu4",
      "lü4"
    ],
    "transfer": [
      "nu3",
      "nü3"
    ],
    "word": "雨伞",
    "cue": "Keep your lips rounded. Move your tongue forward from u to ü.",
    "wordCue": "Yǔ begins with the ü sound; after y the dots disappear.",
    "game": "vowels"
  },
  {
    "ch": 1,
    "id": "b-p",
    "title": "Feel the puff",
    "labels": [
      "b",
      "p"
    ],
    "model": [
      "ba1",
      "pa1"
    ],
    "transfer": [
      "bao1",
      "pao1"
    ],
    "word": "铅笔",
    "cue": "Hold your hand near your lips. P has a stronger puff of air.",
    "wordCue": "Listen for b at the beginning of bǐ.",
    "game": "initials"
  },
  {
    "ch": 1,
    "id": "m-f",
    "title": "Lips or teeth?",
    "labels": [
      "m",
      "f"
    ],
    "model": [
      "ma1",
      "fa1"
    ],
    "transfer": [
      "mei2",
      "fei2"
    ],
    "word": "面包",
    "cue": "Close both lips for m. For f, touch your lower lip to your upper teeth.",
    "wordCue": "Miàn starts with both lips together.",
    "game": "initials"
  },
  {
    "ch": 1,
    "id": "d-t",
    "title": "A puff at the teeth",
    "labels": [
      "d",
      "t"
    ],
    "model": [
      "da1",
      "ta1"
    ],
    "transfer": [
      "dao4",
      "tao4"
    ],
    "word": "兔子",
    "cue": "Rest the tongue tip behind the upper teeth. T releases more air than d.",
    "wordCue": "Tù begins with that puff.",
    "game": "initials"
  },
  {
    "ch": 1,
    "id": "n-l",
    "title": "Nose or sides?",
    "labels": [
      "n",
      "l"
    ],
    "model": [
      "ni2",
      "li2"
    ],
    "transfer": [
      "nan2",
      "lan2"
    ],
    "word": "牛奶",
    "cue": "For n, air passes through the nose. For l, it moves around the tongue.",
    "wordCue": "Both syllables of niúnǎi begin with n.",
    "game": "initials"
  },
  {
    "ch": 1,
    "id": "g-k",
    "title": "A puff farther back",
    "labels": [
      "g",
      "k"
    ],
    "model": [
      "ge1",
      "ke1"
    ],
    "transfer": [
      "gai1",
      "kai1"
    ],
    "word": "咖啡",
    "cue": "Raise the back of your tongue. Feel the stronger puff in k.",
    "wordCue": "Listen for the puff in kā.",
    "game": "initials"
  },
  {
    "ch": 1,
    "id": "k-h",
    "title": "Release or friction?",
    "labels": [
      "k",
      "h"
    ],
    "model": [
      "ke1",
      "he1"
    ],
    "transfer": [
      "kai1",
      "hai1"
    ],
    "word": "火车",
    "cue": "Release k in one burst. Let the air continue for h.",
    "wordCue": "Huǒ starts with h.",
    "game": "initials"
  },
  {
    "ch": 2,
    "id": "ai-ei",
    "title": "Two ways to glide",
    "labels": [
      "ai",
      "ei"
    ],
    "model": [
      "ai1",
      "ei1"
    ],
    "transfer": [
      "mai3",
      "mei3"
    ],
    "word": "咖啡",
    "cue": "Listen to the starting vowel. Both endings move toward i.",
    "wordCue": "The second syllable fēi ends in ei.",
    "game": "syllables"
  },
  {
    "ch": 2,
    "id": "ao-ou",
    "title": "Hear ao and ou",
    "labels": [
      "ao",
      "ou"
    ],
    "model": [
      "gao1",
      "gou1"
    ],
    "transfer": [
      "kao3",
      "kou3"
    ],
    "word": "老师",
    "cue": "Ao starts with a more open mouth than ou.",
    "wordCue": "Hear ao in lǎo.",
    "game": "syllables"
  },
  {
    "ch": 2,
    "id": "an-ang",
    "title": "Where does it end?",
    "labels": [
      "an",
      "ang"
    ],
    "model": [
      "an1",
      "ang1"
    ],
    "transfer": [
      "san1",
      "sang1"
    ],
    "word": "香蕉",
    "cue": "End -n with the tongue tip at the teeth. For -ng, lift the back of the tongue.",
    "wordCue": "Xiāng ends in -ng.",
    "game": "finals"
  },
  {
    "ch": 2,
    "id": "en-eng",
    "title": "A different nasal ending",
    "labels": [
      "en",
      "eng"
    ],
    "model": [
      "en1",
      "eng1"
    ],
    "transfer": [
      "fen1",
      "feng1"
    ],
    "word": "人",
    "cue": "Listen all the way to the end. The back of the tongue closes -ng.",
    "wordCue": "Rén ends in -n.",
    "game": "finals"
  },
  {
    "ch": 2,
    "id": "in-ing",
    "title": "Hear the last sound",
    "labels": [
      "in",
      "ing"
    ],
    "model": [
      "yin1",
      "ying1"
    ],
    "transfer": [
      "jin1",
      "jing1"
    ],
    "word": "苹果",
    "cue": "Keep the starting vowel close and listen for -n or -ng.",
    "wordCue": "Píng ends in -ng.",
    "game": "finals"
  },
  {
    "ch": 3,
    "id": "z-c",
    "title": "Hear z and c",
    "labels": [
      "z",
      "c"
    ],
    "model": [
      "zi1",
      "ci1"
    ],
    "transfer": [
      "zai4",
      "cai4"
    ],
    "word": "椅子",
    "cue": "Keep your tongue near your upper teeth. C has a stronger puff than z.",
    "wordCue": "The short last syllable zi starts with z.",
    "game": "initials"
  },
  {
    "ch": 3,
    "id": "zh-ch",
    "title": "Hear zh and ch",
    "labels": [
      "zh",
      "ch"
    ],
    "model": [
      "zhi4",
      "chi4"
    ],
    "transfer": [
      "zhu1",
      "chu1"
    ],
    "word": "火车",
    "cue": "Move your tongue tip farther back. Ch has a stronger puff than zh.",
    "wordCue": "Listen to ch at the beginning of chē.",
    "game": "initials"
  },
  {
    "ch": 3,
    "id": "z-zh",
    "title": "Compare z and zh",
    "labels": [
      "z",
      "zh"
    ],
    "model": [
      "zao3",
      "zhao3"
    ],
    "transfer": [
      "zai4",
      "zhai4"
    ],
    "word": "左",
    "cue": "For z keep the tongue tip close to the teeth; for zh draw it back.",
    "wordCue": "Zuǒ begins at the front.",
    "game": "initials"
  },
  {
    "ch": 3,
    "id": "c-ch",
    "title": "Compare c and ch",
    "labels": [
      "c",
      "ch"
    ],
    "model": [
      "cai2",
      "chai2"
    ],
    "transfer": [
      "cao3",
      "chao3"
    ],
    "word": "茶",
    "cue": "Both sounds release air. The tongue tip is farther back for ch.",
    "wordCue": "Chá begins with ch.",
    "game": "initials"
  },
  {
    "ch": 3,
    "id": "s-sh",
    "title": "Front or farther back?",
    "labels": [
      "s",
      "sh"
    ],
    "model": [
      "si4",
      "shi4"
    ],
    "transfer": [
      "san1",
      "shan1"
    ],
    "word": "水",
    "cue": "For s, keep the tongue tip near the teeth. Draw it a little back for sh.",
    "wordCue": "Shuǐ begins with sh.",
    "game": "initials"
  },
  {
    "ch": 3,
    "id": "j-q",
    "title": "Hear j and q",
    "labels": [
      "j",
      "q"
    ],
    "model": [
      "ji1",
      "qi1"
    ],
    "transfer": [
      "jian1",
      "qian1"
    ],
    "word": "铅笔",
    "cue": "Keep the tongue tip down behind the lower teeth. Q releases more air than j.",
    "wordCue": "Qiān begins with q.",
    "game": "initials"
  },
  {
    "ch": 3,
    "id": "x-sh",
    "title": "Hear x and sh",
    "labels": [
      "x",
      "sh"
    ],
    "model": [
      "xi1",
      "shi1"
    ],
    "transfer": [
      "xia1",
      "sha1"
    ],
    "word": "西瓜",
    "cue": "Keep the tip down for x; draw it back and up for sh. The i in shī sounds different from the i in xī.",
    "wordCue": "Xī begins with x.",
    "game": "initials"
  },
  {
    "ch": 3,
    "id": "r-l",
    "title": "Hear r and l",
    "labels": [
      "r",
      "l"
    ],
    "model": [
      "re4",
      "le4"
    ],
    "transfer": [
      "rou2",
      "lou2"
    ],
    "word": "人",
    "cue": "For r, draw the tongue back. For l, touch the tip near the upper teeth.",
    "wordCue": "Rén begins with r.",
    "game": "initials"
  },
  {
    "ch": 4,
    "id": "ia-ie",
    "title": "From i to a or e",
    "labels": [
      "ia",
      "ie"
    ],
    "model": [
      "jia1",
      "jie1"
    ],
    "transfer": [
      "xia1",
      "xie1"
    ],
    "word": "家",
    "cue": "Start with a quick i. Listen to the vowel it leads into.",
    "wordCue": "In jiā the glide leads into a.",
    "game": "finals"
  },
  {
    "ch": 4,
    "id": "iao-iu",
    "title": "Hear iao and iu",
    "labels": [
      "iao",
      "iu"
    ],
    "model": [
      "jiao3",
      "jiu3"
    ],
    "transfer": [
      "qiao2",
      "qiu2"
    ],
    "word": "球",
    "cue": "Iu is the short spelling of iou after an initial. Hear how the glide ends.",
    "wordCue": "Qiú is written with iu.",
    "game": "finals"
  },
  {
    "ch": 4,
    "id": "ian-iang",
    "title": "Hear ian and iang",
    "labels": [
      "ian",
      "iang"
    ],
    "model": [
      "yan2",
      "yang2"
    ],
    "transfer": [
      "qian2",
      "qiang2"
    ],
    "word": "香蕉",
    "cue": "With no initial, these are written yan and yang. Listen to -n and -ng.",
    "wordCue": "Xiāng ends in iang.",
    "game": "finals"
  },
  {
    "ch": 4,
    "id": "ong-iong",
    "title": "Hear ong and iong",
    "labels": [
      "ong",
      "iong"
    ],
    "model": [
      "hong2",
      "xiong2"
    ],
    "transfer": [
      "dong1",
      "yong1"
    ],
    "word": "熊",
    "cue": "Listen for the short front glide in iong. At the start of a syllable, iong is written yong.",
    "wordCue": "Xióng ends in iong.",
    "game": "finals"
  },
  {
    "ch": 5,
    "id": "ua-uo",
    "title": "From u to a or o",
    "labels": [
      "ua",
      "uo"
    ],
    "model": [
      "gua1",
      "guo1"
    ],
    "transfer": [
      "hua4",
      "huo4"
    ],
    "word": "西瓜",
    "cue": "Start with a brief rounded glide. Listen to the vowel after it.",
    "wordCue": "Guā glides into a.",
    "game": "finals"
  },
  {
    "ch": 5,
    "id": "uai-ui",
    "title": "Hear uai and ui",
    "labels": [
      "uai",
      "ui"
    ],
    "model": [
      "huai4",
      "hui4"
    ],
    "transfer": [
      "kuai4",
      "kui4"
    ],
    "word": "水",
    "cue": "Ui is the short spelling of uei after an initial; the full opening spelling is wei.",
    "wordCue": "Shuǐ is written with ui.",
    "game": "finals"
  },
  {
    "ch": 5,
    "id": "uan-uang",
    "title": "Hear uan and uang",
    "labels": [
      "uan",
      "uang"
    ],
    "model": [
      "wan1",
      "wang1"
    ],
    "transfer": [
      "guan1",
      "guang1"
    ],
    "word": "窗户",
    "cue": "Listen to the ending after the rounded glide. Without an initial these start with w.",
    "wordCue": "Chuāng ends in uang.",
    "game": "finals"
  },
  {
    "ch": 5,
    "id": "wen-weng",
    "title": "Hear wen and weng",
    "labels": [
      "wen",
      "weng"
    ],
    "model": [
      "wen1",
      "weng1"
    ],
    "transfer": [
      "wen2",
      "weng4"
    ],
    "word": "问",
    "cue": "Listen to -n and -ng. Wen represents uen; after a consonant uen is written un, as in chūn. Weng represents ueng.",
    "wordCue": "Wèn ends with the tongue tip near the teeth.",
    "game": "finals"
  },
  {
    "ch": 5,
    "id": "ue-uan",
    "title": "Hear üe and üan",
    "labels": [
      "üe",
      "üan"
    ],
    "model": [
      "yue4",
      "yuan4"
    ],
    "transfer": [
      "xue2",
      "xuan2"
    ],
    "word": "月",
    "cue": "After y, j, q and x the two dots disappear. Feel the rounded opening of yuè and yuàn.",
    "wordCue": "Yuè has the üe sound.",
    "game": "finals"
  },
  {
    "ch": 5,
    "id": "un-yun",
    "title": "Which u is it?",
    "labels": [
      "ün",
      "un (uen)"
    ],
    "model": [
      "yun1",
      "wen1"
    ],
    "transfer": [
      "qun2",
      "lun2"
    ],
    "word": "裙子",
    "cue": "The u in qún stands for ü. The u in lún starts the uen ending.",
    "wordCue": "Qún sounds like ün after q.",
    "game": "finals"
  },
  {
    "ch": 5,
    "id": "er-e",
    "title": "Hear er and e",
    "labels": [
      "er",
      "e"
    ],
    "model": [
      "er2",
      "e2"
    ],
    "transfer": [
      "er4",
      "e4"
    ],
    "word": "耳朵",
    "cue": "Listen for the r sound in er. Compare it with a plain e.",
    "wordCue": "Listen to the first syllable ěr.",
    "game": "finals"
  },
  {
    "ch": 6,
    "id": "neutral",
    "title": "A light second syllable",
    "labels": [
      "light ending",
      "full tone"
    ],
    "model": [
      "兔子",
      "火车"
    ],
    "transfer": [
      "帽子",
      "西瓜"
    ],
    "word": "椅子",
    "cue": "A neutral syllable is short and unstressed. Its pitch depends on what comes before it.",
    "wordCue": "Zi is short and light in yǐzi.",
    "game": "words"
  },
  {
    "ch": 6,
    "id": "third-pair",
    "title": "When two low tones meet",
    "labels": [
      "first rises",
      "first stays low"
    ],
    "model": [
      "雨伞",
      "老师"
    ],
    "transfer": [
      "水果",
      "火车"
    ],
    "word": "雨伞",
    "cue": "Before another third tone, the first one rises. Before a first tone it usually stays low.",
    "wordCue": "Written yǔsǎn. In speech, the first syllable rises, like yúsǎn.",
    "game": "words"
  },
  {
    "ch": 6,
    "id": "bu",
    "title": "Listen to 不",
    "labels": [
      "bú · rising",
      "bù · falling"
    ],
    "model": [
      "不是",
      "不安"
    ],
    "transfer": [
      "不用",
      "不行"
    ],
    "word": "不是",
    "cue": "Before a fourth tone, 不 rises. Listen to the first syllable of each word.",
    "wordCue": "Bú shì starts with a rise before fourth-tone shì.",
    "game": "words"
  },
  {
    "ch": 6,
    "id": "yi",
    "title": "Listen to 一",
    "labels": [
      "yí · rising",
      "yì · falling"
    ],
    "model": [
      "一定",
      "一般"
    ],
    "transfer": [
      "一半",
      "一起"
    ],
    "word": "一起",
    "cue": "In these words, 一 rises before a fourth tone and falls before tones 1, 2 or 3. Count or say 一 on its own as yī.",
    "wordCue": "Yìqǐ starts with a fall before third-tone qǐ.",
    "game": "words"
  }
];
  const byId = new Map(lessons.map(lesson => [lesson.id, lesson]));
  const prefix = 'zh:pinyin:guided:v1:';
  const dates = [1, 3, 7];
  const escape = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  function read(key) {
    try { return JSON.parse(Pet.kv.get(prefix + key) || 'null'); } catch (_) { return null; }
  }
  function save(key, value) { Pet.kv.set(prefix + key, JSON.stringify(value)); }
  function today() {
    const d = new Date(typeof Pet.now === 'function' ? Pet.now() : Date.now());
    return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
  }
  function due() {
    const now = today();
    return lessons.filter(l => { const p = read('done:' + l.id); return p && p.due <= now; })
      .sort((a,b) => { const x=read('done:'+a.id), y=read('done:'+b.id); return x.due-y.due || Number(y.missed)-Number(x.missed); });
  }
  function clip(key) { return lexicon[key]?.clip || key; }
  function label(key) { return lexicon[key]?.p || mark(key); }
  function sample(key) {
    const w = lexicon[key];
    return w ? '<span lang="zh-Hans">'+key+'</span> · <span lang="zh-Latn">'+escape(w.p)+'</span> · '+escape(w.en) : '<span lang="zh-Latn">'+escape(mark(key))+'</span>';
  }
  for (const word of Object.values(lexicon)) {
    if (word.ko) WordArt.apply([[word]], ART, 'il');
  }
  const menus = {
    id:'zh-pinyin', mount(view) {
      Shell.title('Pinyin'); Shell.back(toHub); Sound.song('calm'); view.classList.add('scroll');
      const history=read('last'), active=byId.get(history), resume=active && read('draft:'+active.id);
      const next=resume ? active : lessons.find(l=>!read('done:'+l.id));
      const waiting=due(), queue=read('review'), reviewLength=queue?.ids?.length || Math.min(3,waiting.length);
      const page=h('section','pyg-menu',`<h2 class="h-title">Pinyin</h2>${next ? `<div class="pyg-today"><p>${escape(chapters[next.ch])}</p><h3>${escape(next.title)}</h3><button class="cta" type="button" data-act="start">${resume ? 'Continue lesson' : 'Start lesson'}</button></div>` : '<p>All sound lessons complete.</p>'}
      ${reviewLength ? `<button class="ghost pyg-wide" type="button" data-act="review">${queue ? 'Continue review' : 'Review'} · ${reviewLength} ${reviewLength===1?'sound':'sounds'}</button>` : ''}
      <details class="pyg-browse"><summary>All lessons</summary>${chapters.map((c,i)=>`<details><summary>${escape(c)}</summary>${lessons.filter(l=>l.ch===i).map(l=>`<button type="button" class="pyg-link" data-lesson="${l.id}">${escape(l.title)}${read('done:'+l.id)?'<span aria-label="Completed">✓</span>':''}</button>`).join('')}</details>`).join('')}</details>
      <button class="pyg-link pyg-manual" type="button" data-act="library">Sound charts &amp; word practice <span aria-hidden="true">›</span></button>`);
      page.addEventListener('click',e=>{
        const b=e.target.closest('button'); if(!b) return;
        Sound.tap();
        if (b.dataset.lesson) launch(byId.get(b.dataset.lesson));
        else if (b.dataset.act==='start') launch(next);
        else if (b.dataset.act==='review') startReview();
        else if (b.dataset.act==='library') toLibrary();
      });
      view.appendChild(page);
    }
  };
  function seedRun(l, review) {
    const previous=read('done:'+l.id);
    const target=(Math.random()*2)|0, transfer=previous && (previous.lastTransfer===0 || previous.lastTransfer===1) ? 1-previous.lastTransfer : (Math.random()*2)|0;
    return {unit:l.id, token:Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8), step:review?3:0,
      source:target, transfer:l.id==='level-falling' && !review && !read('done:'+l.id) ? 0 : transfer,
      order:[Math.random()<.5?0:1, Math.random()<.5?0:1], listened:[], wordHeard:false, correct:false,
      missed:false, localMiss:false, review:!!review, readTest:!!review && (read('done:'+l.id)?.level || 0)%2===0};
  }
  function launch(l) {
    if (!l) return;
    let run=read('draft:'+l.id);
    if (!run || run.unit!==l.id) run=seedRun(l,false);
    save('last',l.id); save('draft:'+l.id,run); Shell.go(activity,run);
  }
  function startReview() {
    let queue=read('review');
    if (!queue?.ids?.length) { queue={ids:due().slice(0,3).map(l=>l.id),run:null}; save('review',queue); }
    if (!queue.ids.length) return Shell.go(menus);
    const l=byId.get(queue.ids[0]); if (!l) { save('review',null); return Shell.go(menus); }
    queue.run=queue.run || seedRun(l,true); save('review',queue); Shell.go(activity,queue.run);
  }
  function storeRun(run) {
    if (!run.review) { save('draft:'+run.unit,run); return; }
    const q=read('review');
    if(q?.ids?.[0]===run.unit) { q.run=run; save('review',q); }
  }
  function complete(l,run) {
    const key='done:'+l.id, last=read(key), now=today();
    if (!last || last.token!==run.token) {
      // Free replay on the same day cannot push a scheduled review further away.
      const level=run.missed ? 0 : !last ? 0 : last.due<=now ? Math.min(dates.length-1,last.level+1) : last.level;
      const when=!run.missed && last && last.due>now ? last.due : now+dates[level];
      save(key,{due:when,level,missed:run.missed,lastTransfer:run.transfer,token:run.token});
      Pet.gameDone('zh:guided:finish:'+run.token, 'zh-'+l.game);
    }
    if (!run.review) {save('draft:'+l.id,null); if(read('last')===l.id) save('last',null);}
    else { const q=read('review'); if(q?.ids?.[0]===l.id) {q.ids.shift(); q.run=null; save('review',q.ids.length?q:null);} }
    Shell.go(finished, {word:l.word, review:run.review, unit:l.id, readKey:l.transfer[1-run.transfer]});
  }
  let finishLife=()=>{};
  const finished={id:'zh-pinyin-guided-done',mount(view,info){
    Shell.title('Pinyin'); Shell.back(()=>Shell.go(menus)); view.classList.add('scroll');
    const more=info.review && read('review')?.ids?.length, word=lexicon[info.word], key=info.readKey;
    const page=h('section','pyg-session pyg-complete',`<h2 class="h-title">${info.review?'Sound reviewed':'Lesson complete'}</h2><div class="pyg-result-word" lang="zh-Hans">${info.word}</div><p><span lang="zh-Latn">${escape(word.p)}</span> · ${escape(word.en)}</p>
      <details class="pyg-read"><summary>Read one aloud</summary><div class="pyg-read-box"><b lang="zh-Latn">${escape(label(key))}</b><p>Say it, then compare with the recording.</p><button type="button" class="pyg-play" data-model>${speakIcon} Hear the model</button><button type="button" class="ghost" data-record hidden>Record my voice</button><audio controls hidden aria-label="My recording"></audio><span role="status" aria-live="polite"></span></div></details>
      <button type="button" class="cta">${more?'Next review':'Done'}</button>${more?'<button type="button" class="ghost" data-exit>Finish for now</button>':''}`);
    page.querySelector('.cta').onclick=()=>{Sound.tap();if(more)startReview();else Shell.go(menus);};
    const exit=page.querySelector('[data-exit]');if(exit)exit.onclick=()=>Shell.go(menus);
    const recButton=page.querySelector('[data-record]'), player=page.querySelector('audio'), note=page.querySelector('[role=status]');
    const model=page.querySelector('[data-model]'); let live=true, stream=null, recorder=null, blobURL='', timer=0, captureToken=0;
    function endRecording(){if(recorder?.state==='recording'){recButton.disabled=true;recorder.stop();}}
    function release(){clearTimeout(timer);if(stream)stream.getTracks().forEach(t=>t.stop());stream=null;}
    function closeCapture(){captureToken++;endRecording();release();player.pause();stop();}
    model.onclick=async()=>{endRecording();player.pause();note.textContent='';const ok=await play(clip(key));if(live&&ok===false)note.textContent='Audio unavailable. Tap to retry.';};
    player.addEventListener('play',()=>{endRecording();stop();});
    recButton.hidden=!(window.MediaRecorder && navigator.mediaDevices?.getUserMedia);
    recButton.onclick=async()=>{
      if(recorder?.state==='recording'){endRecording();return;}
      stop();player.pause();note.textContent='';recButton.disabled=true;const ticket=++captureToken;
      try{
        const mic=await navigator.mediaDevices.getUserMedia({audio:true});
        if(!live||ticket!==captureToken){mic.getTracks().forEach(t=>t.stop());return;}
        stream=mic;const r=recorder=new MediaRecorder(mic), chunks=[];
        r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data);};
        r.onstop=()=>{
          mic.getTracks().forEach(track=>track.stop());
          if(!live||ticket!==captureToken)return;
          clearTimeout(timer); if(stream===mic)stream=null;
          recButton.textContent='Record again';recButton.disabled=false;
          const blob=new Blob(chunks,{type:r.mimeType});if(!blob.size)return;
          if(blobURL)URL.revokeObjectURL(blobURL);blobURL=URL.createObjectURL(blob);player.src=blobURL;player.hidden=false;
        };
        r.onerror=()=>{mic.getTracks().forEach(track=>track.stop());if(live&&ticket===captureToken){clearTimeout(timer); if(stream===mic)stream=null;recButton.textContent='Record my voice';recButton.disabled=false;note.textContent='Recording unavailable. You can still hear the model.';}};
        r.start();recButton.textContent='Stop recording';recButton.disabled=false;timer=setTimeout(endRecording,5000);
      }catch(_){if(live&&ticket===captureToken){release();note.textContent='Microphone unavailable. You can still hear the model.';recButton.disabled=false;}}
    };
    const panel=page.querySelector('details');panel.ontoggle=()=>{if(!panel.open){closeCapture();recButton.disabled=false;recButton.textContent='Record my voice';}};
    finishLife=()=>{live=false;closeCapture();if(blobURL)URL.revokeObjectURL(blobURL);};view.appendChild(page);
  },unmount(){finishLife();}};
  let cancel=()=>{};
  const activity={id:'zh-pinyin-guided',mount(view,run){
    const l=byId.get(run.unit); if(!l) return Shell.go(menus);
    const game='zh-'+l.game; view.dataset.pinyinGame=game;
    Shell.title(l.title); Shell.back(()=>Shell.go(menus)); Sound.song('calm'); view.classList.add('scroll');
    let live=true, serial=0, heardQuestion=false, lastTouch=null;
    const page=h('section','pyg-session');view.appendChild(page);
    const word=lexicon[l.word]; if(word.art) WordArt.preload([word]);
    function buttonsReady(){return run.step===0 ? run.listened.length===2 : run.step===2 ? run.wordHeard : run.correct;}
    function store(){storeRun(run);}
    function next(){
      if(!buttonsReady()) return;
      if(run.step===3) return complete(l,run);
      run.step++; run.correct=false;run.localMiss=false; store(); draw();
    }
    function draw(){
      serial++; stop();heardQuestion=false; lastTouch=null;
      const step=run.step, quiz=step===1||step===3, slot=step===1?run.source:run.transfer;
      const examples=step===1?l.model:l.transfer, target=examples[slot];
      const cols=run.order[step===1?0:1]===0?[0,1]:[1,0];
      const reading=quiz && run.readTest, listKeys=reading?cols.map(i=>examples[i]):[]; let heardClips=new Set();
      const title=reading?'Read it, then match the sound':['Hear the difference','Which did you hear?','Try it in a word','Listen to a new example'][step];
      const text=step===0?`<p class="pyg-hint">${escape(l.cue)}</p><div class="pyg-pair">${l.model.map((k,i)=>`<button type="button" data-model="${i}" aria-label="Play ${escape(label(k))}">${speakIcon}<b lang="zh-Latn">${escape(label(k))}</b><small>${escape(l.labels[i])}</small></button>`).join('')}</div>` :
        step===2?`<div class="pyg-word">${word.art?ART[word.art]:''}<b lang="zh-Latn">${escape(word.p)}</b><div><span lang="zh-Hans">${l.word}</span> · ${escape(word.en)}</div></div><p class="pyg-hint">${escape(l.wordCue)}</p><button type="button" class="pyg-play" data-play>${speakIcon} Listen &amp; repeat</button>`:
        (reading ? `<div class="pyg-reading" lang="zh-Latn">${escape(label(target))}</div><div class="pyg-pair">${listKeys.map((_,i)=>`<button type="button" data-clip="${i}">${speakIcon} ${i?'B':'A'}</button>`).join('')}</div>` : `<button type="button" class="pyg-play" data-play>${speakIcon} Listen</button>`) + `<div class="pyg-pair">${cols.map((i,j)=>`<button type="button" data-answer="${i}" disabled>${reading?'Choose '+(j?'B':'A'):escape(l.labels[i])}</button>`).join('')}</div>`;
      page.innerHTML=`<div class="pyg-position"><span>${run.review?'Review':escape(chapters[l.ch])}</span>${run.review?'':`<span>${step+1} / 4</span>`}</div><div class="pyg-card"><h2 tabindex="-1">${title}</h2>${text}<p class="pyg-status" role="status" aria-live="polite"></p></div><button type="button" class="cta pyg-next">${step===3?(run.review?'Finish review':'Finish lesson'):'Next'}</button>`;
      const status=page.querySelector('.pyg-status'), forward=page.querySelector('.pyg-next');
      const answers=Array.from(page.querySelectorAll('[data-answer]'));
      const feedback=()=>{status.innerHTML=sample(target);};
      const enabled=()=>{
        forward.disabled=!buttonsReady();
        answers.forEach(b=>{const value=Number(b.dataset.answer);b.disabled=run.correct||!heardQuestion||(run.localMiss&&value!==slot);b.classList.toggle('is-wrong',run.localMiss&&value!==slot);b.classList.toggle('is-right',run.correct&&value===slot);});
        page.querySelectorAll('[data-model]').forEach(b=>b.classList.toggle('heard',run.listened.includes(Number(b.dataset.model))));
      };
      async function listen(k,after){
        const token=++serial;
        status.textContent='';
        let ok=false;try{ok=await play(clip(k));}catch(_){ /* A tap retries the same file. */ }
        if(!live||token!==serial || run.step!==step) return;
        if(ok!==true){if(ok!=='cut')status.textContent='Audio unavailable. Tap to retry.'; return;}
        after(); enabled();
      }
      page.querySelectorAll('[data-model]').forEach(b=>b.onclick=()=>{
        const i=Number(b.dataset.model);listen(l.model[i],()=>{
          if(!run.listened.includes(i)){run.listened.push(i);store();}
        });
      });
      page.querySelectorAll('[data-clip]').forEach(b=>b.onclick=()=>{const j=Number(b.dataset.clip);listen(listKeys[j],()=>{heardClips.add(j);heardQuestion=heardClips.size===2;});});
      const listenButton=page.querySelector('[data-play]');
      if(listenButton) listenButton.onclick=()=>{if(quiz&&run.correct)return;listen(step===2?l.word:target,()=>{
        if(quiz){heardQuestion=true;if(run.localMiss)status.textContent=l.cue;}
        else {run.wordHeard=true;store();}
      });};
      if(quiz){
        if(run.correct) feedback();
        answers.forEach(b=>b.onclick=()=>{
          if(!heardQuestion || run.correct || b.disabled)return;
          serial++; stop();const choice=Number(b.dataset.answer);const key='pinyin-path:'+run.token+':'+step;
          if(choice===slot){
            run.correct=true;store();grade(key,game,l.title,true,run.localMiss);Sound.success(); feedback();
          }else{
            run.missed=true;run.localMiss=true;store();grade(key,game,l.title,false,true);status.textContent=l.cue;heardQuestion=false;
            // Replay the target while the learner can keep reading the articulatory cue.
            const ticket=++serial; play(clip(target)).then(ok=>{
              if(live&&ticket===serial&&run.step===step){heardQuestion=ok===true;if(ok===false)status.textContent='Audio unavailable. Tap to retry.';enabled();}
            }).catch(()=>{if(live&&ticket===serial)status.textContent='Audio unavailable. Tap to retry.';});
          }
          enabled();
        });
      }
      forward.onclick=next;enabled();page.querySelector('h2').focus({preventScroll:true});
    }
    page.addEventListener('touchstart',e=>{
      lastTouch=null;
      if((run.step!==0 && run.step!==2)||!buttonsReady()||e.touches.length!==1||e.target.closest('button'))return;
      lastTouch=[e.touches[0].clientX,e.touches[0].clientY,view.scrollTop];
    },{passive:true});
    page.addEventListener('touchcancel',()=>{lastTouch=null;},{passive:true});
    page.addEventListener('touchend',e=>{
      const t=lastTouch;lastTouch=null;if(!t||e.changedTouches.length!==1)return;
      const pt=e.changedTouches[0];if(t[1]-pt.clientY>65&&Math.abs(pt.clientX-t[0])<38 && Math.abs(view.scrollTop-t[2])<8)next();
    },{passive:true});
    cancel=()=>{live=false;serial++;stop();};draw();
  },unmount(){cancel();}};
  return menus;
};
