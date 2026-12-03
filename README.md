# UXVIDEOS v2

"HUE HUE BR" - GUY, Brazilian (2017)

A parody of a certain famous tube site, but with UX instead. The look is the joke; the content is real: 146 hand-picked UX videos from YouTube (talks, usability tests, design systems, laws of UX, dark patterns, AI and plenty of meetings that should have been an email), including Brazilian and Spanish-speaking channels like UXNOW, DesignTeam, Nina Talks, Detach!, UXTips, Espacio UX, Chief of Design, Design Circuit and Mergo, plus a big Design Systems section (EN & PT).

**Safe for all ages.** The only explicit content here is wireframes without lorem ipsum.

## What's new in v2

- Dark "tube site" layout with categories sidebar, sorting (Featured, Best rated, Most viewed, Quickies, Long sessions) and light/dark theme
- Curated catalog in [`js/videos.js`](js/videos.js), every video checked as embeddable
- **7 languages**: Português (Brasil), English (US), Español, 中文, 日本語, العربية (right-to-left) and Italiano. Detected from the browser, switchable in the header and in the entry dialog
- **Featured AI & Design** section on the home page
- Audio-language badges (PT / ES) and "In Portuguese" / "In Spanish" categories
- **Parody titles**: each video has a hand-written comedy title; switch to "serious" to see the real YouTube title
- **Title remix** 🎲: generates new parody titles from templates (`UX_TITLE_TEMPLATES`)
- Watch page with embedded player (youtube-nocookie), related videos and a very scientific "UX satisfaction" meter
- Hover preview on thumbnails, search (`/` focuses it), "Videos I like" saved in the browser
- Entry dialog explaining the joke

The original version lives in [`v1/`](v1/).

## Running

Static site, no build:

```bash
python3 -m http.server 5810
```

## Adding a video

1. Add an entry to `window.UX_VIDEOS` in `js/videos.js` (`a` is the audio language, only when it isn't English):

```js
{ id: "YOUTUBE_ID", t: "Real title", p: "Parody title (English)", ch: "Channel", len: "5:32", v: 1000, c: ["classics"], kw: "subject for the title generator", a: "pt" }
```

2. Add the parody title in each language file in `js/lang/` (`titles: { YOUTUBE_ID: ["parody title", "subject"] }`). A missing translation falls back to English.

## Languages

Each file in `js/lang/` has the interface text (`ui`), category names (`cats`), remix templates and parody titles. `en.js` is the reference; every key there must exist in the other files.

All videos belong to their creators and are embedded from YouTube.

Original idea: [kikobr/UXVIDEOS](https://github.com/kikobr/UXVIDEOS)
