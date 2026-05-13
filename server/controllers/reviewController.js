const mongoose = require('mongoose');
const Review = require('../models/Review');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const recalculateRating = async (courseId) => {
  const result = await Review.aggregate([
    { $match: { course: new mongoose.Types.ObjectId(courseId) } },
    { $group: { _id: '$course', avg: { $avg: '$rating' }, total: { $sum: 1 } } },
  ]);
  const avg = result[0] ? Math.round(result[0].avg * 10) / 10 : 0;
  const total = result[0] ? result[0].total : 0;
  await Course.findByIdAndUpdate(courseId, { averageRating: avg, totalReviews: total });
};

// GET /api/reviews/course/:courseId
const getCourseReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ course: req.params.courseId })
      .populate('student', 'name avatar')
      .sort({ createdAt: -1 });
    res.json(reviews);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/reviews/course/:courseId
const submitReview = async (req, res) => {
  try {
    const { courseId } = req.params;
    const { rating, comment } = req.body;

    const enrolled = await Enrollment.findOne({ student: req.user._id, course: courseId });
    if (!enrolled) return res.status(403).json({ message: 'You must be enrolled to review this course' });

    const review = await Review.findOneAndUpdate(
      { student: req.user._id, course: courseId },
      { rating, comment },
      { new: true, upsert: true, runValidators: true }
    ).populate('student', 'name avatar');

    await recalculateRating(courseId);
    res.status(201).json(review);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/reviews/:id
const deleteReview = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return res.status(404).json({ message: 'Review not found' });

    if (String(review.student) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const courseId = review.course;
    await Review.findByIdAndDelete(req.params.id);
    await recalculateRating(courseId);
    res.json({ message: 'Review deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCourseReviews, submitReview, deleteReview };
