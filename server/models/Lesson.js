const mongoose = require('mongoose');

const lessonSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  title: { type: String, required: true },
  videoUrl: { type: String, default: '' },
  fileType: { type: String, enum: ['video', 'pdf', 'embed'], default: 'embed' },
  content: { type: String, default: '' },
  order: { type: Number, required: true },
  duration: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Lesson', lessonSchema);
