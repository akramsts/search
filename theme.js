const KEY = "search:settings:v1";
const LEGACY_KEY = "hopbar:settings:v1";
const darkQuery = matchMedia("(prefers-color-scheme: dark)");

const resolveTheme = setting => setting === "light" || setting === "dark" ? setting : darkQuery.matches ? "dark" : "light";

function savedTheme() {
    try {
        return JSON.parse(localStorage.getItem(KEY) || localStorage.getItem(LEGACY_KEY) || "{}").theme;
    } catch {
        return null;
    }
}

document.documentElement.setAttribute("data-theme", resolveTheme(savedTheme()));