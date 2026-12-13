const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/authorizeRoles.middleware');
const validateRequest = require('../middleware/validate.middleware');
const {
  loginValidator,
  createUserValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} = require('../validators/requestValidators');
const {
	registerUser,
	createUserByRole,
	listUsers,
	loginUser,
	getCurrentUser,
	forgotPassword,
	resetPassword,
} = require('../controllers/authController');

// Public routes
router.post('/register', registerUser);
router.post('/login', loginValidator, validateRequest, loginUser);
router.post('/forgot-password', forgotPasswordValidator, validateRequest, forgotPassword);
router.post('/reset-password', resetPasswordValidator, validateRequest, resetPassword);

// Authorized account management
router.get('/users', authMiddleware, authorizeRoles('warden'), listUsers);

router.post(
	'/users',
	authMiddleware,
	authorizeRoles('warden'),
	createUserValidator,
	validateRequest,
	createUserByRole
);

// Protected routes
router.get('/me', authMiddleware, getCurrentUser);

module.exports = router;
