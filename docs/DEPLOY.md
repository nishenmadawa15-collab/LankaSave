# Deploying LankaSave to the Plesk host

This guide takes LankaSave from GitHub to a live website on the project's real
host: a **Plesk Obsidian** subscription (Web Host Edition, panel version
18.0.81) from SriLanka Hosting, with Node.js and MySQL. Follow the parts in
order. Each step is short.

Plesk screens move between versions and providers. Where the layout may differ
on your panel, the guide says **"if your panel differs, look for X"** instead of
inventing a click path.

Two things in here are **not optional** and are easy to miss:

- **Part F.3** — the application files must sit *outside* the document root, or
  the whole source tree becomes downloadable from the web.
- **Part F.5** — `TRUSTED_PROXIES` must be set, or ten bad sign-ins lock every
  visitor out of sign-in for five minutes.
- **Part B** — the website and the migrations use **two different** database
  users. The one the website connects as must not be able to drop tables.

**In five lines:**
1. Confirm the subscription can host this site (Part A) — a **second** domain needs a paid add-on.
2. In Plesk: create the MySQL database and its **two** users, import `0000_init.sql`, create the `hello@` mail account.
3. In GitHub: set the `NEXT_PUBLIC_SITE_URL` variable, run "Build hosting bundle", download the artifact, **verify it against `SHA256SUMS`**.
4. In Plesk: put the bundle in a folder **outside** `httpdocs`, create the Node.js app (startup file `app.js`), add the environment variables, restart.
5. Issue the free certificate, turn on the 301 HTTP→HTTPS redirect, then run every smoke test in Part H — including the four that prove the security settings took effect.

Contents:
[A. What you need](#a-what-you-need) ·
[B. Database](#b-create-the-mysql-database-and-its-two-users) ·
[C. Tables](#c-create-the-tables-schema) ·
[D. Email](#d-create-the-email-account) ·
[E. Get the build](#e-get-the-build) ·
[F. Node.js app](#f-create-the-nodejs-app-in-plesk) ·
[G. Domain & HTTPS](#g-dns-https-and-redirects) ·
[H. Smoke tests](#h-smoke-tests) ·
[I. Updates, backups, monitoring](#i-updates-rollback-backups-monitoring) ·
[J. Netlify preview](#j-the-netlify-preview-after-launch) ·
[K. Troubleshooting](#k-troubleshooting) ·
[L. Google sign-in (optional)](#l-optional-google-sign-in) ·
[M. Analytics (optional)](#m-optional-self-hosted-umami-analytics) ·
[N. Error reporting (optional)](#n-optional-sentry-error-reporting) ·
[Reference](#reference-for-developers)

---

## A. What you need

### The host as it stands today

Checked in the panel on the date this guide was written:

| Thing | Value on this host | What it means for the deploy |
|---|---|---|
| Panel | Plesk Obsidian **18.0.81**, Web Host Edition | Everything below is in Plesk, not cPanel. The server node's panel is on port **8443** (`https://your-server:8443`). |
| Node.js | **24.22.3**, under the domain's **Dev Tools** | Matches CI. Pick 24 when creating the app. |
| Git | Available in Plesk (**Dev Tools → Git**) | The panel can pull from GitHub directly — see Part E, path 2. |
| PHP / Composer | PHP 8.4.27, Composer present | Not used by LankaSave. Ignore them. |
| Database | MySQL, managed under **Databases** | Part B. |
| TLS | **SSL/TLS Certificates** (free certificate available) | Part G. |
| Security extras | **Imunify** and a **Web Application Firewall** are installed | Nothing to configure for this app, but see Part K if legitimate requests get blocked. |
| Existing site | Document root `httpdocs/public`; one domain on the subscription | Important: see "Where LankaSave goes" below. |
| Plan | "Pay as you Go Web Hosting", billed monthly | — |
| Disk quota | **6,144 MB** (~3.1 GB free) | One bundle is ~45 MB. Keeping the previous `server/` for rollback is comfortable; building on the server is not — see Part E. |
| Bandwidth | **10,240 MB / month** | Fine for a launch. Watch it if the site takes off. |
| Linux system user | The subscription's own user | Files land under `/var/www/vhosts/<your-domain>/`. |

### Where LankaSave goes — read this before anything else

The subscription currently hosts **exactly one domain**, and that domain's
document root is `httpdocs/public`. You have two choices:

1. **Replace / reuse the existing domain.** Nothing extra to buy. The existing
   site stops being served once you point the domain at the Node.js app.
2. **Add a second website.** This requires the **"Plesk Extra Accounts"
   add-on — Rs. 194/month**, bought in the provider's client area under
   **Upgrade/Downgrade**. This is a prerequisite, not a footnote: without it the
   panel's **Websites & Domains** page offers only **Add Subdomain**, and there
   is no **Add Domain** button at all. Buy the add-on *first*, confirm **Add
   Domain** has appeared, and only then start Part B.

A subdomain (e.g. `app.your-domain.lk`) works technically and costs nothing, but
it is a poor home for the main site: links, search results and share previews
all carry the subdomain forever.

### Domain

- **.lk** (e.g. `lankasave.lk`): looks local and trusted. Sold by the LK Domain
  Registry and its accredited resellers. Usually costs more per year than .com,
  and some .lk names need extra details or documents. Check the price and rules
  with the seller.
- **.com** (e.g. `lankasave.com`): cheaper, registered in minutes, fine if you
  want visitors outside Sri Lanka too.
- You can buy both and point one to the other later.
- **Buying the domain from the same company as the hosting** keeps DNS in this
  panel, which makes Part D and Part G one-click jobs.
- Turn on auto-renew. An expired domain takes the site and email down.

This guide uses `lankasave.lk` as the example domain and
`/var/www/vhosts/lankasave.lk/` as the example subscription folder. Use your
real values everywhere.

---

## B. Create the MySQL database and its two users

One database, **two users**. This is not optional tidiness:

| User | Used by | Privileges |
|---|---|---|
| `lsapp` | the running website, every request | `SELECT, INSERT, UPDATE, DELETE` |
| `lsddl` | `db:migrate` / `db:status` only, by hand | the above **plus** `CREATE, ALTER, DROP, INDEX, REFERENCES` |

The website never gets `DROP` or `ALTER`. With a single all-privileges user, one
SQL-injection bug anywhere in the app — or one mistaken migration run against
the wrong database — can delete every table. With the split, the worst an
injection in a request can do is read and change rows; it cannot destroy the
schema, and `DROP TABLE` from a web request fails with "command denied".

### 1. The database

Plesk → **Databases** (in the left menu, or **Websites & Domains → Databases**).

**Add Database**. Name it `lankasave`. Plesk may prefix it with the subscription
name — write down the **full** name it shows afterwards and use that everywhere
below in place of `lankasave`.

### 2. The two users

Create them in Plesk first, so the panel knows about them: **Add Database User**
twice — `lsapp` and `lsddl`, each with **Generate** for the password, each with
access to **this database only**. Save both passwords in a password manager.
Avoid the characters `@ : / ? #` in them if you can (otherwise see step 4).

Plesk's user form has no control fine-grained enough for this, so set the exact
privileges in SQL. Open the database's **Webadmin / phpMyAdmin** from the
Databases page (or any client connected as the subscription's own database
admin user) and run, on the **SQL** tab:

```sql
-- The application user: read and write rows, nothing else.
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'lsapp'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE
  ON `lankasave`.* TO 'lsapp'@'localhost';

-- The migration user: the same, plus the schema changes migrations make.
-- INSERT is needed for the __drizzle_migrations bookkeeping row; SELECT,
-- UPDATE and DELETE for migrations that backfill or clean up data.
-- REFERENCES is what MySQL requires to create a foreign key.
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'lsddl'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES
  ON `lankasave`.* TO 'lsddl'@'localhost';

FLUSH PRIVILEGES;
```

If the users do not exist yet (you are creating them entirely in SQL rather than
in the panel), put these two statements before the grants — MySQL 8.4 keeps its
default `caching_sha2_password` plugin, which `mysql2` speaks, so do not add an
`IDENTIFIED WITH mysql_native_password` clause:

```sql
CREATE USER IF NOT EXISTS 'lsapp'@'localhost' IDENTIFIED BY 'APP-PASSWORD-HERE';
CREATE USER IF NOT EXISTS 'lsddl'@'localhost' IDENTIFIED BY 'DDL-PASSWORD-HERE';
```

Use `'localhost'` as the host part: the app and the database are on the same
node, and a `'%'` user would accept connections from anywhere. If the panel shows
a **separate** database host, use the app server's address there instead of
`localhost` — never `%`.

Deliberately **not** granted to either user: `GRANT ALL`, `GRANT OPTION`,
`CREATE USER`, `SUPER`, `FILE`, `PROCESS`, `RELOAD`, `SHUTDOWN`, `LOCK TABLES`,
`CREATE TEMPORARY TABLES`, `TRIGGER`, `EVENT`, `EXECUTE`, and anything at all on
`*.*` — no privilege outside this one database.

### 3. Check it took effect

Still in the SQL tab:

```sql
SHOW GRANTS FOR 'lsapp'@'localhost';
SHOW GRANTS FOR 'lsddl'@'localhost';
```

For `lsapp` you must see exactly two lines: `GRANT USAGE ON *.*` (normal — it
means "may connect", no data rights) and `GRANT SELECT, INSERT, UPDATE, DELETE`
on this database. For `lsddl`, the same `USAGE` line plus the longer grant with
`CREATE, ALTER, DROP, INDEX, REFERENCES`. If `lsapp` shows `ALL PRIVILEGES`, the
panel re-granted them — run the `REVOKE`/`GRANT` pair again and re-check.

Part H, test 9 proves from outside that the app user really cannot change the
schema. Run it — do not assume.

**The privilege list above is itself verified** — 2026-11-22, against MySQL 8.4,
with the two users created by exactly the SQL in B.2. Sufficient: `db:migrate`
applies both migrations and creates all eight tables with nothing but the
`lsddl` grant, and the whole 14-test integration suite (sign-up, email
verification, sign-in, TOTP enrolment and verification, signing other devices
out, saved plans, rate limiting) passes connected as `lsapp` — so nothing the
running site does needs DDL:

```
export DATABASE_URL="mysql://lsapp:PASSWORD@HOST:3306/lankasave"
npx vitest run src/app/api/plans/plans.integration.test.ts
```

Restrictive: as `lsapp`, `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`,
`TRUNCATE TABLE`, `CREATE USER` and `SELECT … FROM mysql.user` are each refused,
and `node migrate.mjs --status` fails with `CREATE command denied` — it creates
`__drizzle_migrations` when the table is missing, which is what makes the
`db:status` check below genuinely prove that `MIGRATE_DATABASE_URL` reaches a
user with DDL rights.

So if the split misbehaves on the host, the grant list is not the suspect — the
panel's own grants are, and that is exactly what test 9 catches.

### 4. Build the two connection strings

```
DATABASE_URL          mysql://lsapp:APP-PASSWORD@localhost:3306/lankasave
MIGRATE_DATABASE_URL  mysql://lsddl:DDL-PASSWORD@localhost:3306/lankasave
```

- Use the **full** database and user names exactly as Plesk shows them.
- Percent-encode special characters in the passwords: `@` → `%40`, `#` → `%23`,
  `/` → `%2F`, `:` → `%3A`, `?` → `%3F`.
- Both go in the Node.js app's environment variables (Part F.5). The website
  itself never reads `MIGRATE_DATABASE_URL`; only the migration scripts do.

### 5. Connection limit

Each running copy of the app opens up to **5** database connections. Ask the
provider what `max_user_connections` is for your user; 10 or more is fine. The
migration user needs one connection, briefly, and only when you run it.

### 6. What the split does and does not buy you

It stops the realistic bug: an SQL-injection hole in a request runs on the
*app's* connection, so it can read and change rows but cannot `DROP TABLE`,
`ALTER TABLE` or create new ones. It also stops a migration aimed at the wrong
environment from being run with the website's own credentials.

It does **not** make the data untouchable. `lsapp` can still `DELETE FROM` any
table (`TRUNCATE` it cannot — MySQL counts that as `DROP` — so clearing a table
by hand as the app user means `DELETE FROM`) — the protection is against losing the schema, not against row-level
damage, and backups (Part I) remain the answer for that.

One residual exposure worth knowing about: `MIGRATE_DATABASE_URL` goes into the
Node.js app's environment variables, because that is where the panel's script
runner reads it from — so the `lsddl` password is present in the web process's
environment even though no code in the site ever reads it. That is a deliberate
trade for being able to migrate without shell access. If you have reliable shell
access, the stricter option is to leave `MIGRATE_DATABASE_URL` out of the panel
entirely and export it by hand for the length of a migration (Part C, Option 3).

---

## C. Create the tables (schema)

Do this once, on the new empty database. You need the files
`drizzle/phpmyadmin/0000_init.sql` and `drizzle/phpmyadmin/0001_tan_talos.sql`,
**in that order** — they are inside the hosting bundle (Part E) and in the
GitHub repository. (`0001` adds the two-factor table and the flag on `user`;
`npm run db:migrate` / `node migrate.mjs` applies both in one go and is the
better option whenever you can run it.)

Creating tables is a schema change, so every option below runs as the **`lsddl`
migration user** from Part B, never as the app user. The two script-based
options pick it up from `MIGRATE_DATABASE_URL` automatically; if that variable
is missing they fall back to `DATABASE_URL`, which on this host is `lsapp` and
will stop with an "ALTER command denied" / "CREATE command denied" error. That
error means the variable is not set, not that something is broken.

Every table in this schema is `utf8mb4` / `utf8mb4_unicode_ci`, and migration
`0001` pins that explicitly, because a foreign key only works when both columns
share a collation. On MySQL 8 the *server* default is `utf8mb4_0900_ai_ci`, so a
table created without the clause lands on a different collation than the tables
the import created, and the migration then stops half-way with
`ER_FK_INCOMPATIBLE_COLUMNS ... are incompatible` — the table exists but the key
and the migration record do not. If that ever happens, the fix is to drop the
new table (it is empty at that point), make the collations match, and run the
migration again; nothing else in the database is touched.

When it has worked, the database holds **8** tables: `account`, `rate_limit`,
`saved_plans`, `session`, `two_factor`, `user`, `verification`,
`__drizzle_migrations`. The last one records which migrations have been applied,
so later updates know what is already done. **Only ever import a migration file
into a database that does not have its tables yet** — a second import gives
"table already exists".

### Option 1 — Import the dump in Plesk (no shell needed)

The panel imports as the subscription's own database admin user, so this route
does not involve `lsapp` or `lsddl` at all.

1. Plesk → **Databases** → your database row.
2. Use the database's **Import Dump** action and upload
   `drizzle/phpmyadmin/0000_init.sql`. Leave the other settings at their
   defaults. (If your panel differs, look for an "Import Dump" button on the
   database card, or open **phpMyAdmin** / **Webadmin** from the same row and
   use its **Import** tab — Plesk ships phpMyAdmin as the database web admin
   tool, so both routes end up in the same place.)
3. Reopen the database and confirm the 7 tables are listed.

### Option 2 — The Node.js panel's script runner (after Part F)

The bundle ships a migration tool that needs nothing installed, and its
`package.json` exposes it as npm scripts. Once the app exists and both
`DATABASE_URL` and `MIGRATE_DATABASE_URL` are set in its environment variables
(Part F.5):

1. Plesk → your domain → **Node.js**.
2. Use the panel's **Run script** action (labelled "NPM run script" or similar
   on some versions — if your panel differs, look for a button next to **NPM
   install** on the Node.js page) and run:
   - `db:status` — lists every migration as applied or PENDING.
   - `db:migrate` — applies the pending ones.
3. The script reads the connection string from the app's environment variables,
   so there is no password to type anywhere. Its first line of output says which
   variable it used — it must say `MIGRATE_DATABASE_URL (migration/DDL user)`.

### Option 3 — SSH or shell, if the subscription has it

Web Host Edition subscriptions often have SSH switched off, and Plesk has no
built-in browser terminal for subscription users. If you do have shell access:

```sh
cd /var/www/vhosts/lankasave.lk/lankasave
read -rs MIGRATE_DATABASE_URL && export MIGRATE_DATABASE_URL   # paste the lsddl URL, press Enter; not echoed, not in history
node migrate.mjs --status
node migrate.mjs
```

Use the Node 24 binary the panel uses (the Node.js page shows the version; if
`node -v` in your shell reports something older, call the panel's Node binary by
its full path rather than guessing).

### Option 4 — from a developer's computer

With the full repository and `npm ci` done, and remote access to the database
allowed for your IP address (Plesk → **Databases** → the user's settings →
allow remote connections, or ask the provider):
`MIGRATE_DATABASE_URL="mysql://lsddl:…@your-server-host:3306/…" npm run db:migrate`.
**Remove the remote access afterwards.** Grant the remote access to `lsddl`
only, and only for as long as you need it — never to `lsapp`.

All four options write to the same `__drizzle_migrations` table, so you can mix
them safely.

---

## D. Create the email account

The site sends verification and password-reset emails from `hello@`, and the
About, Methodology, Editorial and Contact pages print the same address as the
only way to reach LankaSave. One mailbox, both jobs — chosen deliberately: a
reader can reply to a verification email and a person reads it, and there is
one sender reputation to look after instead of two. Without working email
nobody can finish signing up, because accounts require a verified address.

1. Plesk → **Mail** → **Create Email Address**. Address `hello`, a strong
   generated password, 250 MB is plenty for the mailbox.
   Then set up **forwarding** to the inbox you actually read (Plesk → Mail →
   the address → **Forwarding**), and keep a copy on the server. A contact
   address nobody opens is worse than no contact address.
2. Note the outgoing (SMTP) settings. On Plesk these are normally:
   - `SMTP_HOST` = `mail.lankasave.lk` (or the server's own hostname — if the
     panel differs, look for the mail account's **Connect to your mailbox** /
     configuration instructions, which print the exact host and ports)
   - `SMTP_PORT` = `465` (implicit TLS). If only 587 is offered, use `587`
     (STARTTLS).
   - `SMTP_USER` = `hello@lankasave.lk`
   - `SMTP_PASSWORD` = the password from step 1
3. **DKIM**: Plesk → **Mail** → **Mail Settings** → your domain → enable DKIM
   signing of outgoing mail. (If your panel differs, look for "Use DKIM spam
   protection system to sign outgoing mail".)
4. **SPF**: if DNS for the domain is in this panel, Plesk writes an SPF record
   for you — check **Websites & Domains → DNS Settings** for a `TXT` record
   starting `v=spf1`. If DNS is elsewhere, copy that record there.
5. **DMARC**: **Websites & Domains → DNS Settings** → **Add Record** → `TXT`:
   - Name: `_dmarc.lankasave.lk`
   - Value: `v=DMARC1; p=none; rua=mailto:postmaster@lankasave.lk`

   After a month with no problems, change `p=none` to `p=quarantine`.
6. Optional but useful: create `postmaster@` (or forward it to your own inbox)
   so DMARC reports and bounce messages reach you.

**Adding `.com` later.** The site is `lankasave.lk`; `lankasave.com` is meant to
follow. When it does, do NOT serve the site at both addresses — point the `.com`
at the same subscription and make it a 301 redirect to the `.lk` host (Plesk →
Websites & Domains → the `.com` domain → **Hosting Settings / Redirect**).
`NEXT_PUBLIC_SITE_URL`, every canonical, the sitemap, the hreflang set and this
mail address all stay on `.lk`, so nothing in the app changes and Google keeps
one address per page. A second mail account on the `.com` is not needed either:
a forwarder to `hello@lankasave.lk` is enough.

---

## E. Get the build

The site is built on Linux by GitHub Actions, on **Node 24** — the same major
version the host runs. This matters: the packaged `node_modules` contains native
binaries (notably `sharp`) compiled for one Node ABI. A bundle built on Node 22
will not load on Node 24, and a bundle built on Windows or macOS will not load
on Linux at all. **Never upload a build made on your own machine.**

### First: tell the build your domain

Settings that start with `NEXT_PUBLIC_` are **baked into the build**. Changing
them in Plesk later does nothing — you must make a new build.

1. GitHub → your repository → **Settings** → **Secrets and variables** →
   **Actions** → **Variables** tab → **New repository variable**.
2. Add:
   - `NEXT_PUBLIC_SITE_URL` = `https://lankasave.lk` (your real domain,
     `https://`, no slash at the end)
   - `NEXT_PUBLIC_ACCOUNTS_ENABLED` = `false` for the first launch, `true` once
     the mailbox is proven — see the box below.
3. Use the **Variables** tab, not "Secrets" — these values are public anyway.
   Never put the database password or the auth secret in GitHub.

> **Launch with accounts off.** Sign-up, password reset and email verification
> all depend on the `hello@` mailbox (Part D), which does not exist until the
> domain is on this subscription — and the domain is the last thing being bought.
> With `NEXT_PUBLIC_ACCOUNTS_ENABLED` unset or `false`, every account surface
> shows a "coming soon" state and never calls the auth or plans API, while the
> calculators, the rate tables and the guides — which is what the site is for —
> work for everyone. A sign-up that silently fails to send its verification
> email on day one costs more trust than a missing feature does.
>
> Switching accounts on later means **a new build, not a restart**:
> `NEXT_PUBLIC_*` values are inlined when the bundle is compiled. So the order
> is: domain → mailbox → send yourself a verification and a reset email from the
> live site (Part H.6) → set the variable to `true` → rebuild → redeploy.

If `NEXT_PUBLIC_SITE_URL` is unset, the workflow prints a warning and builds
with the Netlify preview URL, which produces wrong canonical links, sitemap and
share previews.

### Path 1 — the GitHub Actions artifact (recommended)

This is the simpler path for a normal deploy, because the artifact is a
**finished** bundle: no build, no `npm install`, nothing to compile on the host.

1. GitHub → **Actions** → **Build hosting bundle**.
2. **Run workflow** → branch `main` → **Run workflow**. (It also runs on every
   push, to every branch — but only a build from `main` packages and uploads the
   bundle.)
3. Wait for the green tick. The run type-checks, lints, migrates a throwaway
   MySQL service database, runs the unit **and** MySQL integration tests, then
   builds and packages.
4. Open the run → **Artifacts** → click `lankasave-hosting-…` to download.
5. GitHub always delivers artifacts as a `.zip`. **Unzip it on your computer.**
   Inside are two files: `lankasave-hosting-0.1.0-abc1234.tar.gz` — the one you
   upload — and `SHA256SUMS`. Artifacts are kept for 14 days; run the workflow
   again for a fresh one.

### Then: verify the bundle before you upload it — required

The `.tar.gz` travels through GitHub's artifact storage, your browser's download
folder, an unzip, and an upload. `SHA256SUMS` is how you prove the file you are
about to put on the live server is byte-for-byte the one CI built. Run this in
the folder you unzipped into, **before** Part F:

```sh
sha256sum -c SHA256SUMS            # Linux
shasum -a 256 -c SHA256SUMS        # macOS
```

```powershell
# Windows PowerShell — compare the printed hash with the line in SHA256SUMS
Get-FileHash .\lankasave-hosting-*.tar.gz -Algorithm SHA256 | Format-List
Get-Content .\SHA256SUMS
```

The only acceptable result is `OK` for the tarball (PowerShell: the two hashes
match, ignoring case). **A `FAILED` line, or a mismatch, means do not upload the
file.** Download the artifact again; if it fails a second time, re-run the
workflow and say so — a changed bundle is a supply-chain problem, not a bad
download.

Cross-check the expected digest against the run itself: the workflow's **"Show
the bundle checksums"** step prints `SHA256SUMS` into the run log, so you can
compare it with the copy that came out of the zip. (This is a strong check
against tampering after the build, not a signature: it does not prove *who*
built the bundle. Signing — e.g. cosign/Sigstore attestations on the artifact —
is the next step up and is not set up today.)

Every action the workflow uses is pinned to a full commit SHA rather than a
moving tag such as `@v4`, with the release written next to it as a comment, so a
repointed tag in someone else's repository cannot silently change what runs
inside this build.

### Path 2 — Plesk Git (Dev Tools → Git)

Plesk can pull from a GitHub repository directly, with no download-and-upload
round trip. **But a Git pull gives you the source, not a built site.** The build
still has to happen somewhere, and that is the whole decision:

| Situation | Use |
|---|---|
| Normal deploy or update | **Path 1.** The bundle is prebuilt; nothing can fail on the host. |
| You cannot upload files (slow or metered connection, no desktop to hand) | **Path 2**, then build on the server — only if it has the memory for it. |
| You want a deploy on every push to `main` | **Path 2** with automatic deployment, with the same memory caveat. |

Building on this host is genuinely risky: `npm ci` plus `next build` wants
roughly 1 GB of free memory and well over 1 GB of disk for `node_modules` and
`.next`, against a 6,144 MB quota with about 3.1 GB free. It may work; it may
also die halfway and leave a broken tree. **Try it once while the site is not
yet live, never as an emergency fix.**

To set it up: Plesk → your domain → **Dev Tools → Git** → **Add Repository** →
remote Git hosting → the repository URL and branch. For a private repository,
Plesk shows a public key to add to GitHub as a deploy key. Choose the deployment
path — point it at the **application root** from Part F.3, **not** at
`httpdocs`. Plesk also supports "additional deployment actions", a shell command
run after each pull, which is where `npm ci && npm run build` would go.

(A third variant exists: have CI push the prebuilt bundle to a separate
`deploy` branch and let Plesk Git pull *that*. It gives one-click deploys with
no build on the host — but nothing in this repository sets it up today, so
treat it as a project to do, not a step to follow.)

### What is inside the bundle

```
lankasave-hosting/          ← this folder becomes the "Application Root"
├── app.js                  ← startup file (starts server/server.js)
├── package.json            ← no dependencies; nothing to install
├── README.txt              ← version, commit, baked-in settings, quick steps
├── .env.example            ← list of environment variables (no secrets)
├── migrate.mjs             ← database migration tool (Part C)
├── drizzle/                ← SQL migrations; drizzle/phpmyadmin/ = import files
├── tools/node_modules/     ← mysql2, used only by migrate.mjs
└── server/                 ← the website itself (Next.js standalone server)
    ├── server.js
    ├── .next/              ← compiled pages + .next/static (CSS/JS)
    ├── node_modules/       ← only the packages the server needs
    └── public/             ← images and icons
```

Why `app.js` and a `server/` folder, under Plesk:

- `app.js` is the startup file Passenger runs, and it is also where the
  environment is checked at boot (Part F.6).
- The server's own traced `node_modules` lives one level down, in `server/`, so
  the panel's **NPM install** button — which runs against the *root*
  `package.json`, and that file declares no dependencies — can never prune or
  overwrite it.
- The comment at the top of `scripts/passenger-app.cjs` explains the split in
  terms of CloudLinux's Node.js selector on cPanel, which keeps packages in a
  virtual environment and puts a `node_modules` **symlink** in the application
  root. **That specific rationale does not apply on Plesk**, whose Node.js
  extension installs into a real `node_modules` folder in the application root.
  The split is still worth keeping for the reason above, and the wrapper is
  still needed as the startup file and the place the environment checks run — so
  the comment is stale about *why*, not wrong about *what*.

---

## F. Create the Node.js app in Plesk

### 1. Make sure Node.js is enabled for the domain

Plesk → **Websites & Domains** → your domain → **Dev Tools** section → **Node.js**.
If the domain has never used it, enable it here. (If your panel differs, look for
a "Node.js" tile or link on the domain's card.)

### 2. Put the bundle on the server, outside the document root

Using **Files** (Plesk's file manager):

1. Open the subscription's home directory — the level that *contains*
   `httpdocs`, `logs` and `tmp`, i.e. `/var/www/vhosts/lankasave.lk/`. **Do not
   go into `httpdocs`.**
2. **Upload** the `.tar.gz` file there.
3. Select it → **Extract Files** (extract into the current folder). You get
   `/var/www/vhosts/lankasave.lk/lankasave-hosting`.
4. Rename that folder to `lankasave`. This is your **application root**. Delete
   the uploaded `.tar.gz` afterwards to save quota.

With SSH instead: `tar -xzf lankasave-hosting-*.tar.gz && mv lankasave-hosting lankasave`.

### 3. Document Root and Application Root must NOT be the same folder — required

In Plesk's Node.js extension these are **two separate settings, and both default
to `httpdocs`.** Leaving them equal is not a cosmetic problem. nginx serves files
it finds in the document root directly, without ever reaching the Node process,
so every file in the bundle becomes a public download:

| Publicly downloadable if the roots coincide | What it gives away |
|---|---|
| `/app.js`, `/package.json` | The startup wrapper and the exact script names |
| `/README.txt` | **The exact version and git commit** — a shopping list of which CVEs to try |
| `/migrate.mjs` | The migration tool |
| `/drizzle/**/*.sql` | **The full database schema**, column by column |
| `/server/.next/server/**` | Compiled server code, including the server-only chunks |

Set them like this:

| Setting | Value |
|---|---|
| **Document Root** | `/httpdocs` — leave it at whatever the domain already serves |
| **Application Root** | `/lankasave` — the folder from step 2, **outside** the document root |

Both paths are relative to the subscription folder, so `/lankasave` means
`/var/www/vhosts/lankasave.lk/lankasave`. Part H, test 2 is how you prove this
actually took effect — run it, do not assume.

**If the panel refuses to let the two differ** (some provider configurations pin
the document root), the fallback is to block the paths in nginx instead: Plesk →
your domain → **Apache & nginx Settings** → **Additional nginx directives**, and
add:

```nginx
# The application tree is inside the document root; keep it off the web.
location ~ ^/(app\.js|migrate\.mjs|package\.json|package-lock\.json|README\.txt|\.env) { return 404; }
location ^~ /drizzle/ { return 404; }
location ^~ /server/  { return 404; }
location ^~ /tools/   { return 404; }
```

Click **OK / Apply**; Plesk validates the configuration and tells you if nginx
rejects it. These paths are not routes in the app, so nothing legitimate is
shadowed — but if you add paths of your own here, check they are not real app
routes first. This is a patch over a bad layout, not a substitute for it: prefer
separate roots whenever the panel allows it.

### 4. Create the application

On the Node.js page, fill in:

| Field | Value |
|---|---|
| Node.js version | **24** (the host has 24.22.3 — it must match the version CI built with) |
| Document Root | `/httpdocs` (step 3) |
| Application Mode | **production** |
| Application Root | `/lankasave` (step 3) |
| Application Startup File | `app.js` |

**Do not click "NPM install"** — everything is already in the bundle. (If you
click it by mistake nothing breaks: the root `package.json` has no
dependencies.)

### 5. Environment variables

On the same page, open **Custom environment variables** (naming varies a little
between Plesk versions) and add each line below, then save.

| Name | Required | Value |
|---|---|---|
| `DATABASE_URL` | **Yes** | `mysql://lsapp:APP-PASSWORD@localhost:3306/lankasave` — the **app** user (Part B) |
| `MIGRATE_DATABASE_URL` | **Yes** | `mysql://lsddl:DDL-PASSWORD@localhost:3306/lankasave` — the **migration** user (Part B). Read only by `db:migrate` / `db:status`; the website never touches it. |
| `BETTER_AUTH_SECRET` | **Yes** | a new random secret — see below |
| `BETTER_AUTH_URL` | **Yes** | `https://lankasave.lk` — must be `https://`, no trailing slash |
| `EMAIL_TRANSPORT` | **Yes** | `smtp` |
| `SMTP_HOST` | **Yes** | from Part D, e.g. `mail.lankasave.lk` |
| `SMTP_PORT` | **Yes** | `465` (or `587`) |
| `SMTP_USER` | **Yes** | `hello@lankasave.lk` |
| `SMTP_PASSWORD` | **Yes** | the mail account's password |
| `EMAIL_FROM` | **Yes** | `LankaSave <hello@lankasave.lk>` |
| `TRUSTED_PROXIES` | **Yes** | `127.0.0.1,::1` — see below. Not optional on this host. |
| `NEXT_PUBLIC_SITE_URL` | Recommended | `https://lankasave.lk` (already baked into the build; set it here too so both agree) |
| `NEXT_PUBLIC_ACCOUNTS_ENABLED` | Recommended | `false` at first launch, `true` once the mailbox is proven (Part E) |
| `GOOGLE_CLIENT_ID` | No | Only for "Continue with Google" — see Part L. Both Google variables or neither. |
| `GOOGLE_CLIENT_SECRET` | No | The matching secret — see Part L. |
| `SITE_NOINDEX` | No | Build-time only. Never set it here on the real site — see Part J. |

Make the secret once, on any computer with Node.js:

```sh
node -e "console.log(require('crypto').randomBytes(32).toString('base64url'))"
```

Keep it in your password manager. Changing it later signs everyone out.

Do **not** set `PORT` or `NODE_ENV`. Passenger takes over the listening socket,
and the standalone server sets `NODE_ENV` itself.

#### Why `TRUSTED_PROXIES=127.0.0.1,::1` is required here

Plesk serves the Node app through nginx, and nginx **appends** a hop to whatever
`X-Forwarded-For` header the visitor sent. So a request that arrives carrying a
spoofed `X-Forwarded-For: 1.2.3.4` reaches the app as a chain, not a single
address.

**The exact shape of that chain on this host has not been measured yet.** An
earlier version of this section asserted it was `1.2.3.4, 127.0.0.1`, while a
comment in the application asserted it was `1.2.3.4, <the visitor's address>`.
Both were written from reasoning rather than observation, and they cannot both
be true. The two plausible shapes are:

| Where nginx proxies to | Chain the app sees |
|---|---|
| Passenger directly | `1.2.3.4, <visitor>` |
| Apache, which runs Passenger | `1.2.3.4, <visitor>, 127.0.0.1` |

The app no longer depends on the answer. `clientIp()` in
`src/app/api/plans/_lib/http.ts` used to read the last entry of the chain, which
is correct for the first shape and silently wrong for the second — under the
second it returns `127.0.0.1` for every request, turning a per-address budget
into one bucket for the whole site. It now calls Better Auth's own resolver,
which walks the chain from the right and skips each `TRUSTED_PROXIES` entry, so
both shapes resolve to the visitor. The spoofed `1.2.3.4` is ignored in both.

Settle it anyway when the site is live, for the sake of this document: Part H,
test 3 exercises the limiter end to end, and
`SELECT ip_address FROM session ORDER BY created_at DESC LIMIT 1;` after a
sign-in from a known public address shows what the resolver actually landed on.

With no trusted-proxy list, the app cannot tell which entry in that chain is
real, so it treats the address as unknown and **every such request shares a
single rate-limit bucket.** Sign-in allows 10 attempts per address per 5
minutes; about ten requests with a spoofed header — trivially sent by anyone —
then return "Too many requests" to *every other visitor* trying to sign in for
the next five minutes. It is a one-line denial of service.

Setting `TRUSTED_PROXIES=127.0.0.1,::1` tells the app to skip the local nginx
hop and take the address before it, which is the real client. Part H, test 3
verifies it. (If the provider later puts a CDN or another proxy in front of the
site — Cloudflare, for instance — add that proxy's published addresses or CIDR
ranges to the same comma-separated list, and ask the provider which proxies sit
in front of the app.)

### 6. Start, and what a refusal to start means

1. Click **Restart App** (or **Enable Node.js** if this is the first time).
2. If you have not created the tables yet, do Part C now.
3. Open `http://lankasave.lk/api/health` (HTTPS comes in Part G). You should see
   `{"ok":true,"time":"…"}` — two fields, no version number.

If the app does not come up, read the log (Part K) and look for this:

```
FATAL: refusing to start.
  - SMTP_HOST is not set — no verification or reset email can be sent.
  - BETTER_AUTH_URL must be the site's https origin (got unset).
```

**That is a feature, not a crash.** `app.js` checks the environment at boot and
exits rather than serving a site that looks perfectly fine but silently cannot
send mail or sign anyone in. It refuses to start when any of these is wrong:

- `SMTP_HOST` is missing — sign-up would return success and no email would ever
  arrive, and since accounts need a verified address, nobody could ever sign in.
- `EMAIL_FROM` is missing — same outcome.
- `BETTER_AUTH_URL` is missing, unparseable, or not an `https://` origin —
  emails would carry `localhost` links and the plans API would reject every
  write with 403.

Fix the named variable in Part F.5 and restart. The message lists *all* the
problems at once, so one restart is usually enough.

`DATABASE_URL` and `BETTER_AUTH_SECRET` are deliberately **not** in that check:
they throw loudly on the first request anyway, so an exit at boot would only
hide a clearer error.

---

## G. DNS, HTTPS and redirects

1. **DNS**: if the domain was bought with the hosting, it already points at the
   server. Otherwise, at your domain seller, set the **nameservers** to the ones
   the provider gave you (or `A` records for `@` and `www` to the server IP).
   Changes can take a few hours.
2. **Certificate**: Plesk → your domain → **SSL/TLS Certificates** → install the
   **free basic certificate** (Let's Encrypt). Tick both the domain and
   `www.`, and include mail if offered. Wait until the page shows the
   certificate as active and assigned to the domain.
3. **Force HTTPS**: Plesk → your domain → **Hosting & DNS / Hosting Settings** →
   tick **Permanent SEO-safe 301 redirect from HTTP to HTTPS** → **Apply**.
   This is the Plesk equivalent of cPanel's "Force HTTPS Redirect".

   Do **not** try to do this with `.htaccess`. The Node app is served by nginx
   and Passenger, which never read `.htaccess` — rules you put there will be
   silently ignored and you will waste an afternoon.
4. **www**: pick one hostname and redirect the other, so that
   `BETTER_AUTH_URL` can match the address in the browser exactly. Either turn on
   Plesk's **Redirect from www** style option in the same hosting settings, or add
   a redirect in **Additional nginx directives**. (If your panel differs, look for
   a "Preferred domain" setting.)
5. The app already sends **HSTS** (`Strict-Transport-Security`) and the other
   security headers itself. Do not add them again in nginx — duplicate headers
   confuse browsers.

   The header it sends is `max-age=63072000` and **nothing else**: deliberately
   no `includeSubDomains` and no `preload`. This subscription serves webmail and
   mail on subdomains of the same domain, and HSTS cannot be taken back — once a
   browser has seen `includeSubDomains`, it refuses plain http *and* refuses to
   let the visitor click past a certificate warning on **every** subdomain, for
   up to two years. `preload` is worse: it lets anyone submit the domain to the
   list compiled into browser binaries, where removal takes release cycles. One
   subdomain whose certificate was never issued, or quietly stopped renewing, is
   then webmail being unreachable with no fix we can deploy.

   Because of that, step 3's 301 redirect is what protects the first plain-http
   request to each hostname, and it is not optional.

   Only consider adding `includeSubDomains` once the site has been live for a
   while and **every** subdomain of the domain provably has an auto-renewing
   certificate — then leave it alone for a few months before even thinking about
   `preload`. Both are changes in `next.config.ts`, so they need a new build.

---

## H. Smoke tests

Run all of these after the first deploy, and tests 1–5 after every update. Use a
real email address you can read (not `@example.com`).

### 1. The app is up

```
curl -s https://lankasave.lk/api/health
```

Expect `{"ok":true,"time":"…"}`. Exactly two fields: there is deliberately no
version number in the response. This does **not** touch the database — sign-in
(test 6) is what proves the database works.

### 2. The application tree is NOT on the web — required

Each of these must return **404**:

```
curl -sI https://YOUR-DOMAIN/app.js
curl -sI https://YOUR-DOMAIN/README.txt
curl -sI https://YOUR-DOMAIN/drizzle/phpmyadmin/0000_init.sql
```

A **200 from any of them means the application tree is inside the document root
and the deploy is not finished.** Go back to Part F.3: separate the roots, or add
the nginx deny rules, restart, and run these three commands again. `README.txt`
is the one to care about most — it names the exact version and commit.

(Without `curl` to hand, open each URL in a browser: you must get the site's
"page not found", never a file download or a page of text.)

### 3. Rate limiting counts real visitors, not one shared bucket — required

1. On one browser, try to sign in **eleven times in a row** with a deliberately
   wrong password, quickly. The eleventh attempt must be refused with "Too many
   requests" (HTTP 429). Sign-in allows 10 attempts per address per 5 minutes.
2. **While that lockout is still in force**, on a second device on a *different*
   network (mobile data, not the same Wi-Fi), sign in normally. It must work.

If the second device is also locked out, `TRUSTED_PROXIES` is wrong or missing
(Part F.5). Every visitor is sharing one bucket, and ten requests from anyone can
lock out the whole site.

### 4. Pages, languages, legal pages

Home page loads with images and styles; switch Sinhala / Tamil / English; dark
mode works. `/guides`, `/privacy`, `/terms`, `/sitemap.xml` and `/robots.txt`
all load, and the sitemap and robots.txt show **your domain** — not
`netlify.app`, not `localhost`. If they show the wrong domain,
`NEXT_PUBLIC_SITE_URL` was wrong at build time: fix the GitHub variable and
rebuild (Part E).

### 5. Security headers

Open <https://securityheaders.com> and enter your domain. Expect
`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options`,
`X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`. Or:

```
curl -sI https://lankasave.lk/ | grep -i -E "strict|content-security|x-frame"
```

`Strict-Transport-Security` must read exactly `max-age=63072000` — if it carries
`includeSubDomains` or `preload`, an nginx rule is adding its own copy; remove
it (Part G.5). securityheaders.com marks a missing `preload` down; that is a
deliberate choice, not a finding — Part G.5 explains why.

Also check that `http://lankasave.lk` jumps to `https://` (Part G.3).

### 6. The full account journey

1. **Sign up** with your email → the verification email arrives within a minute
   (check spam) → click the link.
2. **Sign in** → make a plan in the calculator → **save** it.
3. Open **Account** → reopen the saved plan → rename it → **Export my data** (a
   JSON file downloads) → delete the plan.
4. **Forgot password** → the reset email arrives → set a new password → sign in.
5. **Two-step verification** (Account → Security): turn it on with an
   authenticator app, keep the backup codes, sign out, and sign in again — it
   must ask for a code. Then turn it off.
6. **This device** list (Account → Security): the current device is listed and
   has no "sign out" button; "sign out other devices" leaves only this one.
7. **Delete account** (it asks for your password) → you are signed out, and
   signing in again fails.

Setting a password also makes the server send one outbound HTTPS request to
`api.pwnedpasswords.com` (only the first five characters of the password's SHA-1
hash — see `src/lib/hibp.ts`). If the host blocks outbound HTTPS, the check
fails open: sign-up still works, breached passwords simply stop being refused.
To confirm it reaches HIBP, try setting the password `Password123!` — it must be
refused as "appeared in a known data breach".

### 7. Browser console

Developer tools (F12) → **Console**: no red errors, no "mixed content" warnings.

### 8. Offline support

Developer tools → **Application** → **Service Workers**: one worker, status
*activated* (it registers in production only, so localhost shows none). Then
visit a guide page, tick **Offline** in the Network tab and reload it — the page
still opens. A page you have never visited shows `/offline.html` instead.

### 9. The app's database user cannot change the schema — required

The whole point of Part B is that the user the website connects as cannot
destroy data. Prove it rather than trusting the grant table. In **Webadmin /
phpMyAdmin**, sign in **as `lsapp`** (not as the subscription's admin user) and
run:

```sql
CREATE TABLE privilege_probe (id int);
```

It must fail with `CREATE command denied to user 'lsapp'@'localhost'`. Then:

```sql
SELECT COUNT(*) FROM user;
```

That one must succeed — the app user can still read. If the `CREATE` succeeds
instead, `lsapp` still has more than `SELECT, INSERT, UPDATE, DELETE`: go back to
Part B.2, run the `REVOKE`/`GRANT` pair again, and
`DROP TABLE privilege_probe;` as the admin user.

(Running `db:status` from the Node.js page is the matching check for the other
direction: it must print the migration list, which proves `MIGRATE_DATABASE_URL`
reaches a user that *does* have DDL rights.)

---

## I. Updates, rollback, backups, monitoring

### Updating to a new version

1. Push the change to `main` (or run the workflow by hand), download the new
   artifact and **verify it against `SHA256SUMS`** (Part E, path 1).
2. **Back up the database first** if the update mentions a database change:
   Plesk → **Databases** → your database → **Export Dump** (or
   phpMyAdmin → **Export**). Download the file.
3. Upload the new `.tar.gz` to the subscription home folder — *not* `httpdocs` —
   and extract it. You get `lankasave-hosting` next to your live `lankasave`.
4. Inside `lankasave`: rename `server` → `server-previous` (delete any older
   `server-previous` first — the quota is only 6 GB). Then **move** these from
   the new `lankasave-hosting` into `lankasave`, replacing the old ones:
   `server/`, `tools/`, `drizzle/`, `app.js`, `migrate.mjs`, `package.json`,
   `README.txt`, `.env.example`.
5. If the update has new migrations: run `db:migrate` from the Node.js page
   (Part C, Option 2). Without that, import only the **new** files from
   `drizzle/phpmyadmin/` (never `0000_init.sql` again).
6. Node.js page → **Restart App**. Run smoke tests 1, 2, 3 and 6.
7. Delete the now-empty `lankasave-hosting` folder and the `.tar.gz`.

With SSH, steps 4 and 6 collapse to, from the subscription home folder:

```sh
cd lankasave && rm -rf server-previous && mv server server-previous \
  && cp -r ../lankasave-hosting/. . && mkdir -p tmp && touch tmp/restart.txt
```

(`tmp/restart.txt` is Passenger's restart trigger; **Restart App** in the panel
does the same thing.)

Run smoke test 2 after **every** update, not just the first deploy. A mistake in
step 4 — extracting into `httpdocs`, for example — puts the whole tree back on
the web, and nothing else in the process would tell you.

### Rollback

In `lankasave`, rename `server` → `server-broken`, rename `server-previous` →
`server`, click **Restart App**. If the update changed the database, restore the
dump from step 2 as well. Keep the previous `.tar.gz` on your computer too.

### Backups

- Plesk → **Backup Manager**: set up a scheduled backup that includes the
  **databases** and the **subscription files**, and check it actually ran. Note
  the 6,144 MB quota — if backups are stored inside the subscription they eat
  into it, so prefer remote/FTP storage if the provider offers it.
- Once a month, download a copy to your own computer: **Databases → Export
  Dump**. Keep 3 months.
- Keep the environment variable values in your password manager. They are not in
  GitHub and not in the bundle — if you lose `BETTER_AUTH_SECRET`, everyone is
  signed out.

### Monitoring

Create a free uptime monitor (UptimeRobot, Better Stack, or similar) that checks
`https://lankasave.lk/api/health` every 5 minutes and emails you when it fails.
Plesk emails certificate-expiry warnings — do not filter them away.

---

## J. The Netlify preview after launch

Netlify keeps building the site from GitHub as a preview. Once the real domain is
live, in Netlify → **Site configuration** → **Environment variables**:

1. `NEXT_PUBLIC_SITE_URL` = `https://lankasave.lk` — canonical links point at the
   real site.
2. `SITE_NOINDEX` = `true` — search engines will not index the preview.
3. Keep `NEXT_PUBLIC_ACCOUNTS_ENABLED` **unset** (or `false`). Netlify has no
   database, so the account features must stay hidden there.
4. **Deploys** → **Trigger deploy** → **Clear cache and deploy site** (these
   values are read at build time).

Or replace the preview with a redirect to the real domain.

---

## K. Troubleshooting

**Where the logs are**
- Plesk → your domain → **Logs** (the page streams the access and error logs;
  there is a filter for the error log).
- Passenger and Node output — including `FATAL: refusing to start.` and
  `[auth] failed to send … email: …` — goes to the domain's error log, and
  Plesk also keeps files under `/var/www/vhosts/lankasave.lk/logs/`. If your
  panel differs, look for a **Logs** link on the domain card or a log path on
  the Node.js page.

**`FATAL: refusing to start.` in the log**
Working as designed — the app will not serve a half-configured site. The lines
after it name the exact variables. See Part F.6.

**A Passenger error page, "something went wrong", or 503**
The app did not start. Read the log. The usual causes: a missing or wrong
environment variable (see above), the startup file not being `app.js`, the
application root not being the folder that contains `app.js`, the wrong Node.js
version selected, or the account running out of memory.

**"Cannot find module …"**
- The Application Startup File is not `app.js`, or the Application Root is not
  the folder containing `app.js` and `server/`.
- The upload or extraction was incomplete — extract the `.tar.gz` again.
- The bundle was built on Windows or macOS, or on a different Node major
  version. Use the GitHub Actions build (Node 24).
- Someone clicked **NPM install** and it rearranged folders — re-extract.

**Node version mismatch / `sharp` or another native module fails to load**
The host runs Node 24 and CI builds on Node 24. If the Node.js page is set to 20
or 22, the packaged native binaries are for the wrong ABI. Set it to 24 and
restart.

**Visitors can download `/app.js` or `/README.txt`**
The Document Root and Application Root are the same folder. Part F.3 — and run
smoke test 2 again afterwards.

**Everyone gets "Too many requests" at once**
`TRUSTED_PROXIES` is missing or wrong, so every visitor shares one rate-limit
bucket. It must be at least `127.0.0.1,::1` on this host; add any CDN or extra
proxy addresses in front of the site. Part F.5, and smoke test 3.

**502 / 503 errors that come and go, or the app restarts by itself**
Usually memory. Plesk → **Resource Usage** / the subscription's statistics shows
whether you are hitting a limit; the provider can tell you the memory ceiling on
"Pay as you Go". Passenger also stops an idle app, so the first visit after a
quiet period takes a few seconds — that is normal.

**Sign-in or sign-up says "Invalid origin", or cookies do not stick**
`BETTER_AUTH_URL` must exactly equal the address in the browser bar, including
`https://` and including (or excluding) `www`. Pick one and redirect the other
(Part G.4).

**Database errors**
- "Access denied": check the user and password in `DATABASE_URL`, that you used
  the full names Plesk shows, that the user has rights on this database, and
  that special characters in the password are percent-encoded (Part B).
- `ER_NO_SUCH_TABLE`: the tables were never created — Part C.
- "Too many connections": each app process opens up to 5; ask the provider to
  raise `max_user_connections`.

**`CREATE command denied` / `ALTER command denied` while migrating**
Expected if `MIGRATE_DATABASE_URL` is not set: the migration tool fell back to
`DATABASE_URL`, which is the app user and has no DDL rights by design. Its first
line of output names the variable it used. Set `MIGRATE_DATABASE_URL` to the
`lsddl` string (Part F.5) and run it again. If it *is* set and the error
persists, `lsddl`'s grants are wrong — Part B.3.

**The same error from the website itself, not from a migration**
Then something in the app is trying to change the schema at runtime, which it
must never do. Do not widen `lsapp`'s privileges to make it go away — that
removes the protection the split exists for. Capture the log line and raise it
with the developer.

**Emails do not arrive, or land in spam**
- Check the error log for SMTP failures. Try `587` if `465` fails, and the
  reverse.
- `SMTP_USER` and the address inside `EMAIL_FROM` should be the same mailbox.
- Enable DKIM, confirm SPF, add DMARC (Part D).
- Ask the first recipients to mark the mail "Not spam".

**Legitimate requests get blocked, or the site behaves oddly for some visitors**
This host has **Imunify** and a **Web Application Firewall** installed. Neither
needs configuring for this app, but if real traffic is being refused, check the
firewall's logs in the panel before blaming the application, and ask the
provider to whitelist the rule that fired.

**Changes to `NEXT_PUBLIC_…` in Plesk do nothing**
Those values are baked into the build. Change the GitHub repository variable
(Part E) and deploy a new build.

**The sitemap, robots.txt or share previews show the wrong domain**
Same cause: `NEXT_PUBLIC_SITE_URL` at build time. Rebuild.

**Plesk offers "Add Subdomain" but not "Add Domain"**
The subscription is at its one-domain limit. The **"Plesk Extra Accounts"**
add-on (Rs. 194/month, in the provider's client area under
**Upgrade/Downgrade**) is what adds a second website. Part A.

---

## L. Optional: Google sign-in

This part is optional and nothing earlier depends on it. Leave it out and the
site works exactly as Parts A–K describe: email and password only, no Google
button anywhere. The app reads two environment variables, `GOOGLE_CLIENT_ID` and
`GOOGLE_CLIENT_SECRET`, and switches the whole feature on only when **both** are
set and non-blank. With either missing, no provider is registered, the button is
never rendered, and `/api/auth/sign-in/social` answers 404.

Do this **after Part G**, not before. Google requires the exact HTTPS address it
is allowed to send people back to, so the domain and its certificate have to
exist first.

### 1. Create the OAuth client in Google Cloud

1. Open <https://console.cloud.google.com/> and sign in with the Google account
   that should own this — use the business account, not a personal one you might
   lose access to.
2. **Select a project** → **New project**. Name it `LankaSave`. Create.
3. In the left menu: **APIs & Services** → **OAuth consent screen**.
   - User type **External**, then **Create**.
   - App name `LankaSave`, user support email = `hello@lankasave.lk`,
     developer contact email = the same.
   - **Scopes**: add only `openid`, `.../auth/userinfo.email` and
     `.../auth/userinfo.profile`. Nothing else — the site never reads anything
     from a Google account but the name, the email address and whether Google has
     verified it. Extra scopes trigger a verification review you do not need.
   - Save, then **Publish app**. While it is in "Testing" only the accounts you
     list by hand can sign in, which looks exactly like a broken login to
     everyone else.
4. **APIs & Services** → **Credentials** → **Create credentials** →
   **OAuth client ID**.
   - Application type **Web application**, name `LankaSave web`.
   - **Authorised redirect URIs** → **Add URI**:

     ```
     https://lankasave.lk/api/auth/callback/google
     ```

     Exactly that — `https://`, the real domain, no `www.` unless that is what
     visitors actually land on, no trailing slash. Google matches this string
     character for character; a mismatch shows the visitor
     `Error 400: redirect_uri_mismatch` and never reaches the site.
   - **Authorised JavaScript origins** can stay empty. The code exchange happens
     on the server, not in the browser.
5. Create, then copy the **Client ID** and **Client secret**. The secret is shown
   once; put it in your password manager now.

### 2. Add the two variables in Plesk

Plesk → your domain → **Node.js** → **Custom environment variables**
(the same place as Part F.5):

| Name | Value |
|---|---|
| `GOOGLE_CLIENT_ID` | `...apps.googleusercontent.com` from step 1 |
| `GOOGLE_CLIENT_SECRET` | the matching secret |

Save, then **Restart App**. These two are read on the server at request time, so
no new build is needed — unlike the `NEXT_PUBLIC_…` variables.

### 3. Check it

1. Open `https://lankasave.lk/sign-in` in a private window. A **Continue with
   Google** button should sit above the email form, with an "or" divider under it.
   No button means one of the two variables is missing or blank — check for a
   stray space in the pasted value, and that you restarted the app.
2. Click it, choose a Google account, and you should come back signed in, with
   your Google name in the greeting on `/account`.
3. Remove both variables and restart: the button must disappear completely.

### What a Google account can and cannot do

A person who signs up through Google has **no password on the site at all**.
That is deliberate, and three places behave differently for them:

| Panel on `/account` | With a password | Google only |
|---|---|---|
| Change password | The form | A line saying there is no password to change |
| Two-step verification | Enrol / disable, password required | A line pointing at Google's own 2-Step Verification |
| Delete account | Password **and** typing `DELETE` | Typing `DELETE` only |

Two-step verification is Google's job for these accounts: every endpoint in our
two-factor plugin re-enters the password, and there is no password. Deleting the
account cannot ask for one either, so for that one account type the confirmation
is the session plus the typed word — the alternative, an account nobody can
delete, is worse.

### When a Google sign-in is refused

If the email address already has a LankaSave account, Google sign-in is attached
to it **only** when both sides' addresses are verified: Google says the address
is verified, and the existing account has already clicked the link in that
mailbox. Otherwise the sign-in page shows "An account already uses this email
address" and the person signs in with their password as before. Nothing is
merged on a half-verified address, which is what stops someone registering
another person's address at a provider and walking into their account.

Other failures (a cancelled consent screen, an expired code, a clock far out of
step) land back on `/sign-in` with one general message. The server log has the
detail; the page deliberately does not.

---

## M. Optional: self-hosted Umami analytics

Also optional, and nothing earlier depends on it. The site reads two **build-time**
variables, `NEXT_PUBLIC_UMAMI_SRC` and `NEXT_PUBLIC_UMAMI_WEBSITE_ID`, and ships
the tracker only when **both** are set and non-blank. Until then there is no
script tag in the HTML, no request to anywhere, and the Content-Security-Policy
stays `'self'`-only — exactly as Parts A–L describe.

Why self-hosted at all: no third-party account, no cookies, no consent banner,
and the visitor data stays on this subscription. The one question it is being
installed to answer is **which browsers Sri Lankan visitors actually use** —
there is a ~110 KB polyfill bundle in the site that exists only for old Android
WebViews, and nobody knows yet whether anyone needs it.

### 0. Read this before you start

**The domain decision comes first (Part A).** The tracker must be served from a
hostname on this subscription, and the obvious home is a subdomain such as
`stats.lankasave.lk` — **free**, and **Add Subdomain** is available without the
Rs. 194/month "Plesk Extra Accounts" add-on (a second *domain* is not; Part A).
There is no point doing any of this before the site's own domain exists.

**The database is the real obstacle.** Umami **3.x runs on PostgreSQL only** —
MySQL support was removed in 3.0. This subscription has MySQL and no PostgreSQL,
so there are exactly two honest options:

| Option | What you get | What it costs |
|---|---|---|
| Pin Umami **2.19.0** (the last MySQL release) | Works on this host today, answers the browser question | No new Umami features; a later move to 3.x means exporting and migrating to PostgreSQL, which this subscription cannot host |
| Wait for PostgreSQL | Umami 3.x | PostgreSQL is not in this plan — a different host or a small VPS |

Everything below assumes the pinned **2.19.0** route. Check Umami's own install
page before you start in case this has changed.

**What it costs on the quota** (disk **6,144 MB**, ~3.1 GB free; bandwidth
**10,240 MB/month**):

| | Estimate | Note |
|---|---|---|
| Umami app, installed and pruned | ~250–400 MB | `node_modules` **before** pruning dev dependencies is far larger (several hundred MB to ~1 GB). Measure with `du -sh` and prune — see step 3. |
| Database growth | ~10–20 MB per 10,000 pageviews | One row per pageview plus one per session, with indexes. Same 6 GB quota as the website. |
| Tracker traffic | ~2 KB once per visitor (cached), ~1 KB per pageview | 10,000 pageviews ≈ 20 MB/month, under 0.2% of the bandwidth quota. |
| The dashboard itself | A few hundred KB per page view | The heavier user of the two. It is for you, not for visitors. |

These are estimates, not measurements from this host. Check **Disk Usage** in
Plesk after the install, and again a month later.

### 1. The subdomain

Plesk → **Websites & Domains** → **Add Subdomain**. Name it `stats`. Give it its
own document root (Plesk suggests one). Then issue the free certificate for it in
**SSL/TLS Certificates** — the tracker is loaded by an `https://` page, so an
`http://` script URL will be blocked by the browser, not by us.

### 2. Its own database and its own user

Plesk → **Databases** → **Add Database**, name it `umami`, then **Add Database
User** `lsumami` with access to **this database only**. Write down the full
database name Plesk shows (it may prefix it).

Part B's two-user split is deliberately **not** copied here, and this is the
reason: Umami runs its own schema migrations every time it starts, so the
running app genuinely needs `CREATE`/`ALTER`/`DROP` — withholding them would
simply stop it booting after an upgrade. What is kept from Part B is the part
that matters: the user is confined to **one database that is not LankaSave's**,
so nothing in Umami can read a visitor's email address or touch the `plans`
table. In the database's **Webadmin / phpMyAdmin**, on the **SQL** tab:

```sql
REVOKE ALL PRIVILEGES, GRANT OPTION FROM 'lsumami'@'localhost';
GRANT SELECT, INSERT, UPDATE, DELETE, CREATE, ALTER, DROP, INDEX, REFERENCES
  ON `umami`.* TO 'lsumami'@'localhost';
FLUSH PRIVILEGES;
```

Nothing on `*.*`, nothing on the LankaSave database, host `'localhost'` and
never `'%'` — same rules as Part B.

### 3. The Node.js app

Umami is a Next.js application, so it is deployed the way LankaSave is.

1. Get the source for the pinned version — either Plesk's **Dev Tools → Git**
   against `https://github.com/umami-software/umami` with the `v2.19.0` tag, or
   download that tag's archive and upload it.
2. Put it **outside the subdomain's document root**, the same rule as Part F.3:
   e.g. `/var/www/vhosts/lankasave.lk/umami-app/`, with the subdomain's document
   root left as the empty folder Plesk made. If the application tree sits inside
   the document root, its `.env` is downloadable from the web.
3. **Websites & Domains → the `stats` subdomain → Node.js**: Application Root
   `umami-app`, Document Root the subdomain's own folder, **Node.js version 24**
   (Umami 2.19 asks for Node ≥ 18.18; this host has 24.22.3 — if the build
   fails on 24, drop to the highest version the panel offers that it accepts).
   **Expect the startup file to be the fiddly step:** Passenger wants a single
   JavaScript entry file and Umami ships none (its docs say `pnpm start`), so
   you will likely need a two-line wrapper that starts Next's server — the same
   trick `scripts/passenger-app.cjs` plays for LankaSave. None of this part has
   been tested on this host yet; budget an evening for it.
4. Environment variables, in the Node.js screen:

   | Name | Value |
   |---|---|
   | `DATABASE_URL` | `mysql://lsumami:PASSWORD@localhost:3306/umami` (URL-encode the password — Part B.4) |
   | `DATABASE_TYPE` | `mysql` (only needed if Umami cannot infer it) |
   | `APP_SECRET` | 32 random bytes: `openssl rand -hex 32`, or the Node one-liner in `.env.example` |

5. Install and build with the panel's **NPM install** / **Run script** buttons
   (Part C, option 2, is the same mechanism). Umami's own lockfile is a pnpm
   one, so `npm install` resolves fresh versions rather than the locked set; if
   the build misbehaves, install pnpm first and run `pnpm install --frozen-lockfile`
   through the panel's script runner instead. Umami creates its own tables on
   first build — that is what the DDL rights in step 2 are for.
6. **Then prune**: run `npm prune --omit=dev` (or `pnpm prune --prod`) and check
   `du -sh` on the app folder. This is the step that keeps the install inside the
   disk quota; skip it and the build tooling stays on disk forever.
7. **Restart App**, then open `https://stats.lankasave.lk`.

### 4. Lock the dashboard before anything else

Umami ships with `admin` / `umami` and it is now on the public internet.
**Change the password on the first login**, and use a long one from your password
manager. If the panel offers IP restrictions for the subdomain, add your own
address — nobody but you ever needs this screen.

### 5. Add the website, then rebuild LankaSave

1. In Umami: **Settings → Websites → Add website**. Name `LankaSave`, domain
   `lankasave.lk`. Save, then copy the **Website ID** (a UUID).
2. GitHub → repository → **Settings → Secrets and variables → Actions →
   Variables** (the same place as Part E) → add:
   - `NEXT_PUBLIC_UMAMI_SRC` = `https://stats.lankasave.lk/script.js`
   - `NEXT_PUBLIC_UMAMI_WEBSITE_ID` = the UUID
3. Run **Build hosting bundle**, download it, verify it against `SHA256SUMS`,
   and deploy it as in Part I. **A new build is required** — these are
   `NEXT_PUBLIC_` variables, baked in at build time. Adding them in Plesk does
   nothing at all, unlike the Google sign-in pair in Part L.

### 6. Check it

1. Open `https://lankasave.lk/` in a private window with the browser's developer
   tools on the **Network** tab. Expect `script.js` from `stats.` with status
   **200**, and one **POST** to `stats.lankasave.lk/api/send` with a 2xx answer.
   A CSP error in the console instead means the script URL and the variable
   disagree — the policy is derived from `NEXT_PUBLIC_UMAMI_SRC` itself, so this
   only happens if the bundle was built with a different value than the one the
   script is actually served from.
2. The Umami dashboard should show that visit within a few seconds.
3. Re-run Part H.5. `Content-Security-Policy` now reads
   `script-src 'self' 'unsafe-inline' https://stats.lankasave.lk` and
   `connect-src 'self' https://stats.lankasave.lk`. That one extra origin, in
   those two directives, is the whole change; anything else in there is not ours.
4. Exclude your own visits so your testing does not drown the real numbers —
   Umami's docs have a setting for it.

### 7. Reading the answer to the browser question

Open the `LankaSave` website in Umami, set the date range to the last 30 days,
**filter Country = Sri Lanka**, and read the **Browsers** breakdown (in 2.x it is
a tab on the devices card next to OS, Devices and Screens; if your version
differs, look for the browser list or a breakdown view grouped by browser).

Two cautions, so this is not over-read:

- Umami records the browser **name only** ("Chrome", "Safari", "Samsung
  Internet", "Android Browser"), **not its version**. The **OS** list is the
  other half of the answer, because that is where Android versions show up.
- The polyfill decision needs a few weeks of real traffic. Keep it until the
  numbers exist.

### 8. What else changes, and what if you skip this

The privacy policy already describes this analytics in all three languages
("Visitor statistics" in `src/lib/legalContent.ts`). **If the decision goes the
other way and Umami is never installed, delete that section in all three
languages** and leave the two variables unset — the policy must describe what
the site actually does, in either direction.

---

## N. Optional: Sentry error reporting

Off until `SENTRY_DSN` is set, and server-side only — it adds **0 KB** to the
first-load JS budget, because there is no browser SDK and nothing wraps
`next.config.ts`. `src/lib/sentry.ts` posts one HTTP envelope and that is all.

1. Create a free Sentry account, then a project of platform **Node.js** — *not*
   "Next.js". That platform's wizard installs a browser SDK, and the first-load
   budget (600 KB raw, with the prose pages at 599.0) cannot afford one.
2. Copy the DSN from **Settings → Client Keys (DSN)**.
3. Plesk → the domain → **Node.js** → environment variables: add `SENTRY_DSN`,
   and optionally `SENTRY_ENVIRONMENT=production` and
   `SENTRY_RELEASE=lankasave@<short git sha>`. **Restart App.**
4. Verify: visit a URL that throws, then look at Sentry's **Issues**. An event
   carries the route, the HTTP method and a stack trace — never request bodies,
   cookies, headers, query strings, IP addresses or email addresses. The scrubbing
   is in `src/lib/sentry.ts` and is covered by its tests.
5. Budget: the free tier allows 5,000 events a month. The module sends an
   identical error at most once every 5 minutes and caps itself at 30 sends per
   rolling hour per Node worker, so an error loop cannot burn the quota or the
   host's 10 GB/month.
6. Stack frames point at the built files under `server/`, not at `src/`, so
   reading one means matching the deployed commit. Source maps would need
   `@sentry/nextjs` and a `next.config.ts` wrapper — the reasoning is in the
   comment at the top of `src/lib/sentry.ts`.

## Reference (for developers)

- Build locally: `npm run build && node scripts/package-standalone.mjs` →
  `dist/lankasave-hosting/` + `dist/lankasave-hosting-<version>-<commit>.tar.gz`
  (plus `.zip` when a zip tool exists) + `dist/SHA256SUMS`. A Windows build
  contains Windows `sharp` binaries — local testing only, never upload it.
- `dist/SHA256SUMS` is GNU coreutils text format (`<hex>  <bare filename>`), so
  `cd dist && sha256sum -c SHA256SUMS` verifies it as is. The packaging script
  re-reads and re-hashes the file it just wrote before reporting success, and CI
  runs `sha256sum -c` as its own step and prints the digests into the run log.
- `MIGRATE_DATABASE_URL` is the migration-only (DDL) database user;
  `DATABASE_URL` is the app's `SELECT/INSERT/UPDATE/DELETE` user (Part B).
  `drizzle.config.ts` and `scripts/migrate.mjs` both prefer
  `MIGRATE_DATABASE_URL` and fall back to `DATABASE_URL`, so local development
  and CI keep working with one variable. Nothing under `src/` reads
  `MIGRATE_DATABASE_URL` — the server only ever has the restricted user.
- Test the bundle locally: in `dist/lankasave-hosting`,
  `PORT=3130 HOSTNAME=127.0.0.1 BETTER_AUTH_URL=http://localhost:3130 DATABASE_URL=… BETTER_AUTH_SECRET=… EMAIL_TRANSPORT=console SMTP_HOST=localhost EMAIL_FROM="LankaSave <no-reply@localhost>" node app.js`
  — `app.js` refuses to start without `SMTP_HOST` and `EMAIL_FROM`, and it
  requires an `https://` `BETTER_AUTH_URL`, so a plain `http://localhost` run
  will exit with `FATAL: refusing to start.` That is expected: run `server/server.js`
  directly to bypass the boot checks for local testing.
- `scripts/passenger-app.cjs` becomes `app.js` in the bundle. It holds the boot
  environment checks (`SMTP_HOST`, `EMAIL_FROM`, an `https://`
  `BETTER_AUTH_URL`) — deliberately not inside the app modules, because
  `next build` imports those with `NODE_ENV=production` and a `process.exit()`
  there would kill the build too. Its header comment still explains the
  `server/` split in terms of CloudLinux's cPanel Node.js selector; that
  reasoning is specific to cPanel and does not describe this host (see Part E).
- `next.config.ts` sets `output: "standalone"` except on Netlify
  (`NETLIFY=true`), where Netlify's Next.js runtime chooses its own output mode.
- `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_ACCOUNTS_ENABLED`, `SITE_NOINDEX` and the
  two `NEXT_PUBLIC_UMAMI_*` variables are read at build time. Everything else is
  read at runtime from the panel.
- Analytics is one module, `src/lib/umami.ts`, imported by both
  `src/app/rootDocument.tsx` (which renders a single deferred `<script>` in
  `<head>` — no client component, no `next/script`, 0 bytes of first-load JS) and
  `next.config.ts` (which appends `UMAMI.origin` to `script-src` and
  `connect-src`). Unset variables mean no tag and the unchanged `'self'`-only
  policy; the origin is derived from `NEXT_PUBLIC_UMAMI_SRC`, never hardcoded.
  A non-http(s) or relative script URL switches the tracker off rather than
  emitting a tag the CSP would block (`src/lib/umami.test.ts`).
- The packaging script strips every `.env*` file from the standalone output, so
  local secrets never reach the bundle.
- Server-side packages (better-auth, drizzle-orm, mysql2, nodemailer) are
  compiled into `server/.next/server/chunks`; `server/node_modules` only holds
  Next.js, React and sharp.
- `/api/health` returns `{ ok, time }` with `Cache-Control: no-store` and no
  database call. No version field: it would only tell a passer-by which CVEs to
  try. (`README.txt` does carry the version and commit — which is exactly why it
  must not be web-readable; Part F.3.)
- Rate limits live in MySQL (`rate_limit`), not in memory, because Passenger
  restarts and idles the Node process. Client IP comes from `x-forwarded-for`,
  with `TRUSTED_PROXIES` as the hop list to skip (`src/lib/auth.ts`).
- `Strict-Transport-Security` is `max-age=63072000` with no `includeSubDomains`
  and no `preload`, on purpose; `next.config.ts` carries the reasoning and the
  upgrade path, and Part G.5 the operator-facing version.
- CI: `.github/workflows/build.yml` — runs on **every branch** on Node **24**,
  generates Next route types, type-checks, lints, migrates and tests against a
  **MySQL 8.4 service container** (unit + integration), builds, and — **only on
  `main`** — packages, prints and checks the digests, and uploads
  `dist/*.tar.gz` plus `dist/SHA256SUMS`, kept 14 days.
- Every action in that workflow is pinned to a full commit SHA with the release
  in a trailing comment. Bump one with
  `gh api repos/<owner>/<action>/commits/<tag> --jq .sha` and update both. Do
  not revert to `@v4`-style tags: tags are mutable, and the action runs with the
  job's token.
- All environment variables: `.env.example`.
