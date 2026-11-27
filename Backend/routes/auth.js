const express = require("express");
const {
  registerUser,
  verifySignupOtp,
  loginUser,
  resendOtp,
  getMe,
} = require("../controllers/authcontroller.js");
const { protect } = require("../middleware/authMiddleware.js");

const router = express.Router();

router.post("/register", registerUser);
router.post("/verify-signup-otp", verifySignupOtp);
router.post("/login", loginUser);
router.post("/resend-otp", resendOtp);
router.get("/me", protect, getMe);

module.exports = router;
