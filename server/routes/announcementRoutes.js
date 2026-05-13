const express = require('express');
const router = express.Router();
const { getCourseAnnouncements, createAnnouncement, deleteAnnouncement } = require('../controllers/announcementController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/course/:courseId', verifyToken, getCourseAnnouncements);
router.post('/course/:courseId', verifyToken, authorizeRoles('instructor', 'admin'), createAnnouncement);
router.delete('/:id', verifyToken, authorizeRoles('instructor', 'admin'), deleteAnnouncement);

module.exports = router;
