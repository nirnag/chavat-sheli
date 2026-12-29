// פאנל המנהלים של חוות שלי
import { firebaseConfig, ADMIN_EMAILS, SOURCE_NAMES } from './firebase-config.js?v=5';
const $ = id => document.getElementById(id);

const V = '10.12.2';
const { initializeApp } = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
const A = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-auth.js`);
const F = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
const app = initializeApp(firebaseConfig);
const auth = A.getAuth(app), db = F.getFirestore(app);

$('login').onclick = () => A.signInWithPopup(auth, new A.GoogleAuthProvider()).catch(e => $('gmsg').textContent = 'הכניסה נכשלה: ' + e.code);
$('out').onclick = () => A.signOut(auth);

let clicks = [], leads = [], unsub = [], tab = 'open';
const toDate = t => t?.toDate ? t.toDate() : new Date();
const dayKey = d => d.toLocaleDateString('en-CA');
const fmt = d => d.toLocaleString('he-IL', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' });
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const srcName = s => SOURCE_NAMES[s] || s;
const intl = p => { let d = String(p).replace(/\D/g, ''); if (d.startsWith('0')) d = '972' + d.slice(1); return d; };
// סטטוס: new = ממתין, talked = שוחחנו, booked = שוחחנו וקבע תור (פניות ישנות עם "טופל" נחשבות "שוחחנו")
const st = l => ['new', 'talked', 'booked'].includes(l.status) ? l.status : (l.done ? 'talked' : 'new');
const ST_NAME = { new: 'ממתין', talked: 'שוחחנו', booked: 'קבע תור' };

A.onAuthStateChanged(auth, user => {
  unsub.forEach(u => u()); unsub = [];
  const ok = user && ADMIN_EMAILS.map(e => e.toLowerCase()).includes((user.email || '').toLowerCase());
  $('gate').hidden = !!ok; $('app').hidden = !ok; $('who').hidden = !user;
  $('email').textContent = user?.email || '';
  if (user && !ok) $('gmsg').textContent = 'החשבון ' + user.email + ' לא מורשה לפאנל.';
  if (!ok) return;
  const q = c => F.query(F.collection(db, c), F.orderBy('at', 'desc'), F.limit(5000));
  const fail = e => { $('gmsg').textContent = 'אין הרשאה לקרוא – בדקו את כללי Firestore (' + e.code + ')'; $('gate').hidden = false; };
  unsub.push(F.onSnapshot(q('clicks'), s => { clicks = s.docs.map(d => ({ id: d.id, ...d.data(), at: toDate(d.data().at) })); render(); }, fail));
  unsub.push(F.onSnapshot(q('leads'), s => { leads = s.docs.map(d => ({ id: d.id, ...d.data(), at: toDate(d.data().at) })); render(); }, fail));
});

$('range').onchange = () => render();
const setTab = t => { tab = t; $('tOpen').setAttribute('aria-selected', t === 'open'); $('tDone').setAttribute('aria-selected', t === 'done'); render(); };
$('tOpen').onclick = () => setTab('open');
$('tDone').onclick = () => setTab('done');

function render() {
  const days = +$('range').value;
  const from = days ? new Date(new Date().setHours(0, 0, 0, 0) - (days - 1) * 864e5) : new Date(0);
  const C = clicks.filter(c => c.at >= from), L = leads.filter(l => l.at >= from);
  const booked = L.filter(l => st(l) === 'booked').length;
  $('kClicks').textContent = C.length;
  $('kLeads').textContent = L.length;
  $('kOpen').textContent = leads.filter(l => st(l) === 'new').length;
  $('kBooked').textContent = booked;
  $('kConv').textContent = L.length ? Math.round(booked / L.length * 100) + '%' : '–';

  // גרף 14 ימים
  const ds = [...Array(14)].map((_, i) => new Date(Date.now() - (13 - i) * 864e5));
  const cnt = arr => { const m = {}; arr.forEach(x => { const k = dayKey(x.at); m[k] = (m[k] || 0) + 1; }); return m; };
  const cm = cnt(clicks), lm = cnt(leads);
  const max = Math.max(1, ...ds.map(d => cm[dayKey(d)] || 0));
  $('chart').innerHTML = ds.map(d => {
    const k = dayKey(d), c = cm[k] || 0, l = lm[k] || 0;
    return `<div class="col" title="${c} לחיצות, ${l} השאירו מספר"><em>${c || ''}</em>
      <div style="display:flex;gap:2px;align-items:flex-end;width:100%;justify-content:center;height:100%">
      <i style="height:${c / max * 100}%"></i><i class="ld" style="height:${l / max * 100}%"></i></div>
      <small>${d.getDate()}/${d.getMonth() + 1}</small></div>`;
  }).join('');

  // מקורות: לחיצות, פניות, קבעו תור
  const rows = bySource(C, L);
  $('src').innerHTML = rows.length ? rows.map(r => `<tr><td>${esc(srcName(r.src))}</td><td>${r.clicks}</td><td>${r.leads}</td><td><b>${r.booked}</b></td></tr>`).join('')
    : '<tr><td colspan="4" class="empty">עוד אין נתונים בטווח הזה</td></tr>';

  // רשימות: ממתינים / טופלו
  const open = L.filter(l => st(l) === 'new'), done = L.filter(l => st(l) !== 'new');
  $('nOpen').textContent = open.length; $('nDone').textContent = done.length;
  $('ltab').classList.toggle('hide-st', tab === 'open');
  $('hint').textContent = tab === 'open' ? 'אחרי שיחה סמנו "שוחחנו", ואם נקבע תור – "קבע תור". הפנייה תעבור לרשימת "טופלו".'
    : 'אפשר לשנות בין "שוחחנו" ל"קבע תור", או להחזיר את הפנייה לרשימת הממתינים.';
  const list = tab === 'open' ? open : done;
  $('leads').innerHTML = list.length ? list.map(l => {
    const s = st(l);
    const btns = s === 'new'
      ? `<button class="st" data-st="talked" data-id="${l.id}" type="button">💬 שוחחנו</button>
         <button class="st bk" data-st="booked" data-id="${l.id}" type="button">📅 קבע תור</button>`
      : `${s === 'talked' ? `<button class="st bk" data-st="booked" data-id="${l.id}" type="button">📅 קבע תור</button>`
                          : `<button class="st" data-st="talked" data-id="${l.id}" type="button">💬 לא קבע – רק שוחחנו</button>`}
         <button class="st" data-st="new" data-id="${l.id}" type="button">↺ להחזיר לממתינים</button>`;
    return `<tr><td class="t">${fmt(l.at)}</td><td>${esc(l.name) || '—'}${l.manual ? '<span class="mtag">ידני</span>' : ''}${l.note ? `<span class="note">${esc(l.note)}</span>` : ''}</td><td class="ph">${esc(l.phone) || '—'}</td><td>${esc(srcName(l.src))}</td>
      <td class="stc"><span class="badge ${s}">${ST_NAME[s]}</span></td>
      <td class="a"><div class="acts">
        ${intl(l.phone) ? `<a class="w" href="https://wa.me/${intl(l.phone)}" target="_blank" rel="noopener">וואטסאפ</a>
        <a class="c" href="tel:+${intl(l.phone)}">חיוג</a>` : ''}
        ${btns}
        <button class="del" data-del="${l.id}" type="button">מחיקה</button></div></td></tr>`;
  }).join('') : `<tr><td colspan="6" class="empty">${tab === 'open' ? 'אין פניות שממתינות לחזרה 🎉' : 'עוד אין פניות שטופלו בטווח הזה'}</td></tr>`;
}

function bySource(C, L) {
  const m = {};
  const get = s => m[s] ||= { src: s, clicks: 0, leads: 0, talked: 0, booked: 0 };
  C.forEach(c => get(c.src).clicks++);
  L.forEach(l => { const r = get(l.src); r.leads++; const s = st(l); if (s !== 'new') r.talked++; if (s === 'booked') r.booked++; });
  return Object.values(m).sort((a, b) => b.clicks - a.clicks || b.leads - a.leads);
}

$('leads').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  try {
    if (d.st) { b.disabled = true; await F.updateDoc(F.doc(db, 'leads', d.id), { status: d.st, done: d.st !== 'new', statusAt: F.serverTimestamp() }); }
    if (d.del) {
      if (d.sure !== '1') { d.sure = '1'; b.textContent = 'בטוח? למחוק'; setTimeout(() => { d.sure = ''; b.textContent = 'מחיקה'; }, 3000); return; }
      await F.deleteDoc(F.doc(db, 'leads', d.del));
    }
  } catch (err) { b.disabled = false; $('hint').textContent = 'הפעולה נכשלה: ' + err.code; }
});

// ייצוא לאקסל: גיליון של כל הפניות + גיליון סיכום לפי מקור
const loadXLSX = () => window.XLSX ? Promise.resolve(window.XLSX) : new Promise((ok, no) => {
  const s = Object.assign(document.createElement('script'), { src: 'vendor/xlsx.mini.min.js', onload: () => ok(window.XLSX), onerror: no });
  document.head.append(s);
});
// מונע הרצת נוסחאות זדוניות שהוזנו בשם (CSV/Excel injection)
const safe = v => { v = String(v ?? ''); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; };

$('xlsx').onclick = async () => {
  const btn = $('xlsx'); btn.disabled = true;
  try {
    const X = await loadXLSX();
    const sorted = [...leads].sort((a, b) => b.at - a.at);
    const head = ['תאריך פנייה', 'שם', 'טלפון', 'הגיע/ה מ', 'סטטוס', 'נרשם/ה בפועל (קבע תור)', 'הערה', 'איך נוסף'];
    const ws1 = X.utils.aoa_to_sheet([head, ...sorted.map(l => [l.at, safe(l.name) || '—', safe(l.phone), srcName(l.src), ST_NAME[st(l)], st(l) === 'booked' ? 'כן' : 'לא', safe(l.note), l.manual ? 'ידני' : 'דרך הקישור'])],
      { cellDates: true, dateNF: 'dd/mm/yyyy hh:mm' });
    ws1['!cols'] = [{ wch: 17 }, { wch: 18 }, { wch: 15 }, { wch: 15 }, { wch: 10 }, { wch: 22 }, { wch: 30 }, { wch: 12 }];
    ws1['!autofilter'] = { ref: `A1:H${sorted.length + 1}` };

    const rows = bySource(clicks, leads), n = rows.length, P = "'פניות'";
    const aoa = [['מקור', 'לחיצות על הקישור', 'השאירו מספר', 'שוחחנו איתם', 'נרשמו בפועל (קבעו תור)', '% נרשמו מתוך הפניות']];
    rows.forEach((r, i) => {
      const k = i + 2;
      aoa.push([srcName(r.src), r.clicks,
        { t: 'n', v: r.leads, f: `COUNTIF(${P}!D:D,A${k})` },
        { t: 'n', v: r.talked, f: `COUNTIFS(${P}!D:D,A${k},${P}!E:E,"<>ממתין")` },
        { t: 'n', v: r.booked, f: `COUNTIFS(${P}!D:D,A${k},${P}!F:F,"כן")` },
        { t: 'n', v: r.leads ? r.booked / r.leads : 0, f: `IF(C${k}=0,0,E${k}/C${k})`, z: '0%' }]);
    });
    const T = n + 2, sum = c => ({ t: 'n', f: `SUM(${c}2:${c}${n + 1})`, v: rows.reduce((a, r) => a + r[{ B: 'clicks', C: 'leads', D: 'talked', E: 'booked' }[c]], 0) });
    const tl = rows.reduce((a, r) => a + r.leads, 0), tb = rows.reduce((a, r) => a + r.booked, 0);
    aoa.push(['סה"כ', sum('B'), sum('C'), sum('D'), sum('E'), { t: 'n', f: `IF(C${T}=0,0,E${T}/C${T})`, v: tl ? tb / tl : 0, z: '0%' }]);
    const ws2 = X.utils.aoa_to_sheet(aoa);
    ws2['!cols'] = [{ wch: 16 }, { wch: 16 }, { wch: 13 }, { wch: 13 }, { wch: 22 }, { wch: 20 }];

    const wb = X.utils.book_new();
    X.utils.book_append_sheet(wb, ws2, 'סיכום לפי מקור');
    X.utils.book_append_sheet(wb, ws1, 'פניות');
    wb.Workbook = { Views: [{ RTL: true }] };
    X.writeFile(wb, `לקוחות-חוות-שלי-${new Date().toLocaleDateString('en-CA')}.xlsx`);
  } catch (e) { $('hint').textContent = 'הייצוא נכשל, נסו שוב'; console.warn(e); }
  btn.disabled = false;
};

// הוספה ידנית: שם חובה, כל השאר אופציונלי
const SRC_OPTS = ['manual', 'phone', 'friend', 'facebook', 'instagram', 'whatsapp', 'ad', 'site', 'kids', 'beit-halochem', 'other'];
$('aSrc').innerHTML = SRC_OPTS.map(s => `<option value="${s}">${esc(srcName(s))}</option>`).join('');
const toggleAdd = open => {
  $('addForm').hidden = !open; $('addBtn').setAttribute('aria-expanded', open);
  if (open) { $('addForm').reset(); $('aErr').textContent = ''; $('aDate').value = new Date().toLocaleDateString('en-CA'); $('aName').focus(); }
};
$('addBtn').onclick = () => toggleAdd($('addForm').hidden);
$('aCancel').onclick = () => toggleAdd(false);
$('addForm').addEventListener('submit', async e => {
  e.preventDefault();
  const name = $('aName').value.replace(/[<>{}]/g, '').replace(/^[\s=+@-]+/, '').trim().slice(0, 60);
  const phone = $('aPhone').value.replace(/[^0-9+() -]/g, '').trim().slice(0, 20);
  const note = $('aNote').value.replace(/[<>{}]/g, '').trim().slice(0, 300);
  const status = $('aSt').value;
  if (!name) { $('aErr').textContent = 'חובה למלא שם'; $('aName').focus(); return; }
  if (phone && phone.replace(/\D/g, '').length < 9) { $('aErr').textContent = 'מספר הטלפון קצר מדי – תקנו או השאירו ריק'; $('aPhone').focus(); return; }
  // תאריך: היום = עכשיו, תאריך אחר = 12:00 באותו יום
  const dv = $('aDate').value, today = new Date().toLocaleDateString('en-CA');
  const at = !dv || dv === today ? F.serverTimestamp() : F.Timestamp.fromDate(new Date(dv + 'T12:00:00'));
  const btn = e.target.querySelector('.save'); btn.disabled = true;
  try {
    await F.addDoc(F.collection(db, 'leads'), { name, phone, src: $('aSrc').value, at, status, done: status !== 'new', note, manual: true });
    toggleAdd(false);
    if (status !== 'new' && tab === 'open') setTab('done'); else if (status === 'new' && tab === 'done') setTab('open');
    $('hint').textContent = 'הפנייה של ' + name + ' נוספה ✓';
  } catch (err) { $('aErr').textContent = 'השמירה נכשלה: ' + err.code; }
  btn.disabled = false;
});
