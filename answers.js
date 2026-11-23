(function () {
    "use strict";

    var WIKIPEDIA = "https://en.wikipedia.org/w/api.php";
    var WIKIDATA = "https://www.wikidata.org/w/api.php";
    var MIN_CHARS = 3;
    var MAX_CHARS = 80;
    var MAX_WORDS = 8;
    var MAX_EXTRACT = 6000;
    var MAX_FACTS = 8;
    var MAX_CACHE = 60;
    var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    var FACTS = [
        ["P569", "Born", "time"],
        ["P570", "Died", "time"],
        ["P19", "Birthplace", "item"],
        ["P106", "Occupation", "item"],
        ["P1082", "Population", "quantity"],
        ["P36", "Capital", "item"],
        ["P17", "Country", "item"],
        ["P571", "Founded", "time"],
        ["P159", "Headquarters", "item"],
        ["P50", "Author", "item"],
        ["P577", "Published", "time"],
        ["P856", "Website", "url"]
    ];

    var cache = new Map();
    var currentInfo = null;
    var SKIP_SECTIONS = /^(see also|references|notes|footnotes|external links|further reading|bibliography|sources|citations|gallery)$/i;

    function normalize(text) {
        return String(text).toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
    }

    function tokens(text) {
        return normalize(text).split(" ").filter(Boolean);
    }

    function isCandidate(text) {
        var t = String(text).trim();
        if (t.length < MIN_CHARS || t.length > MAX_CHARS) return false;
        if (t.split(/\s+/).length > MAX_WORDS) return false;
        if (/:\/\//.test(t) || /^[\w-]+(\.[\w-]+)+(\/|$)/.test(t)) return false;
        return /[a-z]/i.test(t);
    }

    function titleMatches(query, title) {
        var plain = title.replace(/\s*\(.*?\)\s*/g, " ");
        var qt = tokens(query);
        var tt = tokens(plain);
        if (!tt.length || tt.join("").length < 3) return false;
        var inQuery = tt.every(function (w) { return qt.indexOf(w) !== -1; });
        var inTitle = qt.every(function (w) { return tt.indexOf(w) !== -1; });
        return inQuery || inTitle;
    }

    function trimExtract(text) {
        var paras = String(text).split(/\n+/).map(function (p) { return p.replace(/\s+/g, " ").trim(); }).filter(Boolean);
        var out = [];
        var used = 0;
        for (var i = 0; i < paras.length; i++) {
            var p = paras[i];
            if (used + p.length > MAX_EXTRACT) {
                var room = MAX_EXTRACT - used;
                if (room > 200) {
                    var cut = p.slice(0, room);
                    var end = cut.lastIndexOf(". ");
                    out.push(end > 100 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, "") + "\u2026");
                }
                break;
            }
            out.push(p);
            used += p.length;
        }
        return out.join("\n");
    }

    function getJson(url, signal) {
        return fetch(url, { signal: signal, credentials: "omit", referrerPolicy: "no-referrer", mode: "cors" }).then(function (r) {
            if (!r.ok) throw new Error("HTTP " + r.status);
            return r.json();
        });
    }

    function api(base, params) {
        var u = new URLSearchParams(Object.assign({ format: "json", origin: "*" }, params));
        return base + "?" + u.toString();
    }

    function lookup(query, signal) {
        var url = api(WIKIPEDIA, {
            action: "query",
            formatversion: "2",
            generator: "search",
            gsrsearch: query,
            gsrlimit: "1",
            gsrnamespace: "0",
            redirects: "1",
            prop: "extracts|pageimages|pageprops|description",
            exintro: "1",
            explaintext: "1",
            piprop: "thumbnail",
            pithumbsize: "480",
            ppprop: "wikibase_item|disambiguation"
        });
        return getJson(url, signal).then(function (data) {
            var pages = data && data.query && data.query.pages;
            var page = Array.isArray(pages) && pages[0];
            if (!page || typeof page.title !== "string") return null;
            if (page.pageprops && "disambiguation" in page.pageprops) return null;
            if (!titleMatches(query, page.title)) return null;
            var extract = typeof page.extract === "string" ? trimExtract(page.extract) : "";
            if (!extract) return null;
            var thumb = page.thumbnail && typeof page.thumbnail.source === "string" && page.thumbnail.source.indexOf("https://upload.wikimedia.org/") === 0 ? page.thumbnail.source : "";
            return {
                title: page.title,
                description: typeof page.description === "string" ? page.description : "",
                extract: extract,
                thumb: thumb,
                qid: page.pageprops && /^Q\d+$/.test(page.pageprops.wikibase_item || "") ? page.pageprops.wikibase_item : "",
                url: "https://en.wikipedia.org/wiki/" + encodeURIComponent(page.title.replace(/ /g, "_")),
                facts: []
            };
        });
    }

    function parseFull(text) {
        var blocks = [];
        var seenHeading = false;
        var skipping = false;
        String(text).split(/\n+/).forEach(function (line) {
            var l = line.trim();
            if (!l) return;
            var h = /^(={2,6})\s*(.+?)\s*\1$/.exec(l);
            if (h) {
                var level = h[1].length;
                if (level === 2) skipping = SKIP_SECTIONS.test(h[2]);
                seenHeading = true;
                if (!skipping) blocks.push({ h: level, t: h[2] });
                return;
            }
            if (!seenHeading || skipping) return;
            blocks.push({ p: l.replace(/\s+/g, " ") });
        });
        while (blocks.length && blocks[blocks.length - 1].h) blocks.pop();
        return blocks.some(function (b) { return b.p; }) ? blocks : [];
    }

    function loadFull(info) {
        var url = api(WIKIPEDIA, {
            action: "query",
            formatversion: "2",
            prop: "extracts",
            titles: info.title,
            redirects: "1",
            explaintext: "1"
        });
        return getJson(url).then(function (data) {
            var pages = data && data.query && data.query.pages;
            var page = Array.isArray(pages) && pages[0];
            return page && typeof page.extract === "string" ? parseFull(page.extract) : [];
        });
    }

    function redraw(card, info) {
        if (currentInfo !== info || card.hidden) return;
        render(card, info);
    }

    function formatTime(value) {
        var m = /^([+-])(\d+)-(\d\d)-(\d\d)T/.exec(value && value.time);
        if (!m) return "";
        var year = parseInt(m[2], 10);
        var month = parseInt(m[3], 10);
        var day = parseInt(m[4], 10);
        var precision = value.precision;
        var y = m[1] === "-" ? year + " BC" : String(year);
        if (precision >= 11 && month >= 1 && month <= 12 && day >= 1) return day + " " + MONTHS[month - 1] + " " + y;
        if (precision === 10 && month >= 1 && month <= 12) return MONTHS[month - 1] + " " + y;
        return y;
    }

    function loadFacts(info, signal) {
        if (!info.qid) return Promise.resolve([]);
        var claimsUrl = api(WIKIDATA, { action: "wbgetentities", ids: info.qid, props: "claims" });
        return getJson(claimsUrl, signal).then(function (data) {
            var entity = data && data.entities && data.entities[info.qid];
            var claims = (entity && entity.claims) || {};
            var raw = [];
            var ids = [];
            FACTS.forEach(function (f) {
                var statements = (claims[f[0]] || []).filter(function (s) { return s.rank !== "deprecated" && s.mainsnak && s.mainsnak.snaktype === "value"; });
                var preferred = statements.filter(function (s) { return s.rank === "preferred"; });
                if (preferred.length) statements = preferred;
                if (!statements.length) return;
                var limit = f[0] === "P106" ? 3 : 1;
                var values = statements.slice(0, limit).map(function (s) { return s.mainsnak.datavalue && s.mainsnak.datavalue.value; }).filter(Boolean);
                if (!values.length) return;
                if (f[2] === "item") values.forEach(function (v) { if (v && /^Q\d+$/.test(v.id)) ids.push(v.id); });
                raw.push({ label: f[1], type: f[2], values: values });
            });
            if (!raw.length) return [];
            var unique = ids.filter(function (id, i) { return ids.indexOf(id) === i; }).slice(0, 50);
            var labels = unique.length
                ? getJson(api(WIKIDATA, { action: "wbgetentities", ids: unique.join("|"), props: "labels", languages: "en" }), signal).then(function (d) { return (d && d.entities) || {}; })
                : Promise.resolve({});
            return labels.then(function (entities) {
                var out = [];
                raw.forEach(function (r) {
                    var parts = r.values.map(function (v) {
                        if (r.type === "item") {
                            var e = entities[v.id];
                            return e && e.labels && e.labels.en ? e.labels.en.value : "";
                        }
                        if (r.type === "time") return formatTime(v);
                        if (r.type === "quantity") {
                            var n = Number(v.amount);
                            return isFinite(n) ? n.toLocaleString("en") : "";
                        }
                        if (r.type === "url") return typeof v === "string" && /^https:\/\/[^\s]+$/.test(v) && v.length < 120 ? v : "";
                        return "";
                    }).filter(Boolean);
                    if (!parts.length) return;
                    out.push({ label: r.label, text: parts.join(", "), href: r.type === "url" ? parts[0] : "" });
                });
                return out.slice(0, MAX_FACTS);
            });
        });
    }

    function el(tag, className, text) {
        var n = document.createElement(tag);
        if (className) n.className = className;
        if (text != null) n.textContent = text;
        return n;
    }

    function render(card, info) {
        currentInfo = info;
        var inner = el("div", "ans-in");
        if (info.thumb) {
            var img = el("img", "ans-img");
            img.src = info.thumb;
            img.alt = "";
            img.loading = "lazy";
            img.referrerPolicy = "no-referrer";
            inner.append(img);
        }
        var body = el("div", "ans-b");
        body.append(el("h3", "ans-t", info.title));
        if (info.description) body.append(el("p", "ans-d", info.description));
        info.extract.split("\n").forEach(function (para) { body.append(el("p", "ans-x", para)); });
        if (info.facts.length) {
            var dl = el("dl", "ans-f");
            info.facts.forEach(function (f) {
                var dd = el("dd");
                if (f.href) {
                    var a = el("a", "ans-l", new URL(f.href).hostname.replace(/^www\./, ""));
                    a.href = f.href;
                    a.target = "_blank";
                    a.rel = "noopener noreferrer";
                    dd.append(a);
                } else {
                    dd.textContent = f.text;
                }
                dl.append(el("dt", null, f.label), dd);
            });
            body.append(dl);
        }
        var label = info.loadingFull ? "Loading\u2026" : info.fullEmpty ? "Nothing more to show" : info.expanded ? "Show less" : info.fullError ? "Couldn\u2019t load \u2014 try again" : "Show more";
        var toggle = el("button", "ans-more", label);
        toggle.type = "button";
        toggle.disabled = !!(info.loadingFull || info.fullEmpty);
        toggle.setAttribute("aria-expanded", info.expanded ? "true" : "false");
        toggle.addEventListener("click", function () {
            if (info.full) {
                info.expanded = !info.expanded;
                redraw(card, info);
                return;
            }
            if (info.loadingFull) return;
            info.loadingFull = true;
            info.fullError = false;
            redraw(card, info);
            loadFull(info).then(function (blocks) {
                if (blocks.length) {
                    info.full = blocks;
                    info.expanded = true;
                } else {
                    info.fullEmpty = true;
                }
            }, function () {
                info.fullError = true;
            }).then(function () {
                info.loadingFull = false;
                redraw(card, info);
            });
        });
        body.append(toggle);
        if (info.expanded && info.full) {
            var full = el("div", "ans-full");
            info.full.forEach(function (b) {
                if (b.h) full.append(el("h4", b.h > 2 ? "ans-h ans-h2" : "ans-h", b.t));
                else full.append(el("p", "ans-x", b.p));
            });
            body.append(full);
        }
        var more = el("a", "ans-l", "Read more on Wikipedia \u2197");
        more.href = info.url;
        more.target = "_blank";
        more.rel = "noopener noreferrer";
        body.append(more);
        var source = el("p", "ans-s");
        source.append("Text from ");
        var lic = el("a", "ans-l", "Wikipedia");
        lic.href = "https://creativecommons.org/licenses/by-sa/4.0/";
        lic.target = "_blank";
        lic.rel = "noopener noreferrer";
        lic.title = "Licensed under CC BY-SA 4.0";
        source.append(lic, " (CC BY-SA 4.0) \u00B7 facts from Wikidata");
        body.append(source);
        inner.append(body);
        card.replaceChildren(inner);
        card.hidden = false;
    }

    function remember(key, info) {
        if (cache.size >= MAX_CACHE) cache.delete(cache.keys().next().value);
        cache.set(key, info);
    }

    function init(options) {
        var input = options.input;
        var card = options.card;
        var delay = options.delay == null ? 550 : options.delay;
        var timer = 0;
        var controller = null;
        var pendingKey = "";
        var shownKey = "";

        function stop() {
            clearTimeout(timer);
            if (controller) controller.abort();
            controller = null;
            pendingKey = "";
        }

        function hide() {
            stop();
            shownKey = "";
            currentInfo = null;
            card.hidden = true;
            card.replaceChildren();
        }

        function show(key, info) {
            shownKey = key;
            render(card, info);
        }

        function run(text, key) {
            controller = new AbortController();
            var signal = controller.signal;
            pendingKey = key;
            lookup(text, signal).then(function (info) {
                if (signal.aborted) return;
                if (!info) {
                    remember(key, null);
                    hide();
                    return;
                }
                show(key, info);
                return loadFacts(info, signal).then(function (facts) {
                    if (signal.aborted) return;
                    info.facts = facts;
                    remember(key, info);
                    show(key, info);
                }, function () {
                    if (signal.aborted) return;
                    remember(key, info);
                });
            }).catch(function () {
                if (signal.aborted) return;
                pendingKey = "";
            });
        }

        function refresh() {
            var text = input.value;
            if (!options.enabled() || !isCandidate(text) || !options.isPlain(text)) {
                hide();
                return;
            }
            var key = normalize(text);
            if (key === shownKey && !card.hidden) return;
            if (key === pendingKey) return;
            stop();
            if (cache.has(key)) {
                var hit = cache.get(key);
                if (hit) { hit.expanded = false; show(key, hit); } else hide();
                return;
            }
            timer = setTimeout(function () { run(text.trim(), key); }, delay);
        }

        return { refresh: refresh, hide: hide };
    }

    window.initAnswers = init;
    window.AnswersInternals = { normalize: normalize, isCandidate: isCandidate, titleMatches: titleMatches, formatTime: formatTime, trimExtract: trimExtract, parseFull: parseFull };
})();