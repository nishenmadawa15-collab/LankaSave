// cPanel "Setup Node.js App" (Phusion Passenger) startup file.
// Copied into the hosting bundle as `app.js` by scripts/package-standalone.mjs.
//
// Why a wrapper instead of pointing Passenger at server.js directly:
// CloudLinux's Node.js selector (used by most cPanel hosts) keeps the app's
// npm packages in its own virtual environment and puts a `node_modules`
// SYMLINK in the application root — it complains about, or replaces, a real
// `node_modules` folder there. The Next.js standalone server ships its own
// traced `node_modules`, so it lives one level down in `server/` and this file
// just starts it (Node resolves `server/node_modules` from `server/server.js`,
// and server.js switches the working directory to `server/` itself).
//
// Passenger takes over the server's first `listen()` call, so PORT/HOSTNAME are
// ignored under Passenger. When run by hand (`node app.js`), server.js uses
// PORT (default 3000) and HOSTNAME (default 0.0.0.0) — set HOSTNAME=127.0.0.1
// to keep a manual test server private.
"use strict";
/* eslint-disable @typescript-eslint/no-require-imports -- plain CommonJS, like server.js */

require(require("node:path").join(__dirname, "server", "server.js"));
