const Announcement = require('../models/Announcement');
const Course = require('../models/Course');
const Enrollment = require('../models/Enrollment');

const isInstructorOrAdmin = async (userId, userRole, courseId) => {
  if (userRole === 'admin') return true;
  const course = await Course.findById(courseId);
  return course && String(course.instructor) === String(userId);
};

// GET /api/announcements/course/:courseId
const getCourseAnnouncements = async (req, res) => {
  try {
    const { courseId } = req.params;
    const allowed = await isInstructorOrAdmin(req.user._id, req.user.role, courseId);
    if (!allowed) {
      const enrolled = await Enrollment.findOne({ student: req.user._id, course: courseId });
      if (!enrolled) return res.status(403).json({ message: 'Not authorized' });
    }
    const announcements = await Announcement.find({ course: courseId }).sort({ createdAt: -1 });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// POST /api/announcements/course/:courseId
const createAnnouncement = async (req, res) => {
  try {
    const { courseId } = req.params;
    const allowed = await isInstructorOrAdmin(req.user._id, req.user.role, courseId);
    if (!allowed) return res.status(403).json({ message: 'Not authorized' });

    const { title, body } = req.body;
    if (!title || !body) return res.status(400).json({ message: 'Title and body are required' });

    const announcement = await Announcement.create({ course: courseId, instructor: req.user._id, title, body });
    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/announcements/:id
const deleteAnnouncement = async (req, res) => {
  try {
    const announcement = await Announcement.findById(req.params.id);
    if (!announcement) return res.status(404).json({ message: 'Announcement not found' });

    const allowed = await isInstructorOrAdmin(req.user._id, req.user.role, announcement.course);
    if (!allowed) return res.status(403).json({ message: 'Not authorized' });

    await Announcement.findByIdAndDelete(req.params.id);
    res.json({ message: 'Announcement deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getCourseAnnouncements, createAnnouncement, deleteAnnouncement };
