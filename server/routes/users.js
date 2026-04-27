const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, preferences } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (preferences) updates.preferences = { ...req.user.preferences, ...preferences };
    const user = await User.findByIdAndUpdate(req.user._id, { $set: updates }, { new: true });
    res.json({ success: true, user: { id: user._id, name: user.name, email: user.email, preferences: user.preferences } });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
