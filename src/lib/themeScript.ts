// Shared by the server layout (inline <head> script) and the client theme hook,
// so it lives outside the "use client" module.
export const THEME_STORAGE_KEY = "lankasave.theme.v1";

/**
 * Inline script for <head>, run before React hydrates:
 * 1. Applies the saved theme (or the OS preference) before first paint so the
 *    page never flashes the wrong colours.
 * 2. Cleans up what Netlify's edge inserts into <head>: a line break followed by
 *    a "hosted on Netlify" HTML comment. React skips comments when hydrating,
 *    but the line break becomes a whitespace text node, and text inside <head>
 *    makes React report a hydration mismatch (minified error #418), throw away
 *    the server HTML and re-render the whole page (which also wipes the theme
 *    attribute set above). React never renders text or Netlify comments in
 *    <head>, so removing whitespace-only text nodes and Netlify comments there
 *    is safe.
 */
export const themeInitScript = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t!=="light"&&t!=="dark"){t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.dataset.theme=t}catch(e){document.documentElement.dataset.theme="light"}try{var n=document.head.childNodes;for(var i=n.length-1;i>=0;i--){var c=n[i];if((c.nodeType===8&&/netlify/i.test(c.nodeValue||""))||(c.nodeType===3&&!/\\S/.test(c.nodeValue||"")))c.parentNode.removeChild(c)}}catch(e){}})();`;
