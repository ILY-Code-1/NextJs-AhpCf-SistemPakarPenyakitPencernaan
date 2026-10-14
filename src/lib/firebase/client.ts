import { getApps, initializeApp, type FirebaseApp, type FirebaseOptions } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let dbEmulatorConnected = false;
let authEmulatorConnected = false;

const useEmulator = process.env.NEXT_PUBLIC_USE_FIREBASE_EMULATOR === 'true';

function readConfig(): FirebaseOptions {
  if (useEmulator) {
    return {
      apiKey: 'demo-key',
      authDomain: 'demo.local',
      projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? 'demo-gal-local',
      appId: 'demo-app-id',
    };
  }
  const config: FirebaseOptions = {
    apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
    authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
    projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
    storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
    appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  };
  if (!config.projectId) {
    throw new Error(
      'Firebase belum terkonfigurasi. Isi NEXT_PUBLIC_FIREBASE_* di .env.local (lihat .env.example), ' +
        'atau set NEXT_PUBLIC_USE_FIREBASE_EMULATOR=true untuk memakai emulator lokal.',
    );
  }
  return config;
}

export function getFirebaseApp(): FirebaseApp {
  if (appInstance) return appInstance;
  const existing = getApps()[0];
  appInstance = existing ?? initializeApp(readConfig());
  return appInstance;
}

export function getDb(): Firestore {
  if (dbInstance) return dbInstance;
  dbInstance = getFirestore(getFirebaseApp());
  if (useEmulator && !dbEmulatorConnected) {
    connectFirestoreEmulator(dbInstance, '127.0.0.1', 8080);
    dbEmulatorConnected = true;
  }
  return dbInstance;
}

export function getAuthClient(): Auth {
  if (authInstance) return authInstance;
  authInstance = getAuth(getFirebaseApp());
  if (useEmulator && !authEmulatorConnected) {
    connectAuthEmulator(authInstance, 'http://127.0.0.1:9099', { disableWarnings: true });
    authEmulatorConnected = true;
  }
  return authInstance;
}
