// Shared by the server layout (inline <head> script) and the client theme hook,
// so it lives outside the "use client" module.
export const THEME_STORAGE_KEY = "lankasave.theme.v1";

/**
 * Inline script for <head>: applies the saved theme (or the OS preference) before
 * first paint so the page never flashes the wrong colours.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}})();`;
