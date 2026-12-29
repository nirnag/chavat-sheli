// הגדרות Firebase של חוות שלי.
// מדביקים כאן את ה-firebaseConfig מ-Firebase Console → Project settings → Your apps → Web app.
// (המפתחות האלה ציבוריים מטבעם – האבטחה נעשית בכללי Firestore שבקובץ firestore.rules)
export const firebaseConfig = {
  apiKey: "AIzaSyC3Mpp83yQqrgtpGHo8ClTyxDTVHFIhH84",
  authDomain: "chavat-sheli.firebaseapp.com",
  projectId: "chavat-sheli",
  storageBucket: "chavat-sheli.firebasestorage.app",
  messagingSenderId: "379928264253",
  appId: "1:379928264253:web:4da5450a44c225435eb454"
};

// המיילים שמורשים להיכנס לפאנל המנהלים (חייבים להופיע גם ב-firestore.rules)
export const ADMIN_EMAILS = ["nirnagar11@gmail.com", "noybrush@gmail.com"];

// מספר הוואטסאפ של החווה (בפורמט בינלאומי, בלי + ובלי 0 בהתחלה)
export const WA_PHONE = "972584272327";

// ההודעה שנשלחת לפי מקור ההגעה (?src=...)
export const WA_MESSAGES = {
  facebook: "שלום, אשמח לקבל פרטים על הפעילות בחווה. הגעתי דרך הפייסבוק.",
  instagram: "שלום, אשמח לקבל פרטים על הפעילות בחווה. הגעתי דרך האינסטגרם.",
  whatsapp: "הגעתי דרך פרסום בקבוצת WhatsApp, אשמח לפרטים",
  ad: "הגעתי דרך המודעה, אשמח לפרטים",
  site: "שלום, אשמח לקבל פרטים על הפעילות בחווה. הגעתי דרך האתר.",
  default: "שלום, אשמח לקבל פרטים על הפעילות בחווה."
};

export const SOURCE_NAMES = { facebook: "פייסבוק", instagram: "אינסטגרם", whatsapp: "קבוצת וואטסאפ", ad: "מודעה", site: "האתר", direct: "ישיר", other: "אחר", kids: "ילדים", "beit-halochem": "בית הלוחם", manual: "הוספה ידנית", phone: "שיחת טלפון", friend: "המלצה מחבר/ה" };
