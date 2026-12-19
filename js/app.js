/* =========================================================
   외식조리제빵과 수업 길잡이 — 앱 스크립트 (Vanilla JS)
   - 데이터: data/index.json + data/<주차>.json
   - 저장: localStorage (진도, 체크, 화면 모드, 언어, 테마)
   ========================================================= */
(function () {
  'use strict';

  /* ---------- 저장소 ---------- */
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };

  /* ---------- 언어 ---------- */
  var I18N = {
    ko: {
      siteTitle: '수업 길잡이', siteSub: '식품학 · 제빵 수업',
      navRecipes: '레시피', navGlossary: '용어사전', navSearch: '검색', navHome: '홈',
      modePhone: '휴대폰', modeTablet: '태블릿', modeDesktop: '노트북·PC', modeAuto: '자동',
      pre: '수업 전', in: '수업 중', post: '수업 후', all: '전체 보기',
      preSub: '예습', inSub: '실습', postSub: '복습',
      thisWeek: '이번 주 수업', goThisWeek: '이번 주 수업 바로가기', courses: '교과목',
      weeks: '주차', week: '주차', objectives: '학습목표', summary: '핵심 3줄 요약',
      checklist: '준비물·위생 체크리스트', preDone: '예습 완료', preDoneOn: '예습 완료 ✓',
      inDone: '실습 완료', inDoneOn: '실습 완료 ✓', postDone: '복습 완료', postDoneOn: '복습 완료 ✓',
      calc: '배합표 계산기', byFlour: '밀가루 기준', byPiece: '개당 중량 × 개수',
      flourG: '밀가루(g)', pieceG: '개당 중량(g)', count: '개수', ingredient: '재료',
      bakerPct: '베이커스 %', baseG: '기준 g', calcG: '계산 g', total: '총 반죽량', totalPct: '합계',
      process: '공정 타임라인', start: '시작', pause: '일시정지', reset: '초기화', done: '완료',
      printSheet: '실습지 인쇄 (A4)', wake: '화면 꺼짐 방지', wakeOn: '화면 켜짐 유지 중',
      quiz: '자가진단 퀴즈', retryWrong: '오답만 다시 풀기', retryAll: '처음부터 다시',
      correct: '정답', wrong: '오답', score: '점수', feedback: '수업 피드백 남기기',
      explanation: '해설', concepts: '핵심 개념 정리', recipes: '레시피 모음', glossary: '용어사전',
      search: '전체 검색', searchPh: '검색어를 입력하세요 (예: 호화, 발효, 이스트)', noResult: '검색 결과가 없습니다.',
      notFound: '페이지를 찾을 수 없습니다.', loadError: '데이터를 불러오지 못했습니다.',
      fileHint: '파일을 직접 열면(file://) 작동하지 않습니다. GitHub Pages 주소나 로컬 서버로 여세요.',
      progress: '진도', timerEnd: '타이머 종료', kbd: '단축키', stepOf: '단계',
      untouched: '아직 시작하지 않음', currentStep: '현재 단계', noRecipe: '이 주차에는 배합표가 없습니다.',
      modeSaved: '화면 모드: ', autoMode: '자동 인식', min: '분', sec: '초', ox: 'OX', mc: '객관식',
      open: '열기', resultsFor: '검색 결과', items: '건', back: '돌아가기'
    },
    en: {
      siteTitle: 'Class Guide', siteSub: 'Food Science & Baking',
      navRecipes: 'Recipes', navGlossary: 'Glossary', navSearch: 'Search', navHome: 'Home',
      modePhone: 'Phone', modeTablet: 'Tablet', modeDesktop: 'Laptop/PC', modeAuto: 'Auto',
      pre: 'Before', in: 'During', post: 'After', all: 'View all',
      preSub: 'Preview', inSub: 'Practice', postSub: 'Review',
      thisWeek: "This week's class", goThisWeek: "Go to this week's class", courses: 'Courses',
      weeks: 'Weeks', week: 'Week', objectives: 'Learning objectives', summary: 'Key points in 3 lines',
      checklist: 'Supplies & hygiene checklist', preDone: 'Mark preview done', preDoneOn: 'Preview done ✓',
      inDone: 'Mark practice done', inDoneOn: 'Practice done ✓', postDone: 'Mark review done', postDoneOn: 'Review done ✓',
      calc: 'Formula calculator', byFlour: 'By flour', byPiece: 'Piece weight × count',
      flourG: 'Flour (g)', pieceG: 'Piece weight (g)', count: 'Count', ingredient: 'Ingredient',
      bakerPct: "Baker's %", baseG: 'Base g', calcG: 'Scaled g', total: 'Total dough', totalPct: 'Total',
      process: 'Process timeline', start: 'Start', pause: 'Pause', reset: 'Reset', done: 'Done',
      printSheet: 'Print lab sheet (A4)', wake: 'Keep screen on', wakeOn: 'Screen stays on',
      quiz: 'Self-check quiz', retryWrong: 'Retry wrong answers', retryAll: 'Start over',
      correct: 'Correct', wrong: 'Wrong', score: 'Score', feedback: 'Leave class feedback',
      explanation: 'Explanation', concepts: 'Key concepts', recipes: 'Recipes', glossary: 'Glossary',
      search: 'Search', searchPh: 'Type a keyword (e.g. gelatinization, yeast)', noResult: 'No results.',
      notFound: 'Page not found.', loadError: 'Could not load data.',
      fileHint: 'Opening the file directly (file://) does not work. Use the GitHub Pages URL or a local server.',
      progress: 'Progress', timerEnd: 'Timer finished', kbd: 'Shortcuts', stepOf: 'Step',
      untouched: 'Not started', currentStep: 'Current step', noRecipe: 'No formula for this week.',
      modeSaved: 'Screen mode: ', autoMode: 'Auto-detect', min: 'min', sec: 's', ox: 'True/False', mc: 'Multiple choice',
      open: 'Open', resultsFor: 'Results', items: '', back: 'Back'
    }
  };
  var lang = store.get('ui.lang', 'ko');
  function L(key) { return (I18N[lang] && I18N[lang][key]) || I18N.ko[key] || key; }
  // 데이터 값: "문자열" 또는 {"ko": "...", "en": "..."}
  function T(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    return v[lang] || v.ko || v.en || '';
  }

  /* ---------- 유틸 ---------- */
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function fmtNum(n) {
    if (!isFinite(n)) return '-';
    var r = n >= 100 ? Math.round(n) : Math.round(n * 10) / 10;
    return r.toLocaleString('ko-KR', { maximumFractionDigits: 1 });
  }
  function fmtTime(sec) {
    sec = Math.max(0, Math.round(sec));
    var h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
    var mm = (h ? String(m).padStart(2, '0') : m), ss = String(s).padStart(2, '0');
    return (h ? h + ':' : '') + mm + ':' + ss;
  }
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ---------- 데이터 ---------- */
  var DATA = { index: null, weeks: {} };
  function fetchJSON(url) {
    return fetch(url, { cache: 'no-cache' }).then(function (r) {
      if (!r.ok) throw new Error(url + ' ' + r.status);
      return r.json();
    });
  }
  function loadIndex() {
    if (DATA.index) return Promise.resolve(DATA.index);
    return fetchJSON('data/index.json').then(function (d) { DATA.index = d; return d; });
  }
  function findWeekMeta(id) {
    var out = null;
    (DATA.index.courses || []).forEach(function (c) {
      (c.weeks || []).forEach(function (w) { if (w.id === id) out = { course: c, week: w }; });
    });
    return out;
  }
  function loadWeek(id) {
    if (DATA.weeks[id]) return Promise.resolve(DATA.weeks[id]);
    var meta = findWeekMeta(id);
    if (!meta) return Promise.reject(new Error('unknown week ' + id));
    return fetchJSON('data/' + meta.week.file).then(function (d) { DATA.weeks[id] = d; return d; });
  }
  function loadAllWeeks() {
    var ids = [];
    DATA.index.courses.forEach(function (c) { c.weeks.forEach(function (w) { ids.push(w.id); }); });
    return Promise.all(ids.map(function (id) {
      return loadWeek(id).catch(function () { return null; });
    }));
  }

  /* ---------- 진도 ---------- */
  function getProg(id) { return store.get('prog.' + id, { pre: false, in: false, post: false }); }
  function setProg(id, stage, val) {
    var p = getProg(id); p[stage] = val; store.set('prog.' + id, p);
    renderSidebar();
  }
  function dotsHTML(id) {
    var p = getProg(id);
    return '<span class="dots" aria-label="' + esc(L('progress')) + '">' +
      ['pre', 'in', 'post'].map(function (s) {
        return '<span class="dot ' + s + (p[s] ? ' on' : '') + '" title="' + esc(L(s)) + (p[s] ? ' ✓' : '') + '"></span>';
      }).join('') + '</span>';
  }

  /* =========================================================
     화면 모드: 자동 인식 + 수동 선택
     ========================================================= */
  var MODES = ['phone', 'tablet', 'desktop'];
  function detectMode() {
    var w = window.innerWidth;
    var touch = (navigator.maxTouchPoints || 0) > 0 ||
      (window.matchMedia && window.matchMedia('(pointer: coarse)').matches);
    // iPadOS Safari는 데스크톱 UA로 보이므로 "Mac + 터치"를 iPad로 간주
    var iPadLike = /Macintosh/.test(navigator.userAgent) && (navigator.maxTouchPoints || 0) > 1;
    if (w <= 767) return 'phone';
    if (iPadLike) return 'tablet';
    if (w <= 1199) return 'tablet';
    if (touch && w <= 1366 && !(window.matchMedia && window.matchMedia('(pointer: fine)').matches)) return 'tablet';
    return 'desktop';
  }
  var manualMode = store.get('ui.mode', null);
  var currentMode = null;
  function applyMode() {
    var m = MODES.indexOf(manualMode) >= 0 ? manualMode : detectMode();
    var root = document.documentElement;
    MODES.forEach(function (x) { root.classList.remove('mode-' + x); });
    root.classList.add('mode-' + m);
    var changed = currentMode !== m;
    currentMode = m;
    $all('.mode-switch button').forEach(function (b) {
      var bm = b.getAttribute('data-mode');
      var on = bm === 'auto' ? !manualMode : bm === manualMode;
      // 자동일 때는 인식된 모드도 살짝 표시
      if (!manualMode && bm === m) on = true;
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    if (changed && route.name === 'week') renderRoute();
    if (changed) renderSidebar();
  }
  function setMode(m) {
    manualMode = m === 'auto' ? null : m;
    if (manualMode) store.set('ui.mode', manualMode); else store.del('ui.mode');
    applyMode();
    toast(L('modeSaved') + (manualMode ? L('mode' + m.charAt(0).toUpperCase() + m.slice(1)) : L('autoMode') + ' (' + L('mode' + currentMode.charAt(0).toUpperCase() + currentMode.slice(1)) + ')'));
  }

  /* ---------- 테마·언어 ---------- */
  function applyTheme() {
    var t = store.get('ui.theme', null);
    if (t) document.documentElement.setAttribute('data-theme', t);
    else document.documentElement.removeAttribute('data-theme');
    var dark = t === 'dark' || (!t && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    $('#themeBtn').textContent = dark ? '☀️' : '🌙';
  }
  function toggleTheme() {
    var t = store.get('ui.theme', null);
    var dark = t === 'dark' || (!t && window.matchMedia('(prefers-color-scheme: dark)').matches);
    store.set('ui.theme', dark ? 'light' : 'dark');
    applyTheme();
  }
  function applyLang() {
    document.documentElement.lang = lang;
    $all('[data-i18n]').forEach(function (el) { el.textContent = L(el.getAttribute('data-i18n')); });
    $('#langBtn').textContent = lang === 'ko' ? 'EN' : '한';
    document.title = L('siteTitle') + ' · ' + L('siteSub');
  }

  /* =========================================================
     라우팅: #/  #/course/<id>  #/week/<id>/<pre|in|post|all>
              #/recipes  #/glossary  #/search?q=
     ========================================================= */
  var route = { name: 'home' };
  function parseRoute() {
    var h = location.hash.replace(/^#\/?/, '');
    var q = '';
    var qi = h.indexOf('?');
    if (qi >= 0) { q = decodeURIComponent(h.slice(qi + 1).replace(/^q=/, '')); h = h.slice(0, qi); }
    var parts = h.split('/').filter(Boolean);
    if (!parts.length) return { name: 'home' };
    if (parts[0] === 'course') return { name: 'course', id: parts[1] };
    if (parts[0] === 'week') return { name: 'week', id: parts[1], stage: parts[2] || null };
    if (parts[0] === 'recipes') return { name: 'recipes' };
    if (parts[0] === 'glossary') return { name: 'glossary' };
    if (parts[0] === 'search') return { name: 'search', q: q };
    return { name: 'notfound' };
  }

  var main;
  function renderRoute() {
    stopAllTimers(false);
    route = parseRoute();
    $('#tabbar').hidden = route.name !== 'week';
    $all('.topnav a').forEach(function (a) {
      a.classList.toggle('active', a.getAttribute('href') === '#/' + route.name);
    });
    var p;
    if (route.name === 'home') p = renderHome();
    else if (route.name === 'course') p = renderCourse(route.id);
    else if (route.name === 'week') p = renderWeek(route.id, route.stage);
    else if (route.name === 'recipes') p = renderRecipes();
    else if (route.name === 'glossary') p = renderGlossary();
    else if (route.name === 'search') p = renderSearch(route.q);
    else { main.innerHTML = '<div class="card"><p>' + esc(L('notFound')) + '</p><a class="btn" href="#/">' + esc(L('navHome')) + '</a></div>'; p = Promise.resolve(); }
    return Promise.resolve(p).then(renderSidebar).catch(showError);
  }
  function showError(err) {
    console.error(err);
    main.innerHTML = '<div class="card"><h2>' + esc(L('loadError')) + '</h2><p class="muted small">' + esc(err && err.message) + '</p>' +
      (location.protocol === 'file:' ? '<p class="notice">' + esc(L('fileHint')) + '</p>' : '') + '</div>';
  }

  /* ---------- 사이드바 (노트북·PC) ---------- */
  function renderSidebar() {
    var sb = $('#sidebar');
    if (!DATA.index || currentMode !== 'desktop') { sb.innerHTML = ''; return; }
    var html = '<ul><li><a href="#/"' + (route.name === 'home' ? ' class="active"' : '') + '>🏠 ' + esc(L('navHome')) + '</a></li></ul>';
    DATA.index.courses.forEach(function (c) {
      html += '<h3><a href="#/course/' + esc(c.id) + '" style="padding:0;display:inline">' + esc(T(c.title)) + '</a></h3><ul>';
      c.weeks.forEach(function (w) {
        var active = route.name === 'week' && route.id === w.id;
        html += '<li><a href="#/week/' + esc(w.id) + '"' + (active ? ' class="active" aria-current="page"' : '') + '>' +
          '<span class="week-no">' + esc(w.week) + L('week') + '</span><span>' + esc(T(w.title)) + '</span>' + dotsHTML(w.id) + '</a></li>';
      });
      html += '</ul>';
    });
    html += '<ul style="margin-top:16px"><li><a href="#/recipes">🥖 ' + esc(L('recipes')) + '</a></li>' +
      '<li><a href="#/glossary">📖 ' + esc(L('glossary')) + '</a></li><li><a href="#/search">🔎 ' + esc(L('search')) + '</a></li></ul>' +
      '<p class="kbd-hint" style="margin:16px 8px">' + esc(L('kbd')) + ': <kbd>1</kbd><kbd>2</kbd><kbd>3</kbd> ' + esc(L('pre')) + '/' + esc(L('in')) + '/' + esc(L('post')) + ', <kbd>4</kbd> ' + esc(L('all')) + ', <kbd>P</kbd> ' + esc(L('printSheet')) + '</p>';
    sb.innerHTML = html;
  }

  /* ---------- 홈 ---------- */
  function thisWeek() {
    var idx = DATA.index, id = idx.currentWeek;
    if (id && findWeekMeta(id)) return findWeekMeta(id);
    // 지정이 없으면 학기 시작일 기준으로 계산
    if (idx.semesterStart) {
      var start = new Date(idx.semesterStart + 'T00:00:00');
      var n = Math.floor((Date.now() - start) / (7 * 864e5)) + 1;
      var hit = null;
      idx.courses.forEach(function (c) { c.weeks.forEach(function (w) { if (!hit && w.week === n) hit = { course: c, week: w }; }); });
      if (hit) return hit;
    }
    var first = idx.courses[0];
    return first && first.weeks[0] ? { course: first, week: first.weeks[0] } : null;
  }
  function renderHome() {
    return loadIndex().then(function (idx) {
      var tw = thisWeek();
      var html = '<section class="hero"><h1>' + esc(T(idx.siteTitle) || L('siteTitle')) + '</h1>' +
        '<p>' + esc(T(idx.intro)) + '</p>';
      if (tw) {
        html += '<p class="small" style="opacity:.9;margin-bottom:6px">' + esc(L('thisWeek')) + ' · ' + esc(T(tw.course.title)) + '</p>' +
          '<a class="btn" href="#/week/' + esc(tw.week.id) + '">▶ ' + esc(tw.week.week) + L('week') + ' ' + esc(T(tw.week.title)) + '</a>';
      }
      html += '</section>';

      html += '<section class="card"><h2>' + esc(L('modeAuto')) + ' / ' + esc(L('modePhone')) + ' · ' + esc(L('modeTablet')) + ' · ' + esc(L('modeDesktop')) + '</h2>' +
        '<p class="muted small">' + (lang === 'ko'
          ? '처음 접속하면 기기에 맞는 화면이 자동으로 선택됩니다. 다른 화면이 편하면 아래 버튼으로 바꾸세요. 선택은 다음 접속 때도 유지됩니다.'
          : 'The layout is picked for your device on first visit. Choose another below; your choice is remembered.') + '</p>' +
        '<div class="btn-row">' + ['phone', 'tablet', 'desktop', 'auto'].map(function (m) {
          var icon = { phone: '📱', tablet: '📲', desktop: '💻', auto: '🔄' }[m];
          var lbl = L('mode' + m.charAt(0).toUpperCase() + m.slice(1));
          var on = m === 'auto' ? !manualMode : manualMode === m;
          return '<button type="button" class="btn' + (on ? ' primary' : '') + '" data-setmode="' + m + '">' + icon + ' ' + esc(lbl) + '</button>';
        }).join('') + '</div></section>';

      html += '<h2>' + esc(L('courses')) + '</h2><div class="grid">';
      idx.courses.forEach(function (c) {
        html += '<article class="card course-card"><a class="title" href="#/course/' + esc(c.id) + '">' + esc(c.icon || '📘') + ' ' + esc(T(c.title)) + '</a>' +
          '<p class="muted small">' + esc(T(c.desc)) + '</p><ul class="week-list">';
        c.weeks.forEach(function (w) {
          html += '<li><a href="#/week/' + esc(w.id) + '"><span class="week-no">' + esc(w.week) + L('week') + '</span><span>' + esc(T(w.title)) + '</span>' + dotsHTML(w.id) + '</a></li>';
        });
        html += '</ul></article>';
      });
      html += '</div>';
      main.innerHTML = html;
      $all('[data-setmode]', main).forEach(function (b) {
        b.addEventListener('click', function () { setMode(b.getAttribute('data-setmode')); renderHome(); });
      });
    });
  }

  /* ---------- 교과목 ---------- */
  function renderCourse(id) {
    return loadIndex().then(function (idx) {
      var c = idx.courses.filter(function (x) { return x.id === id; })[0];
      if (!c) { main.innerHTML = '<div class="card">' + esc(L('notFound')) + '</div>'; return; }
      var html = '<div class="crumbs"><a href="#/">' + esc(L('navHome')) + '</a> › ' + esc(T(c.title)) + '</div>' +
        '<h1>' + esc(c.icon || '📘') + ' ' + esc(T(c.title)) + '</h1><p class="muted">' + esc(T(c.desc)) + '</p>' +
        '<p class="small muted">' + dotsHTML('__legend__').replace(/ on/g, '') + ' ' +
        '<span style="color:var(--pre)">● ' + esc(L('pre')) + '</span> · <span style="color:var(--in)">● ' + esc(L('in')) + '</span> · <span style="color:var(--post)">● ' + esc(L('post')) + '</span></p>' +
        '<div class="card"><ul class="week-list">';
      c.weeks.forEach(function (w) {
        html += '<li><a href="#/week/' + esc(w.id) + '"><span class="week-no">' + esc(w.week) + L('week') + '</span><span>' + esc(T(w.title)) +
          (w.date ? ' <span class="badge">' + esc(w.date) + '</span>' : '') + '</span>' + dotsHTML(w.id) + '</a></li>';
      });
      html += '</ul></div>';
      main.innerHTML = html;
    });
  }

  /* =========================================================
     주차 학습 페이지 (수업 전 → 중 → 후)
     ========================================================= */
  var weekState = { id: null, stage: 'pre' };
  function renderWeek(id, stage) {
    return loadIndex().then(function () { return loadWeek(id); }).then(function (w) {
      var meta = findWeekMeta(id);
      var stages = ['pre', 'in', 'post'];
      if (!stage) stage = store.get('lastStage.' + id, 'pre');
      if (stage === 'all' && currentMode !== 'desktop') stage = 'pre';
      if (stages.indexOf(stage) < 0 && stage !== 'all') stage = 'pre';
      store.set('lastStage.' + id, stage);
      weekState = { id: id, stage: stage, data: w };

      var prog = getProg(id);
      var html = '<div class="crumbs"><a href="#/">' + esc(L('navHome')) + '</a> › <a href="#/course/' + esc(meta.course.id) + '">' + esc(T(meta.course.title)) + '</a> › ' + esc(meta.week.week) + L('week') + '</div>' +
        '<header class="week-head"><h1>' + esc(meta.week.week) + L('week') + '. ' + esc(T(w.title)) + '</h1>' +
        '<div class="meta">' + (w.date ? '<span class="badge">📅 ' + esc(w.date) + '</span>' : '') +
        (w.place ? '<span class="badge">📍 ' + esc(T(w.place)) + '</span>' : '') + dotsHTML(id) + '</div>' +
        (w.notice ? '<p class="notice" style="margin-top:10px">' + esc(T(w.notice)) + '</p>' : '') +
        '<div class="print-head"><strong>' + esc(T(meta.course.title)) + ' · ' + esc(meta.week.week) + L('week') + ' — ' + esc(T(w.title)) + '</strong>' +
        ' &nbsp; 이름: __________ 학번: __________ 날짜: ________</div></header>';

      // 탭 (휴대폰은 하단 탭바 사용)
      html += '<div class="stage-tabs" role="tablist">' + stages.map(function (s) {
        return '<button type="button" role="tab" class="stage-tab" data-stage="' + s + '" aria-selected="' + (stage === s) + '">' +
          esc(L(s)) + ' <span class="muted small">· ' + esc(L(s + 'Sub')) + '</span>' + (prog[s] ? ' <span class="check">✓</span>' : '') + '</button>';
      }).join('') +
        (currentMode === 'desktop' ? '<button type="button" role="tab" class="stage-tab" data-stage="all" aria-selected="' + (stage === 'all') + '">▦ ' + esc(L('all')) + '</button>' : '') +
        '</div>';

      if (stage === 'all') {
        html += '<div class="panels-all">' + panelPre(w, id) + panelIn(w, id) + panelPost(w, id) + '</div>';
      } else {
        html += stage === 'pre' ? panelPre(w, id) : stage === 'in' ? panelIn(w, id) : panelPost(w, id);
      }
      main.innerHTML = html;

      // 하단 탭바 (휴대폰)
      var tb = $('#tabbar');
      tb.innerHTML = stages.map(function (s) {
        var ico = { pre: '📘', in: '🔥', post: '✅' }[s];
        return '<button type="button" role="tab" data-stage="' + s + '" aria-selected="' + (stage === s) + '"><span class="ico">' + ico + '</span>' + esc(L(s)) + (prog[s] ? ' ✓' : '') + '</button>';
      }).join('');
      $all('[data-stage]', tb).concat($all('.stage-tab', main)).forEach(function (b) {
        b.addEventListener('click', function () { goStage(b.getAttribute('data-stage')); });
      });

      bindPre(w, id);
      bindIn(w, id);
      bindPost(w, id);
      main.focus({ preventScroll: true });
    });
  }
  function goStage(s) {
    location.hash = '#/week/' + weekState.id + '/' + s;
    window.scrollTo(0, 0);
  }
  function stageHead(s) {
    return '<h2 class="stage-title"><span class="pill">' + esc(L(s)) + '</span> ' + esc(L(s + 'Sub')) + '</h2>';
  }
  function doneBtn(id, s) {
    var on = getProg(id)[s];
    return '<button type="button" class="btn ' + (on ? 'done' : 'primary') + ' no-print" data-done="' + s + '">' + esc(L(s + (on ? 'DoneOn' : 'Done'))) + '</button>';
  }
  function bindDone(id) {
    $all('[data-done]', main).forEach(function (b) {
      if (b._bound) return; b._bound = true;
      b.addEventListener('click', function () {
        var s = b.getAttribute('data-done');
        var v = !getProg(id)[s];
        setProg(id, s, v);
        if (v) toast(L(s + 'DoneOn'));
        renderWeek(id, weekState.stage);
      });
    });
  }

  /* ----- ① 수업 전 ----- */
  function panelPre(w, id) {
    var pre = w.pre || {};
    var checks = store.get('chk.' + id, {});
    var h = '<section class="stage-panel" data-stage="pre">' + stageHead('pre');
    if (pre.objectives && pre.objectives.length) {
      h += '<div class="card"><h3>🎯 ' + esc(L('objectives')) + '</h3><ol class="objectives">' +
        pre.objectives.slice(0, 3).map(function (o) { return '<li>' + esc(T(o)) + '</li>'; }).join('') + '</ol></div>';
    }
    if (pre.summary && pre.summary.length) {
      h += '<div class="card"><h3>📝 ' + esc(L('summary')) + '</h3><ul class="summary">' +
        pre.summary.slice(0, 3).map(function (o) { return '<li>' + esc(T(o)) + '</li>'; }).join('') + '</ul></div>';
    }
    if (pre.checklist && pre.checklist.length) {
      h += '<div class="card"><h3>🧺 ' + esc(L('checklist')) + '</h3><ul class="checklist">' +
        pre.checklist.map(function (c, i) {
          var key = 'pre' + i;
          return '<li><label><input type="checkbox" data-chk="' + key + '"' + (checks[key] ? ' checked' : '') + '>' +
            '<span>' + (c.category ? '<span class="cat">' + esc(T(c.category)) + '</span>' : '') + esc(T(c.item || c)) + '</span></label></li>';
        }).join('') + '</ul></div>';
    }
    if (pre.links && pre.links.length) {
      h += '<div class="card"><h3>🔗 ' + (lang === 'ko' ? '예습 자료' : 'Preview materials') + '</h3><ul>' +
        pre.links.map(function (l) { return '<li><a href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(T(l.title)) + '</a></li>'; }).join('') + '</ul></div>';
    }
    h += '<div class="btn-row">' + doneBtn(id, 'pre') +
      '<button type="button" class="btn no-print" data-next="in">' + esc(L('in')) + ' →</button></div></section>';
    return h;
  }
  function bindPre(w, id) {
    $all('[data-chk]', main).forEach(function (cb) {
      cb.addEventListener('change', function () {
        var c = store.get('chk.' + id, {}); c[cb.getAttribute('data-chk')] = cb.checked; store.set('chk.' + id, c);
      });
    });
    $all('[data-next]', main).forEach(function (b) {
      b.addEventListener('click', function () { goStage(b.getAttribute('data-next')); });
    });
    bindDone(id);
  }

  /* ----- ② 수업 중 ----- */
  function panelIn(w, id) {
    var inn = w.in || {};
    var h = '<section class="stage-panel" data-stage="in">' + stageHead('in');
    h += '<div class="btn-row no-print" style="margin-top:0;margin-bottom:12px">' +
      ((inn.recipe || inn.process) ? '<button type="button" class="btn" data-print>🖨️ ' + esc(L('printSheet')) + '</button>' : '') +
      ('wakeLock' in navigator ? '<button type="button" class="btn wake-only" data-wake>🔆 ' + esc(L('wake')) + '</button>' : '') +
      '</div>';

    var left = '', right = '';
    if (inn.recipe) left += recipeHTML(inn.recipe, id);
    if (inn.process && inn.process.length) right += processHTML(inn.process, id);
    if (left || right) {
      h += '<div class="in-split"><div class="split-left">' + left + '</div><div class="split-right">' + right + '</div></div>';
    }
    if (inn.concepts && inn.concepts.length) h += conceptsHTML(inn.concepts);
    h += '<div class="btn-row">' + doneBtn(id, 'in') +
      '<button type="button" class="btn no-print" data-next="post">' + esc(L('post')) + ' →</button></div></section>';
    return h;
  }

  // 배합표 계산기
  function recipeHTML(r, id) {
    var st = store.get('calc.' + id, null) || {
      mode: r.defaultMode || 'flour',
      flour: r.baseFlour || 1000,
      piece: r.pieceWeight || 500,
      count: r.pieceCount || 1
    };
    var h = '<div class="card recipe-card"><h3>⚖️ ' + esc(L('calc')) + (r.name ? ' — ' + esc(T(r.name)) : '') + '</h3>' +
      '<div class="calc-controls"><div class="seg" role="group">' +
      '<button type="button" data-cmode="flour" aria-pressed="' + (st.mode === 'flour') + '">' + esc(L('byFlour')) + '</button>' +
      '<button type="button" data-cmode="piece" aria-pressed="' + (st.mode === 'piece') + '">' + esc(L('byPiece')) + '</button></div>' +
      '<label class="field" data-show="flour"' + (st.mode === 'flour' ? '' : ' hidden') + '>' + esc(L('flourG')) +
      '<input type="number" inputmode="decimal" min="0" step="10" data-cin="flour" value="' + esc(st.flour) + '"></label>' +
      '<label class="field" data-show="piece"' + (st.mode === 'piece' ? '' : ' hidden') + '>' + esc(L('pieceG')) +
      '<input type="number" inputmode="decimal" min="0" step="10" data-cin="piece" value="' + esc(st.piece) + '"></label>' +
      '<label class="field" data-show="piece"' + (st.mode === 'piece' ? '' : ' hidden') + '>' + esc(L('count')) +
      '<input type="number" inputmode="numeric" min="1" step="1" data-cin="count" value="' + esc(st.count) + '"></label>' +
      '</div><table class="recipe"><thead><tr><th>' + esc(L('ingredient')) + '</th><th class="num">' + esc(L('bakerPct')) + '</th>' +
      '<th class="num">' + esc(L('baseG')) + '</th><th class="num">' + esc(L('calcG')) + '</th></tr></thead><tbody>';
    r.ingredients.forEach(function (ing, i) {
      h += '<tr><td class="name">' + esc(T(ing.name)) + (ing.note ? ' <span class="muted small">(' + esc(T(ing.note)) + ')</span>' : '') + '</td>' +
        '<td class="num pct" data-label="' + esc(L('bakerPct')) + '">' + fmtNum(ing.percent) + '%</td>' +
        '<td class="num base">' + (ing.grams !== undefined ? fmtNum(ing.grams) : '-') + '</td>' +
        '<td class="num g" data-ing="' + i + '">-</td></tr>';
    });
    h += '</tbody><tfoot><tr><td class="name">' + esc(L('total')) + '</td><td class="num pct" data-label="' + esc(L('totalPct')) + '" data-totalpct>-</td><td class="num base"></td><td class="num g" data-total>-</td></tr></tfoot></table>' +
      (r.note ? '<p class="recipe-note">💡 ' + esc(T(r.note)) + '</p>' : '') + '</div>';
    return h;
  }
  function calcRecipe(r, id) {
    var card = $('.recipe-card', main);
    if (!card) return;
    var st = store.get('calc.' + id, null) || { mode: r.defaultMode || 'flour', flour: r.baseFlour || 1000, piece: r.pieceWeight || 500, count: r.pieceCount || 1 };
    var sumPct = r.ingredients.reduce(function (a, b) { return a + (Number(b.percent) || 0); }, 0);
    var flour = st.mode === 'piece'
      ? (Number(st.piece) * Number(st.count)) / (sumPct / 100)
      : Number(st.flour);
    var total = 0;
    r.ingredients.forEach(function (ing, i) {
      var g = flour * (Number(ing.percent) || 0) / 100;
      total += g;
      var cell = $('[data-ing="' + i + '"]', card);
      if (cell) cell.textContent = fmtNum(g) + ' g';
    });
    $('[data-total]', card).textContent = fmtNum(total) + ' g';
    $('[data-totalpct]', card).textContent = fmtNum(sumPct) + '%';
  }

  // 공정 타임라인 + 타이머
  function processHTML(steps, id) {
    var done = store.get('steps.' + id, {});
    var cur = steps.findIndex(function (s, i) { return !done[i]; });
    var h = '<div class="card process-card"><h3>⏱️ ' + esc(L('process')) + '</h3><ol class="timeline">';
    steps.forEach(function (s, i) {
      var meta = [];
      if (s.temp) meta.push('🌡️ ' + esc(T(s.temp)));
      if (s.humidity) meta.push('💧 ' + esc(T(s.humidity)));
      if (s.time) meta.push('⏲️ ' + esc(T(s.time)));
      h += '<li class="step' + (done[i] ? ' done' : '') + (i === cur ? ' current' : '') + '" data-step="' + i + '">' +
        '<span class="step-num">' + (i + 1) + '</span><span class="step-name">' + esc(T(s.name)) + (i === cur ? ' <span class="badge">' + esc(L('currentStep')) + '</span>' : '') + '</span>' +
        (meta.length ? '<div class="step-meta">' + meta.map(function (m) { return '<span class="chip">' + m + '</span>'; }).join('') + '</div>' : '') +
        (s.point ? '<p class="step-point">💡 ' + esc(T(s.point)) + '</p>' : '') +
        (s.image ? '<img class="step-img" loading="lazy" src="' + esc(s.image) + '" alt="' + esc(T(s.name)) + '">' : '') +
        '<div class="step-actions"><label><input type="checkbox" class="step-check" data-stepchk="' + i + '"' + (done[i] ? ' checked' : '') + '> ' + esc(L('done')) + '</label>' +
        (s.timerMin ? timerHTML(id, i, s.timerMin) : '') + '</div></li>';
    });
    h += '</ol></div>';
    return h;
  }
  function timerHTML(id, i, min) {
    return '<span class="timer" data-timer="' + i + '" data-total="' + Math.round(min * 60) + '">' +
      '<span class="timer-display">' + fmtTime(min * 60) + '</span>' +
      '<button type="button" data-t="toggle" aria-label="' + esc(L('start')) + '">▶</button>' +
      '<button type="button" data-t="reset" aria-label="' + esc(L('reset')) + '">↺</button></span>';
  }

  // 타이머: 종료 시각을 저장해 화면을 다시 그려도 이어짐
  var TIMERS = {}; // key -> {end, remain, running}
  var tickHandle = null;
  function tKey(id, i) { return id + '#' + i; }
  function loadTimers() { TIMERS = store.get('timers', {}); }
  function saveTimers() { store.set('timers', TIMERS); }
  function timerRemain(t, total) {
    if (!t) return total;
    if (t.running) return Math.max(0, (t.end - Date.now()) / 1000);
    return t.remain !== undefined ? t.remain : total;
  }
  function paintTimers() {
    $all('.timer', main).forEach(function (el) {
      var i = el.getAttribute('data-timer');
      var total = Number(el.getAttribute('data-total'));
      var key = tKey(weekState.id, i);
      var t = TIMERS[key];
      var rem = timerRemain(t, total);
      $('.timer-display', el).textContent = fmtTime(rem);
      var running = t && t.running && rem > 0;
      var finished = t && (t.finished || (t.running && rem <= 0));
      el.classList.toggle('running', !!running);
      el.classList.toggle('finished', !!finished);
      $('[data-t="toggle"]', el).textContent = running ? '⏸' : '▶';
      $('[data-t="toggle"]', el).setAttribute('aria-label', running ? L('pause') : L('start'));
    });
  }
  function tick() {
    var changed = false;
    Object.keys(TIMERS).forEach(function (k) {
      var t = TIMERS[k];
      if (t.running && t.end <= Date.now()) {
        t.running = false; t.remain = 0; t.finished = true; changed = true;
        alarm(t.label || '');
      }
    });
    if (changed) saveTimers();
    paintTimers();
  }
  function ensureTick() { if (!tickHandle) tickHandle = setInterval(tick, 500); }
  function stopAllTimers() { /* 화면 전환 시에도 타이머는 계속 진행 (저장된 종료 시각 기준) */ }

  var audioCtx = null;
  function beep() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      var t0 = audioCtx.currentTime;
      for (var n = 0; n < 3; n++) {
        var o = audioCtx.createOscillator(), g = audioCtx.createGain();
        o.type = 'sine'; o.frequency.value = 880;
        g.gain.setValueAtTime(0.0001, t0 + n * 0.5);
        g.gain.exponentialRampToValueAtTime(0.4, t0 + n * 0.5 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t0 + n * 0.5 + 0.35);
        o.connect(g); g.connect(audioCtx.destination);
        o.start(t0 + n * 0.5); o.stop(t0 + n * 0.5 + 0.4);
      }
    } catch (e) {}
  }
  function alarm(label) {
    beep();
    if (navigator.vibrate) navigator.vibrate([300, 150, 300, 150, 300]);
    toast('⏰ ' + L('timerEnd') + (label ? ': ' + label : ''));
    try {
      if ('Notification' in window && Notification.permission === 'granted' && document.hidden) {
        new Notification(L('timerEnd'), { body: label });
      }
    } catch (e) {}
  }

  var wakeLock = null;
  function toggleWake(btn) {
    if (wakeLock) { wakeLock.release(); wakeLock = null; btn.textContent = '🔆 ' + L('wake'); return; }
    navigator.wakeLock.request('screen').then(function (wl) {
      wakeLock = wl; btn.textContent = '🔆 ' + L('wakeOn') + ' ✓';
      wl.addEventListener('release', function () { if (wakeLock === wl) { wakeLock = null; btn.textContent = '🔆 ' + L('wake'); } });
    }).catch(function (e) { toast(e.message); });
  }

  function bindIn(w, id) {
    var inn = w.in || {};
    if (inn.recipe) {
      var r = inn.recipe;
      var getSt = function () { return store.get('calc.' + id, null) || { mode: r.defaultMode || 'flour', flour: r.baseFlour || 1000, piece: r.pieceWeight || 500, count: r.pieceCount || 1 }; };
      $all('[data-cmode]', main).forEach(function (b) {
        b.addEventListener('click', function () {
          var st = getSt(); st.mode = b.getAttribute('data-cmode'); store.set('calc.' + id, st);
          $all('[data-cmode]', main).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          $all('[data-show]', main).forEach(function (f) { f.hidden = f.getAttribute('data-show') !== st.mode; });
          calcRecipe(r, id);
        });
      });
      $all('[data-cin]', main).forEach(function (inp) {
        inp.addEventListener('input', function () {
          var st = getSt(); st[inp.getAttribute('data-cin')] = Number(inp.value) || 0; store.set('calc.' + id, st);
          calcRecipe(r, id);
        });
      });
      calcRecipe(r, id);
    }
    if (inn.process) {
      $all('[data-stepchk]', main).forEach(function (cb) {
        cb.addEventListener('change', function () {
          var d = store.get('steps.' + id, {}); d[cb.getAttribute('data-stepchk')] = cb.checked; store.set('steps.' + id, d);
          var all = inn.process.every(function (s, i) { return d[i]; });
          if (all && !getProg(id).in) { setProg(id, 'in', true); toast(L('inDoneOn')); }
          renderWeek(id, weekState.stage);
        });
      });
      $all('.timer', main).forEach(function (el) {
        var i = el.getAttribute('data-timer');
        var total = Number(el.getAttribute('data-total'));
        var key = tKey(id, i);
        var label = T(inn.process[i].name);
        $('[data-t="toggle"]', el).addEventListener('click', function () {
          if (audioCtx === null) { try { audioCtx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) {} }
          if ('Notification' in window && Notification.permission === 'default') { try { Notification.requestPermission(); } catch (e) {} }
          var t = TIMERS[key];
          if (t && t.running) {
            t.remain = Math.max(0, (t.end - Date.now()) / 1000); t.running = false;
          } else {
            var rem = timerRemain(t, total);
            if (rem <= 0) rem = total;
            TIMERS[key] = { running: true, end: Date.now() + rem * 1000, label: label };
          }
          saveTimers(); paintTimers(); ensureTick();
        });
        $('[data-t="reset"]', el).addEventListener('click', function () {
          delete TIMERS[key]; saveTimers(); paintTimers();
        });
      });
      paintTimers(); ensureTick();
    }
    if (inn.concepts && window.Diagrams) {
      var cb = $('.concept-block', main);
      if (cb) window.Diagrams.bind(cb, inn.concepts);
      $all('[data-jump]', main).forEach(function (a) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var t = document.getElementById(a.getAttribute('data-jump'));
          if (t) t.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      });
    }
    $all('[data-print]', main).forEach(function (b) { b.addEventListener('click', printSheet); });
    $all('[data-wake]', main).forEach(function (b) { b.addEventListener('click', function () { toggleWake(b); }); });
  }
  function printSheet() {
    if (weekState.stage !== 'in' && weekState.stage !== 'all') {
      goStage('in');
      setTimeout(function () { window.print(); }, 400);
    } else window.print();
  }

  // 개념 블록 (이론 수업용): table / points / compare
  function conceptsHTML(blocks) {
    var toc = blocks.filter(function (b) { return b.type === 'heading'; });
    return '<div class="concept-block">' +
      (toc.length > 2 ? '<nav class="card toc no-print"><h3>📚 ' + esc(L('concepts')) + '</h3><ol>' + blocks.map(function (b, i) {
        return b.type === 'heading' ? '<li><a href="#" data-jump="cb' + i + '">' + esc(T(b.title)) + '</a></li>' : '';
      }).join('') + '</ol></nav>' : '<h3 style="margin-top:8px">📚 ' + esc(L('concepts')) + '</h3>') +
      blocks.map(function (b, idx) {
      if (b.type === 'heading') {
        return '<h3 class="concept-heading" id="cb' + idx + '">' + esc(T(b.title)) + '</h3>';
      }
      var h = '<div class="card">' + (b.title ? '<h3>' + esc(T(b.title)) + '</h3>' : '');
      if (b.lead) h += '<p class="lead">' + esc(T(b.lead)) + '</p>';
      if (window.Diagrams && window.Diagrams.has(b.type)) {
        h += window.Diagrams.render(b, idx);
      } else if (b.type === 'table') {
        h += '<div class="table-wrap"><table class="concept"><thead><tr>' + b.columns.map(function (c) { return '<th>' + esc(T(c)) + '</th>'; }).join('') + '</tr></thead><tbody>' +
          b.rows.map(function (r) { return '<tr>' + r.map(function (c, ci) { return ci === 0 ? '<th scope="row">' + esc(T(c)) + '</th>' : '<td>' + esc(T(c)) + '</td>'; }).join('') + '</tr>'; }).join('') +
          '</tbody></table></div>';
      } else if (b.type === 'points') {
        h += '<ul class="points">' + b.items.map(function (i) { return '<li>' + esc(T(i)) + '</li>'; }).join('') + '</ul>';
      }
      if (b.note) h += '<p class="recipe-note">💡 ' + esc(T(b.note)) + '</p>';
      if (b.source) h += '<p class="small muted">' + esc(T(b.source)) + '</p>';
      return h + '</div>';
    }).join('') + '</div>';
  }

  /* ----- ③ 수업 후 ----- */
  function quizState(id) { return store.get('quiz.' + id, { answers: {}, only: null }); }
  function panelPost(w, id) {
    var post = w.post || {};
    var qs = post.quiz || [];
    var st = quizState(id);
    var only = st.only; // 오답만 다시 풀기 시 문항 번호 배열
    var h = '<section class="stage-panel" data-stage="post">' + stageHead('post');
    if (qs.length) {
      var answered = Object.keys(st.answers).length;
      var right = qs.filter(function (q, i) { return st.answers[i] !== undefined && String(st.answers[i]) === String(q.answer); }).length;
      h += '<div class="card"><h3>🧠 ' + esc(L('quiz')) + '</h3>';
      h += '<p class="score" aria-live="polite">' + esc(L('score')) + ': ' + right + ' / ' + qs.length +
        (answered < qs.length ? ' <span class="muted small">(' + answered + '/' + qs.length + ')</span>' : '') + '</p>';
      qs.forEach(function (q, i) {
        if (only && only.indexOf(i) < 0) return;
        var a = st.answers[i];
        var has = a !== undefined;
        var ok = has && String(a) === String(q.answer);
        var isOX = q.type === 'ox';
        var opts = isOX ? [{ v: 'O', t: 'O' }, { v: 'X', t: 'X' }] : q.options.map(function (o, oi) { return { v: oi, t: T(o) }; });
        h += '<div class="quiz-q' + (has ? (ok ? ' correct' : ' wrong') : '') + '" data-q="' + i + '">' +
          '<div class="q">' + (i + 1) + '. <span class="badge">' + esc(isOX ? L('ox') : L('mc')) + '</span> ' + esc(T(q.question)) + '</div>' +
          '<div class="quiz-opts' + (isOX ? ' ox' : '') + '">' + opts.map(function (o, oi) {
            var cls = '';
            if (has && String(o.v) === String(q.answer)) cls = ' is-answer';
            else if (has && String(o.v) === String(a)) cls = ' is-picked-wrong';
            return '<button type="button" class="quiz-opt' + cls + '" data-qa="' + esc(o.v) + '"' + (has ? ' disabled' : '') + '>' +
              (isOX ? '' : ['①', '②', '③', '④', '⑤'][oi] + ' ') + esc(o.t) + '</button>';
          }).join('') + '</div>' +
          (has ? '<div class="quiz-exp"><strong>' + (ok ? '⭕ ' + esc(L('correct')) : '❌ ' + esc(L('wrong'))) + '</strong> — ' + esc(L('explanation')) + ': ' + esc(T(q.explanation)) + '</div>' : '') +
          '</div>';
      });
      var wrongIdx = qs.map(function (q, i) { return i; }).filter(function (i) { return st.answers[i] !== undefined && String(st.answers[i]) !== String(qs[i].answer); });
      h += '<div class="btn-row">' +
        (wrongIdx.length && answered === qs.length || (only && wrongIdx.length) ? '<button type="button" class="btn primary" data-retry="wrong">↻ ' + esc(L('retryWrong')) + ' (' + wrongIdx.length + ')</button>' : '') +
        (answered ? '<button type="button" class="btn" data-retry="all">' + esc(L('retryAll')) + '</button>' : '') +
        '</div></div>';
    }
    var fb = post.feedbackUrl || (DATA.index && DATA.index.feedbackUrl);
    if (fb) h += '<div class="card"><h3>💬 ' + esc(L('feedback')) + '</h3><a class="btn" href="' + esc(fb) + '" target="_blank" rel="noopener">' + esc(L('feedback')) + ' ↗</a></div>';
    if (post.review && post.review.length) {
      h += '<div class="card"><h3>📌 ' + (lang === 'ko' ? '복습 포인트' : 'Review points') + '</h3><ul class="points">' +
        post.review.map(function (r) { return '<li>' + esc(T(r)) + '</li>'; }).join('') + '</ul></div>';
    }
    h += '<div class="btn-row">' + doneBtn(id, 'post') + '</div></section>';
    return h;
  }
  function bindPost(w, id) {
    var qs = (w.post && w.post.quiz) || [];
    $all('.quiz-q', main).forEach(function (qe) {
      var i = Number(qe.getAttribute('data-q'));
      $all('[data-qa]', qe).forEach(function (b) {
        b.addEventListener('click', function () {
          var st = quizState(id);
          var v = b.getAttribute('data-qa');
          st.answers[i] = qs[i].type === 'ox' ? v : Number(v);
          var all = qs.every(function (q, k) { return st.answers[k] !== undefined; });
          if (st.only && st.only.every(function (k) { return st.answers[k] !== undefined; })) {
            // 오답 다시 풀기 라운드 끝
          }
          store.set('quiz.' + id, st);
          if (all) {
            var right = qs.filter(function (q, k) { return String(st.answers[k]) === String(q.answer); }).length;
            if (right === qs.length && !getProg(id).post) { setProg(id, 'post', true); toast('🎉 ' + L('postDoneOn')); }
          }
          var y = window.scrollY;
          renderWeek(id, weekState.stage).then(function () { window.scrollTo(0, y); });
        });
      });
    });
    $all('[data-retry]', main).forEach(function (b) {
      b.addEventListener('click', function () {
        var st = quizState(id);
        if (b.getAttribute('data-retry') === 'wrong') {
          var wrong = qs.map(function (q, i) { return i; }).filter(function (i) { return st.answers[i] !== undefined && String(st.answers[i]) !== String(qs[i].answer); });
          wrong.forEach(function (i) { delete st.answers[i]; });
          st.only = wrong;
        } else {
          st = { answers: {}, only: null };
        }
        store.set('quiz.' + id, st);
        renderWeek(id, weekState.stage);
      });
    });
    bindDone(id);
  }

  /* ---------- 레시피 모음 ---------- */
  function renderRecipes() {
    return loadIndex().then(loadAllWeeks).then(function () {
      var html = '<h1>🥖 ' + esc(L('recipes')) + '</h1><div class="grid">';
      var n = 0;
      DATA.index.courses.forEach(function (c) {
        c.weeks.forEach(function (w) {
          var d = DATA.weeks[w.id];
          if (!d || !d.in || !d.in.recipe) return;
          n++;
          var r = d.in.recipe;
          html += '<article class="card"><h3>' + esc(T(r.name || d.title)) + '</h3><p class="small muted">' + esc(T(c.title)) + ' · ' + esc(w.week) + L('week') + '</p>' +
            '<table class="concept"><tbody>' + r.ingredients.map(function (i) { return '<tr><th scope="row">' + esc(T(i.name)) + '</th><td>' + fmtNum(i.percent) + '%</td></tr>'; }).join('') + '</tbody></table>' +
            '<div class="btn-row"><a class="btn primary" href="#/week/' + esc(w.id) + '/in">' + esc(L('calc')) + ' →</a></div></article>';
        });
      });
      if (!n) html += '<p class="muted">' + esc(L('noRecipe')) + '</p>';
      main.innerHTML = html + '</div>';
    });
  }

  /* ---------- 용어사전 ---------- */
  function allTerms() {
    var map = {};
    DATA.index.courses.forEach(function (c) {
      c.weeks.forEach(function (w) {
        var d = DATA.weeks[w.id];
        if (!d || !d.glossary) return;
        d.glossary.forEach(function (g) {
          var k = T(g.ko) || g.ko;
          if (!map[k]) map[k] = { ko: g.ko, en: g.en, def: g.def, from: [] };
          map[k].from.push({ id: w.id, label: T(c.title) + ' ' + w.week + L('week') });
        });
      });
    });
    return Object.keys(map).sort(function (a, b) { return a.localeCompare(b, 'ko'); }).map(function (k) { return map[k]; });
  }
  function renderGlossary() {
    return loadIndex().then(loadAllWeeks).then(function () {
      var terms = allTerms();
      var html = '<h1>📖 ' + esc(L('glossary')) + ' <span class="badge">' + terms.length + '</span></h1>' +
        '<input class="search-box" type="search" id="gfilter" placeholder="' + esc(L('searchPh')) + '" aria-label="' + esc(L('search')) + '">' +
        '<dl class="card" id="glist" style="margin-top:12px">' + terms.map(function (t) {
          return '<div class="glossary-item" data-text="' + esc((t.ko + ' ' + t.en + ' ' + T(t.def)).toLowerCase()) + '"><dt>' + esc(lang === 'en' ? t.en : t.ko) +
            '<span class="en">' + esc(lang === 'en' ? t.ko : t.en) + '</span></dt><dd>' + esc(T(t.def)) +
            ' <span class="small">' + t.from.map(function (f) { return '<a href="#/week/' + esc(f.id) + '">' + esc(f.label) + '</a>'; }).join(' · ') + '</span></dd></div>';
        }).join('') + '</dl>';
      main.innerHTML = html;
      $('#gfilter').addEventListener('input', function (e) {
        var q = e.target.value.trim().toLowerCase();
        $all('.glossary-item', main).forEach(function (it) { it.hidden = q && it.getAttribute('data-text').indexOf(q) < 0; });
      });
    });
  }

  /* ---------- 전체 검색 ---------- */
  function flatten(v, out) {
    if (v === null || v === undefined) return out;
    if (typeof v === 'string' || typeof v === 'number') { out.push(String(v)); return out; }
    if (Array.isArray(v)) { v.forEach(function (x) { flatten(x, out); }); return out; }
    if (typeof v === 'object') Object.keys(v).forEach(function (k) { if (k !== 'url' && k !== 'image' && k !== 'file') flatten(v[k], out); });
    return out;
  }
  function highlight(text, q) {
    var e = esc(text);
    if (!q) return e;
    var qe = esc(q).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return e.replace(new RegExp(qe, 'gi'), function (m) { return '<mark>' + m + '</mark>'; });
  }
  function renderSearch(q) {
    return loadIndex().then(loadAllWeeks).then(function () {
      var html = '<h1>🔎 ' + esc(L('search')) + '</h1><form id="sform" role="search"><input class="search-box" type="search" name="q" value="' + esc(q || '') + '" placeholder="' + esc(L('searchPh')) + '" aria-label="' + esc(L('search')) + '" autofocus></form><div id="sres" style="margin-top:12px"></div>';
      main.innerHTML = html;
      var run = function (qq) {
        qq = (qq || '').trim();
        var box = $('#sres');
        if (!qq) { box.innerHTML = ''; return; }
        var low = qq.toLowerCase(), res = [];
        DATA.index.courses.forEach(function (c) {
          c.weeks.forEach(function (w) {
            var d = DATA.weeks[w.id];
            if (!d) return;
            var hits = flatten(d, []).filter(function (s) { return s.toLowerCase().indexOf(low) >= 0; });
            if (hits.length) res.push({ c: c, w: w, d: d, hits: hits });
          });
        });
        box.innerHTML = res.length ? '<p class="muted small">' + esc(L('resultsFor')) + ': ' + res.length + esc(L('items')) + '</p><div class="card">' + res.map(function (r) {
          return '<div class="result"><a href="#/week/' + esc(r.w.id) + '"><strong>' + esc(T(r.c.title)) + ' ' + esc(r.w.week) + L('week') + ' · ' + esc(T(r.d.title)) + '</strong></a>' +
            '<ul class="small">' + r.hits.slice(0, 4).map(function (s) { return '<li>' + highlight(s.length > 140 ? s.slice(0, 140) + '…' : s, qq) + '</li>'; }).join('') + '</ul></div>';
        }).join('') + '</div>' : '<p class="muted">' + esc(L('noResult')) + '</p>';
      };
      run(q);
      var inp = $('#sform input');
      inp.addEventListener('input', function () { run(inp.value); });
      $('#sform').addEventListener('submit', function (e) { e.preventDefault(); history.replaceState(null, '', '#/search?q=' + encodeURIComponent(inp.value)); run(inp.value); });
    });
  }

  /* ---------- 키보드 단축키 (노트북·PC) ---------- */
  function onKey(e) {
    if (currentMode !== 'desktop' || route.name !== 'week') return;
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    var map = { '1': 'pre', '2': 'in', '3': 'post', '4': 'all' };
    if (map[e.key]) { e.preventDefault(); goStage(map[e.key]); }
    else if (e.key === 'p' || e.key === 'P') { e.preventDefault(); printSheet(); }
  }

  /* ---------- 시작 ---------- */
  function init() {
    main = $('#main');
    loadTimers();
    applyTheme();
    applyLang();
    applyMode();
    $all('.mode-switch button').forEach(function (b) {
      b.addEventListener('click', function () {
        setMode(b.getAttribute('data-mode'));
        if (route.name === 'home') renderHome();
      });
    });
    $('#themeBtn').addEventListener('click', toggleTheme);
    $('#langBtn').addEventListener('click', function () {
      lang = lang === 'ko' ? 'en' : 'ko'; store.set('ui.lang', lang); applyLang(); renderRoute();
    });
    // 크기 변화(회전 포함)는 중간 값이 잡힐 수 있어 짧게·길게 두 번 다시 판정
    var rt, rt2;
    function reDetect() {
      clearTimeout(rt); clearTimeout(rt2);
      rt = setTimeout(function () { if (!manualMode) applyMode(); }, 150);
      rt2 = setTimeout(function () { if (!manualMode) applyMode(); }, 700);
    }
    window.addEventListener('resize', reDetect);
    window.addEventListener('orientationchange', reDetect);
    window.addEventListener('hashchange', renderRoute);
    document.addEventListener('keydown', onKey);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && wakeLock === null) { var b = $('[data-wake]'); if (b) b.textContent = '🔆 ' + L('wake'); }
    });
    if (Object.keys(TIMERS).some(function (k) { return TIMERS[k].running; })) ensureTick();
    loadIndex().then(function () { applyMode(); return renderRoute(); }).catch(showError);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
