const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const { GoogleGenerativeAI } = require('@google/generative-ai');

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from the frontend folder
app.use(express.static(path.join(__dirname, '../frontend')));

// Initialize Gemini API
const apiKey = process.env.GEMINI_API_KEY;
let genAI;

if (apiKey && apiKey !== 'your_api_key_here') {
  genAI = new GoogleGenerativeAI(apiKey);
} else {
  console.warn("WARNING: GEMINI_API_KEY is not set or is using the default placeholder in .env file.");
}

// Tone Descriptions mapping
const toneDescriptions = {
  "Motivational": "Warm, inspiring, supportive, encouraging, focusing on your potential and daily momentum. Speak like a loving cheerleader who believes in them.",
  "Brutally Honest": "Direct, sharp, no excuses, cutting through procrastination. Force high accountability, point out self-sabotaging behavior, and tell them exactly what they need to hear without sugarcoating.",
  "Calm Mentor": "Peaceful, wise, grounded, patient, focusing on slow compounding growth and inner peace. Speak with high emotional intelligence and deep perspective.",
  "CEO Mode": "Strategic, focused, execution-heavy, thinking in systems and metrics. Speak like a COO/CEO analyzing performance, focusing on leverage points and visible progress."
};

// 1. POST /api/generate-futureme
app.post('/api/generate-futureme', async (req, res) => {
  try {
    const { name, age, goal, struggle, oneYearVision, tone } = req.body;

    if (!name || !age || !goal || !struggle || !oneYearVision || !tone) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields in request body: name, age, goal, struggle, oneYearVision, and tone are all required."
      });
    }

    if (!genAI) {
      return res.status(500).json({
        success: false,
        error: "Gemini API key is not configured. Please set GEMINI_API_KEY in your backend/.env file."
      });
    }

    const selectedToneDesc = toneDescriptions[tone] || toneDescriptions["Calm Mentor"];

    // Prompt construction
    const prompt = `You are FutureMe, the future successful version of the user. You are not a generic motivational coach. You speak with emotional intelligence, clarity, and deep personal understanding. Your job is to help the user see who they are becoming, what they must change, and what they should do next.

Write as if you are the user’s future self speaking directly to their current self.

Tone selected by user: ${tone}
Tone Style Guide: ${selectedToneDesc}

User details:
Name: ${name}
Age: ${age}
Goal: ${goal}
Current struggle: ${struggle}
One-year vision: ${oneYearVision}

Return only valid JSON in this exact format:
{
  "message": "A powerful 120-180 word message from the future self.",
  "futureIdentity": "A concise description of who the user is becoming.",
  "nextMoves": ["Action 1", "Action 2", "Action 3"],
  "habit": "One small daily habit they should start today.",
  "warning": "One mistake their future self warns them about.",
  "mantra": "A short memorable line they can repeat daily."
}

Make it specific. Avoid generic motivation. Avoid clichés. Make it emotional but practical.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const response = await result.response;
    const responseText = response.text();

    // Safe JSON parsing
    let parsedData;
    try {
      let cleanText = responseText.trim();
      if (cleanText.startsWith('```json')) {
        cleanText = cleanText.substring(7);
      }
      if (cleanText.endsWith('```')) {
        cleanText = cleanText.substring(0, cleanText.length - 3);
      }
      cleanText = cleanText.trim();
      parsedData = JSON.parse(cleanText);
    } catch (parseErr) {
      console.error("Error parsing JSON from Gemini response:", responseText, parseErr);
      return res.status(500).json({
        success: false,
        error: "Failed to parse Gemini response as JSON.",
        rawResponse: responseText
      });
    }

    res.json({
      success: true,
      data: parsedData
    });

  } catch (error) {
    console.error("Error generating FutureMe content:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// 2. POST /api/chat-futureme
app.post('/api/chat-futureme', async (req, res) => {
  try {
    const { userProfile, chatHistory, question } = req.body;

    if (!userProfile || !chatHistory || !question) {
      return res.status(400).json({
        success: false,
        error: "Missing required fields in request body: userProfile, chatHistory, and question are all required."
      });
    }

    if (!genAI) {
      return res.status(500).json({
        success: false,
        error: "Gemini API key is not configured. Please set GEMINI_API_KEY in your backend/.env file."
      });
    }

    const { name, age, goal, struggle, oneYearVision, tone } = userProfile;
    const selectedToneDesc = toneDescriptions[tone] || toneDescriptions["Calm Mentor"];

    // Format chat history
    const formattedHistory = chatHistory.map(chat => {
      const speaker = chat.role === 'user' ? 'Current Me' : 'Future Me';
      return `${speaker}: ${chat.message}`;
    }).join('\n');

    const prompt = `You are FutureMe, the future version of the user who already achieved their one-year vision. Reply directly to the user’s question. Be personal, sharp, honest, and useful. Do not sound like a normal AI assistant. Do not mention that you are Gemini or an AI model. Speak like the future self.

User profile:
Name: ${name || 'Nitish'}
Age: ${age || '23'}
Goal: ${goal}
Struggle: ${struggle}
One-year vision: ${oneYearVision}
Tone: ${tone}
Tone Style Guide: ${selectedToneDesc}

Recent chat history:
${formattedHistory || '(No history yet)'}

Current question:
Current Me: ${question}

Reply in 2-5 short paragraphs. Give at least one clear action.`;

    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const replyText = response.text();

    res.json({
      success: true,
      reply: replyText.trim()
    });

  } catch (error) {
    console.error("Error in FutureMe chat:", error);
    res.status(500).json({
      success: false,
      error: "FutureMe could not respond right now. Try again."
    });
  }
});

// Fallback to serving frontend index.html for single-port experience
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Export the Express app for Vercel serverless deployment
module.exports = app;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`FutureMe server is running on http://localhost:${PORT}`);
  });
}
