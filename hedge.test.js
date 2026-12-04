// node hedge.test.js — pages-shim.js 의 hedged() 만 뽑아 시험 (늦은 답·오류 페이지·연결 오류)
const src = require('fs').readFileSync(__dirname + '/pages-shim.js', 'utf8').split('/*HEDGE-BEGIN*/')[1].split('/*HEDGE-END*/')[0];
const hedged = new Function(src + '; return hedged;')();
const assert = require('assert');
const never = (sig) => new Promise((_, rej) => sig && sig.addEventListener('abort', () => rej(new Error('aborted'))));
const after = (ms, v) => () => new Promise(r => setTimeout(() => r(v), ms));
(async () => {
  let n = 0, t0 = Date.now();
  // 첫 요청은 멈춤, 두 번째가 답 → 기다린 시간(60ms)+답 시간 뒤 끝나고 3번째는 안 보냄
  let r = await hedged((s) => (++n === 1 ? never(s) : after(20, '{"ok":1}')()), 60, 3, 0);
  assert.strictEqual(r, '{"ok":1}'); assert.strictEqual(n, 2); assert(Date.now() - t0 < 200);
  // 빨리 온 답이면 한 번만 보냄
  n = 0; r = await hedged(() => (++n, after(5, '[]')()), 60, 3, 0); assert.strictEqual(n, 1);
  // 연결 오류 = 바로 실패 (다시 보내기는 호출한 쪽)
  n = 0; await assert.rejects(hedged(() => (++n, Promise.reject(new Error('Failed to fetch'))), 60, 3, 0), /Failed to fetch/); assert.strictEqual(n, 1);
  // 오류 페이지(HTML)만 오면 그 글을 그대로 넘김, 다른 요청이 살아 있으면 그 답을 기다림
  n = 0; r = await hedged(() => (++n === 1 ? after(80, '<!DOCTYPE html>')() : after(60, '{"v":2}')()), 30, 2, 0); assert.strictEqual(r, '{"v":2}');
  r = await hedged(after(5, '<!DOCTYPE html>'), 30, 2, 0); assert.strictEqual(r, '<!DOCTYPE html>');
  // 전부 멈추면 상한에서 'network timeout'
  await assert.rejects(hedged(never, 20, 3, 100), /network timeout/);
  console.log('hedge ok');
})().catch(e => { console.error(e); process.exit(1); });
