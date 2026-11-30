# English games hub · Phase 7

This release changes `/en/games` from baseline `04a401a`. The introduction explains free, same-room browser play on one shared phone, optional alcohol and passing. A compact selector links to Truth or Dare, King’s Cup, Never Have I Ever and Most Likely To before the existing illustrated catalog. The selector uses the published route registry and `EnglishLink`. Its stylesheet is local to the hub.

## Rendered metadata

| Field | Before | After |
|---|---|---|
| Title | Online Drinking Games — The Games Hub &#124; BeberGames | Online Drinking Games — Play Free on One Phone &#124; BeberGames |
| Description | Check the English game selection at BeberGames and plan a relaxed game night with friends. Alcohol is optional, and everyone can play at their own pace. | Play Truth or Dare, King's Cup, Never Have I Ever or Most Likely To free in your browser. Pick a game, share one phone and skip any prompt. |

Open Graph and Twitter inherit the hub title and description. The H1 is “Online drinking games”. The hub is self-canonical and paired with `/juegos` in the existing `es` and `en-US` alternates.

## Mobile and desktop QA

The values are link top coordinates in CSS pixels at the initial scroll position on the production-style exports. Truth or Dare is the first quick choice in Phase 7.

| Viewport | First game before → after | Truth or Dare before → after | Fully visible quick choices |
|---|---:|---:|---:|
| 320 × 740 | 995.44 → 584.03 | 1905.00 → 584.03 | 2 |
| 390 × 844 | 969.84 → 584.03 | 1879.41 → 584.03 | 4 |
| 768 × 1024 | 715.52 → 454.67 | 1346.72 → 454.67 | 4 |
| 1440 × 900 | 722.08 → 474.03 | 1366.08 → 474.03 | 4 |

Playwright MCP verified a minimum quick-link height of 64 px, logical Tab order, visible focus, and the four game setup destinations. The illustrated catalog retains its artwork, descriptions, setup facts and original links. Local screenshots are saved as `build/phase7-before-{320,390,768,1440}.png` and `build/phase7-after-{320,390,768,1440}.png`. The release record uses `build/phase7-production-*.png` for the live checks.

The export comparison covers all 87 public documents, comprising 71 ES and 16 EN routes, and checks seven reciprocal language pairs. The historical hub projection validates the exact selector markup and metadata before restoring the earlier intro and fields. Next.js regenerated script chunks, manifest names and the English CSS module namespace. The compiled shared English stylesheet matches the baseline after the namespace rename. The additional selector stylesheet is specific to the hub. The sitemap retains the same 87 entries and editorial dates. Build-generated timestamps advance normally.

The static export suite passed all 100 tests, including both historical export comparisons. The unit suite reproduced the same 18 assertion failures as `04a401a` and passed the other 295 tests. TypeScript, the production build, the export audit and the Git whitespace check passed. ESLint reported zero errors and two existing unused-import warnings in `tests/en-blog.test.mjs`.

## Measurement after deployment

This is a combined hub SEO and mobile usability release. Record the UTC completion time from the Cloudflare Pages production check for the released commit. Use the calendar date in `America/Los_Angeles` for Search Console. The measurement windows are the last 28 complete days ending before deployment day and the first 28 complete days beginning after deployment day. Exclude deployment day from both windows. Wait for the seven-day maturity lag and respect any earlier incomplete-data cutoff published by Search Console. Use Web Search with `dataState: final`.

Filter to `https://bebergames.com/en/games` and freeze these exact queries:

- `drinking games online`
- `online drinking games`
- `drinking game online`

Record clicks, impressions, CTR and average position for the hub and the fixed cohort, with the US, UK and Canada breakdowns where the exact URL has observed data. Record total EN clicks and exact Truth or Dare clicks as secondary evidence. Preserve unavailable observations as unavailable. Contextualize CTR with rank and query mix. Game starts are outside the current instrumentation, and any search-performance change requires actual post-release observations.
