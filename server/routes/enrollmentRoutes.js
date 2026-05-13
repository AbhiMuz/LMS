const express = require('express');
const router = express.Router();
const { enroll, getMyEnrollments, getCourseStudents, markLessonComplete, unenroll } = require('../controllers/enrollmentController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.post('/', verifyToken, authorizeRoles('student'), enroll);
router.get('/my', verifyToken, authorizeRoles('student'), getMyEnrollments);
router.get('/course/:courseId', verifyToken, authorizeRoles('instructor', 'admin'), getCourseStudents);
router.post('/progress', verifyToken, authorizeRoles('student'), markLessonComplete);
router.delete('/:courseId', verifyToken, authorizeRoles('student'), unenroll);

module.exports = router;
