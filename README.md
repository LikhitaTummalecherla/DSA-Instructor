# Code Mentor AI — DSA Instructor

A full-stack DSA tutoring chatbot inspired by the supplied dashboard screenshots.

## Stack
- React + Vite frontend
- Flask backend
- Google Gemini API (API key stays on the backend)
- Browser localStorage for chat history and question count

## 1. Requirements
- Python 3.10+
- Node.js 18+
- A Gemini API key from https://aistudio.google.com/apikey

## 2. Start the backend
```bash
cd backend
python -m venv venv
# Windows:
venv\\Scripts\\activate
# macOS/Linux:
source venv/bin/activate
pip install -r requirements.txt
copy .env.example .env
# Open .env and paste your Gemini API key
python app.py
```
The API runs at http://localhost:5000.

## 3. Start the frontend
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

## 4. First test
Ask: `Explain binary search in Java with an example and dry run.`

## Included in this MVP
- DSA-focused AI chat with language selector
- Clear explanations, algorithm steps, code, dry run, complexity
- Popular DSA topic shortcuts
- Local chat history and question counter
- Dark/light theme toggle
- Responsive dashboard layout

## Important
- Never commit `.env` or expose your API key in frontend code.
- The AI-generated code is for learning. Review and test it before using it.
- This starter does not execute submitted code yet. A code runner can be added as a separate, sandboxed integration (for example Judge0).
