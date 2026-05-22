/**
 * state_data.js — US state socioeconomic, political, demographic & religious data
 *
 * Sources (exact / primary):
 *  election2024_margin : Trump% − Harris%, certified results 12/31/2024
 *                        Source: American Presidency Project, UCSB
 *  medianIncome        : ACS 2023 1-year estimates, U.S. Census Bureau
 *  collegePct          : % bachelor's degree or higher (age 25+),
 *                        ACS 2021, U.S. Census Bureau (calculated from pop counts)
 *  unemployment        : 2024 annual average, BLS Regional & State Unemployment
 *                        Source: BLS USDL-25-0294, released 3/5/2025
 *  povertyRate         : ACS 2023 estimates (approximate; national avg 12.5%)
 *  urbanPct            : Census 2020 urban/rural classification
 *
 *  Ethnicity (eth_*) : Census 2020 Redistricting Data (P.L. 94-171)
 *    eth_white    = White alone, not Hispanic or Latino (%)
 *    eth_black    = Black or African American alone (%)
 *    eth_hispanic = Hispanic or Latino, any race (%)
 *    eth_asian    = Asian alone (%)
 *    eth_native   = American Indian and Alaska Native alone (%)
 *    eth_multi    = Two or more races (%)
 *
 *  Religion (rel_*) : Pew Research Center Religious Landscape Study (2014)
 *                     State-level estimates; may not sum to 100 due to rounding
 *                     and small unlisted categories ("don't know / refused").
 *    rel_evangelical  = Evangelical Protestant (%)
 *    rel_mainline     = Mainline Protestant (%)
 *    rel_catholic     = Catholic (%)
 *    rel_mormon       = LDS / Latter-day Saints (%)
 *    rel_jewish       = Jewish (all denominations) (%)
 *    rel_muslim       = Muslim / Islam (%)
 *    rel_unaffiliated = Religiously unaffiliated — atheist, agnostic, "nothing in particular" (%)
 *    rel_other        = All other faiths — Hindu, Buddhist, Sikh, Pagan, Orthodox Christian, etc. (%)
 *
 * election2024_margin: positive = Republican advantage, negative = Democratic advantage
 */

const TRENDS_DEMO_STATE_DATA = {
  //          name                 abbr   margin    income  poverty  college  urban  unemp
  //          eth: white  black  hisp   asian  native  multi
  //          rel: evan  mainl  cath  morm  jew  musl  unaffil  other

  "US-AL": { name:"Alabama",        abbr:"AL",
    election2024_margin: 30.5, medianIncome:  62212, povertyRate:16.4, collegePct:27.4, urbanPct:59.5, unemployment:3.1,
    eth_white:64.7, eth_black:26.8, eth_hispanic: 4.5, eth_asian: 1.4, eth_native: 0.5, eth_multi: 2.1,
    rel_evangelical:49, rel_mainline:14, rel_catholic: 7, rel_mormon: 1, rel_jewish: 0, rel_muslim: 1, rel_unaffiliated:13, rel_other: 2 },

  "US-AK": { name:"Alaska",         abbr:"AK",
    election2024_margin: 13.1, medianIncome:  88121, povertyRate:10.0, collegePct:32.8, urbanPct:65.8, unemployment:4.6,
    eth_white:59.0, eth_black: 3.6, eth_hispanic: 7.4, eth_asian: 6.5, eth_native:15.6, eth_multi: 8.0,
    rel_evangelical:27, rel_mainline:16, rel_catholic:13, rel_mormon: 4, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:30, rel_other: 4 },

  "US-AZ": { name:"Arizona",        abbr:"AZ",
    election2024_margin:  5.5, medianIncome:  77315, povertyRate:13.8, collegePct:32.4, urbanPct:89.3, unemployment:3.6,
    eth_white:53.5, eth_black: 4.5, eth_hispanic:31.7, eth_asian: 4.0, eth_native: 4.4, eth_multi: 2.0,
    rel_evangelical:28, rel_mainline:10, rel_catholic:23, rel_mormon: 8, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:27, rel_other: 2 },

  "US-AR": { name:"Arkansas",       abbr:"AR",
    election2024_margin: 30.6, medianIncome:  58700, povertyRate:17.2, collegePct:25.3, urbanPct:55.9, unemployment:3.5,
    eth_white:66.4, eth_black:15.7, eth_hispanic: 8.0, eth_asian: 1.7, eth_native: 0.8, eth_multi: 2.5,
    rel_evangelical:51, rel_mainline:10, rel_catholic: 7, rel_mormon: 1, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:24, rel_other: 1 },

  "US-CA": { name:"California",     abbr:"CA",
    election2024_margin:-20.1, medianIncome:  95521, povertyRate:14.2, collegePct:36.2, urbanPct:95.1, unemployment:5.3,
    eth_white:34.7, eth_black: 5.4, eth_hispanic:39.4, eth_asian:15.5, eth_native: 0.5, eth_multi: 4.5,
    rel_evangelical:20, rel_mainline:10, rel_catholic:28, rel_mormon: 4, rel_jewish: 3, rel_muslim: 1, rel_unaffiliated:27, rel_other: 7 },

  "US-CO": { name:"Colorado",       abbr:"CO",
    election2024_margin:-11.0, medianIncome:  92911, povertyRate: 8.9, collegePct:44.4, urbanPct:87.8, unemployment:4.3,
    eth_white:65.3, eth_black: 3.8, eth_hispanic:21.8, eth_asian: 3.3, eth_native: 1.1, eth_multi: 4.7,
    rel_evangelical:26, rel_mainline:11, rel_catholic:19, rel_mormon: 9, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:30, rel_other: 3 },

  "US-CT": { name:"Connecticut",    abbr:"CT",
    election2024_margin:-14.5, medianIncome:  91665, povertyRate: 8.3, collegePct:42.1, urbanPct:88.4, unemployment:3.2,
    eth_white:58.3, eth_black:11.7, eth_hispanic:17.4, eth_asian: 5.2, eth_native: 0.4, eth_multi: 3.0,
    rel_evangelical:12, rel_mainline:15, rel_catholic:36, rel_mormon: 1, rel_jewish: 4, rel_muslim: 1, rel_unaffiliated:29, rel_other: 2 },

  "US-DE": { name:"Delaware",       abbr:"DE",
    election2024_margin:-14.7, medianIncome:  82174, povertyRate: 9.8, collegePct:35.6, urbanPct:83.4, unemployment:3.7,
    eth_white:58.2, eth_black:22.6, eth_hispanic:10.1, eth_asian: 4.4, eth_native: 0.4, eth_multi: 4.3,
    rel_evangelical:25, rel_mainline:17, rel_catholic:26, rel_mormon: 1, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:23, rel_other: 3 },

  "US-DC": { name:"Washington D.C.",abbr:"DC",
    election2024_margin:-83.8, medianIncome: 108210, povertyRate:16.1, collegePct:63.0, urbanPct:100.0, unemployment:5.2,
    eth_white:36.8, eth_black:45.5, eth_hispanic:11.3, eth_asian: 4.2, eth_native: 0.3, eth_multi: 1.9,
    rel_evangelical:14, rel_mainline:17, rel_catholic:20, rel_mormon: 1, rel_jewish: 4, rel_muslim: 4, rel_unaffiliated:34, rel_other: 6 },

  "US-FL": { name:"Florida",        abbr:"FL",
    election2024_margin: 13.1, medianIncome:  73311, povertyRate:13.2, collegePct:33.2, urbanPct:89.4, unemployment:3.4,
    eth_white:51.5, eth_black:14.5, eth_hispanic:26.5, eth_asian: 2.8, eth_native: 0.3, eth_multi: 4.4,
    rel_evangelical:31, rel_mainline: 9, rel_catholic:21, rel_mormon: 2, rel_jewish: 4, rel_muslim: 1, rel_unaffiliated:27, rel_other: 5 },

  "US-GA": { name:"Georgia",        abbr:"GA",
    election2024_margin:  2.2, medianIncome:  74632, povertyRate:14.7, collegePct:34.6, urbanPct:72.6, unemployment:3.5,
    eth_white:51.9, eth_black:30.5, eth_hispanic: 9.9, eth_asian: 4.3, eth_native: 0.3, eth_multi: 3.1,
    rel_evangelical:44, rel_mainline:12, rel_catholic:10, rel_mormon: 1, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:23, rel_other: 4 },

  "US-HI": { name:"Hawaii",         abbr:"HI",
    election2024_margin:-23.1, medianIncome:  95322, povertyRate: 9.0, collegePct:35.3, urbanPct:91.3, unemployment:3.0,
    eth_white:21.6, eth_black: 2.2, eth_hispanic:10.7, eth_asian:36.5, eth_native: 0.4, eth_multi:28.6,
    rel_evangelical:16, rel_mainline: 9, rel_catholic:20, rel_mormon: 4, rel_jewish: 1, rel_muslim: 0, rel_unaffiliated:26, rel_other:24 },

  "US-ID": { name:"Idaho",          abbr:"ID",
    election2024_margin: 36.5, medianIncome:  74942, povertyRate:10.2, collegePct:30.7, urbanPct:70.6, unemployment:3.7,
    eth_white:79.5, eth_black: 0.7, eth_hispanic:13.0, eth_asian: 1.5, eth_native: 1.4, eth_multi: 3.9,
    rel_evangelical:26, rel_mainline: 9, rel_catholic:12, rel_mormon:26, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:24, rel_other: 3 },

  "US-IL": { name:"Illinois",       abbr:"IL",
    election2024_margin:-10.9, medianIncome:  80306, povertyRate:12.1, collegePct:37.1, urbanPct:88.3, unemployment:5.0,
    eth_white:58.3, eth_black:14.1, eth_hispanic:17.7, eth_asian: 5.5, eth_native: 0.3, eth_multi: 4.1,
    rel_evangelical:24, rel_mainline:13, rel_catholic:28, rel_mormon: 1, rel_jewish: 2, rel_muslim: 2, rel_unaffiliated:24, rel_other: 6 },

  "US-IN": { name:"Indiana",        abbr:"IN",
    election2024_margin: 19.0, medianIncome:  69477, povertyRate:12.3, collegePct:28.9, urbanPct:71.6, unemployment:4.2,
    eth_white:72.9, eth_black: 9.5, eth_hispanic: 7.9, eth_asian: 2.5, eth_native: 0.3, eth_multi: 2.9,
    rel_evangelical:30, rel_mainline:18, rel_catholic:17, rel_mormon: 1, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:26, rel_other: 4 },

  "US-IA": { name:"Iowa",           abbr:"IA",
    election2024_margin: 13.2, medianIncome:  71433, povertyRate: 9.8, collegePct:30.5, urbanPct:64.3, unemployment:3.0,
    eth_white:82.1, eth_black: 4.0, eth_hispanic: 6.4, eth_asian: 2.5, eth_native: 0.4, eth_multi: 4.6,
    rel_evangelical:28, rel_mainline:22, rel_catholic:21, rel_mormon: 1, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:23, rel_other: 3 },

  "US-KS": { name:"Kansas",         abbr:"KS",
    election2024_margin: 16.1, medianIncome:  70333, povertyRate:10.6, collegePct:35.4, urbanPct:73.4, unemployment:3.6,
    eth_white:73.5, eth_black: 5.7, eth_hispanic:12.2, eth_asian: 3.1, eth_native: 1.0, eth_multi: 4.5,
    rel_evangelical:31, rel_mainline:18, rel_catholic:18, rel_mormon: 2, rel_jewish: 1, rel_muslim: 0, rel_unaffiliated:25, rel_other: 2 },

  "US-KY": { name:"Kentucky",       abbr:"KY",
    election2024_margin: 30.5, medianIncome:  61118, povertyRate:16.0, collegePct:27.0, urbanPct:57.9, unemployment:5.1,
    eth_white:84.4, eth_black: 8.0, eth_hispanic: 3.8, eth_asian: 1.6, eth_native: 0.2, eth_multi: 2.0,
    rel_evangelical:46, rel_mainline:15, rel_catholic:10, rel_mormon: 1, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:22, rel_other: 2 },

  "US-LA": { name:"Louisiana",      abbr:"LA",
    election2024_margin: 22.0, medianIncome:  58229, povertyRate:18.9, collegePct:26.5, urbanPct:73.5, unemployment:4.4,
    eth_white:56.0, eth_black:32.0, eth_hispanic: 5.7, eth_asian: 1.8, eth_native: 0.8, eth_multi: 3.7,
    rel_evangelical:37, rel_mainline:10, rel_catholic:26, rel_mormon: 1, rel_jewish: 0, rel_muslim: 1, rel_unaffiliated:17, rel_other: 2 },

  "US-ME": { name:"Maine",          abbr:"ME",
    election2024_margin: -6.9, medianIncome:  73733, povertyRate:10.9, collegePct:36.0, urbanPct:38.7, unemployment:3.1,
    eth_white:90.1, eth_black: 1.9, eth_hispanic: 1.8, eth_asian: 1.5, eth_native: 0.7, eth_multi: 4.0,
    rel_evangelical:13, rel_mainline:17, rel_catholic:28, rel_mormon: 2, rel_jewish: 1, rel_muslim: 0, rel_unaffiliated:36, rel_other: 2 },

  "US-MD": { name:"Maryland",       abbr:"MD",
    election2024_margin:-28.5, medianIncome:  98678, povertyRate: 7.7, collegePct:42.5, urbanPct:87.0, unemployment:3.0,
    eth_white:47.9, eth_black:30.4, eth_hispanic:11.0, eth_asian: 7.0, eth_native: 0.3, eth_multi: 3.4,
    rel_evangelical:25, rel_mainline:16, rel_catholic:23, rel_mormon: 1, rel_jewish: 4, rel_muslim: 2, rel_unaffiliated:25, rel_other: 4 },

  "US-MA": { name:"Massachusetts",  abbr:"MA",
    election2024_margin:-25.2, medianIncome:  99858, povertyRate:10.1, collegePct:46.6, urbanPct:91.9, unemployment:4.0,
    eth_white:62.7, eth_black: 8.4, eth_hispanic:12.7, eth_asian: 7.0, eth_native: 0.2, eth_multi: 8.8,
    rel_evangelical:10, rel_mainline:14, rel_catholic:34, rel_mormon: 1, rel_jewish: 4, rel_muslim: 1, rel_unaffiliated:35, rel_other: 2 },

  "US-MI": { name:"Michigan",       abbr:"MI",
    election2024_margin:  1.4, medianIncome:  69183, povertyRate:13.3, collegePct:31.7, urbanPct:73.5, unemployment:4.7,
    eth_white:74.1, eth_black:13.6, eth_hispanic: 5.3, eth_asian: 3.2, eth_native: 0.6, eth_multi: 3.2,
    rel_evangelical:27, rel_mainline:18, rel_catholic:19, rel_mormon: 1, rel_jewish: 1, rel_muslim: 2, rel_unaffiliated:26, rel_other: 4 },

  "US-MN": { name:"Minnesota",      abbr:"MN",
    election2024_margin: -4.2, medianIncome:  85086, povertyRate: 9.1, collegePct:38.9, urbanPct:74.5, unemployment:3.0,
    eth_white:78.6, eth_black: 7.2, eth_hispanic: 5.7, eth_asian: 5.1, eth_native: 1.4, eth_multi: 2.0,
    rel_evangelical:21, rel_mainline:22, rel_catholic:24, rel_mormon: 1, rel_jewish: 1, rel_muslim: 2, rel_unaffiliated:27, rel_other: 2 },

  "US-MS": { name:"Mississippi",    abbr:"MS",
    election2024_margin: 22.9, medianIncome:  54203, povertyRate:20.4, collegePct:24.8, urbanPct:50.0, unemployment:3.2,
    eth_white:57.0, eth_black:37.5, eth_hispanic: 3.9, eth_asian: 1.1, eth_native: 0.5, eth_multi: 0.0,
    rel_evangelical:53, rel_mainline:11, rel_catholic: 6, rel_mormon: 1, rel_jewish: 0, rel_muslim: 1, rel_unaffiliated:16, rel_other: 1 },

  "US-MO": { name:"Missouri",       abbr:"MO",
    election2024_margin: 18.4, medianIncome:  68545, povertyRate:12.8, collegePct:31.7, urbanPct:70.4, unemployment:3.7,
    eth_white:78.7, eth_black:11.4, eth_hispanic: 4.3, eth_asian: 2.2, eth_native: 0.5, eth_multi: 2.9,
    rel_evangelical:35, rel_mainline:17, rel_catholic:18, rel_mormon: 2, rel_jewish: 1, rel_muslim: 0, rel_unaffiliated:24, rel_other: 2 },

  "US-MT": { name:"Montana",        abbr:"MT",
    election2024_margin: 19.9, medianIncome:  70804, povertyRate:11.8, collegePct:34.8, urbanPct:56.0, unemployment:3.0,
    eth_white:83.7, eth_black: 0.5, eth_hispanic: 4.0, eth_asian: 0.7, eth_native: 6.6, eth_multi: 4.5,
    rel_evangelical:22, rel_mainline:16, rel_catholic:18, rel_mormon: 8, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:34, rel_other: 2 },

  "US-NE": { name:"Nebraska",       abbr:"NE",
    election2024_margin: 20.6, medianIncome:  74590, povertyRate: 9.1, collegePct:34.5, urbanPct:73.1, unemployment:2.8,
    eth_white:75.8, eth_black: 4.9, eth_hispanic:11.5, eth_asian: 2.6, eth_native: 1.4, eth_multi: 3.8,
    rel_evangelical:26, rel_mainline:21, rel_catholic:24, rel_mormon: 2, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:23, rel_other: 1 },

  "US-NV": { name:"Nevada",         abbr:"NV",
    election2024_margin:  3.1, medianIncome:  76364, povertyRate:12.3, collegePct:27.6, urbanPct:93.9, unemployment:5.6,
    eth_white:45.9, eth_black: 9.5, eth_hispanic:29.3, eth_asian: 9.2, eth_native: 1.5, eth_multi: 4.6,
    rel_evangelical:22, rel_mainline: 7, rel_catholic:21, rel_mormon: 9, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:36, rel_other: 3 },

  "US-NH": { name:"New Hampshire",  abbr:"NH",
    election2024_margin: -2.8, medianIncome:  96838, povertyRate: 7.1, collegePct:40.2, urbanPct:60.0, unemployment:2.6,
    eth_white:88.5, eth_black: 1.7, eth_hispanic: 4.2, eth_asian: 3.0, eth_native: 0.2, eth_multi: 2.4,
    rel_evangelical:11, rel_mainline:16, rel_catholic:29, rel_mormon: 1, rel_jewish: 2, rel_muslim: 0, rel_unaffiliated:38, rel_other: 2 },

  "US-NJ": { name:"New Jersey",     abbr:"NJ",
    election2024_margin: -5.9, medianIncome:  99781, povertyRate: 9.2, collegePct:43.1, urbanPct:94.7, unemployment:4.5,
    eth_white:51.9, eth_black:13.3, eth_hispanic:20.6, eth_asian:10.0, eth_native: 0.2, eth_multi: 4.0,
    rel_evangelical:17, rel_mainline:11, rel_catholic:34, rel_mormon: 1, rel_jewish: 6, rel_muslim: 3, rel_unaffiliated:22, rel_other: 6 },

  "US-NM": { name:"New Mexico",     abbr:"NM",
    election2024_margin: -6.0, medianIncome:  62268, povertyRate:18.8, collegePct:30.1, urbanPct:78.6, unemployment:4.1,
    eth_white:37.0, eth_black: 2.1, eth_hispanic:49.3, eth_asian: 1.6, eth_native: 9.3, eth_multi: 0.7,
    rel_evangelical:26, rel_mainline: 9, rel_catholic:34, rel_mormon: 4, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:23, rel_other: 2 },

  "US-NY": { name:"New York",       abbr:"NY",
    election2024_margin:-12.6, medianIncome:  82095, povertyRate:13.6, collegePct:39.9, urbanPct:87.3, unemployment:4.3,
    eth_white:52.3, eth_black:14.8, eth_hispanic:19.2, eth_asian: 9.1, eth_native: 0.3, eth_multi: 4.3,
    rel_evangelical:15, rel_mainline:11, rel_catholic:31, rel_mormon: 1, rel_jewish: 9, rel_muslim: 2, rel_unaffiliated:27, rel_other: 4 },

  "US-NC": { name:"North Carolina", abbr:"NC",
    election2024_margin:  3.2, medianIncome:  70804, povertyRate:14.1, collegePct:34.9, urbanPct:64.2, unemployment:3.6,
    eth_white:62.7, eth_black:21.0, eth_hispanic: 9.9, eth_asian: 3.2, eth_native: 1.6, eth_multi: 1.6,
    rel_evangelical:43, rel_mainline:16, rel_catholic: 9, rel_mormon: 1, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:24, rel_other: 4 },

  "US-ND": { name:"North Dakota",   abbr:"ND",
    election2024_margin: 36.5, medianIncome:  76525, povertyRate: 9.3, collegePct:31.7, urbanPct:59.2, unemployment:2.4,
    eth_white:83.0, eth_black: 3.5, eth_hispanic: 3.7, eth_asian: 1.5, eth_native: 5.4, eth_multi: 2.9,
    rel_evangelical:21, rel_mainline:25, rel_catholic:29, rel_mormon: 1, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:21, rel_other: 1 },

  "US-OH": { name:"Ohio",           abbr:"OH",
    election2024_margin: 11.2, medianIncome:  67769, povertyRate:13.2, collegePct:30.7, urbanPct:77.7, unemployment:4.3,
    eth_white:77.3, eth_black:12.4, eth_hispanic: 4.1, eth_asian: 2.5, eth_native: 0.2, eth_multi: 3.5,
    rel_evangelical:29, rel_mainline:18, rel_catholic:18, rel_mormon: 1, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:27, rel_other: 3 },

  "US-OK": { name:"Oklahoma",       abbr:"OK",
    election2024_margin: 34.3, medianIncome:  62138, povertyRate:15.3, collegePct:27.9, urbanPct:68.0, unemployment:3.3,
    eth_white:62.7, eth_black: 7.8, eth_hispanic:11.5, eth_asian: 2.3, eth_native: 9.4, eth_multi: 6.3,
    rel_evangelical:45, rel_mainline:14, rel_catholic:11, rel_mormon: 2, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:21, rel_other: 2 },

  "US-OR": { name:"Oregon",         abbr:"OR",
    election2024_margin:-14.3, medianIncome:  80160, povertyRate:12.0, collegePct:36.3, urbanPct:81.4, unemployment:4.2,
    eth_white:71.4, eth_black: 2.0, eth_hispanic:13.5, eth_asian: 5.1, eth_native: 1.7, eth_multi: 6.3,
    rel_evangelical:22, rel_mainline:10, rel_catholic:14, rel_mormon: 5, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:44, rel_other: 3 },

  "US-PA": { name:"Pennsylvania",   abbr:"PA",
    election2024_margin:  1.7, medianIncome:  73824, povertyRate:12.0, collegePct:34.5, urbanPct:79.0, unemployment:3.6,
    eth_white:74.4, eth_black:11.1, eth_hispanic: 8.0, eth_asian: 3.7, eth_native: 0.2, eth_multi: 2.6,
    rel_evangelical:26, rel_mainline:20, rel_catholic:24, rel_mormon: 1, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:24, rel_other: 3 },

  "US-RI": { name:"Rhode Island",   abbr:"RI",
    election2024_margin:-13.8, medianIncome:  84972, povertyRate:10.5, collegePct:36.5, urbanPct:89.3, unemployment:4.3,
    eth_white:63.7, eth_black: 6.0, eth_hispanic:16.4, eth_asian: 3.7, eth_native: 0.4, eth_multi: 9.8,
    rel_evangelical:10, rel_mainline:11, rel_catholic:42, rel_mormon: 1, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:32, rel_other: 2 },

  "US-SC": { name:"South Carolina", abbr:"SC",
    election2024_margin: 17.9, medianIncome:  67804, povertyRate:14.5, collegePct:31.5, urbanPct:63.7, unemployment:4.1,
    eth_white:63.9, eth_black:26.0, eth_hispanic: 6.5, eth_asian: 1.9, eth_native: 0.4, eth_multi: 1.3,
    rel_evangelical:46, rel_mainline:16, rel_catholic: 9, rel_mormon: 1, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:21, rel_other: 4 },

  "US-SD": { name:"South Dakota",   abbr:"SD",
    election2024_margin: 29.2, medianIncome:  71810, povertyRate:10.8, collegePct:31.7, urbanPct:57.0, unemployment:1.8,
    eth_white:79.6, eth_black: 2.1, eth_hispanic: 4.4, eth_asian: 1.4, eth_native: 9.0, eth_multi: 3.5,
    rel_evangelical:28, rel_mainline:22, rel_catholic:24, rel_mormon: 2, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:21, rel_other: 1 },

  "US-TN": { name:"Tennessee",      abbr:"TN",
    election2024_margin: 29.7, medianIncome:  67631, povertyRate:14.2, collegePct:30.5, urbanPct:64.8, unemployment:3.4,
    eth_white:73.4, eth_black:16.7, eth_hispanic: 5.8, eth_asian: 1.9, eth_native: 0.4, eth_multi: 1.8,
    rel_evangelical:52, rel_mainline:12, rel_catholic: 7, rel_mormon: 1, rel_jewish: 0, rel_muslim: 1, rel_unaffiliated:22, rel_other: 4 },

  "US-TX": { name:"Texas",          abbr:"TX",
    election2024_margin: 13.7, medianIncome:  75780, povertyRate:14.6, collegePct:33.1, urbanPct:83.7, unemployment:4.1,
    eth_white:39.7, eth_black:12.2, eth_hispanic:40.2, eth_asian: 5.3, eth_native: 0.3, eth_multi: 2.3,
    rel_evangelical:34, rel_mainline:12, rel_catholic:23, rel_mormon: 2, rel_jewish: 1, rel_muslim: 2, rel_unaffiliated:22, rel_other: 4 },

  "US-UT": { name:"Utah",           abbr:"UT",
    election2024_margin: 21.6, medianIncome:  93421, povertyRate: 8.0, collegePct:36.8, urbanPct:90.8, unemployment:3.2,
    eth_white:74.7, eth_black: 1.2, eth_hispanic:14.8, eth_asian: 2.8, eth_native: 1.3, eth_multi: 5.2,
    rel_evangelical: 7, rel_mainline: 5, rel_catholic: 9, rel_mormon:61, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:17, rel_other: 1 },

  "US-VT": { name:"Vermont",        abbr:"VT",
    election2024_margin:-31.5, medianIncome:  81211, povertyRate: 9.3, collegePct:44.4, urbanPct:39.2, unemployment:2.3,
    eth_white:90.6, eth_black: 2.2, eth_hispanic: 2.2, eth_asian: 1.9, eth_native: 0.4, eth_multi: 2.7,
    rel_evangelical: 8, rel_mainline:13, rel_catholic:26, rel_mormon: 1, rel_jewish: 2, rel_muslim: 0, rel_unaffiliated:46, rel_other: 3 },

  "US-VA": { name:"Virginia",       abbr:"VA",
    election2024_margin: -5.8, medianIncome:  89931, povertyRate: 9.5, collegePct:41.8, urbanPct:76.4, unemployment:2.9,
    eth_white:60.4, eth_black:19.5, eth_hispanic:10.4, eth_asian: 7.1, eth_native: 0.3, eth_multi: 2.3,
    rel_evangelical:31, rel_mainline:16, rel_catholic:16, rel_mormon: 2, rel_jewish: 2, rel_muslim: 2, rel_unaffiliated:26, rel_other: 5 },

  "US-WA": { name:"Washington",     abbr:"WA",
    election2024_margin:-18.2, medianIncome:  94605, povertyRate:10.4, collegePct:41.0, urbanPct:84.7, unemployment:4.5,
    eth_white:65.8, eth_black: 3.9, eth_hispanic:13.3, eth_asian: 9.0, eth_native: 1.8, eth_multi: 6.2,
    rel_evangelical:20, rel_mainline:12, rel_catholic:18, rel_mormon: 5, rel_jewish: 2, rel_muslim: 1, rel_unaffiliated:39, rel_other: 3 },

  "US-WV": { name:"West Virginia",  abbr:"WV",
    election2024_margin: 41.9, medianIncome:  55948, povertyRate:17.4, collegePct:24.1, urbanPct:49.0, unemployment:4.1,
    eth_white:89.8, eth_black: 3.8, eth_hispanic: 1.7, eth_asian: 0.8, eth_native: 0.2, eth_multi: 3.7,
    rel_evangelical:40, rel_mainline:25, rel_catholic: 7, rel_mormon: 2, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:23, rel_other: 2 },

  "US-WI": { name:"Wisconsin",      abbr:"WI",
    election2024_margin:  0.9, medianIncome:  74631, povertyRate:10.1, collegePct:32.5, urbanPct:70.0, unemployment:3.0,
    eth_white:80.4, eth_black: 6.1, eth_hispanic: 7.4, eth_asian: 3.3, eth_native: 1.1, eth_multi: 1.7,
    rel_evangelical:20, rel_mainline:19, rel_catholic:29, rel_mormon: 1, rel_jewish: 1, rel_muslim: 1, rel_unaffiliated:26, rel_other: 2 },

  "US-WY": { name:"Wyoming",        abbr:"WY",
    election2024_margin: 45.8, medianIncome:  72415, povertyRate: 9.6, collegePct:29.2, urbanPct:64.9, unemployment:3.2,
    eth_white:83.1, eth_black: 0.9, eth_hispanic:10.5, eth_asian: 1.1, eth_native: 2.9, eth_multi: 1.5,
    rel_evangelical:27, rel_mainline:14, rel_catholic:13, rel_mormon:16, rel_jewish: 0, rel_muslim: 0, rel_unaffiliated:29, rel_other: 1 }
};
