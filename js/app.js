/* UXVIDEOS v2 — app (vanilla JS, no build) */
(function () {
  "use strict";

  const VIDEOS = window.UX_VIDEOS;
  const CATS = window.UX_CATEGORIES;
  const LANGS = window.UX_LANGS;
  const LANG_ORDER = ["pt", "en", "es", "zh", "ja", "ar", "it"].filter((c) => LANGS[c]);
  const EN = LANGS.en;
  const byId = Object.fromEntries(VIDEOS.map((v) => [v.id, v]));
  const FEATURED_CAT = "ai";

  const $ = (sel, root = document) => root.querySelector(sel);
  const main = $("#content");

  /* ---------- Storage (tolerates private mode) ---------- */
  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* ignore */ }
    }
  };

  function detectLang() {
    const saved = store.get("uxv-lang", null);
    if (saved && LANGS[saved]) return saved;
    for (const l of navigator.languages || [navigator.language || "en"]) {
      const code = String(l).toLowerCase().split("-")[0];
      if (LANGS[code]) return code;
    }
    return "en";
  }

  let remix = store.get("uxv-remix", null);
  if (remix && typeof Object.values(remix)[0] !== "number") remix = null; // old format (stored strings)

  const state = {
    lang: detectLang(),
    parody: store.get("uxv-parody", true),
    remix, // { videoId: random 0..1 } → template index, so it survives language changes
    liked: new Set(store.get("uxv-liked", [])),
    theme: store.get("uxv-theme", "dark"),
    sort: "featured"
  };

  /* ---------- i18n ---------- */
  const L = () => LANGS[state.lang];
  function t(key, vars) {
    let s = L().ui[key] ?? EN.ui[key] ?? key;
    if (vars) for (const [k, v] of Object.entries(vars)) s = s.split(`{${k}}`).join(v);
    return s;
  }
  const catLabel = (id) => L().cats[id] || EN.cats[id] || id;
  function countVideos(n) {
    const cat = new Intl.PluralRules(L().locale).select(n);
    const s = L().ui[`videos_${cat}`] ?? L().ui.videos_other ?? EN.ui.videos_other;
    return s.split("{n}").join(fmtNumber(n));
  }
  const fmtNumber = (n) => new Intl.NumberFormat(L().locale).format(n);
  const fmtViews = (n) => new Intl.NumberFormat(L().locale, { notation: "compact", maximumFractionDigits: 1 }).format(n);

  /* ---------- Helpers ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function hash(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
    return h >>> 0;
  }
  const rating = (v) => 72 + (hash(v.id) % 28); // 72–99%, stable per video
  const seconds = (len) => len.split(":").reduce((acc, n) => acc * 60 + Number(n), 0);
  const thumb = (id, q = "mqdefault") => `https://i.ytimg.com/vi/${id}/${q}.jpg`;
  const channelSlug = (ch) => encodeURIComponent(ch);

  const localTitle = (v) => (L().titles && L().titles[v.id]) || null;
  const parodyOf = (v) => (localTitle(v) ? localTitle(v)[0] : v.p);
  const kwOf = (v) => (localTitle(v) ? localTitle(v)[1] : v.kw);

  function titleOf(v) {
    if (!state.parody) return v.t;
    if (state.remix && state.remix[v.id] !== undefined) {
      const tpls = L().templates && L().templates.length ? L().templates : EN.templates;
      const tpl = tpls[Math.floor(state.remix[v.id] * tpls.length) % tpls.length];
      const kw = kwOf(v);
      return tpl.split("{Kw}").join(kw.charAt(0).toUpperCase() + kw.slice(1)).split("{kw}").join(kw);
    }
    return parodyOf(v);
  }

  function toast(msg) {
    let el = $(".toast");
    if (!el) { el = document.createElement("div"); el.className = "toast"; el.setAttribute("role", "status"); document.body.appendChild(el); }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toast.t);
    toast.t = setTimeout(() => el.classList.remove("show"), 2400);
  }

  /* ---------- Sorting ---------- */
  const SORTS = [
    { id: "featured", key: "sortFeatured" },
    { id: "best", key: "sortBest" },
    { id: "views", key: "sortViews" },
    { id: "short", key: "sortShort" },
    { id: "long", key: "sortLong" }
  ];
  function sortList(list, sort) {
    const l = list.slice();
    if (sort === "best") l.sort((a, b) => rating(b) - rating(a));
    if (sort === "views") l.sort((a, b) => b.v - a.v);
    if (sort === "short") l.sort((a, b) => seconds(a.len) - seconds(b.len));
    if (sort === "long") l.sort((a, b) => seconds(b.len) - seconds(a.len));
    return l;
  }

  /* ---------- Templates ---------- */
  function badgesHTML(v) {
    const b = [];
    if (v.c.includes(FEATURED_CAT)) b.push(`<span class="badge ai">AI</span>`);
    if (v.a) b.push(`<span class="badge audio" title="${esc(catLabel(v.a))}">${v.a.toUpperCase()}</span>`);
    b.push(`<span class="badge hd">HD</span>`);
    return `<span class="badges">${b.join("")}</span>`;
  }

  function cardHTML(v) {
    const r = rating(v);
    return `
      <article class="card" data-id="${v.id}">
        <a class="thumb" href="#/video/${v.id}" tabindex="-1" aria-hidden="true">
          <img src="${thumb(v.id)}" alt="" loading="lazy" width="320" height="180">
          ${badgesHTML(v)}
          <span class="duration" dir="ltr">${v.len}</span>
          <span class="progress"></span>
        </a>
        <a class="card-title" href="#/video/${v.id}" title="${esc(v.t)}" dir="auto">${esc(titleOf(v))}</a>
        <div class="meta">
          <a class="ch" href="#/ch/${channelSlug(v.ch)}" dir="auto">${esc(v.ch)}</a>
          <span>${esc(t("views", { n: fmtViews(v.v) }))}</span>
          <span class="rating ${r < 80 ? "low" : ""}">${r}%</span>
        </div>
      </article>`;
  }

  function emptyHTML(title, text) {
    return `<div class="empty"><div class="big" aria-hidden="true">🚪</div><h2>${esc(title)}</h2><p>${esc(text)}</p><p><a href="#/">${esc(t("backHome"))}</a></p></div>`;
  }

  function tagsHTML(active) {
    return `<nav class="tags" aria-label="${esc(t("categories"))}">
      <a href="#/" class="${!active ? "active" : ""}">${esc(t("all"))}</a>
      ${CATS.map((c) => `<a href="#/c/${c}" class="${active === c ? "active" : ""} ${c === FEATURED_CAT ? "hot" : ""}">${esc(catLabel(c))}</a>`).join("")}
    </nav>`;
  }

  function featuredHTML() {
    const list = sortList(VIDEOS.filter((v) => v.c.includes(FEATURED_CAT)), "views").slice(0, 8);
    return `
      <section class="featured" aria-labelledby="featured-title">
        <div class="featured-head">
          <div>
            <h2 id="featured-title"><span aria-hidden="true">🔥</span> ${esc(t("aiFeatured"))}</h2>
            <p>${esc(t("aiFeaturedSub"))}</p>
          </div>
          <a class="see-all" href="#/c/${FEATURED_CAT}">${esc(t("seeAll"))} (${fmtNumber(VIDEOS.filter((v) => v.c.includes(FEATURED_CAT)).length)}) <span aria-hidden="true" class="arrow">→</span></a>
        </div>
        <div class="grid">${list.map(cardHTML).join("")}</div>
      </section>`;
  }

  function renderList({ title, list, activeCat, emptyTitle, emptyText, sortable = true, featured = false }) {
    const sorted = sortable ? sortList(list, state.sort) : list;
    main.innerHTML = `
      ${tagsHTML(activeCat)}
      ${featured ? featuredHTML() : ""}
      <div class="list-head">
        <h1>${esc(title)}<span class="n">${esc(countVideos(list.length))}</span></h1>
        ${sortable && list.length > 1 ? `<div class="sort" role="group" aria-label="${esc(t("sortLabel"))}">
          ${SORTS.map((s) => `<button type="button" data-sort="${s.id}" aria-pressed="${state.sort === s.id}">${esc(t(s.key))}</button>`).join("")}
        </div>` : ""}
      </div>
      ${sorted.length ? `<div class="grid">${sorted.map(cardHTML).join("")}</div>` : emptyHTML(emptyTitle, emptyText)}`;
  }

  function renderWatch(v) {
    const r = rating(v);
    const liked = state.liked.has(v.id);
    const related = VIDEOS
      .filter((o) => o.id !== v.id)
      .map((o) => ({ o, score: o.c.filter((c) => v.c.includes(c)).length * 10 + (o.ch === v.ch ? 5 : 0) + (hash(o.id + v.id) % 5) }))
      .sort((a, b) => b.score - a.score)
      .slice(0, 12)
      .map((x) => x.o);
    const showReal = state.parody && titleOf(v) !== v.t;
    const hl = { pt: "pt-BR", zh: "zh-CN" }[state.lang] || state.lang;

    main.innerHTML = `
      <div class="watch">
        <section>
          <div class="player">
            <iframe src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0&modestbranding=1&hl=${hl}&cc_lang_pref=${state.lang}"
              title="${esc(v.t)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          </div>
          <h1 dir="auto">${esc(titleOf(v))}</h1>
          ${showReal ? `<p class="real-title">${esc(t("realTitle"))} <strong dir="auto">${esc(v.t)}</strong></p>` : ""}
          <div class="watch-bar">
            <a class="channel-chip" href="#/ch/${channelSlug(v.ch)}"><span class="avatar" aria-hidden="true">${esc(v.ch.charAt(0).toUpperCase())}</span><span dir="auto">${esc(v.ch)}</span></a>
            <span class="meta">${esc(t("views", { n: fmtViews(v.v) }))} · <span dir="ltr">${v.len}</span></span>
            <span class="spacer"></span>
            <button class="action" id="like-btn" aria-pressed="${liked}">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.5-9.5-9A5.5 5.5 0 0 1 12 6a5.5 5.5 0 0 1 9.5 6c-2.5 4.5-9.5 9-9.5 9z"/></svg>
              <span>${esc(liked ? t("liked") : t("like"))}</span>
            </button>
            <button class="action" id="share-btn">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12v7a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-7M16 6l-4-4-4 4M12 2v13"/></svg>
              <span>${esc(t("share"))}</span>
            </button>
            <a class="action" href="https://www.youtube.com/watch?v=${v.id}" target="_blank" rel="noopener">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3h7v7M10 14 21 3M21 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5"/></svg>
              <span>${esc(t("youtube"))}</span>
            </a>
          </div>
          <div class="ux-meter">
            <div class="row"><strong>${esc(t("uxSat"))}</strong><span>${esc(t("uxSatRow", { r }))}</span></div>
            <div class="bar"><span style="width:${r}%"></span></div>
            <p>${esc(t("uxSatNote"))}</p>
          </div>
          <div class="watch-tags">${v.c.map((c) => `<a href="#/c/${c}">${esc(catLabel(c))}</a>`).join("")}</div>
        </section>
        <aside class="related" aria-label="${esc(t("related"))}">
          <h2>${esc(t("related"))}</h2>
          ${related.map(cardHTML).join("")}
        </aside>
      </div>`;

    $("#like-btn").addEventListener("click", (e) => {
      const btn = e.currentTarget;
      if (state.liked.has(v.id)) state.liked.delete(v.id); else state.liked.add(v.id);
      const on = state.liked.has(v.id);
      btn.setAttribute("aria-pressed", on);
      btn.querySelector("span").textContent = on ? t("liked") : t("like");
      store.set("uxv-liked", [...state.liked]);
      updateLikedCount();
      toast(on ? t("toastLiked") : t("toastUnliked"));
    });
    $("#share-btn").addEventListener("click", async () => {
      const url = location.href;
      try {
        if (navigator.share) await navigator.share({ title: titleOf(v), url });
        else { await navigator.clipboard.writeText(url); toast(t("toastCopied")); }
      } catch { /* user cancelled */ }
    });
  }

  /* ---------- Sidebar ---------- */
  function renderSidebar() {
    $("#category-list").innerHTML = CATS.map((c) => {
      const n = VIDEOS.filter((v) => v.c.includes(c)).length;
      return `<li><a href="#/c/${c}" data-cat="${c}" class="${c === FEATURED_CAT ? "hot" : ""}">${c === FEATURED_CAT ? '<span aria-hidden="true">🔥 </span>' : ""}${esc(catLabel(c))}<span class="n">${fmtNumber(n)}</span></a></li>`;
    }).join("");
    const counts = {};
    VIDEOS.forEach((v) => { counts[v.ch] = (counts[v.ch] || 0) + 1; });
    const top = Object.entries(counts).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]);
    $("#channel-list").innerHTML = top.map(([ch, n]) =>
      `<li><a href="#/ch/${channelSlug(ch)}" data-ch="${esc(ch)}"><span dir="auto">${esc(ch)}</span><span class="n">${fmtNumber(n)}</span></a></li>`).join("");
  }

  function setActive(nav, cat, ch) {
    document.querySelectorAll(".header-nav a").forEach((a) => a.classList.toggle("active", a.dataset.nav === nav));
    document.querySelectorAll("#category-list a").forEach((a) => a.classList.toggle("active", a.dataset.cat === cat));
    document.querySelectorAll("#channel-list a").forEach((a) => a.classList.toggle("active", a.dataset.ch === ch));
  }

  function updateLikedCount() {
    $("#liked-count").textContent = state.liked.size ? fmtNumber(state.liked.size) : "";
  }

  /* ---------- Static text ---------- */
  function applyI18n() {
    const lang = L();
    document.documentElement.lang = lang.locale;
    document.documentElement.dir = lang.dir;
    document.querySelectorAll("[data-i18n]").forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll("[data-i18n-html]").forEach((el) => { el.innerHTML = t(el.dataset.i18nHtml); });
    document.querySelectorAll("[data-i18n-cat]").forEach((el) => { el.textContent = catLabel(el.dataset.i18nCat); });
    document.querySelectorAll("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(",").forEach((pair) => {
        const [attr, key] = pair.split(":");
        el.setAttribute(attr, t(key));
      });
    });
    const options = LANG_ORDER.map((c) => `<option value="${c}" lang="${LANGS[c].locale}">${esc(LANGS[c].name)}</option>`).join("");
    ["#lang-select", "#gate-lang-select"].forEach((sel) => {
      const s = $(sel);
      s.innerHTML = options;
      s.value = state.lang;
      s.setAttribute("aria-label", t("language"));
    });
    applyParodyUI();
    applyTheme();
  }

  function setLang(code) {
    if (!LANGS[code] || code === state.lang) return;
    state.lang = code;
    store.set("uxv-lang", code);
    applyI18n();
    renderSidebar();
    updateLikedCount();
    route({ keepScroll: true });
  }

  /* ---------- Router ---------- */
  function route(opts = {}) {
    const hash = location.hash.replace(/^#\/?/, "");
    const [section, ...rest] = hash.split("/");
    const arg = decodeURIComponent(rest.join("/"));
    closeSidebar();
    if (document.activeElement !== $("#search-input")) $("#search-input").value = section === "search" ? arg : "";

    let docTitle = t("docTitle");
    if (section === "video" && byId[arg]) {
      const v = byId[arg];
      docTitle = `${titleOf(v)} - UXVIDEOS.COM`;
      setActive(null, null, null);
      renderWatch(v);
    } else if (section === "c" && CATS.includes(arg)) {
      docTitle = `${catLabel(arg)} - UXVIDEOS.COM`;
      setActive(arg, arg, null);
      renderList({ title: catLabel(arg), list: VIDEOS.filter((v) => v.c.includes(arg)), activeCat: arg });
    } else if (section === "ch") {
      setActive(null, null, arg);
      docTitle = `${arg} - UXVIDEOS.COM`;
      renderList({ title: t("channelTitle", { x: arg }), list: VIDEOS.filter((v) => v.ch === arg), emptyTitle: t("noChannelTitle"), emptyText: t("noChannelText") });
    } else if (section === "search") {
      setActive(null, null, null);
      docTitle = `${arg} - UXVIDEOS.COM`;
      renderList({ title: t("resultsTitle", { q: arg }), list: search(arg), emptyTitle: t("noResultsTitle"), emptyText: t("noResultsText") });
    } else if (section === "liked") {
      setActive("liked", null, null);
      docTitle = `${t("navLiked")} - UXVIDEOS.COM`;
      renderList({ title: t("navLiked"), list: VIDEOS.filter((v) => state.liked.has(v.id)), emptyTitle: t("likedEmptyTitle"), emptyText: t("likedEmptyText") });
    } else if (section === "best") {
      setActive("best", null, null);
      docTitle = `${t("navBest")} - UXVIDEOS.COM`;
      renderList({ title: t("bestTitle"), list: sortList(VIDEOS, "best"), sortable: false });
    } else if (section === "random") {
      const v = VIDEOS[Math.floor(Math.random() * VIDEOS.length)];
      location.replace(`#/video/${v.id}`);
      return;
    } else {
      setActive("home", null, null);
      renderList({ title: t("hotTitle"), list: VIDEOS.filter((v) => !v.c.includes(FEATURED_CAT)), featured: true });
    }
    document.title = docTitle;
    if (!opts.keepScroll) window.scrollTo(0, 0);
  }

  const norm = (s) => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  function search(q) {
    const terms = norm(q).split(/\s+/).filter(Boolean);
    return VIDEOS.filter((v) => {
      const hay = norm([
        v.t, v.p, v.kw, v.ch, titleOf(v), parodyOf(v), kwOf(v),
        ...v.c.map((c) => `${c} ${catLabel(c)} ${EN.cats[c]}`),
        v.c.includes(FEATURED_CAT) ? "ai ia inteligencia artificial artificial intelligence" : ""
      ].join(" "));
      // match at the start of a word, so "ia" finds "IA" but not "experiência"
      return terms.every((term) => new RegExp(`(^|[^\\p{L}\\p{N}])${term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`, "u").test(hay) || (/[^\x00-\x7f]/.test(term) && hay.includes(term)));
    });
  }

  /* ---------- Interactions ---------- */
  main.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-sort]");
    if (!btn) return;
    state.sort = btn.dataset.sort;
    route({ keepScroll: true });
  });

  // Hover preview: cycle through YouTube frames, like a tube site
  let previewTimer = null;
  main.addEventListener("mouseover", (e) => {
    const card = e.target.closest(".card");
    if (!card || card.contains(e.relatedTarget) || window.matchMedia("(hover: none)").matches) return;
    const img = card.querySelector(".thumb img");
    const bar = card.querySelector(".progress");
    if (!img) return;
    const id = card.dataset.id;
    const frames = ["hq1", "hq2", "hq3"].map((q) => thumb(id, q));
    let i = 0;
    clearInterval(previewTimer);
    previewTimer = setInterval(() => {
      img.src = frames[i % frames.length];
      bar.style.width = `${((i % frames.length) + 1) / frames.length * 100}%`;
      i++;
    }, 700);
    card.addEventListener("mouseleave", function stop() {
      clearInterval(previewTimer);
      img.src = thumb(id);
      bar.style.width = "0";
      card.removeEventListener("mouseleave", stop);
    });
  });

  $("#search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const q = $("#search-input").value.trim();
    location.hash = q ? `#/search/${encodeURIComponent(q)}` : "#/";
  });
  let searchTimer;
  $("#search-input").addEventListener("input", (e) => {
    clearTimeout(searchTimer);
    const q = e.target.value.trim();
    searchTimer = setTimeout(() => {
      if (q.length >= 2) { history.replaceState(null, "", `#/search/${encodeURIComponent(q)}`); route(); }
    }, 300);
  });

  function applyParodyUI() {
    const btn = $("#parody-toggle");
    btn.setAttribute("aria-pressed", state.parody);
    btn.querySelector(".label").textContent = state.parody ? t("parodyOn") : t("parodyOff");
  }
  $("#parody-toggle").addEventListener("click", () => {
    state.parody = !state.parody;
    store.set("uxv-parody", state.parody);
    applyParodyUI();
    route({ keepScroll: true });
    toast(state.parody ? t("toastParodyOn") : t("toastParodyOff"));
  });
  $("#remix-btn").addEventListener("click", () => {
    state.remix = Object.fromEntries(VIDEOS.map((v) => [v.id, Math.random()]));
    state.parody = true;
    store.set("uxv-remix", state.remix);
    store.set("uxv-parody", true);
    applyParodyUI();
    route({ keepScroll: true });
    toast(t("toastRemix"));
  });

  function applyTheme() {
    document.documentElement.dataset.theme = state.theme;
    $('meta[name="theme-color"]').content = state.theme === "dark" ? "#0f0f0f" : "#f4f4f4";
    const label = state.theme === "dark" ? t("themeToLight") : t("themeToDark");
    $("#theme-toggle").setAttribute("aria-label", label);
    $("#theme-toggle").setAttribute("title", label);
  }
  $("#theme-toggle").addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    store.set("uxv-theme", state.theme);
    applyTheme();
  });

  ["#lang-select", "#gate-lang-select"].forEach((sel) => $(sel).addEventListener("change", (e) => setLang(e.target.value)));

  /* Mobile sidebar */
  const sidebar = $("#sidebar"), backdrop = $("#sidebar-backdrop"), menuBtn = $("#menu-toggle");
  function openSidebar() { sidebar.classList.add("open"); backdrop.hidden = false; menuBtn.setAttribute("aria-expanded", "true"); }
  function closeSidebar() { sidebar.classList.remove("open"); backdrop.hidden = true; menuBtn.setAttribute("aria-expanded", "false"); }
  menuBtn.addEventListener("click", () => sidebar.classList.contains("open") ? closeSidebar() : openSidebar());
  backdrop.addEventListener("click", closeSidebar);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeSidebar();
    if (e.key === "/" && !["INPUT", "SELECT"].includes(document.activeElement.tagName)) { e.preventDefault(); $("#search-input").focus(); }
  });

  /* Sticky offsets follow the real header height */
  const header = $(".site-header");
  const syncHeader = () => document.documentElement.style.setProperty("--header-h", header.offsetHeight + "px");
  new ResizeObserver(syncHeader).observe(header);

  /* ---------- Entry dialog ---------- */
  const gate = $("#age-gate");
  function openGate() { if (!gate.open) gate.showModal(); }
  gate.addEventListener("close", () => store.set("uxv-gate-ok", true));
  $("#gate-enter").addEventListener("click", () => gate.close());
  $("#show-disclaimer").addEventListener("click", (e) => { e.preventDefault(); openGate(); });

  /* ---------- Boot ---------- */
  applyI18n();
  renderSidebar();
  updateLikedCount();
  window.addEventListener("hashchange", () => route());
  route();
  if (!store.get("uxv-gate-ok", false)) openGate();
})();
