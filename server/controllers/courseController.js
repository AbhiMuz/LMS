const Course = require('../models/Course');
const Lesson = require('../models/Lesson');
const Enrollment = require('../models/Enrollment');
const Quiz = require('../models/Quiz');
const User = require('../models/User');

const getCourses = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 12;
    const skip = (page - 1) * limit;

    const filter = { isPublished: true };
    if (req.query.search) filter.title = { $regex: req.query.search, $options: 'i' };
    if (req.query.category) filter.category = req.query.category;
    if (req.query.level) filter.level = req.query.level;
    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    const [courses, total] = await Promise.all([
      Course.find(filter).populate('instructor', 'name avatar').skip(skip).limit(limit).sort({ createdAt: -1 }),
      Course.countDocuments(filter),
    ]);

    res.json({ courses, total, page, totalPages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id).populate('instructor', 'name avatar');
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (!course.isPublished && req.user?.role !== 'admin' && String(course.instructor._id) !== String(req.user?._id)) {
      return res.status(403).json({ message: 'Course not available' });
    }
    const lessons = await Lesson.find({ course: course._id }).select('title order duration').sort('order');
    res.json({ ...course.toObject(), lessons });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const createCourse = async (req, res) => {
  try {
    const { title, description, thumbnail, category, level, price, tags } = req.body;
    const course = await Course.create({
      title, description, thumbnail, category, level,
      price: price || 0,
      tags: tags || [],
      instructor: req.user._id,
    });
    res.status(201).json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.instructor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const updated = await Course.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.instructor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await Promise.all([
      Course.findByIdAndDelete(req.params.id),
      Lesson.deleteMany({ course: req.params.id }),
      Enrollment.deleteMany({ course: req.params.id }),
    ]);
    res.json({ message: 'Course deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyCourses = async (req, res) => {
  try {
    const courses = await Course.find({ instructor: req.user._id }).sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const togglePublish = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: 'Course not found' });
    if (String(course.instructor) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized' });
    }
    course.isPublished = !course.isPublished;
    await course.save();
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllCoursesAdmin = async (req, res) => {
  try {
    const courses = await Course.find().populate('instructor', 'name email').sort({ createdAt: -1 });
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getInstructorDashboard = async (req, res) => {
  try {
    const instructorId = req.user._id;
    const courses = await Course.find({ instructor: instructorId }).sort({ createdAt: -1 });
    const courseIds = courses.map((c) => c._id);

    const [lessonCounts, enrollmentCounts, uniqueStudents, recentLessons, quizCounts] = await Promise.all([
      Lesson.aggregate([
        { $match: { course: { $in: courseIds } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
      Enrollment.aggregate([
        { $match: { course: { $in: courseIds } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
      Enrollment.distinct('student', { course: { $in: courseIds } }),
      Lesson.find({ course: { $in: courseIds } })
        .sort({ createdAt: -1 })
        .limit(6)
        .populate('course', 'title'),
      Quiz.aggregate([
        { $match: { course: { $in: courseIds } } },
        { $group: { _id: '$course', count: { $sum: 1 } } },
      ]),
    ]);

    const lessonMap = {};
    lessonCounts.forEach((l) => { lessonMap[l._id.toString()] = l.count; });
    const enrollMap = {};
    enrollmentCounts.forEach((e) => { enrollMap[e._id.toString()] = e.count; });
    const quizMap = {};
    quizCounts.forEach((q) => { quizMap[q._id.toString()] = q.count; });

    let potentialRevenue = 0;
    let totalLessons = 0;
    let totalQuizzes = 0;
    lessonCounts.forEach((l) => { totalLessons += l.count; });
    quizCounts.forEach((q) => { totalQuizzes += q.count; });

    const enrichedCourses = courses.map((c) => {
      const enrollCount = enrollMap[c._id.toString()] || 0;
      potentialRevenue += (c.price || 0) * enrollCount;
      return {
        ...c.toObject(),
        enrollmentCount: enrollCount,
        lessonCount: lessonMap[c._id.toString()] || 0,
        quizCount: quizMap[c._id.toString()] || 0,
      };
    });

    res.json({
      stats: {
        totalCourses: courses.length,
        totalStudents: uniqueStudents.length,
        totalLessons,
        totalQuizzes,
        potentialRevenue,
      },
      courses: enrichedCourses,
      recentLessons,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getRecommendedCourses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.interests || user.interests.length === 0) {
      return res.json({ courses: [] });
    }

    const { interests, experienceLevel, budgetPreference } = user;
    const MAX = 8;
    const base = { isPublished: true, category: { $in: interests } };

    const budgetFilter = {};
    if (budgetPreference === 'free') budgetFilter.price = 0;
    else if (budgetPreference === 'under50') budgetFilter.price = { $lte: 50 };

    const sort = { averageRating: -1, totalReviews: -1 };
    const populate = { path: 'instructor', select: 'name avatar' };

    // Pass 1: category + level + budget
    let results = await Course.find({ ...base, level: experienceLevel, ...budgetFilter })
      .populate(populate).sort(sort).limit(MAX);

    if (results.length >= MAX) return res.json({ courses: results });
    const seenIds = new Set(results.map((c) => c._id.toString()));

    // Pass 2: category + any level + budget (relax level)
    const pass2 = await Course.find({ ...base, ...budgetFilter, _id: { $nin: [...seenIds] } })
      .populate(populate).sort(sort).limit(MAX - results.length);
    pass2.forEach((c) => { results.push(c); seenIds.add(c._id.toString()); });

    if (results.length >= MAX) return res.json({ courses: results });

    // Pass 3: category + any level + any price (relax budget)
    const pass3 = await Course.find({ ...base, _id: { $nin: [...seenIds] } })
      .populate(populate).sort(sort).limit(MAX - results.length);
    pass3.forEach((c) => { results.push(c); seenIds.add(c._id.toString()); });

    // Pass 4: return what we have (empty state handled on frontend)
    res.json({ courses: results });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCourses, getCourseById, createCourse, updateCourse, deleteCourse, getMyCourses, togglePublish, getAllCoursesAdmin, getInstructorDashboard, getRecommendedCourses };
