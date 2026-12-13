const crypto = require('crypto');
const User = require('../models/User');
const { generateToken } = require('../config/jwt');
const { AppError } = require('../utils/errors');
const asyncHandler = require('../middleware/asyncHandler.middleware');
const { sendPasswordOtpEmail } = require('../services/email.service');

const OTP_TTL_MS = 10 * 60 * 1000;

const generateOtp = () => String(crypto.randomInt(100000, 1000000));
const hashOtp = (otp) => crypto.createHash('sha256').update(String(otp)).digest('hex');

const toSafeUser = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  role: user.role,
  email: user.email,
  rollNumber: user.rollNumber,
});

// Public registration is intentionally disabled.
const registerUser = asyncHandler(async (req, res) => {
  return res.status(403).json({
    success: false,
    message: 'Public registration is disabled. Contact warden office for account creation.',
    code: 'PUBLIC_REGISTRATION_DISABLED',
  });
});

// Authorized account creation (warden, optionally mess secretary)
const createUserByRole = asyncHandler(async (req, res) => {
  const { name, username, password, role, email, rollNumber } = req.body;
  const creatorRole = req.user.role;

  if (creatorRole === 'mess_secretary' && role !== 'student') {
    throw new AppError('Mess secretary can only create student accounts', 403);
  }

  if (role === 'warden' && creatorRole !== 'warden') {
    throw new AppError('Only warden can create warden accounts', 403);
  }

  const normalizedUsername = username.toLowerCase();
  const normalizedEmail = email?.toLowerCase();

  const existingUser = await User.findOne({
    $or: [{ username: normalizedUsername }, ...(normalizedEmail ? [{ email: normalizedEmail }] : [])],
  });

  if (existingUser) {
    throw new AppError('User already exists with provided username/email', 409);
  }

  if (rollNumber) {
    const duplicateRoll = await User.findOne({ rollNumber });
    if (duplicateRoll) {
      throw new AppError('rollNumber already exists', 409);
    }
  }

  const initialPassword = password || `${crypto.randomBytes(12).toString('hex')}Aa1`;
  const user = new User({
    name,
    username: normalizedUsername,
    password: initialPassword,
    role,
    email: normalizedEmail,
    rollNumber,
  });

  let otpSent = false;
  if (!password) {
    const otp = generateOtp();
    user.resetOtpHash = hashOtp(otp);
    user.resetOtpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
    await user.save();
    await sendPasswordOtpEmail({ to: normalizedEmail, name: user.name, otp, purpose: 'setup' });
    otpSent = true;
  } else {
    await user.save();
  }

  const safeUser = toSafeUser(user);
  const message = otpSent
    ? 'User account created and password setup OTP sent to email'
    : 'User account created successfully';

  res.status(201).json({
    success: true,
    data: {
      message,
      user: safeUser,
      otpSent,
    },
    message,
    user: safeUser,
  });
});

// Login user
const loginUser = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  const normalizedUsername = username.toLowerCase();

  const user = await User.findOne({ username: normalizedUsername }).select('+password');
  if (!user) {
    throw new AppError('Invalid credentials', 401);
  }

  const isPasswordCorrect = await user.comparePassword(password);
  if (!isPasswordCorrect) {
    throw new AppError('Invalid credentials', 401);
  }

  const token = generateToken(user);
  const safeUser = toSafeUser(user);

  res.json({
    success: true,
    data: {
      message: 'Login successful',
      token,
      user: safeUser,
    },
    message: 'Login successful',
    token,
    user: safeUser,
  });
});

// Get current user
const getCurrentUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.userId);
  if (!user) {
    throw new AppError('User not found', 404);
  }

  const safeUser = toSafeUser(user);
  res.json({
    success: true,
    data: {
      user: safeUser,
    },
    user: safeUser,
  });
});

// List users (warden only, safe fields only)
const listUsers = asyncHandler(async (req, res) => {
  const allowedRoles = ['student', 'mess_secretary', 'cook', 'warden'];
  const filter = {};

  if (req.query.role) {
    if (!allowedRoles.includes(req.query.role)) {
      throw new AppError('Invalid role filter', 400);
    }
    filter.role = req.query.role;
  }

  const users = await User.find(filter).sort({ role: 1, username: 1 });
  const safeUsers = users.map(toSafeUser);

  res.json({
    success: true,
    data: {
      users: safeUsers,
    },
    users: safeUsers,
  });
});

// Request password reset / setup OTP via email
const forgotPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.toLowerCase();
  const user = await User.findOne({ email: normalizedEmail });

  if (user && user.isActive !== false) {
    const otp = generateOtp();
    user.resetOtpHash = hashOtp(otp);
    user.resetOtpExpiresAt = new Date(Date.now() + OTP_TTL_MS);
    await user.save();
    await sendPasswordOtpEmail({ to: normalizedEmail, name: user.name, otp, purpose: 'reset' });
  }

  res.json({
    success: true,
    message: 'If an active account with that email exists, a 6-digit OTP has been sent.',
    data: {
      message: 'If an active account with that email exists, a 6-digit OTP has been sent.',
    },
  });
});

// Verify email OTP and set a new password
const resetPassword = asyncHandler(async (req, res) => {
  const normalizedEmail = req.body.email.toLowerCase();
  const { otp, newPassword } = req.body;

  const user = await User.findOne({ email: normalizedEmail }).select('+resetOtpHash +resetOtpExpiresAt');
  if (!user || !user.resetOtpHash || !user.resetOtpExpiresAt) {
    throw new AppError('Invalid or expired OTP', 400);
  }

  if (user.resetOtpExpiresAt.getTime() < Date.now()) {
    throw new AppError('OTP has expired. Please request a new one.', 400);
  }

  const submittedHash = hashOtp(otp);
  const hashMatches =
    submittedHash.length === user.resetOtpHash.length &&
    crypto.timingSafeEqual(Buffer.from(submittedHash), Buffer.from(user.resetOtpHash));

  if (!hashMatches) {
    throw new AppError('Invalid or expired OTP', 400);
  }

  user.password = newPassword;
  user.resetOtpHash = undefined;
  user.resetOtpExpiresAt = undefined;
  await user.save();

  res.json({
    success: true,
    message: 'Password updated successfully. You can now log in.',
    data: {
      message: 'Password updated successfully. You can now log in.',
    },
  });
});

module.exports = {
  registerUser,
  createUserByRole,
  listUsers,
  loginUser,
  getCurrentUser,
  forgotPassword,
  resetPassword,
};
