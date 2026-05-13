const express = require('express');
const router = express.Router();
const {
  getQuizzesByCourse, getQuizById, createQuiz, updateQuiz, deleteQuiz, submitAttempt, getMyAttempt, getCourseQuizPerformance,
} = require('../controllers/quizController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/course/:courseId/performance', verifyToken, authorizeRoles('instructor', 'admin'), getCourseQuizPerformance);
router.get('/course/:courseId', verifyToken, getQuizzesByCourse);
router.get('/:id/attempt', verifyToken, authorizeRoles('student'), getMyAttempt);
router.get('/:id', verifyToken, getQuizById);
router.post('/', verifyToken, authorizeRoles('instructor', 'admin'), createQuiz);
router.put('/:id', verifyToken, authorizeRoles('instructor', 'admin'), updateQuiz);
router.delete('/:id', verifyToken, authorizeRoles('instructor', 'admin'), deleteQuiz);
router.post('/:id/attempt', verifyToken, authorizeRoles('student'), submitAttempt);

module.exports = router;
