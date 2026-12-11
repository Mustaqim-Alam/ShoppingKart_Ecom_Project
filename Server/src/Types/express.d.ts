import type { DecodedIdToken } from "firebase-admin/auth";

declare global {
  namespace Express {
    interface Request {
      // Set by verifyToken from the Firebase ID token
      firebaseUser?: DecodedIdToken;
      // Set by isAuthenticated / adminOnly from the database
      user?: { _id: string; role: "admin" | "user" };
    }
  }
}

export {};
