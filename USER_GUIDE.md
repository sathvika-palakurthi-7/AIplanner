# 📖 AI Study Planner - User Guide

## Table of Contents

1. [Getting Started](#getting-started)
2. [Creating Your First Study Plan](#creating-your-first-study-plan)
3. [Using PDF Analysis](#using-pdf-analysis)
4. [Tracking Progress](#tracking-progress)
5. [Generating Practice Questions](#generating-practice-questions)
6. [Handling Missed Days](#handling-missed-days)
7. [Tips for Success](#tips-for-success)

---

## Getting Started

### First Time Setup

1. **Open the Application**

   - Double-click `index.html`
   - Application opens in your default browser

2. **You'll See:**
   - Beautiful dark-themed interface
   - Animated gradient background
   - Input form titled "📚 Let's Plan Your Success"

---

## Creating Your First Study Plan

### Example: Preparing for Final Exams

**Scenario:** You have final exams in 30 days and need to study 3 subjects.

**Step 1: Enter Your Details**

```
Your Name: Sarah Johnson
Exam Date: [Select date 30 days from today]
Daily Available Study Hours: 4
```

**Step 2: Add Subjects and Topics**

**Subject 1: Mathematics**

- Topic: Calculus | Hours: 6 | Priority: High
- Topic: Linear Algebra | Hours: 5 | Priority: High
- Topic: Statistics | Hours: 4 | Priority: Medium
- Topic: Probability | Hours: 3 | Priority: Low

**Subject 2: Physics**

- Topic: Mechanics | Hours: 5 | Priority: High
- Topic: Thermodynamics | Hours: 4 | Priority: Medium
- Topic: Optics | Hours: 3 | Priority: Low

**Subject 3: Chemistry**

- Topic: Organic Chemistry | Hours: 6 | Priority: High
- Topic: Inorganic Chemistry | Hours: 4 | Priority: Medium
- Topic: Physical Chemistry | Hours: 5 | Priority: High

**Step 3: Generate Plan**

- Click "Generate Study Plan"
- Review the analysis:
  - Days Remaining: 30
  - Total Topics: 9
  - Total Hours: 45 hrs
  - Daily Load: 4 hrs/day

**Step 4: Review Your Schedule**

- See day-wise breakdown
- High-priority topics scheduled first
- Revision days reserved before exam
- Workload analysis shows feasibility

---

## Using PDF Analysis

### Example: Uploading Course Syllabus

**Step 1: Prepare Your PDF**

- Have your course syllabus or study material ready
- Ensure it's a text-based PDF (not scanned image)

**Step 2: Upload**

1. Click "Choose File" under "Upload Study Material"
2. Select your PDF (e.g., `Math_Syllabus.pdf`)
3. "Analyze PDF with AI" button appears

**Step 3: Analyze**

1. Click "🤖 Analyze PDF with AI"
2. Wait for analysis (usually 10-30 seconds)
3. See success message: "PDF analyzed successfully!"

**Step 4: Review Auto-Populated Data**

- Subjects extracted from PDF
- Topics listed with estimated hours
- Priorities assigned based on complexity
- You can edit any field if needed

**Example Output:**

```
Subject: Advanced Mathematics
  ├── Differential Equations (8 hours, High)
  ├── Complex Analysis (6 hours, High)
  ├── Fourier Series (5 hours, Medium)
  └── Numerical Methods (4 hours, Medium)
```

---

## Tracking Progress

### Daily Routine

**Morning:**

1. Open the app
2. Click "Start Progress Tracking"
3. View "Today's Tasks"

**Example Today's Tasks:**

```
Day 5 - Monday, January 20
Total: 4h

Tasks:
├── Mathematics: Linear Algebra (3h) [High]
└── Physics: Mechanics (1h) [High]
```

**Evening:**
After studying, mark your progress:

**Option 1: Completed** ✓

- You finished all tasks
- Click "✓ Completed"
- Progress bar updates
- Move to next day

**Option 2: Partially Done** ⚡

- You completed some tasks
- Click "⚡ Partially Done"
- Replan modal appears
- System redistributes remaining work

**Option 3: Missed** ✗

- You couldn't study today
- Click "✗ Missed"
- System shows impact analysis
- Offers replanning options

---

## Generating Practice Questions

### Example: Testing Your Knowledge

**After studying "Calculus":**

**Step 1: Navigate to Questions**

- Go to your study plan view
- Scroll to "📝 Practice Questions" section

**Step 2: Select Topic**

```
Subject: Mathematics
Topic: Calculus
Difficulty: Medium (5 marks)
```

**Step 3: Generate**

- Click "🤖 Generate Questions"
- Wait for AI to create questions

**Step 4: Practice**

**Example Generated Questions:**

```
Q1 [5 marks]
Find the derivative of f(x) = x³ + 2x² - 5x + 3

[Show Answer]
Answer: f'(x) = 3x² + 4x - 5

---

Q2 [5 marks]
Evaluate the integral: ∫(2x + 3)dx

[Show Answer]
Answer: x² + 3x + C

---

Total Marks: 25
```

**Step 5: Self-Assessment**

- Try answering without looking
- Click "Show Answer" to check
- Track your score

---

## Handling Missed Days

### Scenario: You Missed Day 10

**What Happens:**

1. **You Mark as "Missed"**

   - Click "✗ Missed" button

2. **Replan Modal Appears:**

```
⚠️ Day Missed!
You missed Day 10.

📊 Replanning Analysis:
Remaining days: 20
Pending hours: 28.5
Available hours: 80
New daily load: 1.4 hours/day

✓ Plan is still feasible!
```

3. **Options:**

   - **Cancel** - Keep original plan
   - **Confirm Replan** - Adjust schedule

4. **After Confirming:**
   - Pending tasks redistributed
   - New day-wise plan generated
   - Updated schedule displayed

### Warning Example: Large Backlog

```
🚨 Critical: Backlog is too large!
Pending: 45.5 hours
Available: 32 hours

Suggestions:
• Increase daily study hours
• Remove low-priority topics
• Extend exam preparation time if possible
```

---

## Tips for Success

### 1. Be Realistic with Time Estimates

❌ **Don't:**

- Calculus: 1 hour (too optimistic)

✅ **Do:**

- Calculus: 6 hours (realistic for thorough understanding)

### 2. Prioritize Correctly

**High Priority:**

- Difficult topics
- Topics you struggle with
- High-weight exam topics

**Medium Priority:**

- Moderate difficulty
- Standard topics

**Low Priority:**

- Easy topics
- Topics you're confident in
- Optional content

### 3. Track Honestly

- Don't mark "Completed" if you only skimmed
- Use "Partially Done" if you didn't finish
- The system can only help if you're honest

### 4. Use Questions for Active Recall

- Generate questions after studying each topic
- Test yourself before moving on
- Review wrong answers

### 5. Review the Workload Analysis

**Green (Feasible):**

```
✓ Plan is feasible!
You have 15 hours of buffer time.
```

→ You're on track!

**Red (Warning):**

```
⚠️ Warning: Workload exceeds available time!
You need 120 hours but only have 100 hours available.
```

→ Adjust daily hours or reduce scope

### 6. Don't Panic if You Miss Days

- The system will replan automatically
- Follow the new schedule
- Stay consistent going forward

### 7. Use Revision Days

- Last few days before exam are for revision
- Focus on high-priority topics
- Review questions you got wrong

---

## Example Study Session

**Day 3 - Wednesday**

**Morning (9:00 AM):**

1. Open app
2. Check today's tasks:
   - Organic Chemistry (3h)
   - Statistics (1h)

**Study Session 1 (9:30 AM - 12:30 PM):**

- Study Organic Chemistry
- Take notes
- Generate 5 practice questions
- Attempt questions

**Lunch Break (12:30 PM - 1:30 PM)**

**Study Session 2 (1:30 PM - 2:30 PM):**

- Study Statistics
- Review concepts
- Generate questions
- Practice

**Evening (6:00 PM):**

1. Open app
2. Mark progress: "✓ Completed"
3. View tomorrow's tasks
4. Feel accomplished! 🎉

---

## Keyboard Shortcuts & Tips

- **Ctrl + F** - Search in plan
- **Tab** - Navigate between form fields
- **Enter** - Submit form
- Keep browser tab open for quick access
- Bookmark the page for easy return

---

## Data Management

**Your Data is Stored Locally:**

- Saved in browser's localStorage
- Persists across sessions
- Private to your browser

**To Backup:**

- Your data is in browser storage
- To reset: Clear browser data

**To Start Fresh:**

1. Clear browser localStorage
2. Refresh page
3. Create new plan

---

## Troubleshooting Common Issues

**"I can't see my plan after refreshing"**

- Check if you're using the same browser
- Ensure localStorage is enabled
- Don't use incognito mode

**"PDF analysis button doesn't appear"**

- Make sure you selected a PDF file
- Check file extension is .pdf

**"Questions aren't generating"**

- Backend must be running
- Check Gemini API key is configured
- See QUICKSTART.md for setup

---

## Success Story Example

**Before:**

- 45 topics to cover
- 20 days until exam
- Feeling overwhelmed
- No clear plan

**After Using AI Study Planner:**

- Clear day-wise schedule
- Prioritized difficult topics first
- Tracked progress daily
- Adjusted plan when needed
- Generated 100+ practice questions
- Finished syllabus 2 days before exam
- Had time for final revision
- **Result: Aced the exam! 🎓**

---

## Need More Help?

- Check `README.md` for technical details
- See `QUICKSTART.md` for setup
- Review `IMPLEMENTATION_SUMMARY.md` for features

---

**Happy Studying! You've got this! 💪📚**
