# AI Study Planner Backend

Python FastAPI backend with AI-powered features:

- PDF upload and analysis
- AI topic extraction using Google Gemini
- Automatic time estimation
- Question generation with marks
- RAG (Retrieval Augmented Generation)
- Smart replanning

## Setup

1. **Install Python 3.9+**

2. **Create virtual environment:**

```bash
cd backend
python -m venv venv
```

3. **Activate virtual environment:**

Windows:

```bash
venv\Scripts\activate
```

Linux/Mac:

```bash
source venv/bin/activate
```

4. **Install dependencies:**

```bash
pip install -r requirements.txt
```

5. **Configure API Key:**

- Copy `.env.example` to `.env`
- Get your Gemini API key from: https://makersuite.google.com/app/apikey
- Add it to `.env`:

```
GEMINI_API_KEY=your_actual_api_key_here
```

6. **Run the server:**

```bash
python main.py
```

Or using uvicorn:

```bash
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

## API Endpoints

- `GET /` - Health check
- `POST /api/upload-pdf` - Upload and analyze PDF
- `POST /api/generate-plan` - Generate study plan
- `POST /api/generate-questions` - Generate practice questions
- `POST /api/replan` - Replan after missed days

## API Documentation

Once running, visit:

- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc
