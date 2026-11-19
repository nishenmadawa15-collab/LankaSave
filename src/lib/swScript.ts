/**
 * Inline <head> script that registers public/sw.js after load, so the service
 * worker never competes with the first paint for bandwidth.
 *
 * Production only — a service worker in `next dev` serves stale chunks after a
 * rebuild and wastes an afternoon. See RootDocument.
 *
 * Kill switch, if a release of sw.js ever misbehaves: replace public/sw.js with
 * `self.addEventListener("install",()=>self.skipWaiting());self.addEventListener("activate",(e)=>e.waitUntil(caches.keys().then((k)=>Promise.all(k.map((c)=>caches.delete(c)))).then(()=>self.registration.unregister())));`
 * and ship it; every browser picks it up on its next visit.
 */
export const swRegisterScript = `(function(){if(!("serviceWorker"in navigator))return;window.addEventListener("load",function(){navigator.serviceWorker.register("/sw.js").catch(function(){})})})();`;
