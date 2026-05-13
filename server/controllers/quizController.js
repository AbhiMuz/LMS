const Quiz = require('../models/Quiz');
const QuizAttempt = require('../models/QuizAttempt');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const isInstructorOrAdmin = async (userId, userRole, courseId) => {
  if (userRole === 'admin') return true;
  const course = await Course.findById(courseId);
  return course && String(course.instructor) === String(userId);
};

const isEnrolled = async (userId, courseId) => {
  const enrollment = await Enrollment.findOne({ student: userId, course: courseId });
  return !!enrollment;
};

// GET /api/quizzes/course/:courseId
const getQuizzesByCourse = async (req, res) => {
  try {
    const { courseId } = req.params;
    const instructor = await isInstructorOrAdmin(req.user._id, req.user.role, courseId);

    if (!instructor) {
      const enrolled = await isEnrolled(req.user._id, courseId);
      if (!enrolled) return res.status(403).json({ message: 'Enroll in this course to access quizzes' });
    }

    const quizzes = await Quiz.find({ course: courseId }).sort({ createdAt: -1 });

    if (!instructor) {
      return res.json(quizzes.map((q) => ({
        _id: q._id,
        title: q.title,
        course: q.course,
        questionCount: q.questions.length,
        createdAt: q.createdAt,
      })));
    }

    res.json(quizzes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/quizzes/:id
const getQuizById = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const instructor = await isInstructorOrAdmin(req.user._id, req.user.role, quiz.course);

    if (instructor) return res.json(quiz);

    const enrolled = await isEnrolled(req.user._id, quiz.course);
    if (!enrolled) return res.status(403).json({ message: 'Enroll in this course first' });

    // Strip correct answers for students
    res.json({
      _id: quiz._id,
      title: quiz.title,
      course: quiz.course,
      createdAt: quiz.createdAt,
      questions: quiz.questions.map((q) => ({ question: q.question, options: q.options })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/quizzes
const createQuiz = async (req, res) => {
  try {
    const { courseId, title, questions } = req.body;
    const allowed = await isInstructorOrAdmin(req.user._id, req.user.role, courseId);
    if (!allowed) return res.status(403).json({ message: 'Not authorized' });

    const quiz = await Quiz.create({ course: courseId, title, questions, createdBy: req.user._id });
    res.status(201).json(quiz);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PUT /api/quizzes/:id
const updateQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const allowed = await isInstructorOrAdmin(req.user._id, req.user.role, quiz.course);
    if (!allowed) return res.status(403).json({ message: 'Not authorized' });

    const updated = await Quiz.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/quizzes/:id
const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const allowed = await isInstructorOrAdmin(req.user._id, req.user.role, quiz.course);
    if (!allowed) return res.status(403).json({ message: 'Not authorized' });

    await Promise.all([
      Quiz.findByIdAndDelete(req.params.id),
      QuizAttempt.deleteMany({ quiz: req.params.id }),
    ]);
    res.json({ message: 'Quiz deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/quizzes/:id/attempt
const submitAttempt = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: 'Quiz not found' });

    const enrolled = await isEnrolled(req.user._id, quiz.course);
    if (!enrolled) return res.status(403).json({ message: 'Enroll in this course first' });

    const existing = await QuizAttempt.findOne({ student: req.user._id, quiz: quiz._id });
    if (existing) return res.status(400).json({ message: 'You have already attempted this quiz' });

    const { answers } = req.body;
    let score = 0;
    quiz.questions.forEach((q, i) => {
      if (Number(answers[i]) === q.correctAnswer) score++;
    });

    const attempt = await QuizAttempt.create({
      student: req.user._id,
      quiz: quiz._id,
      course: quiz.course,
      answers,
      score,
      total: quiz.questions.length,
    });

    res.json({
      ...attempt.toObject(),
      correctAnswers: quiz.questions.map((q) => q.correctAnswer),
      questions: quiz.questions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/quizzes/:id/attempt
const getMyAttempt = async (req, res) => {
  try {
    const attempt = await QuizAttempt.findOne({ student: req.user._id, quiz: req.params.id });
    if (!attempt) return res.status(404).json({ message: 'No attempt found' });

    const quiz = await Quiz.findById(req.params.id);
    res.json({
      ...attempt.toObject(),
      correctAnswers: quiz.questions.map((q) => q.correctAnswer),
      questions: quiz.questions,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/quizzes/course/:courseId/performance
const getCourseQuizPerformance = async (req, res) => {
  try {
    const { courseId } = req.params;
    const allowed = await isInstructorOrAdmin(req.user._id, req.user.role, courseId);
    if (!allowed) return res.status(403).json({ message: 'Not authorized' });

    const attempts = await QuizAttempt.find({ course: courseId })
      .populate('student', 'name email')
      .populate('quiz', 'title')
      .sort({ createdAt: -1 });

    res.json(attempts.map((a) => ({
      _id: a._id,
      studentName: a.student?.name || 'Unknown',
      studentEmail: a.student?.email || '',
      quizTitle: a.quiz?.title || 'Unknown',
      score: a.score,
      total: a.total,
      percentage: Math.round((a.score / a.total) * 100),
      attemptDate: a.createdAt,
    })));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getQuizzesByCourse, getQuizById, createQuiz, updateQuiz, deleteQuiz, submitAttempt, getMyAttempt, getCourseQuizPerformance };
