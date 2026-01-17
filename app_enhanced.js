// ===========================
// CONFIGURATION
// ===========================

const API_BASE_URL = 'http://localhost:8000';

// ===========================
// STATE MANAGEMENT
// ===========================

let studyPlanData = {
    userName: '',
    prepDays: 0,
    dailyHours: 0,
    subjects: [],
    plan: [],
    currentDay: 0,
    progress: [],
    startDate: new Date(),
    pdfAnalysis: null,
    isStandalone: false
};

// ===========================
// INITIALIZATION
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    console.log("Study Planner Initialized");
    initializeApp();
    loadSavedData();
});

function initializeApp() {
    const form = document.getElementById('studyPlanForm');
    if (form) {
        form.addEventListener('submit', handleFormSubmit);
    } else {
        console.error("Form 'studyPlanForm' not found!");
    }
    
    // UI Event Listeners
    const editBtn = document.getElementById('editPlanBtn');
    if (editBtn) editBtn.addEventListener('click', () => switchSection('inputSection'));
    
    const trackBtn = document.getElementById('startTrackingBtn');
    if (trackBtn) trackBtn.addEventListener('click', () => switchSection('trackingSection'));
    
    const viewBtn = document.getElementById('viewPlanBtn');
    if (viewBtn) viewBtn.addEventListener('click', () => switchSection('planSection'));
    
    const pdfInp = document.getElementById('pdfUpload');
    if (pdfInp) pdfInp.addEventListener('change', handlePdfUpload);
    
    const mcqBtn = document.getElementById('generateQuestionsBtn');
    if (mcqBtn) mcqBtn.addEventListener('click', generateMcqQuestions);
    
    const subSel = document.getElementById('questionSubject');
    if (subSel) subSel.addEventListener('change', updateTopicDropdown);

    // Progress buttons
    const compBtn = document.getElementById('markCompletedBtn');
    if (compBtn) compBtn.addEventListener('click', () => markProgress('completed'));
    
    const partBtn = document.getElementById('markPartialBtn');
    if (partBtn) partBtn.addEventListener('click', () => markProgress('partial'));
    
    const missBtn = document.getElementById('markMissedBtn');
    if (missBtn) missBtn.addEventListener('click', () => markProgress('missed'));

    // Modal
    const closeMod = document.getElementById('closeReplanModal');
    if (closeMod) closeMod.addEventListener('click', closeReplanModal);
}

// ===========================
// PDF & ANALYSIS LOGIC
// ===========================

let uploadedPdfFile = null;

function handlePdfUpload(e) {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
        uploadedPdfFile = file;
        showNotification('PDF ready for planning!', 'success');
    }
}

async function runPdfAnalysis(dailyHours, prepDays) {
    const submitBtn = document.querySelector('button[type="submit"]');
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>🔄</span> Analyzing PDF...';
    }

    // Default Fallback Data (Standalone Mode)
    const fallbackData = getStandaloneSampleData(dailyHours, prepDays);

    if (!uploadedPdfFile) {
        console.warn('No PDF uploaded, using sample material.');
        return fallbackData;
    }

    try {
        const formData = new FormData();
        formData.append('file', uploadedPdfFile);
        
        const response = await fetch(`${API_BASE_URL}/api/upload-pdf?dailyHours=${dailyHours}`, {
            method: 'POST',
            body: formData,
            signal: AbortSignal.timeout(10000) // 10 second timeout
        });
        
        if (!response.ok) throw new Error('Backend error');
        
        const result = await response.json();
        return result.analysis || fallbackData;

    } catch (error) {
        console.warn('Backend unavailable or error. Using standalone logic.');
        studyPlanData.isStandalone = true;
        return fallbackData;
    } finally {
        if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Generate Study Plan';
        }
    }
}

function getStandaloneSampleData(hours, days) {
    const subjects = [{
        name: "Study Material",
        topics: [
            { name: "Unit 1: Fundamentals", hours: 4, priority: "high", is_important: true, should_skip: false },
            { name: "Unit 2: Core Methodology", hours: 6, priority: "high", is_important: true, should_skip: false },
            { name: "Unit 3: Advanced Concepts", hours: 10, priority: "medium", is_important: true, should_skip: false },
            { name: "Unit 4: Specialized Research", hours: 8, priority: "medium", is_important: false, should_skip: true },
            { name: "Unit 5: Case Studies", hours: 4, priority: "low", is_important: false, should_skip: true },
            { name: "Unit 6: Revision & Exam Prep", hours: 6, priority: "high", is_important: true, should_skip: false }
        ]
    }];
    
    const totalRequired = subjects[0].topics.reduce((sum, t) => sum + t.hours, 0);
    const totalAvail = hours * days;
    
    // Mark skipped if time constrained
    if (totalRequired > totalAvail) {
        subjects[0].topics.forEach(t => {
            if (t.priority === 'low' || (t.priority === 'medium' && totalRequired > totalAvail + 5)) {
                t.should_skip = true;
            }
        });
    }

    return {
        subjects: subjects,
        total_estimated_hours: totalRequired,
        time_constrained: totalRequired > totalAvail
    };
}

// ===========================
// MAIN FORM SUBMISSION
// ===========================

async function handleFormSubmit(e) {
    if (e) e.preventDefault();
    console.log("Form Submit Triggered");
    
    const nameEl = document.getElementById('userName');
    const prepEl = document.getElementById('prepDays');
    const hourEl = document.getElementById('dailyHours');

    if (!nameEl || !prepEl || !hourEl) {
        console.error("Missing input elements");
        return;
    }

    const userName = nameEl.value.trim();
    const prepDays = parseInt(prepEl.value);
    const dailyHours = parseFloat(hourEl.value);

    if (!userName || isNaN(prepDays) || isNaN(dailyHours)) {
        showNotification('Please fill in your name, days, and hours.', 'error');
        return;
    }

    // Toggle Loading
    const analysis = await runPdfAnalysis(dailyHours, prepDays);
    if (!analysis || !analysis.subjects) {
        showNotification('Could not generate plan. Try again.', 'error');
        return;
    }

    // Save state
    studyPlanData.userName = userName;
    studyPlanData.prepDays = prepDays;
    studyPlanData.dailyHours = dailyHours;
    studyPlanData.subjects = analysis.subjects;
    studyPlanData.startDate = new Date();
    studyPlanData.currentDay = 0;
    studyPlanData.progress = [];

    // Filter Topics
    const important = [];
    const skipped = [];
    analysis.subjects.forEach(s => {
        s.topics.forEach(t => {
            if (t.should_skip) skipped.push({...t, subject: s.name});
            else important.push({...t, subject: s.name});
        });
    });

    // Generate Plan
    generateAutoPlan(important);
    
    // UI Update
    saveData();
    updateTOCDisplay(analysis, important, skipped);
    populateQuestionDropdowns();
    switchSection('planSection');
    
    window.scrollTo({ top: 0, behavior: 'smooth' });
    showNotification(`Success! Plan generated for ${userName}.`, 'success');
}

function generateAutoPlan(topics) {
    const today = new Date();
    const plan = [];
    const sortedTopics = [...topics].sort((a,b) => (a.priority === 'high' ? -1 : 1));
    
    let currentDay = 1;
    let currentTasks = [];
    let currentHours = 0;

    sortedTopics.forEach(topic => {
        if (currentHours + topic.hours <= studyPlanData.dailyHours && currentDay <= studyPlanData.prepDays) {
            currentTasks.push(topic);
            currentHours += topic.hours;
        } else {
            if (currentTasks.length > 0) {
                plan.push({
                    day: currentDay,
                    date: new Date(today.getTime() + (currentDay-1) * 86400000),
                    tasks: currentTasks,
                    totalHours: currentHours,
                    status: 'pending'
                });
            }
            currentDay++;
            currentTasks = [topic];
            currentHours = topic.hours;
        }
    });

    // Handle last pending tasks
    if (currentTasks.length > 0 && currentDay <= studyPlanData.prepDays) {
        plan.push({
            day: currentDay,
            date: new Date(today.getTime() + (currentDay-1) * 86400000),
            tasks: currentTasks,
            totalHours: currentHours,
            status: 'pending'
        });
    }

    studyPlanData.plan = plan;
}

// ===========================
// UI UPDATES
// ===========================

function updateTOCDisplay(analysis, important, skipped) {
    document.getElementById('daysLeft').textContent = `${studyPlanData.prepDays} days`;
    document.getElementById('totalTopics').textContent = important.length;
    document.getElementById('totalHours').textContent = `${analysis.total_estimated_hours || 0} hrs`;
    document.getElementById('dailyLoad').textContent = `${studyPlanData.dailyHours} hrs/day`;
    
    const coverage = document.getElementById('coverageReport');
    if (coverage) {
        if (analysis.time_constrained) {
            coverage.innerHTML = `<div class="alert alert-warning">⏳ <strong>Time Limited:</strong> We've prioritized the most important topics to fit your ${studyPlanData.prepDays} day schedule.</div>`;
        } else {
            coverage.innerHTML = `<div class="alert alert-success">✅ <strong>Perfect!</strong> You have enough time to cover everything in depth.</div>`;
        }
    }

    const impList = document.getElementById('importantTopicsList');
    if (impList) impList.innerHTML = important.map(t => `<li><span>${t.name}</span> <span class="topic-hours-tag">${t.hours}h</span></li>`).join('');

    const skipCard = document.getElementById('skippedTopicsCard');
    const skipList = document.getElementById('skippedTopicsList');
    if (skipCard && skipped.length > 0) {
        skipCard.style.display = 'block';
        skipList.innerHTML = skipped.map(t => `<li><span>${t.name}</span> <span class="topic-hours-tag">${t.hours}h</span></li>`).join('');
    } else if (skipCard) {
        skipCard.style.display = 'none';
    }

    displayDayWisePlan();
}

function displayDayWisePlan() {
    const container = document.getElementById('dayWisePlan');
    if (!container) return;
    container.innerHTML = '';
    
    studyPlanData.plan.forEach(day => {
        const div = document.createElement('div');
        div.className = 'day-card';
        const dateStr = day.date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
        
        div.innerHTML = `
            <div class="day-header"><span class="day-title">Day ${day.day}</span><span>${dateStr}</span></div>
            <div class="day-tasks">
                ${day.tasks.map(t => `<div class="task-item"><span class="task-priority ${t.priority}">${t.priority}</span><div>${t.name}</div><span>${t.hours}h</span></div>`).join('')}
            </div>
        `;
        container.appendChild(div);
    });
}

function switchSection(id) {
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.getElementById(id).classList.add('active');
    if (id === 'trackingSection') updateTrackingDisplay();
}

function updateTrackingDisplay() {
    const container = document.getElementById('currentDayTasks');
    if (!container) return;

    if (studyPlanData.currentDay >= studyPlanData.plan.length) {
        container.innerHTML = `<div class="alert alert-success">🎉 Congratulations! You have completed your plan.</div>`;
        return;
    }

    const day = studyPlanData.plan[studyPlanData.currentDay];
    container.innerHTML = `
        <div class="day-card">
            <div class="day-header">Today's Focus: Day ${day.day}</div>
            <div class="day-tasks">
                ${day.tasks.map(t => `<div class="task-item">${t.name} (${t.hours}h)</div>`).join('')}
            </div>
        </div>
    `;

    const pct = ((studyPlanData.currentDay) / studyPlanData.plan.length) * 100;
    const fill = document.getElementById('progressFill');
    if (fill) fill.style.width = pct + '%';
    const txt = document.getElementById('progressText');
    if (txt) txt.textContent = `${pct.toFixed(0)}% Complete`;
}

function markProgress(status) {
    if (studyPlanData.currentDay >= studyPlanData.plan.length) return;
    studyPlanData.progress.push({ dayIndex: studyPlanData.currentDay, status, time: new Date() });
    
    if (status === 'missed' || status === 'partial') {
        const modal = document.getElementById('replanModal');
        const body = document.getElementById('replanModalBody');
        body.innerHTML = `<p>You marked today as <strong>${status}</strong>. Would you like to restart your remaining plan from Day 1?</p>`;
        modal.classList.add('active');
    } else {
        studyPlanData.currentDay++;
        saveData();
        updateTrackingDisplay();
    }
}

function closeReplanModal() { document.getElementById('replanModal').classList.remove('active'); }
function confirmReplan() { studyPlanData.currentDay = 0; saveData(); closeReplanModal(); updateTrackingDisplay(); switchSection('planSection'); }

// ===========================
// MCQ SECTION
// ===========================

async function generateMcqQuestions() {
    const subject = document.getElementById('questionSubject').value;
    const topic = document.getElementById('questionTopic').value;
    
    if (!subject || !topic) {
        showNotification('Please select a subject and topic.', 'error');
        return;
    }

    const btn = document.getElementById('generateQuestionsBtn');
    btn.disabled = true;
    btn.innerHTML = '🔄 Generating MCQs...';

    try {
        const response = await fetch(`${API_BASE_URL}/api/generate-questions`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ subject, topic, difficulty: 'medium', numQuestions: 3 })
        });
        const result = await response.json();
        renderMcqs(result);
    } catch (e) {
        showNotification('MCQ generation requires the backend server.', 'error');
        renderMcqs({
            topic: topic,
            questions: [{
                question: "What is the primary objective of this topic?",
                options: ["Application", "Strategic Planning", "Review", "Discovery"],
                answer: "B",
                explanation: "Strategic planning is key for exams."
            }]
        });
    } finally {
        btn.disabled = false;
        btn.textContent = '🤖 Generate MCQ Questions';
    }
}

function renderMcqs(data) {
    const container = document.getElementById('questionsDisplay');
    container.innerHTML = `<h4>MCQs for ${data.topic}</h4>`;
    
    data.questions.forEach((q, idx) => {
        const div = document.createElement('div');
        div.className = 'question-item';
        const opts = q.options.map((o, i) => {
            const letter = String.fromCharCode(65+i);
            return `<button class="mcq-option" onclick="checkMcq(this, '${letter}', '${q.answer}', '${q.explanation}')">${o}</button>`;
        }).join('');
        
        div.innerHTML = `
            <div class="question-text"><strong>Q${idx+1}:</strong> ${q.question}</div>
            <div>${opts}</div>
            <div class="explanation-box" style="display:none; margin-top:10px; padding:10px; border-radius:8px; background:rgba(255,255,255,0.05);"></div>
        `;
        container.appendChild(div);
    });
}

window.checkMcq = function(btn, sel, cor, exp) {
    const parent = btn.parentElement;
    const expBox = parent.nextElementSibling;
    parent.querySelectorAll('button').forEach(b => b.disabled = true);
    
    if (sel === cor) {
        btn.classList.add('correct');
        expBox.innerHTML = `<strong>✅ Correct!</strong> ${exp}`;
    } else {
        btn.classList.add('incorrect');
        expBox.innerHTML = `<strong>❌ Incorrect.</strong> The answer is ${cor}. ${exp}`;
    }
    expBox.style.display = 'block';
}

// ===========================
// PERSISTENCE
// ===========================

function showNotification(m, t) {
    const n = document.createElement('div');
    n.className = `notification ${t}`;
    n.textContent = m;
    document.body.appendChild(n);
    setTimeout(() => n.remove(), 4000);
}

function populateQuestionDropdowns() {
    const sub = document.getElementById('questionSubject');
    if (sub) sub.innerHTML = studyPlanData.subjects.map(s => `<option value="${s.name}">${s.name}</option>`).join('');
    updateTopicDropdown();
}

function updateTopicDropdown() {
    const subName = document.getElementById('questionSubject').value;
    const top = document.getElementById('questionTopic');
    const subject = studyPlanData.subjects.find(s => s.name === subName);
    if (subject && top) {
        top.innerHTML = subject.topics.filter(t => !t.should_skip).map(t => `<option value="${t.name}">${t.name}</option>`).join('');
    }
}

function saveData() { localStorage.setItem('studyPlanData', JSON.stringify(studyPlanData)); }

function loadSavedData() {
    const saved = localStorage.getItem('studyPlanData');
    if (saved) {
        studyPlanData = JSON.parse(saved);
        studyPlanData.startDate = new Date(studyPlanData.startDate);
        if (studyPlanData.plan) studyPlanData.plan.forEach(d => d.date = new Date(d.date));
        if (studyPlanData.plan?.length > 0) switchSection('trackingSection');
    }
}
