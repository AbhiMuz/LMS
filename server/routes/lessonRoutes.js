const express = require('express');
const router = express.Router();
const { getLessons, getLessonById, createLesson, updateLesson, deleteLesson, reorderLesson } = require('../controllers/lessonController');
const { verifyToken } = require('../middleware/authMiddleware');

router.get('/:courseId/lessons', verifyToken, getLessons);
router.get('/:courseId/lessons/:lessonId', verifyToken, getLessonById);
router.post('/:courseId/lessons', verifyToken, createLesson);
router.put('/:courseId/lessons/:lessonId', verifyToken, updateLesson);
router.put('/:courseId/lessons/:lessonId/reorder', verifyToken, reorderLesson);
router.delete('/:courseId/lessons/:lessonId', verifyToken, deleteLesson);

module.exports = router;
