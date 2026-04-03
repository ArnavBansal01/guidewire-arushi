const admin = require("firebase-admin");
const fs = require("fs");
const path = require("path");

let firebaseReady = false;
let firebaseInitError = null;

const getCredential = () => {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    const parsed = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    return admin.credential.cert(parsed);
  }

  if (
    process.env.FIREBASE_PROJECT_ID &&
    process.env.FIREBASE_CLIENT_EMAIL &&
    process.env.FIREBASE_PRIVATE_KEY
  ) {
    return admin.credential.cert({
      projectId: process.env.FIREBASE_PROJECT_ID,
      clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
      privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
    });
  }

  const keyPath = path.join(__dirname, "serviceAccountKey.json");
  if (fs.existsSync(keyPath)) {
    const serviceAccount = require("./serviceAccountKey.json");
    return admin.credential.cert(serviceAccount);
  }

  throw new Error("Firebase admin credentials are missing");
};

try {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: getCredential(),
    });
  }
  firebaseReady = true;
} catch (error) {
  firebaseInitError = error;
  console.error("Firebase admin init failed:", error.message);
}

const db = firebaseReady ? admin.firestore() : null;

module.exports = { admin, db, firebaseReady, firebaseInitError };
