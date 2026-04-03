const {
  admin,
  firebaseReady,
  firebaseInitError,
} = require("./config/firebase");

const uid = process.argv[2] || process.env.ADMIN_UID;

if (!uid) {
  console.error("Missing uid. Usage: node setAdmin.js <firebase_uid>");
  process.exit(1);
}

if (!firebaseReady) {
  console.error(
    firebaseInitError?.message || "Firebase admin credentials are missing",
  );
  process.exit(1);
}

admin
  .auth()
  .setCustomUserClaims(uid, { admin: true })
  .then(() => {
    console.log("✅ Admin role assigned");
    process.exit();
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
