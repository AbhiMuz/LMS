const express = require('express');
const router = express.Router();
const { getCourseReviews, submitReview, deleteReview } = require('../controllers/reviewController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/course/:courseId', getCourseReviews);
router.post('/course/:courseId', verifyToken, authorizeRoles('student'), submitReview);
router.delete('/:id', verifyToken, deleteReview);

module.exports = router;
