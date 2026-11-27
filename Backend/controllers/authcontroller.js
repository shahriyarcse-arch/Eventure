const bcrypt = require("bcryptjs");
const User = require("../models/user.js");
const OTP = require("../models/otp.js");
const {
  generateNumericOtp,
  hashOtp,
  verifyOtpHash,
} = require("../utils/generateOtp.js");
const { generateToken } = require("../utils/tokenUtils.js");
const { sendEmail } = require("../config/mailer.js");
const { getOtpEmailTemplate } = require("../utils/emailTemplates.js");

// @desc    Register a new user & dispatch signup OTP
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required fields: name, email, and password.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Check if user already exists
    const existingUser = await User.findOne({ email: cleanEmail });
    if (existingUser) {
      // If user exists and is already verified, reject
      if (existingUser.isVerified) {
        return res.status(400).json({
          success: false,
          message: "An account with this email is already registered.",
        });
      }
      // If user exists but is unverified, update their details and re-send OTP
      const salt = await bcrypt.genSalt(12);
      existingUser.name = name.trim();
      existingUser.password = await bcrypt.hash(password, salt);
      if (phone) existingUser.phone = phone.trim();
      await existingUser.save();
    } else {
      // Create new user (unverified by default)
      const salt = await bcrypt.genSalt(12);
      const hashedPassword = await bcrypt.hash(password, salt);

      await User.create({
        name: name.trim(),
        email: cleanEmail,
        password: hashedPassword,
        role: role === "admin" ? "admin" : "user", // Optional initial role
        isVerified: false,
        phone: phone ? phone.trim() : "",
      });
    }

    // Generate 6-digit OTP
    const rawOtp = generateNumericOtp();
    const hashedOtp = await hashOtp(rawOtp);

    // Save or replace existing OTP in DB
    await OTP.deleteMany({
      email: cleanEmail,
      purpose: "signup_verification",
    });

    await OTP.create({
      email: cleanEmail,
      otpHash: hashedOtp,
      purpose: "signup_verification",
      expiresAt: new Date(Date.now() + 10 * 60 * 1000), // 10 minutes
    });

    // Send email with OTP
    const emailHtml = getOtpEmailTemplate(
      rawOtp,
      "Verify Your Account",
      "Thank you for joining Eventure! Use the verification code below to activate your account."
    );

    await sendEmail({
      to: cleanEmail,
      subject: "Eventure — Verify Your Account (OTP)",
      text: `Your Eventure verification code is: ${rawOtp}. Valid for 10 minutes.`,
      html: emailHtml,
    });

    res.status(200).json({
      success: true,
      message: "Registration initiated. A 6-digit OTP has been sent to your email.",
      email: cleanEmail,
    });
  } catch (error) {
    console.error("Register Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to register user.",
      error: error.message,
    });
  }
};

// @desc    Verify signup OTP & activate user account
// @route   POST /api/auth/verify-signup-otp
// @access  Public
const verifySignupOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({
        success: false,
        message: "Email and 6-digit OTP are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Find the latest OTP record
    const otpRecord = await OTP.findOne({
      email: cleanEmail,
      purpose: "signup_verification",
    }).sort({ createdAt: -1 });

    if (!otpRecord) {
      return res.status(400).json({
        success: false,
        message: "OTP expired or not found. Please request a new one.",
      });
    }

    // Check expiration
    if (new Date() > new Date(otpRecord.expiresAt)) {
      await OTP.findByIdAndDelete(otpRecord._id);
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one.",
      });
    }

    // Verify OTP hash
    const isValid = await verifyOtpHash(otp.toString().trim(), otpRecord.otpHash);
    if (!isValid) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP code. Please check and try again.",
      });
    }

    // Activate User
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    user.isVerified = true;
    await user.save();

    // Clean up OTP record
    await OTP.deleteMany({ email: cleanEmail, purpose: "signup_verification" });

    // Generate JWT
    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: "Account verified successfully! Welcome to Eventure.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    console.error("Verify Signup OTP Error:", error);
    res.status(500).json({
      success: false,
      message: "OTP verification failed.",
      error: error.message,
    });
  }
};

// @desc    Authenticate user & issue JWT
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();

    // Find user
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    // Check if account is verified
    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Account is not verified. Please verify your email with OTP.",
        requiresVerification: true,
        email: cleanEmail,
      });
    }

    // Generate JWT
    const token = generateToken({
      id: user._id,
      email: user.email,
      role: user.role,
    });

    res.status(200).json({
      success: true,
      message: "Logged in successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatarUrl: user.avatarUrl,
      },
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({
      success: false,
      message: "Login failed.",
      error: error.message,
    });
  }
};

// @desc    Resend OTP code
// @route   POST /api/auth/resend-otp
// @access  Public
const resendOtp = async (req, res) => {
  try {
    const { email, purpose } = req.body;

    if (!email || !purpose) {
      return res.status(400).json({
        success: false,
        message: "Email and purpose are required.",
      });
    }

    const cleanEmail = email.toLowerCase().trim();
    const user = await User.findOne({ email: cleanEmail });
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User account not found.",
      });
    }

    // Generate new OTP
    const rawOtp = generateNumericOtp();
    const hashedOtp = await hashOtp(rawOtp);

    // Replace previous OTP for this purpose
    await OTP.deleteMany({ email: cleanEmail, purpose });

    await OTP.create({
      email: cleanEmail,
      otpHash: hashedOtp,
      purpose,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
    });

    // Send email
    const emailHtml = getOtpEmailTemplate(
      rawOtp,
      "Your New Verification Code",
      "Here is your requested one-time verification code."
    );

    await sendEmail({
      to: cleanEmail,
      subject: "Eventure — New Verification Code (OTP)",
      text: `Your new OTP code is: ${rawOtp}. Valid for 10 minutes.`,
      html: emailHtml,
    });

    res.status(200).json({
      success: true,
      message: "A new OTP code has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend OTP Error:", error);
    res.status(500).json({
      success: false,
      message: "Failed to resend OTP.",
      error: error.message,
    });
  }
};

// @desc    Get current logged in user profile
// @route   GET /api/auth/me
// @access  Protected
const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to fetch user profile.",
      error: error.message,
    });
  }
};

module.exports = {
  registerUser,
  verifySignupOtp,
  loginUser,
  resendOtp,
  getMe,
};
