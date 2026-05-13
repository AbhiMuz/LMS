const express = require('express');
const router = express.Router();
const { register, login, getMe, saveOnboarding, googleAuth } = require('../controllers/authController');
const { verifyToken } = require('../middleware/authMiddleware');

router.post('/register', register);
router.post('/login', login);
router.get('/me', verifyToken, getMe);
router.post('/onboarding', verifyToken, saveOnboarding);
router.post('/google', googleAuth);

module.exports = router;
