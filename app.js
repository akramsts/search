const BRAND = "search";
const KEY = "search:settings:v1";
const LEGACY_KEY = "hopbar:settings:v1";
const TOKEN_TEST = /\{query\}|%s/;
const TOKEN_ALL = /\{query\}|%s/g;

const DEFAULTS = { engine: "google", assistant: "chatgpt", theme: "system", custom: {}, location: "off", maps: "auto", answers: "on" };
const MAP_IDS = ["auto", "google", "apple", "waze", "citymapper", "osm"];

const ENGINES = {
    google: ["Google", "https://www.google.com/search?q=%s"],
    duckduckgo: ["DuckDuckGo", "https://duckduckgo.com/?q=%s"],
    ecosia: ["Ecosia", "https://www.ecosia.org/search?q=%s"],
    brave: ["Brave Search", "https://search.brave.com/search?q=%s"],
    bing: ["Bing", "https://www.bing.com/search?q=%s"],
    startpage: ["Startpage", "https://www.startpage.com/sp/search?query=%s"],
    yahoo: ["Yahoo", "https://search.yahoo.com/search?p=%s"],
    qwant: ["Qwant", "https://www.qwant.com/?q=%s"]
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

const BANG_ALIASES = {
    wiki: "w", wikipedia: "w",
    youtube: "yt",
    github: "gh",
    reddit: "r",
    stackoverflow: "so",
    amazon: "a",
    googlemaps: "maps",
    images: "i", img: "i",
    googlenews: "news",
    translate: "tr",
    twitter: "x",
    pip: "pypi",
    wolfram: "wa", wolframalpha: "wa",
    twitch: "tw",
    linkedin: "li",
    hackernews: "hn",
    google_drive: "drive", gdrive: "drive"
};
for (const [alias, target] of Object.entries(BANG_ALIASES)) BANGS[alias] = BANGS[target];

const POPULAR_BANGS = ["w", "yt", "gh", "r", "so", "mdn", "npm", "a", "maps", "news", "tr", "imdb", "spotify", "hn", "x", "li"];
const FEATURED_BANGS = [["w", "Wikipedia"], ["yt", "YouTube"], ["gh", "GitHub"], ["r", "Reddit"], ["so", "Stack Overflow"], ["npm", "npm"]];
const EXAMPLES = [["!w quiet quitting", "Wikipedia", "!w"], ["ambient focus !yt", "YouTube", "!yt"], ["tanstack router !gh", "GitHub", "!gh"]];

const THEMES = [
    { id: "system", name: "System", sub: "Match this device", dot: "linear-gradient(90deg,#0b0e10 50%,#f2f6f7 50%)" },
    { id: "light", name: "Light", sub: "Always light", dot: "#f2f6f7" },
    { id: "dark", name: "Dark", sub: "Always dark", dot: "#0b0e10" }
];
const ENGINE_SITES = { google: "google.com", duckduckgo: "duckduckgo.com", ecosia: "ecosia.org", brave: "search.brave.com", bing: "bing.com", startpage: "startpage.com", yahoo: "search.yahoo.com", qwant: "qwant.com" };
const AI_META = { chatgpt: ["G", "chatgpt.com"], claude: ["C", "claude.ai"], perplexity: ["P", "perplexity.ai"], t3: ["T3", "t3.chat"], googleai: ["AI", "google.com"] };
const LOCATIONS = [
    { id: "off", ic: "-", name: "Off", sub: "Places match your words" },
    { id: "near", ic: "N", name: "Near me", sub: "Places around you" }
];
const MAPS = [
    { id: "auto", ic: "*", name: "Automatic", sub: "Matches your device" },
    { id: "google", ic: "G", name: "Google Maps", sub: "google.com" },
    { id: "apple", ic: "A", name: "Apple Maps", sub: "maps.apple.com" },
    { id: "waze", ic: "W", name: "Waze", sub: "waze.com" },
    { id: "citymapper", ic: "C", name: "Citymapper", sub: "citymapper.com" },
    { id: "osm", ic: "O", name: "OpenStreetMap", sub: "openstreetmap.org" }
];
const SETTINGS_SECTIONS = ["engine", "assistant", "answers", "bangs", "browser-default", "backup", "theme"];

const SITE_STEP = "Next to Site search, choose Add. Name it {b}, use {b} as the shortcut, and paste your search URL.";
const MAKE_DEFAULT_STEP = "Open the \u22EE menu next to {b} and choose Make default.";
const BROWSER_GUIDE = {
    Brave: { url: "brave://settings/searchEngines", s2: SITE_STEP, s3: MAKE_DEFAULT_STEP },
    Chrome: { url: "chrome://settings/searchEngines", s2: SITE_STEP, s3: MAKE_DEFAULT_STEP },
    Edge: {
        url: "edge://settings/searchEngines",
        s2: "Choose Add. Name it {b}, use {b} as the shortcut, and paste your search URL.",
        s3: "Open the \u2026 menu next to {b} and choose Make default."
    },
    Opera: { url: "opera://settings/searchEngines", s2: SITE_STEP, s3: MAKE_DEFAULT_STEP },
    Firefox: {
        url: "about:preferences#search",
        s2: "Under Search Shortcuts, choose Add. Name it {b} and paste your search URL.",
        s3: "Pick {b} as the default search engine at the top of the page."
    }
};

const $ = selector => document.querySelector(selector);
const has = (object, key) => Object.prototype.hasOwnProperty.call(object, key);

function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
}

const store = {
    get(key, fallback) {
        try {
            const value = localStorage.getItem(key);
            return value == null ? fallback : JSON.parse(value);
        } catch {
            return fallback;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch { }
    }
};

function validBangUrl(url) {
    if (typeof url !== "string" || !/^https:\/\//i.test(url) || !TOKEN_TEST.test(url)) return false;
    try {
        new URL(url.replace(TOKEN_ALL, "x"));
        return true;
    } catch {
        return false;
    }
}

function cleanCustom(source) {
    const out = {};
    if (!source || typeof source !== "object") return out;
    for (const [key, value] of Object.entries(source)) {
        const bang = typeof value === "string" ? { n: key, u: value } : value;
        if (/^[a-z0-9]{1,12}$/.test(key) && key !== "ai" && bang && validBangUrl(bang.u)) {
            out[key] = { n: String(bang.n || key), u: bang.u };
        }
    }
    return out;
}

function cleanSettings(data, base) {
    const result = Object.assign({}, base);
    if (!data || typeof data !== "object" || Array.isArray(data)) return result;
    if (typeof data.engine === "string" && has(ENGINES, data.engine)) result.engine = data.engine;
    if (typeof data.assistant === "string" && (data.assistant === "off" || has(AIS, data.assistant))) result.assistant = data.assistant;
    if (["system", "light", "dark"].includes(data.theme)) result.theme = data.theme;
    if (["off", "near"].includes(data.location)) result.location = data.location;
    if (MAP_IDS.includes(data.maps)) result.maps = data.maps;
    if (["on", "off"].includes(data.answers)) result.answers = data.answers;
    if (data.custom !== undefined) result.custom = Object.assign({}, result.custom, cleanCustom(data.custom));
    return result;
}

const settings = cleanSettings(store.get(KEY, store.get(LEGACY_KEY, null)), DEFAULTS);
const save = () => store.set(KEY, settings);

const encode = text => encodeURIComponent(String(text).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "\uFFFD"));
const fill = (url, text) => url.replace(TOKEN_ALL, () => encode(text));
const originOf = url => new URL(url.replace(TOKEN_ALL, "")).origin;

function aiDestination(text) {
    const [label, url] = AIS[settings.assistant] || AIS.chatgpt;
    return { type: "ai", label, url: text ? fill(url, text) : originOf(url) };
}

function resolve(raw) {
    const query = raw.trim().replace(/\s*\n\s*/g, " ");
    if (!query) return null;

    const bangs = Object.assign(Object.create(null), BANGS);
    for (const [key, bang] of Object.entries(settings.custom)) bangs[key] = [bang.n, bang.u];

    const words = query.split(/\s+/);
    const first = words[0];
    const last = words[words.length - 1];
    const bangName = word => word.slice(1).toLowerCase();
    const isKnown = word => word.startsWith("!") && (bangName(word) in bangs || bangName(word) === "ai");
    const isGeneric = word => /^![a-z0-9]{2,}$/i.test(word);

    const index = isKnown(first) ? 0 : isKnown(last) ? words.length - 1 : -1;
    if (index > -1) {
        const name = bangName(words[index]);
        const rest = words.filter((_, i) => i !== index).join(" ");
        if (name === "ai") return aiDestination(rest);
        const [label, url] = bangs[name];
        return { type: "bang", tag: "!" + name, label, url: rest ? fill(url, rest) : originOf(url) };
    }

    if (isGeneric(first) || isGeneric(last)) {
        const word = isGeneric(first) ? first : last;
        return { type: "bang", tag: "!" + bangName(word), label: "DuckDuckGo", url: "https://duckduckgo.com/?q=" + encode(query) };
    }

    if (query.endsWith("?") && settings.assistant !== "off") return aiDestination(query);

    const [label, url] = ENGINES[settings.engine];
    return { type: "search", label, url: fill(url, query) };
}

let currentTheme = "dark";
const darkQuery = matchMedia("(prefers-color-scheme: dark)");

function applyTheme() {
    currentTheme = settings.theme === "system" ? (darkQuery.matches ? "dark" : "light") : settings.theme;
    document.documentElement.setAttribute("data-theme", currentTheme);
    $('meta[name="theme-color"]').setAttribute("content", currentTheme === "dark" ? "#0b0c0d" : "#f1f6f7");
    redrawAll();
}

darkQuery.addEventListener("change", () => {
    if (settings.theme === "system") applyTheme();
});

const CLOUD_PALETTE = {
    dark: ["#08202c", "#0e3b50", "#1b6683", "#3a96b8", "#8dd2e8", "#dcf7ff"],
    light: ["#d8ebf2", "#bcdce8", "#93c4d7", "#5ea3c0", "#2f7c9e", "#175673"]
};
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);

const hexToRgb = hex => [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
const smoothstep = (a, b, x) => {
    const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
    return t * t * (3 - 2 * t);
};
const gauss = (x, y, cx, cy, sx, sy) => Math.exp(-(((x - cx) / sx) ** 2 + ((y - cy) / sy) ** 2));

function hash(x, y, seed) {
    let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) + Math.imul(seed | 0, 1442695041);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

function valueNoise(x, y, seed) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

function layeredNoise(x, y, seed, octaves, shape) {
    let total = 0, amplitude = .5, norm = 0;
    for (let i = 0; i < octaves; i++) {
        total += amplitude * shape(valueNoise(x, y, seed + i));
        norm += amplitude;
        x = x * 2.07 + 11.3;
        y = y * 2.07 + 7.1;
        amplitude *= .5;
    }
    return total / norm;
}

const fbm = (x, y, seed, octaves = 5) => layeredNoise(x, y, seed, octaves, n => n);
const billow = (x, y, seed, octaves = 5) => layeredNoise(x, y, seed, octaves, n => Math.abs(n * 2 - 1));

function density(x, y, aspect, preset) {
    const wx = x + .05 * (fbm(x * 2.2 * aspect, y * 2.2, 3, 3) - .5);
    const wy = y + .05 * (fbm(x * 2.2 * aspect + 9, y * 2.2 + 4, 5, 3) - .5);
    const shape = preset.shape(wx, wy);
    if (shape <= .01) return 0;
    const n = 1 - billow(wx * preset.fx * aspect, wy * preset.fy, preset.seed, 5);
    const m = fbm(wx * preset.fx * .6 * aspect + 5, wy * preset.fy * .6, preset.seed + 9, 4);
    return Math.max(0, Math.min(1, (shape * 1.55 - .28) + (n - .5) * preset.amp + (m - .5) * .30));
}

function cloudField(preset) {
    if (preset.custom) return preset.custom;
    const step = .012, lx = .7 * step, ly = -.7 * step;
    return (x, y, aspect) => {
        const d = density(x, y, aspect, preset);
        const lit = density(x + lx, y + ly, aspect, preset);
        const shade = Math.max(-.6, Math.min(1, (d - lit) * 7));
        let v = (d > .08 ? .06 + .11 * d : d * .9) + shade * .21 * Math.min(1, d * 3) + Math.max(0, d - .45) * .09 + (preset.boost ? preset.boost(x, y, d) : 0);
        v *= preset.fade ? preset.fade(x, y) : 1;
        return d <= 0 ? (preset.haze ? preset.haze(x, y, aspect) : 0) : Math.max(0, v);
    };
}

function paintCloud(canvas, preset, pixel) {
    const w = Math.max(1, Math.ceil(canvas.clientWidth / pixel));
    const h = Math.max(1, Math.ceil(canvas.clientHeight / pixel));
    if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
    }
    const ctx = canvas.getContext("2d");
    const palette = CLOUD_PALETTE[currentTheme].map(hexToRgb);
    const levels = palette.length;
    const image = ctx.createImageData(w, h);
    const data = image.data;
    const aspect = w / h;
    const field = cloudField(preset);
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            const v = field(x / w, y / h, aspect);
            if (v <= .02) continue;
            const scaled = Math.min(v, .999) * levels;
            let level = Math.floor(scaled);
            if (scaled - level > BAYER[(y & 3) * 4 + (x & 3)]) level++;
            if (level <= 0) continue;
            const color = palette[Math.min(level, levels) - 1];
            const k = (y * w + x) * 4;
            data[k] = color[0];
            data[k + 1] = color[1];
            data[k + 2] = color[2];
            data[k + 3] = 255;
        }
    }
    ctx.putImageData(image, 0, 0);
}

const CLOUD_PRESETS = {
    hero: {
        seed: 7, fx: 2.9, fy: 2.9, amp: .6,
        shape: (x, y) => Math.max(
            1.0 * gauss(x, y, .47, .03, .055, .22),
            .9 * gauss(x, y, .50, .12, .075, .13),
            .85 * gauss(x, y, .45, .23, .15, .10),
            .9 * gauss(x, y, .09, .30, .15, .11),
            .8 * gauss(x, y, .15, .41, .12, .07),
            .75 * gauss(x, y, .03, .21, .08, .10),
            .7 * gauss(x, y, .25, .29, .08, .08),
            .25 * gauss(x, y, .88, .48, .10, .14),
            .22 * gauss(x, y, .55, .58, .32, .09)
        ),
        boost: (x, y, d) => d * .46 * gauss(x, y, .50, .04, .05, .13) * (.4 + .9 * Math.max(0, x - .45) * 6),
        fade: (x, y) => 1 - smoothstep(.55, .92, y),
        haze: (x, y, aspect) => {
            const n = fbm(x * 7 * aspect, y * 7, 21, 3);
            return (n > .55 ? (n - .55) * 1.1 : 0) * gauss(x, y, .5, .64, .5, .2) * .4;
        }
    },
    card: {
        seed: 3, fx: 3.2, fy: 3.2, amp: .6,
        shape: (x, y) => Math.max(
            .95 * gauss(x, y, .17, .10, .09, .16),
            .95 * gauss(x, y, .22, .28, .10, .14),
            .95 * gauss(x, y, .31, .47, .11, .13),
            1.0 * gauss(x, y, .43, .66, .13, .12),
            1.0 * gauss(x, y, .55, .79, .15, .10),
            .9 * gauss(x, y, .75, .90, .20, .08),
            .25 * gauss(x, y, .55, .40, .30, .30)
        ),
        boost: (x, y, d) => d * .30 * gauss(x, y, .5, .72, .12, .12)
    },
    foot: {
        custom: (x, y, aspect) => {
            const n = fbm(x * 3 * aspect, y * 6 + 11, 1, 4);
            const ridge = .46 - .2 * x + .06 * (fbm(x * 4, 3, 2, 3) - .5);
            const band = smoothstep(ridge - .14, ridge + .04, y) * (1 - smoothstep(.5, .6, y));
            let v = band * (.03 + .34 * n) * (.55 + .8 * x) - .02;
            if (n > .66 && x > .5) v += band * .12;
            if (y > .70 && y < .86) {
                const row = Math.floor(y * 70);
                const rowSeed = hash(row, 7, 2);
                const run = valueNoise(x * 14 + rowSeed * 40, row * .3, 4);
                v = rowSeed > .45 ? (.09 + .2 * rowSeed) * (run > .3 ? 1 : .15) : 0;
                if (y > .77 && y < .80 && x > .74 && x < .9) v = .5;
            }
            return v;
        }
    }
};

const cloudCanvases = [];
const pixelSize = () => innerWidth < 700 ? 4 : 5;

function drawCloud(canvas, preset) {
    try {
        paintCloud(canvas, preset, pixelSize());
    } catch (error) {
        console.error(error);
    }
}

function mountCloud(selector, preset) {
    const canvas = $(selector);
    cloudCanvases.push([canvas, preset]);
    drawCloud(canvas, preset);
}

function redrawAll() {
    cloudCanvases.forEach(([canvas, preset]) => drawCloud(canvas, preset));
}

let resizeTimer;
addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(redrawAll, 120);
});

function icon(name) {
    const node = make("span", "i i-" + name);
    node.setAttribute("aria-hidden", "true");
    return node;
}

function pill(verb, label, tag) {
    const node = make("span", "pill");
    node.append(icon("corner-arrow"));
    node.append(document.createTextNode((verb ? verb + " " : "") + label));
    if (tag) node.append(make("span", "vs"), make("span", null, tag));
    return node;
}

function bangRow(tag, name, action) {
    const row = make("div", "bi");
    row.append(make("span", "bt", "!" + tag), make("span", "nm", name));
    if (action) row.append(action);
    return row;
}

async function writeClipboard(text) {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch { }
    const field = document.createElement("textarea");
    field.value = text;
    field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0";
    document.body.append(field);
    field.select();
    let ok = false;
    try {
        ok = document.execCommand("copy");
    } catch { }
    field.remove();
    return ok;
}

async function copyText(text, button, doneLabel) {
    const ok = await writeClipboard(text);
    const original = button.dataset.old || button.textContent;
    button.dataset.old = original;
    button.textContent = ok ? doneLabel : "Copy failed";
    clearTimeout(button._t);
    button._t = setTimeout(() => { button.textContent = original; }, 1500);
}

function initSpy() {
    const side = $(".side");
    const links = [...side.querySelectorAll("a")];
    const linkById = new Map(links.map(link => [link.getAttribute("href").slice(1), link]));
    const sections = [...linkById.keys()].map(id => document.getElementById(id));
    let last = null;

    const update = () => {
        let current = sections[0];
        sections.forEach(section => {
            if (section.getBoundingClientRect().top <= 150) current = section;
        });
        if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = sections[sections.length - 1];
        if (current.id === last) return;
        last = current.id;
        links.forEach(link => link.classList.toggle("on", link === linkById.get(current.id)));
        const active = linkById.get(current.id);
        if (side.scrollWidth > side.clientWidth) {
            side.scrollTo({ left: active.offsetLeft - side.clientWidth / 2 + active.clientWidth / 2, behavior: "smooth" });
        }
    };

    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    update();
}

function initDocPage() {
    $("#host").textContent = location.hostname || BRAND.toLowerCase();
    mountCloud("#headCloud", CLOUD_PRESETS.card);
    mountCloud("#footCloud", CLOUD_PRESETS.foot);
    initSpy();
}

function cards(host, items, current, onPick) {
    host.replaceChildren();
    items.forEach(item => {
        const button = make("button", "opt" + (item.dot ? " sm" : ""));
        button.type = "button";
        button.setAttribute("role", "radio");
        button.setAttribute("aria-checked", String(item.id === current));

        const icon = make("span", "ic");
        icon.setAttribute("aria-hidden", "true");
        if (item.dot) {
            icon.classList.add("dotic");
            icon.style.setProperty("--dot", item.dot);
        } else {
            icon.textContent = item.ic;
        }

        const text = make("span", "tx");
        text.append(make("b", null, item.name), make("small", null, item.sub));
        button.append(icon, text);

        if (!item.dot) {
            const radio = make("span", "rd");
            radio.setAttribute("aria-hidden", "true");
            button.append(radio);
        }

        button.addEventListener("click", () => onPick(item.id));
        host.append(button);
    });
}

function renderSettings() {
    const pick = key => id => {
        settings[key] = id;
        save();
        renderSettings();
    };
    const setBadge = (key, text) => { $('[data-cur="' + key + '"]').textContent = text; };

    cards($("#o-theme"), THEMES, settings.theme, id => {
        settings.theme = id;
        save();
        applyTheme();
        renderSettings();
    });
    cards($("#o-engine"), Object.entries(ENGINES).map(([key, [name]]) => ({ id: key, ic: name[0], name, sub: ENGINE_SITES[key] })), settings.engine, pick("engine"));
    cards($("#o-ai"), [
        ...Object.entries(AIS).map(([key, [name]]) => ({ id: key, ic: AI_META[key][0], name, sub: AI_META[key][1] })),
        { id: "off", ic: "-", name: "Off", sub: "Questions search as usual" }
    ], settings.assistant, pick("assistant"));
    cards($("#o-answers"), [
        { id: "on", ic: "+", name: "On", sub: "Wikipedia and Wikidata" },
        { id: "off", ic: "-", name: "Off", sub: "Nothing sent while typing" }
    ], settings.answers, pick("answers"));
    cards($("#o-loc"), LOCATIONS, settings.location, pick("location"));
    cards($("#o-maps"), MAPS, settings.maps, pick("maps"));

    const featured = $("#featured");
    featured.replaceChildren();
    FEATURED_BANGS.forEach(([key, name]) => featured.append(bangRow(key, name)));

    setBadge("theme", THEMES.find(theme => theme.id === settings.theme).name);
    setBadge("engine", ENGINES[settings.engine][0]);
    setBadge("assistant", settings.assistant === "off" ? "Off" : AIS[settings.assistant][0]);
    setBadge("answers", settings.answers === "off" ? "Off" : "On");
    setBadge("places", settings.location === "near" ? "Near me" : "Off");
    setBadge("maps", MAPS.find(map => map.id === settings.maps).name);
    renderBangs();
}

function renderBangs() {
    const list = $("#blist");
    list.replaceChildren();
    const count = Object.keys(settings.custom).length;
    $('[data-cur="bangs"]').textContent = count ? count + " custom" : "No custom";
    Object.entries(settings.custom).forEach(([key, bang]) => {
        const remove = make("button", "lnk", "Remove");
        remove.type = "button";
        remove.setAttribute("aria-label", "Remove !" + key);
        remove.addEventListener("click", () => {
            delete settings.custom[key];
            save();
            renderBangs();
        });
        list.append(bangRow(key, bang.n, remove));
    });
}

async function detectBrowser() {
    const ua = navigator.userAgent;
    try {
        if (navigator.brave && await navigator.brave.isBrave()) return "Brave";
    } catch { }
    if (/Edg\//.test(ua)) return "Edge";
    if (/OPR\//.test(ua)) return "Opera";
    if (/Firefox\//.test(ua)) return "Firefox";
    if (/Chrome\//.test(ua)) return "Chrome";
    if (/Safari\//.test(ua)) return "Safari";
    return "Browser";
}

const baseUrl = () => location.href.split(/[?#]/)[0].replace(/[^/]*$/, "index.html");

async function renderBrowser() {
    const browser = await detectBrowser();
    const guide = BROWSER_GUIDE[browser];
    const name = BRAND.toLowerCase();
    $("#bbadge").textContent = browser;
    $("#surl").textContent = baseUrl() + "?q=%s";

    const host = $("#bsteps");
    host.replaceChildren();

    if (!guide) {
        host.append(make("p", "sd", browser === "Safari"
            ? "Safari only allows its built-in search engines, so " + name + " can\u2019t be set as the default there."
            : "Open your browser\u2019s search engine settings, add a custom engine and paste your search URL."));
        return;
    }

    const list = make("ol", "steps");
    const addStep = (number, text, extra) => {
        const body = make("div", "st");
        body.append(text);
        if (extra) body.append(extra);
        const item = make("li");
        item.append(make("span", "n", number), body);
        list.append(item);
    };

    const copy = make("button", "lnk", "Copy");
    copy.type = "button";
    copy.addEventListener("click", () => copyText(guide.url, copy, "Copied"));
    const command = make("div", "cmd");
    command.append(make("span", null, guide.url), copy);

    addStep(1, "Paste this into your address bar to open search engine settings.", command);
    addStep(2, guide.s2.replaceAll("{b}", name));
    addStep(3, guide.s3.replaceAll("{b}", name));
    host.append(list);
}

function initSettings() {
    const message = $("#bmsg");
    const DEFAULT_MESSAGE = "Use {query} where the search terms belong.";
    ["#bn", "#bname", "#bu"].forEach(selector => {
        $(selector).addEventListener("input", () => { message.textContent = DEFAULT_MESSAGE; });
    });

    $("#copy").addEventListener("click", () => copyText($("#surl").textContent, $("#copy"), "Copied"));

    $("#badd").addEventListener("click", () => {
        const shortcut = $("#bn").value.trim().replace(/^!/, "").toLowerCase();
        const name = $("#bname").value.trim() || shortcut;
        const url = $("#bu").value.trim();
        if (!/^[a-z0-9]{1,12}$/.test(shortcut)) { message.textContent = "Shortcuts use 1 to 12 letters or numbers."; return; }
        if (shortcut === "ai") { message.textContent = "!ai is reserved for asking AI."; return; }
        if (!/^https:\/\//i.test(url) || !TOKEN_TEST.test(url)) { message.textContent = "The URL must start with https:// and include {query}."; return; }
        if (!validBangUrl(url)) { message.textContent = "That URL is not valid."; return; }
        settings.custom[shortcut] = { n: name, u: url };
        save();
        renderBangs();
        $("#bn").value = "";
        $("#bname").value = "";
        $("#bu").value = "";
        message.textContent = "Added !" + shortcut + ".";
    });

    $("#exp").addEventListener("click", () => {
        $("#bk").value = JSON.stringify(settings);
        $("#kmsg").textContent = "Copy this text and import it on another device.";
    });

    $("#imp").addEventListener("click", () => {
        let data;
        try {
            data = JSON.parse($("#bk").value);
        } catch {
            data = null;
        }
        if (!data || typeof data !== "object" || Array.isArray(data)) {
            $("#kmsg").textContent = "That text is not a valid export.";
            return;
        }
        Object.assign(settings, cleanSettings(data, settings));
        save();
        applyTheme();
        renderSettings();
        $("#kmsg").textContent = "Settings imported.";
    });

    renderSettings();
    renderBrowser();
    initDocPage();

    const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (target) target.scrollIntoView({ block: "start" });
}

function initInfo() {
    EXAMPLES.forEach(([text, site, tag]) => {
        const tip = make("button", "tip");
        tip.type = "button";
        tip.setAttribute("aria-label", text + " \u2014 try this search");

        const arrow = make("span", "ta");
        arrow.setAttribute("aria-hidden", "true");
        arrow.append(icon("arrow-right"));

        const footer = make("span", "tf");
        footer.append(pill("", site, tag), arrow);
        tip.append(make("span", "tq", text), footer);
        tip.addEventListener("click", () => { location.href = "index.html?try=" + encodeURIComponent(text); });
        $("#examples").append(tip);
    });

    POPULAR_BANGS.forEach(key => $("#popular").append(bangRow(key, BANGS[key][0])));
    initDocPage();
}

function initLogin() {
    initDocPage();

    const title = $("#ltitle"), subtitle = $("#lsub"), button = $("#lbtn"), alt = $("#lalt");
    const nameRow = $("#namerow"), message = $("#lmsg");
    const password = $("#lpass"), toggle = $("#ptoggle");
    const tabs = { create: $("#tab-create"), signin: $("#tab-signin") };
    let mode = "create";

    function setMode(next) {
        mode = next;
        message.textContent = "";
        const creating = next === "create";
        title.textContent = creating ? "Create your account" : "Welcome back";
        subtitle.textContent = creating ? "Optional. Sync your setup across browsers and devices." : "Sign in to sync your setup across browsers and devices.";
        button.textContent = creating ? "Create account" : "Sign in";
        nameRow.hidden = !creating;
        $("#lname").required = creating;
        password.autocomplete = creating ? "new-password" : "current-password";
        document.title = (creating ? "Create your account" : "Sign in") + " \u2014 " + BRAND;
        Object.entries(tabs).forEach(([key, tab]) => {
            tab.setAttribute("aria-selected", String(key === next));
            tab.classList.toggle("on", key === next);
        });

        const switcher = make("button", null, creating ? "Sign in" : "Create account");
        switcher.type = "button";
        switcher.addEventListener("click", () => setMode(creating ? "signin" : "create"));
        alt.replaceChildren(document.createTextNode(creating ? "Already have an account? " : "New here? "), switcher);
    }

    tabs.create.addEventListener("click", () => setMode("create"));
    tabs.signin.addEventListener("click", () => setMode("signin"));
    setMode(location.hash === "#signin" ? "signin" : "create");

    toggle.addEventListener("click", () => {
        const show = password.type === "password";
        password.type = show ? "text" : "password";
        toggle.setAttribute("aria-pressed", String(show));
        toggle.setAttribute("aria-label", show ? "Hide password" : "Show password");
    });

    $("#lform").addEventListener("submit", event => {
        event.preventDefault();
        if (mode === "create" && !$("#lname").value.trim()) { message.textContent = "Please enter your name."; return; }
        if (!/^\S+@\S+\.\S+$/.test($("#lemail").value.trim())) { message.textContent = "Enter a valid email address."; return; }
        if (password.value.length < 8) { message.textContent = "Use at least 8 characters for your password."; return; }
        message.textContent = "Accounts aren\u2019t connected to a server yet, so nothing was sent.";
    });
}

function initHome() {
    const hc = $(".hc"), slot = $(".boxslot"), box = $(".box"), input = $("#q"), dest = $("#dest"), chip = $("#chip"), menu = $("#menu");

    const answers = initAnswers({
        input,
        card: $("#ans"),
        enabled: () => settings.answers !== "off",
        isPlain: value => {
            const route = resolve(value);
            return !!route && route.type === "search";
        }
    });

    const compact = matchMedia("(max-width: 640px)");
    const touch = matchMedia("(pointer: coarse)");
    const viewport = window.visualViewport;
    const KEYBOARD_GAP = 12;
    const HEADER_CLEARANCE = 86;
    let lift = 0;

    function keepAboveKeyboard() {
        if (!viewport || !touch.matches) return;
        const rect = box.getBoundingClientRect();
        const room = viewport.offsetTop + viewport.height - KEYBOARD_GAP;
        lift = Math.max(0, Math.ceil(Math.min(rect.bottom + lift - room, rect.top + lift - KEYBOARD_GAP)));
        hc.style.setProperty("--lift", lift + "px");
    }

    function fitAnswer() {
        hc.style.setProperty("--above", Math.max(0, Math.floor(box.getBoundingClientRect().top - HEADER_CLEARANCE)) + "px");
    }

    function refit() {
        keepAboveKeyboard();
        fitAnswer();
    }

    function fitInput() {
        const scrolled = input.scrollTop;
        box.classList.remove("stacked");
        input.style.height = "0";
        box.classList.toggle("stacked", compact.matches || input.scrollHeight > box.clientHeight);
        input.style.height = "0";
        input.style.height = input.scrollHeight + "px";
        input.scrollTop = scrolled;
        hc.style.setProperty("--grow", Math.round(Math.max(0, box.offsetHeight - slot.offsetHeight) / 2) + "px");
        refit();
    }

    function drawDest() {
        fitInput();
        const engine = ENGINES[settings.engine][0];
        $("#chiplabel").textContent = engine;

        const route = resolve(input.value);
        if (route) {
            const verb = route.type === "ai" ? "Ask" : route.type === "bang" ? "Go to" : "Search with";
            dest.replaceChildren(pill(verb, route.label, route.tag || (route.type === "ai" ? "?" : "")));
        } else {
            const link = make("a", "how", "! How bangs work");
            link.href = "info.html#tips";
            dest.replaceChildren(link);
        }
        answers.refresh();
    }

    function placeMenu(list) {
        list.classList.remove("up");
        const fitsBelow = list.getBoundingClientRect().bottom <= document.documentElement.clientHeight;
        const roomAbove = list.parentElement.getBoundingClientRect().top;
        list.classList.toggle("up", !fitsBelow && roomAbove >= list.offsetHeight);
    }

    function closeMenu() {
        menu.hidden = true;
        chip.setAttribute("aria-expanded", "false");
    }

    chip.addEventListener("click", event => {
        event.stopPropagation();
        closePlus();
        if (!menu.hidden) return closeMenu();
        menu.replaceChildren();
        const keys = Object.keys(ENGINES).slice(0, 4);
        if (!keys.includes(settings.engine)) keys[3] = settings.engine;
        keys.forEach(key => {
            const name = ENGINES[key][0];
            const item = make("button", null, name);
            item.type = "button";
            item.setAttribute("role", "menuitemradio");
            item.setAttribute("aria-checked", String(key === settings.engine));
            if (key === settings.engine) item.append(make("span", "i i-check"));
            item.addEventListener("click", () => {
                settings.engine = key;
                save();
                closeMenu();
                drawDest();
                input.focus();
            });
            menu.append(item);
        });
        const more = make("a", "more");
        more.href = "settings.html#engine";
        more.setAttribute("role", "menuitem");
        more.append(make("span", null, "More"), make("span", "i i-chevron-right"));
        more.lastChild.setAttribute("aria-hidden", "true");
        menu.append(more);
        menu.hidden = false;
        placeMenu(menu);
        chip.setAttribute("aria-expanded", "true");
        menu.querySelector('[aria-checked="true"]').focus();
    });

    menu.addEventListener("keydown", event => {
        const items = [...menu.querySelectorAll("button, a")];
        const index = items.indexOf(document.activeElement);
        if (event.key === "ArrowDown") { event.preventDefault(); items[(index + 1) % items.length].focus(); }
        else if (event.key === "ArrowUp") { event.preventDefault(); items[(index - 1 + items.length) % items.length].focus(); }
        else if (event.key === "Home") { event.preventDefault(); items[0].focus(); }
        else if (event.key === "End") { event.preventDefault(); items[items.length - 1].focus(); }
        else if (event.key === "Escape") { event.stopPropagation(); closeMenu(); chip.focus(); }
        else if (event.key === "Tab") closeMenu();
    });

    const plus = $("#plus"), pmenu = $("#pmenu");

    function closePlus() {
        pmenu.hidden = true;
        plus.setAttribute("aria-expanded", "false");
    }

    plus.addEventListener("click", event => {
        event.stopPropagation();
        if (!pmenu.hidden) return closePlus();
        closeMenu();
        pmenu.hidden = false;
        placeMenu(pmenu);
        plus.setAttribute("aria-expanded", "true");
        pmenu.querySelector("a").focus();
    });

    pmenu.addEventListener("keydown", event => {
        const items = [...pmenu.querySelectorAll("a")];
        const index = items.indexOf(document.activeElement);
        if (event.key === "ArrowDown") { event.preventDefault(); items[(index + 1) % items.length].focus(); }
        else if (event.key === "ArrowUp") { event.preventDefault(); items[(index - 1 + items.length) % items.length].focus(); }
        else if (event.key === "Home") { event.preventDefault(); items[0].focus(); }
        else if (event.key === "End") { event.preventDefault(); items[items.length - 1].focus(); }
        else if (event.key === "Escape") { event.stopPropagation(); closePlus(); plus.focus(); }
        else if (event.key === "Tab") closePlus();
    });

    document.addEventListener("click", event => {
        if (!menu.contains(event.target)) closeMenu();
        if (!event.composedPath().includes(pmenu)) closePlus();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") { closeMenu(); closePlus(); }
    });

    function go() {
        if (input.value.trim().toLowerCase() === "!down") {
            input.value = "";
            drawDest();
            location.href = "info.html";
            return;
        }
        const route = resolve(input.value);
        if (route) location.href = route.url;
        else input.focus();
    }

    input.addEventListener("input", drawDest);
    input.addEventListener("keydown", event => {
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter" && !event.shiftKey) {
            event.preventDefault();
            go();
        }
        if (event.key === "Escape") {
            input.value = "";
            drawDest();
        }
    });
    addEventListener("pageshow", drawDest);
    addEventListener("resize", fitInput);
    if (viewport) {
        viewport.addEventListener("resize", refit);
        viewport.addEventListener("scroll", refit);
    }
    $("#go").addEventListener("click", go);

    mountCloud("#heroCloud", CLOUD_PRESETS.hero);
    drawDest();

    if (matchMedia("(hover: hover) and (pointer: fine)").matches) input.focus();

    const tried = new URLSearchParams(location.search).get("try");
    if (tried && tried.trim()) {
        input.value = tried.slice(0, 200);
        drawDest();
        input.focus();
        history.replaceState(null, "", location.pathname + location.hash);
    }
}

function initNav() {
    const burger = $("#burger"), nav = $("#nav");

    function setNav(open) {
        nav.classList.toggle("open", open);
        burger.setAttribute("aria-expanded", String(open));
    }

    burger.addEventListener("click", () => setNav(!nav.classList.contains("open")));
    document.addEventListener("click", event => {
        if (!nav.contains(event.target) && !burger.contains(event.target)) setNav(false);
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") setNav(false);
    });
}

function boot() {
    const onPage = name => document.body.classList.contains("page-" + name);

    document.querySelectorAll("[data-brand]").forEach(node => { node.textContent = BRAND; });
    applyTheme();
    initNav();
    if ($("#heroCloud")) initHome();
    if (onPage("login")) initLogin();
    if (onPage("info")) initInfo();
    if (onPage("settings")) initSettings();

    const params = new URLSearchParams(location.search);
    if ($("#heroCloud") && params.has("q") && params.get("q").trim()) {
        const route = resolve(params.get("q"));
        if (route) location.replace(route.url);
    } else if (params.has("settings") && !onPage("settings")) {
        const section = params.get("settings");
        location.replace("settings.html" + (SETTINGS_SECTIONS.includes(section) ? "#" + section : ""));
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();