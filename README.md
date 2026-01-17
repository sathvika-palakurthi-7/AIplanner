# 🎯 AI Study Planner - Complete Setup Guide

## Overview

This AI Study Planner now includes:

- ✅ Original frontend features (study planning, progress tracking, replanning)
- ✅ **NEW:** PDF upload and AI analysis
- ✅ **NEW:** Automatic topic extraction from PDFs
- ✅ **NEW:** AI-powered question generation with marks
- ✅ **NEW:** User name personalization
- ✅ **NEW:** RAG (Retrieval Augmented Generation) capabilities

## 🚀 Quick Start

### Option 1: Run Frontend Only (Original Features)

If you just want the basic study planner without AI features:

1. Open `index.html` in your browser
2. That's it! No installation needed.

### Option 2: Run Full Stack (AI Features Included)

To use PDF analysis and question generation:

#### Step 1: Set Up Backend

1. **Install Python 3.9+**

   - Download from: https://www.python.org/downloads/

2. **Navigate to backend folder:**

   ```bash
   cd backend
   ```

3. **Create virtual environment:**

   ```bash
   python -m venv venv
   ```

4. **Activate virtual environment:**

   Windows:

   ```bash
   venv\Scripts\activate
   ```

   Linux/Mac:

   ```bash
   source venv/bin/activate
   ```

5. **Install dependencies:**

   ```bash
   pip install -r requirements.txt
   ```

6. **Get Gemini API Key:**

   - Go to: https://makersuite.google.com/app/apikey
   - Create a new API key
   - Copy `.env.example` to `.env`
   - Add your API key to `.env`:
     ```
     GEMINI_API_KEY=your_actual_api_key_here
     ```

7. **Run the backend server:**

   ```bash
   python main.py
   ```

   Server will start at: http://localhost:8000

#### Step 2: Run Frontend

1. **Update index.html to use enhanced version:**

   - Open `index.html`
   - Change the script tag from:
     ```html
     <script src="app.js"></script>
     ```
   - To:
     ```html
     <script src="app_enhanced.js"></script>
     <link rel="stylesheet" href="enhanced-styles.css" />
     ```

2. **Open the application:**
   - Double-click `index.html` OR
   - Use a local server:
     ```bash
     python -m http.server 8080
     ```
   - Open: http://localhost:8080

## 📋 Features Guide

### 1. Basic Study Planning (Works Without Backend)

- Enter your name
- Set exam date
- Add subjects and topics manually
- Set hours and priorities
- Generate study plan
- Track daily progress
- Automatic replanning

### 2. AI-Powered PDF Analysis (Requires Backend)

- Upload PDF study material
- Click "Analyze PDF with AI"
- AI extracts topics automatically
- Auto-populates subjects and topics
- Estimates study hours for each topic
- Assigns priority levels

### 3. Question Generation (Requires Backend)

- Select subject and topic from your plan
- Choose difficulty (Easy/Medium/Hard)
- Click "Generate Questions"
- Get 5 practice questions with answers
- Each question has marks assigned
- Total marks displayed

### 4. Progress Tracking & Replanning

- Mark daily progress (Completed/Partial/Missed)
- System automatically replans if you miss days
- Warns if backlog becomes risky
- Suggests solutions (increase hours, reduce scope)

## 🔧 Troubleshooting

### Backend Issues

**Error: "Gemini API not configured"**

- Make sure you created `.env` file in backend folder
- Add your API key: `GEMINI_API_KEY=your_key_here`
- Restart the backend server

**Error: "Module not found"**

- Make sure virtual environment is activated
- Run: `pip install -r requirements.txt`

**Error: "Port 8000 already in use"**

- Change port in `main.py`:
  ```python
  uvicorn.run(app, host="0.0.0.0", port=8001)
  ```
- Update `API_BASE_URL` in `app_enhanced.js`:
  ```javascript
  const API_BASE_URL = "http://localhost:8001";
  ```

### Frontend Issues

**PDF analysis not working**

- Make sure backend is running
- Check browser console for errors
- Verify API_BASE_URL in app_enhanced.js

**Questions not generating**

- Backend must be running
- Gemini API key must be configured
- Check backend logs for errors

## 📊 API Endpoints

When backend is running, visit:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

Available endpoints:

- `POST /api/upload-pdf` - Upload and analyze PDF
- `POST /api/generate-plan` - Generate study plan
- `POST /api/generate-questions` - Generate practice questions
- `POST /api/replan` - Replan after missed days

## 💡 Usage Tips

1. **For Best Results:**

   - Upload clear, text-based PDFs (not scanned images)
   - Be realistic with daily study hours
   - Mark high-priority topics correctly
   - Track progress daily

2. **PDF Analysis:**

   - Works best with structured study materials
   - Textbooks, lecture notes, syllabi work great
   - Scanned PDFs may not work as well

3. **Question Generation:**
   - More specific topics generate better questions
   - Try different difficulty levels
   - Use for self-assessment

## 🎓 Example Workflow

1. **Day 1: Setup**

   - Enter your name: "John Doe"
   - Set exam date: 30 days from now
   - Daily hours: 4 hours
   - Upload syllabus PDF
   - Click "Analyze PDF with AI"
   - Review and adjust auto-populated topics
   - Generate study plan

2. **Daily Routine:**

   - Check today's tasks
   - Study according to plan
   - Generate practice questions for topics studied
   - Mark progress at end of day

3. **If You Miss a Day:**
   - Mark as "Missed" or "Partially Done"
   - System shows replan modal
   - Review new schedule
   - Confirm replan
   - Continue with adjusted plan

## 🔐 Privacy & Data

- All data stored locally in browser (localStorage)
- PDFs sent to backend for analysis only
- Gemini API used for AI features
- No data stored on external servers
- Clear browser data to reset

## 📞 Support

If you encounter issues:

1. Check this README
2. Review backend logs
3. Check browser console
4. Verify API key is correct
5. Ensure all dependencies installed

## 🎉 Enjoy Your Studies!

This planner is designed to help you succeed. Use it consistently, track honestly, and let the AI help you stay on track!

---

**Built with ❤️ for students who want to ace their exams**
