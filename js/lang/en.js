/* English (US) — base dictionary. Every other language file has exactly these keys.
 * Placeholders: {n} number, {q} search query, {x} name, {r} percentage.
 * Keys ending in _html may contain simple HTML (<strong>, <em>).
 * titles: { youtubeId: ["parody title", "subject used by the remix templates"] }
 *         English titles live in js/videos.js (fields p and kw), so this one is empty.
 * templates: {kw} = subject as-is, {Kw} = subject with first letter capitalized.
 */
window.UX_LANGS = window.UX_LANGS || {};
window.UX_LANGS.en = {
  name: "English (US)",
  locale: "en-US",
  dir: "ltr",
  ui: {
    docTitle: "Free UX Videos - UXVIDEOS.COM",
    skip: "Skip to videos",
    openCats: "Open categories",
    searchLabel: "Search UX videos",
    searchPh: "Search UX videos, e.g. \"Norman door\"",
    searchBtn: "Search",
    language: "Language",
    parodyOn: "Parody titles",
    parodyOff: "Serious titles",
    parodyToggleTitle: "Toggle parody titles",
    remix: "Remix parody titles",
    themeToLight: "Switch to light theme",
    themeToDark: "Switch to dark theme",
    navHome: "Home",
    navBest: "Best Videos",
    navLiked: "Videos I like",
    navRandom: "Random",
    slogan_html: "THE BEST <strong>FREE UX VIDEOS</strong> SITE",
    categories: "Categories",
    channels: "Channels",
    all: "All",
    videos_one: "{n} video",
    videos_other: "{n} videos",
    views: "{n} views",
    sortLabel: "Sort videos",
    sortFeatured: "Featured",
    sortBest: "Best rated",
    sortViews: "Most viewed",
    sortShort: "Quickies",
    sortLong: "Long sessions",
    hotTitle: "Hot UX videos",
    bestTitle: "Best UX Videos",
    channelTitle: "Channel: {x}",
    resultsTitle: "Results for “{q}”",
    noResultsTitle: "No videos found",
    noResultsText: "Zero results. Even a Norman door is easier to find. Try “door”, “figma” or “meeting”.",
    noChannelTitle: "Channel not found",
    noChannelText: "This channel pushed when it should have pulled.",
    likedEmptyTitle: "No liked videos yet",
    likedEmptyText: "Tap ❤️ Like on any video. We save it only in your browser — no cookie banner needed.",
    backHome: "Back to all videos",
    realTitle: "Real title:",
    like: "Like",
    liked: "Liked",
    share: "Share",
    youtube: "YouTube",
    uxSat: "UX satisfaction",
    uxSatRow: "{r}% of users finished the task",
    uxSatNote: "Measured with a 100% scientific methodology: n=1, our intern, after coffee.",
    related: "Related videos",
    toastLiked: "Saved to Videos I like ❤️",
    toastUnliked: "Removed from Videos I like",
    toastCopied: "Link copied 📋",
    toastParodyOn: "Parody mode ON 😈",
    toastParodyOff: "Serious mode ON 🤓 — real YouTube titles",
    toastRemix: "Titles remixed 🎲 Click again for a new batch",
    footer_html: "<strong>UXVIDEOS</strong> is a parody. Every video here is real UX content, embedded from YouTube and owned by its creators. No designers were harmed — only a few wireframes.",
    footerOrig: "A project inspired by",
    footerV2: "v2 by",
    footerV1: "See v1",
    footerAbout: "About this site",
    gateTitle: "Relax, it's safe to come in 😅",
    gateIntro_html: "This is a <strong>parody</strong>. It looks like one of “those” sites, but the content is 100% real and 100% <strong>UX</strong>: talks, usability tests, design systems and lots of meetings that could have been an email.",
    gate1: "Safe for all ages — nothing here is off-limits for kids.",
    gate2: "Real videos, straight from YouTube, by people who know their stuff.",
    gate3_html: "The only explicit content here is <em>wireframes without lorem ipsum</em>.",
    gateWarn: "⚠️ May contain disturbing scenes: doors you push that were meant to be pulled, logos made bigger because the client asked, and seven perpendicular red lines.",
    gateEnter: "Got it, show me some UX 🤓",
    gateLeave: "I'd rather read lorem ipsum",
    gateSmall: "Parody site · real UX videos · safe for all ages."
  },
  cats: {
    classics: "Classics",
    comedy: "Real Amateur Designers",
    usability: "Usability",
    research: "User Research",
    laws: "Laws of UX",
    dark: "Dark Patterns",
    process: "Process & Sprints",
    systems: "Design Systems",
    talks: "Talks",
    keynotes: "Keynotes",
    docs: "Docs",
    typography: "Typography",
    games: "Games"
  },
  templates: [
    "Amateur {kw} gets rough feedback from a senior designer",
    "Hot {kw} caught without a design system",
    "{Kw} gets pixel-perfect in front of the whole team",
    "Two PMs and one {kw}: the real story",
    "Intern gets {kw} approved on the first try (FAKE)",
    "Client begs: \"make the {kw} pop\"",
    "Real amateur {kw} tested on 5 users",
    "{Kw} rated 10/10 by stakeholders — they lied",
    "Uncut: {kw} without a brief",
    "Hardcore {kw} review session, 47 comments",
    "Rough {kw} — no lorem ipsum, no mercy",
    "{Kw} begs to be dragged and dropped",
    "Mature {kw} still uses Photoshop",
    "Late-night {kw} deployed on a Friday",
    "Dirty talk about {kw} in the daily standup",
    "Shy {kw} opens up in the user interview",
    "Experienced {kw} teaches the junior a thing or two",
    "Leaked {kw}: the version the client never saw",
    "Big {kw} doesn't fit in the 12-column grid",
    "Naughty {kw} ignores the style guide",
    "{Kw} goes full-bleed for the first time",
    "Three designers, one {kw}, zero consensus",
    "Busted: {kw} copied straight from Dribbble",
    "{Kw} gets A/B tested in public"
  ],
  titles: {}
};

/* AI & Design (featured category) */
(function (L) {
  L.cats.ai = "AI & Design";
  L.ui.aiFeatured = "Featured: AI & Design";
  L.ui.aiFeaturedSub = "The robots have arrived. The designers are… fine. Probably.";
  L.ui.seeAll = "See all";
})(window.UX_LANGS.en);

/* Portuguese & Spanish channels */
(function (L) {
  L.cats.pt = "In Portuguese";
  L.cats.es = "In Spanish";
})(window.UX_LANGS.en);
