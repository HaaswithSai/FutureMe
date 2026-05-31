# FutureMe — AI-Powered Personal Reflection

FutureMe is a premium, AI-powered personal reflection web application. Users enter details about their current life, goals, struggles, and habits, and the application generates a personalized, emotionally resonant message from their future successful self using the Gemini API. 

Designed with a sleek, Apple-style glassmorphism UI, FutureMe allows users to review their future identity, next moves, warnings, daily mantras, copy/share reflections, and carry out follow-up conversations directly with their future selves.

---

## Folder Structure

```
FutureMe/
├── frontend/
│   ├── index.html       # Sleek Apple-style HTML structure
│   ├── style.css        # Clean glassmorphism styling
│   └── script.js        # Dynamic front-end UI script & chat controller
├── backend/
│   ├── server.js        # Node.js + Express API server
│   ├── package.json     # Backend NPM package configuration
│   ├── verify.js        # Connectivity verification helper script
│   ├── .env.example     # Dotenv environment variable template
│   └── .env             # Active environment configuration (private)
└── README.md            # Project guide
```

---

## Installation & Setup

### 1. Setup Backend Dependencies
Navigate to the `backend` folder and install the Node package dependencies:
```bash
cd backend
npm install
```

### 2. Configure environment variables
Copy the `.env.example` template to `.env` (already created initially as a placeholder):
```bash
copy .env.example .env
```
Open `backend/.env` in your editor and enter your Gemini API key:
```env
GEMINI_API_KEY=your_actual_gemini_api_key
PORT=5000
```
> **Note:** To obtain a Gemini API key, visit the Google AI Studio console.

### 3. Run API Connection Test (Optional)
Run the verification helper script to confirm that your server can establish a secure, authenticated connection to the Gemini API:
```bash
node verify.js
```

---

## Running the Application

Start the Express development server (runs nodemon internally if globally installed, otherwise falls back to standard execution):
```bash
npm run dev
# or
npm start
```

Once the backend starts, the console will print:
`FutureMe server is running on http://localhost:5000`

### Accessing the App:
- Open your web browser and go to **`http://localhost:5000`** to view the live product.
- *Alternatively*, you can run the frontend on a separate local server (e.g. using VS Code's Live Server or Python's `http.server`) and it will automatically resolve and route requests to `http://localhost:5000` under the hood!

---

## Backend API Documentation

### 1. Generate Reflection: `POST /api/generate-futureme`
Receives user details and returns a structured reflection package.
- **Request Body Format:**
  ```json
  {
    "name": "Haaswith",
    "age": "20",
    "goal": "Build a successful AI startup",
    "struggle": "Lack of consistency",
    "oneYearVision": "Running a profitable AI company",
    "tone": "Brutally Honest"
  }
  ```
- **Response Format:**
  ```json
  {
    "success": true,
    "data": {
      "message": "A powerful 120-180 word message from your future self...",
      "futureIdentity": "Description of who you are becoming...",
      "nextMoves": [
        "First strategic action...",
        "Second strategic action...",
        "Third strategic action..."
      ],
      "habit": "One micro-habit to start today...",
      "warning": "One self-sabotaging mistake to avoid...",
      "mantra": "A memorable daily focus phrase..."
    }
  }
  ```

### 2. Dialogue Chat: `POST /api/chat-futureme`
Fulfills ongoing conversation with FutureMe using existing profile context.
- **Request Body Format:**
  ```json
  {
    "userProfile": {
      "name": "Haaswith",
      "age": "20",
      "goal": "Build a successful AI startup",
      "struggle": "Lack of consistency",
      "oneYearVision": "Running a profitable AI company",
      "tone": "Brutally Honest"
    },
    "chatHistory": [
      {
        "role": "futureme",
        "message": "First message from future self..."
      },
      {
        "role": "user",
        "message": "Will I actually make it?"
      }
    ],
    "question": "What should I focus on this week?"
  }
  ```
- **Response Format:**
  ```json
  {
    "success": true,
    "reply": "FutureMe response answering the question in profile character..."
  }
  ```
