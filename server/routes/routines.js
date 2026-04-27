const express = require('express');
const { protect } = require('../middleware/auth');
const User = require('../models/User');
const router = express.Router();

// Update reminders
router.put('/reminders', protect, async (req, res) => {
  try {
    const user = await User.findByIdAndUpdate(req.user._id, { reminders: req.body.reminders }, { new: true });
    res.json({ success: true, reminders: user.reminders });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Mark routine as complete and update streak
router.post('/complete', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    const today = new Date().toISOString().split('T')[0];
    
    let { completedDates = [], currentStreak = 0, highestStreak = 0, lastCompleted } = user.tracker || {};
    
    if (lastCompleted !== today) {
      if (!completedDates.includes(today)) {
        completedDates.push(today);
      }
      
      if (lastCompleted) {
        const lastDate = new Date(lastCompleted);
        const currentDate = new Date(today);
        const diffDays = Math.floor((currentDate - lastDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          currentStreak += 1;
        } else if (diffDays > 1) {
          currentStreak = 1; // reset streak if missed a day
        }
      } else {
        currentStreak = 1;
      }
      
      highestStreak = Math.max(highestStreak, currentStreak);
      lastCompleted = today;
      
      user.tracker = { completedDates, currentStreak, highestStreak, lastCompleted };
      await user.save();
    }
    
    res.json({ success: true, tracker: user.tracker });
  } catch (e) {
    res.status(500).json({ success: false, message: e.message });
  }
});

module.exports = router;
