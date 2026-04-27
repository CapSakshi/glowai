const express = require('express');
const { protect } = require('../middleware/auth');
const ChatSession = require('../models/ChatSession');
const { chat } = require('../utils/ai');
const router = express.Router();

// Get all sessions
router.get('/sessions', protect, async (req, res) => {
  try {
    const sessions = await ChatSession.find({ user: req.user._id, isActive: true })
      .select('title createdAt updatedAt messages')
      .sort({ updatedAt: -1 }).limit(20);
    res.json({ success: true, sessions });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Get one session
router.get('/sessions/:id', protect, async (req, res) => {
  try {
    const session = await ChatSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });
    res.json({ success: true, session });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Send message
router.post('/sessions/:id/message', protect, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content?.trim()) return res.status(400).json({ success: false, message: 'Message content required' });

    let session = await ChatSession.findOne({ _id: req.params.id, user: req.user._id });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    session.messages.push({ role: 'user', content: content.trim() });

    const history = session.messages.slice(-12).map(m => ({ role: m.role, content: m.content }));
    const aiReply = await chat(history.slice(0, -1), content, req.user.skinProfile);

    session.messages.push({ role: 'assistant', content: aiReply, metadata: { type: 'text' } });
    await session.save();

    const lastMsg = session.messages[session.messages.length - 1];
    res.json({ success: true, message: { role: 'assistant', content: aiReply, timestamp: lastMsg.timestamp, _id: lastMsg._id } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Create new session
router.post('/sessions', protect, async (req, res) => {
  try {
    const session = await ChatSession.create({
      user: req.user._id,
      title: req.body.title || 'New Conversation',
      messages: [],
      context: { skinType: req.user.skinProfile?.skinType, concerns: req.user.skinProfile?.concerns }
    });
    res.status(201).json({ success: true, session });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Delete session
router.delete('/sessions/:id', protect, async (req, res) => {
  try {
    await ChatSession.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { isActive: false });
    res.json({ success: true, message: 'Session deleted' });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
