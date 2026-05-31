const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
const path = require('path');

// Load env variables
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey || apiKey === 'your_api_key_here') {
  console.error("ERROR: GEMINI_API_KEY is not configured in the backend/.env file.");
  console.log("Please write your API key in backend/.env then run verification.");
  process.exit(1);
}

async function testGemini() {
  console.log("Initializing GoogleGenerativeAI client...");
  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  console.log("Sending test request with responseMimeType: 'application/json'...");
  const prompt = `Return a JSON object in this format: { "test": "success", "message": "Connection to Gemini is working!" }`;

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      generationConfig: {
        responseMimeType: "application/json"
      }
    });

    const text = result.response.text().trim();
    console.log("Raw Response:", text);

    const parsed = JSON.parse(text);
    if (parsed.test === "success") {
      console.log("SUCCESS: Response parsed successfully!");
      console.log("Message:", parsed.message);
    } else {
      console.warn("Unexpected JSON format:", parsed);
    }
  } catch (err) {
    console.error("Gemini API Verification FAILED:", err.message);
    console.log("\nIf this is a network issue, check your connection.");
    console.log("If this is an auth issue, double-check your GEMINI_API_KEY.");
  }
}

testGemini();
