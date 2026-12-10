import { getApp, getApps, initializeApp, type FirebaseOptions } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Config pública de la app web de Firebase, desde .env (ver .env.example). No es secreta:
// la seguridad la dan las reglas de Firestore, no ocultar estas claves.
const firebaseConfig: FirebaseOptions = {
  apiKey: process.env.EXPO_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.EXPO_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.EXPO_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.EXPO_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.EXPO_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.EXPO_PUBLIC_FIREBASE_APP_ID,
  measurementId: process.env.EXPO_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

if (__DEV__ && (!firebaseConfig.apiKey || !firebaseConfig.projectId)) {
  console.warn('[firebase] Faltan variables EXPO_PUBLIC_FIREBASE_* en .env (ver .env.example).');
}

// Evita re-inicializar Firebase si el archivo se recarga (hot reload).
export const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
export const db = getFirestore(app);

let authInstance: Auth | null = null;

/**
 * Firebase Auth, creado solo cuando se usa (aún no hay login en la app).
 * PENDIENTE antes de usarlo en producción: persistir la sesión con AsyncStorage
 * (initializeAuth + getReactNativePersistence). Requiere instalar
 * @react-native-async-storage/async-storage y una nueva development build.
 */
export function getFirebaseAuth(): Auth {
  authInstance ??= getAuth(app);
  return authInstance;
}
