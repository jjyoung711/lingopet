# LingoPet English — daily "Today's Reading" news

Every morning one new short news reading is added for each of the 10 categories of the app's English
**Today's Reading** (10 articles a day). The app loads `en/news.json` straight from this GitHub repo
(`raw.githubusercontent.com/jjyoung711/lingopet/main/en/news.json`), so a push to `main` is enough —
**do not put `[deploy]` in the commit message** (Netlify deploys cost credits; the app does not need one for news).

## What to write

* **Day** = the previous calendar day in America/New_York (the run happens in the morning).
* **One article per category, all 10 every day**:
  `entertainment`, `nature`, `culture`, `science`, `sports`, `economy`, `society`, `health`, `politics`, `odd`
  (`odd` = quirky / unusual / feel-good world news).
* Pick the **top world story of that day for each category** from major outlets (Reuters, AP, BBC, CNN,
  The New York Times, The Guardian, NPR, Al Jazeera, NHK World, The Korea Herald, Yonhap, …). Prefer stories
  reported by more than one outlet. If a category had no notable story that day, use the biggest story of the
  day before, and keep its real date.
* **Summarize in your own words. Never copy a sentence** or a distinctive phrase from a source (names, titles and
  numbers are fine). No direct quotations.
* **Length: 5–6 sentences** per article.
* **Level: TOEFL iBT Reading.** Clear academic English (B2–C1 vocabulary such as *significant, decline,
  approximately, regulation, contribute*), but **keep each sentence short: about 12–24 words, at most one
  subordinate clause**. Explain background a TOEFL reader would need in one short clause.
* **Title**: your own words, at most 8 words, Title Case.
* Facts must match the sources (dates, numbers, places, who did what). If sources disagree, leave the detail out.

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
      "gloss": { "word": ["", "noun", "easy English meaning", "An easy example.", "", "한국어 뜻"] }
    }
  ]
}
```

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
2. Write `news/days/DAY.json` with all 10 articles (`gloss` may start empty).
3. `python3 news/make_en.py --missing DAY` → prints, per category, the words that still need entries. Fill them into
   each article's `gloss` (with Korean meanings). Repeat until it prints `{}`.
4. `python3 news/make_en.py` → must end with `en/news.json: … day(s), … articles`. It keeps the last 30 days.
5. Commit **only** `news/days/DAY.json` and `en/news.json`, message `news: DAY` (no `[deploy]`), and push to `main`.
   Touch no other file.
