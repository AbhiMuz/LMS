const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');
const { verifyToken } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');

router.get('/stats', verifyToken, authorizeRoles('admin'), async (req, res) => {
  try {
    const [totalUsers, totalCourses, totalEnrollments, publishedCourses] = await Promise.all([
      User.countDocuments(),
      Course.countDocuments(),
      Enrollment.countDocuments(),
      Course.countDocuments({ isPublished: true }),
    ]);
    res.json({ totalUsers, totalCourses, totalEnrollments, publishedCourses });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
