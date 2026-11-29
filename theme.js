const KEY = "search:settings:v1";
const LEGACY_KEY = "hopbar:settings:v1";

(function applyInitialTheme() {
    try {
        const saved = JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY) || "{}");
        let theme = saved && saved.theme;
        if (theme !== "light" && theme !== "dark") theme = matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        document.documentElement.setAttribute("data-theme", theme);
    } catch { }
})();
