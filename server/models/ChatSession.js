const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  timestamp: { type: Date, default: Date.now },
  metadata: {
    type: { type: String }, // 'text', 'routine', 'product', 'analysis'
    confidence: { type: Number },
    tags: [String],
    imageUrl: { type: String }
  }
});

const chatSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, default: 'New Conversation' },
  messages: [messageSchema],
  context: {
    skinType: String,
    concerns: [String],
    currentTopic: String
  },
  isActive: { type: Boolean, default: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

chatSessionSchema.pre('save', function(next) {
  this.updatedAt = new Date();
  if (this.messages.length > 0 && this.title === 'New Conversation') {
    const firstMsg = this.messages[0].content;
    this.title = firstMsg.substring(0, 50) + (firstMsg.length > 50 ? '...' : '');
  }
  next();
});

module.exports = mongoose.model('ChatSession', chatSessionSchema);
