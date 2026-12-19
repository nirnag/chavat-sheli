// שמירת לחיצות ופניות ב-Firestore. אם Firebase לא מוגדר – לא עושה כלום, והאתר ממשיך לעבוד.
import { firebaseConfig } from './firebase-config.js?v=3';
const V = '10.12.2';
let db = null, fs = null, readyP = null;
const withTimeout = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]);
function ready() {
  if (!readyP) readyP = (async () => {
    if (!firebaseConfig.projectId) return;
    try {
      const app = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-app.js`);
      fs = await import(`https://www.gstatic.com/firebasejs/${V}/firebase-firestore.js`);
      db = fs.getFirestore(app.initializeApp(firebaseConfig));
    } catch (e) { console.warn('firebase', e); }
  })();
  return readyP;
}
export async function save(col, data) {
  await withTimeout(ready(), 2500);
  if (!db) return;
  try { await withTimeout(fs.addDoc(fs.collection(db, col), { ...data, at: fs.serverTimestamp() }), 2500); }
  catch (e) { console.warn('save', e); }
}
export const isMobile = () => /Mobi|Android|iPhone/i.test(navigator.userAgent);
