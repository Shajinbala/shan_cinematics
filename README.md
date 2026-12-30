# Shan Cinematics — website

A static site (HTML, CSS, JavaScript). No build step: upload the whole folder to any static host (Netlify, Vercel, GitHub Pages, cPanel). To preview locally, run `python serve.py` in this folder and open http://127.0.0.1:5500/. To open it on a phone on the same Wi-Fi, run `python serve.py --lan` and use the link it prints (e.g. http://10.0.0.6:5500/). Use `serve.py` rather than `python -m http.server`: the built-in server can't stream video in pieces, so the browser downloads every clip in full and other sections stall while they load.

## Folder structure

```
portfolio-sha/
├── index.html            Home page (all sections)
├── guide/index.html      "Choosing your film" page
├── assets/
│   ├── images/           logo, video poster frames
│   └── videos/           hero, about, reels, service samples
├── css/
│   ├── base.css          colours, fonts, reset
│   ├── components.css    buttons, fields, dialogs, placeholders
│   ├── layout.css        preloader, header, footer, grid
│   ├── hero.css          pinned showreel hero
│   ├── sections.css      reels, services, pricing, about, booking
│   └── guide.css         guide page only
└── js/
    ├── config.js         ← ALL CONTENT LIVES HERE (edit this file)
    ├── main.js           starts the modules
    └── modules/          one file per section
```

Fonts (Google Fonts): Barlow Condensed for headings, Manrope for interface text, Instrument Sans for long statements.

## Videos

Set in `js/config.js`. A video is a path string or a list of `{ src, type }` sources; the browser plays the first one it supports. Leave it `""` to show a placeholder panel.

All site videos are the original uploads, re-saved "fast-start" (index moved to the front so they stream; no re-encoding). Posters (still frames shown while loading) are in `assets/images/reels/`.

| Where | File (in `assets/videos/`) | Original |
| --- | --- | --- |
| Hero (desktop) | `reels/thar-roxx-landscape-reel.mp4` | IMG_6820 |
| Hero (phones) + featured reel | `reels/enduro-r-cinematic.mp4` | hero page.MP4 |
| About panel | `about.mp4` (16:9 file with a 9:16 picture; the 9:16 panel hides the side bars) | Video Project 1.mp4 |

Past works, in order (posters share the name, in `assets/images/reels/*.jpg`):

| # | Title | File | Original | Service sample |
| --- | --- | --- | --- | --- |
| 1 | Enduro R Cinematic | `reels/enduro-r-cinematic.mp4` | hero page.MP4 | — |
| 2 | Duke 250 Rolling | `reels/duke-250-rolling.mp4` | IMG_7157 | Rolling Cinematic |
| 3 | Yamaha RX Reveal | `reels/yamaha-rx-reveal.mp4` | IMG_6205 | Delivery & Reveal |
| 4 | Thar Roxx Landscape Reel | `reels/thar-roxx-landscape-reel.mp4` | IMG_6820 | Landscape Cinematic |
| 5 | Duke 390 Still Cinematic | `reels/duke-390-still-cinematic.mp4` | IMG_6759 | Still Cinematic |
| 6 | Himalayan Landscape Reel | `reels/himalayan-landscape-reel.mp4` | IMG_6748 | — |
| 7 | Crysta Still Cinematic | `reels/crysta-still-cinematic.mp4` | IMG_7007 | — |
| 8 | Face Included Reel | `reels/face-included-reel.mp4` | IMG_7147 | Face-Included |
| 9 | Gym Speed Ramp | `reels/gym-speed-ramp.mp4` | IMG_6421 | Speed Ramp |
| 10 | Storytelling Reel | `reels/storytelling-reel.mp4` | IMG_6277 (1) | Storytelling |

Event Videos has no clip yet.

Tips for new clips:
- Export as **MP4, H.264** (not HEVC/H.265): it plays in every browser. iPhone videos are often HEVC; change *Settings → Camera → Formats → Most Compatible* or export as H.264.
- Portrait 9:16 suits the reel cards; landscape 16:9 suits the hero on desktop.
- Keep reel and service previews short (5–15 s) and small (under ~8 MB).

## Booking

Requests are sent to the WhatsApp number in `config.js` as a pre-filled message (with an email fallback). Time slots and closed weekdays are set under `booking`.
