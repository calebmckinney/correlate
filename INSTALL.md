# Trends Demographics Panel — Firefox Extension

Adds a live, sortable socioeconomic panel below Google Trends state-level
interest results, pairing trend data with 2024 election results, median
income, poverty rate, college education, urban population, and unemployment.

---

## Installation (Firefox — temporary / developer mode)

Firefox does not require a signed extension for local development.

1. Open Firefox and navigate to `about:debugging`
2. Click **This Firefox** in the left sidebar
3. Click **Load Temporary Add-on…**
4. In the file picker, navigate to the `trends-demographics` folder and
   select `manifest.json`
5. The extension loads immediately — no restart needed

> **Note:** Temporary add-ons are removed when Firefox restarts.
> To persist across restarts without publishing to AMO, you need
> [Firefox Developer Edition or Nightly](https://www.mozilla.org/en-US/firefox/developer/)
> and set `xpinstall.signatures.required` to `false` in `about:config`.

---

## Usage

1. Go to [trends.google.com](https://trends.google.com)
2. Search for any term in the United States
3. Scroll down to the **Interest by region / subregion** map
4. The **Trends × Demographics** panel appears immediately below it
5. Click any column header to sort — click again to reverse order

### Columns

| Column | Description |
|---|---|
| **Trend Interest** | Google Trends score 0–100 (100 = peak interest in period) |
| **2024 Election** | Presidential margin — R+ (red) or D+ (blue) |
| **Median Income** | Median household income, ACS 2022 |
| **Poverty %** | Poverty rate, ACS 2022 |
| **College %** | % with bachelor's degree or higher, ACS 2022 |
| **Urban %** | % urban population, Census 2020 |
| **Unemploy. %** | Unemployment rate, BLS 2023 |

States with no trend data (e.g. suppressed by Google) appear dimmed at the
bottom regardless of sort order.

---

## How it works

| File | Role |
|---|---|
| `manifest.json` | Extension manifest (Firefox MV2) |
| `state_data.js` | Bundled demographics for all 50 states + DC |
| `page_injector.js` | Intercepts XHR/fetch inside the page JS context to capture the `widgetdata/comparedgeo` API response |
| `content_script.js` | Injects the injector, watches the DOM, builds & updates the panel |
| `panel.css` | Panel styles (matches Google Trends aesthetic; dark-mode aware) |

---

## Data sources & caveats

- **Google Trends data** is captured live from the Trends API — always current.
- **Demographic data** is bundled as static snapshots. Values are
  approximations for research/exploration purposes; always verify with
  primary sources before drawing conclusions.
- Sources: AP/NYT (2024 election) · U.S. Census ACS 2022 · Census 2020
  urban/rural · BLS 2023 unemployment.

---

## Updating demographic data

Edit `state_data.js`. Each state entry follows the pattern:

```js
"US-XX": {
  name: "State Name", abbr: "XX",
  election2024_margin: 12.3,   // positive = R, negative = D
  medianIncome:  65000,
  povertyRate:   10.5,
  collegePct:    30.0,
  urbanPct:      72.0,
  unemployment:   3.5
}
```

After editing, reload the extension in `about:debugging`.
