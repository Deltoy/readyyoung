// boxSug 자가 점검 (node sug.test.js): 처음 보는 박스 바코드의 POS 이름 → 앱 상품 후보
const fs = require('fs'), src = fs.readFileSync(process.env.HOME + '/Desktop/레디영물류_배포/2_Index에_붙여넣기.txt', 'utf8');
const m = src.match(/function boxSug\(pos\) \{[\s\S]*?\n    \}\n/); if (!m) throw new Error('boxSug 못 찾음');
const RY_CAT = { items: [{ rowNumber: 1651, name: '파마티크 더마 부스트 젤리', note: '1박스 28포 20개' }, { rowNumber: 1421, name: '파마티크 골드 팩' }, { rowNumber: 9, name: '더마 젤리', note: '취급안함' }, { rowNumber: 7, name: '타이레놀' }] };
function boxKey(n) { return String(n || '').replace(/\s+/g, '').toLowerCase(); }
function boxNm(n) { var a = String(n || '').split('\n'); return { a: a[0], b: a.slice(1).join(' ').trim() }; }
eval(m[0]);
const r = boxSug('파마티크 피디알엔 더마부스트 젤리 28포').map(x => x.rowNumber);
if (r.join() !== '1651') throw new Error('후보가 다름: ' + r);
if (boxSug('').length || boxSug('abc').length || boxSug('타이레놀 500mg 10정').length) throw new Error('후보가 나오면 안 되는 이름');
console.log('sug ok');
