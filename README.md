<div align="center">

# UNDERTALE — Unofficial Fan Landing Page

**A conversion-focused, eight-screen marketing landing page for a game that needs no introduction.**
**Pure HTML + CSS + JavaScript. No framework. No build step. One portable file.**

<a href="https://vick-moo.github.io/undertale-fan-landing/">
  <img src="https://img.shields.io/badge/%E2%96%B6%20OPEN%20THE%20LIVE%20PAGE-FF2B2B?style=for-the-badge&labelColor=0A0B11" height="42" alt="Open the live page">
</a>

### ▶ https://vick-moo.github.io/undertale-fan-landing/

<sub>Works with the network off. Everything — fonts, art, sprites — is inside the file.</sub>

</div>

![The hero screen](screenshots/01-hero.jpg)

---

## What this is

A complete landing page for UNDERTALE, written as a piece of **marketing work** rather than a fan shrine.

The brief I set for myself: *a visitor who has never heard of the game should understand it, want it, and know exactly where to click — inside eight screens of scrolling, without a single image that isn't original to the build.*

Every screen does one job and takes one viewport. Nothing scroll-jacks, nothing auto-plays sound, and the primary call to action is reachable from the first screen.

| # | Section | Job it does |
|---|---------|-------------|
| 01 | **Hero** | The one-line promise — *"An RPG you can finish without hurting a single soul"* — plus the primary CTA |
| 02 | **The story** | The premise, told in three beats |
| 03 | **How it plays** | FIGHT / ACT / ITEM / MERCY explained as an interaction model, not a feature list |
| 04 | **Nobody has to die** | The emotional differentiator, stated plainly |
| 05 | **Who you'll meet** | The cast, spoiler-free, as a set of pixel portraits |
| 06 | **People won't shut up about it** | Social proof with real, cited numbers |
| 07 | **The maker** | One developer, 32 months, GameMaker + FL Studio + MS Paint |
| 08 | **Stop reading. Start playing.** | Final CTA with every store the game is sold on |

### How it plays

![How it plays](screenshots/02-plays.jpg)

### Social proof

![Statistics](screenshots/03-numbers.jpg)

### The transition

Clicking any store button fires a custom **Gaster Blaster** transition: two pixel-art dragons pop in, jitter, open their jaws over three frames, fire a pair of beams out of their mouths, and the white light spreads from the beams until it fills the screen — then the store page loads.

All of it is CSS keyframes over two sprite sheets. No canvas, no WebGL, no video.

![The blaster transition](screenshots/04-blaster.jpg)

<div align="center">
<img src="screenshots/05-mobile.jpg" width="260" alt="Mobile layout">
<br>
<sub>Mobile: 390px wide, one screen per section, no horizontal scroll.</sub>
</div>

---

## Technical notes

The whole thing is engineered to be as small and as boring as possible to host.

| | |
|---|---|
| **Deliverable** | `index.html` — one file, **2.49 MB**, everything inlined (2 woff2 fonts + 31 data-URI assets) |
| **Dependencies** | none — no framework, no CDN, no analytics, no build step at runtime |
| **External requests** | **0** — verified with every non-`file://` request blocked |
| **Works offline** | yes — double-click the file with Wi-Fi off |
| **Console errors** | **0** |
| **Layout stability** | Cumulative Layout Shift **0.000** on desktop (1440×900) and mobile (390×844), measured across the full scroll |
| **Motion accessibility** | full `prefers-reduced-motion` path — every animation is skipped, content renders immediately |
| **Keyboard / a11y** | skip link, semantic landmarks, `aria-label`s on the HUD and the platform rail, no keyboard traps |

Things I built from scratch rather than reaching for a library:

- **A typewriter engine.** Text is split into per-character spans and revealed against a per-element time budget, so a headline and a paragraph finish within the same ~700 ms window regardless of length. The caret is absolutely positioned inside the last revealed character, so it never raises a line box or creates a word-break opportunity — that bug was worth fixing, it cost a 12 px jump on every paragraph.
- **The blaster transition**, including the sprite-sheet jaw animation, the beam glow, and the white-out that spreads outward from the two beams.
- **A scroll HUD** — progress bar, active section counter, side rail — driven by one `requestAnimationFrame`-throttled scroll listener.
- **Counters** that animate once on intersection with an ease-out cubic curve and are formatted with thousands separators.

### Running it locally

```bash
# Option 1 — the deliverable, exactly as a recipient would open it
open index.html

# Option 2 — the maintainable source
cd src/v10-landing
python -m http.server 8080
# then visit http://localhost:8080
```

### Repository layout

```
index.html              single-file build — open this, or host it anywhere
src/v10-landing/        readable source (1 html + 3 css + 3 js)
icons/                  pixel-art sprites: cast portraits, menu icons, blaster sheets
bg/optimized/           background photography, WebP
screenshots/            the images used in this README
```

---

## Editorial rules I held myself to

- **No official assets.** No official logo, no character names in copy, no quoted dialogue. The tribute carries through layout, typography and pacing instead. That is also a deliberate IP decision.
- **No invented numbers.** Every figure on the page is public and checkable: released 15 September 2015; **96% positive of 200,000+ Steam reviews**; Metacritic **92** (PC / PS4) and **93** (Switch); 2016 IGF Audience Award; SXSW 2016 Most Fulfilling Crowdfunded Game and the Matthew Crump Cultural Innovation Award; art by Temmie Chang; built in GameMaker: Studio, FL Studio and MS Paint.
- **No sales claim.** Official lifetime sales were never disclosed, so the page says "millions of players" and stops there rather than repeating a third-party estimate.
- **Content first, visual second.** The copy and the section order were locked before a single colour was chosen. The visual language is a restrained pixel-game aesthetic — dark ground, one red accent, two bitmap fonts.

---

## Disclaimer

Unofficial, non-commercial fan tribute made for a portfolio presentation.
UNDERTALE and all related characters, art and music are © Toby Fox. This project is not affiliated with, endorsed by, or sponsored by Toby Fox or the UNDERTALE team. No official assets are redistributed.

The code in this repository is free to read and learn from.
