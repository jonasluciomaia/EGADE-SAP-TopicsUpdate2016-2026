'use strict';
(function() {
  const D = window.BIBLIO_DATA || {};
  const I = window.BIBLIO_INSIGHTS || null;
  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  const esc = s => String(s ?? '').replace(/[&<>"']/g,
    c => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[c]));
  const fmtInt = n => new Intl.NumberFormat('en-US').format(Number(n) || 0);
  const fmtDec = (n, d = 1) => new Intl.NumberFormat('en-US',
    { minimumFractionDigits: d, maximumFractionDigits: d }).format(Number(n) || 0);

  const TABS = [
    { id: 'overview',   label: 'Overview' },
    { id: 'production', label: 'Production' },
    { id: 'actors',     label: 'Sources, Authors, Institutions' },
    { id: 'countries',  label: 'Countries' },
    { id: 'keywords',   label: 'Keywords & Themes' },
    { id: 'networks',   label: 'Networks' },
    { id: 'papers',     label: 'Top Papers' },
    { id: 'insights',   label: 'Research Insights' }
  ];

  // Charts that exist on disk but are not in the data.js manifest
  const CHART_FALLBACKS = {
    historiograph: { file: 'charts/historiograph.svg', title: 'Historiograph' }
  };

  function chartImg(key) {
    const c = D.charts?.[key] || CHART_FALLBACKS[key];
    if (!c) return `<p class="didactic-note">Chart not available.</p>`;
    return `<figure class="chart-figure"><img src="${esc(c.file)}" alt="${esc(c.title || key)}" loading="lazy"><figcaption>${esc(c.title || key)}</figcaption></figure>`;
  }

  function dataTable(rows, cols) {
    if (!rows || !rows.length) return `<p class="didactic-note">No data available.</p>`;
    const head = cols.map(c => {
      const cls = c.align === 'right' ? ' class="num"' : '';
      return `<th${cls}>${esc(c.label)}</th>`;
    }).join('');
    const body = rows.map(r => '<tr>' + cols.map(c => {
      const v = c.fmt ? c.fmt(r[c.key], r) : (r[c.key] ?? '');
      const classes = [];
      if (c.align === 'right') classes.push('num');
      if (c.cls) classes.push(c.cls);
      const cls = classes.length ? ` class="${classes.join(' ')}"` : '';
      return `<td${cls}>${esc(v)}</td>`;
    }).join('') + '</tr>').join('');
    return `<table class="data-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
  }

  // ==== OVERVIEW ====
  function renderOverview() {
    const m = D.meta || {};
    const kpis = [
      ['Documents', fmtInt(m.documents)],
      ['Sources', fmtInt(m.sources)],
      ['Authors', fmtInt(m.authors)],
      ['Timespan', m.timespan || '—'],
      ['Avg. citations / doc', fmtDec(m.avg_citations_per_doc, 2)],
      ['h-index', fmtInt(m.h_index)],
      ['Multi-author docs', `${fmtInt(m.multi_author_documents)} (${m.documents ? fmtDec(m.multi_author_documents / m.documents * 100, 0) : 0}%)`],
      ['Author keywords', fmtInt(m.keywords)]
    ];
    const kpiHtml = kpis.map(([label, value]) =>
      `<div class="metric"><span>${esc(label)}</span><strong>${value}</strong></div>`
    ).join('');

    return `
      <section class="hero card">
        <div>
          <p class="eyebrow">Corpus snapshot</p>
          <h2>${fmtInt(m.documents)} documents · ${fmtInt(m.sources)} sources · ${esc(m.timespan || '')}</h2>
          <p>${fmtInt(m.authors)} unique authors · h-index ${fmtInt(m.h_index)} · avg. ${fmtDec(m.avg_citations_per_doc, 2)} citations per document</p>
        </div>
        <div class="hero-number">
          <small>Avg. citations per doc</small>
          <strong>${fmtDec(m.avg_citations_per_doc, 2)}</strong>
        </div>
      </section>

      <section class="card padded">
        <p class="eyebrow">At a glance</p>
        <h2>Corpus indicators</h2>
        <div class="metrics">${kpiHtml}</div>
      </section>

      <section class="card padded learning-guide">
        <p class="eyebrow">How to read this report</p>
        <h2>From corpus to intellectual structure</h2>
        <div class="learning-steps">
          <div><b>1</b><span><strong>Scope the corpus</strong>Documents, sources, and timespan define the field's size and reach.</span></div>
          <div><b>2</b><span><strong>Read production dynamics</strong>Yearly output and citations show how the field evolves.</span></div>
          <div><b>3</b><span><strong>Identify actors</strong>Top sources, authors, institutions, and countries reveal who shapes the field.</span></div>
          <div><b>4</b><span><strong>Map concepts</strong>Keyword frequency, thematic maps, and thematic evolution expose the field's vocabulary.</span></div>
          <div><b>5</b><span><strong>Trace lineage</strong>Co-citation, historiograph, and local citations expose influence and intellectual heritage.</span></div>
        </div>
      </section>

      <section class="card padded">
        <p class="eyebrow">Provenance</p>
        <h2>Analysis metadata</h2>
        <p class="section-copy">This report was generated from a Scopus export using bibliometrix. Every number is traceable to the input file whose fingerprint appears below.</p>
        <dl class="provenance">
          <div><dt>Analysis run</dt><dd>${esc(m.generated_human || m.generated_iso || '—')}</dd></div>
          <div><dt>Duration</dt><dd>${fmtDec(m.analysis_duration_seconds, 1)} s</dd></div>
          <div><dt>Script version</dt><dd>${esc(m.script_version || '—')}</dd></div>
          <div><dt>R version</dt><dd>${esc(m.r_version || '—')}</dd></div>
          <div><dt>bibliometrix</dt><dd>${esc(m.bibliometrix_version || '—')}</dd></div>
          <div><dt>Platform</dt><dd>${esc(m.platform || '—')}</dd></div>
          <div><dt>Input file</dt><dd>${esc(m.input?.file_name || '—')}</dd></div>
          <div><dt>Size</dt><dd>${esc(m.input?.size_human || '—')}</dd></div>
          <div><dt>MD5</dt><dd style="font-family:ui-monospace,monospace;font-size:.68rem;font-weight:600">${esc(m.input?.md5 || '—')}</dd></div>
          <div><dt>Last modified</dt><dd>${esc(m.input?.modified_iso || '—')}</dd></div>
        </dl>
      </section>`;
  }

  // ==== PRODUCTION ====
  function renderProduction() {
    const years = D.annual?.years || [];
    const articles = D.annual?.articles || [];
    const totalC = D.annual?.total_citations || [];
    const avgC = D.annual?.avg_citations || [];

    let tableHtml;
    if (years.length) {
      const rows = years.map((y, i) => ({
        year: y, articles: articles[i], total: totalC[i], avg: avgC[i]
      }));
      tableHtml = dataTable(rows, [
        { key: 'year', label: 'Year' },
        { key: 'articles', label: 'Documents', align: 'right', fmt: v => fmtInt(v) },
        { key: 'total', label: 'Total citations', align: 'right', fmt: v => fmtInt(v) },
        { key: 'avg', label: 'Avg. citations / paper', align: 'right', fmt: v => fmtDec(v, 2) }
      ]);
    } else {
      tableHtml = `<p class="didactic-note">The yearly breakdown table is not available in this export — see the charts above for the annual dynamics.</p>`;
    }

    return `
      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Production</p>
            <h2>Annual scientific production</h2>
          </div>
        </div>
        <p class="section-copy">Documents published per year from Scopus metadata. Growth rate and recent spikes are visible at a glance.</p>
        ${chartImg('annual_production')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Impact over time</p>
            <h2>Citations received per publication year</h2>
          </div>
        </div>
        <p class="section-copy">Total citations received by papers published in each year, alongside the average citations per paper. Older cohorts accumulate more citations; recent cohorts are still maturing.</p>
        ${chartImg('annual_citations')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Yearly breakdown</p>
            <h2>Production and citation table</h2>
          </div>
        </div>
        ${tableHtml}
      </section>`;
  }

  // ==== ACTORS ====
  function renderActors() {
    const sources = D.topSources || [];
    const authors = D.topAuthors || [];
    const institutions = D.topInstitutions || [];

    return `
      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Sources</p>
            <h2>Most productive journals</h2>
          </div>
        </div>
        <p class="section-copy">The journals that concentrate the largest share of the corpus. A small number of outlets typically carries most of the field.</p>
        <div class="two">
          ${chartImg('top_sources')}
          ${dataTable(sources, [
            { key: 'item', label: 'Source' },
            { key: 'articles', label: 'Documents', align: 'right', fmt: v => fmtInt(v) },
            { key: 'citations', label: 'Citations', align: 'right', fmt: v => fmtInt(v) }
          ])}
        </div>
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Authors</p>
            <h2>Most productive researchers</h2>
          </div>
        </div>
        <p class="section-copy">Top authors by document count. Author-level aggregates reflect the whole corpus, not just the top papers.</p>
        <div class="two">
          ${chartImg('top_authors')}
          ${dataTable(authors, [
            { key: 'item', label: 'Author' },
            { key: 'articles', label: 'Documents', align: 'right', fmt: v => fmtInt(v) },
            { key: 'citations', label: 'Citations', align: 'right', fmt: v => fmtInt(v) }
          ])}
        </div>
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Institutions</p>
            <h2>Leading affiliations</h2>
          </div>
        </div>
        <p class="section-copy">Institutional affiliations extracted from author addresses. Multi-affiliation papers count once per institution.</p>
        <div class="two">
          ${chartImg('top_institutions')}
          ${dataTable(institutions, [
            { key: 'item', label: 'Institution' },
            { key: 'articles', label: 'Documents', align: 'right', fmt: v => fmtInt(v) },
            { key: 'citations', label: 'Citations', align: 'right', fmt: v => fmtInt(v) }
          ])}
        </div>
      </section>`;
  }

  // ==== COUNTRIES ====
  function renderCountries() {
    const pubs = D.topCountries?.byPublications || [];
    const cit = D.topCountries?.byCitations || [];

    return `
      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Countries</p>
            <h2>Most productive countries</h2>
          </div>
        </div>
        <p class="section-copy">Author-affiliation countries ranked by document count.</p>
        <div class="two">
          ${chartImg('top_countries_pubs')}
          ${dataTable(pubs, [
            { key: 'item', label: 'Country' },
            { key: 'articles', label: 'Documents', align: 'right', fmt: v => fmtInt(v) },
            { key: 'citations', label: 'Citations', align: 'right', fmt: v => fmtInt(v) }
          ])}
        </div>
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Impact</p>
            <h2>Most cited countries</h2>
          </div>
        </div>
        <p class="section-copy">Countries ranked by total citations received by affiliated papers. Countries with fewer but highly cited papers can rank higher than their volume suggests.</p>
        <div class="two">
          ${chartImg('top_countries_cit')}
          ${dataTable(cit, [
            { key: 'item', label: 'Country' },
            { key: 'articles', label: 'Documents', align: 'right', fmt: v => fmtInt(v) },
            { key: 'citations', label: 'Citations', align: 'right', fmt: v => fmtInt(v) }
          ])}
        </div>
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Collaboration</p>
            <h2>Country collaboration network</h2>
          </div>
        </div>
        <p class="section-copy">Co-authorship ties between countries. Nodes are countries; edges represent shared authorship. Position and centrality reflect how central a country is to international collaboration.</p>
        ${chartImg('country_collaboration')}
      </section>`;
  }

  // ==== KEYWORDS & THEMES ====
  function renderKeywords() {
    const kws = D.keywords?.top || [];
    const clusters = D.conceptualStructure?.clusters || [];
    const periods = D.thematicEvolution?.periods || [];

    let periodsHtml = '';
    if (periods.length >= 4) {
      periodsHtml = `<p class="section-copy">The corpus is split into three periods for thematic evolution: <b>${periods[0]}–${periods[1]}</b>, <b>${periods[1] + 1}–${periods[2]}</b>, and <b>${periods[2] + 1}–${periods[3]}</b>.</p>`;
    }

    return `
      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Author keywords</p>
            <h2>Most frequent keywords</h2>
          </div>
        </div>
        <p class="section-copy">Keywords reported by the authors (field <code>DE</code>), ranked by occurrence. The tallest bars are the terms that most identify the corpus.</p>
        <div class="two">
          ${chartImg('keyword_freq')}
          ${dataTable(kws.slice(0, 15), [
            { key: 'item', label: 'Keyword' },
            { key: 'articles', label: 'Occurrences', align: 'right', fmt: v => fmtInt(v) },
            { key: 'citations', label: 'Citations', align: 'right', fmt: v => fmtInt(v) }
          ])}
        </div>
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Evolution</p>
            <h2>Keyword growth over time</h2>
          </div>
        </div>
        <p class="section-copy">Cumulative occurrences of the top-10 keywords across the timespan. Slopes reveal whether a term is rising, plateauing, or being replaced.</p>
        ${chartImg('keyword_growth')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Thematic map</p>
            <h2>Motor · Niche · Emerging · Basic themes</h2>
          </div>
        </div>
        <p class="section-copy">Thematic clusters positioned by centrality (x-axis) and density (y-axis). Motor themes sit top-right (central and developed); niche themes top-left (developed but peripheral); basic themes bottom-right (central but underdeveloped); emerging or declining themes bottom-left.</p>
        ${chartImg('thematic_map')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Temporal dynamics</p>
            <h2>Thematic evolution across periods</h2>
          </div>
        </div>
        ${periodsHtml}
        <p class="section-copy">Each node is a theme in a period; edges trace how themes transform across periods. Node size reflects frequency; strong edges indicate stable thematic lineage.</p>
        ${chartImg('thematic_evolution')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Conceptual structure</p>
            <h2>Keyword clusters (MCA)</h2>
          </div>
        </div>
        <p class="section-copy">Multiple Correspondence Analysis over keyword co-occurrence. Terms are grouped into clusters that reveal thematic proximity.</p>
        ${dataTable(clusters, [
          { key: 'term', label: 'Term' },
          { key: 'cluster', label: 'Cluster', align: 'right', fmt: v => fmtInt(v) }
        ])}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Co-word structure</p>
            <h2>Keyword co-occurrence network</h2>
          </div>
        </div>
        <p class="section-copy">Nodes are keywords; edges represent co-occurrence in the same documents. Densely connected groups suggest coherent sub-literatures.</p>
        ${chartImg('coword_network')}
      </section>`;
  }

  // ==== NETWORKS ====
  function renderNetworks() {
    return `
      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Co-authorship</p>
            <h2>Author collaboration network</h2>
          </div>
        </div>
        <p class="section-copy">Nodes are authors; edges represent shared authorship of at least one document. Isolated nodes indicate authors without co-authors in this corpus.</p>
        ${chartImg('coauthorship_network')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Institutional collaboration</p>
            <h2>Institution collaboration network</h2>
          </div>
        </div>
        <p class="section-copy">Institutional co-authorship ties. Central nodes indicate institutions that serve as bridges between research groups.</p>
        ${chartImg('institution_collaboration')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Intellectual structure</p>
            <h2>Co-citation network</h2>
          </div>
        </div>
        <p class="section-copy">Nodes are cited references; edges connect references that are cited together. Co-citation reflects the shared intellectual foundation of the field, not the field's current vocabulary.</p>
        ${chartImg('cocitation_network')}
      </section>`;
  }

  // ==== PAPERS ====
  function renderPapers() {
    const papers = D.topPapers || [];
    const lcAuthors = D.localCitations?.Authors || [];

    const paperRows = papers.map(p => ({
      rank: p.rank, title: p.title, authors: p.authors, year: p.year,
      source: p.source, citations: p.citations, tc_per_year: p.tc_per_year
    }));

    const lcTop = lcAuthors
      .filter(a => a.LocalCitations > 0)
      .sort((a, b) => b.LocalCitations - a.LocalCitations)
      .slice(0, 20);

    return `
      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Most cited</p>
            <h2>Top 20 papers by global citations</h2>
          </div>
        </div>
        <p class="section-copy">Global citations (GCS) count citations across the entire Scopus database. TC/year normalizes for age.</p>
        ${dataTable(paperRows, [
          { key: 'rank', label: '#', align: 'right' },
          { key: 'title', label: 'Title', cls: 'title-cell' },
          { key: 'authors', label: 'Authors', cls: 'authors-cell' },
          { key: 'year', label: 'Year', align: 'right' },
          { key: 'source', label: 'Source', cls: 'source-cell' },
          { key: 'citations', label: 'Cites', align: 'right', fmt: v => fmtInt(v) },
          { key: 'tc_per_year', label: 'TC/yr', align: 'right', fmt: v => fmtDec(v, 1) }
        ])}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Lineage</p>
            <h2>Historiograph of the most-cited papers</h2>
          </div>
        </div>
        <p class="section-copy">Citation lineage connecting the most influential papers in the corpus. Edges follow direct citation links; nodes are positioned by publication year.</p>
        ${chartImg('historiograph')}
      </section>

      <section class="card padded">
        <div class="section-title">
          <div>
            <p class="eyebrow">Internal influence</p>
            <h2>Local citations (LCS) — top authors</h2>
          </div>
        </div>
        <p class="section-copy">Local citations count citations that occur <em>within the corpus</em>. This is distinct from Global Citation Score (total Scopus citations) and measures internal influence.</p>
        ${dataTable(lcTop, [
          { key: 'Author', label: 'Author' },
          { key: 'LocalCitations', label: 'LCS', align: 'right', fmt: v => fmtInt(v) }
        ])}
      </section>`;
  }

  // ==== INSIGHTS ====
  function renderInsights() {
    if (!I) {
      return `
        <section class="card padded">
          <p class="eyebrow">Research insights</p>
          <h2>Awaiting insights files</h2>
          <p class="section-copy">The research insights from Gemini and NotebookLM will appear here once the <code>insights.js</code> file is generated from the two markdown sources.</p>
          <p class="didactic-note">To add insights: process the two markdown files (Gemini + NotebookLM) into <code>insights.js</code> with <code>window.BIBLIO_INSIGHTS = { markdown1: { title, html }, markdown2: { title, html } }</code>.</p>
        </section>`;
    }
    return `
      <section class="card padded">
        <p class="eyebrow">${esc(I.markdown1?.subtitle || 'AI-assisted reading')}</p>
        <h2>${esc(I.markdown1?.title || 'Gemini analysis')}</h2>
        <div class="prose">${I.markdown1?.html || '<p>Not available.</p>'}</div>
      </section>

      <section class="card padded">
        <p class="eyebrow">${esc(I.markdown2?.subtitle || 'Curated reading')}</p>
        <h2>${esc(I.markdown2?.title || 'NotebookLM analysis')}</h2>
        <div class="prose">${I.markdown2?.html || '<p>Not available.</p>'}</div>
      </section>`;
  }

  // ==== TAB SWITCHING ====
  function switchTab(id) {
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === id));
    $$('.tab-panel').forEach(p => p.classList.toggle('active', p.dataset.panel === id));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setupTabs() {
    const bar = $('#tabBar');
    bar.innerHTML = TABS.map((t, i) =>
      `<button class="tab${i === 0 ? ' active' : ''}" data-tab="${t.id}" role="tab">${esc(t.label)}</button>`
    ).join('');
    bar.querySelectorAll('.tab').forEach(btn => {
      btn.onclick = () => switchTab(btn.dataset.tab);
    });
  }

  function renderAll() {
    const main = $('#main');
    const panels = {
      overview:   renderOverview(),
      production: renderProduction(),
      actors:     renderActors(),
      countries:  renderCountries(),
      keywords:   renderKeywords(),
      networks:   renderNetworks(),
      papers:     renderPapers(),
      insights:   renderInsights()
    };
    main.innerHTML = TABS.map((t, i) =>
      `<section class="tab-panel${i === 0 ? ' active' : ''}" data-panel="${t.id}" role="tabpanel">${panels[t.id] || ''}</section>`
    ).join('');
  }

  function initHeader() {
    const m = D.meta || {};
    $('#headerSubtitle').textContent = m.subtitle || 'EGADE Business School · Senior Research Fellowship';
    $('#footerLeft').textContent = `${m.professor || 'Jonas Lúcio Maia, PhD'} · ${m.email || 'jonas.maia@tec.mx'}`;
    $('#footerRight').textContent = m.app_title || 'Bibliometric Lab';
    document.title = `${m.app_title || 'Bibliometric Lab'} · EGADE`;
  }

  function initMethodologyDialog() {
    const m = D.meta || {};
    $('#mSource').textContent = m.input?.file_name || '—';
    $('#mDocs').textContent = fmtInt(m.documents);
    $('#mDocs2').textContent = fmtInt(m.documents);
    $('#mTimespan').textContent = m.timespan || '—';
    $('#mBiblio').textContent = m.bibliometrix_version || '—';
    $('#mR').textContent = m.r_version || '—';
    $('#mAuMethod').textContent = m.au_method || '—';
    $('#mMulti').textContent = fmtInt(m.multi_author_documents);
  }

  function init() {
    initHeader();
    initMethodologyDialog();
    setupTabs();
    renderAll();
    $('#methodologyBtn').onclick = () => $('#methodologyDialog').showModal();
    $('#printBtn').onclick = () => window.print();
  }

  init();
})();