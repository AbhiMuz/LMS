const Lesson = require('../models/Lesson');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const isEnrolledOrInstructor = async (userId, userRole, courseId) => {
  if (userRole === 'admin') return true;
  const course = await Course.findById(courseId);
  if (!course) return false;
  if (String(course.instructor) === String(userId)) return true;
  const enrollment = await Enrollment.findOne({ student: userId, course: courseId });
  return !!enrollment;
};

const getLessons = async (req, res) => {
  try {
    const { courseId } = req.params;
    const allowed = await isEnrolledOrInstructor(req.user._id, req.user.role, courseId);
    if (!allowed) return res.status(403).json({ message: 'Enroll in this course to access lessons' });
    const lessons = await Lesson.find({ course: courseId }).sort('order');
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getLessonById = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const allowed = await isEnrolledOrInstructor(req.user._id, req.user.role, courseId);
    if (!allowed) return res.status(403).json({ message: 'Enroll in this course to access lessons' });
    const lesson = await Lesson.findOne({ _id: lessonId, course: courseId });
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createLesson = async (req, res) => {
  try {
    const { courseId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.instructor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const { title, videoUrl, content, order, duration } = req.body;
    const lesson = await Lesson.create({ course: courseId, title, videoUrl, content, order, duration });
    res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.instructor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const lesson = await Lesson.findOneAndUpdate(
      { _id: lessonId, course: courseId },
      req.body,
      { new: true, runValidators: true }
    );
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.instructor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const lesson = await Lesson.findOneAndDelete({ _id: lessonId, course: courseId });
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json({ message: 'Lesson deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const reorderLesson = async (req, res) => {
  try {
    const { courseId, lessonId } = req.params;
    const { order } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.instructor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const lesson = await Lesson.findOneAndUpdate(
      { _id: lessonId, course: courseId },
      { order },
      { new: true }
    );
    if (!lesson) return res.status(404).json({ message: 'Lesson not found' });
    res.json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getLessons, getLessonById, createLesson, updateLesson, deleteLesson, reorderLesson };
