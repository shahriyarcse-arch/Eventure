const jwt = require("jsonwebtoken");

const generateToken = (payload, expiresIn = "7d") => {
  const secret = process.env.JWT_SECRET || "eventure_super_secret_jwt_key_2026";
  return jwt.sign(payload, secret, { expiresIn });
};

const verifyToken = (token) => {
  const secret = process.env.JWT_SECRET || "eventure_super_secret_jwt_key_2026";
  return jwt.verify(token, secret);
};

module.exports = {
  generateToken,
  verifyToken,
};

