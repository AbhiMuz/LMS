const express = require('express');
const router = express.Router();
const {
  getCourses, getCourseById, createCourse, updateCourse, deleteCourse,
  getMyCourses, togglePublish, getAllCoursesAdmin, getInstructorDashboard, getRecommendedCourses,
} = require('../controllers/courseController');
const { verifyToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/', getCourses);
router.get('/recommended', verifyToken, getRecommendedCourses);
router.get('/admin/all', verifyToken, authorizeRoles('admin'), getAllCoursesAdmin);
router.get('/my', verifyToken, authorizeRoles('instructor', 'admin'), getMyCourses);
router.get('/instructor/dashboard', verifyToken, authorizeRoles('instructor', 'admin'), getInstructorDashboard);
router.get('/:id', (req, res, next) => {
  // attach user if token present but don't require it
  const auth = req.headers.authorization;
  if (auth) {
    const jwt = require('jsonwebtoken');
    try {
      const decoded = jwt.verify(auth.split(' ')[1], process.env.JWT_SECRET);
      req.user = decoded;
    } catch {}
  }
  next();
}, getCourseById);
router.post('/', verifyToken, authorizeRoles('instructor', 'admin'), createCourse);
router.put('/:id', verifyToken, authorizeRoles('instructor', 'admin'), updateCourse);
router.put('/:id/publish', verifyToken, authorizeRoles('instructor', 'admin'), togglePublish);
router.delete('/:id', verifyToken, authorizeRoles('instructor', 'admin'), deleteCourse);

module.exports = router;
