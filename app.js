/* ============================================================
   Svetloff SEO Dashboard — app.js
   ------------------------------------------------------------
   Single source of truth: `dashboardData`.
   Renders: KPI tiles, activities, top queries, recent content,
   problems, plan, and 3 Chart.js charts (combo, donut, area).
   Tries to fetch data/svetloff.json to override the stub.
   ============================================================ */

(() => {
  'use strict';

  /* ============================================================
     1. Data stub (fallback when data/svetloff.json is unavailable)
     ============================================================ */

  // Deterministic pseudo-random for stable demo data across reloads
  function makeRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 0xFFFFFFFF;
    };
  }

  const PERIOD_START = new Date(Date.UTC(2026, 4, 1));   // May 1, 2026
  const DAYS = 90;

  /** Build daily series with trend + weekend dip + noise. */
  function buildSeries({ startValue, endValue, weekendDip = 0.88, noise = 0.05, seed = 7, integer = true }) {
    const rng = makeRng(seed);
    const out = [];
    for (let i = 0; i < DAYS; i++) {
      const t = i / (DAYS - 1);
      const trend = startValue + (endValue - startValue) * t;
      const d = new Date(PERIOD_START);
      d.setUTCDate(d.getUTCDate() + i);
      const dow = d.getUTCDay();
      const isWeekend = dow === 0 || dow === 6;
      const seasonal = isWeekend ? weekendDip : 1.0;
      const noiseFactor = 1 + (rng() - 0.5) * noise * 2;
      const v = trend * seasonal * noiseFactor;
      out.push(integer ? Math.round(v) : Math.round(v * 100) / 100);
    }
    return out;
  }

  function buildDates() {
    const dates = [];
    for (let i = 0; i < DAYS; i++) {
      const d = new Date(PERIOD_START);
      d.setUTCDate(d.getUTCDate() + i);
      dates.push(d.toISOString().slice(0, 10));
    }
    return dates;
  }

  /** Compact label for chart x-axis ticks: "1 мая", "12 июн". */
  const MONTHS_SHORT = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  function shortLabel(iso) {
    const [, m, day] = iso.split('-').map(Number);
    return `${day} ${MONTHS_SHORT[m - 1]}`;
  }

  /* ============================================================
     2. dashboardData — single source of truth
     ============================================================ */

  const dashboardData = {
    meta: {
      project: 'Светлофф',
      domain: 'svetloff-demo.ru',
      periodLabel: 'Май — Июль 2026',
      updatedAt: '24 июля 2026, 09:00'
    },

    dates: buildDates(),

    // Daily time series (90 points)
    traffic:    buildSeries({ startValue: 8400,  endValue: 11240, seed: 11, weekendDip: 0.85, noise: 0.08 }),
    visibility: buildSeries({ startValue: 15.1,  endValue: 18.3,  seed: 23, weekendDip: 1.00, noise: 0.04 }),
    positions:  buildSeries({ startValue: 16.2,  endValue: 14.5,  seed: 37, weekendDip: 1.00, noise: 0.03 }),

    // 6 KPI tiles
    kpis: [
      {
        id: 'traffic', label: 'Орг. трафик',
        value: 11240, suffix: 'визитов',
        delta: 14, deltaLabel: 'к июню', deltaType: 'up',
        sparkSeed: 101
      },
      {
        id: 'top10', label: 'Запросов в ТОП-10',
        value: 234, suffix: '',
        delta: 25, deltaLabel: 'к июню', deltaType: 'up',
        sparkSeed: 202
      },
      {
        id: 'visibility', label: 'Видимость',
        value: 18.3, suffix: '%', valueDecimals: 1,
        delta: 3.2, deltaLabel: 'п.п. к маю', deltaType: 'up', deltaDecimals: 1,
        sparkSeed: 303
      },
      {
        id: 'position', label: 'Средняя позиция',
        value: 14.5, suffix: '', valueDecimals: 1,
        // For business owner: "продвинулись вверх на 1,7 пункта" (lower rank number = better, but we show growth).
        delta: 1.7, deltaLabel: 'пунктов вверх к маю', deltaType: 'up', deltaDecimals: 1,
        sparkSeed: 404
      },
      {
        id: 'leads', label: 'Заявки (лиды)',
        value: 72, suffix: '',
        delta: 24, deltaLabel: 'к июню', deltaType: 'up',
        sparkSeed: 505
      },
      {
        id: 'cpl', label: 'Стоимость лида',
        value: 1240, suffix: '₽',
        delta: -8, deltaLabel: 'к июню', deltaType: 'up',
        // Lower cost = better, so a negative delta is GOOD.
        sparkSeed: 606
      }
    ],

    // Donut chart
    sources: {
      labels: ['Органический', 'Прямой', 'Переходы', 'Соцсети'],
      values: [68, 18, 9, 5]
    },

    // 12 activities
    activities: [
      { date: '2026-05-04', cat: 'tech',      title: 'Технический аудит сайта', desc: 'Проверили 240 страниц: 23 title длиннее 70 символов, 12 дублей H1, 4 пустые категории.' },
      { date: '2026-05-08', cat: 'content',   title: 'Статья «Как выбрать люстру в гостиную»', desc: 'За 2 месяца — 3 050 просмотров, выход в ТОП-5 по 4 целевым запросам.' },
      { date: '2026-05-15', cat: 'links',     title: 'Запуск линкбилдинг-кампании', desc: 'Подобрали 12 доноров в нише «дизайн интерьера» с DR от 35, согласовали 8 размещений.' },
      { date: '2026-05-22', cat: 'tech',      title: 'Оптимизация скорости загрузки', desc: 'LCP на десктопе снижен с 3.2с до 1.8с: lazy-load изображений, критический CSS инлайн.' },
      { date: '2026-06-02', cat: 'content',   title: 'Публикация «Тренды освещения 2026»', desc: '2 180 просмотров, цитируется VC.ru и InMyRoom. 4 входящие ссылки из обзоров.' },
      { date: '2026-06-09', cat: 'analytics', title: 'Настройка расширенной аналитики', desc: 'Сквозная воронка от показа до заявки, когорты по источникам, события на ключевых CTA.' },
      { date: '2026-06-17', cat: 'links',     title: 'Получено 8 новых ссылок', desc: '4 с дизайн-блогов, 4 с каталогов архитектурных бюро. Все — в окружении тематического контента.' },
      { date: '2026-06-25', cat: 'tech',      title: 'Обновлены мета-теги 40 страниц категорий', desc: 'Переписаны Title и Description по новому ядру. CTR в выдаче +18% за две недели.' },
      { date: '2026-07-04', cat: 'content',   title: 'Статья «Люстры в скандинавском стиле: гид 2026»', desc: '1 240 просмотров, средняя позиция — 6.4 по 6 ключам кластера.' },
      { date: '2026-07-10', cat: 'analytics', title: 'A/B-тест карточек товаров', desc: 'Победа варианта с расширенными характеристиками: +12% к заявкам, +6% к среднему чеку.' },
      { date: '2026-07-18', cat: 'analytics', title: 'Кластеризация запросов', desc: '380 запросов → 47 кластеров. Построена новая структура категорий, готова к внедрению.' },
      { date: '2026-07-22', cat: 'content',   title: 'Кейс «Освещение для кафе Брусника»', desc: '480 просмотров за 2 дня, 2 лида из органики. Используем в коммерческих предложениях.' }
    ],

    // 8 top queries
    topQueries: [
      { name: 'дизайнерские люстры москва',        pos:  4, delta:  2 },
      { name: 'люстры в скандинавском стиле',      pos:  6, delta:  1 },
      { name: 'бра настенные купить',              pos:  8, delta:  3 },
      { name: 'торшер напольный современный',     pos:  9, delta:  1 },
      { name: 'светильники лофт купить',           pos: 11, delta:  4 },
      { name: 'люстра led подвесная',              pos: 12, delta:  2 },
      { name: 'купить люстру в москве',            pos: 14, delta:  0 },
      { name: 'подвесные светильники дизайнерские', pos: 17, delta: -2 }
    ],

    // 5 top pages by traffic
    recentContent: [
      { title: 'Люстры в скандинавском стиле: гид 2026',  date: '2026-07-15', views: 1240, positionAvg: 6.4, type: 'article' },
      { title: '/catalog/ljustry/',                        date: '',            views:  480, positionAvg: 3.2, type: 'category' },
      { title: 'Свет в кафе: кейс ресторана Брусника',     date: '2026-07-22', views: 2180, positionAvg: 8.1, type: 'article' },
      { title: '/catalog/svetilniki-loft/',                 date: '',            views: 1620, positionAvg: 5.6, type: 'category' },
      { title: 'Тренды освещения 2026',                    date: '2026-06-12', views: 3050, positionAvg: 7.4, type: 'article' }
    ],

    // Problems grouped by severity
    problems: {
      critical: [
        { title: '23 страницы с title длиннее 70 символов', meta: 'Google обрезает в выдаче — потеря CTR до 15%' },
        { title: '4 категории без текстового описания',     meta: 'Только фото — низкая релевантность, не попадают в топ' }
      ],
      warning: [
        { title: 'LCP мобильных 2.4с',                meta: 'На грани порога 2.5с — риск просадки после CWV-обновления' },
        { title: '12 страниц с дублирующимися H1',     meta: 'Путаница для поисковика, размывание веса' }
      ],
      good: [
        { title: 'Покрытие ТОП-10: 187 → 234 запросов', meta: '+25% за квартал, устойчивый рост по всему ядру' },
        { title: 'Средняя позиция: 16.2 → 14.5',         meta: '−1.7 за квартал, главные кластеры в ТОП-10' },
        { title: 'Органический трафик +33% к маю',       meta: '11 240 визитов в июле — исторический максимум' }
      ]
    },

    // 5 plan items
    plan: [
      { priority: 'high',   title: 'Переписать 23 длинных title',          description: 'Срок: 1–2 недели · Категории и карточки товаров' },
      { priority: 'high',   title: 'Добавить 500+ слов в 4 пустые категории', description: 'Срок: 2 недели · Новые тексты + блок FAQ' },
      { priority: 'medium', title: 'Внедрить отложенную загрузку и предзагрузку для LCP на мобильных', description: 'Срок: 1 неделя · Совместно с разработчиком клиента' },
      { priority: 'medium', title: 'Запустить новую кампанию по наращиванию ссылок', description: 'Срок: август · 20 площадок-доноров, ниша дизайн и архитектура' },
      { priority: 'low',    title: 'Сравнительный тест новых заголовков для категорий', description: 'Срок: 2–3 недели · Гипотезы по 12 кластерам' }
    ]
  };

  /* ============================================================
     3. Try to load data/svetloff.json (when served via http)
     ============================================================ */

  async function tryLoadRemoteData() {
    try {
      const res = await fetch('data/pallasa.json', { cache: 'no-cache' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && typeof data === 'object') {
        Object.assign(dashboardData, data);
        return true;
      }
    } catch (err) {
      // file:// fetch in Chrome, or missing file — both fine, use stub
      console.warn('[dashboard] using embedded stub data:', err && err.message);
    }
    return false;
  }

  /* ============================================================
     4. Render helpers
     ============================================================ */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /** Format number. Decimals > 0: comma as decimal sep (18,3).
   *  Decimals 0: NARROW NO-BREAK SPACE as thousands sep (11 240). */
  function fmtNumber(n, decimals) {
    if (typeof n !== 'number' || !isFinite(n)) return '—';
    if (decimals && decimals > 0) {
      return n.toLocaleString('ru-RU', {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals
      });
    }
    return n.toLocaleString('ru-RU').replace(/,/g, '\u202F');
  }

  function fmtDateRu(iso) {
    if (!iso) return '';
    const [y, m, d] = iso.split('-').map(Number);
    return `${d} ${MONTHS_SHORT[m - 1]} ${y}`;
  }

  /** Color comes from `deltaType` (outcome is good/bad), which already
   *  encodes the "lower is better" inversion in the data. */
  function deltaClass(deltaType /* 'up' = good, 'down' = bad */) {
    if (deltaType === 'up')   return 'kpi-delta--up';   // green
    if (deltaType === 'down') return 'kpi-delta--down'; // red
    return 'kpi-delta--flat';
  }

  /** Arrow reflects the RAW value direction (↑ if delta>0, ↓ if delta<0). */
  function deltaArrow(delta) {
    if (delta > 0) return '↑';
    if (delta < 0) return '↓';
    return '→';
  }

  /** Build a tiny sparkline SVG polyline from a series. */
  function renderSparkline(series, color) {
    const w = 200, h = 36, pad = 2;
    const max = Math.max(...series);
    const min = Math.min(...series);
    const range = (max - min) || 1;
    const stepX = w / (series.length - 1);
    const points = series.map((v, i) => {
      const x = i * stepX;
      const y = h - pad - ((v - min) / range) * (h - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
    return `<svg class="kpi-spark" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;
  }

  /** Pick a stable sparkline series for a KPI from the main traffic series. */
  function kpiSpark(kpi, trafficSeries) {
    const rng = makeRng(kpi.sparkSeed);
    // 12 points, gentle slope in the direction implied by the delta
    const dir = kpi.delta >= 0 ? 1 : -1;
    const pts = [];
    let v = 50;
    for (let i = 0; i < 12; i++) {
      v += dir * (1 + rng() * 1.5) + (rng() - 0.5) * 1.2;
      pts.push(v);
    }
    return pts;
  }

  /* ============================================================
     5. Render: KPI tiles
     ============================================================ */

  function renderKPIs() {
    const root = $('#kpi');
    const html = dashboardData.kpis.map(kpi => {
      const cls = deltaClass(kpi.deltaType);
      const arrow = deltaArrow(kpi.delta);
      const sign = kpi.delta > 0 ? '+' : (kpi.delta < 0 ? '−' : '');
      const deltaText = sign +
        fmtNumber(Math.abs(kpi.delta), kpi.deltaDecimals) +
        (kpi.deltaLabel ? ' ' + kpi.deltaLabel : '');
      return `
        <article class="kpi" aria-label="${kpi.label}">
          <span class="kpi-label">${kpi.label}</span>
          <span class="kpi-value">
            ${fmtNumber(kpi.value, kpi.valueDecimals)}<span class="kpi-value-suffix">${kpi.suffix || ''}</span>
          </span>
          <span class="kpi-delta ${cls}">
            <span aria-hidden="true">${arrow}</span>
            <span>${deltaText}</span>
          </span>
        </article>
      `;
    }).join('');
    root.innerHTML = html;
  }

  /* ============================================================
     5.5 Render: conversions
     ============================================================ */

  function renderConversions() {
    const root = $('#conversionsGrid');
    if (!root) return;
    const conv = dashboardData.conversions || [];
    const html = conv.map(c => {
      const cls = deltaClass(c.deltaType);
      const arrow = deltaArrow(c.delta);
      const sign = c.delta > 0 ? '+' : (c.delta < 0 ? '−' : '');
      const decimals = Math.abs(c.delta) < 1 ? 2 : 0;
      const deltaText = sign + fmtNumber(Math.abs(c.delta), decimals) + (c.deltaLabel ? ' ' + c.deltaLabel : '');
      return `
        <article class="conv-card" aria-label="${c.label}">
          <div class="conv-card-head">
            <div class="conv-icon" aria-hidden="true">${c.icon || '◆'}</div>
            <div class="conv-label">${c.label}</div>
          </div>
          <div class="conv-value-row">
            <span class="conv-value">${fmtNumber(c.value, c.value % 1 === 0 ? 0 : 2)}</span>
            <span class="conv-suffix">${c.suffix || ''}</span>
          </div>
          <div class="conv-delta ${cls}">
            <span aria-hidden="true">${arrow}</span>
            <span>${deltaText}</span>
          </div>
        </article>
      `;
    }).join('');
    root.innerHTML = html;
  }

  /* ============================================================
     6. Render: activities
     ============================================================ */

  const CAT_LABEL = {
    content: 'Контент',
    tech: 'Техника',
    links: 'Ссылки',
    analytics: 'Аналитика'
  };

  function renderActivities() {
    const root = $('#activitiesList');
    const html = dashboardData.activities
      .slice()
      .sort((a, b) => a.date < b.date ? 1 : -1)   // newest first
      .map(a => `
        <li class="activity">
          <span class="activity-dot dot--${a.cat}" aria-hidden="true"></span>
          <div class="activity-content">
            <div class="activity-meta">
              <time datetime="${a.date}">${fmtDateRu(a.date)}</time>
              <span aria-hidden="true">·</span>
              <span>${CAT_LABEL[a.cat] || a.cat}</span>
            </div>
            <span class="activity-title">${a.title}</span>
            <span class="activity-desc">${a.desc}</span>
          </div>
        </li>
      `).join('');
    root.innerHTML = html;
  }

  /* ============================================================
     7. Render: top queries table
     ============================================================ */

  function renderTopQueries() {
    const tbody = $('#queriesTable tbody');
    if (!tbody) return;
    const html = dashboardData.topQueries.map(q => {
      let dCls, dArrow, dText;
      if (q.delta === null || q.delta === undefined) {
        // No movement data — stable position, no comparison available
        dCls = 'q-delta--flat'; dArrow = '→'; dText = 'стабильно';
      } else if (q.delta > 0)      { dCls = 'q-delta--up';   dArrow = '↑'; dText = '+' + q.delta; }
      else if (q.delta < 0) { dCls = 'q-delta--down'; dArrow = '↓'; dText = String(q.delta); }
      else                  { dCls = 'q-delta--flat'; dArrow = '→'; dText = 'без изменений'; }
      return `
        <tr>
          <td class="q-name">${q.name}</td>
          <td class="q-pos">${q.pos}</td>
          <td class="q-delta ${dCls}">${dArrow} ${dText}</td>
        </tr>
      `;
    }).join('');
    tbody.innerHTML = html;
  }

  /* ============================================================
     8. Render: recent content
     ============================================================ */

  const CONTENT_TYPE_LABEL = { category: 'Категория', product: 'Товар', article: 'Статья' };

  // Human-readable titles for known PALLASA pages (anchor text for clickable links)
  const PAGE_TITLE_MAP = {
    'pallasa.ru/': 'Главная · PALLASA',
    'pallasa.ru': 'Главная · PALLASA',
    'pallasa.ru/modus-restoran-yalta': 'Ресторан Modus в Ялте',
    'pallasa.ru/modus-restoran-yalta/': 'Ресторан Modus в Ялте',
    'pallasa.ru/zakazat-snyat-nomer-v-otele': 'Бронирование номера в PALLASA',
    'pallasa.ru/zakazat-snyat-nomer-v-otele/': 'Бронирование номера в PALLASA',
    'pallasa.ru/sport-aktivnyj-otdyh-pallasa': 'Активный отдых в PALLASA',
    'pallasa.ru/sport-aktivnyj-otdyh-pallasa/': 'Активный отдых в PALLASA',
    'pallasa.ru/plyazhnyj-klub-modus': 'Пляжный клуб Modus в Ялте',
    'pallasa.ru/plyazhnyj-klub-modus/': 'Пляжный клуб Modus в Ялте',
    'pallasa.ru/russkaya-banya-v-krymu': 'Русская баня в Крыму',
    'pallasa.ru/russkaya-banya-v-krymu/': 'Русская баня в Крыму',
    'pallasa.ru/wedding-modus': 'Свадьба в ресторане Modus',
    'pallasa.ru/wedding-modus/': 'Свадьба в ресторане Modus',
    'pallasa.ru/padel-v-yalte': 'Падел в Ялте',
    'pallasa.ru/villy-v-yalte': 'Виллы PALLASA в Ялте',
    'pallasa.ru/predlozheniya-i-aktsii': 'Предложения и акции PALLASA',
    'pallasa.ru/spa-otel-v-yalte': 'СПА-отель в Ялте · PALLASA',
    'pallasa.ru/otkrytyy-basseyn-v-yalte': 'Открытый бассейн в Ялте',
    'pallasa.ru/tpost/otel-yalta-top-10-2026': 'ТОП-10 отелей Ялты 2026',
    'pallasa.ru/tpost/kak-dobratsya-v-yaltu-letom-2026': 'Как добраться в Ялту летом 2026',
    'pallasa.ru/tpost/spa-banya-i-massazh-pallasa-yalta': 'СПА и русская баня в PALLASA',
  };

  function pageTitle(url) {
    if (!url) return '';
    const stripped = url.split('?')[0].split('#')[0].replace(/^https?:\/\//, '').replace(/\/$/, '');
    // Try both with and without trailing slash
    if (PAGE_TITLE_MAP[stripped])     return PAGE_TITLE_MAP[stripped];
    if (PAGE_TITLE_MAP[stripped + '/']) return PAGE_TITLE_MAP[stripped + '/'];
    // Fallback: humanize the slug
    const slug = stripped.split('/').filter(Boolean).pop() || '';
    if (!slug) return 'Главная · PALLASA';
    return slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  }

  function renderContent() {
    const root = $('#contentList');
    if (!root) return;
    const html = dashboardData.recentContent.map(c => {
      const typeLabel = CONTENT_TYPE_LABEL[c.type] || c.type || 'Страница';
      const url = c.url && c.url.startsWith('http') ? c.url : 'https://pallasa.ru' + (c.url || '/');
      const anchor = pageTitle(url);
      return `
      <li class="content-item">
        <a class="content-title" href="${url}" target="_blank" rel="noopener">${anchor}</a>
        <div class="content-meta">
          <span class="content-type">${typeLabel}</span>
          <span class="content-views" aria-label="Просмотры">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>
            ${fmtNumber(c.views)}
          </span>
        </div>
      </li>
    `;
    }).join('');
    root.innerHTML = html;
  }

  /* ============================================================
     9. Render: problems
     ============================================================ */

  function renderProblems() {
    const root = $('#problemsGrid');
    if (!root) return;
    const sections = [
      { key: 'critical', title: 'Критично', level: 'critical', icon: '!' },
      { key: 'warning',  title: 'Внимание', level: 'warning',  icon: '!' },
      { key: 'good',     title: 'Идёт хорошо', level: 'good', icon: '+' }
    ];
    const html = sections.map(s => {
      const items = dashboardData.problems[s.key] || [];
      const itemsHtml = items.map(i => `
        <li class="problem-item">
          <div class="problem-title">${i.title}</div>
          <div class="problem-meta">${i.meta}</div>
        </li>
      `).join('');
      return `
        <article class="problem-card problem-card--${s.level}">
          <div class="problem-head problem-head--${s.level}">
            <span aria-hidden="true">${s.icon}</span>
            <span>${s.title}</span>
          </div>
          <ul class="problem-items">${itemsHtml}</ul>
        </article>
      `;
    }).join('');
    root.innerHTML = html;
  }

  /* ============================================================
     10. Render: plan
     ============================================================ */

  function renderPlan() {
    const root = $('#planList');
    if (!root) return;
    const PRIORITY_LABEL = { high: 'ВЫСОКИЙ', medium: 'СРЕДНИЙ', low: 'НИЗКИЙ' };
    const html = dashboardData.plan.map(p => {
      const pr = (p.priority || 'medium').toLowerCase();
      return `
      <li class="plan-item plan-item--${pr}">
        <span class="plan-priority plan-priority--${pr}">${PRIORITY_LABEL[pr] || 'СРЕДНИЙ'}</span>
        <span class="plan-text">
          <span class="plan-title">${p.title}</span>
          <span class="plan-sub">${p.description || p.sub || ''}</span>
        </span>
      </li>
    `;
    }).join('');
    root.innerHTML = html;
  }

  /* ============================================================
     11. Chart.js: defaults
     ============================================================ */

  function applyChartDefaults() {
    if (typeof Chart === 'undefined') return;
    Chart.defaults.font.family = "'Inter', system-ui, sans-serif";
    Chart.defaults.font.size = 12;
    Chart.defaults.color = '#64748B';
    Chart.defaults.borderColor = '#E2E8F0';
    Chart.defaults.plugins.tooltip.backgroundColor = '#0F172A';
    Chart.defaults.plugins.tooltip.titleColor = '#FFFFFF';
    Chart.defaults.plugins.tooltip.bodyColor = '#CBD5E1';
    Chart.defaults.plugins.tooltip.padding = 10;
    Chart.defaults.plugins.tooltip.cornerRadius = 8;
    Chart.defaults.plugins.tooltip.displayColors = true;
    Chart.defaults.plugins.tooltip.boxPadding = 4;
  }

  /* ============================================================
     12. Chart.js: main combo (traffic + visibility)
     ============================================================ */

  function buildMainChart() {
    const ctx = document.getElementById('mainChart');
    if (!ctx) return null;
    const dates = dashboardData.dates;
    const labels = dates.map(shortLabel);

    return new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Орг. трафик',
            data: dashboardData.traffic,
            borderColor: '#0EA5E9',
            backgroundColor: 'rgba(14, 165, 233, 0.10)',
            fill: true,
            yAxisID: 'y',
            tension: 0.32,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: '#0EA5E9',
            pointHoverBorderColor: '#FFFFFF',
            pointHoverBorderWidth: 2,
            borderWidth: 2
          },
          {
            label: 'Видимость, %',
            data: dashboardData.visibility,
            borderColor: '#14B8A6',
            backgroundColor: 'rgba(20, 184, 166, 0.00)',
            fill: false,
            yAxisID: 'y1',
            tension: 0.32,
            pointRadius: 0,
            pointHoverRadius: 5,
            pointHoverBackgroundColor: '#14B8A6',
            pointHoverBorderColor: '#FFFFFF',
            pointHoverBorderWidth: 2,
            borderWidth: 2,
            borderDash: [6, 4]
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const v = ctx.parsed.y;
                if (ctx.dataset.yAxisID === 'y1') return ` ${ctx.dataset.label}: ${v.toFixed(1)}%`;
                return ` ${ctx.dataset.label}: ${fmtNumber(v)}`;
              }
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              maxTicksLimit: 8,
              autoSkip: true,
              color: '#94A3B8',
              font: { size: 11 }
            }
          },
          y: {
            position: 'left',
            beginAtZero: true,
            grid: { color: '#F1F5F9', drawBorder: false },
            border: { display: false },
            ticks: {
              color: '#94A3B8',
              font: { size: 11 },
              callback: (v) => fmtNumber(v)
            },
            title: {
              display: true,
              text: 'Трафик, визитов',
              color: '#0EA5E9',
              font: { size: 11, weight: '600' }
            }
          },
          y1: {
            position: 'right',
            beginAtZero: false,
            min: 10,
            max: 22,
            grid: { display: false },
            border: { display: false },
            ticks: {
              color: '#94A3B8',
              font: { size: 11 },
              callback: (v) => v + '%'
            },
            title: {
              display: true,
              text: 'Видимость',
              color: '#14B8A6',
              font: { size: 11, weight: '600' }
            }
          }
        }
      }
    });
  }

  /* ============================================================
     13. Chart.js: donut — traffic sources
     ============================================================ */

  function buildSourcesChart() {
    const ctx = document.getElementById('sourcesChart');
    if (!ctx) return null;
    const s = dashboardData.sources;
    return new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: s.labels,
        datasets: [{
          data: s.values,
          backgroundColor: ['#0EA5E9', '#14B8A6', '#0F172A', '#F59E0B'],
          borderColor: '#FFFFFF',
          borderWidth: 2,
          hoverOffset: 6
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '62%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              boxWidth: 10,
              boxHeight: 10,
              padding: 12,
              usePointStyle: true,
              pointStyle: 'circle',
              color: '#475569',
              font: { size: 12 }
            }
          },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed}%`
            }
          }
        }
      }
    });
  }

  /* ============================================================
     14. Chart.js: area — top-10 queries count (higher = better, no inversion)
     ============================================================ */

  function buildTop10Chart() {
    const ctx = document.getElementById('top10Chart');
    if (!ctx) return null;
    const labels = dashboardData.dates.map(shortLabel);
    // Realistic daily series for ТОП-10: ~97 in начале периода → 105 в конце
    // (на 8 запросов больше в ТОП-10 за 2 недели).
    const series = buildSeries({ startValue: 97, endValue: 105, seed: 17, weekendDip: 1.0, noise: 0.03 });
    return new Chart(ctx, {
      type: 'line',
      data: {
        labels,
        datasets: [{
          label: 'Запросов в ТОП-10',
          data: series,
          borderColor: '#14B8A6',
          backgroundColor: 'rgba(20, 184, 166, 0.18)',
          fill: true,
          tension: 0.32,
          pointRadius: 0,
          pointHoverRadius: 5,
          pointHoverBackgroundColor: '#14B8A6',
          pointHoverBorderColor: '#FFFFFF',
          pointHoverBorderWidth: 2,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        interaction: { mode: 'index', intersect: false },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ТОП-10: ${ctx.parsed.y}`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: {
              maxTicksLimit: 6,
              autoSkip: true,
              color: '#94A3B8',
              font: { size: 11 }
            }
          },
          y: {
            min: 90,
            max: 110,
            grid: { color: '#F1F5F9', drawBorder: false },
            border: { display: false },
            ticks: {
              color: '#94A3B8',
              font: { size: 11 },
              stepSize: 5
            }
          }
        }
      }
    });
  }

  /* ============================================================
     15. Bootstrap
     ============================================================ */

  let mainChart, sourcesChart, top10Chart;

  function renderAll() {
    renderKPIs();
    renderConversions();
    renderActivities();
    renderTopQueries();
    renderContent();
    renderProblems();
    renderPlan();
  }

  function renderCharts() {
    applyChartDefaults();
    mainChart     = buildMainChart();
    sourcesChart  = buildSourcesChart();
    top10Chart = buildTop10Chart();
  }

  async function init() {
    await tryLoadRemoteData();
    renderAll();
    // Charts require the canvas to be in the DOM and laid out — request frame
    requestAnimationFrame(renderCharts);
  }

  // Expose for ad-hoc debugging from the console
  window.__dashboard = { data: dashboardData, charts: () => ({ mainChart, sourcesChart, top10Chart }) };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
