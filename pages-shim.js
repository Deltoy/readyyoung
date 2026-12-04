/* GitHub Pages 전용: google.script.run 을 Apps Script 서버 호출(fetch POST)로 바꾼다.
   암호(k)는 주소의 ?k= 또는 이 기기에 저장된 값. 암호는 이 파일에 없다(서버 Code.gs 에만). */
/* 1023 MJ '카톡에서 주소를 누르면 카톡 안 브라우저로 열려 이름 고르기·설치가 안 돼' → 카톡 안이면 바로 밖으로 (아이폰 사파리 · 갤럭시 크롬)
   ?k= 가 지워지기 전(아래)에 주소 그대로 넘긴다. 자동으로 안 넘어가는 폰은 큰 버튼(사용자가 누르면 대부분 넘어감) + 메뉴 안내 */
(function () {
  var ua = navigator.userAgent || '';
  if (!/KAKAOTALK/i.test(ua)) return;
  var url = location.href, and = /Android/i.test(ua), br = and ? '크롬' : '사파리', brRo = and ? '크롬으로' : '사파리로';
  var ext = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url);
  var chrome = 'intent://' + url.replace(/^https?:\/\//, '') + '#Intent;scheme=https;package=com.android.chrome;end';
  var go = function (u) { try { location.href = u; } catch (e) {} };
  var tried = false;
  try { tried = sessionStorage.getItem('ry_kx') === '1'; sessionStorage.setItem('ry_kx', '1'); } catch (e) {}
  var btn = function (t, u, main) { return '<a href="' + u + '" style="display:block;padding:17px;border-radius:14px;font-size:18px;font-weight:800;text-decoration:none;' + (main ? 'background:#155EEF;color:#fff' : 'background:#F2F4F7;color:#101828') + '">' + t + '</a>'; };
  var card = function () {
    if (!document.body) { document.addEventListener('DOMContentLoaded', card); return; }
    var d = document.createElement('div'); d.id = 'ryKx';
    d.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#fff;display:flex;flex-direction:column;justify-content:center;gap:14px;padding:24px;text-align:center;color:#101828;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Noto Sans KR",sans-serif');
    d.innerHTML = '<div style="font-size:44px">📲</div><b style="font-size:23px">' + br + '에서 열어 주세요</b>'
      + '<p style="margin:0 0 6px;font-size:16px;line-height:1.6;color:#475467">카톡 안에서는 이름 고르기와 앱 설치가 안 돼요.<br>아래 버튼을 누르면 ' + brRo + ' 넘어가요.</p>'
      + btn(brRo + ' 열기', and ? chrome : ext, true) + (and ? btn('다른 브라우저로 열기', ext) : '')
      + '<p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:#667085">그래도 안 넘어가면: 화면 오른쪽 아래 <b>⋮</b> (또는 <b>···</b>) → <b>다른 브라우저로 열기</b></p>';
    document.body.appendChild(d);
    window.addEventListener('load', function () { document.body.appendChild(d); });   // 암호 창 등 나중에 붙는 것보다 위에
    if (!tried) go(and ? chrome : ext);   // 안내를 먼저 그리고 이동 (먼저 이동하면 넘어가지 못한 폰은 빈 화면) · 같은 카톡 창에서 두 번째부턴 자동 이동 안 함 (크롬 없는 폰에서 계속 도는 것 막기)
  };
  card();
})();
(function () {
  /* 0927 이름을 고르면 주소에 ?me=이름 을 붙인다 → 그 상태로 '홈 화면에 추가'하면 열 때마다 내 이름으로 (직원별 전용 앱) */
  try {
    var set0 = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      set0.apply(this, arguments);
      if (k === 's_selected_member' && v && this === window.localStorage) {
        var q = new URLSearchParams(location.search);
        if (q.get('me') !== String(v)) { q.set('me', String(v)); q.delete('k'); history.replaceState(history.state, '', location.pathname + '?' + q.toString() + location.hash); }
        setTimeout(function () { try { window.ryInstallOffer && window.ryInstallOffer(); } catch (e) {} }, 800);
      }
    };
  } catch (e) {}
})();
(function () {
  if (window.google && window.google.script) return;   /* Apps Script 안에서 열렸거나 테스트 목이 있으면 그대로 */
  var API = 'https://script.google.com/macros/s/AKfycbwvMFIQhV_N1TEso50QSVN7vdMCRXmOUPXDep8p7pKQs1bHvIye7LXbUDANLhzn3pDo/exec';
  var KEY = 'ry_pages_k', q = new URLSearchParams(location.search), k = q.get('k') || '';
  try { if (k) localStorage.setItem(KEY, k); else k = localStorage.getItem(KEY) || ''; } catch (e) {}
  /* 1112 대표 보기 전용 링크 (?me=이름&v=열쇠) — 앱 암호 대신 v · 서버가 읽기만 허락 (쓰기는 __ro) */
  /* 1112 MJ '대표들 거 확인하느라 들어갔더니 내 것도 보기 전용이 됐어' — 직원 암호(k)가 있는 기기는 그 창(sessionStorage)에서만 보기 전용,
     창을 닫고 다시 열면 원래대로 + 원래 이름 되돌림 · 암호 없는 기기(대표님 폰)만 계속 기억 */
  var VK = 'ry_viewer_v', VB = 'ry_me_before_view', vv = q.get('v') || '';
  try {
    if (vv && k) { sessionStorage.setItem(VK, vv); if (!localStorage.getItem(VB)) localStorage.setItem(VB, localStorage.getItem('s_selected_member') || ''); }
    else if (vv) localStorage.setItem(VK, vv);
    else if (k) {
      localStorage.removeItem(VK); vv = sessionStorage.getItem(VK) || '';
      var before = localStorage.getItem(VB);
      if (!vv && before !== null) { localStorage.removeItem(VB); if (before) localStorage.setItem('s_selected_member', before); }
    } else vv = localStorage.getItem(VK) || '';
  } catch (e) {}
  window.RY_VIEW = !!vv;
  if (q.has('k') || q.has('v')) {   /* 주소창·홈 화면 링크에 암호가 남지 않게 지운다 (?me= 는 그대로) */
    q.delete('k'); q.delete('v');
    try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q.toString() : '') + location.hash); } catch (e) {}
  }
  var locked = false;
  /* 1022 MJ '주문 요청이 저장되지 않았어요 (Unexpected token <, <!DOCTYPE)' — 서버가 잠깐 JSON 대신 구글 오류 페이지(HTML)를 줄 때가 있다
     (배포가 바뀌는 순간 · 구글 쪽 일시 오류). 그럴 땐 1.5 · 4 · 8초 뒤 자동으로 다시 보내고, 그래도 안 되면 알아듣기 쉬운 말로 */
  window.__ryInflight = window.__ryInflight || 0;   /* 1110 MJ '우루사 새 상품 등록했는데 검색이 안 돼' — 저장 요청이 가는 중에 새 판 새로고침이 끼면 요청이 사라짐 → 보내는 중엔 새로고침 안 함 (아래 busy) */
  /* 1204 MJ '로딩이 너무 느려' — 앱을 열면 한 폰이 읽기 20개 가까이를 한꺼번에 보내고, 폰 2~3대가 겹치면 구글 동시 실행 한도(30)를 넘어
     요청이 1~2분씩 멈춤 → 읽기(get·list·search)는 한 폰에서 동시에 4개까지만, 나머지는 줄 세움. 쓰기(저장)는 줄 안 섬 */
  var RD_MAX = 4, rdAct = 0, rdQ = [];
  function rdSlot(f) {
    return new Promise(function (res) { var go = function () { rdAct++; res(); }; if (rdAct < RD_MAX) go(); else rdQ.push(go); })
      .then(f).then(function (x) { rdDone(); return x; }, function (e) { rdDone(); throw e; });
  }
  function rdDone() { rdAct--; var g = rdQ.shift(); if (g) g(); }
  function post(fn, args, key, n, rid) {
    n = n || 0;
    var run = function () { return post2(fn, args, key, n, rid); };
    var p0 = /^(get|list|search)/.test(fn) ? rdSlot(run) : run();
    if (!n) { window.__ryInflight++; p0.then(function () { window.__ryInflight--; }, function () { window.__ryInflight--; }); }
    return p0;
  }
  /* 1124 마유코 '동기화 중…' 에서 안 끝남 — 폰 연결이 응답 없이 멈추면 fetch 가 영원히 안 끝나서 동기화(_loadInFlight)가 계속 '진행 중' → 자동 갱신도 전부 건너뜀.
     읽기(get·list·search)만 60초(목록·버전)·90초(그 밖) 넘으면 끊고 '연결 문제'로 처리 → 아래 send 가 다시 보냄. 쓰기는 안 끊음(서버가 아직 저장 중일 수 있음) */
  /* 1204 MJ '직원들이 앱 켜면 느리대' — 재 보니 구글이 요청 10개 중 1개쯤을 우리 코드가 시작도 하기 전에 1~2분 붙잡았다가 오류로 돌려줌(같은 요청을 다시 보내면 3초).
     전엔 그 1개를 60~90초 기다렸고, 읽기 줄(4칸)까지 막혀 첫 화면 전체가 늦었음 → 답이 늦으면 같은 요청을 한 번 더 보내 먼저 온 답을 씀(읽기 8초·큰 목록 12초, 최대 3번).
     쓰기는 요청 번호(rid)가 있을 때만 12초 뒤 한 번 더 — 서버가 같은 번호는 한 번만 실행하고 처음 결과를 돌려줌 */
  /*HEDGE-BEGIN*/
  function hedged(start, wait, tries, limit) {   // start(signal) → Promise<글> · 먼저 온 JSON 답 하나만 씀
    return new Promise(function (res, rej) {
      var acs = [], tms = [], done = false, live = 0, made = 0, soft = null, hard = null;
      function fin(ok, v) { if (done) return; done = true; tms.forEach(clearTimeout); acs.forEach(function (a) { try { a.abort(); } catch (e) {} }); (ok ? res : rej)(v); }
      function settle() { if (done || live > 0) return; if (made < tries && hard === null && soft === null) return; if (soft !== null) fin(true, soft); else fin(false, hard || new Error('network')); }   // 남은 게 없으면: 오류 페이지 글(다시 보내기는 호출한 쪽이) 또는 연결 오류
      function one() {
        if (done || made >= tries) return;
        made++; live++;
        var ac = typeof AbortController === 'function' ? new AbortController() : null; if (ac) acs.push(ac);
        start(ac ? ac.signal : undefined).then(function (t) {
          live--; if (done) return;
          var good = false; try { JSON.parse(t); good = true; } catch (e) {}
          if (good) fin(true, t); else { soft = t; settle(); }
        }, function (e) { live--; if (done) return; hard = e; settle(); });
        if (made < tries) tms.push(setTimeout(one, wait));
      }
      if (limit) tms.push(setTimeout(function () { fin(false, new Error('network timeout — 응답이 늦어 다시 시도')); }, limit));
      one();
    });
  }
  /*HEDGE-END*/
  function post2(fn, args, key, n, rid) {
    var rd = /^(get|list|search)/.test(fn), big = /^(getAllDashboardData|getCatalogIndex|getBatch)$/.test(fn);
    var body = JSON.stringify(vv ? { rpc: fn, args: args, v: vv } : { rpc: fn, args: args, k: key, rid: rid || undefined });
    var one = function (signal) { return fetch(API, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: body, signal: signal }).then(function (r) { return r.text(); }); };
    return (rd ? hedged(one, fn === 'getBatch' ? 10000 : big ? 9000 : 8000, 3, big || fn === 'getDataVersion' ? 60000 : 90000) : rid ? hedged(one, 12000, 2, 0) : one())
      .then(function (t) {
        try { return JSON.parse(t); } catch (e) {
          if (n < 3) return new Promise(function (res) { setTimeout(res, [1500, 4000, 8000][n]); }).then(function () { return post2(fn, args, key, n + 1, rid); });
          var m = /<title>([^<]*)/i.exec(t || '');
          throw new Error('서버가 잠깐 응답하지 않았어요. 잠시 뒤 다시 눌러 주세요.' + (m ? ' (' + m[1].trim().slice(0, 40) + ')' : ''));
        }
      });
  }
  /* 1029 MJ '저장이 실패하는 상황이 없게 · 실패하면 알아서 다시' — 연결이 끊기면(Failed to fetch 등) 쓰기도 같은 요청 번호(rid)로 다시 보낸다.
     서버가 같은 번호는 한 번만 실행하고 처음 결과를 돌려줘서 두 번 저장되지 않는다. 1.5 · 4 · 10 · 20 · 40초 뒤 (앱이 뒤로 가 있으면 다시 보일 때 바로) */
  var RETRY_MS = [1500, 4000, 10000, 20000, 40000];
  /* 1202 MJ '첫 화면 준비까지 시간이 걸려' (plans/20261202_firstload_speed) — 앱을 열면 8초 안에 24~32개를 한꺼번에 물어 대시보드가 늦었다.
     ① 첫 대시보드 답이 올 때까지(최대 8초) 첫 화면 '위젯 읽기'(아래 이름만)는 줄 세움 ② 같은 읽기가 가는 중이면 그 답을 같이 받음 ③ 대시보드는 머리에서 바로 출발.
     쓰기·검색·입고(박스 입고 getBoxToday·rcvq*·npq*)는 절대 안 잡음. 이 폰만 끄기 ?fb=0 · 다시 켜기 ?fb=1 (기기에 기억) */
  var FB = true; try { var fq = q.get('fb'); if (fq === '0' || fq === '1') localStorage.setItem('ry_fb', fq); FB = localStorage.getItem('ry_fb') !== '0'; } catch (e) {}
  var BOOT_HOLD = /^(getWeather|getHolidayInfo|getSetDuty|getMorningBrief|getLocations|getBoxStatus|listNotices|getLeadTimeStats|getSetChallenge|listRules|getRejectStats|getDelayReasons|getEdu|getReorderForecast|getStockCounts|getInvoiceLinks|getInboundMemos|getSearchRanking|getMonthlySales|getSalesTrend|getPriceMap|getMakerRoute|getCatalogIndex|dutyRequests)$/;
  var bootQ = FB ? [] : null, same = {};
  /* 1204 MJ '직원들이 앱 켜면 느리대' — 줄 세운 위젯 읽기 20여 개를 하나씩(요청마다 구글 왕복 3초, 4칸 줄 → 끝까지 25~30초) 보내던 것을 묶음 2개로(서버 getBatch).
     가벼운 것 한 묶음 · 큰 자료 한 묶음 · 묶음에 못 넣는 것(목록·경로 등)만 예전처럼 하나씩. 묶음이 실패하면 예전 방식으로 하나씩 다시 */
  var B_HEAVY = /^(listRules|getEdu|getPriceMap|getStockCounts|getInvoiceLinks|getReorderForecast)$/;
  var B_LIGHT = /^(getWeather|getHolidayInfo|getSetDuty|getMorningBrief|getLocations|getBoxStatus|listNotices|getLeadTimeStats|getSetChallenge|getRejectStats|getDelayReasons|getInboundMemos|dutyRequests)$/;
  /* 1204 큰 자료(교육·규칙·단가·재고·명세서·재주문 예측 ≈ 1.5~2MB)를 켤 때마다 통째로 받던 것 → 폰(IndexedDB)에 둔 것의 지문을 같이 보내고,
     서버가 '그대로'({__same:1})라고 하면 폰에 둔 것을 씀. 저장소를 못 쓰는 폰(비공개 창 등)은 예전처럼 통째로 받음 */
  var RC = { db: null, opening: null };
  function rcOpen() {
    if (RC.db) return Promise.resolve(RC.db);
    if (RC.opening) return RC.opening;
    RC.opening = new Promise(function (res) {
      try {
        var rq = indexedDB.open('ry_rc', 1);
        rq.onupgradeneeded = function () { try { rq.result.createObjectStore('kv'); } catch (e) {} };
        rq.onsuccess = function () { RC.db = rq.result; res(RC.db); };
        rq.onerror = rq.onblocked = function () { res(null); };
        setTimeout(function () { res(RC.db); }, 1500);   // 열기가 멈추는 폰이 있어도 읽기는 기다리지 않음
      } catch (e) { res(null); }
    });
    return RC.opening;
  }
  function rcGet(keys) {
    return rcOpen().then(function (db) {
      if (!db) return {};
      return new Promise(function (res) {
        var out = {}, left = keys.length; if (!left) return res(out);
        try {
          var st = db.transaction('kv', 'readonly').objectStore('kv');
          keys.forEach(function (key) { var g = st.get(key); g.onsuccess = function () { if (g.result && g.result.h) out[key] = g.result; if (!--left) res(out); }; g.onerror = function () { if (!--left) res(out); }; });
        } catch (e) { res({}); }
      });
    });
  }
  function rcPut(key, h, v) { try { if (RC.db && h) RC.db.transaction('kv', 'readwrite').objectStore('kv').put({ h: h, v: v }, key); } catch (e) {} }   // 넣는 순간 복사됨(화면이 나중에 고쳐도 저장본은 그대로)
  function bootBatch(es, solo, keep) {
    if (!es.length) return;
    if (es.length < 2 && !keep) { solo.push(es[0]); return; }   // 큰 자료는 하나여도 묶음 길로(지문 비교로 안 바뀌면 안 받음)
    var uniq = [], idx = {};
    es.forEach(function (e) { var sk = e.fn + '|' + JSON.stringify(e.args); if (idx[sk] == null) { idx[sk] = uniq.length; uniq.push({ fn: e.fn, args: e.args, sk: (window.RY_VIEW ? 'v|' : '') + sk, cbs: [] }); } uniq[idx[sk]].cbs.push(e); });
    var redo = function () { es.forEach(function (e, i) { setTimeout(function () { noBatch = true; try { send(e.fn, e.args, e.ok, e.fail, e.uo); } finally { noBatch = false; } }, i * 100); }); };   // 묶음이 안 되면 예전처럼 하나씩
    (keep ? rcGet(uniq.map(function (u) { return u.sk; })) : Promise.resolve(null)).then(function (have) {
      return post('getBatch', [uniq.map(function (u) { return have ? [u.fn, u.args, (have[u.sk] && have[u.sk].h) || ''] : [u.fn, u.args]; })], k).then(function (j) {
        if (j && j.__auth) { locked = true; showGate(j.__err); return; }
        if (!j || j.__err || !Array.isArray(j.r) || j.r.length !== uniq.length) throw new Error('batch');
        var vals = uniq.map(function (u, i) {
          var x = j.r[i];
          if (x && x.__same) { if (!have || !have[u.sk]) throw new Error('batch'); return have[u.sk].v; }
          if (have && j.h && j.h[i] && !(x && x.__err)) rcPut(u.sk, j.h[i], x);
          return x;
        });
        uniq.forEach(function (u, i) {
          var x = vals[i];
          u.cbs.forEach(function (e) { try { if (x && x.__err) { if (e.fail) e.fail(new Error(x.__err), e.uo); else console.error(e.fn, x.__err); } else if (e.ok) e.ok(x, e.uo); } catch (er) { console.error(e.fn, er); } });
        });
      });
    }).catch(redo);
  }
  var noBatch = false, lateQ = [], lateT = 0, bootT0 = Date.now();   // 첫 화면 뒤에도: 0.15초 안에 같이 온 읽기는 한 묶음으로 (저장 뒤 위젯 여러 개가 한꺼번에 다시 읽을 때)
  function flushBatch(l) {
    var solo = [], light = [], heavy = [];
    l.forEach(function (e) { (B_LIGHT.test(e.fn) ? light : B_HEAVY.test(e.fn) ? heavy : solo).push(e); });
    for (var i = 0; i < light.length; i += 12) bootBatch(light.slice(i, i + 12), solo);
    bootBatch(heavy, solo, true);
    solo.forEach(function (e, i2) { setTimeout(function () { noBatch = true; try { send(e.fn, e.args, e.ok, e.fail, e.uo); } finally { noBatch = false; } }, i2 * 100); });
  }
  function bootOpen() { var l = bootQ; bootQ = null; if (l && l.length) flushBatch(l); }
  if (bootQ) setTimeout(bootOpen, 8000);   // ponytail: 8초 상한 — 서버가 대시보드를 새로 계산(11~17초)하는 날엔 위젯이 8초에 먼저 감
  var pre = FB && k && !vv && !/KAKAOTALK/i.test(navigator.userAgent || '') ? post('getAllDashboardData', [false], k) : null;
  function newRid() { var a = ''; try { var u = new Uint8Array(12); crypto.getRandomValues(u); for (var i = 0; i < u.length; i++) a += ('0' + u[i].toString(16)).slice(-2); } catch (e) { a = Date.now().toString(36) + Math.random().toString(36).slice(2, 12); } return a; }
  function later(ms, f) {
    var t = setTimeout(go, ms), done = false;
    function go() { if (done) return; if (document.hidden) return; done = true; clearTimeout(t); document.removeEventListener('visibilitychange', go); f(); }
    document.addEventListener('visibilitychange', go);   // 폰에서 앱이 뒤로 가 있으면 타이머가 멈추니, 다시 보이면 바로
  }
  function send(fn, args, ok, fail, uo, n, rid, t0) {
    if (fn === 'getWebAppUrl') { setTimeout(function () { ok && ok(location.origin + location.pathname, uo); }); return; }   /* 전용 링크는 이 화면 주소로 */
    if (locked || !(k || vv)) { showGate(); return; }
    n = n || 0;
    if (!n && BOOT_HOLD.test(fn)) {   /* 1202 첫 화면: 줄 세우기 · 같은 읽기 함께 받기 */
      if (bootQ) { bootQ.push({ fn: fn, args: args, ok: ok, fail: fail, uo: uo }); return; }
      if (FB && !noBatch && (B_LIGHT.test(fn) || B_HEAVY.test(fn))) { lateQ.push({ fn: fn, args: args, ok: ok, fail: fail, uo: uo }); if (!lateT) lateT = setTimeout(function () { var l = lateQ; lateQ = []; lateT = 0; flushBatch(l); }, Math.max(150, bootT0 + 6200 - Date.now())); return; }   /* 앱은 켜고 약 6초 동안 위젯을 1초 간격으로 나눠 부름 → 그 사이 늦게 온 것들은 6.2초에 한 번에(7개 → 2묶음) · 그 뒤로는 0.15초 */
      var sk = fn + '|' + JSON.stringify(args);
      if (same[sk]) { same[sk].push([ok, fail, uo]); return; }
      var w = same[sk] = [[ok, fail, uo]];
      ok = function (j) { delete same[sk]; w.forEach(function (c) { if (c[0]) c[0](j, c[2]); }); };
      fail = function (e) { delete same[sk]; w.forEach(function (c) { if (c[1]) c[1](e, c[2]); else console.error(fn, e); }); };
    }
    if (!n && fn === 'getAllDashboardData' && bootQ) {   // 대시보드 답을 그린 다음 줄 선 위젯 출발
      var ok0 = ok, fail0 = fail;
      ok = function (j, u) { try { if (ok0) ok0(j, u); } finally { setTimeout(bootOpen, 0); } };
      fail = function (e, u) { try { if (fail0) fail0(e, u); else console.error(fn, e); } finally { setTimeout(bootOpen, 0); } };
    }
    var pp = null; if (!n && pre && fn === 'getAllDashboardData' && args.length === 1 && args[0] === false) { pp = pre; pre = null; }   // 머리에서 미리 보낸 답을 한 번만 씀
    if (!rid && !/^(get|list|search)/.test(fn)) rid = newRid();   // 읽기는 번호 없이 (다시 해도 안전)
    t0 = t0 || Date.now();   /* 1202 G1 폰이 잠겨 몇 시간 뒤 다시 보내는 건 그만 (서버 같은 번호 기억 = 6시간) → 실패로 알리고 사람이 입고내역 확인 */
    var again = function (e) { if (n >= RETRY_MS.length || Date.now() - t0 > 5 * 3600e3) { if (fail) fail(e, uo); else console.error(fn, e); return; } later(RETRY_MS[n], function () { send(fn, args, ok, fail, uo, n + 1, rid, t0); }); };
    (pp || post(fn, args, k, 0, rid)).then(function (j) {
      if (j && j.__auth) { locked = true; showGate(j.__err); return; }
      if (j && j.__ro) { roToast(); return; }   // 보기 전용 — 저장 안 됨 (실패 창 대신 안내 한 번)
      if (j && j.__busy) { again(new Error(j.__err)); return; }   // 앞의 같은 요청이 아직 처리 중
      if (j && j.__err) { if (fail) fail(new Error(j.__err), uo); else console.error(fn, j.__err); return; }
      ok && ok(j, uo);
    }, function (e) {
      if (/fetch|network|load|서버가 잠깐/i.test(String(e && e.message || e))) { again(e); return; }
      if (fail) fail(e, uo); else console.error(fn, e);
    });
  }
  var lastTap = 0, lastRo = 0;
  document.addEventListener('pointerdown', function () { lastTap = Date.now(); }, true);
  function roToast() {   // 화면이 알아서 보내는 기록(사용 로그 등)엔 조용히 · 직접 누른 뒤에만 안내
    var now = Date.now();
    if (now - lastTap > 8000 || now - lastRo < 3000) return;
    lastRo = now;
    if (typeof window.showToast === 'function') window.showToast('👀 보기 전용이라 실제로 바뀌지 않아요', 2600);
  }
  if (vv) {   // 보기 전용 띠
    var band = function () {
      if (!document.body) { document.addEventListener('DOMContentLoaded', band); return; }
      var nm = q.get('me') || ''; try { nm = nm || localStorage.getItem('s_selected_member') || ''; } catch (e) {}
      var b = document.createElement('div'); b.id = 'ryViewBand'; b.setAttribute('role', 'status');
      b.setAttribute('style', 'position:fixed;left:50%;bottom:calc(env(safe-area-inset-bottom) + 12px);transform:translateX(-50%);z-index:2147483000;pointer-events:none;background:rgba(16,24,40,.88);color:#fff;font:600 13px/1.3 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",Pretendard,sans-serif;padding:8px 14px;border-radius:999px;white-space:nowrap;box-shadow:0 4px 14px rgba(16,24,40,.2)');
      b.textContent = '👀 보기 전용' + (nm ? ' · ' + nm + '님' : '');   // 누르면 '실제로 바뀌지 않아요' 안내가 따로 뜸
      if (k) {   // 직원 기기(MJ 가 대표 화면 확인) — 띠를 누르면 원래 내 화면으로
        b.textContent += ' · 눌러서 나가기'; b.style.pointerEvents = 'auto'; b.style.cursor = 'pointer';
        b.onclick = function () { try { sessionStorage.removeItem(VK); } catch (e) {} location.href = location.pathname; };
      }
      document.body.appendChild(b);
    };
    band();
  }
  function runner(ok, fail, uo) {
    return new Proxy({}, { get: function (_, name) {
      if (name === 'withSuccessHandler') return function (f) { return runner(f, fail, uo); };
      if (name === 'withFailureHandler') return function (f) { return runner(ok, f, uo); };
      if (name === 'withUserObject') return function (o) { return runner(ok, fail, o); };
      return function () { send(String(name), [].slice.call(arguments), ok, fail, uo); };
    } });
  }
  window.google = { script: { run: runner(null, null), url: { getLocation: function (cb) {
    var p = {}, ps = {}; q.forEach(function (v, key) { p[key] = v; (ps[key] = ps[key] || []).push(v); });
    cb({ parameter: p, parameters: ps, hash: location.hash.slice(1) });
  } } } };

  var gate = null;
  function showGate(msg) {
    if (/KAKAOTALK/i.test(navigator.userAgent || '')) return;   /* 1023 카톡 안에선 '브라우저로 열기' 안내만 (암호는 넘어간 브라우저에서) */
    if (!document.body) { document.addEventListener('DOMContentLoaded', function () { showGate(msg); }); return; }
    if (gate) { if (msg) gate.querySelector('.m').textContent = msg; return; }
    gate = document.createElement('div'); gate.id = 'ryGate';
    gate.setAttribute('style', 'position:fixed;inset:0;z-index:2147483647;background:#F2F4F7;display:flex;align-items:center;justify-content:center;padding:20px;font-family:-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",Pretendard,sans-serif;color:#101828');
    gate.innerHTML = '<form style="width:min(340px,100%);background:#fff;border:1px solid #E4E7EC;border-radius:20px;padding:26px 22px;box-shadow:0 2px 12px rgba(16,24,40,.06);text-align:center">'
      + '<img src="ry-icon-192.png" alt="레디영" width="64" height="64" style="border-radius:16px;display:block;margin:0 auto">'
      + '<h1 style="font-size:18px;font-weight:800;margin:14px 0 4px">성수레디영약국</h1>'
      + '<p style="font-size:13px;color:#667085;margin:0 0 18px;line-height:1.6">직원 전용입니다. 받으신 암호를 넣어주세요.<br>한 번 넣으면 이 기기에 기억돼요.</p>'
      + '<input type="password" autocomplete="current-password" aria-label="암호" placeholder="암호" style="width:100%;min-height:52px;border:1px solid #E4E7EC;border-radius:14px;padding:0 14px;font-size:17px;font-weight:700;text-align:center;letter-spacing:2px;box-sizing:border-box;outline-color:#1B57E0">'
      + '<button style="width:100%;min-height:52px;margin-top:10px;border:0;border-radius:14px;background:#1B57E0;color:#fff;font-size:16px;font-weight:800;cursor:pointer">들어가기</button>'
      + '<p class="m" role="alert" style="min-height:18px;margin:10px 0 0;font-size:13px;font-weight:700;color:#B42318"></p></form>';
    document.body.appendChild(gate);
    var f = gate.querySelector('form'), inp = gate.querySelector('input'), btn = gate.querySelector('button'), m = gate.querySelector('.m');
    if (msg) m.textContent = msg;
    setTimeout(function () { inp.focus(); }, 50);
    f.addEventListener('submit', function (ev) {
      ev.preventDefault(); var code = inp.value.trim(); if (!code) return;
      btn.disabled = true; btn.textContent = '확인 중…'; m.textContent = '';
      post('getDataVersion', [], code).then(function (j) {
        if (j && j.__auth) { btn.disabled = false; btn.textContent = '들어가기'; m.textContent = j.__err || '암호가 달라요'; return; }
        try { localStorage.setItem(KEY, code); } catch (e) {}
        location.reload();
      }, function () { btn.disabled = false; btn.textContent = '들어가기'; m.textContent = '서버에 연결하지 못했어요. 잠시 뒤 다시 해주세요.'; });
    });
  }
})();
/* 1013 오래 열어 둔 탭은 옛 판 그대로였다(약국 PC가 며칠째 1007d 사용 → 이미 고친 화면 밀림이 계속 보임).
   → 10분마다·화면에 돌아올 때 새 판이 올라왔는지 보고, 새 판이면 손 놓고 있을 때(입력 중·창 열림 아님, 2분 넘게 조작 없음) 또는 다른 앱에 갔다 올 때 조용히 새로고침 */
(function () {
  if (!/github\.io$/.test(location.hostname)) return;
  var meta = document.querySelector('meta[name="ry-build"]'), cur = meta && meta.content, fresh = false, lastAct = Date.now();
  if (!cur) return;
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach(function (ev) { addEventListener(ev, function () { lastAct = Date.now(); }, { capture: true, passive: true }); });
  function hold() { try { return !!localStorage.getItem('ry_np_pending') || !!document.querySelector('#npSheet.on, #invDim, #qinBox'); } catch (e) { return false; } }   /* 1116 새 상품 등록 중(사진 찍으러 카메라 갔다 와도) · 입고하기 창이 열려 있으면 새로고침 안 함 */
  function busy() { var a = document.activeElement; return hold() || (window.__ryInflight > 0) || (a && /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)) || document.body.style.position === 'fixed' || Date.now() - lastAct < 120000; }
  function check() {
    if (fresh) return;
    /* 1109 점검: ?ryv 로 새 판을 보고 새로고침했는데 정작 새로고침은 캐시된 옛 판을 받아 다시 '새 판' → 성수 폰 세트 화면에서 30분에 6번 튕김. 새로고침이 받을 주소 그대로 확인 */
    fetch(location.pathname, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      var m = /name="ry-build" content="([^"]+)"/.exec(t || ''); if (m && m[1] !== cur) fresh = true;
    }, function () {});
  }
  setInterval(function () { if (fresh && !busy()) location.reload(); }, 15000);
  setInterval(check, 600000); setTimeout(check, 60000);
  var hidAt = 0;   /* 1109 점검: 1초 알림창만 내려도 새로고침돼 보던 화면이 처음으로 → 30초 넘게 나갔다 올 때만 */
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden') { hidAt = Date.now(); return; } if (fresh && Date.now() - hidAt > 30000 && !(window.__ryInflight > 0) && !hold()) location.reload(); else check(); });
})();
/* 1023 MJ '이름 설정과 설치를 바로' — 크롬이 설치할 수 있다고 알려 주면(beforeinstallprompt) 이름을 고른 뒤 아래에 [📲 앱으로 설치] 한 번
   아이폰 사파리는 설치 버튼을 웹에서 띄울 수 없어 '공유 → 홈 화면에 추가' 안내만. 이미 설치된 앱 안 · [나중에] 누른 날은 안 띄움 */
(function () {
  var ev = null, ua = navigator.userAgent || '', ios = /iPhone|iPad|iPod/i.test(ua) && !/CriOS|FxiOS|KAKAOTALK/i.test(ua);
  var inApp = function () { try { return matchMedia('(display-mode: standalone)').matches || navigator.standalone === true; } catch (e) { return false; } };
  var today = function () { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); ev = e; offer(); });
  function offer() {
    if (inApp() || document.getElementById('ryInst') || /KAKAOTALK/i.test(ua) || !(ev || ios)) return;
    var me = ''; try { me = localStorage.getItem('s_selected_member') || ''; if (localStorage.getItem('ry_inst_no') === today()) return; } catch (x) {}
    if (!me || !document.body) return;
    var d = document.createElement('div'); d.id = 'ryInst'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', '앱으로 설치');
    d.setAttribute('style', 'position:fixed;left:12px;right:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:10090;background:#fff;border:1px solid #E4E7EC;border-radius:18px;box-shadow:0 12px 32px -8px rgba(16,24,40,.35);padding:14px;display:flex;align-items:center;gap:10px;font-family:inherit');
    d.innerHTML = '<div style="flex:1;min-width:0;font-size:15px;line-height:1.45;color:#101828"><b>📲 ' + me + ' 님 앱으로 설치</b><br><span style="font-size:13px;color:#475467">' + (ev ? '홈 화면에 아이콘이 생기고 열 때마다 내 이름으로 열려요' : '아래 <b>공유</b> 버튼 → <b>홈 화면에 추가</b>') + '</span></div>'
      + (ev ? '<button type="button" data-go style="flex:none;min-height:48px;padding:0 16px;border:0;border-radius:12px;background:#155EEF;color:#fff;font-size:16px;font-weight:800">설치</button>' : '')
      + '<button type="button" data-no style="flex:none;min-height:48px;padding:0 12px;border:0;border-radius:12px;background:#F2F4F7;color:#344054;font-size:14px;font-weight:700">나중에</button>';
    var go = d.querySelector('[data-go]');
    if (go) go.onclick = function () { var e = ev; ev = null; d.remove(); try { e.prompt(); } catch (x) {} };
    d.querySelector('[data-no]').onclick = function () { try { localStorage.setItem('ry_inst_no', today()); } catch (x) {} d.remove(); };
    document.body.appendChild(d);
  }
  window.ryInstallOffer = offer;
  window.addEventListener('load', function () { setTimeout(offer, 1500); });
})();
(function () {
  /* 1109 화면 정돈(unslop.js) — 문준 화면에만. 끄기 ?unslop=0 · 다시 켜기 ?unslop=1 (기기에 기억) */
  try {
    var q = new URLSearchParams(location.search), u = q.get('unslop');
    if (u === '0' || u === '1') localStorage.setItem('ry_unslop', u);
    (function () { var g = function () { var s = document.createElement('script'); s.src = 'hg.js?v=1202a'; document.body.appendChild(s); }; if (document.readyState === 'complete') g(); else window.addEventListener('load', g); })();   /* 1202 MJ '직원들도 판매목표 카드 똑같이' — 모두에게 */
    var me = q.get('me') || localStorage.getItem('s_selected_member') || '';
    if (me !== '문준') return;
    /* 1122 업그레이드 S1 시각 정돈(s1.js, unslop 대신) — 문준 화면에만. 끄기 ?s1=0 · 다시 켜기 ?s1=1 (기기에 기억) */
    var s1 = q.get('s1'); if (s1 === '0' || s1 === '1') localStorage.setItem('ry_s1', s1);
    var src = localStorage.getItem('ry_s1') !== '0' ? 's1.js?v=1202fl' : localStorage.getItem('ry_unslop') === '0' ? '' : 'unslop.js?v=1110s';
    if (!src) return;
    var go = function () { var s = document.createElement('script'); s.src = src; document.body.appendChild(s); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
  } catch (e) {}
})();
