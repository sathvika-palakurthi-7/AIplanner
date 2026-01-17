# 🚀 QUICK START GUIDE

## For Immediate Use (No Setup Required)

1. **Double-click `index.html`**
2. Enter your details and start planning!

✅ This works immediately with all basic features:

- Study plan generation
- Progress tracking
- Automatic replanning
- Data persistence

## For AI Features (One-Time Setup)

### Step 1: Get Gemini API Key (2 minutes)

1. Visit: https://makersuite.google.com/app/apikey
2. Click "Create API Key"
3. Copy the key

### Step 2: Setup Backend (5 minutes)

**Windows:**

1. Double-click `setup_backend.bat`
2. Wait for installation to complete
3. Create `.env` file in `backend` folder
4. Add this line: `GEMINI_API_KEY=paste_your_key_here`

**Manual Setup:**

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

### Step 3: Start Backend

**Windows:**

- Double-click `start_backend.bat`

**Manual:**

```bash
cd backend
venv\Scripts\activate
python main.py
```

### Step 4: Use AI Features

1. Open `index.html` in browser
2. Upload PDF → Click "Analyze PDF with AI"
3. Generate questions from any topic
4. Enjoy AI-powered study planning!

## What Each Feature Does

| Feature               | Needs Backend? | What It Does                  |
| --------------------- | -------------- | ----------------------------- |
| Study Plan Generation | ❌ No          | Creates day-wise schedule     |
| Progress Tracking     | ❌ No          | Track daily completion        |
| Automatic Replanning  | ❌ No          | Adjusts plan if you miss days |
| PDF Analysis          | ✅ Yes         | Extracts topics from PDFs     |
| Question Generation   | ✅ Yes         | Creates practice questions    |
| Time Estimation       | ✅ Yes         | AI estimates study hours      |

## Troubleshooting

**"Backend not responding"**

- Make sure `start_backend.bat` is running
- Check if you see "Uvicorn running on http://0.0.0.0:8000"

**"Gemini API error"**

- Check `.env` file has correct API key
- Restart backend after adding key

**"PDF analysis failed"**

- Ensure PDF is text-based (not scanned image)
- Try a different PDF

## Need Help?

Check `README.md` for detailed documentation!

---

**Happy Studying! 📚✨**
