# LingoPet English — daily "Today's Reading" news

Every morning one new short news reading is added for each of the 10 categories of the app's English
**Today's Reading** (10 stories a day). Each story is written at **three levels**:
Level 3 = TOEFL (the article itself, also used for **By Genre**), Level 2 = 수능 (Korean CSAT), Level 1 = Korean middle school.
**By Level** shows 10 stories a day at each level. The app loads `en/news.json` straight from this GitHub repo
(`raw.githubusercontent.com/jjyoung711/lingopet/main/en/news.json`), so a push to `main` is enough —
**do not put `[deploy]` in the commit message** (Netlify deploys cost credits; the app does not need one for news).

## What to write

* **Day** = the previous calendar day in Korea time (Asia/Seoul; the run happens at about 7:15 AM Korea time).
* **One article per category, all 10 every day**:
  `entertainment`, `nature`, `culture`, `science`, `sports`, `economy`, `society`, `health`, `politics`, `odd`
  (`odd` = quirky / unusual / feel-good world news).
* Pick the **top world story of that day for each category** from major outlets (Reuters, AP, BBC, CNN,
  The New York Times, The Guardian, NPR, Al Jazeera, NHK World, The Korea Herald, Yonhap, …). Prefer stories
  reported by more than one outlet. If a category had no notable story that day, use the biggest story of the
  day before, and keep its real date.
* **Summarize in your own words. Never copy a sentence** or a distinctive phrase from a source (names, titles and
  numbers are fine). No direct quotations.
* **Length: 5–6 sentences** per article (each level).
* **Level 3 (the article itself): TOEFL iBT Reading.** Clear academic English (B2–C1 vocabulary such as *significant, decline,
  approximately, regulation, contribute*), but **keep each sentence short: about 12–24 words, at most one
  subordinate clause**. Explain background a TOEFL reader would need in one short clause.
* **Title**: your own words, at most 8 words, Title Case.
* Facts must match the sources (dates, numbers, places, who did what). If sources disagree, leave the detail out.

## The three levels — write like a teacher with 30 years of experience

The same story, the same facts, three different texts. Each level is a real reading lesson for that learner, not a
shortened copy: a student should be able to read Level 1, then Level 2, then Level 3 of the same story and climb.
Write each level **from the facts**, not by chopping the TOEFL text. Never copy sources at any level.

| | Level 1 · 중학교 | Level 2 · 수능 | Level 3 · TOEFL |
|---|---|---|---|
| Reader | Korean middle-school student (CEFR A2) | Korean high-school senior (CEFR B1–B2) | university applicant (CEFR B2–C1) |
| Sentences | exactly 5 | 5–6 | 5–6 |
| Words per sentence | 6–12 | 12–22 | 12–24 |
| Vocabulary | 중학교 기본 어휘 (about 1,200 most common words: *big, help, people, money, hurt*). No idioms, no phrasal-verb tricks. Hard topic words are replaced or explained with easy words (*asteroid* → *space rock*). | 수능 어휘 (about 3,000–5,000 words: *estimate, decline, species, proposal, consumer, impact*). Common phrasal verbs and collocations (*take advantage of, come into effect*). | Academic words (*significant, approximately, regulation, unprecedented, implement*), precise noun phrases. |
| Grammar | present / past simple, *will*, *can*, *must*; *and, but, so, because, if, when*. No relative clauses, no passive except very common ones (*was born*). | relative clauses (*who, which, that*), passive, to-infinitive of purpose, participle phrases, connectors (*however, as a result, in contrast, according to*). One complex structure per sentence at most. | At most one subordinate clause per sentence, but denser information: cause → effect, comparison, numbers in context. |
| Content | 5 key facts: who, what, where, one number, one human detail. Leave out minor names and numbers. | All main facts + one sentence of background or reason. | All main facts + background + one sentence on significance or what comes next. |
| Title | ≤ 6 easy words | ≤ 8 words | ≤ 8 words |

* Numbers stay correct at every level (round only with *about*). Names: Level 1 may drop hard personal names.
* Each level has its own `ko` (literal Korean, one per sentence) and its own `gloss`.
  A word that the TOEFL article already glosses with the same meaning needs no new entry.
* Glossing (Korean meaning) matters most at Level 1: the Korean meaning must fit this sentence.

```json
"levels": {
  "1": { "title": "…", "sentences": ["…" ×5], "ko": ["…" ×5], "gloss": { … } },
  "2": { "title": "…", "sentences": ["…" ×5–6], "ko": ["…"], "gloss": { … } }
}
```
(put `"levels"` inside each article object; the article's own `sentences` are Level 3.)

## Day file: `news/days/YYYY-MM-DD.json`

```json
{
  "day": "2026-12-01",
  "label": "December 1, 2026",
  "articles": [
    {
      "cat": "science",
      "title": "Short Title in Your Own Words",
      "date": "2026-12-01",
      "dateText": "December 1",
      "place": "City, Country",
      "sources": ["Reuters", "BBC"],
      "url": "https://… (the main source article)",
      "phrases": ["united nations"],
      "sentences": ["…", "…", "…", "…", "…"],
      "ko": ["…", "…", "…", "…", "…"],
      "gloss": { "word": ["", "noun", "easy English meaning", "An easy example.", "", "한국어 뜻"] },
      "warmup": "한국어 한두 문장: 읽기 전에 무슨 이야기인지 감을 잡게 하는 핵심 요지"
    }
  ]
}
```

* `warmup` (**required**): the **Warm-up** shown before reading — **1–2 natural Korean sentences** (about 40–90 characters in all)
  that tell the student what the story is about and why it matters, so they read already warmed up. Write it like a teacher
  handing out a reading sheet: the core gist (who/what + the key point or consequence), **not** a translation of any sentence,
  no new facts beyond the article, no English. One warm-up per story; Level 1 and Level 2 use the same one.
* `phrases`: lowercase multi-word names or expressions that should be tapped as one unit
  (e.g. `"world health organization"`, `"climate change"`). Optional.
* `ko`: one Korean translation per sentence — **literal, following the English sentence closely**, natural Korean.
* `gloss`: every word in the sentences needs a dictionary entry unless `news/dict_base.json` or an earlier day already
  has it. Key = the word **lowercase as it appears** (inflected form, straight apostrophe `'`), or a phrase from `phrases`.
  Value = `[base form ('' if the same), part of speech, meaning in easy English, one easy example sentence,
  text to speak ('' = the word itself; e.g. "W. H. O." or "twenty twenty-six"), Korean meaning for this context]`.
  * Numbers are words too: `"2026": ["", "number", "the year 2026", "It happened in 2026.", "twenty twenty-six", "2026년"]`.
  * Same spelling, different sense in one sentence → key `"word#s2"` (= only in this article's 3rd sentence, 0-based).
  * Proper nouns get part of speech `"proper noun"`.

## Steps

1. Research the 10 stories (WebSearch / WebFetch). Note outlet names and the main URL.
2. Write `news/days/DAY.json` with all 10 articles, each with `levels` 1 and 2 (`gloss` may start empty).
3. `python3 news/make_en.py --missing DAY` → prints, per category (`science`, `science@L1`, `science@L2`, …), the words that
   still need entries. Fill them into that article's (or that level's) `gloss` (with Korean meanings). Repeat until it prints `{}`.
4. `python3 news/make_en.py` → must end with `en/news.json: … day(s), … articles`. It keeps the last 30 days.
5. Commit **only** `news/days/DAY.json` and `en/news.json`, message `news: DAY` (no `[deploy]`), and push to `main`.
   Touch no other file.

## Daily News in Chinese, Japanese and Korean (`news/zh`, `news/ja`, `news/ko`)

Every day the same 10 English stories are rewritten for the Chinese, Japanese and Korean reading apps
("Daily News" under HSK 6 / JLPT N1 / TOPIK 6). Each is a **new text written from the Level 3 English story and its facts** —
not a word-for-word translation — at the top level of that exam:

| lang | kit | level | sentences | translation (`tr`) and dictionary meanings | `warmup` |
|---|---|---|---|---|---|
| `zh` | `hsk` | **HSK 6** (书面语, 新闻 vocabulary: 宣布 / 据…报道 / 引发 / 呼吁 / 措施 …) | 5–6, about 20–45 characters each | Korean | Korean, 1–2 sentences |
| `ja` | `jlpt` | **JLPT N1** (newspaper style, だ・である体, kanji words such as 発表 / 懸念 / 措置 …) | 5–6, about 30–70 characters each | Korean | Korean, 1–2 sentences |
| `ko` | `topik` | **TOPIK 6** (신문 문체 -다, 한자어 such as 발표하다 / 우려 / 조치 …) | 5–6, about 30–70 characters each | English | **English**, 1–2 sentences |

Write like a 30-year teacher of that language making a reading sheet for advanced learners: natural, accurate, the key facts and
numbers of the English story (keep numbers correct), one sentence of background or significance. Titles in the target language
(≤ 20 characters zh/ja, ≤ 25 characters ko). The warm-up gives the gist so the student reads already warmed up (not a translation of a sentence).

File `news/<lang>/DAY.json` (same DAY as `news/days/DAY.json`, layout indent 1, UTF-8 not ASCII-escaped):
```json
{"day": "2026-12-01", "articles": [
 {"cat": "science", "title": "…", "warmup": "…",
  "s": ["…", "…", "…", "…", "…"], "tr": ["…", "…", "…", "…", "…"],
  "gloss": {"token": ["reading", "meaning"]}}
]}
```
* One article per category (all 10, same `cat` values as the English day). Date, place, sources and link come from the English file.
* **Tokens — exactly like the app's level readings** (look at `hsk/6.json`, `jlpt/n1.json`, `topik/6.json` `list[].s` for examples):
  * `zh`: every word separated by one space, punctuation its own token: `"科学家 宣布 ， 这 两 只 狼 于 周二 出生 。"`. Names stay one token
    (`迈克尔·凯恩`), book titles in `《 》` as separate tokens. Numbers as tokens (`93`, `1933年`, `13%`). Different sense of the same
    characters (already in the dictionary): `还#2` huán 돌려주다, `了#2` liǎo, `着#2` zháo, `得#2` děi ~해야 한다, `得#3` dé 얻다,
    `只#2` zhī (measure word for animals; plain `只` = zhǐ only), `重#2` chóng 다시, `种#2` zhòng 심다, `好#2`, `把#2`, `张#2` (surname),
    `比#2` (score 3比2). For any other second reading make a new key (`长#2` zhǎng, `行#2` háng, `为#2` wèi …) with its own gloss entry.
  * `ja`: words separated by spaces; particles and auxiliaries are their own tokens (`は が を に で と も の`, `ます まし た て ない
    です でし だ れる られ`), verb stems as written (`発表 し た`), counters with their number (`一つ`, `3人`, `2027年`).
    Kanji tokens need a hiragana reading in the gloss.
  * `ko`: the sentence written normally with spaces; inside an eojeol split tappable pieces with `·`: noun + particle
    (`정부·는`, `회담·을`), noun + 이다 (`과제·이다`); verb/adjective endings stay attached (`발표했다`, `밝혔다`). Plurals stay
    together (`관계자들·은`). No quotation marks.
* `gloss`: every token the build reports as missing — `[reading, meaning]`.
  * `zh`: `["pīnyīn with tone marks", "한국어 뜻"]` (reading always required).
  * `ja`: `["ひらがな", "한국어 뜻"]` (reading required when the token has kanji, '' otherwise).
  * `ko`: `["base form ('' if same)", "English meaning in this sentence"]`.
* Steps for one language (run from the repo root):
  1. Read `news/days/DAY.json` (the 10 Level 3 stories). Write `news/<lang>/DAY.json`.
  2. `python3 news/make_kits.py --missing <lang> DAY` → fill every listed token into that article's `gloss`. Repeat until it prints `{}`.
  3. `python3 news/make_kits.py --only <lang>` → must print `news/kits/<kit>.json: … day(s), … articles …`.
  4. Commit **only** `news/<lang>/DAY.json` and `news/kits/<kit>.json`, message `news <lang>: DAY` (no `[deploy]`), push to `main`
     (if rejected: `git pull --no-rebase origin main`, rebuild with step 3 if `news/kits/<kit>.json` conflicted, push again; never force-push).
