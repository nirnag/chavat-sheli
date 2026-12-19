# חוות שלי – טיולי סוסים שיקומיים

דף נחיתה לחוות סוסים שיקומית במושב שדמה – טיולי סוסים לפצועי חרבות ברזל, כוחות הביטחון, חיילים ומילואימניקים.

אתר סטטי: `index.html` + תיקיית `img`. לפרסום: GitHub Pages (Settings → Pages → Branch: main) או Firebase Hosting.

## קישור וואטסאפ עם מעקב + פאנל ניהול

- `wa.html?src=facebook` – הקישור לפרסום. סופר כל כניסה, מאפשר להשאיר מספר (לא חובה) ופותח וואטסאפ עם ההודעה המתאימה למקור.
- `admin.html` – פאנל ניהול (כניסה עם Google): מספר לחיצות, מקורות, מספרי טלפון שהושארו, סימון "טופל" וייצוא CSV.
- `firebase-config.js` – הגדרות Firebase, מייל המנהל, מספר הוואטסאפ וההודעות.
- `firestore.rules` – כללי אבטחה (מדביקים ב-Firebase Console → Firestore → Rules).

### הקמה חד-פעמית ב-Firebase
1. Firebase Console → פרויקט (קיים או חדש) → Build → Firestore Database → Create (Production mode).
2. Build → Authentication → Sign-in method → להפעיל Google.
3. Authentication → Settings → Authorized domains → להוסיף `nirnag.github.io`.
4. Project settings → Your apps → Web app → להעתיק את `firebaseConfig` לקובץ `firebase-config.js`.
5. להחליף את `ADMIN_EMAIL@gmail.com` במייל המנהל ב-`firebase-config.js` וב-`firestore.rules`, ולהדביק את הכללים ב-Firestore → Rules → Publish.
