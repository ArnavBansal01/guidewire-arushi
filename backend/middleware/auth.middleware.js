const verifyAdmin = async (req, res, next) => {
  console.log("⚠️ TEMP MODE: Skipping admin auth");
  
  req.user = { admin: true }; // fake admin
  next();
};

module.exports = verifyAdmin;