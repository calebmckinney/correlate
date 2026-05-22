/**
 * content_script.js  —  Correlate  v1.6.0
 *
 * Features:
 *  • SVG scatter plot, X = trend interest (axis cropped to data range), Y = selectable metric
 *  • Points colored R/D by 2024 election margin
 *  • Regression line + Pearson r annotation
 *  • Two-level metric selector: continuous metrics + Ethnicity / Religion groups
 *  • Metric chips bolded when Pearson r is statistically significant (p < 0.05)
 *  • Click a dot to hide the state from scatter + regression; restore-all button
 *  • Zero-interest states excluded from scatter by default (still shown in table)
 *  • Expandable sortable data table
 *  • Maximize button — expands panel to a full-window overlay
 *  • Self-contained chart title with search term, metric, time range (screenshottable)
 */

(function () {
  'use strict';

  const PANEL_ID = 'tdp-panel';
  const LOG_TAG  = '[TrendsDemo]';

  // ─── 1. Search term & time range helpers ─────────────────────────────────

  function getSearchTerm() {
    // Try URL ?q= param first. URLSearchParams.get() already percent-decodes.
    try {
      var params = new URLSearchParams(window.location.search);
      var q = params.get('q');
      if (q) {
        var decoded = q.split(',')[0].trim();
        // Google Trends encodes topic searches as KG entity IDs (/m/... or /g/...)
        // These are machine IDs, not human names — fall through for those
        if (decoded && !decoded.startsWith('/m/') && !decoded.startsWith('/g/')) {
          return decoded;
        }
      }
    } catch (e) {}

    // Try document.title — Google Trends sets it when a search is active.
    // Handles formats like:
    //   "Bitcoin - Explore - Google Trends"
    //   "Bitcoin (Cryptocurrency) - Google Trends"
    //   "Bitcoin – Explore – Google Trends"  (en-dash)
    try {
      var t = (document.title || '').trim();
      if (t && /google trends/i.test(t)) {
        // Strip trailing "Google Trends" and "Explore" segments (any dash style)
        t = t.replace(/\s*[-–—]\s*Google Trends\s*$/i, '').trim();
        t = t.replace(/\s*[-–—]\s*Explore\s*$/i, '').trim();
        if (t && !/^explore$/i.test(t) && !t.startsWith('/')) {
          return t;
        }
      }
    } catch (e) {}

    // Try DOM — covers cases where title isn't set yet or has unexpected format.
    // Google Trends has changed its component names over time; try several.
    var domCandidates = [
      'trends-explore-filter .filter-label',
      'trends-explore-filter .mdc-evolution-chip__text-label',
      'trends-explore-filter .mat-mdc-chip-action-label',
      '.mdc-evolution-chip__text-label',
      '.mat-chip .chip-content',
      'trends-explore-filter input'
    ];
    for (var di = 0; di < domCandidates.length; di++) {
      var el = document.querySelector(domCandidates[di]);
      if (el) {
        var txt = (el.value || el.textContent || '').trim();
        if (txt && !txt.startsWith('/')) return txt;
      }
    }
    return null;
  }

  function getTimeRange() {
    // Prefer URL ?date= param — Google Trends encodes range here
    try {
      var params = new URLSearchParams(window.location.search);
      var date = params.get('date');
      if (date) {
        var d = decodeURIComponent(date);
        var labelMap = {
          'now 1-d':    'Past day',
          'now 7-d':    'Past 7 days',
          'today 1-m':  'Past 30 days',
          'today 3-m':  'Past 90 days',
          'today 12-m': 'Past 12 months',
          'today 5-y':  'Past 5 years',
          'all':        'Since 2004'
        };
        if (labelMap[d]) return labelMap[d];
        // Custom date range "YYYY-MM-DD YYYY-MM-DD"
        var m = d.match(/^(\d{4}-\d{2}-\d{2}) (\d{4}-\d{2}-\d{2})$/);
        if (m) return m[1] + '–' + m[2];
        return d;
      }
    } catch (e) {}
    // Fall back to DOM — Google Trends renders date range in several possible spots
    var el = document.querySelector(
      '.trends-filter-chips .title, time-range-picker .title, ' +
      '[class*="timeRange"] .title, .fe-time-range-picker .title, ' +
      'date-range-picker .title'
    );
    if (el) return el.textContent.trim();
    return 'Past 12 months'; // safe default
  }

  // ─── 2. Listen for geo data ───────────────────────────────────────────────

  var currentInterest = {};
  window.addEventListener('message', function (evt) {
    if (!evt.data || !evt.data.__trendsDemo || evt.data.type !== 'GEO_DATA') return;
    console.log(LOG_TAG, 'received GEO_DATA for',
      Object.keys(evt.data.stateInterest).length, 'states');
    currentInterest = evt.data.stateInterest || {};
    renderPanel();
  });

  // ─── 3. Metric definitions ────────────────────────────────────────────────

  var pctFmt  = function (v) { return v.toFixed(0) + '%'; };
  var pct1Fmt = function (v) { return v.toFixed(1) + '%'; };

  var SINGLE_METRICS = [
    {
      key: 'election', label: '2024 Election Margin', short: 'Election',
      yFmt:   function (v) { var a=Math.abs(v).toFixed(0); return v>=0 ? 'R+'+a : 'D+'+a; },
      tipFmt: function (v) { var a=Math.abs(v).toFixed(1); return v>=0 ? 'R+'+a+' (Trump)' : 'D+'+a+' (Harris)'; }
    },
    {
      key: 'income', label: 'Median Household Income', short: 'Income',
      yFmt:   function (v) { return '$'+Math.round(v/1000)+'k'; },
      tipFmt: function (v) { return '$'+Math.round(v).toLocaleString('en-US'); }
    },
    { key:'poverty',  label:'Poverty Rate',                short:'Poverty',  yFmt:pctFmt, tipFmt:pct1Fmt },
    { key:'college',  label:'% College Educated (BA+)',    short:'College',  yFmt:pctFmt, tipFmt:pct1Fmt },
    { key:'urban',    label:'% Urban Population',          short:'Urban',    yFmt:pctFmt, tipFmt:pct1Fmt },
    {
      key:'unemploy', label:'Unemployment Rate',           short:'Unemp.',
      yFmt: function(v){return v.toFixed(1)+'%';}, tipFmt:function(v){return v.toFixed(1)+'%';}
    }
  ];

  var CATEGORICAL_GROUPS = [
    {
      key: 'ethnicity', label: 'Ethnicity',
      options: [
        { key:'eth_white',    label:'% White (non-Hispanic)',   short:'White',       yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'eth_black',    label:'% Black',                  short:'Black',       yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'eth_hispanic', label:'% Hispanic / Latino',      short:'Hispanic',    yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'eth_asian',    label:'% Asian',                  short:'Asian',       yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'eth_native',   label:'% Native American / AIAN', short:'Native',      yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'eth_multi',    label:'% Multiracial',            short:'Multiracial', yFmt:pctFmt, tipFmt:pct1Fmt }
      ]
    },
    {
      key: 'religion', label: 'Religion',
      options: [
        { key:'rel_evangelical',  label:'% Evangelical Protestant',              short:'Evangelical',   yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'rel_mainline',     label:'% Mainline Protestant',                 short:'Mainline Prot.', yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'rel_catholic',     label:'% Catholic',                            short:'Catholic',      yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'rel_mormon',       label:'% LDS / Mormon',                        short:'Mormon/LDS',    yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'rel_jewish',       label:'% Jewish',                              short:'Jewish',        yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'rel_muslim',       label:'% Muslim',                              short:'Muslim',        yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'rel_unaffiliated', label:'% Religiously Unaffiliated',            short:'Unaffiliated',  yFmt:pctFmt, tipFmt:pct1Fmt },
        { key:'rel_other',        label:'% Other Faiths (Hindu, Buddhist, etc.)',short:'Other Faiths',  yFmt:pctFmt, tipFmt:pct1Fmt }
      ]
    }
  ];

  // Flat key → metric definition lookup
  var METRIC_MAP = {};
  SINGLE_METRICS.forEach(function(m){ METRIC_MAP[m.key]=m; });
  CATEGORICAL_GROUPS.forEach(function(g){
    g.options.forEach(function(m){ METRIC_MAP[m.key]=m; });
  });

  // Data-object field → row key aliases
  var DATA_ALIAS = {
    election: 'election2024_margin',
    income:   'medianIncome',
    poverty:  'povertyRate',
    college:  'collegePct',
    urban:    'urbanPct',
    unemploy: 'unemployment'
  };

  // ─── 4. View state ────────────────────────────────────────────────────────

  var activeMetricKey = 'election';
  var activeCatGroup  = null;
  var tableVisible    = false;
  var sortCol         = 'interest';
  var sortDir         = 'desc';
  var hiddenStates     = {};   // code → true (plain object for compat)
  var isMaximized      = false;
  var maxWrapEl        = null;  // fixed overlay wrapper used when maximized
  var panelOrigParent  = null;  // original parent in Google Trends DOM
  var panelOrigSibling = null;  // original next-sibling for precise re-insertion

  // ─── 5. Maximize helpers ──────────────────────────────────────────────────
  //
  // Strategy: rather than applying position:fixed directly to the panel (which
  // breaks when any ancestor has a CSS transform — common in Angular apps),
  // we create a wrapper div with ALL positioning set as inline styles and move
  // the panel into it. Inline styles can't be overridden by a stylesheet, and
  // the wrapper lives directly on <body> so it has no transformed ancestors.

  function openMaximize() {
    if (!panelEl) return;
    isMaximized = true;

    // Create the full-screen overlay wrapper if it doesn't exist yet
    if (!maxWrapEl || !maxWrapEl.isConnected) {
      maxWrapEl = document.createElement('div');
      // All styles inline — immune to CSS specificity and Angular's style mutations
      maxWrapEl.setAttribute('style',
        'position:fixed!important;' +
        'top:0!important;left:0!important;right:0!important;bottom:0!important;' +
        'z-index:2147483646!important;' +   // near max 32-bit int
        'display:flex!important;' +
        'align-items:center!important;' +
        'justify-content:center!important;' +
        'padding:24px!important;' +
        'box-sizing:border-box!important;' +
        'background:rgba(0,0,0,0.45)!important;'
      );
      maxWrapEl.addEventListener('click', function (e) {
        if (e.target === maxWrapEl) closeMaximize();
      });
      document.body.appendChild(maxWrapEl);
    }

    // Move panel into wrapper (only record original position the first time)
    if (panelEl.parentElement !== maxWrapEl) {
      panelOrigParent  = panelEl.parentElement;
      panelOrigSibling = panelEl.nextSibling;
      maxWrapEl.appendChild(panelEl);
    }

    // Size the panel inside the overlay (inline so nothing can override)
    panelEl.style.setProperty('width',      'min(1100px, 92vw)', 'important');
    panelEl.style.setProperty('max-height', '85vh',              'important');
    panelEl.style.setProperty('overflow-y', 'auto',              'important');
    panelEl.style.setProperty('margin',     '0',                 'important');
  }

  function closeMaximize() {
    isMaximized = false;
    if (panelEl) {
      // Clear inline size overrides
      panelEl.style.removeProperty('width');
      panelEl.style.removeProperty('max-height');
      panelEl.style.removeProperty('overflow-y');
      panelEl.style.removeProperty('margin');
      // Return panel to its original position in the Google Trends DOM
      if (panelOrigParent && panelOrigParent.isConnected) {
        if (panelOrigSibling && panelOrigSibling.parentElement === panelOrigParent) {
          panelOrigParent.insertBefore(panelEl, panelOrigSibling);
        } else {
          panelOrigParent.appendChild(panelEl);
        }
      }
      panelOrigParent  = null;
      panelOrigSibling = null;
    }
    if (maxWrapEl) { maxWrapEl.remove(); maxWrapEl = null; }
  }

  // ─── 6. Panel DOM management ──────────────────────────────────────────────

  var panelEl = null;

  function insertPanel(panel) {
    var widgets = document.querySelectorAll('trends-widget');
    if (widgets.length > 0) {
      widgets[widgets.length-1].parentElement.appendChild(panel);
      console.log(LOG_TAG, 'inserted after last trends-widget');
      return;
    }
    var container = document.querySelector(
      'trends-widget-container, .widget-container, trends-explore-page, .explore-page'
    );
    if (container) { container.appendChild(panel); return; }
    var main = document.querySelector('main, [role="main"], article');
    if (main) { main.appendChild(panel); return; }
    document.body.appendChild(panel);
  }

  function ensurePanel() {
    if (panelEl && panelEl.isConnected) return panelEl;
    var existing = document.getElementById(PANEL_ID);
    if (existing && existing.isConnected) { panelEl = existing; return panelEl; }
    panelEl = document.createElement('div');
    panelEl.id = PANEL_ID;
    insertPanel(panelEl);
    return panelEl;
  }

  // ─── 7. Row builder ───────────────────────────────────────────────────────

  function buildRows() {
    return Object.entries(TRENDS_DEMO_STATE_DATA).map(function(entry) {
      var code = entry[0], d = entry[1];
      var interest = currentInterest[code];
      return {
        code:    code,
        state:   d.name,
        abbr:    d.abbr,
        interest: interest != null ? interest : -1,
        hasData:  interest != null,
        election: d.election2024_margin,
        income:   d.medianIncome,
        poverty:  d.povertyRate,
        college:  d.collegePct,
        urban:    d.urbanPct,
        unemploy: d.unemployment,
        eth_white:    d.eth_white,
        eth_black:    d.eth_black,
        eth_hispanic: d.eth_hispanic,
        eth_asian:    d.eth_asian,
        eth_native:   d.eth_native,
        eth_multi:    d.eth_multi,
        rel_evangelical:  d.rel_evangelical,
        rel_mainline:     d.rel_mainline,
        rel_catholic:     d.rel_catholic,
        rel_mormon:       d.rel_mormon,
        rel_jewish:       d.rel_jewish,
        rel_muslim:       d.rel_muslim,
        rel_unaffiliated: d.rel_unaffiliated,
        rel_other:        d.rel_other
      };
    }).sort(function(a, b) {
      if (!a.hasData && b.hasData) return  1;
      if (a.hasData && !b.hasData) return -1;
      var va = a[sortCol], vb = b[sortCol];
      if (sortCol === 'state') { va=va.toLowerCase(); vb=vb.toLowerCase(); }
      if (va < vb) return sortDir==='asc' ? -1 :  1;
      if (va > vb) return sortDir==='asc' ?  1 : -1;
      return 0;
    });
  }

  // ─── 8. Plot rows: exclude zero-interest + manually hidden ────────────────

  function getPlotRows(dataRows) {
    return dataRows.filter(function(r) {
      return r.interest > 0 && !hiddenStates[r.code];
    });
  }

  // ─── 9. Correlation helpers ───────────────────────────────────────────────

  function linearRegression(xs, ys) {
    var n = xs.length;
    if (n < 3) return null;
    var sumX=0, sumY=0, sumXY=0, sumX2=0, sumY2=0;
    for (var i=0; i<n; i++) {
      sumX  += xs[i]; sumY  += ys[i];
      sumXY += xs[i]*ys[i];
      sumX2 += xs[i]*xs[i];
      sumY2 += ys[i]*ys[i];
    }
    var meanX=sumX/n, meanY=sumY/n;
    var covXY = sumXY/n - meanX*meanY;
    var varX  = sumX2/n - meanX*meanX;
    var varY  = sumY2/n - meanY*meanY;
    if (varX < 1e-12 || varY < 1e-12) return null;
    var slope     = covXY / varX;
    var intercept = meanY - slope*meanX;
    var r = Math.max(-1, Math.min(1, covXY / Math.sqrt(varX*varY)));
    return { slope:slope, intercept:intercept, r:r, n:n };
  }

  // Two-tailed t-test significance at p < 0.05 (df = n-2)
  function isSignificant(r, n) {
    if (!r || n < 4) return false;
    var t = Math.abs(r) * Math.sqrt(n-2) / Math.sqrt(1 - r*r);
    var df = n - 2;
    var tCrit = df <= 5  ? 2.57 :
                df <= 10 ? 2.23 :
                df <= 20 ? 2.09 : 2.00;
    return t > tCrit;
  }

  // Precompute Pearson r for every metric key against current plotRows
  function computeAllCorrelations(plotRows) {
    var corr = {};
    var xs = plotRows.map(function(r){ return r.interest; });
    var allKeys = SINGLE_METRICS.map(function(m){ return m.key; });
    CATEGORICAL_GROUPS.forEach(function(g){
      g.options.forEach(function(opt){ allKeys.push(opt.key); });
    });
    allKeys.forEach(function(key) {
      var ys = plotRows.map(function(r){ return r[key]; });
      var reg = linearRegression(xs, ys);
      corr[key] = reg ? { r:reg.r, n:reg.n, sig:isSignificant(reg.r, reg.n) } : null;
    });
    return corr;
  }

  // ─── 10. Main render ──────────────────────────────────────────────────────

  function renderPanel() {
    var panel    = ensurePanel();
    var rows     = buildRows();
    var dataRows = rows.filter(function(r){ return r.hasData; });
    var plotRows = getPlotRows(dataRows);
    panel.innerHTML = '';

    // Count hidden states that had data
    var hiddenCount = dataRows.filter(function(r){ return hiddenStates[r.code]; }).length;

    // Header
    var hdr = document.createElement('div');
    hdr.className = 'tdp-header';
    var term = getSearchTerm();
    var subtitleText = dataRows.length > 0
      ? (term ? '“' + term + '” · ' : '')
        + plotRows.length + ' state' + (plotRows.length!==1?'s':'') + ' plotted'
        + (hiddenCount > 0 ? ' · ' + hiddenCount + ' hidden' : '')
      : 'Run a US search on Google Trends to load data';
    hdr.innerHTML =
      '<span class="tdp-title">Correlate</span>' +
      '<span class="tdp-subtitle">' + subtitleText + '</span>' +
      '<button class="tdp-maximize-btn" title="' +
        (isMaximized ? 'Restore panel' : 'Expand to full window') + '">' +
        (isMaximized ? '&#x2715;' : '&#x26F6;') +
      '</button>' +
      '<button class="tdp-collapse-btn" title="Toggle panel">&#x25B2;</button>';
    panel.appendChild(hdr);

    hdr.querySelector('.tdp-maximize-btn').addEventListener('click', function() {
      if (isMaximized) { closeMaximize(); } else { openMaximize(); }
      // isMaximized is now the NEW state — update icon to match
      // isMaximized=true → show close icon (✕); false → show expand icon (⛶)
      this.innerHTML = isMaximized ? '&#x2715;' : '&#x26F6;';
      this.title     = isMaximized ? 'Restore panel' : 'Expand to full window';
    });

    hdr.querySelector('.tdp-collapse-btn').addEventListener('click', function() {
      var body = panel.querySelector('.tdp-body');
      if (!body) return;
      var hidden = body.style.display === 'none';
      body.style.display = hidden ? '' : 'none';
      this.innerHTML = hidden ? '&#x25B2;' : '&#x25BC;';
    });

    var body = document.createElement('div');
    body.className = 'tdp-body';
    panel.appendChild(body);

    if (dataRows.length === 0) {
      body.innerHTML = '<p class="tdp-empty">Search a term &rarr; set region to &ldquo;United States&rdquo; &rarr; data will appear here.</p>';
      if (isMaximized) openMaximize();
      return;
    }

    // Precompute correlations for chip bolding
    var corr = computeAllCorrelations(plotRows);

    // Metric selector
    body.appendChild(buildMetricSelector(corr));

    // Scatter plot
    var plotWrap = document.createElement('div');
    plotWrap.className = 'tdp-plot-wrap';
    plotWrap.appendChild(buildScatterPlot(dataRows, plotRows));
    body.appendChild(plotWrap);

    // Hidden-states restore bar
    if (hiddenCount > 0) {
      var hiddenBar = document.createElement('div');
      hiddenBar.className = 'tdp-hidden-bar';
      var abbrs = dataRows
        .filter(function(r){ return hiddenStates[r.code]; })
        .map(function(r){ return r.abbr; })
        .join(', ');
      hiddenBar.innerHTML =
        '<span class="tdp-hidden-info">&#x26A0;&#xFE0F; ' + hiddenCount +
        ' state' + (hiddenCount!==1?'s':'') + ' hidden from plot (' + abbrs + ')</span>' +
        '<button class="tdp-hidden-reset">Restore all</button>';
      hiddenBar.querySelector('.tdp-hidden-reset').addEventListener('click', function() {
        hiddenStates = {};
        renderPanel();
      });
      body.appendChild(hiddenBar);
    }

    // Table toggle
    var toggle = document.createElement('button');
    toggle.className = 'tdp-table-toggle';
    toggle.textContent = (tableVisible ? '▲ Hide' : '▼ Show') +
      ' data table (' + rows.length + ' states)';
    body.appendChild(toggle);

    // Table section
    var tableSection = document.createElement('div');
    tableSection.className = 'tdp-table-section';
    tableSection.style.display = tableVisible ? '' : 'none';
    tableSection.appendChild(buildTable(rows));
    body.appendChild(tableSection);

    toggle.addEventListener('click', function() {
      tableVisible = !tableVisible;
      tableSection.style.display = tableVisible ? '' : 'none';
      toggle.textContent = (tableVisible ? '▲ Hide' : '▼ Show') +
        ' data table (' + rows.length + ' states)';
    });

    // Footnote
    var note = document.createElement('p');
    note.className = 'tdp-footnote';
    note.innerHTML =
      'Election: <a href="https://www.presidency.ucsb.edu/statistics/elections/2024" target="_blank">UCSB 2024</a> &bull; ' +
      'Income/Poverty: ACS 2023 &bull; ' +
      'College: ACS 2021 &bull; ' +
      'Unemployment: <a href="https://www.bls.gov/news.release/srgune.nr0.htm" target="_blank">BLS 2024</a> &bull; ' +
      'Ethnicity: <a href="https://www.census.gov/data/tables/2023/dec/2020-census-redistricting-data.html" target="_blank">Census 2020</a> &bull; ' +
      'Religion: <a href="https://www.pewresearch.org/religion/religious-landscape-study/" target="_blank">Pew Research 2014</a> &bull; ' +
      'Click a dot to hide outliers';
    body.appendChild(note);

    // Restore maximize state after re-render (class persists on panelEl, but ensure backdrop)
    if (isMaximized) openMaximize();
  }

  // ─── 11. Two-level metric selector ───────────────────────────────────────

  function buildMetricSelector(corr) {
    var wrap = document.createElement('div');
    wrap.className = 'tdp-metric-bar';

    // Row 1 — continuous chips + group chips
    var row1 = document.createElement('div');
    row1.className = 'tdp-metric-row';
    var lbl = document.createElement('span');
    lbl.className = 'tdp-metric-label';
    lbl.textContent = 'Y axis:';
    row1.appendChild(lbl);

    SINGLE_METRICS.forEach(function(m) {
      var c = corr[m.key];
      var sig = c && c.sig;
      var isActive = m.key === activeMetricKey;
      var btn = document.createElement('button');
      btn.className = 'tdp-chip' +
        (isActive ? ' active' : '') +
        (sig ? ' tdp-sig' : '');
      btn.textContent = m.short;
      btn.title = m.label + (c ? ('  —  r = ' + (c.r >= 0 ? '+' : '') + c.r.toFixed(2) + (sig ? ' ✱' : '')) : '');
      btn.addEventListener('click', function() {
        activeMetricKey = m.key;
        activeCatGroup  = null;
        renderPanel();
      });
      row1.appendChild(btn);
    });

    CATEGORICAL_GROUPS.forEach(function(g) {
      var isGroupActive = activeCatGroup === g.key;
      var btn = document.createElement('button');
      btn.className = 'tdp-chip tdp-chip-group' + (isGroupActive ? ' active' : '');
      btn.textContent = g.label + (isGroupActive ? ' ▾' : ' ▸');
      btn.title = 'Expand ' + g.label + ' sub-categories';
      btn.addEventListener('click', function() {
        if (activeCatGroup === g.key) {
          activeCatGroup = null;
        } else {
          activeCatGroup  = g.key;
          activeMetricKey = g.options[0].key;
        }
        renderPanel();
      });
      row1.appendChild(btn);
    });

    wrap.appendChild(row1);

    // Row 2 — sub-chips for active categorical group
    if (activeCatGroup) {
      var group = null;
      for (var i=0; i<CATEGORICAL_GROUPS.length; i++) {
        if (CATEGORICAL_GROUPS[i].key === activeCatGroup) { group = CATEGORICAL_GROUPS[i]; break; }
      }
      if (group) {
        var row2 = document.createElement('div');
        row2.className = 'tdp-metric-row tdp-sub-row';
        var lbl2 = document.createElement('span');
        lbl2.className = 'tdp-metric-label';
        lbl2.textContent = '1 vs all:';
        row2.appendChild(lbl2);

        group.options.forEach(function(opt) {
          var c = corr[opt.key];
          var sig = c && c.sig;
          var isActive = opt.key === activeMetricKey;
          var btn = document.createElement('button');
          btn.className = 'tdp-chip tdp-chip-sub' +
            (isActive ? ' active' : '') +
            (sig ? ' tdp-sig' : '');
          btn.textContent = opt.short;
          btn.title = opt.label + (c ? ('  —  r = ' + (c.r >= 0 ? '+' : '') + c.r.toFixed(2) + (sig ? ' ✱' : '')) : '');
          btn.addEventListener('click', function() {
            activeMetricKey = opt.key;
            renderPanel();
          });
          row2.appendChild(btn);
        });
        wrap.appendChild(row2);
      }
    }

    return wrap;
  }

  // ─── 12. Scatter plot ─────────────────────────────────────────────────────

  function buildScatterPlot(dataRows, plotRows) {
    var svgNS   = 'http://www.w3.org/2000/svg';
    var metaDef = METRIC_MAP[activeMetricKey];
    var term    = getSearchTerm();
    var timeRng = getTimeRange();

    var W=620, H=420, mL=68, mR=22, mT=58, mB=52;
    var pW=W-mL-mR, pH=H-mT-mB;

    // ── Dynamic X axis: crop to actual data range ──────────────────────────
    var xVals   = plotRows.map(function(r){ return r.interest; });
    if (!xVals.length) { xVals = [0, 100]; }
    var xRawMin = Math.min.apply(null, xVals);
    var xRawMax = Math.max.apply(null, xVals);
    var xRange  = xRawMax - xRawMin || 10;
    var xPad    = Math.max(xRange * 0.10, 3);
    var xMin    = Math.max(0,   Math.floor(xRawMin - xPad));
    var xMax    = Math.min(100, Math.ceil(xRawMax  + xPad));

    // ── Y axis ────────────────────────────────────────────────────────────
    var yVals  = plotRows.map(function(r){ return r[activeMetricKey]; });
    if (!yVals.length) yVals = [0, 1];
    var rawMin = Math.min.apply(null, yVals);
    var rawMax = Math.max.apply(null, yVals);
    var yPad   = (rawMax-rawMin)*0.10 || 1;
    var yMin   = rawMin - yPad;
    var yMax   = rawMax + yPad;

    function xS(v){ return mL + (v-xMin)/(xMax-xMin)*pW; }
    function yS(v){ return mT + pH - (v-yMin)/(yMax-yMin)*pH; }
    function clampY(v){ return Math.max(yMin, Math.min(yMax, v)); }

    var svg = document.createElementNS(svgNS, 'svg');
    svg.setAttribute('viewBox', '0 0 '+W+' '+H);
    svg.setAttribute('width', '100%');
    svg.setAttribute('aria-label', 'Scatter plot: Trend Interest vs '+metaDef.label);
    svg.style.overflow = 'visible';
    svg.style.display  = 'block';

    // ── Two-line chart title (fully self-contained for screenshottability) ──
    // Line 1: "search term" × Metric Name
    var title1 = document.createElementNS(svgNS, 'text');
    title1.setAttribute('x', mL);
    title1.setAttribute('y', 11);
    title1.setAttribute('font-size', '13.5');
    title1.setAttribute('font-weight', '700');
    title1.setAttribute('fill', '#202124');
    title1.setAttribute('dominant-baseline', 'hanging');
    title1.textContent = term
      ? '“' + term + '”  ×  ' + metaDef.label   // "term" × Metric
      : metaDef.label + '  —  US States';
    svg.appendChild(title1);

    // Line 2: Google Trends · United States · time range · Correlate
    var title2 = document.createElementNS(svgNS, 'text');
    title2.setAttribute('x', mL);
    title2.setAttribute('y', 30);
    title2.setAttribute('font-size', '10');
    title2.setAttribute('fill', '#80868b');
    title2.setAttribute('dominant-baseline', 'hanging');
    title2.textContent =
      'Google Trends · United States · ' + timeRng + ' · Correlate';
    svg.appendChild(title2);

    // Background
    var bg = document.createElementNS(svgNS, 'rect');
    bg.setAttribute('x',mL); bg.setAttribute('y',mT);
    bg.setAttribute('width',pW); bg.setAttribute('height',pH);
    bg.setAttribute('fill','#fafafa');
    svg.appendChild(bg);

    // ── X grid + ticks (dynamic, cropped to data range) ───────────────────
    var xTicks = niceTickValues(xMin, xMax, 5);
    xTicks.forEach(function(xv) {
      var gx = xS(xv);
      var gl = document.createElementNS(svgNS, 'line');
      gl.setAttribute('x1',gx); gl.setAttribute('y1',mT);
      gl.setAttribute('x2',gx); gl.setAttribute('y2',mT+pH);
      gl.setAttribute('stroke','#e8eaed'); gl.setAttribute('stroke-width','1');
      svg.appendChild(gl);
      var tl = document.createElementNS(svgNS, 'text');
      tl.setAttribute('x',gx); tl.setAttribute('y',mT+pH+16);
      tl.setAttribute('text-anchor','middle');
      tl.setAttribute('font-size','10'); tl.setAttribute('fill','#5f6368');
      tl.textContent = xv;
      svg.appendChild(tl);
    });

    // ── Y grid + ticks ────────────────────────────────────────────────────
    var yTicks = niceTickValues(yMin, yMax, 6);
    yTicks.forEach(function(yv) {
      var gy = yS(yv);
      var gl = document.createElementNS(svgNS, 'line');
      gl.setAttribute('x1',mL); gl.setAttribute('y1',gy);
      gl.setAttribute('x2',mL+pW); gl.setAttribute('y2',gy);
      gl.setAttribute('stroke','#e8eaed'); gl.setAttribute('stroke-width','1');
      svg.appendChild(gl);
      var tl = document.createElementNS(svgNS, 'text');
      tl.setAttribute('x',mL-6); tl.setAttribute('y',gy+4);
      tl.setAttribute('text-anchor','end');
      tl.setAttribute('font-size','10'); tl.setAttribute('fill','#5f6368');
      tl.textContent = metaDef.yFmt(yv);
      svg.appendChild(tl);
    });

    // Zero line for election margin
    if (activeMetricKey === 'election' && yMin < 0 && yMax > 0) {
      var zy = yS(0);
      var zl = document.createElementNS(svgNS, 'line');
      zl.setAttribute('x1',mL); zl.setAttribute('y1',zy);
      zl.setAttribute('x2',mL+pW); zl.setAttribute('y2',zy);
      zl.setAttribute('stroke','#bdc1c6');
      zl.setAttribute('stroke-width','1.5');
      zl.setAttribute('stroke-dasharray','5,3');
      svg.appendChild(zl);
    }

    // ── Regression line (drawn over data range xMin→xMax) ─────────────────
    var xs  = plotRows.map(function(r){ return r.interest; });
    var ys  = plotRows.map(function(r){ return r[activeMetricKey]; });
    var reg = linearRegression(xs, ys);

    if (reg) {
      var rx1=xMin, ry1=reg.slope*rx1+reg.intercept;
      var rx2=xMax, ry2=reg.slope*rx2+reg.intercept;
      var rl = document.createElementNS(svgNS, 'line');
      rl.setAttribute('x1',xS(rx1)); rl.setAttribute('y1',yS(clampY(ry1)));
      rl.setAttribute('x2',xS(rx2)); rl.setAttribute('y2',yS(clampY(ry2)));
      rl.setAttribute('stroke','#fbbc04');
      rl.setAttribute('stroke-width','2');
      rl.setAttribute('stroke-dasharray','6,3');
      rl.setAttribute('opacity','0.90');
      svg.appendChild(rl);

      // r annotation (top-right, with background pill)
      var rSign  = reg.r >= 0 ? '+' : '';
      var rLabel = 'r = ' + rSign + reg.r.toFixed(2) +
        (isSignificant(reg.r, reg.n) ? ' ✱' : '') +
        ' (n = ' + reg.n + ')';
      var rBgW = 128, rBgH = 17;
      var rTx = mL+pW-4, rTy = mT+8;
      var rBg = document.createElementNS(svgNS, 'rect');
      rBg.setAttribute('x', rTx-rBgW); rBg.setAttribute('y', rTy-13);
      rBg.setAttribute('width', rBgW); rBg.setAttribute('height', rBgH);
      rBg.setAttribute('rx','3');
      rBg.setAttribute('fill','#fff'); rBg.setAttribute('fill-opacity','0.80');
      svg.appendChild(rBg);
      var rText = document.createElementNS(svgNS, 'text');
      rText.setAttribute('x', rTx); rText.setAttribute('y', rTy);
      rText.setAttribute('text-anchor','end');
      rText.setAttribute('font-size','10');
      rText.setAttribute('fill','#5f6368');
      rText.setAttribute('font-style','italic');
      rText.textContent = rLabel;
      svg.appendChild(rText);
    }

    // Axis border
    var border = document.createElementNS(svgNS, 'rect');
    border.setAttribute('x',mL); border.setAttribute('y',mT);
    border.setAttribute('width',pW); border.setAttribute('height',pH);
    border.setAttribute('fill','none');
    border.setAttribute('stroke','#dadce0');
    border.setAttribute('stroke-width','1');
    svg.appendChild(border);

    // Axis labels
    var xLabel = document.createElementNS(svgNS, 'text');
    xLabel.setAttribute('x', mL+pW/2); xLabel.setAttribute('y', H-8);
    xLabel.setAttribute('text-anchor','middle');
    xLabel.setAttribute('font-size','11'); xLabel.setAttribute('fill','#5f6368');
    xLabel.textContent = 'Google Trends Interest';
    svg.appendChild(xLabel);

    var yLabel = document.createElementNS(svgNS, 'text');
    yLabel.setAttribute('transform','rotate(-90)');
    yLabel.setAttribute('x', -(mT+pH/2)); yLabel.setAttribute('y', 14);
    yLabel.setAttribute('text-anchor','middle');
    yLabel.setAttribute('font-size','11'); yLabel.setAttribute('fill','#5f6368');
    yLabel.textContent = metaDef.label;
    svg.appendChild(yLabel);

    // ── Legend — bottom-left of plot area ─────────────────────────────────
    var lx = mL + 8, ly = mT + pH - 7;

    var ldR = document.createElementNS(svgNS, 'circle');
    ldR.setAttribute('cx', lx+5); ldR.setAttribute('cy', ly-3);
    ldR.setAttribute('r','5'); ldR.setAttribute('fill','#c5221f');
    ldR.setAttribute('fill-opacity','0.82'); ldR.setAttribute('stroke','#fff');
    ldR.setAttribute('stroke-width','1'); svg.appendChild(ldR);
    var ltR = document.createElementNS(svgNS, 'text');
    ltR.setAttribute('x', lx+13); ltR.setAttribute('y', ly);
    ltR.setAttribute('font-size','9'); ltR.setAttribute('fill','#5f6368');
    ltR.textContent = 'Republican'; svg.appendChild(ltR);

    var ldD = document.createElementNS(svgNS, 'circle');
    ldD.setAttribute('cx', lx+93); ldD.setAttribute('cy', ly-3);
    ldD.setAttribute('r','5'); ldD.setAttribute('fill','#1a73e8');
    ldD.setAttribute('fill-opacity','0.82'); ldD.setAttribute('stroke','#fff');
    ldD.setAttribute('stroke-width','1'); svg.appendChild(ldD);
    var ltD = document.createElementNS(svgNS, 'text');
    ltD.setAttribute('x', lx+101); ltD.setAttribute('y', ly);
    ltD.setAttribute('font-size','9'); ltD.setAttribute('fill','#5f6368');
    ltD.textContent = 'Democrat'; svg.appendChild(ltD);

    var llX = lx + 185;
    var ll = document.createElementNS(svgNS, 'line');
    ll.setAttribute('x1', llX); ll.setAttribute('y1', ly-3);
    ll.setAttribute('x2', llX+16); ll.setAttribute('y2', ly-3);
    ll.setAttribute('stroke','#fbbc04'); ll.setAttribute('stroke-width','2');
    ll.setAttribute('stroke-dasharray','4,2'); svg.appendChild(ll);
    var ltL = document.createElementNS(svgNS, 'text');
    ltL.setAttribute('x', llX+20); ltL.setAttribute('y', ly);
    ltL.setAttribute('font-size','9'); ltL.setAttribute('fill','#5f6368');
    ltL.textContent = 'Trend line'; svg.appendChild(ltL);

    // Tooltip group (always rendered last = on top)
    var ttGroup = document.createElementNS(svgNS, 'g');
    ttGroup.setAttribute('id','tdp-tt');
    ttGroup.style.display = 'none';
    ttGroup.style.pointerEvents = 'none';
    svg.appendChild(ttGroup);

    // ── Data points with always-on state abbreviation labels ──────────────
    plotRows.forEach(function(row) {
      var cx = xS(row.interest);
      var cy = yS(row[activeMetricKey]);
      var isRep     = row.election >= 0;
      var fillColor = isRep ? '#c5221f' : '#1a73e8';

      var g = document.createElementNS(svgNS, 'g');
      g.style.cursor = 'pointer';

      var circle = document.createElementNS(svgNS, 'circle');
      circle.setAttribute('cx',cx); circle.setAttribute('cy',cy);
      circle.setAttribute('r','5');
      circle.setAttribute('fill', fillColor);
      circle.setAttribute('fill-opacity','0.85');
      circle.setAttribute('stroke','#fff');
      circle.setAttribute('stroke-width','1.5');
      g.appendChild(circle);

      // Always-on label with white halo for readability
      var lbl = document.createElementNS(svgNS, 'text');
      lbl.setAttribute('x', cx);
      lbl.setAttribute('y', cy - 8);
      lbl.setAttribute('text-anchor','middle');
      lbl.setAttribute('font-size','8.5');
      lbl.setAttribute('font-weight','700');
      lbl.setAttribute('fill','#202124');
      lbl.setAttribute('stroke','#fff');
      lbl.setAttribute('stroke-width','2.5');
      lbl.setAttribute('stroke-linejoin','round');
      lbl.setAttribute('paint-order','stroke');
      lbl.style.pointerEvents = 'none';
      lbl.textContent = row.abbr;
      g.appendChild(lbl);

      g.addEventListener('mouseenter', function() {
        circle.setAttribute('r','8');
        circle.setAttribute('fill-opacity','1');
        circle.setAttribute('stroke-width','2');
        showSVGTooltip(ttGroup, cx, cy, row, metaDef, pW, mL, mT, pH);
        svg.appendChild(ttGroup);
      });
      g.addEventListener('mouseleave', function() {
        circle.setAttribute('r','5');
        circle.setAttribute('fill-opacity','0.85');
        circle.setAttribute('stroke-width','1.5');
        ttGroup.style.display = 'none';
      });
      // Click to hide state from plot
      g.addEventListener('click', function() {
        ttGroup.style.display = 'none';
        hiddenStates[row.code] = true;
        renderPanel();
      });

      svg.appendChild(g);
    });

    return svg;
  }

  function showSVGTooltip(tt, cx, cy, row, metaDef, pW, mL, mT, pH) {
    var svgNS = 'http://www.w3.org/2000/svg';
    tt.innerHTML = '';
    var elecStr = row.election >= 0
      ? 'R+'+Math.abs(row.election).toFixed(1)
      : 'D+'+Math.abs(row.election).toFixed(1);
    var lines = [
      row.abbr + '  ' + row.state,
      'Trend interest: ' + row.interest,
      metaDef.short + ': ' + metaDef.tipFmt(row[activeMetricKey]),
      '2024: ' + elecStr,
      'Click dot to exclude from plot'
    ];
    var PAD=8, LINE_H=16, TIP_W=192;
    var tipH = lines.length*LINE_H + PAD*2;
    var tx = cx+14;
    if (tx+TIP_W > mL+pW) tx = cx-TIP_W-6;
    var ty = cy-tipH/2;
    if (ty < mT) ty = mT;
    if (ty+tipH > mT+pH) ty = mT+pH-tipH;

    var rect = document.createElementNS(svgNS, 'rect');
    rect.setAttribute('x',tx); rect.setAttribute('y',ty);
    rect.setAttribute('width',TIP_W); rect.setAttribute('height',tipH);
    rect.setAttribute('rx','6');
    rect.setAttribute('fill','#3c4043'); rect.setAttribute('fill-opacity','0.93');
    tt.appendChild(rect);

    lines.forEach(function(line, i) {
      var t = document.createElementNS(svgNS, 'text');
      t.setAttribute('x',tx+PAD); t.setAttribute('y',ty+PAD+12+i*LINE_H);
      t.setAttribute('font-size', i===0 ? '11' : '10');
      t.setAttribute('font-weight', i===0 ? '600' : '400');
      t.setAttribute('fill', i===lines.length-1 ? '#9aa0a6' : '#fff');
      t.textContent = line;
      tt.appendChild(t);
    });
    tt.style.display = '';
  }

  // ─── 13. Table ────────────────────────────────────────────────────────────

  var TABLE_COLS = [
    { key:'state',    label:'State',         fmt:null },
    { key:'interest', label:'Trend',         fmt:fmtInterest },
    { key:'election', label:'2024 Election', fmt:fmtElection },
    { key:'income',   label:'Income',        fmt:fmtDollar },
    { key:'poverty',  label:'Poverty',       fmt:fmtPct1 },
    { key:'college',  label:'College',       fmt:fmtPct1 },
    { key:'urban',    label:'Urban',         fmt:fmtPct1 },
    { key:'unemploy', label:'Unemp.',        fmt:fmtPct1 }
  ];

  function buildTable(rows) {
    var wrap = document.createElement('div');
    wrap.className = 'tdp-table-wrap';
    var tbl = document.createElement('table');
    tbl.className = 'tdp-table';
    wrap.appendChild(tbl);

    var thead = tbl.createTHead();
    var hrow  = thead.insertRow();
    TABLE_COLS.forEach(function(col) {
      var th = document.createElement('th');
      th.setAttribute('data-col', col.key);
      var isActive = col.key === sortCol;
      th.innerHTML = col.label + (isActive
        ? ' <span class="tdp-arr">'+(sortDir==='asc'?'↑':'↓')+'</span>' : '');
      if (isActive) th.classList.add('tdp-sorted');
      th.addEventListener('click', function() {
        if (sortCol===col.key) {
          sortDir = sortDir==='asc' ? 'desc' : 'asc';
        } else {
          sortCol = col.key;
          sortDir = col.key==='state' ? 'asc' : 'desc';
        }
        renderPanel();
      });
      hrow.appendChild(th);
    });

    var tbody = tbl.createTBody();
    rows.forEach(function(row, i) {
      var tr = tbody.insertRow();
      tr.className = (i%2===0 ? 'tdp-even' : 'tdp-odd') +
        (row.hasData ? '' : ' tdp-no-data') +
        (hiddenStates[row.code] ? ' tdp-row-hidden' : '');
      TABLE_COLS.forEach(function(col) {
        var td = tr.insertCell();
        td.setAttribute('data-col', col.key);
        if (col.key==='state') {
          td.innerHTML = '<span class="tdp-abbr">' + row.abbr + '</span>' +
                         '<span class="tdp-fullname">' + row.state + '</span>';
        } else if (col.key==='interest') {
          if (row.hasData) {
            td.innerHTML = '<div class="tdp-bar-wrap"><div class="tdp-bar" style="width:' +
              row.interest + '%"></div></div>' +
              '<span class="tdp-bar-val">' + row.interest + '</span>';
          } else {
            td.innerHTML = '<span class="tdp-na">—</span>';
          }
        } else {
          td.innerHTML = col.fmt ? col.fmt(row[col.key]) : row[col.key];
        }
      });
    });
    return wrap;
  }

  // ─── 14. Format helpers ───────────────────────────────────────────────────

  function fmtInterest(v) { return v >= 0 ? String(v) : '—'; }

  function fmtElection(margin) {
    var a = Math.abs(margin).toFixed(1);
    if (margin > 0) return '<span class="tdp-rep">R+'+a+'</span>';
    if (margin < 0) return '<span class="tdp-dem">D+'+a+'</span>';
    return 'EVEN';
  }

  function fmtDollar(v) { return '$'+Math.round(v).toLocaleString('en-US'); }
  function fmtPct1(v)   { return v.toFixed(1)+'%'; }

  // ─── 15. Nice tick values ─────────────────────────────────────────────────

  function niceTickValues(minV, maxV, count) {
    var range = maxV-minV || 1;
    var step  = Math.pow(10, Math.floor(Math.log(range/count)/Math.LN10));
    var niceSteps=[1,2,2.5,5,10], niceStep=step;
    for (var i=0; i<niceSteps.length; i++) {
      var cand = step*niceSteps[i];
      if (range/cand <= count+1) { niceStep=cand; break; }
    }
    var start = Math.ceil(minV/niceStep)*niceStep;
    var ticks = [];
    for (var v=start; v<=maxV+niceStep*0.01; v+=niceStep) {
      ticks.push(Math.round(v*1000)/1000);
    }
    return ticks;
  }

  // ─── 16. MutationObserver + retry ────────────────────────────────────────

  var debounceTimer = null;

  function scheduleRender() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(function() {
      if (panelEl && !panelEl.isConnected) {
        console.log(LOG_TAG, 'panel removed by framework, re-inserting');
        insertPanel(panelEl);
      }
      if (!panelEl || !panelEl.isConnected) renderPanel();
    }, 500);
  }

  var observer = new MutationObserver(function(mutations) {
    for (var i=0; i<mutations.length; i++) {
      var m = mutations[i];
      for (var j=0; j<m.addedNodes.length; j++) {
        if (m.addedNodes[j] !== panelEl) { scheduleRender(); return; }
      }
    }
  });
  observer.observe(document.documentElement, { childList:true, subtree:true });

  setTimeout(renderPanel, 1000);
  setTimeout(renderPanel, 3000);
  setTimeout(renderPanel, 7000);

})();
