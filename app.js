/* ======================================================================
   search clone – shared script (index.html + login.html)
   ====================================================================== */
const BRAND = "search"; // site name shown in the logo / copy
const $ = s => document.querySelector(s);
const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { } }
};

/* ---------------------------------------------------------------- data */
const ENGINES = {
    google: ["Google", "https://www.google.com/search?q=%s"],
    duckduckgo: ["DuckDuckGo", "https://duckduckgo.com/?q=%s"],
    ecosia: ["Ecosia", "https://www.ecosia.org/search?q=%s"],
    brave: ["Brave Search", "https://search.brave.com/search?q=%s"]
};
const AIS = {
    chatgpt: ["ChatGPT", "https://chatgpt.com/?q=%s"],
    claude: ["Claude", "https://claude.ai/new?q=%s"],
    perplexity: ["Perplexity", "https://www.perplexity.ai/search?q=%s"],
    t3: ["T3 Chat", "https://t3.chat/new?q=%s"],
    googleai: ["Google AI Mode", "https://www.google.com/search?udm=50&q=%s"]
};
const BANGS = {
    w: ["Wikipedia", "https://en.wikipedia.org/w/index.php?search=%s"],
    yt: ["YouTube", "https://www.youtube.com/results?search_query=%s"],
    gh: ["GitHub", "https://github.com/search?q=%s"],
    g: ["Google", "https://www.google.com/search?q=%s"],
    ddg: ["DuckDuckGo", "https://duckduckgo.com/?q=%s"],
    d: ["DuckDuckGo", "https://duckduckgo.com/?q=%s"],
    b: ["Bing", "https://www.bing.com/search?q=%s"],
    a: ["Amazon", "https://www.amazon.com/s?k=%s"],
    r: ["Reddit", "https://www.reddit.com/search/?q=%s"],
    so: ["Stack Overflow", "https://stackoverflow.com/search?q=%s"],
    mdn: ["MDN", "https://developer.mozilla.org/en-US/search?q=%s"],
    npm: ["npm", "https://www.npmjs.com/search?q=%s"],
    pypi: ["PyPI", "https://pypi.org/search/?q=%s"],
    maps: ["Google Maps", "https://www.google.com/maps/search/%s"],
    i: ["Google Images", "https://www.google.com/search?tbm=isch&q=%s"],
    news: ["Google News", "https://news.google.com/search?q=%s"],
    tr: ["Google Translate", "https://translate.google.com/?sl=auto&tl=en&text=%s&op=translate"],
    x: ["X", "https://x.com/search?q=%s"],
    imdb: ["IMDb", "https://www.imdb.com/find?q=%s"],
    spotify: ["Spotify", "https://open.spotify.com/search/%s"],
    gmail: ["Gmail", "https://mail.google.com/mail/u/0/#search/%s"],
    drive: ["Google Drive", "https://drive.google.com/drive/search?q=%s"],
    ebay: ["eBay", "https://www.ebay.com/sch/i.html?_nkw=%s"],
    wa: ["Wolfram Alpha", "https://www.wolframalpha.com/input?i=%s"],
    tw: ["Twitch", "https://www.twitch.tv/search?term=%s"],
    li: ["LinkedIn", "https://www.linkedin.com/search/results/all/?keywords=%s"],
    hn: ["Hacker News", "https://hn.algolia.com/?q=%s"]
};
const KEY = "search:settings:v1";
const LEGACY_KEY = "hopbar:settings:v1";
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const MAP_IDS = ["auto", "google", "apple", "waze", "citymapper", "osm"];
const validBangUrl = u => typeof u === "string" && /^https:\/\//i.test(u) && /\{query\}|%s/.test(u) && (() => { try { new URL(u.replace(/\{query\}|%s/g, "x")); return true; } catch { return false; } })();
function cleanCustom(src) {
    const out = {};
    if (!src || typeof src !== "object") return out;
    for (const [k, v] of Object.entries(src)) {
        const o = typeof v === "string" ? { n: k, u: v } : v;
        if (/^[a-z0-9]{1,12}$/.test(k) && k !== "ai" && o && validBangUrl(o.u)) out[k] = { n: String(o.n || k), u: o.u };
    }
    return out;
}
function cleanSettings(d, base) {
    const r = Object.assign({}, base);
    if (!d || typeof d !== "object" || Array.isArray(d)) return r;
    if (typeof d.engine === "string" && has(ENGINES, d.engine)) r.engine = d.engine;
    if (typeof d.assistant === "string" && (d.assistant === "off" || has(AIS, d.assistant))) r.assistant = d.assistant;
    if (["system", "light", "dark"].includes(d.theme)) r.theme = d.theme;
    if (["off", "near"].includes(d.location)) r.location = d.location;
    if (MAP_IDS.includes(d.maps)) r.maps = d.maps;
    if (["on", "off"].includes(d.answers)) r.answers = d.answers;
    if (d.custom !== undefined) r.custom = Object.assign({}, r.custom, cleanCustom(d.custom));
    return r;
}
const DEFAULTS = { engine: "google", assistant: "chatgpt", theme: "system", custom: {}, location: "off", maps: "auto", answers: "on" };
const S = cleanSettings(store.get(KEY, store.get(LEGACY_KEY, null)), DEFAULTS);
const save = () => store.set(KEY, S);

/* ------------------------------------------------------------- routing */
const enc = t => encodeURIComponent(String(t).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "\uFFFD"));
const fill = (url, text) => url.replace(/\{query\}|%s/g, () => enc(text));
const originOf = url => new URL(url.replace(/\{query\}|%s/g, "")).origin;
function aiDest(text) {
    const a = AIS[S.assistant] || AIS.chatgpt;
    return { type: "ai", label: a[0], url: text ? fill(a[1], text) : originOf(a[1]) };
}
function resolve(raw) {
    const q = raw.trim();
    if (!q) return null;
    const all = Object.assign(Object.create(null), BANGS);
    for (const [k, v] of Object.entries(S.custom)) all[k] = [v.n || k, v.u];
    const t = q.split(/\s+/), first = t[0], last = t[t.length - 1];
    const name = w => w.slice(1).toLowerCase();
    const known = w => w && w[0] === "!" && (name(w) in all || name(w) === "ai");
    const generic = w => /^![a-z0-9]{2,}$/i.test(w); // any other DuckDuckGo bang
    const idx = known(first) ? 0 : known(last) ? t.length - 1 : -1;
    if (idx > -1) {
        const n = name(t[idx]);
        const rest = t.filter((_, i) => i !== idx).join(" ");
        if (n === "ai") return aiDest(rest);
        const [label, url] = all[n];
        return { type: "bang", tag: "!" + n, label, url: rest ? fill(url, rest) : originOf(url) };
    }
    if (generic(first) || generic(last)) {
        const w = generic(first) ? first : last;
        return { type: "bang", tag: "!" + name(w), label: "DuckDuckGo", url: "https://duckduckgo.com/?q=" + enc(q) };
    }
    if (q.endsWith("?") && S.assistant !== "off") return aiDest(q);
    const [label, url] = ENGINES[S.engine] || ENGINES.google;
    return { type: "search", label, url: fill(url, q) };
}

/* --------------------------------------------------------------- theme */
let resolved = "dark";
function applyTheme() {
    resolved = S.theme === "system" ? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light") : S.theme;
    document.documentElement.setAttribute("data-theme", resolved);
    const tc = document.querySelector('meta[name="theme-color"]');
    if (tc) tc.setAttribute("content", resolved === "dark" ? "#0b0c0d" : "#fbfdfd");
    redrawAll();
}
{
    const mq = matchMedia("(prefers-color-scheme: dark)"), onChange = () => { if (S.theme === "system") applyTheme(); };
    if (mq.addEventListener) mq.addEventListener("change", onChange); else if (mq.addListener) mq.addListener(onChange);
}

/* ============================================================ pixel text
   Headings are drawn into a tiny canvas (1 canvas pixel = u CSS px) with
   Geist Mono, thresholded and scaled up with image-rendering: pixelated.
   ADV = character advance as a fraction of the font size (measured from the original). */
const pxList = new Set();
function renderPx(el) {
    if (!el.dataset.t) el.dataset.t = el.textContent.trim();
    const runs = el._runs || [[el.dataset.t, null]];
    el.replaceChildren();
    runs.forEach(([t, c]) => {
        const s = document.createElement("span");
        if (c === "acc") s.className = "acc";
        s.textContent = t; el.append(s);
    });
    if (!el.closest("h1")) el.setAttribute("aria-label", runs.map(r => r[0]).join(""));
}
function px(el, runs) { if (runs) el._runs = runs; pxList.add(el); renderPx(el); }
function redrawPx() { pxList.forEach(el => { if (el.isConnected) renderPx(el); }); }
function initPx(root) {
    (root || document).querySelectorAll("[data-px]").forEach(el => {
        if (el.hasAttribute("data-brand")) el.textContent = BRAND;
        pxList.add(el); renderPx(el);
    });
}

/* =========================================================== pixel clouds */
const CLOUD = (() => {
    const PAL = {
        dark: ["#08202c", "#0e3b50", "#1b6683", "#3a96b8", "#8dd2e8", "#dcf7ff"],
        light: ["#e6f3f7", "#cfe7ee", "#a6d2e0", "#6fb2cb", "#3a88a8", "#1d5f7c"]
    };
    const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
    const rgb = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
    function hash(x, y, s) { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(s | 0, 1442695041); h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967295; }
    function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
    function fbm(x, y, s, o) { let t = 0, a = .5, n = 0; for (let i = 0; i < (o || 5); i++) { t += a * vn(x, y, s + i); n += a; x = x * 2.07 + 11.3; y = y * 2.07 + 7.1; a *= .5; } return t / n; }
    function billow(x, y, s, o) { let t = 0, a = .5, n = 0; for (let i = 0; i < (o || 5); i++) { t += a * Math.abs(vn(x, y, s + i) * 2 - 1); n += a; x = x * 2.07 + 11.3; y = y * 2.07 + 7.1; a *= .5; } return t / n; }
    const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
    const g = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));
    function dens(x, y, ar, P) {
        const wx = x + .05 * (fbm(x * 2.2 * ar, y * 2.2, 3, 3) - .5), wy = y + .05 * (fbm(x * 2.2 * ar + 9, y * 2.2 + 4, 5, 3) - .5);
        const s = P.shape(wx, wy, ar); if (s <= .01) return 0;
        const n = 1 - billow(wx * P.fx * ar, wy * P.fy, P.seed, 5), m = fbm(wx * P.fx * .6 * ar + 5, wy * P.fy * .6, P.seed + 9, 4);
        return Math.max(0, Math.min(1, (s * 1.55 - .28) + (n - .5) * P.amp + (m - .5) * .30));
    }
    function field(P) {
        if (P.custom) return P.custom;
        return (x, y, ar) => {
            const d = dens(x, y, ar, P), e = .012, lx = .7 * e, ly = -.7 * e;
            const dl = dens(x + lx, y + ly, ar, P);
            const shade = Math.max(-.6, Math.min(1, (d - dl) * 7));
            let v = (d > .08 ? .06 + .11 * d : d * .9) + shade * .21 * Math.min(1, d * 3) + Math.max(0, d - .45) * .09 + (P.boost ? P.boost(x, y, d) : 0);
            v *= (P.fade ? P.fade(x, y) : 1);
            return d <= 0 ? (P.haze ? P.haze(x, y, ar) : 0) : Math.max(0, v);
        };
    }
    function paint(cv, P, px) {
        const w = Math.max(1, Math.ceil(cv.clientWidth / px)), h = Math.max(1, Math.ceil(cv.clientHeight / px));
        if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
        const ctx = cv.getContext("2d"), pal = PAL[resolved].map(rgb), N = pal.length, img = ctx.createImageData(w, h), D = img.data, ar = w / h, f = field(P);
        for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
            const v = f(x / w, y / h, ar); if (v <= .02) continue;
            const sc = Math.min(v, .999) * N; let l = Math.floor(sc); if (sc - l > BAY[(y & 3) * 4 + (x & 3)]) l++; if (l <= 0) continue;
            const c = pal[Math.min(l, N) - 1], k = (y * w + x) * 4; D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = 255;
        }
        ctx.putImageData(img, 0, 0);
    }
    const hero = (big) => ({
        seed: 7, fx: 2.9, fy: 2.9, amp: .6,
        shape: (x, y) => Math.max(
            1.0 * g(x, y, .47, .03, .055, .22), .9 * g(x, y, .50, .12, .075, .13), .85 * g(x, y, .45, .23, .15, .10),
            (big ? 1 : .9) * g(x, y, .09, .30, big ? .2 : .15, big ? .15 : .11), .8 * g(x, y, .15, .41, .12, .07),
            .75 * g(x, y, .03, .21, .08, .10), .7 * g(x, y, .25, .29, .08, .08),
            .25 * g(x, y, .88, .48, .10, .14), .22 * g(x, y, .55, .58, .32, .09)),
        boost: (x, y, d) => d * .46 * g(x, y, .50, .04, .05, .13) * (.4 + .9 * Math.max(0, x - .45) * 6),
        fade: (x, y) => 1 - sm(.55, .92, y),
        haze: (x, y, ar) => { const n = fbm(x * 7 * ar, y * 7, 21, 3); return (n > .55 ? (n - .55) * 1.1 : 0) * g(x, y, .5, .64, .5, .2) * .4; }
    });
    const card = {
        seed: 3, fx: 3.2, fy: 3.2, amp: .6,
        shape: (x, y) => Math.max(.95 * g(x, y, .17, .10, .09, .16), .95 * g(x, y, .22, .28, .10, .14), .95 * g(x, y, .31, .47, .11, .13),
            1.0 * g(x, y, .43, .66, .13, .12), 1.0 * g(x, y, .55, .79, .15, .10), .9 * g(x, y, .75, .90, .20, .08), .25 * g(x, y, .55, .40, .30, .30)),
        boost: (x, y, d) => d * .30 * g(x, y, .5, .72, .12, .12)
    };
    const foot = {
        custom: (x, y, ar) => {
            const n = fbm(x * 3 * ar, y * 6 + 11, 1, 4);
            const ridge = .46 - .2 * x + .06 * (fbm(x * 4, 3, 2, 3) - .5);
            const dens = sm(ridge - .14, ridge + .04, y) * (1 - sm(.5, .6, y));
            let v = dens * (.03 + .34 * n) * (.55 + .8 * x) - .02;
            if (n > .66 && x > .5) v += dens * .12;
            if (y > .70 && y < .86) {
                const row = Math.floor(y * 70), rr = hash(row, 7, 2), run = vn(x * 14 + rr * 40, row * .3, 4);
                v = rr > .45 ? (.09 + .2 * rr) * (run > .3 ? 1 : .15) : 0;
                if (y > .77 && y < .80 && x > .74 && x < .9) v = .5;
            }
            return v;
        }
    };
    return { paint, hero, card, foot };
})();
const clouds = [];
function mountCloud(sel, preset, pxSize) { const cv = typeof sel === "string" ? $(sel) : sel; if (cv) { clouds.push([cv, preset, pxSize]); try { CLOUD.paint(cv, preset, pxSize()); } catch (e) { console.error(e); } } }
const PX = () => innerWidth < 700 ? 4 : 5;
function redrawClouds() { clouds.forEach(([cv, p, s]) => { try { CLOUD.paint(cv, p, s()); } catch (e) { console.error(e); } }); }
function redrawAll() { redrawClouds(); redrawPx(); }
let _rz; addEventListener("resize", () => { clearTimeout(_rz); _rz = setTimeout(redrawAll, 120); });

/* ======================================================= settings page */
const THEMES = [
    { id: "system", name: "System", sub: "Match this device", dot: "linear-gradient(90deg,#0b0e10 50%,#f2f6f7 50%)" },
    { id: "light", name: "Light", sub: "Always light", dot: "#f2f6f7" },
    { id: "dark", name: "Dark", sub: "Always dark", dot: "#0b0e10" }
];
const ENG_SUB = { google: "google.com", duckduckgo: "duckduckgo.com", ecosia: "ecosia.org", brave: "search.brave.com" };
const AI_META = { chatgpt: ["G", "chatgpt.com"], claude: ["C", "claude.ai"], perplexity: ["P", "perplexity.ai"], t3: ["T3", "t3.chat"], googleai: ["AI", "google.com"] };
const LOCS = [{ id: "off", ic: "-", name: "Off", sub: "Places match your words" }, { id: "near", ic: "N", name: "Near me", sub: "Places around you" }];
const MAPS = [
    { id: "auto", ic: "*", name: "Automatic", sub: "Matches your device" }, { id: "google", ic: "G", name: "Google Maps", sub: "google.com" },
    { id: "apple", ic: "A", name: "Apple Maps", sub: "maps.apple.com" }, { id: "waze", ic: "W", name: "Waze", sub: "waze.com" },
    { id: "citymapper", ic: "C", name: "Citymapper", sub: "citymapper.com" }, { id: "osm", ic: "O", name: "OpenStreetMap", sub: "openstreetmap.org" }
];
const FEATURED = [["g", "Google"], ["d", "DuckDuckGo"], ["w", "Wikipedia"], ["yt", "YouTube"], ["gh", "GitHub"], ["npm", "npm"]];

function cards(host, items, cur, pick) {
    host.replaceChildren();
    items.forEach(it => {
        const b = document.createElement("button");
        b.type = "button"; b.className = "opt" + (it.dot ? " sm" : "");
        b.setAttribute("role", "radio"); b.setAttribute("aria-checked", String(it.id === cur));
        const ic = document.createElement("span"); ic.className = "ic"; ic.setAttribute("aria-hidden", "true");
        if (it.dot) { ic.classList.add("dotic"); ic.style.setProperty("--dot", it.dot); } else ic.textContent = it.ic;
        const tx = document.createElement("span"); tx.className = "tx";
        const n = document.createElement("b"); n.textContent = it.name;
        const s = document.createElement("small"); s.textContent = it.sub;
        tx.append(n, s); b.append(ic, tx);
        if (!it.dot) { const rd = document.createElement("span"); rd.className = "rd"; rd.setAttribute("aria-hidden", "true"); b.append(rd); }
        b.addEventListener("click", () => pick(it.id));
        host.append(b);
    });
}
function renderSettings() {
    cards($("#o-theme"), THEMES, S.theme, id => { S.theme = id; save(); applyTheme(); renderSettings(); });
    cards($("#o-engine"), Object.entries(ENGINES).map(([k, v]) => ({ id: k, ic: v[0][0], name: v[0], sub: ENG_SUB[k] })), S.engine,
        id => { S.engine = id; save(); window.drawDest && drawDest(); renderSettings(); });
    cards($("#o-ai"), [...Object.entries(AIS).map(([k, v]) => ({ id: k, ic: AI_META[k][0], name: v[0], sub: AI_META[k][1] })),
    { id: "off", ic: "-", name: "Off", sub: "Questions search as usual" }], S.assistant,
        id => { S.assistant = id; save(); window.drawDest && drawDest(); renderSettings(); });
    cards($("#o-answers"), [{ id: "on", ic: "+", name: "On", sub: "Wikipedia and Wikidata" }, { id: "off", ic: "-", name: "Off", sub: "Nothing sent while typing" }], S.answers,
        id => { S.answers = id; save(); window.refreshAnswers && refreshAnswers(); renderSettings(); });
    cards($("#o-loc"), LOCS, S.location, id => { S.location = id; save(); renderSettings(); });
    cards($("#o-maps"), MAPS, S.maps, id => { S.maps = id; save(); renderSettings(); });
    const h = $("#featured"); h.replaceChildren();
    FEATURED.forEach(([k, n]) => {
        const d = document.createElement("div"); d.className = "bi";
        const t = document.createElement("span"); t.className = "bt"; t.textContent = "!" + k;
        const m = document.createElement("span"); m.className = "nm"; m.textContent = n;
        d.append(t, m); h.append(d);
    });
    const cur = (k, v) => { const n = document.querySelector('[data-cur="' + k + '"]'); if (n) n.textContent = v; };
    cur("theme", (THEMES.find(t => t.id === S.theme) || THEMES[0]).name);
    cur("engine", (ENGINES[S.engine] || ENGINES.google)[0]);
    cur("assistant", S.assistant === "off" ? "Off" : (AIS[S.assistant] || AIS.chatgpt)[0]);
    cur("answers", S.answers === "off" ? "Off" : "On");
    cur("places", S.location === "near" ? "Near me" : "Off");
    cur("maps", (MAPS.find(m => m.id === S.maps) || MAPS[0]).name);
    renderBangs();
}
function renderBangs() {
    const ul = $("#blist"); ul.replaceChildren();
    const cc = document.querySelector('[data-cur="bangs"]'); if (cc) { const n = Object.keys(S.custom).length; cc.textContent = n ? n + " custom" : "No custom"; }
    Object.entries(S.custom).forEach(([k, v]) => {
        const name = typeof v === "string" ? k : (v.n || k);
        const d = document.createElement("div"); d.className = "bi";
        const t = document.createElement("span"); t.className = "bt"; t.textContent = "!" + k;
        const m = document.createElement("span"); m.className = "nm"; m.textContent = name;
        const rm = document.createElement("button"); rm.type = "button"; rm.className = "lnk"; rm.textContent = "Remove"; rm.setAttribute("aria-label", "Remove !" + k);
        rm.addEventListener("click", () => { delete S.custom[k]; save(); renderBangs(); window.drawDest && drawDest(); });
        d.append(t, m, rm); ul.append(d);
    });
}
function baseUrl() { return location.href.split(/[?#]/)[0].replace(/[^/]*$/, "index.html"); }
async function detectBrowser() {
    const ua = navigator.userAgent;
    try { if (navigator.brave && await navigator.brave.isBrave()) return "Brave"; } catch { }
    if (/Edg\//.test(ua)) return "Edge"; if (/OPR\//.test(ua)) return "Opera"; if (/Firefox\//.test(ua)) return "Firefox";
    if (/Chrome\//.test(ua)) return "Chrome"; if (/Safari\//.test(ua)) return "Safari"; return "Browser";
}
const SITE = "Next to Site search, choose Add. Name it {b}, use {b} as the shortcut, and paste your search URL.";
const MAKE = "Open the \u22EE menu next to {b} and choose Make default.";
const GUIDE = {
    Brave: { url: "brave://settings/searchEngines", s2: SITE, s3: MAKE },
    Chrome: { url: "chrome://settings/searchEngines", s2: SITE, s3: MAKE },
    Edge: { url: "edge://settings/searchEngines", s2: "Choose Add. Name it {b}, use {b} as the shortcut, and paste your search URL.", s3: "Open the \u2026 menu next to {b} and choose Make default." },
    Opera: { url: "opera://settings/searchEngines", s2: SITE, s3: MAKE },
    Firefox: { url: "about:preferences#search", s2: "Under Search Shortcuts, choose Add. Name it {b} and paste your search URL.", s3: "Pick {b} as the default search engine at the top of the page." }
};
async function writeClipboard(text) {
    try { await navigator.clipboard.writeText(text); return true; } catch { }
    const t = document.createElement("textarea");
    t.value = text; t.setAttribute("readonly", ""); t.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(t); t.select();
    let ok = false;
    try { ok = document.execCommand("copy"); } catch { }
    t.remove();
    return ok;
}
async function copyTxt(text, btn, done) {
    const ok = await writeClipboard(text);
    const old = btn.dataset.old || btn.textContent; btn.dataset.old = old;
    btn.textContent = ok ? done : "Copy failed";
    clearTimeout(btn._t); btn._t = setTimeout(() => btn.textContent = old, 1500);
}
async function renderBrowser() {
    const b = await detectBrowser(), g = GUIDE[b], me = BRAND.toLowerCase();
    $("#bbadge").textContent = b; $("#surl").textContent = baseUrl() + "?q=%s";
    const host = $("#bsteps"); host.replaceChildren();
    if (!g) {
        const p = document.createElement("p"); p.className = "sd"; p.style.margin = "0";
        p.textContent = b === "Safari" ? "Safari only allows its built-in search engines, so " + me + " can\u2019t be set as the default there." : "Open your browser\u2019s search engine settings, add a custom engine and paste your search URL.";
        host.append(p); return;
    }
    const ol = document.createElement("ol"); ol.className = "steps";
    const step = (n, text, extra) => {
        const li = document.createElement("li"), c = document.createElement("span"), t = document.createElement("div");
        c.className = "n"; c.textContent = n; t.className = "st"; t.append(text); if (extra) t.append(extra);
        li.append(c, t); ol.append(li);
    };
    const cmd = document.createElement("div"); cmd.className = "cmd";
    const cc = document.createElement("span"); cc.textContent = g.url;
    const cb = document.createElement("button"); cb.type = "button"; cb.className = "lnk"; cb.textContent = "Copy";
    cb.addEventListener("click", () => copyTxt(g.url, cb, "Copied")); cmd.append(cc, cb);
    step(1, "Paste this into your address bar to open search engine settings.", cmd);
    step(2, g.s2.replaceAll("{b}", me)); step(3, g.s3.replaceAll("{b}", me));
    host.append(ol);
}
function initSpy() {
    const side = $(".side"); if (!side) return;
    const links = [...side.querySelectorAll("a")], map = new Map(links.map(l => [l.getAttribute("href").slice(1), l]));
    const secs = [...map.keys()].map(id => document.getElementById(id)).filter(Boolean);
    let last = null;
    const upd = () => {
        let cur = secs[0];
        secs.forEach(s => { if (s.getBoundingClientRect().top <= 150) cur = s; });
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) cur = secs[secs.length - 1];
        if (!cur || cur.id === last) return;
        last = cur.id;
        links.forEach(l => l.classList.toggle("on", l === map.get(cur.id)));
        const l = map.get(cur.id);
        if (side.scrollWidth > side.clientWidth) side.scrollTo({ left: l.offsetLeft - side.clientWidth / 2 + l.clientWidth / 2, behavior: "smooth" });
    };
    addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd); upd();
}
function initSettings() {
    document.querySelectorAll(".bn").forEach(n => n.textContent = BRAND);
    $("#copy").addEventListener("click", () => copyTxt($("#surl").textContent, $("#copy"), "Copied"));
    const BMSG = "Use {query} where the search terms belong.";
    ["#bn", "#bname", "#bu"].forEach(i => $(i).addEventListener("input", () => $("#bmsg").textContent = BMSG));
    $("#badd").addEventListener("click", () => {
        const n = $("#bn").value.trim().replace(/^!/, "").toLowerCase(), nm = $("#bname").value.trim() || n, u = $("#bu").value.trim(), m = $("#bmsg");
        if (!/^[a-z0-9]{1,12}$/.test(n)) { m.textContent = "Shortcuts use 1 to 12 letters or numbers."; return; }
        if (n === "ai") { m.textContent = "!ai is reserved for asking AI."; return; }
        if (!/^https:\/\//i.test(u) || !/\{query\}|%s/.test(u)) { m.textContent = "The URL must start with https:// and include {query}."; return; }
        if (!validBangUrl(u)) { m.textContent = "That URL is not valid."; return; }
        S.custom[n] = { n: nm, u }; save(); renderBangs();
        $("#bn").value = ""; $("#bname").value = ""; $("#bu").value = ""; m.textContent = "Added !" + n + ".";
    });
    $("#exp").addEventListener("click", () => { $("#bk").value = JSON.stringify(S); $("#kmsg").textContent = "Copy this text and import it on another device."; });
    $("#imp").addEventListener("click", () => {
        let d;
        try { d = JSON.parse($("#bk").value); } catch { d = null; }
        if (!d || typeof d !== "object" || Array.isArray(d)) { $("#kmsg").textContent = "That text is not a valid export."; return; }
        Object.assign(S, cleanSettings(d, S));
        save(); applyTheme(); renderSettings(); $("#kmsg").textContent = "Settings imported.";
    });
    renderSettings(); renderBrowser();
    $("#host").textContent = location.hostname || BRAND.toLowerCase();
    mountCloud("#headCloud", CLOUD.card, PX);
    mountCloud("#footCloud", CLOUD.foot, PX);
    initSpy();
    // layout shifts after rendering, so jump to the requested section again
    const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (el) el.scrollIntoView({ block: "start" });
}

const ARR = '<svg aria-hidden="true" viewBox="0 0 20 20" width="12" height="12" fill="none"><path d="M5 4v6a2 2 0 0 0 2 2h8m-3-3 3 3-3 3" stroke="currentColor" stroke-width="1.7"/></svg>';
function pill(verb, label, tag) {
    const s = document.createElement("span"); s.className = "pill"; s.insertAdjacentHTML("beforeend", ARR);
    s.append(document.createTextNode((verb ? verb + " " : "") + label));
    if (tag) { const v = document.createElement("span"); v.className = "vs"; const g = document.createElement("span"); g.textContent = tag; s.append(v, g); }
    return s;
}

/* ================================================================ home */
function initHome() {
    const q = $("#q"), dest = $("#dest"), chip = $("#chip"), menu = $("#menu");
    window.drawDest = function () {
        const n = (ENGINES[S.engine] || ENGINES.google)[0];
        $("#chiplabel").textContent = n; $("#chipmark").textContent = n[0];
        const r = resolve(q.value);
        if (!r) { const a = document.createElement("a"); a.className = "how"; a.href = "info.html#tips"; a.textContent = "! How bangs work"; dest.replaceChildren(a); return; }
        dest.replaceChildren(pill(r.type === "ai" ? "Ask" : r.type === "bang" ? "Go to" : "Search with", r.label, r.tag || (r.type === "ai" ? "?" : "")));
    };
    const answers = window.initAnswers && initAnswers({
        input: q,
        card: $("#ans"),
        enabled: () => S.answers !== "off",
        isPlain: v => { const r = resolve(v); return !!r && r.type === "search"; }
    });
    window.refreshAnswers = answers ? answers.refresh : null;
    const baseDraw = window.drawDest;
    window.drawDest = function () { baseDraw(); window.refreshAnswers && refreshAnswers(); };
    const closeMenu = () => { menu.hidden = true; chip.setAttribute("aria-expanded", "false"); };
    chip.addEventListener("click", e => {
        e.stopPropagation(); if (!menu.hidden) return closeMenu();
        menu.replaceChildren();
        Object.entries(ENGINES).forEach(([k, v]) => {
            const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "menuitemradio"); b.setAttribute("aria-checked", String(k === S.engine)); b.textContent = v[0];
            b.addEventListener("click", () => { S.engine = k; save(); closeMenu(); drawDest(); q.focus(); }); menu.append(b);
        });
        menu.hidden = false; chip.setAttribute("aria-expanded", "true");
        const sel = menu.querySelector('[aria-checked="true"]') || menu.querySelector("button"); if (sel) sel.focus();
    });
    menu.addEventListener("keydown", e => {
        const items = [...menu.querySelectorAll("button")], i = items.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
        else if (e.key === "Home") { e.preventDefault(); items[0].focus(); }
        else if (e.key === "End") { e.preventDefault(); items[items.length - 1].focus(); }
        else if (e.key === "Escape") { e.stopPropagation(); closeMenu(); chip.focus(); }
        else if (e.key === "Tab") closeMenu();
    });
    document.addEventListener("click", e => { if (!menu.contains(e.target)) closeMenu(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
    const go = () => {
        if (q.value.trim().toLowerCase() === "!down") { q.value = ""; drawDest(); location.href = "info.html"; return; }
        const r = resolve(q.value); if (r) location.href = r.url; else q.focus();
    };
    q.addEventListener("input", drawDest);
    q.addEventListener("keydown", e => {
        if (e.isComposing || e.keyCode === 229) return;
        if (e.key === "Enter") go();
        if (e.key === "Escape") { q.value = ""; drawDest(); }
    });
    addEventListener("pageshow", drawDest);
    $("#go").addEventListener("click", go);


    // headline: line 2 rotates
    const L2 = $("#l2");
    const LINES = [[["Anywhere you want to go.", null]], [["!gh", "acc"], [" lands on GitHub.", null]], [["!yt", "acc"], [" lands on YouTube.", null]], [["!w", "acc"], [" lands on Wikipedia.", null]]];
    px($("#l1")); px(L2, LINES[0]);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
        let i = 0;
        setInterval(() => {
            L2.classList.add("out");
            setTimeout(() => { i = (i + 1) % LINES.length; px(L2, LINES[i]); L2.classList.remove("out"); }, 380);
        }, 3800);
    }
    mountCloud("#heroCloud", CLOUD.hero(false), PX);
    drawDest();
    const tried = new URLSearchParams(location.search).get("try");
    if (tried && tried.trim()) {
        q.value = tried.slice(0, 200);
        drawDest();
        q.focus();
        history.replaceState(null, "", location.pathname + location.hash);
    }
}

/* ================================================================ info (bangs, faq, sync) */
function initInfo() {
    [["!w quiet quitting", "Wikipedia", "!w"], ["ambient focus !yt", "YouTube", "!yt"], ["tanstack router !gh", "GitHub", "!gh"]].forEach(([text, site, tag]) => {
        const b = document.createElement("button"); b.type = "button"; b.className = "tip"; b.setAttribute("aria-label", text + " \u2014 try this search");
        const l = document.createElement("span"); l.className = "tq"; l.textContent = text;
        const f = document.createElement("span"); f.className = "tf";
        const a = document.createElement("span"); a.className = "ta"; a.setAttribute("aria-hidden", "true");
        a.innerHTML = '<svg viewBox="0 0 20 20" width="15" height="15" fill="none"><path d="M4 10h11M11 6l4 4-4 4" stroke="currentColor" stroke-width="1.4"/></svg>';
        f.append(pill("", site, tag), a); b.append(l, f);
        b.addEventListener("click", () => { location.href = "index.html?try=" + encodeURIComponent(text); });
        $("#examples").append(b);
    });
    $("#host").textContent = location.hostname || BRAND.toLowerCase();
    const pop = $("#popular");
    if (pop) ["g", "d", "w", "yt", "gh", "r", "so", "mdn", "npm", "a", "maps", "news", "tr", "imdb", "spotify", "hn"].forEach(k => {
        const d = document.createElement("div"); d.className = "bi";
        const t = document.createElement("span"); t.className = "bt"; t.textContent = "!" + k;
        const m = document.createElement("span"); m.className = "nm"; m.textContent = BANGS[k][0];
        d.append(t, m); pop.append(d);
    });
    mountCloud("#headCloud", CLOUD.card, PX);
    mountCloud("#footCloud", CLOUD.foot, PX);
    initSpy();
}

/* =============================================================== login */
function initLogin() {
    mountCloud("#bgCloud", CLOUD.card, PX);
    let mode = "create";
    const t = $("#ltitle"), sub = $("#lsub"), btn = $("#lbtn"), alt = $("#lalt"), nameRow = $("#namerow"), msg = $("#lmsg");
    const tabs = { create: $("#tab-create"), signin: $("#tab-signin") };
    function setMode(m) {
        mode = m; msg.textContent = "";
        const c = m === "create";
        px(t, [[c ? "Create your account" : "Welcome back", null]]);
        sub.textContent = c ? "Optional. Sync your setup across browsers and devices." : "Sign in to sync your setup across browsers and devices.";
        btn.textContent = c ? "Create account" : "Sign in";
        nameRow.hidden = !c; $("#lname").required = c;
        $("#lpass").autocomplete = c ? "new-password" : "current-password";
        document.title = (c ? "Create your account" : "Sign in") + " \u2014 " + BRAND;
        Object.entries(tabs).forEach(([k, b]) => { b.setAttribute("aria-selected", String(k === m)); b.classList.toggle("on", k === m); });
        alt.replaceChildren(document.createTextNode(c ? "Already have an account? " : "New here? "));
        const b = document.createElement("button"); b.type = "button"; b.textContent = c ? "Sign in" : "Create account";
        b.addEventListener("click", () => setMode(c ? "signin" : "create")); alt.append(b);
    }
    tabs.create.addEventListener("click", () => setMode("create"));
    tabs.signin.addEventListener("click", () => setMode("signin"));
    setMode(location.hash === "#signin" ? "signin" : "create");
    const pw = $("#lpass"), tg = $("#ptoggle");
    tg.addEventListener("click", () => {
        const show = pw.type === "password"; pw.type = show ? "text" : "password";
        tg.setAttribute("aria-pressed", String(show)); tg.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });
    $("#lform").addEventListener("submit", e => {
        e.preventDefault();
        if (mode === "create" && !$("#lname").value.trim()) { msg.textContent = "Please enter your name."; return; }
        if (!/^\S+@\S+\.\S+$/.test($("#lemail").value.trim())) { msg.textContent = "Enter a valid email address."; return; }
        if (pw.value.length < 8) { msg.textContent = "Use at least 8 characters for your password."; return; }
        msg.textContent = "Accounts aren\u2019t connected to a server yet, so nothing was sent.";
    });
}

/* ================================================================ boot */
function boot() {
    document.querySelectorAll("[data-brand]:not([data-px])").forEach(n => n.textContent = BRAND);
    applyTheme();
    initPx();
    if ($("#heroCloud")) initHome();
    if ($("#bgCloud")) initLogin();
    if (document.body.classList.contains("page-info")) initInfo();
    if (document.body.classList.contains("page-settings")) initSettings();
    const p = new URLSearchParams(location.search);
    if ($("#heroCloud") && p.has("q") && p.get("q").trim()) { const r = resolve(p.get("q")); if (r) location.replace(r.url); }
    else if (p.has("settings") && !document.body.classList.contains("page-settings")) { const v = p.get("settings"); location.replace("settings.html" + (["engine", "assistant", "answers", "bangs", "browser-default", "backup", "theme"].includes(v) ? "#" + v : "")); }
}
// start right away: headings are real text now, so there is no need to wait for fonts
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();