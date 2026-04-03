// controllers/admin.controller.js
const { db, firebaseReady, firebaseInitError } = require("../config/firebase");

exports.getDashboardSummary = async (req, res) => {
  if (!firebaseReady || !db) {
    return res.status(503).json({
      error: "Admin dashboard data is unavailable",
      details:
        firebaseInitError?.message || "Firebase admin credentials are missing",
    });
  }

  try {
    const usersSnap = await db.collection("users").get();
    const claimsSnap = await db.collection("claims").get();
    const users = [];
    let activePolicies = 0;

    usersSnap.forEach((doc) => {
      const data = doc.data() || {};
      if (data.activePlan) {
        activePolicies += 1;
      }

      users.push({
        id: doc.id,
        fullName: data.fullName || "",
        email: data.email || "",
        phone: data.phone || "",
        platform: data.platform || "",
        city: data.city || "",
        trustScore: Number(data.trustScore || 0),
        activePlan: data.activePlan || "",
      });
    });

    let totalPayouts = 0;
    let fraudAlerts = 0;

    claimsSnap.forEach((doc) => {
      const data = doc.data() || {};
      const status = String(data.status || "").toUpperCase();

      if (status === "PAID" || status === "APPROVED") {
        totalPayouts += Number(data.amount || 0);
      }

      if (status === "FLAGGED" || status === "REJECTED") {
        fraudAlerts += 1;
      }
    });

    return res.json({
      users,
      stats: {
        totalUsers: users.length,
        activePolicies,
        totalPayouts,
        fraudAlerts,
      },
    });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};
