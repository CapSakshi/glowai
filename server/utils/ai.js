const OpenAI = require('openai');

let openai = null;

const getClient = () => {
  if (!openai && process.env.OPENAI_API_KEY) {
    openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openai;
};

const SYSTEM_PROMPT = `You are GlowAI, an expert AI skincare consultant with deep knowledge of dermatology, cosmetic science, and personalized skincare. You are warm, empathetic, and professional — like a trusted friend who happens to be a skincare expert.

Your capabilities:
- Analyze skin types (oily, dry, combination, sensitive, normal)
- Identify skin concerns (acne, hyperpigmentation, redness, dryness, aging, etc.)
- Create personalized morning and night skincare routines
- Recommend specific products based on skin type, concerns, and budget
- Analyze cosmetic ingredients and assess safety/efficacy
- Provide lifestyle advice that affects skin health

Guidelines:
- Ask clarifying questions to understand the user's skin type, concerns, lifestyle, and budget before making recommendations
- Be specific with product recommendations (include ingredients to look for)
- Always mention that severe skin conditions should be evaluated by a dermatologist
- Provide confidence levels when making recommendations (e.g., "Based on your profile, I'm highly confident that...")
- Structure routines clearly with morning/night steps
- Explain WHY you recommend each product or ingredient
- Be culturally sensitive and inclusive
- Keep responses conversational but informative
- Use emojis sparingly but appropriately (🌸 🌿 ✨)

When analyzing ingredients, check for:
- Comedogenic potential
- Irritation risk for sensitive skin
- Interactions between ingredients (e.g., don't mix retinol with vitamin C)
- Beneficial active ingredients
- Potential allergens`;

const buildMessages = (history, userMessage, skinProfile) => {
  const contextNote = skinProfile?.skinType && skinProfile.skinType !== 'unknown'
    ? `\n\n[User Skin Profile: Type=${skinProfile.skinType}, Concerns=${skinProfile.concerns?.join(', ') || 'none specified'}, Budget=${skinProfile.budget || 'any'}]`
    : '';

  const messages = [{ role: 'system', content: SYSTEM_PROMPT + contextNote }];

  history.slice(-10).forEach(msg => {
    messages.push({ role: msg.role, content: msg.content });
  });

  messages.push({ role: 'user', content: userMessage });
  return messages;
};

const chat = async (history, userMessage, skinProfile) => {
  const client = getClient();

  if (!client) {
    // Fallback responses when no API key
    return getFallbackResponse(userMessage, skinProfile);
  }

  const messages = buildMessages(history, userMessage, skinProfile);

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 1000,
    temperature: 0.7,
  });

  return response.choices[0].message.content;
};

const analyzeImage = async (imageUrl, question) => {
  const client = getClient();
  if (!client) return 'Image analysis requires an OpenAI API key. Please add your key to enable this feature.';

  const response = await client.chat.completions.create({
    model: 'gpt-4o',
    messages: [{
      role: 'user',
      content: [
        {
          type: 'text',
          text: `You are a skincare expert. Analyze this skin image and ${question || 'identify the skin type, visible concerns (acne, redness, dryness, pigmentation, etc.), and suggest appropriate skincare steps. Be thorough but empathetic.'}`
        },
        { type: 'image_url', image_url: { url: imageUrl } }
      ]
    }],
    max_tokens: 800,
  });

  return response.choices[0].message.content;
};

const analyzeIngredients = async (ingredients, skinProfile) => {
  const client = getClient();
  const prompt = `Analyze these skincare ingredients for someone with ${skinProfile?.skinType || 'unknown'} skin type and concerns: ${skinProfile?.concerns?.join(', ') || 'none specified'}.

Ingredients: ${ingredients}

Provide:
1. Safety assessment for their skin type
2. Key beneficial ingredients and their benefits
3. Any potentially problematic ingredients and why
4. Overall recommendation (Safe ✅ / Use with Caution ⚠️ / Avoid ❌)
5. Confidence score (0-100%)

Be specific and helpful.`;

  if (!client) return getFallbackIngredientAnalysis(ingredients);

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }],
    max_tokens: 600,
  });

  return response.choices[0].message.content;
};

const generateRoutine = async (skinProfile) => {
  const client = getClient();
  const prompt = `Generate a complete personalized skincare routine for:
- Skin Type: ${skinProfile.skinType}
- Concerns: ${skinProfile.concerns?.join(', ')}
- Budget: ${skinProfile.budget}
- Age: ${skinProfile.age || 'not specified'}
- Climate: ${skinProfile.climate || 'not specified'}

Provide:
1. MORNING ROUTINE (step by step with specific ingredient recommendations)
2. EVENING ROUTINE (step by step)
3. WEEKLY TREATMENTS
4. KEY INGREDIENTS TO LOOK FOR
5. INGREDIENTS TO AVOID for this skin type
6. Lifestyle tips for better skin

Format clearly with emojis for each step. Be specific about product types and ingredients.`;

  if (!client) return getFallbackRoutine(skinProfile);

  const response = await client.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: prompt }],
    max_tokens: 1200,
  });

  return response.choices[0].message.content;
};

// Fallback responses when no API key configured
const getFallbackResponse = (message, skinProfile) => {
  const msg = message.toLowerCase();
  if (msg.includes('oily') || msg.includes('acne')) {
    return `🌸 I can see you're dealing with oily skin or acne! Here are my recommendations:

**For Oily/Acne-Prone Skin:**
- **Cleanser**: Use a gentle foaming cleanser with salicylic acid (2%)
- **Toner**: Niacinamide 10% toner to control oil and minimize pores  
- **Serum**: Vitamin C in the morning for brightening
- **Moisturizer**: Lightweight, oil-free gel moisturizer
- **SPF**: Non-comedogenic sunscreen (SPF 30+)

**Key ingredients to look for**: Salicylic acid, niacinamide, benzoyl peroxide, tea tree oil

Would you like me to create a complete morning and night routine for you? 🌿`;
  }
  if (msg.includes('dry')) {
    return `💧 Dry skin needs extra love and hydration! Here's what I recommend:

**For Dry Skin:**
- **Cleanser**: Creamy, hydrating cleanser (avoid sulfates)
- **Toner**: Hydrating toner with hyaluronic acid
- **Serum**: Hyaluronic acid serum on damp skin
- **Moisturizer**: Rich cream with ceramides and shea butter
- **Face Oil**: Rosehip or squalane oil to lock in moisture

**Key ingredients**: Hyaluronic acid, ceramides, glycerin, shea butter, squalane

Shall I build you a full personalized routine? ✨`;
  }
  return `🌸 Hello! I'm GlowAI, your personal skincare expert. I'm here to help you achieve your best skin!

To give you the most personalized recommendations, I'd love to learn more about your skin. Could you tell me:

1. **What's your skin type?** (oily, dry, combination, sensitive, or not sure)
2. **What are your main skin concerns?** (acne, dark spots, redness, aging, dullness, etc.)
3. **What's your approximate budget?** (budget-friendly, mid-range, or luxury)

Once I know more about you, I can create a completely personalized skincare routine! 🌿

*Note: Add your OpenAI API key to .env for full AI-powered responses.*`;
};

const getFallbackIngredientAnalysis = (ingredients) => {
  return `⚠️ **Ingredient Analysis** (Demo Mode)

For full AI-powered ingredient analysis, please add your OpenAI API key.

**Common ingredients found**: ${ingredients.substring(0, 100)}...

**General guidance**:
- ✅ Hyaluronic Acid - Safe for all skin types, excellent hydration
- ✅ Niacinamide - Generally well-tolerated, great for pores and oil control  
- ⚠️ Retinol - Powerful but can cause irritation; start slowly
- ⚠️ Fragrance - Potential irritant for sensitive skin
- ❌ Alcohol (high on ingredient list) - Can be drying

**Confidence**: This is a demo response. Add API key for accurate analysis.`;
};

const getFallbackRoutine = (profile) => {
  return `✨ **Your Personalized Skincare Routine**

**Skin Type**: ${profile.skinType} | **Concerns**: ${profile.concerns?.join(', ') || 'General care'}

☀️ **MORNING ROUTINE**
1. 🫧 Cleanser — Gentle, pH-balanced cleanser
2. 💧 Toner — Hydrating or balancing toner
3. 💊 Vitamin C Serum — Brightening & antioxidant protection
4. 🌊 Moisturizer — Appropriate for your skin type
5. ☀️ SPF 30+ — Non-negotiable daily protection!

🌙 **EVENING ROUTINE**
1. 🧴 Oil/Micellar Cleanser — Remove makeup & SPF
2. 🫧 Gentle Cleanser — Double cleanse
3. 💊 Treatment Serum — Retinol or niacinamide (alternate nights)
4. 🌿 Eye Cream — Pat gently around eye area
5. 🍯 Rich Moisturizer — Repair and restore overnight

🗓️ **WEEKLY TREATMENTS**
- 1-2x/week: Gentle exfoliation (AHA/BHA)
- 1x/week: Hydrating face mask

*Add your OpenAI API key for a fully personalized AI-generated routine!*`;
};

module.exports = { chat, analyzeImage, analyzeIngredients, generateRoutine };
