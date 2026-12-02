/* 1202 MJ '직원들도 판매목표 카드 똑같이' — s1.js(문준 전용)에서 판매 목표 카드(#ryHG)만 떼어 모든 사람 화면에. pages-shim 이 모두에게 불러옴.
   순서(1202 MJ): 검색창 → 세트 담당 → 판매목표. 끄기 = pages-shim 의 hg.js 한 줄 */
(function () {
  if (window.__hg) return; window.__hg = 1;
  var D = document, BR = '#155EEF', OK = '#067647';
  function slot() { return D.getElementById('ryMain'); }
  /* ---------- 1122 홈 '판매 목표 게이지' (plan §2-A · MJ '판매 목표 게이지 좋아') ----------
     이번 주 링(%) + 세트별 오늘 막대(세트 색) + 가장 가까운 세트 '🔥 N개만 더!' + 오늘 남은 합계 · 지금 내 담당 시간이면 한 줄.
     자료 = 이미 홈이 받는 SC.data(getSetChallenge, 4.5초 뒤·캐시 ry_sc) 그대로 — 새 서버 호출 없음. 누르면 📊 판매 목표(slOpen). */
  var hgCss = [   /* 1122 MJ '좀 더 간소화 · 칸이 너무 커' + '홈은 상태 요약만, 자세한 건 눌러서' → 링 + 한 줄 + 칩 한 줄 */
    '#ryHG{display:grid;grid-template-columns:44px 1fr;gap:10px;align-items:center;width:100%;min-height:44px;text-align:left;font:inherit;color:#111827;background:#fff;border:1px solid #EDEEF0;border-radius:20px;padding:8px 12px;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:transform .15s ease}',
    '#ryHG[hidden]{display:none!important}#ryHG span{display:block}#ryHG:active{transform:scale(.985)}#ryHG:focus-visible{outline:2px solid ' + BR + ';outline-offset:2px}',
    '#ryHG .hg-r{position:relative;width:44px;height:44px}#ryHG .hg-r svg{display:block;width:44px;height:44px;transform:rotate(-90deg)}',
    '#ryHG .hg-r circle{fill:none;stroke-width:3.6}#ryHG .hg-r .bg{stroke:#EDEEF0}#ryHG .hg-r .fg{stroke-linecap:round;transition:stroke-dasharray .9s cubic-bezier(.2,.8,.2,1)}',
    '#ryHG .hg-r b{position:absolute;inset:0;display:grid;place-content:center;font-size:12px;font-weight:600;font-variant-numeric:tabular-nums}',
    '#ryHG .hg-s{min-width:0;display:grid;gap:4px}',
    '#ryHG .hg-h{display:flex!important;align-items:center;gap:6px;font-size:13px;font-weight:600;color:#344054;min-width:0}',
    '#ryHG .hg-h>span{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#ryHG .hg-h>span.near{color:#B54708}#ryHG .hg-h>span.win{color:#067647}',
    '#ryHG .hg-h .hg-v{display:none;flex:none;font-size:12px;color:#B54708}#ryHG .hg-h .hg-v.ok{color:#067647}',
    '#ryHG .hg-h i{flex:none;font-style:normal;color:' + BR + ';font-size:15px;line-height:1}',
    '#ryHG .hg-c{display:flex!important;flex-wrap:wrap;gap:4px}',
    '#ryHG .hg-c>span{display:inline-block!important;padding:2px 8px 3px;border-radius:999px;background:#F5F6F8 no-repeat left bottom;font-size:12px;font-weight:600;color:#344054;white-space:nowrap;font-variant-numeric:tabular-nums;transition:background-size .9s cubic-bezier(.2,.8,.2,1)}',
    '#ryHG .hg-c>span.ok{color:#5F6672}#ryHG .hg-c>span.hot{background-color:#FFF4ED;color:#B54708;animation:hgPop .5s cubic-bezier(.2,1.5,.4,1) 1}',
    '@keyframes hgPop{50%{transform:scale(1.1)}}',
    '@media(min-width:601px){#ryHG .hg-h .hg-v{display:block}}',
    '@media(prefers-reduced-motion:reduce){#ryHG,#ryHG *{transition:none!important;animation:none!important}}'
].join('\n');
  var hgSt = D.createElement('style'); hgSt.id = 'ryHGcss'; hgSt.textContent = hgCss; D.head.appendChild(hgSt); try { hgSt.sheet.__us = 1; } catch (e) {}
  var hgEsc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  function hgData() {   // → null(이번 목표 없음) 또는 {wp, rows[{label,c,v,g,ok}], rem, near, done, n}
    if (typeof SC === 'undefined' || typeof scUse !== 'function') return null;
    if (!SC.data) { try { var c0 = JSON.parse(localStorage.getItem('ry_sc') || 'null'); if (c0 && c0.cfg) SC.data = c0; } catch (e) {} }
    var Dd = SC.data, w = Dd && Dd.cfg && Dd.cfg.weeks ? scUse() : null, t = Dd && Dd.today; if (!w || !t) return null;
    var sum = 0, G = 0, rows = [], pS = 0, pE = 0;
    SC_SETS.forEach(function (s) {
      var days = scDaysOf(w, s.k), wg = scWG(w, s.k); G += wg; days.forEach(function (d) { if (d <= t) sum += scV(d, s.k) || 0; if (d < t) { pS += scV(d, s.k) || 0; pE += wg / days.length; } });
      var g = scGoal(Dd.cfg, t, s.k); if (g > 0) { var v = scV(t, s.k) || 0; rows.push({ label: String(s.label || '').replace(/\s*\(.*\)\s*$/, ''), sh: typeof scShort === 'function' ? scShort(s.label) : s.label, c: s.c, v: v, g: g, ok: v >= g }); }
    });
    if (!rows.length && !G) return null;
    var open = rows.filter(function (r) { return !r.ok; }).sort(function (a, b) { return (a.g - a.v) - (b.g - b.v); });
    return { lag: pE >= 1 ? Math.round(pE - pS) : null, wp: G ? Math.round(sum / G * 100) : 0, rows: rows, near: open[0] || null, rem: open.reduce(function (a, r) { return a + r.g - r.v; }, 0), done: rows.length - open.length, n: rows.length, any: rows.some(function (r) { return r.v > 0; }) };
  }
  function hgMine() {   // 지금 시간대 세트 담당이 나면 true
    try { var t = sdToday(), sl = sdNowSlot(), me = currentSelectedMember; return !!(t && sl && me && t[sl] && (t[sl].cn === me || t[sl].jp === me)); } catch (e) { return false; }
  }
  function hgRender() {
    var mn = slot(); if (!mn) return;
    var el = D.getElementById('ryHG'), x = hgData();
    if (!x) { if (el) el.hidden = true; return; }   // 이번 목표 없으면 숨김
    if (!el) { el = D.createElement('button'); el.type = 'button'; el.id = 'ryHG'; el.onclick = function () { try { slOpen(); } catch (e) {} }; }
    hgSpot(el); el.hidden = false;
    var C = 2 * Math.PI * 15.9, wp = Math.min(100, x.wp), all = x.n && x.done === x.n, mine = hgMine();
    var near = x.near && x.near.g - x.near.v;
    var f = all ? ['win', '🏆 오늘 목표 전부 달성!']
      : !x.any ? ['', '첫 세트 팔리면 채워져요 🙌']
      : near <= 3 ? ['near', '🔥 ' + hgEsc(x.near.sh) + ' ' + near + '개만 더!']
      : ['', '🎯 ' + hgEsc(x.near.sh) + ' ' + near + '개 더 → 오늘 달성'];
    if (mine && !all) f[1] = '💪 내 담당 · ' + f[1];
    var key = JSON.stringify([x, mine]);
    if (el.__k === key) return; var first = !el.__k; el.__k = key;
    el.setAttribute('aria-label', '판매 목표 이번 주 ' + x.wp + '% — 자세히 보기');
    el.innerHTML = '<span class="hg-r"><svg viewBox="0 0 36 36" aria-hidden="true"><circle class="bg" cx="18" cy="18" r="15.9"/><circle class="fg" cx="18" cy="18" r="15.9" stroke="' + (x.wp >= 100 ? OK : BR) + '" stroke-dasharray="' + (first ? 0 : wp / 100 * C) + ' ' + C + '"/></svg><b>' + x.wp + '%</b></span>'
      + '<span class="hg-s"><span class="hg-h"><span class="' + f[0] + '">' + f[1] + '</span>'
      + (x.lag == null ? '' : x.lag <= 0 ? '<b class="hg-v ok">어제까지 순항 ✓</b>' : '<b class="hg-v">어제까지 ' + x.lag + '개 뒤처짐</b>') + '<i aria-hidden="true">›</i></span>'
      + '<span class="hg-c">' + x.rows.map(function (r) { var p = Math.min(100, Math.round(r.v / r.g * 100)); return '<span title="' + hgEsc(r.label) + '" class="' + (r.ok ? 'ok' : r === x.near && !all && x.any ? 'hot' : '') + '" style="background-image:linear-gradient(' + hgEsc(r.c) + ',' + hgEsc(r.c) + ');background-size:' + (first ? 0 : p) + '% 3px" data-w="' + p + '">' + hgEsc(r.sh) + ' ' + (r.ok ? '✓' : r.v + '/' + r.g) + '</span>'; }).join('') + '</span></span>';
    el.hidden = false;
    if (first) requestAnimationFrame(function () { requestAnimationFrame(function () {   // 처음 그릴 때만 링·막대 차오름
      var fg = el.querySelector('.fg'); if (fg) fg.setAttribute('stroke-dasharray', wp / 100 * C + ' ' + C);
      [].forEach.call(el.querySelectorAll('.hg-c>span'), function (i) { i.style.backgroundSize = i.getAttribute('data-w') + '% 3px'; });
    }); });
  }
  function hgSpot(el) {   // 1202 MJ '검색바를 판매목표보다 위쪽에' → 검색창 바로 아래 (검색창이 없으면 예전처럼 응원 줄 아래 · 본문 맨 위)
    var mn = slot(), say = D.getElementById('ryHeatSay'); if (!mn) return;
    var sb = mn.querySelector(':scope > .ry25-search');
    if (sb) {   // 1202 MJ '세트담당이 판매목표 위 검색바 밑으로' → 검색창 · 세트 담당 · 판매목표 순
      var sd = D.getElementById('sdCard'); if (sd && sd.parentNode === mn && sd.previousSibling !== sb) mn.insertBefore(sd, sb.nextSibling);
      var at = sd && sd.parentNode === mn ? sd : sb; if (el.previousSibling !== at) mn.insertBefore(el, at.nextSibling); return;
    }
    if (say && say.parentNode === mn) { if (el.previousSibling !== say) mn.insertBefore(el, say.nextSibling); }
    else if (el.parentNode !== mn) mn.insertBefore(el, mn.firstChild);
  }
  if (typeof window.scQuick === 'function') { var _scq = window.scQuick; window.scQuick = function () { var r = _scq.apply(this, arguments); try { hgRender(); } catch (e) {} return r; }; }
  try { hgRender(); } catch (e) {}
  setInterval(function () { var hg = D.getElementById('ryHG'); if (hg) hgSpot(hg); }, 1000);
  setInterval(function () { try { hgRender(); } catch (e) {} }, 30000);
})();
