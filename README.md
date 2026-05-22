# Correlate

**Google Trends × US Demographics** — a Firefox extension that pairs live Google Trends state-level search interest with socioeconomic, demographic, and religious data, letting you instantly see how a search trend correlates with the fabric of America.

A spiritual successor to Google's discontinued [Google Correlate](https://en.wikipedia.org/wiki/Google_Correlate) (2011–2019).

---

## What it does

When you run any search on [Google Trends](https://trends.google.com) with the region set to **United States**, Correlate intercepts the state-level interest data and renders a panel directly below the map:

- **Scatter plot** — X axis is Trend Interest (cropped to the actual data range, not a fixed 0–100), Y axis is any demographic metric you choose. Points are colored red (Republican lean) or blue (Democrat lean) based on 2024 election results.
- **Self-contained chart title** — displays the search term, metric, time range, and "Correlate" branding so screenshots are fully legible without additional context.
- **Regression line** — a least-squares fit across all plotted states, with the **Pearson r** displayed in the corner. A ✱ marks correlations significant at p < 0.05.
- **Chip significance** — metric selector chips are **bolded** when their correlation with the current trend is statistically significant, so the most informative metrics jump out immediately.
- **Outlier exclusion** — click any dot to hide that state from the scatter plot and regression. A restore-all button brings them back.
- **Maximize** — click ⛶ in the panel header to expand Correlate into a full-window overlay for a closer look; click ✕ or the backdrop to restore.
- **Sortable data table** — expandable table below the chart showing all metrics for all 51 states.

---

## Metrics

### Continuous
| Metric | Source |
|---|---|
| 2024 Election Margin (Trump − Harris) | [UCSB American Presidency Project](https://www.presidency.ucsb.edu/statistics/elections/2024), certified 12/31/2024 |
| Median Household Income | ACS 2023 1-year estimates, U.S. Census Bureau |
| Poverty Rate | ACS 2023 estimates, U.S. Census Bureau |
| % College Educated (BA+) | ACS 2021, U.S. Census Bureau |
| % Urban Population | Census 2020 urban/rural classification |
| Unemployment Rate | BLS 2024 annual average ([USDL-25-0294](https://www.bls.gov/news.release/srgune.nr0.htm)) |

### Ethnicity (Census 2020)
White · Black · Hispanic/Latino · Asian · Native American/AIAN · Multiracial

### Religion (Pew Research 2014)
Evangelical Protestant · Mainline Protestant · Catholic · LDS/Mormon · Jewish · Muslim · Religiously Unaffiliated · Other Faiths (Hindu, Buddhist, etc.)

---

## Installation (Firefox)

1. **Download** `correlate-vX.X.X.zip` from the [Releases](../../releases) page (or build from source below).
2. Open Firefox and navigate to `about:debugging#/runtime/this-firefox`.
3. Click **Load Temporary Add-on…** and select the `.zip` file (or the `manifest.json` inside the unzipped folder).
4. Navigate to [trends.google.com](https://trends.google.com), run any search, and set the region to **United States**.
5. The Correlate panel appears below the "Interest by region" map.

> **Note:** Temporary add-ons are removed when Firefox restarts. For a persistent install, see [Persistent Firefox Install](#persistent-firefox-install) below.

---

## Building from source

```bash
git clone https://github.com/YOUR_USERNAME/correlate
cd correlate
zip -j correlate.zip manifest.json inject_early.js page_injector.js state_data.js content_script.js panel.css
```

Then load the `.zip` via `about:debugging` as above.

---

## How it works

Google Trends uses Angular and makes API calls to fetch state-level interest data. Standard content scripts run too late to intercept these calls.

Correlate uses a two-stage injection:

1. **`inject_early.js`** runs at `document_start` and injects `page_injector.js` into the page's own JavaScript context before Angular bootstraps.
2. **`page_injector.js`** patches `XMLHttpRequest` and `fetch` to intercept calls matching `/widgetdata/comparedgeo`. When a response arrives, it strips Google's XSSI prefix (`)]}'` + `,\n`) and posts the parsed state interest data to the content script via `window.postMessage`.
3. **`content_script.js`** receives the data and renders the panel, pairing trend interest values with `state_data.js`.

---

## Privacy

Correlate runs entirely within your browser. It reads Google Trends API responses that your browser already fetches — it does not make any additional network requests, does not collect any data, and does not communicate with any external server.

---

## Data caveats

- **Religion data** is from Pew Research's 2014 Religious Landscape Study — the most comprehensive state-level survey available. Values are estimates and may not sum to 100% due to rounding and excluded categories.
- **Election margins** are the certified 2024 popular vote percentages (Trump% − Harris%) and do not reflect Electoral College outcomes.
- **Trend Interest** values of 0 are excluded from the scatter plot by default, as Google Trends normalizes scores relative to the peak state and 0 indicates sub-threshold interest rather than a true zero.

---

## Publishing to GitHub

### First-time setup

```bash
# 1. Create a new public repo at https://github.com/new
#    Name it "correlate". Do NOT initialize with README (you already have one).

# 2. In your local folder, initialize git
cd /path/to/trends-demographics
git init
git add .
git commit -m "Initial release: Correlate v1.6.0"

# 3. Link to GitHub and push
git remote add origin https://github.com/YOUR_USERNAME/correlate.git
git branch -M main
git push -u origin main
```

### Creating a Release with the zip

GitHub Releases are how users download the zip. After pushing:

1. Go to your repo on GitHub → **Releases** → **Draft a new release**.
2. Click **Choose a tag** → type `v1.6.0` → **Create new tag**.
3. Set the release title (e.g. `v1.6.0 — Maximize, dynamic axis, improved title`).
4. Paste release notes in the description.
5. Under **Assets**, click **Attach binaries** and upload `correlate-v1.6.0.zip`.
6. Click **Publish release**.

Users visiting your repo click **Releases** on the right sidebar and download the zip from there.

### Version management workflow

For every subsequent update:

```bash
# 1. Make your changes to source files

# 2. Bump version in manifest.json  (e.g. "1.6.0" → "1.7.0")
#    Bump version comment in content_script.js

# 3. Rebuild the zip
zip -j correlate-v1.7.0.zip manifest.json inject_early.js page_injector.js \
    state_data.js content_script.js panel.css

# 4. Commit, tag, and push
git add .
git commit -m "v1.7.0: brief description of changes"
git tag v1.7.0
git push origin main --tags

# 5. On GitHub: Releases → Draft a new release → choose tag v1.7.0 → attach zip
```

**Versioning convention:** patch (1.6.x) for bug fixes, minor (1.x.0) for new metrics or features, major (x.0.0) for architectural rewrites.

---

## Persistent Firefox Install

Temporary add-ons (loaded via `about:debugging`) are removed whenever Firefox restarts. There are three paths to persistence:

### Option A — Firefox Developer Edition or Nightly (easiest, free)

Firefox Developer Edition and Nightly allow permanently installing unsigned extensions with one config change:

1. Install [Firefox Developer Edition](https://www.mozilla.org/en-US/firefox/developer/) or [Firefox Nightly](https://www.mozilla.org/en-US/firefox/channel/desktop/#nightly).
2. Navigate to `about:config`, search for `xpinstall.signatures.required`, and set it to **`false`**.
3. Go to `about:addons` → gear icon → **Install Add-on From File…** → select the `.zip`.
4. Done — the extension survives restarts and updates when you reload it.

This is the recommended approach for personal/developer use.

### Option B — Self-sign via `web-ext` (works in standard Firefox)

Mozilla's `web-ext` CLI tool can sign an extension for personal distribution (not listed on AMO). Signing is free with a Mozilla account:

```bash
npm install -g web-ext

# Sign with your Mozilla developer account credentials
# (create a free account at addons.mozilla.org → Tools → Manage API Keys)
web-ext sign \
  --api-key="user:XXXXXXXX:XXX" \
  --api-secret="your-jwt-secret" \
  --source-dir=. \
  --artifacts-dir=./signed
```

This produces a signed `.xpi` file. Install it in standard Firefox via `about:addons` → **Install from file** and it persists through restarts. The main caveat: you need to re-sign and reinstall to update it.

### Option C — Submit to addons.mozilla.org (AMO)

The "official" route. Once listed on AMO:
- Users install with one click from the AMO listing.
- The extension persists, auto-updates, and works in standard Firefox for everyone.
- Required: your source code must be available for Mozilla's reviewers to inspect.
- Review timeline: days to weeks for the first submission, faster for updates.

To submit: https://addons.mozilla.org/developers/

---

## Chrome support

The extension logic is fully portable. Only the injection mechanism and manifest differ between Firefox and Chrome.

### What needs to change

**1. `manifest.json` — switch to Manifest V3**

Chrome deprecated Manifest V2. In MV3, the two-stage injection trick is unnecessary because content scripts can run in the page's JS context directly via `"world": "MAIN"`:

```json
{
  "manifest_version": 3,
  "name": "Correlate",
  "version": "1.6.0",
  "permissions": ["scripting"],
  "host_permissions": ["*://trends.google.com/*"],
  "content_scripts": [
    {
      "matches": ["*://trends.google.com/*"],
      "js": ["page_injector.js"],
      "run_at": "document_start",
      "world": "MAIN"
    },
    {
      "matches": ["*://trends.google.com/*"],
      "js": ["state_data.js", "content_script.js"],
      "css": ["panel.css"],
      "run_at": "document_idle"
    }
  ]
}
```

With `"world": "MAIN"`, `page_injector.js` patches `XMLHttpRequest`/`fetch` directly — no `inject_early.js` wrapper needed. `web_accessible_resources` can be dropped entirely.

**2. `page_injector.js` — remove the `window.postMessage` target restriction**

Change `window.postMessage(data, '*')` — it already uses `'*'`, so no change needed there.

**3. `content_script.js` — no changes required**

The JS logic, scatter plot, correlation math, and UI are all browser-agnostic.

**4. `panel.css` — no changes required**

### Recommended approach

Keep your current files as the Firefox version. Add a `manifest.chrome.json` alongside `manifest.json`, and use a build script to package each:

```bash
# Firefox build (Manifest V2)
zip -j correlate-firefox-v1.6.0.zip manifest.json inject_early.js \
    page_injector.js state_data.js content_script.js panel.css

# Chrome build (Manifest V3) — copy manifest.chrome.json → manifest.json first
cp manifest.chrome.json manifest.json
zip -j correlate-chrome-v1.6.0.zip manifest.json \
    page_injector.js state_data.js content_script.js panel.css
cp manifest.firefox.json manifest.json   # restore
```

### Publishing on Chrome Web Store

1. Create a [Chrome Web Store developer account](https://chrome.google.com/webstore/devconsole) (one-time $5 fee).
2. Package as a `.zip` (same format as Firefox).
3. Submit for review — typically faster than Mozilla's review process.

---

## License

MIT
