/* =========================================================
   화학구조·식 시각화 엔진 (의존성 없음, SVG 직접 생성)
   JSON의 in.concepts[] 블록 중 아래 type을 그림으로 그림:
     equation    반응식 (예: 광합성)
     fischer     피셔 투영식 (쇄상구조) + D/L 거울상 전환 + 차이 강조
     isomers     부제탄소 수 → 입체이성체 2ⁿ 슬라이더
     haworth     하스(Haworth) 고리구조 + α/β 전환 + 변선광 게이지
     disaccharide 이당류 결합 + 환원성 표시 + 가수분해 애니메이션
     chain       전분·섬유소 사슬 + 효소(α·β·글루코아밀라아제) 시뮬레이션
     helix       아밀로오스 나선 + 요오드 반응
     flow        단계 흐름도 (호화·노화·호정화 등) + 단계별 설명
     compare     좌우 비교 카드 (그림 포함 가능)
     bars        막대그래프 (함량 비교 등)
   ========================================================= */
(function () {
  'use strict';

  var LANG = function () { return document.documentElement.lang === 'en' ? 'en' : 'ko'; };
  function T(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    return v[LANG()] || v.ko || v.en || '';
  }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  var uid = 0;
  function nid(p) { uid += 1; return (p || 'd') + uid; }
  function ko(k, e) { return LANG() === 'en' ? e : k; }

  // 화학식 텍스트: 숫자 아래첨자는 이미 유니코드(₂ 등)로 쓰는 것을 권장
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" text-anchor="' + (o.anchor || 'middle') + '" dominant-baseline="central"' +
      ' class="' + (o.cls || '') + '"' + (o.size ? ' font-size="' + o.size + '"' : '') + '>' + esc(s) + '</text>';
  }
  function isOH(s) { return /OH/.test(s || '') && !/CH₂OH|CH2OH/.test(s); }

  /* ---------------- equation ---------------- */
  function equation(b) {
    function side(arr) {
      return arr.map(function (t, i) {
        return (i ? '<span class="eq-plus">+</span>' : '') +
          '<span class="eq-term' + (t.highlight ? ' hl' : '') + '"><span class="eq-f">' + esc(t.f) + '</span>' +
          (t.label ? '<span class="eq-l">' + esc(T(t.label)) + '</span>' : '') + '</span>';
      }).join('');
    }
    return '<div class="eq" role="img" aria-label="' + esc(T(b.alt) || '') + '">' + side(b.left) +
      '<span class="eq-arrow"><span class="eq-cond">' + esc(T(b.above)) + '</span><span class="eq-line"></span><span class="eq-cond">' + esc(T(b.below)) + '</span></span>' +
      side(b.right) + '</div>';
  }

  /* ---------------- fischer ---------------- */
  // item: {name, mirrorName, top, bottom, rows:[["H","OH"] | "C=O"], compare:true}
  function fischerSVG(item, opts) {
    var rows = item.rows, rh = 36, top = 26, w = 180, cx = 90;
    var n = rows.length, h = top + rh * (n + 1) + 22;
    var ref = opts.refIndex; // D/L 기준 탄소 (마지막 부제탄소)
    var s = '<svg viewBox="0 0 ' + w + ' ' + h + '" class="fischer" role="img" aria-label="' + esc(T(item.name)) + '">';
    var cnum = 1;
    // 위
    s += txt(cx, top, item.top, { cls: 'grp strong' });
    s += '<text x="' + (cx + 30) + '" y="' + (top - 8) + '" class="cnum">' + (cnum++) + '</text>';
    for (var i = 0; i < n; i++) {
      var y = top + rh * (i + 1);
      s += '<line x1="' + cx + '" y1="' + (y - rh + 11) + '" x2="' + cx + '" y2="' + (y - 11) + '" class="bond"/>';
      var r = rows[i];
      if (i === ref) s += '<rect x="6" y="' + (y - 15) + '" width="' + (w - 12) + '" height="30" rx="8" class="refband"/>';
      if (typeof r === 'string') {
        s += txt(cx, y, r, { cls: 'grp' });
      } else {
        var diffL = opts.diff && opts.diff[i] ? ' diff' : '';
        if (diffL) s += '<rect x="10" y="' + (y - 13) + '" width="' + (w - 20) + '" height="26" rx="6" class="diffband"/>';
        s += txt(cx, y, 'C', { cls: 'grp' });
        s += '<text x="' + (cx + 8) + '" y="' + (y - 9) + '" class="star">*</text>';
        s += '<line x1="' + (cx - 34) + '" y1="' + y + '" x2="' + (cx - 9) + '" y2="' + y + '" class="bond"/>';
        s += '<line x1="' + (cx + 9) + '" y1="' + y + '" x2="' + (cx + 34) + '" y2="' + y + '" class="bond"/>';
        s += txt(cx - 38, y, r[0], { anchor: 'end', cls: 'grp' + (isOH(r[0]) ? ' oh' : '') });
        s += txt(cx + 38, y, r[1], { anchor: 'start', cls: 'grp' + (isOH(r[1]) ? ' oh' : '') });
      }
      s += '<text x="' + (cx + 14) + '" y="' + (y + 15) + '" class="cnum">' + (cnum++) + '</text>';
    }
    var yb = top + rh * (n + 1);
    s += '<line x1="' + cx + '" y1="' + (yb - rh + 11) + '" x2="' + cx + '" y2="' + (yb - 11) + '" class="bond"/>';
    s += txt(cx, yb, item.bottom, { cls: 'grp strong' });
    s += '<text x="' + (cx + 36) + '" y="' + (yb - 8) + '" class="cnum">' + cnum + '</text>';
    return s + '</svg>';
  }
  function fischer(b) {
    var id = nid('fi');
    var html = '<div class="dg-fischer" id="' + id + '">';
    if (b.mirror) {
      html += '<div class="dg-tools"><button type="button" class="dg-btn" data-act="mirror" aria-pressed="false">🪞 ' +
        esc(ko('거울에 비추기 (D ↔ L)', 'Mirror (D ↔ L)')) + '</button></div>';
    }
    html += '<div class="fi-row">';
    var base = b.items[0];
    b.items.forEach(function (it, k) {
      var chiral = it.rows.map(function (r, i) { return typeof r === 'string' ? -1 : i; }).filter(function (i) { return i >= 0; });
      var ref = b.showRef === false ? -1 : chiral[chiral.length - 1];
      var diff = null;
      if (b.compare && k > 0) {
        diff = it.rows.map(function (r, i) {
          var o = base.rows[i];
          return typeof r !== 'string' && typeof o !== 'string' && o && (r[0] !== o[0] || r[1] !== o[1]);
        });
      }
      html += '<figure class="fi-item" data-k="' + k + '">' + fischerSVG(it, { refIndex: ref, diff: diff }) +
        '<figcaption><strong class="fi-name">' + esc(T(it.name)) + '</strong>' +
        (it.caption ? '<span class="small muted">' + esc(T(it.caption)) + '</span>' : '') + '</figcaption></figure>';
    });
    html += '</div><p class="dg-legend small">' +
      '<span class="lg refband-c"></span> ' + esc(ko('D/L 판별 기준 탄소 (카르보닐기에서 가장 먼 부제탄소)', 'Reference carbon for D/L (chiral C farthest from C=O)')) +
      ' &nbsp; <span class="lg oh-c"></span> -OH &nbsp; <b>*</b> ' + esc(ko('부제탄소', 'chiral carbon')) +
      (b.compare ? ' &nbsp; <span class="lg diff-c"></span> ' + esc(ko('첫 번째 당과 다른 위치', 'differs from the first sugar')) : '') + '</p></div>';
    return html;
  }
  function bindFischer(root, b) {
    var btn = root.querySelector('[data-act="mirror"]');
    if (!btn) return;
    var mirrored = false;
    btn.addEventListener('click', function () {
      mirrored = !mirrored;
      btn.setAttribute('aria-pressed', String(mirrored));
      var row = root.querySelector('.fi-row');
      row.innerHTML = '';
      b.items.forEach(function (it, k) {
        var m = mirrored ? {
          name: it.mirrorName || it.name, top: it.top, bottom: it.bottom,
          rows: it.rows.map(function (r) { return typeof r === 'string' ? r : [r[1], r[0]]; })
        } : it;
        var chiral = m.rows.map(function (r, i) { return typeof r === 'string' ? -1 : i; }).filter(function (i) { return i >= 0; });
        var fig = document.createElement('figure');
        fig.className = 'fi-item flip-in';
        fig.innerHTML = fischerSVG(m, { refIndex: chiral[chiral.length - 1] }) +
          '<figcaption><strong class="fi-name">' + esc(T(m.name)) + '</strong>' +
          (mirrored ? '<span class="small muted">' + esc(ko('모든 -OH 좌우가 바뀜 → 거울상 이성체', 'every -OH swapped → enantiomer')) + '</span>' : (it.caption ? '<span class="small muted">' + esc(T(it.caption)) + '</span>' : '')) + '</figcaption>';
        row.appendChild(fig);
      });
    });
  }

  /* ---------------- isomers (2ⁿ) ---------------- */
  function isomers(b) {
    var id = nid('is');
    return '<div class="dg-iso" id="' + id + '"><label class="iso-ctl">' + esc(ko('부제탄소 수 n', 'Chiral carbons n')) +
      ' <input type="range" min="1" max="' + (b.max || 4) + '" value="' + (b.start || 4) + '" step="1"> <output class="iso-n"></output></label>' +
      '<div class="iso-eq"></div><div class="iso-grid" aria-hidden="true"></div><p class="iso-ex small"></p></div>';
  }
  function bindIsomers(root, b) {
    var inp = root.querySelector('input'), ex = b.examples || {};
    function upd() {
      var n = Number(inp.value), c = Math.pow(2, n);
      root.querySelector('.iso-n').textContent = n;
      root.querySelector('.iso-eq').innerHTML = '2<sup>' + n + '</sup> = <strong>' + c + '</strong>' + esc(ko('개', '')) +
        ' <span class="small muted">(D ' + c / 2 + ' + L ' + c / 2 + ')</span>';
      var g = '';
      for (var i = 0; i < c; i++) g += '<span class="iso-cell ' + (i < c / 2 ? 'd' : 'l') + '">' + (i < c / 2 ? 'D' : 'L') + '</span>';
      root.querySelector('.iso-grid').innerHTML = g;
      root.querySelector('.iso-ex').textContent = T(ex[n]) || '';
    }
    inp.addEventListener('input', upd); upd();
  }

  /* ---------------- haworth ---------------- */
  var RING = {
    pyranose: [[232, 112], [188, 146], [112, 146], [68, 112], [108, 80], [192, 80]],
    furanose: [[226, 112], [190, 150], [110, 150], [74, 112], [150, 78]]
  };
  // ring: [{c:"1", up:"H", down:"OH", anomeric:true}, ..., {o:true}]
  function haworthSVG(b, anomer) {
    var pts = RING[b.ring === 'furanose' ? 'furanose' : 'pyranose'];
    var atoms = b.atoms;
    var s = '<svg viewBox="0 0 300 220" class="haworth" role="img" aria-label="' + esc(T(b.name)) + '">';
    var poly = pts.map(function (p) { return p.join(','); }).join(' ');
    s += '<polygon points="' + poly + '" class="ring-fill"/>';
    // 테두리: 앞쪽 모서리는 굵게
    for (var i = 0; i < pts.length; i++) {
      var a = pts[i], c = pts[(i + 1) % pts.length];
      var front = a[1] >= 110 && c[1] >= 110;
      s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + c[0] + '" y2="' + c[1] + '" class="ring-edge' + (front ? ' front' : '') + '"/>';
    }
    atoms.forEach(function (at, k) {
      var p = pts[k];
      if (at.o) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="11" class="o-bg"/>' + txt(p[0], p[1], 'O', { cls: 'grp strong' });
        return;
      }
      var up = at.up, down = at.down;
      if (at.anomeric && anomer && b.anomers && b.anomers[anomer]) { up = b.anomers[anomer].up; down = b.anomers[anomer].down; }
      var dx = p[0] > 210 ? 10 : p[0] < 90 ? -10 : 0;
      s += '<text x="' + (p[0] + (p[0] > 150 ? -14 : 14)) + '" y="' + (p[1] + (p[1] > 110 ? -10 : 12)) + '" class="cnum" text-anchor="middle">' + esc(at.c) + '</text>';
      if (up) {
        s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + (p[0] + dx) + '" y2="' + (p[1] - 34) + '" class="bond"/>';
        s += txt(p[0] + dx, p[1] - 46, up, { cls: 'grp' + (isOH(up) ? ' oh' : '') + (at.anomeric && isOH(up) ? ' glyco' : '') });
        if (at.anomeric && isOH(up)) s += '<circle cx="' + (p[0] + dx) + '" cy="' + (p[1] - 46) + '" r="17" class="glyco-ring"/>';
      }
      if (down) {
        s += '<line x1="' + p[0] + '" y1="' + p[1] + '" x2="' + (p[0] + dx) + '" y2="' + (p[1] + 34) + '" class="bond"/>';
        s += txt(p[0] + dx, p[1] + 46, down, { cls: 'grp' + (isOH(down) ? ' oh' : '') + (at.anomeric && isOH(down) ? ' glyco' : '') });
        if (at.anomeric && isOH(down)) s += '<circle cx="' + (p[0] + dx) + '" cy="' + (p[1] + 46) + '" r="17" class="glyco-ring"/>';
      }
    });
    return s + '</svg>';
  }
  function haworth(b) {
    var id = nid('hw'), an = b.anomers ? (b.start || 'alpha') : null;
    var h = '<div class="dg-haworth" id="' + id + '">';
    if (b.anomers) {
      h += '<div class="dg-tools" role="group">' + ['alpha', 'beta'].map(function (k) {
        return '<button type="button" class="dg-btn" data-an="' + k + '" aria-pressed="' + (k === an) + '">' + (k === 'alpha' ? 'α' : 'β') + ' ' + esc(ko('형', '-form')) + '</button>';
      }).join('') + (b.mutarotation ? '<button type="button" class="dg-btn accent" data-act="dissolve">💧 ' + esc(ko('물에 녹이기 (변선광)', 'Dissolve (mutarotation)')) + '</button>' : '') + '</div>';
    }
    h += '<div class="hw-wrap"><div class="hw-svg">' + haworthSVG(b, an) + '</div><div class="hw-info">' +
      '<strong class="hw-name">' + esc(T(b.name)) + '</strong><p class="hw-desc small"></p>' +
      (b.mutarotation ? gaugeHTML(b) : '') + '</div></div>' +
      '<p class="dg-legend small"><span class="lg glyco-c"></span> ' + esc(ko('글리코시드성 -OH (환원성의 원인, 반응성 큼)', 'Glycosidic -OH (reducing, reactive)')) +
      ' &nbsp; ' + esc(ko('굵은 선 = 앞쪽(보는 사람 쪽)', 'Bold edge = toward viewer')) + '</p></div>';
    return h;
  }
  function gaugeHTML(b) {
    var m = b.mutarotation; // {alpha:112, beta:19, eq:52, max:120}
    var max = m.max || 120;
    var tick = function (v, lbl) { return '<span class="gz-tick" style="left:' + (v / max * 100) + '%"><i></i><em>' + esc(lbl) + '</em></span>'; };
    return '<div class="gauge" data-max="' + max + '"><div class="gz-label small">' + esc(ko('선광도 [α]D', 'Specific rotation [α]D')) + ': <strong class="gz-val">+' + m.alpha + '°</strong></div>' +
      '<div class="gz-bar"><span class="gz-needle" style="left:' + (m.alpha / max * 100) + '%"></span>' +
      tick(m.beta, 'β +' + m.beta + '°') + tick(m.eq, ko('평형', 'eq.') + ' +' + m.eq + '°') + tick(m.alpha, 'α +' + m.alpha + '°') + '</div>' +
      '<div class="gz-mix small muted"></div></div>';
  }
  function bindHaworth(root, b) {
    if (!b.anomers) { root.querySelector('.hw-desc').textContent = T(b.desc); return; }
    var svgBox = root.querySelector('.hw-svg'), desc = root.querySelector('.hw-desc');
    var cur = b.start || 'alpha', anim = null;
    function show(k) {
      cur = k;
      svgBox.innerHTML = haworthSVG(b, k);
      svgBox.firstChild.classList.add('flip-in');
      root.querySelectorAll('[data-an]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-an') === k)); });
      desc.textContent = T(b.anomers[k].desc);
      if (b.mutarotation && !anim) setNeedle(b.mutarotation[k], '');
    }
    function setNeedle(v, mix) {
      var g = root.querySelector('.gauge'); if (!g) return;
      var max = Number(g.getAttribute('data-max'));
      g.querySelector('.gz-needle').style.left = (v / max * 100) + '%';
      g.querySelector('.gz-val').textContent = '+' + Math.round(v) + '°';
      g.querySelector('.gz-mix').textContent = mix;
    }
    root.querySelectorAll('[data-an]').forEach(function (x) { x.addEventListener('click', function () { if (anim) { clearInterval(anim); anim = null; } show(x.getAttribute('data-an')); }); });
    var dis = root.querySelector('[data-act="dissolve"]');
    if (dis) dis.addEventListener('click', function () {
      var m = b.mutarotation; if (anim) clearInterval(anim);
      show('alpha');
      var t = 0, steps = 40, toggle = 0;
      var ra = m.ratio || { alpha: 38, beta: 62 };
      anim = setInterval(function () {
        t++;
        var k = t / steps, ease = 1 - Math.pow(1 - k, 3);
        var v = m.alpha + (m.eq - m.alpha) * ease;
        var a = Math.round(100 + (ra.alpha - 100) * ease);
        setNeedle(v, 'α ' + a + '% : β ' + (100 - a) + '%');
        if (t % 6 === 0) { toggle = 1 - toggle; svgBox.innerHTML = haworthSVG(b, toggle ? 'beta' : 'alpha'); }
        if (t >= steps) {
          clearInterval(anim); anim = null;
          svgBox.innerHTML = haworthSVG(b, 'beta');
          desc.textContent = T(m.desc) || '';
          setNeedle(m.eq, ko('평형: α ' + ra.alpha + '% : β ' + ra.beta + '% → 더 이상 변하지 않음', 'Equilibrium α ' + ra.alpha + '% : β ' + ra.beta + '%'));
        }
      }, 90);
    });
    show(cur);
  }

  /* ---------------- disaccharide ---------------- */
  function ringShape(cx, cy, kind, fill) {
    var pts = kind === 'furanose'
      ? [[0, -30], [30, -8], [19, 26], [-19, 26], [-30, -8]]
      : [[-34, 0], [-17, -28], [17, -28], [34, 0], [17, 28], [-17, 28]];
    return '<polygon points="' + pts.map(function (p) { return (cx + p[0]) + ',' + (cy + p[1]); }).join(' ') + '" class="ds-ring ' + (fill || '') + '"/>';
  }
  function disaccharide(b) {
    var id = nid('ds');
    var red = !!b.reducing;
    var s = '<svg viewBox="0 0 360 150" class="ds-svg" role="img" aria-label="' + esc(T(b.name)) + '">';
    s += '<g class="ds-left">' + ringShape(90, 75, b.left.ring, 'a') + txt(90, 75, T(b.left.short || b.left.name), { cls: 'ds-lbl' }) + '</g>';
    s += '<g class="ds-right">' + ringShape(270, 75, b.right.ring, 'b') + txt(270, 75, T(b.right.short || b.right.name), { cls: 'ds-lbl' });
    if (red) {
      s += '<line x1="304" y1="75" x2="326" y2="75" class="bond"/>' + '<circle cx="342" cy="75" r="15" class="glyco-ring"/>' + txt(342, 75, 'OH', { cls: 'grp oh glyco', size: 13 });
    }
    s += '</g>';
    s += '<g class="ds-bond"><line x1="124" y1="75" x2="166" y2="75" class="bond thick"/><line x1="194" y1="75" x2="236" y2="75" class="bond thick"/>' +
      '<circle cx="180" cy="75" r="12" class="o-bg"/>' + txt(180, 75, 'O', { cls: 'grp strong' }) +
      txt(180, 108, b.bond, { cls: 'bondlbl' }) + '</g>';
    s += '<g class="ds-water">' + txt(180, 75, '+ H₂O', { cls: 'water' }) + '</g>';
    s += '</svg>';
    return '<div class="dg-ds" id="' + id + '"><div class="ds-head"><strong>' + esc(T(b.name)) + '</strong> ' +
      '<span class="tag ' + (red ? 'tag-ok' : 'tag-no') + '">' + esc(red ? ko('환원당', 'reducing') : ko('비환원당', 'non-reducing')) + '</span></div>' +
      s + '<p class="small ds-parts">' + esc(T(b.left.name)) + ' + ' + esc(T(b.right.name)) + ' · ' + esc(b.bond) + '</p>' +
      (b.note ? '<p class="small muted">' + esc(T(b.note)) + '</p>' : '') +
      '<div class="dg-tools"><button type="button" class="dg-btn" data-act="hydro" aria-pressed="false">✂️ ' + esc(ko('가수분해', 'Hydrolyze')) + '</button></div></div>';
  }
  function bindDisaccharide(root) {
    var btn = root.querySelector('[data-act="hydro"]');
    btn.addEventListener('click', function () {
      var on = !root.classList.contains('split');
      root.classList.toggle('split', on);
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? '🔗 ' + ko('다시 결합 (축합)', 'Condense') : '✂️ ' + ko('가수분해', 'Hydrolyze');
    });
  }

  /* ---------------- chain (전분·섬유소) ---------------- */
  // b: {units:14, branch:{at:7, units:5}, bond:"α-1,4", flip:false, enzymes:["alpha","beta","gluco"]}
  function buildGraph(b) {
    var sp = 30, y = 150, x0 = 30, nodes = [], edges = [];
    var n = b.units || 12;
    for (var i = 0; i < n; i++) nodes.push({ x: x0 + i * sp, y: y, main: true, i: i, flip: b.flip && i % 2 === 1 });
    var br = b.branch, brIds = [];
    if (br) {
      var bx = nodes[br.at].x;
      for (var j = 0; j < br.units; j++) {
        nodes.push({ x: bx - (j + 1) * sp * 0.82 + 8, y: y - (j + 1) * sp * 0.62 - 6, branch: true, j: j });
        brIds.push(nodes.length - 1);
      }
    }
    for (var k = 0; k < n - 1; k++) edges.push({ a: k, b: k + 1, t: '14' });
    if (br) {
      edges.push({ a: br.at, b: brIds[0], t: '16' });
      for (var m = 0; m < brIds.length - 1; m++) edges.push({ a: brIds[m], b: brIds[m + 1], t: '14' });
    }
    edges.forEach(function (e, ix) { e.id = ix; });
    return { nodes: nodes, edges: edges, brIds: brIds, n: n, br: br };
  }
  function chainSVG(g, b, cut) {
    cut = cut || {};
    var comp = components(g, cut);
    var w = Math.max(g.nodes[g.n - 1].x + 60, 300);
    var s = '<svg viewBox="0 0 ' + w + ' 200" class="chain-svg" role="img" aria-label="' + esc(T(b.title || '')) + '">';
    g.edges.forEach(function (e) {
      var A = g.nodes[e.a], B = g.nodes[e.b];
      var isCut = cut[e.id];
      s += '<line x1="' + A.x + '" y1="' + A.y + '" x2="' + B.x + '" y2="' + B.y + '" class="cbond ' + (e.t === '16' ? 'b16' : 'b14') + (isCut ? ' cut' : '') + '"/>';
      if (isCut) s += txt((A.x + B.x) / 2, (A.y + B.y) / 2 - 12, '✂', { cls: 'scissor', size: 14 });
    });
    g.nodes.forEach(function (nd, i) {
      var cls = comp.cls[i] || '';
      s += '<g class="unit ' + cls + '"><polygon points="' + hex(nd.x, nd.y, 11) + '"/>' +
        '<circle cx="' + nd.x + '" cy="' + (nd.y + (nd.flip ? 7 : -7)) + '" r="2.4" class="omark"/></g>';
    });
    // 말단 표시
    var first = g.nodes[0], last = g.nodes[g.n - 1];
    s += txt(first.x, first.y + 30, ko('비환원 말단', 'non-reducing end'), { cls: 'endlbl', size: 11 });
    s += txt(last.x, last.y + 30, ko('환원 말단', 'reducing end'), { cls: 'endlbl red', size: 11 });
    if (g.brIds.length) {
      var tip = g.nodes[g.brIds[g.brIds.length - 1]];
      s += txt(tip.x, tip.y - 22, ko('비환원 말단', 'non-reducing end'), { cls: 'endlbl', size: 11 });
      var bp = g.nodes[g.br.at];
      s += txt(bp.x + 6, bp.y - 34, 'α-1,6', { cls: 'b16lbl', size: 12, anchor: 'start' });
    }
    s += txt(g.nodes[1].x + 15, first.y + 48, b.bond || 'α-1,4', { cls: 'b14lbl', size: 12 });
    return s + '</svg>';
  }
  function hex(cx, cy, r) {
    var p = [];
    for (var i = 0; i < 6; i++) { var a = Math.PI / 3 * i + Math.PI / 6; p.push((cx + r * Math.cos(a)).toFixed(1) + ',' + (cy + r * Math.sin(a)).toFixed(1)); }
    return p.join(' ');
  }
  function components(g, cut) {
    var parent = g.nodes.map(function (_, i) { return i; });
    function f(x) { return parent[x] === x ? x : (parent[x] = f(parent[x])); }
    g.edges.forEach(function (e) { if (!cut[e.id]) parent[f(e.a)] = f(e.b); });
    var groups = {};
    g.nodes.forEach(function (_, i) { var r = f(i); (groups[r] = groups[r] || []).push(i); });
    var cls = {}, counts = { glu: 0, mal: 0, dex: 0, lim: 0 };
    var anyCut = Object.keys(cut).length > 0;
    Object.keys(groups).forEach(function (r) {
      var mem = groups[r], c;
      var hasBranch = g.br && mem.indexOf(g.br.at) >= 0 && g.brIds.length && mem.indexOf(g.brIds[0]) >= 0;
      if (!anyCut) c = '';
      else if (mem.length === 1) { c = 'glu'; counts.glu++; }
      else if (mem.length === 2) { c = 'mal'; counts.mal++; }
      else if (hasBranch) { c = 'lim'; counts.lim++; }
      else { c = 'dex'; counts.dex++; }
      mem.forEach(function (i) { cls[i] = c; });
    });
    return { cls: cls, counts: counts };
  }
  function enzymeCuts(g, kind) {
    var seq = [], E = g.edges;
    function edgeBetween(a, b) { return E.filter(function (e) { return (e.a === a && e.b === b) || (e.a === b && e.b === a); })[0]; }
    if (kind === 'alpha') {
      // 내부 α-1,4 결합을 무작위로 절단, 분지점 주변(α-1,6 인접)은 못 자름
      var near = {};
      if (g.br) { near[g.br.at] = 1; near[g.brIds[0]] = 1; }
      var cand = E.filter(function (e) { return e.t === '14' && !near[e.a] && !near[e.b]; });
      var pick = [], used = {};
      var order = [2, 9, 5, 0, 7, 11, 3, 13, 1, 6, 10, 4, 8, 12];
      order.forEach(function (k) {
        var e = cand[k % cand.length];
        if (e && !used[e.id] && pick.length < Math.max(3, Math.floor(cand.length / 2.6))) {
          if (!used[e.id - 1] && !used[e.id + 1]) { used[e.id] = 1; pick.push(e.id); }
        }
      });
      seq = pick;
    } else if (kind === 'beta') {
      // 비환원 말단에서 맥아당(2개) 단위로 절단, 분지점 앞에서 멈춤
      var stopMain = g.br ? g.br.at - 2 : g.n - 2;
      for (var i = 1; i + 1 <= stopMain; i += 2) { var e1 = edgeBetween(i, i + 1); if (e1) seq.push(e1.id); }
      if (g.br) {
        var ids = g.brIds, L = ids.length;
        for (var k2 = L - 2; k2 - 1 >= 1; k2 -= 2) { var e2 = edgeBetween(ids[k2], ids[k2 - 1]); if (e2) seq.push(e2.id); }
      }
    } else if (kind === 'gluco') {
      // 말단부터 포도당 1개씩, α-1,6도 절단
      for (var a = 0; a < g.n - 1; a++) seq.push(edgeBetween(a, a + 1).id);
      if (g.br) {
        for (var q = g.brIds.length - 1; q >= 1; q--) seq.push(edgeBetween(g.brIds[q], g.brIds[q - 1]).id);
        seq.push(edgeBetween(g.br.at, g.brIds[0]).id);
      }
    }
    return seq;
  }
  var ENZ = {
    alpha: { ko: 'α-아밀라아제', en: 'α-amylase', dko: '안쪽 α-1,4 결합을 무작위로 끊음 → 덱스트린·맥아당·포도당. α-1,6 근처는 못 끊어 한계 덱스트린이 남음 (액화효소)', den: 'Cuts internal α-1,4 bonds at random → dextrins. Cannot cut α-1,6 (liquefying enzyme).' },
    beta: { ko: 'β-아밀라아제', en: 'β-amylase', dko: '비환원 말단부터 2개씩(맥아당) 잘라냄. 가지(α-1,6) 앞에서 멈춰 β-한계 덱스트린이 남음 (당화효소)', den: 'Removes maltose units from non-reducing ends; stops before branch points (saccharifying enzyme).' },
    gluco: { ko: '글루코아밀라아제', en: 'glucoamylase', dko: '말단부터 포도당 1개씩 잘라냄. α-1,6 결합도 끊음 → 거의 전부 포도당', den: 'Removes single glucose units from the end, including α-1,6 → glucose.' }
  };
  function chain(b) {
    var id = nid('ch');
    var h = '<div class="dg-chain" id="' + id + '">';
    if (b.enzymes && b.enzymes.length) {
      h += '<div class="dg-tools" role="group">' + b.enzymes.map(function (k) {
        return '<button type="button" class="dg-btn" data-enz="' + k + '">✂️ ' + esc(ENZ[k][LANG()]) + '</button>';
      }).join('') + '<button type="button" class="dg-btn" data-enz="reset">↺ ' + esc(ko('처음으로', 'Reset')) + '</button></div>';
    }
    h += '<div class="chain-box"></div><p class="chain-desc small"></p>' +
      '<p class="dg-legend small chain-legend"></p></div>';
    return h;
  }
  function bindChain(root, b) {
    var g = buildGraph(b), box = root.querySelector('.chain-box'), desc = root.querySelector('.chain-desc'), leg = root.querySelector('.chain-legend');
    var timer = null;
    function draw(cut) {
      box.innerHTML = chainSVG(g, b, cut);
      var c = components(g, cut).counts, any = Object.keys(cut).length;
      leg.innerHTML = any
        ? '<span class="lg u-glu"></span> ' + esc(ko('포도당', 'glucose')) + ' ' + c.glu +
          ' &nbsp; <span class="lg u-mal"></span> ' + esc(ko('맥아당', 'maltose')) + ' ' + c.mal +
          ' &nbsp; <span class="lg u-dex"></span> ' + esc(ko('덱스트린', 'dextrin')) + ' ' + c.dex +
          (g.br ? ' &nbsp; <span class="lg u-lim"></span> ' + esc(ko('한계 덱스트린', 'limit dextrin')) + ' ' + c.lim : '')
        : '<span class="lg u-base"></span> ' + esc(ko('포도당 단위', 'glucose unit')) + ' &nbsp; <span class="lg b14-c"></span> ' + esc(b.bond || 'α-1,4') +
          (g.br ? ' &nbsp; <span class="lg b16-c"></span> α-1,6 ' + esc(ko('(가지)', '(branch)')) : '') +
          (b.flip ? ' &nbsp; ' + esc(ko('● 위치가 번갈아 뒤집힘 = β 결합', '● flips each unit = β bond')) : '');
    }
    draw({});
    desc.textContent = T(b.desc);
    root.querySelectorAll('[data-enz]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        if (timer) clearInterval(timer);
        var k = btn.getAttribute('data-enz');
        root.querySelectorAll('[data-enz]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === btn && k !== 'reset')); });
        if (k === 'reset') { draw({}); desc.textContent = T(b.desc); return; }
        desc.textContent = LANG() === 'en' ? ENZ[k].den : ENZ[k].dko;
        var seq = enzymeCuts(g, k), cut = {}, i = 0;
        draw(cut);
        timer = setInterval(function () {
          if (i >= seq.length) { clearInterval(timer); timer = null; return; }
          cut[seq[i++]] = true; draw(cut);
        }, 320);
      });
    });
  }

  /* ---------------- helix (요오드 반응) ---------------- */
  function helix(b) {
    var id = nid('hx');
    var s = '<svg viewBox="0 0 420 130" class="helix-svg" role="img" aria-label="' + esc(T(b.title)) + '">';
    var d = 'M10 65';
    for (var x = 10; x <= 410; x += 4) d += ' L' + x + ' ' + (65 + 38 * Math.sin((x - 10) / 50 * Math.PI)).toFixed(1);
    s += '<path d="' + d + '" class="helix-back"/>';
    for (var k = 0; k < 7; k++) s += '<g class="iodine" style="transition-delay:' + (k * 90) + 'ms"><circle cx="' + (45 + k * 55) + '" cy="65" r="13"/>' + txt(45 + k * 55, 65, 'I', { size: 13 }) + '</g>';
    var d2 = 'M10 65';
    for (var x2 = 10; x2 <= 410; x2 += 4) d2 += ' L' + x2 + ' ' + (65 - 38 * Math.sin((x2 - 10) / 50 * Math.PI)).toFixed(1);
    s += '<path d="' + d2 + '" class="helix-front"/>';
    s += '</svg>';
    return '<div class="dg-helix" id="' + id + '">' + s +
      '<div class="dg-tools"><button type="button" class="dg-btn accent" data-act="iodine" aria-pressed="false">🧪 ' + esc(ko('요오드 용액 떨어뜨리기', 'Add iodine')) + '</button></div>' +
      '<div class="swatches"><span class="sw"><i class="amylose"></i>' + esc(ko('아밀로오스 → 청색', 'Amylose → blue')) + '</span>' +
      '<span class="sw"><i class="amylopectin"></i>' + esc(ko('아밀로펙틴 → 적자색', 'Amylopectin → red-violet')) + '</span></div>' +
      '<p class="small muted">' + esc(T(b.desc)) + '</p></div>';
  }
  function bindHelix(root) {
    var btn = root.querySelector('[data-act="iodine"]');
    btn.addEventListener('click', function () {
      var on = !root.classList.contains('on');
      root.classList.toggle('on', on); btn.setAttribute('aria-pressed', String(on));
    });
  }

  /* ---------------- flow (단계 흐름) ---------------- */
  var ART = {
    bundle: function () { var s = ''; for (var i = 0; i < 7; i++) s += '<path d="M' + (22 + i * 8) + ' 10 Q ' + (24 + i * 8) + ' 35 ' + (22 + i * 8) + ' 60"/>'; return s; },
    swell: function () { var s = ''; for (var i = 0; i < 6; i++) s += '<path d="M' + (12 + i * 13) + ' 10 Q ' + (20 + i * 13) + ' 35 ' + (10 + i * 13) + ' 60"/>'; for (var k = 0; k < 7; k++) s += '<circle class="w" cx="' + (16 + k * 11) + '" cy="' + (k % 2 ? 22 : 46) + '" r="2.5"/>'; return s; },
    sol: function () { return '<path d="M8 20 q12 -14 24 0 t24 0"/><path d="M40 44 q10 12 20 0 t20 0"/><path d="M10 52 q8 -10 18 -2"/><path d="M60 14 q8 10 22 4"/><circle class="w" cx="30" cy="34" r="2.5"/><circle class="w" cx="56" cy="30" r="2.5"/><circle class="w" cx="78" cy="48" r="2.5"/><circle class="w" cx="18" cy="38" r="2.5"/>'; },
    gel: function () { return '<path d="M6 14 L84 56"/><path d="M6 56 L84 14"/><path d="M45 6 L45 64"/><path d="M6 35 L84 35"/><circle class="w" cx="26" cy="24" r="2.5"/><circle class="w" cx="64" cy="46" r="2.5"/><circle class="w" cx="26" cy="47" r="2.5"/><circle class="w" cx="64" cy="22" r="2.5"/>'; },
    retro: function () { return '<path d="M20 10 Q 24 35 20 60"/><path d="M27 10 Q 31 35 27 60"/><path d="M34 10 Q 38 35 34 60"/><path d="M58 12 Q 50 30 66 58"/><path d="M70 8 Q 80 36 62 62"/><circle class="w" cx="78" cy="22" r="2.5"/><circle class="w" cx="50" cy="44" r="2.5"/>'; },
    dextrin: function () { return '<path d="M8 18 l14 4"/><path d="M34 12 l12 8"/><path d="M60 20 l16 -4"/><path d="M12 44 l10 8"/><path d="M38 40 l16 2"/><path d="M64 48 l12 6"/><path d="M26 30 l8 2"/>'; },
    fruit1: function () { return '<circle cx="45" cy="38" r="22" class="fr g"/><path d="M45 16 q4 -8 10 -8"/>'; },
    fruit2: function () { return '<circle cx="45" cy="38" r="24" class="fr r"/><path d="M45 14 q4 -8 10 -8"/>'; },
    fruit3: function () { return '<ellipse cx="45" cy="42" rx="27" ry="20" class="fr o"/><path d="M45 22 q4 -8 10 -8"/>'; }
  };
  function artSVG(name) {
    if (!ART[name]) return '';
    return '<svg viewBox="0 0 90 70" class="art" aria-hidden="true">' + ART[name]() + '</svg>';
  }
  function flow(b) {
    var id = nid('fl');
    return '<div class="dg-flow" id="' + id + '"><ol class="flow">' + b.steps.map(function (s, i) {
      return '<li><button type="button" class="flow-step' + (s.tone ? ' tone-' + s.tone : '') + '" data-i="' + i + '" aria-pressed="' + (i === 0) + '">' +
        artSVG(s.art) + '<strong>' + esc(T(s.label)) + '</strong>' + (s.sub ? '<span class="small">' + esc(T(s.sub)) + '</span>' : '') + '</button>' +
        (i < b.steps.length - 1 ? '<span class="flow-arrow" aria-hidden="true">' + (b.arrows && b.arrows[i] ? '<em>' + esc(T(b.arrows[i])) + '</em>' : '') + '➜</span>' : '') + '</li>';
    }).join('') + '</ol><p class="flow-desc"></p></div>';
  }
  function bindFlow(root, b) {
    var d = root.querySelector('.flow-desc');
    function sel(i) {
      root.querySelectorAll('.flow-step').forEach(function (x) { x.setAttribute('aria-pressed', String(Number(x.getAttribute('data-i')) === i)); });
      d.innerHTML = '<strong>' + esc(T(b.steps[i].label)) + '</strong> — ' + esc(T(b.steps[i].desc));
    }
    root.querySelectorAll('.flow-step').forEach(function (x) { x.addEventListener('click', function () { sel(Number(x.getAttribute('data-i'))); }); });
    sel(0);
  }

  /* ---------------- compare ---------------- */
  var CART = {
    'hm-gel': function () {
      var s = '<path class="pc" d="M10 30 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0"/><path class="pc" d="M10 90 q20 14 40 0 t40 0 t40 0 t40 0 t40 0"/>';
      [40, 90, 140, 190].forEach(function (x) { s += '<line class="hb" x1="' + x + '" y1="36" x2="' + x + '" y2="84"/>'; });
      s += '<text x="115" y="60" class="cl" text-anchor="middle">H···O</text>';
      for (var i = 0; i < 9; i++) s += '<circle class="sug" cx="' + (18 + i * 26) + '" cy="' + (i % 2 ? 50 : 70) + '" r="4"/>';
      return s;
    },
    'lm-gel': function () {
      var s = '<path class="pc" d="M10 30 q20 -14 40 0 t40 0 t40 0 t40 0 t40 0"/><path class="pc" d="M10 90 q20 14 40 0 t40 0 t40 0 t40 0 t40 0"/>';
      [50, 130, 210].forEach(function (x) { s += '<line class="cb" x1="' + x + '" y1="36" x2="' + x + '" y2="84"/><circle class="ca" cx="' + x + '" cy="60" r="12"/><text x="' + x + '" y="60" class="cat" text-anchor="middle" dominant-baseline="central">Ca²⁺</text>'; });
      return s;
    }
  };
  function compare(b) {
    return '<div class="dg-compare">' + b.sides.map(function (sd) {
      return '<div class="cmp-side' + (sd.tone ? ' tone-' + sd.tone : '') + '"><h4>' + esc(T(sd.title)) + '</h4>' +
        (sd.art && CART[sd.art] ? '<svg viewBox="0 0 240 120" class="cmp-art" aria-hidden="true">' + CART[sd.art]() + '</svg>' : '') +
        (sd.chips ? '<div class="chips">' + sd.chips.map(function (c) { return '<span class="chip">' + esc(T(c)) + '</span>'; }).join('') + '</div>' : '') +
        '<ul>' + (sd.items || []).map(function (i) { return '<li>' + esc(T(i)) + '</li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }

  /* ---------------- bars ---------------- */
  function bars(b) {
    var max = b.max || Math.max.apply(null, b.items.map(function (i) { return i.value; }));
    return '<div class="dg-bars" role="img" aria-label="' + esc(T(b.title)) + '">' + b.items.map(function (i) {
      var lo = i.min !== undefined ? i.min : i.value;
      return '<div class="bar-row"><span class="bar-lbl">' + esc(T(i.label)) + '</span><span class="bar-track">' +
        (i.min !== undefined ? '<span class="bar-fill range" style="left:' + (lo / max * 100) + '%;width:' + ((i.value - lo) / max * 100) + '%"></span>' : '') +
        '<span class="bar-fill" style="width:' + (lo / max * 100) + '%"></span></span><span class="bar-val">' +
        (i.min !== undefined && i.min !== i.value ? i.min + '~' : '') + i.value + (b.unit || '') + '</span></div>';
    }).join('') + '</div>';
  }

  /* ---------------- 공통 진입점 ---------------- */
  var R = { equation: equation, fischer: fischer, isomers: isomers, haworth: haworth, disaccharide: disaccharide, chain: chain, helix: helix, flow: flow, compare: compare, bars: bars };
  var B = { fischer: bindFischer, isomers: bindIsomers, haworth: bindHaworth, disaccharide: bindDisaccharide, chain: bindChain, helix: bindHelix, flow: bindFlow };

  window.Diagrams = {
    /* 다른 파일(js/mol3d.js 등)에서 새 블록 type을 추가할 때 사용 */
    register: function (type, render, bind) { R[type] = render; if (bind) B[type] = bind; },
    has: function (type) { return !!R[type]; },
    render: function (b, idx) { return '<div class="dg" data-dg="' + idx + '">' + R[b.type](b) + '</div>'; },
    bind: function (root, blocks) {
      Array.prototype.forEach.call(root.querySelectorAll('[data-dg]'), function (el) {
        var b = blocks[Number(el.getAttribute('data-dg'))];
        if (b && B[b.type]) B[b.type](el.firstElementChild, b);
      });
    }
  };
})();
