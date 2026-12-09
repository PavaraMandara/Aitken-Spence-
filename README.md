# Aitken Spence — prototype as a web page

Static HTML/CSS/JS rebuild of the Figma prototype. Open `index.html` in any browser
(double-clicking works — nothing depends on a server or a build step).

```
index.html          markup for every section of the home page
our-history.html    About Us › Our History inner page
css/styles.css      all styling
js/main.js          slider, counters, map pins, carousel, form
js/world-map.js     generated world map SVG (see tools/build-map.mjs)
assets/world.svg    source map artwork (Wikimedia, public domain)
assets/img/         logo and photography
tools/              dev helpers: map generation, preview renders, screenshot measuring
```

## How the layout matches the prototype

Every dimension was measured off the prototype screenshots at a 1024 px wide viewport
and written in rem. The root font size scales with the viewport
(`font-size: min(1.5625vw, 25px)`, so 1rem = 16px at 1024px), which means the page keeps
the prototype's exact proportions at any window width and stops growing past a 1600px
canvas — the same way the Figma prototype scales itself. Below 900px the root size is
pinned and the sections stack for phones.

Colours are sampled from the screenshots: navy `#170b49` (headings, arrow bubbles,
footer, highlighted countries), `#2e235b` (map ocean, email field), body copy `#1e1e1e`,
hairlines `#cfcfd6`, pin cyan `#1492dc`. Type is Poppins, confirmed against the
prototype by matching cap height and inked word widths.

## Header and the About Us menu

The bar is 76px tall with its row of content centred a few pixels above the middle,
matching the prototype. Nav links are 9.6px Poppins with 30.4px gaps, which reproduces
the prototype's word positions to within 2px, and the hover state is a 1px underline
3px below the baseline.

Hovering (or tapping) About Us opens the dropdown: a 120px panel of navy at 66% opacity,
inset 17px from the link's text, with the four items on a 20.5px rhythm. While a panel is
open the header itself goes solid navy, as it does in the prototype. `tools/header-check.ps1`
prints all of these boxes from a screenshot, and `node tools/capture.mjs` followed by
loading `_capture.html#menu` freezes the menu open so it can be captured.

## The Our History page

Inner pages reuse the same header and footer but swap the bar to the white variant
(`site-header--light`, navy nav type and the `logo-navy.png` wordmark). `our-history.html`
is the first of them and the About Us menu now links to it.

The hero is 341px of artwork under the 76px bar, with its content anchored to the bottom:
the hairline sits 33px off the bottom edge, the 54px title's baseline 68px off it, and the
tagline's second line lands on that same baseline. Breadcrumb type is 12.8px behind a 2px
white bar.

The timeline is a 768px column: two 298px columns either side of a 172px gutter with the
1px `#9a99a1` line down the middle of the page. Photos are 297 × 167 (16:9) and sit 67px
apart; each row's 28px dot (17px navy core inside a light ring) is centred on its photo,
and the copy is centred against the photo. Years are 44px Poppins SemiBold, body copy
9.9px on a 14.4px rhythm. The View More pill is 97 × 31 with a 24px arrow bubble, and the
footer starts 117px below it.

The footer gained the bottom bar from the prototype: a rule 302px under the sign-up rule,
then the copyright line and five 20px social circles on a 30px pitch — on both pages.

The 2016 entry's copy was cut off in the prototype screenshots, so that paragraph is
placeholder text; send the missing line and it is a one-line change in `our-history.html`.

## Photography

`assets/img/` ships with generated photography that matches the prototype's imagery
(dusk jetty, glass skybridge, sunset boat, the four milestone properties, two news
photos). The logo is the official `logo-white.png`. To swap in the real Figma exports,
overwrite these filenames:

| File | Used by |
| --- | --- |
| `logo-white.png` | header and footer logo (a script-type logo is drawn if missing) |
| `logo-navy.png` | white-header logo on inner pages (recoloured from `logo-white.png`) |
| `hero-tourism.jpg` | hero slide 1 |
| `hero-maritime.jpg`, `hero-strategic.jpg`, `hero-services.jpg` | hero slides 2–4 |
| `stats-bridge.jpg` | "Over 150 Years of Excellence" band |
| `sustainability.jpg` | "Global Standards, Local Impact" banner |
| `milestone-triton.jpg`, `milestone-tea-factory.jpg`, `milestone-aarah.jpg`, `milestone-fiji.jpg` | milestone cards |
| `news-logistics.jpg`, `news-mmbl.jpg` | latest news thumbnails |
| `history-hero.jpg` | Our History hero |
| `history-handshake.jpg`, `history-awards.jpg`, `history-2016.jpg`, `history-turyaa.jpg` | timeline rows (2018 and 2013 reuse the milestone photos) |

Hero slides 2–4 use invented copy: only the Tourism slide was visible in the
prototype screenshots.

## Map pins

Pin positions live in `LOCATIONS` in `js/main.js` as longitude/latitude pairs and are
projected onto the map artwork at runtime, so they stay correct at any screen size.
`side`, `dx` and `dy` control where each label sits relative to its pin, and `onLand`
switches a label to dark type for the white highlighted countries.
`tools/fit-map.mjs` prints the projection constants if the artwork is ever replaced.

## Dev helpers

| Script | Purpose |
| --- | --- |
| `node tools/build-map.mjs` | rebuild `js/world-map.js` from `assets/world.svg` |
| `node tools/fit-map.mjs` | recompute the longitude/latitude → SVG projection |
| `node tools/capture.mjs` | write `_capture.html` (animations settled) for screenshots |
| `tools/measure.ps1` | report ink bounding boxes inside regions of a screenshot |
| `tools/blocks.ps1` | list the bands of content (text lines, photos, rules) in a column of a screenshot |
| `tools/header-check.ps1` | report the header, nav and dropdown boxes from a screenshot |
| `tools/pins.ps1` | locate the cyan map pins in a screenshot |
| `tools/fonttest.html` | compare candidate typefaces against the prototype's metrics |
