const express = require('express');
const router = express.Router();
const { getAllUsers, getUserById, updateUserRole, deleteUser, updateProfile } = require('../controllers/userController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/', verifyToken, authorizeRoles('admin'), getAllUsers);
router.get('/:id', verifyToken, authorizeRoles('admin'), getUserById);
router.put('/:id/role', verifyToken, authorizeRoles('admin'), updateUserRole);
router.delete('/:id', verifyToken, authorizeRoles('admin'), deleteUser);
router.put('/profile/me', verifyToken, updateProfile);

module.exports = router;
