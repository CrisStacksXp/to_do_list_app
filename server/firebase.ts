import { applicationDefault, cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

/**
 * Único ponto de inicialização do Admin SDK. Em serverless o módulo pode ser
 * reavaliado, por isso reaproveitamos o app existente quando há um.
 */
const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT;
const projectId = process.env.FIREBASE_PROJECT_ID;

if (!serviceAccountJson && !projectId) {
  throw new Error('Defina FIREBASE_SERVICE_ACCOUNT ou FIREBASE_PROJECT_ID.');
}

const app = getApps().length
  ? getApp()
  : initializeApp({
      credential: serviceAccountJson ? cert(JSON.parse(serviceAccountJson)) : applicationDefault(),
      ...(projectId ? { projectId } : {}),
    });

export const auth = getAuth(app);
export const db = getFirestore(app);
