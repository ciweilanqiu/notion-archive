# Ruang Interactive Hub

Live: https://xyznemui.github.io/notion-archive/showcase/interactive-hub/

Static, no-build browser tools suite with an anime GIF gallery. Published by GitHub Pages. All tools run client-side; the gallery loads official GIPHY embeds and links each item to its original creator/source page.

## 42 included interactions

| # | Feature | Behaviour |
|---:|---|---|
| 1 | Anime GIF gallery | GIPHY embeds with creator and view-count snapshot |
| 2 | GIF search | Match title, anime, creator, and tags |
| 3 | GIF filters | Naruto, One Piece, and crossover |
| 4 | GIF sorting | View count or title |
| 5 | GIF favorites | Saved in browser localStorage |
| 6 | Random GIF | Pick a gallery entry |
| 7 | Copy GIF source | Copy original GIPHY page URL |
| 8 | Pomodoro | Custom focus duration, start, pause, reset |
| 9 | Stopwatch | Start, pause, continue, reset |
| 10 | Stopwatch laps | Record elapsed split times |
| 11 | Countdown | Configurable seconds, pause, reset |
| 12 | World clock | Jakarta, Tokyo, London, New York |
| 13 | Text counter | Characters, words, sentences, and lines |
| 14 | Bill splitter | Per-person cost including tip |
| 15 | JSON formatter | Parse and pretty-print JSON |
| 16 | JSON minifier | Compact JSON output |
| 17 | JSON to CSV | Convert object arrays and download CSV |
| 18 | Base64 encoder | Unicode-safe UTF-8 encoding |
| 19 | Base64 decoder | UTF-8 decoding with validation |
| 20 | URL inspector | Parse origin, host, path, query, and hash |
| 21 | URL encoder | Encode URL components |
| 22 | URL decoder | Decode URL components |
| 23 | HTML escape | Encode HTML-special characters |
| 24 | HTML unescape | Decode HTML entities |
| 25 | SHA-256 | Hash text with Web Crypto |
| 26 | Password generator | Crypto-random password with length and charset controls |
| 27 | Color studio | Live color picker with HEX and RGB |
| 28 | WCAG contrast checker | Contrast ratio and AA/AAA guidance |
| 29 | CSS gradient builder | Live preview, angle and CSS copy |
| 30 | Image palette extractor | Sample colors from a local image |
| 31 | Markdown preview | Escaped input with basic Markdown formatting |
| 32 | Local notes | Autosave in browser and Markdown export |
| 33 | Image compressor | Resize and JPEG quality control |
| 34 | Center square crop | Switch image output to centered square |
| 35 | Rotate / flip image | Rotate 90 degrees and horizontal flip |
| 36 | Drawing pad | Pointer/touch drawing and PNG export |
| 37 | Unit converter | Length, weight, volume, and temperature |
| 38 | Dice roller | 1–12 dice with configurable sides |
| 39 | Coin flip | Heads/tails random result |
| 40 | Typing speed test | 30-second timer, WPM and accuracy |
| 41 | Tone generator | Adjustable oscillator using Web Audio API |
| 42 | Theme switcher | Dark/light theme stored locally |

## Anime GIF curation and attribution

The gallery embeds six public GIPHY pages discovered during curation on 29 December 2026. View counts are point-in-time snapshots, not live API metrics:

- [Naruto Meme Dance — MR BORUGOAT](https://giphy.com/gifs/mrborugoat-naruto-meme-mocking-FHXojHUYbrxKdh0dFJ) — 139,591,368 views at curation.
- [One Piece × Naruto — F4.offcl](https://giphy.com/gifs/naruto-one-piece-shame-KhRFmM2tFidrPybEze) — 9,200,746 views.
- [One Piece Crying — Funimation](https://giphy.com/gifs/funimation-one-piece-worry-freak-out-1zKehASksuf94FPwgw) — 6,204,733 views.
- [Naruto Anime Laughing — rruhigo](https://giphy.com/gifs/reaction-meme-naruto-anime-XhtBAZcdeklfo5ewsE) — 4,820,836 views.
- [Naruto Reaction — Lex / Aklexprime](https://giphy.com/gifs/naruto-pretend-i-do-FkEBozthC856l6BMLp) — 1,462,133 views.
- [One Piece Japan — kenjikunGIFS](https://giphy.com/gifs/one-piece-chopper-kenjikungifs-W1gUbdwZOklVZjQ01N) — 778,430 views.

**Rights and hosting:** GIF binaries are not copied or redistributed by this repository. Playback uses GIPHY's hosted embed player; creator and source links remain visible for attribution and discovery. The original characters and anime footage remain the property of their respective rights holders. Embedding is not a grant of a downstream license. If an embed is removed by its owner/platform, its source link remains as a fallback.

## Privacy and limitations

- Tool inputs and uploaded images are processed locally in the browser.
- Notes, GIF favorites, and theme preference use browser localStorage; they do not sync across devices.
- GIF playback contacts GIPHY. GIPHY may receive normal connection metadata when embeds load.
- View counts are curated snapshots, not a live trending feed.
- SHA-256 requires Web Crypto, available on HTTPS and localhost.
- Audio requires a user gesture and Web Audio support.
- LocalStorage can be unavailable in restricted browser modes; notes and favorites may not persist.

## Local preview

Run python3 -m http.server 8080 from the repository root, then open /showcase/interactive-hub/ from the local server.

## Automated validation

Run node --check showcase/interactive-hub/app.js and node showcase/interactive-hub/validate.mjs.

## Image transform geometry

The image editor uses a tested geometry helper so 90°/270° rotations swap the pre-rotation draw dimensions and do not crop the output canvas. The validation script checks 0°, 90°, 180°, 270°, square crop and invalid source dimensions.


## Profile & Presence Studio — 20+ additional interactions

The Profile & Presence tab adds editable local profile identity, handle and bio, avatar/banner preview, profile JSON export, IANA timezone manager with favorites, live timezone clocks, activity status (online/idle/DND/offline), Always Idle display mode, activity type/text, RPC payload preview, safe play-embed preview (YouTube privacy-enhanced, Vimeo, GIPHY, Spotify, SoundCloud), profile icon picker, decorative badge collection, accent/decor patcher with reset, onboarding checklist, general preferences, local bot command simulator, bounded live event log, profile favorites, and compact layout. This expands the hub beyond the original 42 tools.

### Important integration boundaries

- Always Idle only pins the visual status in this browser; it does not change an external account's presence.
- RPC builder outputs example JSON; it does not connect to Discord IPC, OAuth, or a running desktop client.
- Bot core is a local command simulator, not a hosted bot or account automation.
- Embeds are allowlisted HTTPS previews. Providers may apply their own cookie, content, or autoplay restrictions.
- Profile/avatar/banner, timezone choices, badges, favorites, logs, and settings stay in localStorage or browser object URLs. Avatar/banner file bytes are not uploaded or persisted after a page reload.
- Badge labels are decorative and do not imply identity verification.


| 43 | Editable profile identity | Display name, handle, bio and live profile card |
| 44 | Avatar image preview | Local image preview with file-size guard |
| 45 | Banner image preview | Local banner image preview |
| 46 | Profile JSON export | Download profile settings |
| 47 | Global timezone manager | Add IANA timezone, live clocks and favorite zones |
| 48 | Activity status | Online, idle, DND and offline display states |
| 49 | Always Idle | Pin the local presence preview to Idle |
| 50 | Activity details | Playing/listening/watching/streaming/competing text |
| 51 | RPC payload builder | Preview a rich-presence JSON object |
| 52 | Play embeds | Allowlisted HTTPS YouTube, Vimeo, GIPHY, Spotify and SoundCloud |
| 53 | Profile icon picker | Choose from built-in symbols |
| 54 | Badge collection | Decorative profile badges |
| 55 | Decor presets | Glow, minimal, glass and neon styles |
| 56 | Theme patcher | Change accent CSS token and restore defaults |
| 57 | Onboarding checklist | Persist setup progress locally |
| 58 | General preferences | Compact preview and motion preference |
| 59 | Bot command simulator | Local help, status, profile, time, badges and ping |
| 60 | Live event log | Bounded 30-entry local activity log |
| 61 | Profile favorites | Save profile presets in local browser storage |
| 62 | Profile image tools | Local avatar/banner preview and profile export |


## Live Motion Studio

- Particle Universe: pointer-reactive canvas with nebula, network, orbit and matrix modes.
- Orbital Playground: animated CSS planet orbits with speed and pause controls.
- Audio Visualizer: locally synthesized oscillator and Web Audio spectrum bars; no microphone permission or upload.
- Live Pulse & Session: live local clock, session uptime, and browser-local visit counter.
- Live Activity Stream: continuously updating demo events and user-triggered local events.

All metrics and activity feed entries are local to the current browser. They are not shared visitor analytics or cross-device presence. The animation loop pauses when the tab is hidden and honors reduced-motion preferences.
