# English Dark Color Pop design system

The English edition uses the approved V6.1 visual direction across discovery, games and reading pages. This file documents the production conventions. Phase 8E release evidence lives in [the final review](../build/phase8-final-review/REVIEW.md).

## Visual tokens

`EnglishDesign.module.css` owns the English visual layer. Keep every rule under its `.root`. The English root loads Geist. Use Geist for headings, long-form text and controls. Use the italicized Georgia face for select display accents and the opening phrase on Never Have I Ever cards. Discovery headings reach 75 px. Editorial headings scale from 34 to 61 px, and the main reading column stays close to 68 characters with a 1.75 line height.

| Role | Value | Use |
| --- | --- | --- |
| Canvas | `#16141e` | English backgrounds and dark focus edge |
| Surface | `#2a2434` | Navigation, reading callouts and catalog surfaces |
| Game shell | `#24212d` | Stable dark background around play |
| Primary / supporting text | `#f7f0ff` / `#c5bbce` | Headings, copy and labels |
| Default action / light link | `#d4b8ff` / `#e6cfff` | Discovery and reading |
| Divider / interactive border | `#47394f` / `#776782` | Section separation and control boundaries |
| Truth | `#d5b6ff` / `#382249` | Lavender face or action, dark ink |
| Dare | `#d7ff82` / `#26381d` | Lime face or action, dark ink |
| King’s Cup | `#ffbf78` / `#321e16` | Amber controls and deck progress |
| Never Have I Ever | `#91e8d5` / `#152f29` | Mint statement face and controls |
| Most Likely To | `#ffadc5` / `#3e2032` | Rose controls and spoken-vote cue |

Use the existing 14 px radius for cards and 8–12 px for game controls. Inner keylines, restrained dot patterns and short shadows suggest printed cards. Keep illustration separate from text contrast. The local SVGs under `public/en/art/` provide individual cover and turn identities. Miniature marks on statement and prompt cards derive from those covers. Decorative imagery has empty alt text or `aria-hidden`. Never use lab URLs or remote artwork in production.

## Shared parts

- `EnglishFrame` provides the masthead and main landmark. The shared footer and More disclosure use the English publication registry. Link to a reviewed language equivalent when available. For unpaired routes, offer the Spanish homepage. Preserve the registry’s hreflang relationships.
- `EnglishCatalog` is the reusable discovery grid. Each card is one native link with approved cover art, title, play style and player guidance. Preserve keyboard focus around the full tile.
- `EnglishPage` handles a reading page or wraps a playable detail page. The `playable` slot puts the active game before the introduction, while rules and FAQs remain server-rendered below it. Truth or Dare uses its approved composition with its own illustrated choices.
- `GameSetup` and `GameCover` align the cover, setup heading, essential information, game-specific controls, Start, and supporting note. `PlayerStepper` is the shared control for King’s Cup and Truth or Dare. It defaults to four through each game’s setup and bounds the group to 2–12. `PromptProgress` pairs the visible statement or prompt count with a decorative native progress bar.
- Reading pages use the same canvas, a restrained title, a single reading measure, underlined links and full-border callouts. The guide index groups seasonal and evergreen descriptions using existing headings. Halloween uses a warmer reading accent. Legal pages keep the plain reading layout.

## Setup and gameplay

Keep a single setup heading and the main Start action in the initial mobile viewport where possible. Set configuration alongside the illustration above 767 px and let artwork shrink alongside the heading below it. Truth or Dare retains its approved 660 px setup breakpoint. Keep artwork boxes and minimum touch targets stable. Let prompts, help copy and action rows fit their content.

In play, the primary artifact has the greatest emphasis within a shell of up to 752 px. King’s Cup presents a face-down deck before the draw, then the rank, suit and rule as a playing card. Remaining cards and Kings remain visible. Truth or Dare uses distinct lavender and lime faces and actions. Never Have I Ever styles the opening phrase separately while presenting the complete original statement to assistive technology. Most Likely To puts the question first and uses a static 1–2–3 cue for the group’s spoken count. Each game keeps its own reducer and turn controls.

Use the existing primary and secondary controls. Put Next or Draw beside the current content, leave Skip easy to reach, and separate session actions visually. Use real disabled states for depleted decks and stepper bounds. Use labelled controls and unique IDs. The full clickable category radio tile is the target, with native arrow-key movement.

## Accessibility and verification

Follow the visible 3 px keyboard focus treatment with a dark outer edge. The stepper buttons and primary game controls are at least 48 px in both dimensions. Start is at least 54 px high. Accessible headings and progress text announce the current state. Preserve each game’s focus transfer between setup, turns and completion. Prompt reveals retain focus while the card edge displays the indication. When refocusing a heading, recover it only if it is outside the viewport. Keep responsive wrapping, both text and control contrast, and reduced-motion behavior.

Review gameplay at 320×844, 390×844, 768×1024 and 1440×900. Include the longest prompt, a full session, replays, optional skips, disabled choices and end states. Compare the opening position and focus order on mobile. Check guides and secondary routes at representative mobile and desktop widths with their navigation and language links.

## Adding an English game

1. Confirm the original rules, participation guidance and publication status in the route registry. Keep the engine and content independent from the Spanish edition.
2. Use `EnglishPage`, `GameSetup` and the existing buttons, with a client boundary limited to the playable engine. Keep editorial content on the server and leave the English ad, CMP, analytics and PWA isolation intact.
3. Reuse an approved local cover and add a single distinctive accent and play artifact. Use the existing setup fields and accessible progress patterns where they fit the mechanic.
4. Record any deliberate exception. Run the production static export, validate the route and metadata, and compare the Spanish export and English route inventory before requesting owner approval.
