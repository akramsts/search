const BRAND = "search";
const TOKEN_TEST = /\{query\}|%s/;
const TOKEN_ALL = /\{query\}|%s/g;
const SHORTCUT_PATTERN = /^[a-z0-9]{1,12}$/;
const AI_BANG = "ai";
const MAX_NAME = 40;

const PROVIDER_ID = /^custom-[a-z0-9]+$/;

const DEFAULTS = { engine: "google", assistant: "chatgpt", theme: "system", custom: {}, customEngines: {}, customAis: {} };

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

const PROVIDERS = {
    engine: {
        builtin: ENGINES,
        field: "customEngines",
        extras: [],
        card: (id, [name, url]) => ({ id, ic: initial(name), name, sub: ENGINE_SITES[id] || hostOf(url) })
    },
    assistant: {
        builtin: AIS,
        field: "customAis",
        extras: [{ id: "off", ic: "-", name: "Off", sub: "Questions search as usual" }],
        card: (id, [name, url]) => {
            const [ic, sub] = AI_META[id] || [initial(name), hostOf(url)];
            return { id, ic, name, sub };
        }
    }
};

const BUILT_IN_BANGS = Object.keys(BANGS);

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

const POPULAR_BANGS = ["w", "yt", "gh", "r", "so", "npm"];
const EXAMPLES = [["!w quiet quitting", "Wikipedia", "!w"], ["ambient focus !yt", "YouTube", "!yt"], ["tanstack router !gh", "GitHub", "!gh"]];

const THEMES = [
    { id: "system", name: "System", sub: "Match this device", dot: "linear-gradient(90deg,#0b0e10 50%,#f2f6f7 50%)" },
    { id: "light", name: "Light", sub: "Always light", dot: "#f2f6f7" },
    { id: "dark", name: "Dark", sub: "Always dark", dot: "#0b0e10" }
];
const ENGINE_SITES = { google: "google.com", duckduckgo: "duckduckgo.com", ecosia: "ecosia.org", brave: "search.brave.com", bing: "bing.com", startpage: "startpage.com", yahoo: "search.yahoo.com", qwant: "qwant.com" };
const AI_META = { chatgpt: ["G", "chatgpt.com"], claude: ["C", "claude.ai"], perplexity: ["P", "perplexity.ai"], t3: ["T3", "t3.chat"], googleai: ["AI", "google.com"] };
const SETTINGS_SECTIONS = ["theme", "engine", "assistant", "bangs", "browser-default", "backup"];

const SITE_STEP = "Next to Site search, choose Add. Name it {b}, use {b} as the shortcut, and paste your search URL.";
const makeDefaultStep = glyph => "Open the " + glyph + " menu next to {b} and choose Make default.";
const MAKE_DEFAULT_STEP = makeDefaultStep("\u22EE");
const BROWSER_GUIDE = {
    Brave: { url: "brave://settings/searchEngines", s2: SITE_STEP, s3: MAKE_DEFAULT_STEP },
    Chrome: { url: "chrome://settings/searchEngines", s2: SITE_STEP, s3: MAKE_DEFAULT_STEP },
    Edge: {
        url: "edge://settings/searchEngines",
        s2: "Choose Add. Name it {b}, use {b} as the shortcut, and paste your search URL.",
        s3: makeDefaultStep("\u2026")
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
const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
const hasId = (items, id) => items.some(item => item.id === id);
const nameOf = (items, id) => items.find(item => item.id === id).name;
const initial = name => name[0].toUpperCase();

function parseJson(text) {
    try {
        return JSON.parse(text);
    } catch {
        return null;
    }
}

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

const hasBangTemplate = url => typeof url === "string" && /^https:\/\//i.test(url) && TOKEN_TEST.test(url);

const originOf = url => new URL(url.replace(TOKEN_ALL, "")).origin;
const hostOf = url => new URL(url.replace(TOKEN_ALL, "x")).hostname;

function validBangUrl(url) {
    if (!hasBangTemplate(url)) return false;
    try {
        return new URL(url.replace(TOKEN_ALL, "x")).origin === originOf(url);
    } catch {
        return false;
    }
}

const isBangKey = key => SHORTCUT_PATTERN.test(key) && key !== AI_BANG;
const isProviderKey = key => PROVIDER_ID.test(key);

function cleanCustom(source, isValidKey) {
    const out = {};
    if (!isRecord(source)) return out;
    for (const [key, value] of Object.entries(source)) {
        const bang = typeof value === "string" ? { n: key, u: value } : value;
        if (isValidKey(key) && bang && validBangUrl(bang.u)) {
            out[key] = { n: String(bang.n || "").trim().slice(0, MAX_NAME) || key, u: bang.u };
        }
    }
    return out;
}

function catalog(kind, source = settings) {
    const { builtin, field } = PROVIDERS[kind];
    const entries = Object.entries(source[field]).map(([id, item]) => [id, [item.n, item.u]]);
    return Object.assign({}, builtin, Object.fromEntries(entries));
}

function cleanSettings(data, base) {
    const result = Object.assign({}, base, { custom: Object.assign({}, base.custom) });
    Object.values(PROVIDERS).forEach(({ field }) => { result[field] = Object.assign({}, base[field]); });
    if (!isRecord(data)) return result;
    if (data.custom !== undefined) result.custom = Object.assign({}, result.custom, cleanCustom(data.custom, isBangKey));
    Object.values(PROVIDERS).forEach(({ field }) => {
        result[field] = Object.assign({}, result[field], cleanCustom(data[field], isProviderKey));
    });
    if (typeof data.engine === "string" && has(catalog("engine", result), data.engine)) result.engine = data.engine;
    if (typeof data.assistant === "string" && (data.assistant === "off" || has(catalog("assistant", result), data.assistant))) result.assistant = data.assistant;
    if (hasId(THEMES, data.theme)) result.theme = data.theme;
    return result;
}

const settings = cleanSettings(store.get(KEY, store.get(LEGACY_KEY, null)), DEFAULTS);
const save = () => store.set(KEY, settings);

const encode = text => encodeURIComponent(String(text).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, "\uFFFD"));
const fill = (url, text) => url.replace(TOKEN_ALL, () => encode(text));
function aiDestination(text) {
    const [label, url] = catalog("assistant")[settings.assistant] || AIS.chatgpt;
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
    const isKnown = word => word.startsWith("!") && (bangName(word) in bangs || bangName(word) === AI_BANG);
    const isGeneric = word => /^![a-z0-9]{2,}$/i.test(word);

    const index = isKnown(first) ? 0 : isKnown(last) ? words.length - 1 : -1;
    if (index > -1) {
        const name = bangName(words[index]);
        const rest = words.filter((_, i) => i !== index).join(" ");
        if (name === AI_BANG) return aiDestination(rest);
        const [label, url] = bangs[name];
        return { type: "bang", tag: "!" + name, label, url: rest ? fill(url, rest) : originOf(url) };
    }

    const generic = [first, last].find(isGeneric);
    if (generic) {
        return { type: "bang", tag: "!" + bangName(generic), label: "DuckDuckGo", url: "https://duckduckgo.com/?q=" + encode(query) };
    }

    if (query.endsWith("?") && settings.assistant !== "off") return aiDestination(query);

    const [label, url] = catalog("engine")[settings.engine];
    return { type: "search", label, url: fill(url, query) };
}

let currentTheme = "dark";
const darkQuery = matchMedia("(prefers-color-scheme: dark)");

let themeReady = false;

function applyTheme() {
    const next = settings.theme === "system" ? (darkQuery.matches ? "dark" : "light") : settings.theme;
    const root = document.documentElement;

    const apply = () => {
        currentTheme = next;
        root.setAttribute("data-theme", currentTheme);
        $('meta[name="theme-color"]').setAttribute("content", currentTheme === "dark" ? "#0b0c0d" : "#f1f6f7");
        redrawAll();
    };

    const animate = themeReady && root.getAttribute("data-theme") !== next &&
        document.startViewTransition && !matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!animate) return apply();

    root.classList.add("theme-switching");
    document.startViewTransition(apply).finished.finally(() => root.classList.remove("theme-switching"));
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

function bangRow(tag, name) {
    const row = make("div", "bi");
    row.append(make("span", "bt", "!" + tag), make("span", "nm", name));
    return row;
}

function menuKeys(list, selector, close, trigger) {
    list.addEventListener("keydown", event => {
        const items = [...list.querySelectorAll(selector)];
        const index = items.indexOf(document.activeElement);
        const focus = target => {
            event.preventDefault();
            items[target].focus();
        };
        if (event.key === "ArrowDown") focus((index + 1) % items.length);
        else if (event.key === "ArrowUp") focus((index - 1 + items.length) % items.length);
        else if (event.key === "Home") focus(0);
        else if (event.key === "End") focus(items.length - 1);
        else if (event.key === "Escape") {
            event.stopPropagation();
            close();
            trigger.focus();
        } else if (event.key === "Tab") close();
    });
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

const copyTimers = new WeakMap();

async function copyText(text, button, doneLabel) {
    const ok = await writeClipboard(text);
    const original = button.dataset.old || button.textContent;
    button.dataset.old = original;
    button.textContent = ok ? doneLabel : "Copy failed";
    clearTimeout(copyTimers.get(button));
    copyTimers.set(button, setTimeout(() => { button.textContent = original; }, 1500));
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

function initReveal() {
    if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const observer = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
                entry.target.classList.add("in");
                observer.unobserve(entry.target);
            }
        });
    }, { rootMargin: "0px 0px -8% 0px" });
    document.querySelectorAll(".content > .cs, footer").forEach(node => {
        if (node.getBoundingClientRect().top < innerHeight * 0.92) return;
        node.classList.add("rv");
        observer.observe(node);
    });
}

function initDocPage() {
    $("#host").textContent = location.hostname || BRAND;
    mountCloud("#headCloud", CLOUD_PRESETS.card);
    mountCloud("#footCloud", CLOUD_PRESETS.foot);
    initSpy();
    initReveal();
}

const ARROW_STEPS = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };

function markChecked(button, checked) {
    button.setAttribute("aria-checked", String(checked));
    button.tabIndex = checked ? 0 : -1;
}

const radios = scope => [...scope.querySelectorAll('[role="radio"]')];

function stepRadio(button, event) {
    const step = ARROW_STEPS[event.key];
    if (!step) return;
    event.preventDefault();
    const buttons = radios(button.closest('[role="radiogroup"]'));
    const next = buttons[(buttons.indexOf(button) + step + buttons.length) % buttons.length];
    next.focus();
    next.click();
}

function cards(host, items, current, onPick) {
    const buttons = radios(host);
    const same = buttons.length === items.length &&
        items.every((item, index) => buttons[index].dataset.id === item.id);
    if (same) {
        items.forEach((item, index) => markChecked(buttons[index], item.id === current));
        return;
    }
    host.replaceChildren();
    items.forEach(item => {
        const button = make("button", "opt" + (item.dot ? " sm" : ""));
        button.type = "button";
        button.setAttribute("role", "radio");
        markChecked(button, item.id === current);

        const glyph = make("span", "ic");
        glyph.setAttribute("aria-hidden", "true");
        if (item.dot) {
            glyph.classList.add("dotic");
            glyph.style.setProperty("--dot", item.dot);
        } else {
            glyph.textContent = item.ic;
        }

        const text = make("span", "tx");
        text.append(make("b", null, item.name), make("small", null, item.sub));
        button.append(glyph, text);

        if (!item.dot) {
            const radio = make("span", "rd");
            radio.setAttribute("aria-hidden", "true");
            button.append(radio);
        }

        button.dataset.id = item.id;
        button.addEventListener("click", () => onPick(item.id));
        button.addEventListener("keydown", event => stepRadio(button, event));
        host.append(button);
    });
}

const choose = (key, onChange) => id => {
    settings[key] = id;
    save();
    if (onChange) onChange();
    renderSettings();
};

function renderProvider(kind) {
    const { builtin, field, extras, card } = PROVIDERS[kind];
    const added = Object.entries(settings[field]).map(([id, item]) => card(id, [item.n, item.u]));
    const base = Object.entries(builtin).map(([id, entry]) => card(id, entry));
    cards($("#o-" + kind), [...base, ...extras], settings[kind], choose(kind));
    cards($("#a-" + kind), added, settings[kind], choose(kind));
    $("#g-" + kind).hidden = !added.length;
}

function renderSettings() {
    const setBadge = (key, text) => { $('[data-cur="' + key + '"]').textContent = text; };

    cards($("#o-theme"), THEMES, settings.theme, choose("theme", applyTheme));
    Object.keys(PROVIDERS).forEach(renderProvider);

    const engines = catalog("engine"), assistants = catalog("assistant");
    setBadge("theme", nameOf(THEMES, settings.theme));
    setBadge("engine", engines[settings.engine][0]);
    setBadge("assistant", settings.assistant === "off" ? "Off" : assistants[settings.assistant][0]);
    renderBangs();
}

function renderBangs() {
    const list = $("#blist");
    list.replaceChildren();
    const entries = Object.entries(settings.custom);
    $("#g-bangs").hidden = !entries.length;
    $('[data-cur="bangs"]').textContent = entries.length ? entries.length + " custom" : "No custom";
    entries.forEach(([key, bang]) => list.append(bangRow(key, bang.n)));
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
    $("#bbadge").textContent = browser;
    $("#surl").textContent = baseUrl() + "?q=%s";

    const host = $("#bsteps");
    host.replaceChildren();

    if (!guide) {
        host.append(make("p", "sd", browser === "Safari"
            ? "Safari only allows its built-in search engines, so " + BRAND + " can\u2019t be set as the default there."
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
    addStep(2, guide.s2.replaceAll("{b}", BRAND));
    addStep(3, guide.s3.replaceAll("{b}", BRAND));
    host.append(list);
}

function urlError(url) {
    if (!hasBangTemplate(url)) return "The URL must start with https:// and include {query}.";
    if (!validBangUrl(url)) return "That URL is not valid.";
    return null;
}

function bangError(shortcut, url) {
    if (!SHORTCUT_PATTERN.test(shortcut)) return "Shortcuts use 1 to 12 letters or numbers.";
    if (shortcut === AI_BANG) return "!ai is reserved for asking AI.";
    return urlError(url);
}

const providerError = (name, url) => name ? urlError(url) : "Enter a name.";

function submitOnEnter(fields, button) {
    fields.forEach(field => field.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.isComposing) button.click();
    }));
}

function initProviderForm(kind) {
    const { field } = PROVIDERS[kind];
    const box = $('[data-add="' + kind + '"]');
    const part = name => box.querySelector('[data-f="' + name + '"]');
    const [nameInput, urlInput, message] = ["name", "url", "msg"].map(part);
    const add = part("add");
    const defaultMessage = message.textContent;

    [nameInput, urlInput].forEach(input => input.addEventListener("input", () => { message.textContent = defaultMessage; }));
    submitOnEnter([nameInput, urlInput], add);

    add.addEventListener("click", () => {
        const name = nameInput.value.trim();
        const url = urlInput.value.trim();
        const error = providerError(name, url);
        if (error) {
            message.textContent = error;
            return;
        }
        settings[field]["custom-" + Date.now().toString(36)] = { n: name, u: url };
        save();
        renderSettings();
        nameInput.value = "";
        urlInput.value = "";
        message.textContent = "Added " + name + ".";
    });
}

function hashTarget() {
    try {
        return document.getElementById(decodeURIComponent(location.hash.slice(1)));
    } catch {
        return null;
    }
}

function initSettings() {
    const message = $("#bmsg");
    const defaultMessage = message.textContent;
    const fields = ["#bn", "#bname", "#bu"].map($);
    const [shortcutInput, nameInput, urlInput] = fields;
    const backup = $("#bk"), backupMessage = $("#kmsg"), copyButton = $("#cp"), copyIcon = copyButton.firstElementChild;

    BUILT_IN_BANGS.forEach(key => $("#builtin").append(bangRow(key, BANGS[key][0])));
    fields.forEach(field => field.addEventListener("input", () => { message.textContent = defaultMessage; }));
    submitOnEnter(fields, $("#badd"));

    Object.keys(PROVIDERS).forEach(initProviderForm);

    $("#copy").addEventListener("click", () => copyText($("#surl").textContent, $("#copy"), "Copied"));

    $("#badd").addEventListener("click", () => {
        const shortcut = shortcutInput.value.trim().replace(/^!/, "").toLowerCase();
        const name = nameInput.value.trim() || shortcut;
        const url = urlInput.value.trim();
        const error = bangError(shortcut, url);
        if (error) {
            message.textContent = error;
            return;
        }
        settings.custom[shortcut] = { n: name, u: url };
        save();
        renderBangs();
        fields.forEach(field => { field.value = ""; });
        message.textContent = "Added !" + shortcut + ".";
    });

    const say = text => { backupMessage.textContent = text; };
    const syncCopy = () => { copyButton.hidden = !backup.value; };
    const setBackup = text => {
        backup.value = text;
        syncCopy();
    };

    function importBackup(text) {
        const data = parseJson(text);
        if (!isRecord(data)) {
            say(text.trim() ? "That text is not a valid backup." : "Paste a backup first.");
            return;
        }
        Object.assign(settings, cleanSettings(data, DEFAULTS));
        save();
        applyTheme();
        renderSettings();
        setBackup("");
        say("Settings imported.");
    }

    $("#exp").addEventListener("click", () => {
        setBackup(JSON.stringify(settings, null, 2));
        say("Copy this text and import it on another device.");
    });

    backup.addEventListener("input", syncCopy);

    copyButton.addEventListener("click", async () => {
        if (!await writeClipboard(backup.value)) {
            say("Copy failed. Select the text and copy it manually.");
            return;
        }
        say("Copied to clipboard.");
        copyIcon.className = "i i-check";
        clearTimeout(copyTimers.get(copyButton));
        copyTimers.set(copyButton, setTimeout(() => { copyIcon.className = "i i-copy"; }, 1500));
    });

    $("#imp").addEventListener("click", () => importBackup(backup.value));

    $("#rst").addEventListener("click", () => {
        if (!confirm("Reset all settings to defaults? Custom engines, assistants and bangs will be removed.")) return;
        Object.assign(settings, cleanSettings(null, DEFAULTS));
        save();
        applyTheme();
        renderSettings();
        setBackup("");
        say("Settings reset to defaults.");
    });

    renderSettings();
    renderBrowser();
    initDocPage();

    const target = hashTarget();
    if (target) target.scrollIntoView({ block: "start" });
}

function initInfo() {
    const examples = $("#examples");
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
        examples.append(tip);
    });

    POPULAR_BANGS.forEach(key => $("#popular").append(bangRow(key, BANGS[key][0])));
    initDocPage();
}

const FIREBASE_SCRIPTS = [
    "https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js",
    "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth-compat.js",
    "firebase-config.js"
];

let authPromise;

const loadScript = src => new Promise((resolve, reject) => {
    const script = make("script");
    script.src = src;
    script.onload = resolve;
    script.onerror = reject;
    document.head.append(script);
});

async function loadAuth() {
    for (const src of FIREBASE_SCRIPTS) await loadScript(src);
    firebase.initializeApp(FIREBASE_CONFIG);
    return firebase.auth();
}

const getAuth = () => authPromise ||= loadAuth();

const firstName = user => (user.displayName || user.email).split(/[\s@]/)[0];

function initAccountLink(auth) {
    const link = $("#nav .signin");
    auth.onAuthStateChanged(user => {
        link.textContent = user ? firstName(user) : "Sign in";
    });
}

const GOOGLE_ERRORS = {
    "auth/popup-closed-by-user": "",
    "auth/cancelled-popup-request": "",
    "auth/popup-blocked": "Your browser blocked the sign-in popup. Allow popups and try again.",
    "auth/unauthorized-domain": "This domain is not authorized in Firebase yet.",
    "auth/network-request-failed": "Network error. Check your connection and try again."
};

function initGoogleSignIn(auth, button, message) {
    button.disabled = false;
    button.addEventListener("click", async () => {
        message.textContent = "";
        button.disabled = true;
        try {
            await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider());
            location.href = "index.html";
        } catch (error) {
            message.textContent = has(GOOGLE_ERRORS, error.code) ? GOOGLE_ERRORS[error.code] : "Google sign-in failed. Try again.";
            button.disabled = false;
        }
    });
}

function initLogin() {
    initDocPage();

    const title = $("#ltitle"), subtitle = $("#lsub"), button = $("#lbtn"), alt = $("#lalt");
    const nameRow = $("#namerow"), nameInput = $("#lname"), emailInput = $("#lemail"), message = $("#lmsg");
    const password = $("#lpass"), toggle = $("#ptoggle");
    const form = $("#lform"), signOut = $("#lout");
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
        nameInput.required = creating;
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

    function showAccount(user) {
        form.hidden = Boolean(user);
        signOut.hidden = !user;
        if (!user) {
            setMode(mode);
            return;
        }
        title.textContent = "You are signed in";
        subtitle.textContent = user.email;
        document.title = "Account \u2014 " + BRAND;
    }

    getAuth().then(auth => {
        auth.onAuthStateChanged(showAccount);
        signOut.addEventListener("click", () => auth.signOut());
        initGoogleSignIn(auth, $("#gbtn"), message);
    }).catch(() => {
        message.textContent = "Sign-in could not load. Check your connection, turn off content blockers and refresh.";
    });

    form.addEventListener("submit", event => {
        event.preventDefault();
        if (mode === "create" && !nameInput.value.trim()) { message.textContent = "Please enter your name."; return; }
        if (!/^\S+@\S+\.\S+$/.test(emailInput.value.trim())) { message.textContent = "Enter a valid email address."; return; }
        if (password.value.length < 8) { message.textContent = "Use at least 8 characters for your password."; return; }
        message.textContent = "Accounts aren\u2019t connected to a server yet, so nothing was sent.";
    });
}

function initHome() {
    const hc = $(".hc"), slot = $(".boxslot"), box = $(".box"), input = $("#q"), dest = $("#dest");
    const chip = $("#chip"), menu = $("#menu"), plus = $("#plus"), pmenu = $("#pmenu");

    const compact = matchMedia("(max-width: 640px)");
    const touch = matchMedia("(pointer: coarse)");
    const viewport = window.visualViewport;
    const KEYBOARD_GAP = 12;
    let lift = 0;

    function keepAboveKeyboard() {
        if (!viewport || !touch.matches) return;
        const rect = box.getBoundingClientRect();
        const room = viewport.offsetTop + viewport.height - KEYBOARD_GAP;
        lift = Math.max(0, Math.ceil(Math.min(rect.bottom + lift - room, rect.top + lift - KEYBOARD_GAP)));
        hc.style.setProperty("--lift", lift + "px");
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
        keepAboveKeyboard();
    }

    function drawDest() {
        fitInput();
        const engine = catalog("engine")[settings.engine][0];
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
    }

    function placeMenu(list) {
        list.classList.remove("up");
        const roomAbove = list.parentElement.getBoundingClientRect().top;
        const fitsBelow = roomAbove + list.offsetTop + list.offsetHeight <= document.documentElement.clientHeight;
        list.classList.toggle("up", !fitsBelow && roomAbove >= list.offsetHeight);
    }

    function setMenu(trigger, list, open) {
        list.hidden = !open;
        trigger.setAttribute("aria-expanded", String(open));
        if (open) placeMenu(list);
    }

    function closeMenu() {
        setMenu(chip, menu, false);
    }

    function closePlus() {
        setMenu(plus, pmenu, false);
    }

    chip.addEventListener("click", event => {
        event.stopPropagation();
        closePlus();
        if (!menu.hidden) return closeMenu();
        menu.replaceChildren();
        const engines = catalog("engine");
        const keys = Object.keys(ENGINES).slice(0, 4);
        if (!keys.includes(settings.engine)) keys[3] = settings.engine;
        keys.forEach(key => {
            const name = engines[key][0];
            const item = make("button", null, name);
            item.type = "button";
            item.setAttribute("role", "menuitemradio");
            item.setAttribute("aria-checked", String(key === settings.engine));
            if (key === settings.engine) item.append(icon("check"));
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
        more.append(make("span", null, "More"), icon("chevron-right"));
        menu.append(more);
        setMenu(chip, menu, true);
        menu.querySelector('[aria-checked="true"]').focus();
    });

    menuKeys(menu, "button, a", closeMenu, chip);

    plus.addEventListener("click", event => {
        event.stopPropagation();
        if (!pmenu.hidden) return closePlus();
        closeMenu();
        setMenu(plus, pmenu, true);
        pmenu.querySelector("a").focus();
    });

    menuKeys(pmenu, "a", closePlus, plus);

    document.addEventListener("click", event => {
        const path = event.composedPath();
        if (!path.includes(menu)) closeMenu();
        if (!path.includes(pmenu)) closePlus();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape") {
            closeMenu();
            closePlus();
        }
    });

    function go() {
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
        viewport.addEventListener("resize", keepAboveKeyboard);
        viewport.addEventListener("scroll", keepAboveKeyboard);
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
    const home = $("#heroCloud");

    document.querySelectorAll("[data-brand]").forEach(node => { node.textContent = BRAND; });
    applyTheme();
    themeReady = true;
    initNav();
    if (home) initHome();
    if (onPage("login")) initLogin();
    if (onPage("info")) initInfo();
    if (onPage("settings")) initSettings();

    const params = new URLSearchParams(location.search);
    const query = (params.get("q") || "").trim();
    if (home && query) {
        const route = resolve(query);
        if (route) location.replace(route.url);
    } else if (params.has("settings") && !onPage("settings")) {
        const section = params.get("settings");
        location.replace("settings.html" + (SETTINGS_SECTIONS.includes(section) ? "#" + section : ""));
    } else {
        getAuth().then(initAccountLink).catch(() => { });
    }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
else boot();