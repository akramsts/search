const KEY = "search:settings:v1";
const LEGACY_KEY = "hopbar:settings:v1";
const ACCOUNT_KEY = "search:account:v1";
const darkQuery = matchMedia("(prefers-color-scheme: dark)");

const resolveTheme = setting => setting === "light" || setting === "dark" ? setting : darkQuery.matches ? "dark" : "light";

function readStored(key) {
    try {
        return JSON.parse(localStorage.getItem(key));
    } catch {
        return null;
    }
}

function renderAccount(name) {
    const root = document.documentElement;
    root.toggleAttribute("data-signed-in", Boolean(name));
    if (name) root.style.setProperty("--account-name", JSON.stringify(name));
}

const storedSettings = readStored(KEY) ?? readStored(LEGACY_KEY);
document.documentElement.setAttribute("data-theme", resolveTheme(storedSettings && storedSettings.theme));
renderAccount(readStored(ACCOUNT_KEY));