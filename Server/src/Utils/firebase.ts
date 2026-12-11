import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// Verifying ID tokens needs only the project ID (Google's public keys are
// fetched automatically). A service account is optional and only needed for
// other Admin SDK features.
const getFirebaseApp = () => {
  if (getApps().length) return getApps()[0];

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n");

  if (!projectId) throw new Error("FIREBASE_PROJECT_ID is not set");

  return initializeApp(
    clientEmail && privateKey
      ? { credential: cert({ projectId, clientEmail, privateKey }), projectId }
      : { projectId }
  );
};

export const verifyIdToken = (token: string) =>
  getAuth(getFirebaseApp()).verifyIdToken(token);
