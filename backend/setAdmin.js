const { admin } = require("./config/firebase");

// 🔥 Paste your Firebase UID here
const uid ="7zVVmWINDhfgbE3c0kdO5yN5lql2";

admin.auth().setCustomUserClaims(uid, { admin: true })
  .then(() => {
    console.log("✅ Admin role assigned");
    process.exit();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });