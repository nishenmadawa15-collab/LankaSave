# Deploying LankaSave to a cPanel Node.js host

This guide takes LankaSave from GitHub to a live website on a Sri Lankan cPanel
hosting plan with Node.js and MySQL. Follow the parts in order. Each step is
short. Where a detail depends on your hosting company, the guide says
**"check in your control panel"** — screens and names differ a little between
providers.

**In five lines:**
1. Buy a cPanel plan with "Setup Node.js App" (Node 20/22) + MySQL, and a domain.
2. In cPanel: create the MySQL database and user, import `0000_init.sql` in phpMyAdmin, create the `no-reply@` email account.
3. In GitHub: set the `NEXT_PUBLIC_SITE_URL` variable, run "Build hosting bundle", download the artifact.
4. In cPanel: upload and extract the bundle outside `public_html`, create the Node.js app (startup file `app.js`), add the environment variables, restart.
5. Turn on AutoSSL + force HTTPS, then run the smoke tests in Part H.

Contents:
[A. What to buy](#a-what-to-buy) ·
[B. Database](#b-create-the-mysql-database) ·
[C. Tables](#c-create-the-tables-schema) ·
[D. Email](#d-create-the-email-account) ·
[E. Get the build](#e-get-the-build-from-github) ·
[F. Node.js app](#f-create-the-nodejs-app-in-cpanel) ·
[G. Domain & HTTPS](#g-dns-https-and-redirects) ·
[H. Smoke tests](#h-smoke-tests) ·
[I. Updates, backups, monitoring](#i-updates-rollback-backups-monitoring) ·
[J. Netlify preview](#j-the-netlify-preview-after-launch) ·
[K. Troubleshooting](#k-troubleshooting) ·
[Reference](#reference-for-developers)

---

## A. What to buy

### Hosting plan checklist

Ask the provider (or read the plan page) and tick each line before you pay.

| Need | Why | Must / nice |
|---|---|---|
| cPanel with **"Setup Node.js App"** (Phusion Passenger / CloudLinux Node.js Selector) | This is how the site runs | **Must** |
| **Node.js 20 or 22** available in that screen (20.9 or newer) | Next.js 16 needs Node 20.9+ | **Must** |
| **MySQL 8** or **MariaDB 10.6+**, with phpMyAdmin | Accounts and saved plans | **Must** |
| **At least 1 GB RAM** for your account (CloudLinux "LVE" memory limit) | The Node process uses about 200–400 MB; less RAM gives random 503 errors | **Must** |
| **Free AutoSSL** (Let's Encrypt or Sectigo) | HTTPS; sign-in cookies need it | **Must** |
| **Email accounts with SMTP** (not just forwarding) | Verification and password-reset emails | **Must** |
| **MySQL max connections ≥ 10 per user** | The app keeps up to 5 connections per Node process | **Must** (ask) |
| **SSH or cPanel "Terminal"** access | Easier updates, migrations and log reading | Strongly preferred |
| **Daily backups** (files + databases) kept 7+ days, with restore button | Recovery from mistakes | Strongly preferred |
| Disk ≥ 5 GB and **inode limit ≥ 100,000** | One bundle is ~45 MB and ~3,000 files; you keep 2–3 copies plus email | Nice |
| Server location in Sri Lanka or Singapore | Faster for local visitors | Nice |

Avoid plans that say "Node.js not supported", "static sites only", or that only
offer Node through "Application Manager" with no environment-variable screen.

### Domain

- **.lk** (e.g. `lankasave.lk`): looks local and trusted. Sold by the LK Domain
  Registry and its accredited resellers. Usually costs more per year than .com,
  and some .lk names need extra details or documents. Check the price and rules
  with the seller.
- **.com** (e.g. `lankasave.com`): cheaper, registered in minutes, fine if you
  want visitors outside Sri Lanka too.
- You can buy both and point one to the other later.
- **Buy the domain from the same company as the hosting** if you can. Then DNS
  is set up for you and "Email Deliverability" can fix SPF/DKIM in one click.
- Turn on auto-renew. An expired domain takes the site and email down.

This guide uses `lankasave.lk` as the example. Use your real domain everywhere.

---

## B. Create the MySQL database

In cPanel, open **MySQL® Databases** (or "Manage My Databases").

1. **Create New Database**: name it `lankasave`. cPanel adds your username in
   front, e.g. `cpuser_lankasave`. Write down the full name.
2. **Add New User**: name `lsapp` (becomes `cpuser_lsapp`). Use the
   **Password Generator** — a long random password. Save it in a password manager.
   Avoid the characters `@ : / ? #` if you can (otherwise see step 4).
3. **Add User To Database**: pick `cpuser_lsapp` and `cpuser_lankasave`, tick
   **ALL PRIVILEGES**, click **Make Changes**. Grant it on this database only —
   never use your main cPanel login for the app.
4. Build your connection string (you need it in Part F):

   ```
   mysql://cpuser_lsapp:PASSWORD@localhost:3306/cpuser_lankasave
   ```

   - The host is almost always `localhost` on cPanel (check in your control panel).
   - If the password has special characters, replace them: `@` → `%40`,
     `#` → `%23`, `/` → `%2F`, `:` → `%3A`, `?` → `%3F`.
5. Connection limit: each running copy of the app opens up to **5** database
   connections. Ask your host what "max_user_connections" is; 10 or more is fine.

---

## C. Create the tables (schema)

Do this once, on the new empty database. You need the file
`drizzle/phpmyadmin/0000_init.sql` — it is inside the hosting bundle (Part E)
and in the GitHub repository.

### Option 1 — phpMyAdmin (easiest)

1. cPanel → **phpMyAdmin**.
2. Click your database `cpuser_lankasave` in the left list.
3. Open the **Import** tab → **Choose File** → `0000_init.sql` from the
   `drizzle/phpmyadmin/` folder. Leave the other settings as they are.
4. Click **Import** (or "Go"). You should see a green success message.
5. The left list should now show 7 tables: `account`, `rate_limit`,
   `saved_plans`, `session`, `user`, `verification`, `__drizzle_migrations`.

The last table records which migration was applied, so later updates know
what is already done. **Import a file only into a database that doesn't have
those tables yet** — importing twice gives "table already exists" errors.

### Option 2 — Terminal (after Part F, if you have SSH or cPanel Terminal)

The bundle contains a small migration tool that needs nothing installed.

1. cPanel → **Setup Node.js App** → your app. Copy the command shown at the
   top ("Enter to the virtual environment…") and run it in **Terminal**. This
   puts the right `node` on the path and moves into the app folder.
2. Paste your connection string without it being shown or saved in history:

   ```sh
   read -rs DATABASE_URL && export DATABASE_URL
   node migrate.mjs --status   # lists migrations: applied / PENDING
   node migrate.mjs            # applies the pending ones
   ```

It uses the same records as phpMyAdmin Option 1 and as `npm run db:migrate`,
so you can mix the methods safely.

### Option 3 — from a developer's computer

With the full repository and `npm ci` done, and cPanel **Remote MySQL®**
allowing your computer's IP address:
`DATABASE_URL="mysql://…@your-server-host:3306/…" npm run db:migrate`.
Remove the Remote MySQL entry afterwards.

---

## D. Create the email account

The site sends verification and password-reset emails from `no-reply@`.

1. cPanel → **Email Accounts** → **Create**. Username `no-reply`, a strong
   generated password, storage 250 MB is plenty.
2. Click **Connect Devices** next to the new account. Note the **Outgoing
   Server (SMTP)** host and the **SSL/TLS** port. Usually:
   - `SMTP_HOST` = `mail.lankasave.lk` (or the server's own name — check in your control panel)
   - `SMTP_PORT` = `465` (SSL/TLS). If only 587 is offered, use `587` (STARTTLS).
   - `SMTP_USER` = `no-reply@lankasave.lk`
   - `SMTP_PASSWORD` = the password from step 1
3. cPanel → **Email Deliverability**. For your domain, if SPF or DKIM shows a
   problem, click **Repair** / **Install the suggested record**. If your DNS is
   somewhere else, copy the suggested records there.
4. Add a **DMARC** record (cPanel → **Zone Editor** → Add Record → TXT):
   - Name: `_dmarc.lankasave.lk`
   - Value: `v=DMARC1; p=none; rua=mailto:postmaster@lankasave.lk`
   After a month with no problems, change `p=none` to `p=quarantine`.
5. Optional: create `postmaster@` (or a forwarder to your own inbox) so DMARC
   reports and bounces reach you.

---

## E. Get the build from GitHub

The site is built automatically by GitHub Actions on Linux (the host runs
Linux, and some parts of the build are Linux-specific — never upload a build
made on Windows).

### First: tell the build your domain

Settings that start with `NEXT_PUBLIC_` are **baked into the build**. Changing
them in cPanel later does nothing — you must make a new build.

1. GitHub → your repository → **Settings** → **Secrets and variables** →
   **Actions** → **Variables** tab → **New repository variable**.
2. Add:
   - `NEXT_PUBLIC_SITE_URL` = `https://lankasave.lk` (your real domain, `https://`, no slash at the end)
   - `NEXT_PUBLIC_ACCOUNTS_ENABLED` = `true`
3. Use the **Variables** tab, not "Secrets" — these values are public anyway.
   Never put the database password or auth secret in GitHub.

### Then: build and download

1. GitHub → **Actions** → **Build hosting bundle** (left list).
2. Click **Run workflow** → branch `main` → **Run workflow**. (It also runs
   by itself on every push to `main`.)
3. Wait for the green tick (about 5 minutes). Open the run.
4. At the bottom, under **Artifacts**, click `lankasave-hosting-…` to download.
5. GitHub always delivers artifacts as a `.zip`. **Unzip it on your computer.**
   Inside is `lankasave-hosting-0.1.0-abc1234.tar.gz` — that is the file you
   upload. Artifacts are kept for 14 days; run the workflow again for a fresh one.

### What is inside the bundle

```
lankasave-hosting/          ← this folder becomes the "Application root"
├── app.js                  ← startup file (starts server/server.js)
├── package.json            ← no dependencies; nothing to install
├── README.txt              ← version, commit, baked-in settings, quick steps
├── .env.example            ← list of environment variables (no secrets)
├── migrate.mjs             ← database migration tool (Part C, Option 2)
├── drizzle/                ← SQL migrations; drizzle/phpmyadmin/ = import files
├── tools/node_modules/     ← mysql2, used only by migrate.mjs
└── server/                 ← the website itself (Next.js standalone server)
    ├── server.js
    ├── .next/              ← compiled pages + .next/static (CSS/JS)
    ├── node_modules/       ← only the packages the server needs
    └── public/             ← images and icons
```

Why `app.js` and a `server/` folder: on most cPanel hosts (CloudLinux), the
Node.js screen manages a `node_modules` link in the application root and
dislikes a real `node_modules` folder there. Keeping the server's own
`node_modules` one level down avoids that conflict.

---

## F. Create the Node.js app in cPanel

### 1. Upload and extract

1. cPanel → **File Manager**. Go to your **home folder** (`/home/cpuser`),
   **not** `public_html`. The app's files must not be inside `public_html`.
2. **Upload** the `.tar.gz` file there.
3. Right-click it → **Extract** → extract into `/home/cpuser`. You get the
   folder `/home/cpuser/lankasave-hosting`.
4. Rename that folder to `lankasave` (right-click → Rename). This is your
   application root. Delete the uploaded `.tar.gz` afterwards.

   (SFTP alternative: upload the `.tar.gz` with FileZilla, then in Terminal:
   `tar -xzf lankasave-hosting-*.tar.gz && mv lankasave-hosting lankasave`.)

### 2. Create the application

cPanel → **Setup Node.js App** → **Create Application**:

| Field | Value |
|---|---|
| Node.js version | **22** (or 20 — the newest 20.x/22.x offered) |
| Application mode | **Production** |
| Application root | `lankasave` (the folder from step 1) |
| Application URL | your domain, e.g. `lankasave.lk`, with the path left empty |
| Application startup file | `app.js` |
| Passenger log file | `/home/cpuser/logs/lankasave.log` (if this field exists) |

Click **Create**. **Do not click "Run NPM Install"** — everything is already in
the bundle. (If you click it by mistake, nothing breaks: `package.json` has no
dependencies.)

### 3. Environment variables

On the same screen, under **Environment variables**, click **Add Variable**
for each line below, then **Save**.

| Name | Value |
|---|---|
| `DATABASE_URL` | `mysql://cpuser_lsapp:PASSWORD@localhost:3306/cpuser_lankasave` (Part B) |
| `BETTER_AUTH_SECRET` | a new random secret, see below |
| `BETTER_AUTH_URL` | `https://lankasave.lk` (same as `NEXT_PUBLIC_SITE_URL`, no slash at the end) |
| `EMAIL_TRANSPORT` | `smtp` |
| `SMTP_HOST` | from Part D, e.g. `mail.lankasave.lk` |
| `SMTP_PORT` | `465` (or `587`) |
| `SMTP_USER` | `no-reply@lankasave.lk` |
| `SMTP_PASSWORD` | the email account's password |
| `EMAIL_FROM` | `LankaSave <no-reply@lankasave.lk>` |
| `NEXT_PUBLIC_SITE_URL` | `https://lankasave.lk` (already baked in; set it here too so both agree) |
| `NEXT_PUBLIC_ACCOUNTS_ENABLED` | `true` (same reason) |
| `TRUSTED_PROXIES` | leave out for now — see Part K, "Everyone gets *Too many requests*" |

Make the secret once, on any computer with Node.js (or in cPanel Terminal):

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Keep it in your password manager. Changing it later signs everyone out.
Do **not** set `PORT` or `NODE_ENV` — Passenger and the app handle them.

### 4. Start

1. Click **Restart** (or **Start App**).
2. If you haven't created the tables yet, do Part C now.
3. Open `http://lankasave.lk/api/health` (HTTPS comes in Part G). You should see
   `{"ok":true,"time":"…","version":"…"}`. If not, see Part K.

---

## G. DNS, HTTPS and redirects

1. **DNS**: if the domain was bought with the hosting, it already points to the
   server. Otherwise, at your domain seller, set the **nameservers** to the ones
   your host gave you (or an `A` record for `@` and `www` to the server IP).
   Changes can take a few hours.
2. **HTTPS**: cPanel → **SSL/TLS Status** → select the domain and `www.` →
   **Run AutoSSL**. Wait until both show a green lock.
3. **Force HTTPS**: cPanel → **Domains** → turn on **Force HTTPS Redirect** for
   the domain. If your cPanel has no such switch, add these lines at the **very
   top** of the `.htaccess` file in the domain's document root (usually
   `public_html/.htaccess`; show hidden files in File Manager). Leave the
   `CLOUDLINUX PASSENGER CONFIGURATION` block that cPanel wrote there untouched.

   ```apache
   RewriteEngine On
   RewriteCond %{HTTPS} !=on
   RewriteRule ^ https://%{HTTP_HOST}%{REQUEST_URI} [L,R=301]
   # Optional: send www.lankasave.lk to lankasave.lk
   RewriteCond %{HTTP_HOST} ^www\.(.+)$ [NC]
   RewriteRule ^ https://%1%{REQUEST_URI} [L,R=301]
   ```

4. The app already sends **HSTS** (`Strict-Transport-Security`) and the other
   security headers itself. Don't add them again in `.htaccess` (duplicates
   can confuse browsers). Note: HSTS tells browsers to use HTTPS for a long time,
   so get HTTPS working before announcing the site.

---

## H. Smoke tests

Do these after every first deploy and after big updates. Use a real email
address you can read (not `@example.com`).

1. `https://lankasave.lk/api/health` → `{"ok":true,…}`.
   This proves the Node app is up. It does **not** touch the database — sign-in
   (step 5) proves the database works.
2. Home page loads with images and styles; switch Sinhala / Tamil / English; dark mode.
3. `https://lankasave.lk/guides`, `/privacy`, `/terms`, `/sitemap.xml`,
   `/robots.txt` load. The sitemap and robots.txt must show **your domain**,
   not `netlify.app` or `localhost` (if they do, `NEXT_PUBLIC_SITE_URL` was
   wrong at build time — fix the GitHub variable and rebuild).
4. **Sign up** with your email → the verification email arrives within a
   minute (check spam) → click the link.
5. **Sign in** → make a plan in the calculator → **save** it.
6. Open **Account** → reopen the saved plan → rename it → **Export my data**
   (a JSON file downloads) → delete the plan.
7. **Forgot password** → the reset email arrives → set a new password → sign in.
8. **Delete account** (needs your password) → you are signed out; signing in
   again fails.
9. **Security headers**: open <https://securityheaders.com>, enter your domain.
   Expect `Content-Security-Policy`, `Strict-Transport-Security`,
   `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`,
   `Permissions-Policy`. Or in Terminal: `curl -sI https://lankasave.lk/ | grep -i -E "strict|content-security|x-frame"`.
10. Browser developer tools (F12) → **Console**: no red errors; no "mixed content" warnings.
11. Try `http://lankasave.lk` → it must jump to `https://`.

---

## I. Updates, rollback, backups, monitoring

### Updating to a new version

1. Push the change to `main` (or run the workflow by hand) and download the new
   artifact (Part E).
2. **Back up the database first** if the update mentions a database change:
   phpMyAdmin → your database → **Export** → Quick → SQL → Go.
3. Upload the new `.tar.gz` to your home folder and extract it. You get
   `/home/cpuser/lankasave-hosting` next to your live `/home/cpuser/lankasave`.
4. In `lankasave`: rename `server` → `server-previous` (delete any older
   `server-previous` first). Then **move** these from the new
   `lankasave-hosting` into `lankasave`, replacing the old ones:
   `server/`, `tools/`, `drizzle/`, `app.js`, `migrate.mjs`, `package.json`,
   `README.txt`, `.env.example`.
5. If the update has new migrations: run `node migrate.mjs` (Part C, Option 2).
   Without Terminal: import only the **new** files from `drizzle/phpmyadmin/`
   in phpMyAdmin (never `0000_init.sql` again).
6. **Setup Node.js App** → **Restart**. Run the smoke tests 1–5.
7. Delete the empty `lankasave-hosting` folder and the `.tar.gz`.

(Terminal shortcut for steps 4 and 6, run in your home folder:
`cd lankasave && rm -rf server-previous && mv server server-previous && cp -r ../lankasave-hosting/. . && mkdir -p tmp && touch tmp/restart.txt`.)

### Rollback

If the new version misbehaves: in `lankasave`, rename `server` → `server-broken`,
rename `server-previous` → `server`, click **Restart**. If the update changed
the database, restore the backup from step 2 as well (phpMyAdmin → Import).
Also keep the previous `.tar.gz` on your computer.

### Backups

- cPanel **Backup** / **JetBackup**: check that daily backups include your
  databases and home folder (check in your control panel).
- Once a month, download a copy to your computer: phpMyAdmin → Export (or
  cPanel Backup → "Download a MySQL Database Backup"). Keep 3 months.
- Keep the environment variable values in your password manager — they are not
  in GitHub and not in the bundle.

### Monitoring

Create a free uptime monitor (for example UptimeRobot or Better Stack) that
checks `https://lankasave.lk/api/health` every 5 minutes and emails you when it
fails. Also watch for the SSL certificate expiry warning emails from cPanel.

---

## J. The Netlify preview after launch

Netlify keeps building the site from GitHub as a preview. Once the real domain
is live, in Netlify → **Site configuration** → **Environment variables**:

1. `NEXT_PUBLIC_SITE_URL` = `https://lankasave.lk` — canonical links point to the real site.
2. `SITE_NOINDEX` = `true` — search engines won't index the preview.
3. Keep `NEXT_PUBLIC_ACCOUNTS_ENABLED` **unset** (or `false`). Netlify has no
   database, so the account features must stay hidden there.
4. **Deploys** → **Trigger deploy** → **Clear cache and deploy site** (these
   values are read at build time).

Or replace the preview with a redirect to the real domain.

---

## K. Troubleshooting

**"We're sorry, but something went wrong" / Passenger error page / 503**
The app didn't start. Look at the log (below). Common causes: a missing or
wrong environment variable, the wrong startup file (must be `app.js`), wrong
Node version (must be 20.9+), or the account ran out of memory.

**Where the logs are** (check in your control panel)
- The "Passenger log file" you set in Part F, e.g. `~/logs/lankasave.log`.
- Otherwise a `stderr.log` in the application root, or cPanel → **Metrics** → **Errors**.
- Email problems are logged as `[auth] failed to send … email: …`.

**"Cannot find module …"**
- The startup file is not `app.js`, or the application root is not the folder
  that contains `app.js` and `server/`.
- The upload/extract was incomplete — extract the `.tar.gz` again.
- The bundle was built on Windows or macOS — use the GitHub Actions build.
- Someone clicked "Run NPM Install" and the host replaced folders — re-extract.

**502 / 503 errors that come and go, or the app restarts by itself**
Usually the memory limit. cPanel → **Resource Usage** shows if you hit it. Ask
the host for more memory, or a plan with at least 1 GB. Passenger also stops
an idle app; the first visit after a quiet period takes a few seconds.

**Images don't show, or `/_next/image` errors in the log**
The image optimizer (sharp) couldn't load on this server (very old Linux).
Tell the developer; the fix is a one-line config change (`images.unoptimized`).

**Sign-in/sign-up says "Invalid origin" or cookies don't stick**
`BETTER_AUTH_URL` must exactly equal the address in the browser, including
`https://` and with or without `www`. Pick one, redirect the other (Part G).

**Database errors ("Access denied", "ER_NO_SUCH_TABLE", "Too many connections")**
- Access denied: check the user/password in `DATABASE_URL` and that the user was
  added to the database with ALL PRIVILEGES (Part B). Encode special characters.
- No such table: the tables were not created — Part C.
- Too many connections: ask the host for a higher `max_user_connections`.

**Emails don't arrive or land in spam**
- Check the log for SMTP errors. Try port `587` if `465` fails (and the reverse).
- `SMTP_USER` and the address in `EMAIL_FROM` should be the same mailbox.
- Fix SPF/DKIM in **Email Deliverability**; add DMARC (Part D).
- Ask the recipient to mark the first email "Not spam".

**Everyone gets "Too many requests" at once**
Sign-in and sign-up are rate-limited per visitor IP address. If the host or a
CDN (e.g. Cloudflare) puts its own address into the `X-Forwarded-For` header,
all visitors look like one visitor. Set `TRUSTED_PROXIES` to the proxy IPs or
ranges, comma-separated (e.g. Cloudflare's published IP ranges, or the address
the host gives you), then restart. Ask your host which proxies sit in front of
the app.

**Changes to `NEXT_PUBLIC_...` in cPanel do nothing**
Those are baked into the build. Change the GitHub variable (Part E) and deploy a
new build.

**The sitemap/robots/share previews show the wrong domain**
Same cause: `NEXT_PUBLIC_SITE_URL` at build time. Rebuild.

---

## Reference (for developers)

- Build locally: `npm run build && node scripts/package-standalone.mjs` →
  `dist/lankasave-hosting/` + `dist/lankasave-hosting-<version>-<commit>.tar.gz`
  (+ `.zip` when a zip tool exists). A Windows build contains Windows `sharp`
  binaries — for local testing only.
- Test the bundle locally: in `dist/lankasave-hosting`,
  `PORT=3130 HOSTNAME=127.0.0.1 BETTER_AUTH_URL=http://localhost:3130 DATABASE_URL=… BETTER_AUTH_SECRET=… EMAIL_TRANSPORT=console node app.js`.
- `next.config.ts` sets `output: "standalone"` except on Netlify
  (`NETLIFY=true`), where Netlify's Next.js runtime picks its own output mode.
- `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ACCOUNTS_ENABLED` and `SITE_NOINDEX` are
  read at build time. Everything else is read at runtime from the panel.
- The packaging script removes any `.env*` file from the standalone output, so
  local secrets never reach the bundle.
- Server-side packages (better-auth, drizzle-orm, mysql2, nodemailer) are
  compiled into `server/.next/server/chunks`; `server/node_modules` only holds
  Next.js, React and sharp.
- `/api/health` returns `{ ok, time, version }` (version from `package.json`),
  `Cache-Control: no-store`, no database call.
- CI: `.github/workflows/build.yml` (type-check, lint, unit tests — the MySQL
  integration suite skips without `DATABASE_URL` — build, package, upload
  `dist/*.tar.gz`, kept 14 days).
- All environment variables: `.env.example`.
