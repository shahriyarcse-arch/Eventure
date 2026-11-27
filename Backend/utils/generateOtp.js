const bcrypt = require("bcryptjs");

// Generate a random 6-digit numeric OTP string
const generateNumericOtp = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// Hash the OTP with bcrypt
const hashOtp = async (otp) => {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(otp, salt);
};

// Verify the OTP against the stored hash
const verifyOtpHash = async (otp, hashedOtp) => {
  return await bcrypt.compare(otp, hashedOtp);
};

module.exports = {
  generateNumericOtp,
  hashOtp,
  verifyOtpHash,
};

