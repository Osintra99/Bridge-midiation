import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { initializeFirestore, persistentLocalCache, persistentMultipleTabManager, setLogLevel } from "firebase/firestore";
import { getAnalytics } from "firebase/analytics";
import { getStorage } from "firebase/storage";

// ⚠️ تم تحديث الإعدادات بناءً على الكود الذي قدمته
const firebaseConfig = {
  apiKey: "AIzaSyBL7TuM1IEofEw4XsBk6W1DsjhtM4-fWBI",
  authDomain: "bridge--midiation.firebaseapp.com",
  databaseURL: "https://bridge--midiation-default-rtdb.europe-west1.firebasedatabase.app",
  projectId: "bridge--midiation",
  storageBucket: "bridge--midiation.firebasestorage.app",
  messagingSenderId: "391324100946",
  appId: "1:391324100946:web:672b7970bf3f268ca1728b",
  measurementId: "G-BYNJ0P12BS"
};

// 1. Singleton Pattern: Ensure we don't initialize twice
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

// 2. Initialize Auth
export const auth = getAuth(app);

// 3. Initialize Firestore with ROBUST offline persistence
export const db = initializeFirestore(app, {
  localCache: persistentLocalCache({
    tabManager: persistentMultipleTabManager()
  })
});

// 4. Initialize Storage
export const storage = getStorage(app);

// Suppress excessive logging regarding connection failures (common before DB creation)
setLogLevel('silent');

// 🔌 EMULATOR CONNECTION LOGIC (Optional)
if (typeof window !== 'undefined') {
  const hostname = window.location.hostname;
  if (hostname === "localhost" || hostname === "127.0.0.1") {
    console.log(`✅ App running in Development Mode on ${hostname}`);
  }
}

// 5. Initialize Analytics (Only in browser environment)
let analyticsInstance = null;
if (typeof window !== 'undefined') {
  try {
    analyticsInstance = getAnalytics(app);
  } catch (e) {
    console.warn("Analytics failed to load (likely ad-blocker)", e);
  }
}
export const analytics = analyticsInstance;