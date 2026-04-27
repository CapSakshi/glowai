const express = require('express');
const path = require('path');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { analyzeImage, analyzeIngredients, generateRoutine } = require('../utils/ai');
const User = require('../models/User');
const router = express.Router();

// Update skin profile
router.put('/profile', protect, async (req, res) => {
  try {
    const allowed = ['skinType', 'concerns', 'age', 'lifestyle', 'allergies', 'currentProducts', 'budget', 'climate'];
    const updates = {};
    allowed.forEach(k => { if (req.body[k] !== undefined) updates[`skinProfile.${k}`] = req.body[k]; });
    updates['skinProfile.lastAnalyzed'] = new Date();
    updates['skinProfile.analysisComplete'] = true;

    const user = await User.findByIdAndUpdate(req.user._id,
      { $set: { ...updates, onboardingComplete: true } }, { new: true });
    res.json({ success: true, skinProfile: user.skinProfile });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Upload image for skin analysis
router.post('/analyze-image', protect, upload.single('skinImage'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded' });
    const imageUrl = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    const analysis = await analyzeImage(imageUrl, req.body.question);
    res.json({ success: true, analysis, imageUrl });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Analyze ingredients
router.post('/analyze-ingredients', protect, async (req, res) => {
  try {
    const { ingredients, productName } = req.body;
    if (!ingredients) return res.status(400).json({ success: false, message: 'Ingredients required' });
    const input = productName ? `Product: ${productName}\nIngredients: ${ingredients}` : ingredients;
    const analysis = await analyzeIngredients(input, req.user.skinProfile);
    res.json({ success: true, analysis });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

// Generate routine
router.post('/generate-routine', protect, async (req, res) => {
  try {
    const profile = { ...req.user.skinProfile.toObject(), ...req.body };
    const routine = await generateRoutine(profile);
    res.json({ success: true, routine });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
