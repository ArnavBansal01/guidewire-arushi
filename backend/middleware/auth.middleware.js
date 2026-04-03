const {
  admin,
  firebaseReady,
  firebaseInitError,
} = require("../config/firebase");

const verifyAdmin = async (req, res, next) => {
  if (!firebaseReady) {
    return res.status(503).json({
      error: "Admin authentication is unavailable",
      details:
        firebaseInitError?.message || "Firebase admin credentials are missing",
    });
  }

  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : "";

    if (!token) {
      return res.status(401).json({ error: "Missing Authorization token" });
    }

    const decoded = await admin.auth().verifyIdToken(token);

    if (!decoded.admin) {
      return res.status(403).json({ error: "Admin access required" });
    }

    req.user = decoded;
    return next();
  } catch (error) {
    return res.status(401).json({ error: "Invalid or expired token" });
  }
};

module.exports = verifyAdmin;
