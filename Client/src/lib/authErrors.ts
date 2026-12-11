import { FirebaseError } from "firebase/app";

const messages: Record<string, string> = {
  "auth/invalid-credential": "Wrong email or password.",
  "auth/wrong-password": "Wrong email or password.",
  "auth/user-not-found": "Wrong email or password.",
  "auth/invalid-email": "That email address doesn't look right.",
  "auth/email-already-in-use": "An account with this email already exists. Sign in instead.",
  "auth/weak-password": "Choose a stronger password (at least 8 characters).",
  "auth/missing-password": "Enter your password.",
  "auth/too-many-requests": "Too many attempts. Wait a minute, or reset your password.",
  "auth/network-request-failed": "Can't reach the sign-in service. Check your connection.",
  "auth/popup-blocked": "Your browser blocked the Google window. Allow pop-ups and try again.",
  "auth/account-exists-with-different-credential":
    "This email is already registered with another sign-in method.",
  "auth/operation-not-allowed":
    "Email sign-in isn't switched on for this store yet. Use Google for now.",
  "auth/user-disabled": "This account has been disabled.",
};

/** A friendly message for a Firebase Auth error, or null if the user simply closed the popup. */
export const authErrorMessage = (err: unknown): string | null => {
  if (err instanceof FirebaseError) {
    if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request")
      return null;
    return messages[err.code] ?? "Something went wrong. Please try again.";
  }
  return "Something went wrong. Please try again.";
};
