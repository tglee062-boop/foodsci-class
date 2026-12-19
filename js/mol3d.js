/* =========================================================
   3D 분자 모델 블록  (type: "mol3d")
   - three.js r128 을 CDN에서 "화면에 보일 때만" 불러옴 (휴대폰 데이터 절약)
   - 좌표 파일: data/<src>  예) "src": "mol3d/sugars.json"
     { D:{key:{keys, el, open, ring, bo, br, ringAtoms, nu, an, oc, hm, dist}},
       MOL:[{k, g, tab, name, sub, steps[], an, ring, pct, dist, note}],
       EQ:{dist:[[이름, key, %]]} }
   - 슬라이더: 사슬형(open) → 고리형(ring) 직선 보간
   JSON 예:
     { "type":"mol3d", "title":"...", "src":"mol3d/sugars.json", "start":"glc_a" }
   ========================================================= */
(function () {
  'use strict';
  if (!window.Diagrams) return;

  var THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
  var ORBIT_URL = 'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js';

  function isEn() { return document.documentElement.lang === 'en'; }
  function L(k, e) { return isEn() ? e : k; }
  function T(v) {
    if (v === null || v === undefined) return '';
    if (typeof v === 'string' || typeof v === 'number') return String(v);
    return v[isEn() ? 'en' : 'ko'] || v.ko || v.en || '';
  }
  function esc(s) {
    return String(s === undefined || s === null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* ---------- 스크립트·데이터 지연 로딩 ---------- */
  var libPromise = null;
  function loadScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.onload = res; s.onerror = function () { rej(new Error('load ' + src)); };
      document.head.appendChild(s);
    });
  }
  function loadLib() {
    if (window.THREE && window.THREE.OrbitControls) return Promise.resolve();
    if (!libPromise) {
      libPromise = (window.THREE ? Promise.resolve() : loadScript(THREE_URL))
        .then(function () { return loadScript(ORBIT_URL); })
        .catch(function (e) { libPromise = null; throw e; });
    }
    return libPromise;
  }
  var dataCache = {};
  function loadData(src) {
    if (!dataCache[src]) {
      dataCache[src] = fetch('data/' + src, { cache: 'no-cache' }).then(function (r) {
        if (!r.ok) throw new Error(src);
        return r.json();
      }).catch(function (e) { delete dataCache[src]; throw e; });
    }
    return dataCache[src];
  }

  /* ---------- HTML 틀 ---------- */
  function render(b) {
    return '<div class="m3">' +
      '<div class="m3-tabs" role="group" aria-label="' + L('분자 선택', 'Choose molecule') + '"></div>' +
      '<div class="m3-grid">' +
        '<div class="m3-left">' +
          '<div class="m3-stage">' +
            '<div class="m3-loading">' + L('3D 모델 불러오는 중…', 'Loading 3D model…') + '</div>' +
            '<div class="m3-labels"></div>' +
            '<div class="m3-phase" aria-live="polite"></div>' +
            '<div class="m3-legend"><span><i style="background:#3a3f47"></i>' + L('탄소', 'C') + '</span>' +
              '<span><i style="background:#e8432a"></i>' + L('산소', 'O') + '</span>' +
              '<span><i style="background:#f4f4f4;border:1px solid #999"></i>' + L('수소', 'H') + '</span>' +
              '<span><i style="background:#ffd23f"></i>' + L('옮겨가는 H', 'moving H') + '</span>' +
              '<span><i style="background:#1f5fe0"></i>' + L('고리', 'ring') + '</span></div>' +
          '</div>' +
          '<div class="m3-ctl">' +
            '<button type="button" class="btn m3-play">▶ ' + L('재생', 'Play') + '</button>' +
            '<div class="m3-sl"><input type="range" min="0" max="1000" value="0" aria-label="' + L('고리화 진행 정도', 'Ring closure progress') + '">' +
              '<div class="m3-ends"><span>' + L('사슬형', 'open chain') + '</span><span>' + L('닫히는 중', 'closing') + '</span><span>' + L('고리형', 'ring') + '</span></div></div>' +
            '<div class="m3-tg">' +
              '<label><input type="checkbox" data-o="h" checked>' + L('수소', 'H atoms') + '</label>' +
              '<label><input type="checkbox" data-o="l" checked>' + L('탄소 번호', 'Labels') + '</label>' +
              '<label><input type="checkbox" data-o="r" checked>' + L('고리 강조', 'Ring') + '</label>' +
              '<label><input type="checkbox" data-o="s">' + L('자동 회전', 'Spin') + '</label>' +
            '</div>' +
          '</div>' +
          '<p class="m3-hint">' + L('드래그 = 회전 · 휠/두 손가락 = 확대', 'Drag to rotate · pinch/wheel to zoom') + '</p>' +
        '</div>' +
        '<div class="m3-info" aria-live="polite"></div>' +
      '</div>' +
    '</div>';
  }

  /* ---------- 동작 ---------- */
  function bind(root, b) {
    var el = root;  // .m3
    var started = false;
    function go() {
      if (started) return; started = true;
      Promise.all([loadLib(), loadData(b.src || 'mol3d/sugars.json')])
        .then(function (res) { start(el, res[1], b); })
        .catch(function () {
          started = false;
          var ld = el.querySelector('.m3-loading');
          ld.innerHTML = L('3D 모델을 불러오지 못했어요 (인터넷 연결 확인).', 'Could not load the 3D model.') +
            ' <button type="button" class="btn">' + L('다시 시도', 'Retry') + '</button>';
          ld.querySelector('button').onclick = go;
        });
    }
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        if (es.some(function (e) { return e.isIntersecting; })) { io.disconnect(); go(); }
      }, { rootMargin: '200px' });
      io.observe(el);
    } else go();
  }

  function start(el, data, b) {
    var THREE = window.THREE;
    var D = data.D, MOL = data.MOL, EQ = data.EQ || {};
    var q = function (s) { return el.querySelector(s); };
    var stage = q('.m3-stage'), lbBox = q('.m3-labels'), phase = q('.m3-phase'),
        slider = q('.m3-sl input'), playB = q('.m3-play'), info = q('.m3-info');
    var opt = function (k) { return q('[data-o="' + k + '"]').checked; };
    q('.m3-loading').remove();

    var cur = 0, T_ = 0, playing = false;
    MOL.forEach(function (m, i) { if (m.k === b.start) cur = i; });

    /* 탭 */
    var lastG = '';
    q('.m3-tabs').innerHTML = MOL.map(function (m, i) {
      var g = m.g !== lastG ? '<span class="m3-grp">' + esc(m.g) + '</span>' : '';
      lastG = m.g;
      return g + '<button type="button" data-i="' + i + '" aria-pressed="' + (i === cur) + '">' + esc(m.tab) + '</button>';
    }).join('');
    q('.m3-tabs').addEventListener('click', function (e) {
      var bt = e.target.closest('button'); if (bt) select(+bt.dataset.i);
    });

    /* three.js 장면 */
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); }
    catch (e) { stage.insertAdjacentHTML('afterbegin', '<div class="m3-loading">' + L('이 기기에서는 3D(WebGL)를 지원하지 않아요.', 'WebGL not supported.') + '</div>'); return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    stage.prepend(renderer.domElement);
    var scene = new THREE.Scene();
    var cam = new THREE.PerspectiveCamera(40, 1, 0.1, 100); cam.position.set(0, 0, 14);
    var ctr = new THREE.OrbitControls(cam, renderer.domElement);
    ctr.enableDamping = true; ctr.autoRotateSpeed = 1.6; ctr.minDistance = 6; ctr.maxDistance = 30;
    scene.add(new THREE.HemisphereLight(0xffffff, 0x667788, 0.75));
    var dl = new THREE.DirectionalLight(0xffffff, 0.8); dl.position.set(5, 8, 10); cam.add(dl); scene.add(cam);
    var COL = { C: 0x3a3f47, O: 0xe8432a, H: 0xf4f4f4 }, RAD = { C: 0.36, O: 0.36, H: 0.22 };
    var sph = new THREE.SphereGeometry(1, 32, 20), cyl = new THREE.CylinderGeometry(1, 1, 1, 16);
    var grp = null, atoms = [], bonds = [], labs = [], M = null, P = [];
    var up = new THREE.Vector3(0, 1, 0), tmp = new THREE.Vector3();
    var isDark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };

    function build() {
      if (grp) { scene.remove(grp); grp.traverse(function (o) { if (o.material) o.material.dispose(); }); }
      grp = new THREE.Group(); scene.add(grp);
      var d = D[MOL[cur].k]; M = d; P = [];
      atoms = d.el.map(function (e, i) {
        var mat = new THREE.MeshStandardMaterial({ color: COL[e], roughness: 0.45, metalness: 0.05, transparent: true });
        if (i === d.hm) mat.color.set(0xffd23f);
        var m = new THREE.Mesh(sph, mat); m.scale.setScalar(RAD[e]); grp.add(m); return m;
      });
      var map = {};
      function add(arr, w) {
        arr.forEach(function (x) {
          var a = x[0], bb = x[1], o = x[2], k = a < bb ? a + '-' + bb : bb + '-' + a;
          (map[k] = map[k] || { a: Math.min(a, bb), b: Math.max(a, bb), o: 0, r: 0 })[w] = o;
        });
      }
      add(d.bo, 'o'); add(d.br, 'r');
      var rs = {}; d.ringAtoms.forEach(function (i) { rs[i] = 1; });
      bonds = Object.keys(map).map(function (k) {
        var B = map[k];
        function mk() { var m = new THREE.Mesh(cyl, new THREE.MeshStandardMaterial({ color: 0x9aa0a8, roughness: 0.5, transparent: true })); grp.add(m); return m; }
        B.h = d.el[B.a] === 'H' || d.el[B.b] === 'H';
        B.ringB = rs[B.a] && rs[B.b] && B.r > 0;
        B.changing = !(B.o && B.r);
        B.m1 = mk(); B.m2 = mk();
        return B;
      });
      lbBox.innerHTML = ''; labs = [];
      d.keys.forEach(function (k, i) {
        if (/^C\d$/.test(k) || i === d.nu || i === d.oc) {
          var s = document.createElement('span');
          s.className = 'm3-lb' + (i === d.nu || i === d.oc ? ' o' : '') + (k === MOL[cur].an ? ' an' : '');
          s.textContent = k; lbBox.appendChild(s); labs.push([i, s]);
        }
      });
      update();
    }
    function pos(i) {
      var a = M.open[i], r = M.ring[i];
      return (P[i] = (P[i] || new THREE.Vector3()).set(a[0] + (r[0] - a[0]) * T_, a[1] + (r[1] - a[1]) * T_, a[2] + (r[2] - a[2]) * T_));
    }
    function setCyl(m, p, qv, r, op, off) {
      tmp.subVectors(qv, p); var len = tmp.length();
      m.position.addVectors(p, qv).multiplyScalar(0.5); if (off) m.position.add(off);
      m.quaternion.setFromUnitVectors(up, tmp.normalize()); m.scale.set(r, len, r);
      m.material.opacity = op; m.visible = op > 0.02;
    }
    function update() {
      var sh = opt('h'), sr = opt('r');
      M.el.forEach(function (e, i) { atoms[i].position.copy(pos(i)); atoms[i].visible = sh || e !== 'H' || i === M.hm; });
      var ringC = isDark() ? 0x6b9bff : 0x1f5fe0;
      bonds.forEach(function (B) {
        var p = P[B.a], qv = P[B.b];
        var ex = 1;
        if (B.changing) ex = B.o ? Math.max(0, 1 - T_ * 1.6) : Math.max(0, (T_ - 0.35) / 0.65);
        if (B.h && !sh && B.a !== M.hm && B.b !== M.hm) ex = 0;
        var c = B.changing ? 0xe8432a : (sr && B.ringB && T_ > 0.5 ? ringC : 0x9aa0a8);
        B.m1.material.color.set(c); B.m2.material.color.set(c);
        var dbl = (B.o === 2 ? 1 - T_ : 0) + (B.r === 2 ? T_ : 0);
        var r = B.h ? 0.07 : 0.11;
        if (dbl > 0.02) {
          tmp.subVectors(qv, p).normalize();
          var off = new THREE.Vector3().crossVectors(tmp, cam.position.clone().sub(p).normalize()).normalize().multiplyScalar(0.12 * dbl);
          setCyl(B.m1, p, qv, r, ex, off.clone().negate()); setCyl(B.m2, p, qv, r * 0.85, dbl, off);
        } else { setCyl(B.m1, p, qv, r, ex); B.m2.visible = false; }
      });
      var m = MOL[cur], an = m.an, nu = M.keys[M.nu];
      var st = T_ < 0.12 ? 0 : T_ < 0.55 ? 1 : T_ < 0.9 ? 2 : 3;
      phase.innerHTML = [
        '<b>' + L('① 사슬형', '① Open chain') + '</b> · ' + L(an + '의 C=O(이중결합)와 ' + nu + '의 –OH를 찾아보세요.', 'Find the C=O at ' + an + ' and the –OH at ' + nu + '.'),
        '<b>' + L('② 공격', '② Attack') + '</b> · ' + L(nu + '의 산소가 ' + an + '(카르보닐 탄소) 쪽으로 다가갑니다.', nu + ' oxygen approaches ' + an + '.'),
        '<b>' + L('③ 결합 형성', '③ Bond forms') + '</b> · ' + L(nu + '–' + an + ' 결합이 생기고, 노란 수소가 카르보닐 산소로 옮겨갑니다.', nu + '–' + an + ' bond forms; the yellow H moves to the carbonyl O.'),
        '<b>' + L('④ 고리형', '④ Ring') + '</b> · ' + esc(m.name) + L('. ' + an + '이(가) 아노머 탄소(글리코시드성 –OH 자리).', '. ' + an + ' is the anomeric carbon.')
      ][st];
      slider.value = Math.round(T_ * 1000);
    }
    function drawLabels() {
      var w = stage.clientWidth, h = stage.clientHeight, sl = opt('l');
      labs.forEach(function (x) {
        var v = atoms[x[0]].position.clone().applyMatrix4(grp.matrixWorld).project(cam);
        x[1].style.display = sl && v.z < 1 ? '' : 'none';
        x[1].style.left = (v.x * 0.5 + 0.5) * w + 'px'; x[1].style.top = (-v.y * 0.5 + 0.5) * h + 'px';
      });
    }
    function showInfo() {
      var m = MOL[cur], d = D[m.k];
      var eq = (EQ[m.dist] || []).map(function (x) {
        var p = x[2];
        return '<div class="m3-r' + (x[1] === m.k ? ' on' : '') + '"><span>' + esc(x[0]) + '</span><div><i style="width:' + Math.max(p, 1) + '%"></i></div><span>' + (p < 1 ? '&lt;1' : p) + '%</span></div>';
      }).join('');
      info.innerHTML =
        '<div><h4 class="m3-name">' + esc(m.name) + '</h4><div class="m3-sub">' + esc(m.sub) + '</div></div>' +
        '<ol class="m3-steps">' + m.steps.map(function (s, i) { return '<li data-s="' + i + '"><span>' + (i + 1) + '</span><div>' + esc(s) + '</div></li>'; }).join('') + '</ol>' +
        '<div class="m3-facts"><div><small>' + L('아노머 탄소', 'Anomeric C') + '</small><strong>' + esc(m.an) + '</strong></div>' +
          '<div><small>' + L('고리 크기', 'Ring size') + '</small><strong>' + esc(m.ring) + '</strong></div>' +
          '<div><small>' + L('공격하는 산소', 'Attacking O') + '</small><strong>' + esc(d.keys[d.nu]) + ' → ' + esc(m.an) + '</strong></div>' +
          '<div><small>' + L('사슬형 O···C 거리', 'O···C in chain') + '</small><strong>' + d.dist + ' Å</strong></div></div>' +
        '<p class="m3-note">' + esc(m.note) + '</p>' +
        (eq ? '<div class="m3-bar"><small>' + L('물속 평형 비율 (대략값, ' + esc(m.g) + ')', 'Equilibrium in water (approx.)') + '</small>' + eq + '</div>' : '');
      markStep();
    }
    function markStep() {
      var st = T_ < 0.12 ? 0 : T_ < 0.55 ? 1 : T_ < 0.9 ? 2 : 3;
      Array.prototype.forEach.call(info.querySelectorAll('.m3-steps li'), function (li) {
        li.classList.toggle('now', +li.dataset.s === st);
      });
    }
    function select(i) {
      cur = i;
      Array.prototype.forEach.call(el.querySelectorAll('.m3-tabs button'), function (bt) { bt.setAttribute('aria-pressed', +bt.dataset.i === i); });
      build(); showInfo();
    }
    function stopPlay() { playing = false; playB.textContent = '▶ ' + L('재생', 'Play'); }
    slider.addEventListener('input', function () { T_ = slider.value / 1000; stopPlay(); update(); markStep(); });
    Array.prototype.forEach.call(el.querySelectorAll('.m3-tg input'), function (c) {
      c.addEventListener('change', function () { ctr.autoRotate = opt('s'); update(); });
    });
    playB.addEventListener('click', function () {
      if (playing) return stopPlay();
      playing = true; playB.textContent = '❚❚ ' + L('정지', 'Pause');
      if (T_ >= 1) T_ = 0;
    });
    function resize() {
      var w = stage.clientWidth, h = stage.clientHeight; if (!w || !h) return;
      renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    }
    var ro = 'ResizeObserver' in window ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(stage); else window.addEventListener('resize', resize);
    resize();

    /* 화면 밖이면 그리기 멈춤, 페이지 이동으로 사라지면 정리 */
    var visible = true;
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) { visible = es[0].isIntersecting; }).observe(stage);
    }
    var last = performance.now();
    function loop(now) {
      if (!document.body.contains(el)) {
        if (ro) ro.disconnect();
        scene.traverse(function (o) { if (o.material) o.material.dispose(); });
        sph.dispose(); cyl.dispose(); ctr.dispose(); renderer.dispose();
        return;
      }
      var dt = Math.min(0.05, (now - last) / 1000); last = now;
      if (visible) {
        if (playing) { T_ += dt / 4; if (T_ >= 1) { T_ = 1; stopPlay(); } update(); markStep(); }
        ctr.update(); renderer.render(scene, cam); drawLabels();
      }
      requestAnimationFrame(loop);
    }
    select(cur);
    requestAnimationFrame(loop);
  }

  window.Diagrams.register('mol3d', render, bind);
})();
