const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const skinProfileSchema = new mongoose.Schema({
  skinType: { type: String, enum: ['oily', 'dry', 'combination', 'sensitive', 'normal', 'unknown'], default: 'unknown' },
  concerns: [{ type: String }],
  age: { type: Number },
  lifestyle: {
    sleepHours: { type: String },
    waterIntake: { type: String },
    diet: { type: String },
    stressLevel: { type: String },
    sunExposure: { type: String }
  },
  allergies: [{ type: String }],
  currentProducts: [{ type: String }],
  budget: { type: String, enum: ['budget', 'mid-range', 'luxury', 'any'], default: 'any' },
  climate: { type: String },
  analysisComplete: { type: Boolean, default: false },
  lastAnalyzed: { type: Date }
}, { _id: false });

const reminderSchema = new mongoose.Schema({
  type: { type: String, enum: ['morning', 'evening'] },
  time: { type: String },
  enabled: { type: Boolean, default: true },
  days: [{ type: String }]
}, { _id: false });

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6, select: false },
  avatar: { type: String, default: '' },
  skinProfile: { type: skinProfileSchema, default: () => ({}) },
  reminders: { type: [reminderSchema], default: [] },
  tracker: {
    completedDates: [{ type: String }], // store YYYY-MM-DD
    currentStreak: { type: Number, default: 0 },
    highestStreak: { type: Number, default: 0 },
    lastCompleted: { type: String } // YYYY-MM-DD
  },
  preferences: {
    theme: { type: String, enum: ['light', 'dark', 'system'], default: 'system' },
    language: { type: String, default: 'en' },
    notifications: { type: Boolean, default: true }
  },
  onboardingComplete: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now },
  lastActive: { type: Date, default: Date.now }
});

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function(pwd) {
  return bcrypt.compare(pwd, this.password);
};

module.exports = mongoose.model('User', userSchema);
