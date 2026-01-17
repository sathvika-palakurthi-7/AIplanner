"""
AI Study Planner Backend
FastAPI server with PDF analysis, RAG, and question generation
"""

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional, Dict
import os
from datetime import datetime, timedelta
import json

# PDF and AI imports
import PyPDF2
from io import BytesIO
import google.generativeai as genai
from sentence_transformers import SentenceTransformer
import numpy as np
import re

# Initialize FastAPI
app = FastAPI(title="AI Study Planner API")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize AI models
# Configure Gemini API (user needs to set their API key)
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")
if GEMINI_API_KEY:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel("gemini-pro")
else:
    model = None

# Initialize sentence transformer for embeddings (RAG)
try:
    embedding_model = SentenceTransformer("all-MiniLM-L6-v2")
except:
    embedding_model = None


# Data models
class Topic(BaseModel):
    name: str
    hours: float
    priority: str
    completed: bool = False


class Subject(BaseModel):
    name: str
    topics: List[Topic]


class StudyPlanRequest(BaseModel):
    userName: str
    examDate: str
    dailyHours: float
    subjects: List[Subject]
    pdfContent: Optional[str] = None


class ProgressUpdate(BaseModel):
    dayIndex: int
    status: str  # completed, partial, missed


class QuestionRequest(BaseModel):
    subject: str
    topic: str
    difficulty: str  # easy, medium, hard
    numQuestions: int = 5


# PDF Processing
def extract_text_from_pdf(pdf_file: bytes) -> str:
    """Extract text content from PDF file"""
    try:
        pdf_reader = PyPDF2.PdfReader(BytesIO(pdf_file))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
        return text
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Error reading PDF: {str(e)}")


def analyze_pdf_with_ai(pdf_text: str, daily_hours: float) -> Dict:
    """Use AI to analyze PDF and extract topics with time estimates"""
    if not model:
        # DEMO MODE: Provide sample data so user can test the app without a key
        return {
            "is_sample": True,
            "note": "API Key missing. Showing sample topics for demonstration.",
            "subjects": [
                {
                    "name": "Sample Subject (Demo Mode)",
                    "topics": [
                        {
                            "name": "Introduction & Fundamentals",
                            "hours": 2,
                            "priority": "high",
                        },
                        {
                            "name": "Core Concepts & Methodology",
                            "hours": 4,
                            "priority": "high",
                        },
                        {
                            "name": "Practical Case Studies",
                            "hours": 3,
                            "priority": "medium",
                        },
                        {
                            "name": "Advanced Techniques",
                            "hours": 5,
                            "priority": "medium",
                        },
                        {
                            "name": "Final Review & Summary",
                            "hours": 2,
                            "priority": "low",
                        },
                    ],
                }
            ],
        }

    # Conditional prompt based on hours
    constraint_clause = ""
    if daily_hours < 3:
        constraint_clause = "CRITICAL: The user has less than 3 hours daily. ONLY extract the MOST IMPORTANT and fundamental topics. Skip minor details and advanced subtopics."
    else:
        constraint_clause = "Extract a comprehensive list of topics and chapters for a thorough study plan."

    prompt = f"""
    Analyze this study material and extract:
    1. Main topics/chapters
    2. Subtopics under each main topic
    3. Estimated study hours for each topic (be realistic)
    4. Priority level (High/Medium/Low) based on complexity and importance
    
    DAILY HOURS CONSTRAINT: {daily_hours} hours available per day.
    TOTAL DAYS AVAILABLE: {daily_hours * 30 / daily_hours}  # This is a placeholder, will be calculated from frontend
    {constraint_clause}
    
    INSTRUCTIONS:
    - If total hours for all topics > (daily_hours * prep_days), identify which topics are MOST IMPORTANT to include and which can be SKIPPED.
    - Be strict about time.
    
    Study Material:
    {pdf_text[:8000]}
    
    Return ONLY a JSON object in this exact format:
    {{
        "subjects": [
            {{
                "name": "Subject Name",
                "topics": [
                    {{
                        "name": "Topic Name",
                        "hours": 2.5,
                        "priority": "high",
                        "is_important": true,
                        "should_skip": false
                    }}
                ]
            }}
        ],
        "total_estimated_hours": 45.0,
        "time_constrained": true/false
    }}
    """

    try:
        response = model.generate_content(prompt)
        # Extract JSON from response
        response_text = response.text
        # Find JSON in the response
        json_match = re.search(r"\{.*\}", response_text, re.DOTALL)
        if json_match:
            return json.loads(json_match.group())
        else:
            return {"error": "Could not parse AI response"}
    except Exception as e:
        return {"error": f"AI analysis failed: {str(e)}"}


# Planning Engine
def generate_study_plan(request: StudyPlanRequest) -> Dict:
    """Generate comprehensive study plan"""

    # Parse exam date
    exam_date = datetime.fromisoformat(request.examDate.replace("Z", "+00:00"))
    today = datetime.now()
    days_left = (exam_date - today).days

    if days_left <= 0:
        raise HTTPException(status_code=400, detail="Exam date must be in the future")

    # Collect all topics
    all_topics = []
    for subject in request.subjects:
        for topic in subject.topics:
            all_topics.append(
                {
                    "subject": subject.name,
                    "topic": topic.name,
                    "hours": topic.hours,
                    "priority": topic.priority,
                    "completed": False,
                }
            )

    # Sort by priority
    priority_order = {"high": 1, "medium": 2, "low": 3}
    all_topics.sort(key=lambda x: priority_order.get(x["priority"], 3))

    # Calculate totals
    total_hours = sum(t["hours"] for t in all_topics)
    total_available_hours = days_left * request.dailyHours

    # Reserve revision days (20% of time or minimum 2 days)
    revision_days = max(2, int(days_left * 0.2))
    study_days = days_left - revision_days

    # Distribute topics across days
    plan = []
    current_day_tasks = []
    current_day_hours = 0
    day_index = 0

    for topic in all_topics:
        if (
            current_day_hours + topic["hours"] <= request.dailyHours
            and day_index < study_days
        ):
            current_day_tasks.append(topic)
            current_day_hours += topic["hours"]
        else:
            if current_day_tasks:
                plan.append(
                    {
                        "day": len(plan) + 1,
                        "date": (today + timedelta(days=len(plan))).isoformat(),
                        "tasks": current_day_tasks,
                        "totalHours": current_day_hours,
                        "status": "pending",
                    }
                )
            current_day_tasks = [topic]
            current_day_hours = topic["hours"]
            day_index += 1

    # Add last day
    if current_day_tasks:
        plan.append(
            {
                "day": len(plan) + 1,
                "date": (today + timedelta(days=len(plan))).isoformat(),
                "tasks": current_day_tasks,
                "totalHours": current_day_hours,
                "status": "pending",
            }
        )

    # Add revision days
    for i in range(revision_days):
        plan.append(
            {
                "day": len(plan) + 1,
                "date": (today + timedelta(days=len(plan))).isoformat(),
                "tasks": [
                    {
                        "subject": "Revision",
                        "topic": f"Revision Day {i + 1} - Focus on high priority topics",
                        "hours": request.dailyHours,
                        "priority": "high",
                        "completed": False,
                    }
                ],
                "totalHours": request.dailyHours,
                "status": "pending",
                "isRevision": True,
            }
        )

    return {
        "userName": request.userName,
        "daysLeft": days_left,
        "totalHours": total_hours,
        "totalAvailableHours": total_available_hours,
        "feasible": total_hours <= total_available_hours,
        "plan": plan,
        "warnings": (
            []
            if total_hours <= total_available_hours
            else [
                f"Warning: You need {total_hours:.1f} hours but only have {total_available_hours:.1f} hours available."
            ]
        ),
    }


# Question Generation
def generate_questions(request: QuestionRequest) -> Dict:
    """Generate Multiple Choice Questions using AI"""
    if not model:
        return {"error": "Gemini API not configured"}

    prompt = f"""
    Generate {request.numQuestions} Multiple Choice Questions (MCQ) for:
    Subject: {request.subject}
    Topic: {request.topic}
    
    For each question, provide:
    1. Question text
    2. 4 Options (A, B, C, D)
    3. Correct Answer (A/B/C/D)
    4. Simple explanation
    
    Return ONLY a JSON array in this exact format:
    [
        {{
            "question": "Question text here",
            "options": ["Option A", "Option B", "Option C", "Option D"],
            "answer": "A",
            "explanation": "Simple explanation",
            "marks": 2
        }}
    ]
    """

    try:
        response = model.generate_content(prompt)
        response_text = response.text
        # Extract JSON array
        json_match = re.search(r"\[.*\]", response_text, re.DOTALL)
        if json_match:
            questions = json.loads(json_match.group())
            total_marks = sum(q.get("marks", 0) for q in questions)
            return {
                "questions": questions,
                "totalMarks": total_marks,
                "subject": request.subject,
                "topic": request.topic,
            }
        else:
            return {"error": "Could not parse questions"}
    except Exception as e:
        return {"error": f"Question generation failed: {str(e)}"}


# API Endpoints
@app.get("/")
async def root():
    return {
        "message": "AI Study Planner API",
        "status": "running",
        "gemini_configured": model is not None,
        "embeddings_available": embedding_model is not None,
    }


@app.post("/api/upload-pdf")
async def upload_pdf(file: UploadFile = File(...), dailyHours: float = 0):
    """Upload and analyze PDF"""
    if not file.filename.endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF files are allowed")

    # Read PDF
    pdf_content = await file.read()

    # Extract text
    pdf_text = extract_text_from_pdf(pdf_content)

    # Analyze with AI
    analysis = analyze_pdf_with_ai(pdf_text, dailyHours)

    return {
        "filename": file.filename,
        "textLength": len(pdf_text),
        "analysis": analysis,
        "rawText": pdf_text[:1000],  # First 1000 chars for preview
    }


@app.post("/api/generate-plan")
async def create_study_plan(request: StudyPlanRequest):
    """Generate study plan"""
    plan = generate_study_plan(request)
    return plan


@app.post("/api/generate-questions")
async def create_questions(request: QuestionRequest):
    """Generate practice questions"""
    questions = generate_questions(request)
    return questions


@app.post("/api/replan")
async def replan_schedule(current_plan: Dict, missed_days: List[int]):
    """Replan schedule after missed days"""
    # Extract pending tasks
    pending_tasks = []
    for day in current_plan["plan"]:
        if day["day"] in missed_days or day["status"] == "pending":
            for task in day["tasks"]:
                if not task["completed"]:
                    pending_tasks.append(task)

    # Recalculate
    today = datetime.now()
    exam_date = datetime.fromisoformat(current_plan["examDate"])
    days_left = (exam_date - today).days

    # Redistribute
    new_plan = []
    current_day_tasks = []
    current_day_hours = 0

    for task in pending_tasks:
        if current_day_hours + task["hours"] <= current_plan["dailyHours"]:
            current_day_tasks.append(task)
            current_day_hours += task["hours"]
        else:
            if current_day_tasks:
                new_plan.append(
                    {
                        "day": len(new_plan) + 1,
                        "date": (today + timedelta(days=len(new_plan))).isoformat(),
                        "tasks": current_day_tasks,
                        "totalHours": current_day_hours,
                        "status": "pending",
                    }
                )
            current_day_tasks = [task]
            current_day_hours = task["hours"]

    if current_day_tasks:
        new_plan.append(
            {
                "day": len(new_plan) + 1,
                "date": (today + timedelta(days=len(new_plan))).isoformat(),
                "tasks": current_day_tasks,
                "totalHours": current_day_hours,
                "status": "pending",
            }
        )

    return {
        "newPlan": new_plan,
        "daysLeft": days_left,
        "feasible": len(new_plan) <= days_left,
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run(app, host="0.0.0.0", port=8000)
