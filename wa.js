// עמוד הקישור לוואטסאפ: חובה להשאיר טלפון, נשמר ב-Firestore, ואז נפתח וואטסאפ.
import { WA_PHONE, WA_MESSAGES } from './firebase-config.js?v=5';
import { save, isMobile } from './track.js?v=4';

const ALIAS = { fb: 'facebook', ig: 'instagram', wa: '' };
const params = new URLSearchParams(location.search);
const pathSrc = (location.pathname.split('/').filter(Boolean).pop() || '').toLowerCase();
const clean = s => (s || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 30);
let src = clean(params.get('src')) || (/^(facebook|instagram|fb|ig|whatsapp|ad)$/.test(pathSrc) ? pathSrc : '');
src = ALIAS[src] ?? src;
if (!src) src = (/facebook|fb\./i.test(document.referrer) || params.has('fbclid')) ? 'facebook' : 'direct';
const waUrl = 'https://wa.me/' + WA_PHONE + '?text=' + encodeURIComponent(WA_MESSAGES[src] || WA_MESSAGES.default);
const openedAt = Date.now();

// כניסה נספרת פעם אחת בכל ביקור
let counted = false;
try { counted = sessionStorage.getItem('cs_click') === src; } catch (_) {}
if (!counted) {
  save('clicks', { src, mobile: isMobile(), ref: (document.referrer || '').slice(0, 200) });
  try { sessionStorage.setItem('cs_click', src); } catch (_) {}
}

// מנקים תווים שאין להם מקום בשם או בטלפון (הגנה מהזרקת קוד ומנוסחאות באקסל)
const cleanName = v => v.replace(/[<>{}]/g, '').replace(/^[\s=+@-]+/, '').trim().slice(0, 60);
const cleanPhone = v => v.replace(/[^0-9+() -]/g, '').trim().slice(0, 20);

document.getElementById('lead').addEventListener('submit', async e => {
  e.preventDefault();
  const phoneEl = document.getElementById('phone'), err = document.getElementById('err');
  const phone = cleanPhone(phoneEl.value), digits = phone.replace(/\D/g, '');
  const name = cleanName(document.getElementById('name').value);
  const valid = /^(05\d{8}|9725\d{8})$/.test(digits) || (digits.length >= 10 && digits.length <= 13 && !/^(0|972)/.test(digits));
  if (!valid) { err.textContent = 'נא להזין מספר נייד תקין (למשל 050-1234567)'; phoneEl.focus(); return; }
  err.textContent = '';
  const btn = e.target.querySelector('button'); btn.disabled = true; btn.lastChild.textContent = 'פותחים וואטסאפ…';

  // סינון בוטים: שדה נסתר שמולא, או שליחה תוך פחות משנייה וחצי
  const bot = document.getElementById('website').value !== '' || Date.now() - openedAt < 1500;
  // אותו מספר לא נשמר שוב באותו יום מאותו מכשיר (מונע כפילויות והצפה)
  let dup = false;
  try { const last = JSON.parse(localStorage.getItem('cs_lead') || '{}'); dup = last.d === digits && Date.now() - last.t < 864e5; } catch (_) {}
  if (!bot && !dup) {
    await save('leads', { name, phone, src, done: false, status: 'new' });
    try { localStorage.setItem('cs_lead', JSON.stringify({ d: digits, t: Date.now() })); } catch (_) {}
  }
  location.href = waUrl;
});
