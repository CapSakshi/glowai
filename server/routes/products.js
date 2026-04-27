const express = require('express');
const { protect } = require('../middleware/auth');
const router = express.Router();

const PRODUCTS = [
  { id: 'p1', name: 'CeraVe Foaming Facial Cleanser', brand: 'CeraVe', category: 'cleanser', skinTypes: ['oily', 'combination', 'normal'], concerns: ['acne', 'pores'], price: 14, priceRange: 'budget', ingredients: ['Ceramides', 'Niacinamide', 'Hyaluronic Acid'], rating: 4.7, image: '🧴', description: 'Gentle foaming cleanser that removes excess oil without disrupting the skin barrier.' },
  { id: 'p2', name: 'La Roche-Posay Toleriane Hydrating Gentle Cleanser', brand: 'La Roche-Posay', category: 'cleanser', skinTypes: ['dry', 'sensitive', 'normal'], concerns: ['dryness', 'sensitivity'], price: 22, priceRange: 'mid-range', ingredients: ['Ceramides', 'Niacinamide', 'Glycerin'], rating: 4.8, image: '🧴', description: 'Creamy cleanser that hydrates and soothes sensitive skin.' },
  { id: 'p3', name: 'Paula\'s Choice 2% BHA Liquid Exfoliant', brand: 'Paula\'s Choice', category: 'exfoliant', skinTypes: ['oily', 'combination'], concerns: ['acne', 'pores', 'blackheads'], price: 34, priceRange: 'mid-range', ingredients: ['Salicylic Acid', 'Green Tea Extract'], rating: 4.9, image: '💊', description: 'Iconic BHA exfoliant that unclogs pores and improves skin texture.' },
  { id: 'p4', name: 'The Ordinary Hyaluronic Acid 2% + B5', brand: 'The Ordinary', category: 'serum', skinTypes: ['dry', 'combination', 'normal', 'sensitive'], concerns: ['dryness', 'dehydration'], price: 8, priceRange: 'budget', ingredients: ['Hyaluronic Acid', 'Vitamin B5'], rating: 4.6, image: '💧', description: 'Affordable hyaluronic acid serum for intense hydration.' },
  { id: 'p5', name: 'SkinCeuticals C E Ferulic', brand: 'SkinCeuticals', category: 'serum', skinTypes: ['all'], concerns: ['aging', 'brightening', 'dullness'], price: 182, priceRange: 'luxury', ingredients: ['Vitamin C', 'Vitamin E', 'Ferulic Acid'], rating: 4.9, image: '✨', description: 'Gold-standard Vitamin C serum with proven antioxidant protection.' },
  { id: 'p6', name: 'Cetaphil Moisturizing Cream', brand: 'Cetaphil', category: 'moisturizer', skinTypes: ['dry', 'sensitive'], concerns: ['dryness', 'sensitivity'], price: 16, priceRange: 'budget', ingredients: ['Glycerin', 'Petrolatum', 'Dimethicone'], rating: 4.6, image: '🍯', description: 'Rich, non-irritating cream for dry and sensitive skin.' },
  { id: 'p7', name: 'Neutrogena Hydro Boost Water Gel', brand: 'Neutrogena', category: 'moisturizer', skinTypes: ['oily', 'combination', 'normal'], concerns: ['dehydration', 'oiliness'], price: 20, priceRange: 'budget', ingredients: ['Hyaluronic Acid', 'Dimethicone'], rating: 4.7, image: '💧', description: 'Lightweight gel moisturizer with a refreshing water feel.' },
  { id: 'p8', name: 'EltaMD UV Clear SPF 46', brand: 'EltaMD', category: 'sunscreen', skinTypes: ['oily', 'sensitive', 'acne-prone'], concerns: ['acne', 'sensitivity', 'sun protection'], price: 42, priceRange: 'mid-range', ingredients: ['Zinc Oxide', 'Niacinamide', 'Hyaluronic Acid'], rating: 4.9, image: '☀️', description: 'Lightweight, oil-free sunscreen perfect for acne-prone and sensitive skin.' },
  { id: 'p9', name: 'Supergoop! Unseen Sunscreen SPF 40', brand: 'Supergoop', category: 'sunscreen', skinTypes: ['all'], concerns: ['sun protection'], price: 38, priceRange: 'mid-range', ingredients: ['Chemical SPF filters', 'Red Algae'], rating: 4.8, image: '☀️', description: 'Invisible, weightless sunscreen that doubles as a makeup primer.' },
  { id: 'p10', name: 'The Ordinary Niacinamide 10% + Zinc 1%', brand: 'The Ordinary', category: 'serum', skinTypes: ['oily', 'combination'], concerns: ['pores', 'oiliness', 'acne', 'brightening'], price: 6, priceRange: 'budget', ingredients: ['Niacinamide', 'Zinc PCA'], rating: 4.5, image: '🌿', description: 'Affordable serum to minimize pores, reduce oil, and improve skin texture.' },
  { id: 'p11', name: 'Drunk Elephant T.L.C. Framboos Glycolic Night Serum', brand: 'Drunk Elephant', category: 'serum', skinTypes: ['normal', 'combination', 'oily'], concerns: ['aging', 'texture', 'dullness'], price: 90, priceRange: 'luxury', ingredients: ['Glycolic Acid', 'Salicylic Acid', 'Raspberry Extract'], rating: 4.7, image: '🍓', description: 'Powerful AHA/BHA night serum for resurfaced, glowing skin.' },
  { id: 'p12', name: 'Laneige Lip Sleeping Mask', brand: 'Laneige', category: 'lip care', skinTypes: ['all'], concerns: ['dryness'], price: 24, priceRange: 'mid-range', ingredients: ['Berry Mix Complex', 'Hyaluronic Acid', 'Shea Butter'], rating: 4.9, image: '💋', description: 'Overnight lip treatment for soft, hydrated lips.' },
];

router.get('/', protect, async (req, res) => {
  try {
    const { skinType, concern, category, priceRange, search } = req.query;
    let products = [...PRODUCTS];

    if (skinType && skinType !== 'all') {
      products = products.filter(p => p.skinTypes.includes(skinType) || p.skinTypes.includes('all'));
    }
    if (concern) {
      products = products.filter(p => p.concerns.some(c => c.toLowerCase().includes(concern.toLowerCase())));
    }
    if (category) {
      products = products.filter(p => p.category === category);
    }
    if (priceRange) {
      products = products.filter(p => p.priceRange === priceRange);
    }
    if (search) {
      const s = search.toLowerCase();
      products = products.filter(p =>
        p.name.toLowerCase().includes(s) ||
        p.brand.toLowerCase().includes(s) ||
        p.ingredients.some(i => i.toLowerCase().includes(s))
      );
    }

    // Add confidence score based on user profile
    const userSkinType = req.user.skinProfile?.skinType;
    const userConcerns = req.user.skinProfile?.concerns || [];

    products = products.map(p => {
      let confidence = 60;
      if (userSkinType && (p.skinTypes.includes(userSkinType) || p.skinTypes.includes('all'))) confidence += 25;
      if (userConcerns.some(c => p.concerns.includes(c))) confidence += 15;
      return { ...p, confidence: Math.min(confidence, 99) };
    });

    products.sort((a, b) => b.confidence - a.confidence);
    res.json({ success: true, products, total: products.length });
  } catch (e) { res.status(500).json({ success: false, message: e.message }); }
});

module.exports = router;
