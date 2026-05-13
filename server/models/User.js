const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  googleId: { type: String, default: '' },
  password: { type: String, required: function () { return !this.googleId; } },
  role: { type: String, enum: ['student', 'instructor', 'admin'], default: 'student' },
  avatar: { type: String, default: '' },
  interests: { type: [String], default: [] },
  learningGoal: { type: String, default: '' },
  experienceLevel: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', ''], default: '' },
  weeklyHours: { type: String, default: '' },
  budgetPreference: { type: String, enum: ['free', 'under50', 'any', ''], default: '' },
  onboardingCompleted: { type: Boolean, default: false },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
