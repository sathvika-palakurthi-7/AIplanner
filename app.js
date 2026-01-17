// ===========================
// STATE MANAGEMENT
// ===========================

let studyPlanData = {
    examDate: null,
    dailyHours: 0,
    subjects: [],
    plan: [],
    currentDay: 0,
    progress: [],
    startDate: new Date()
};

// ===========================
// INITIALIZATION
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    loadSavedData();
});

function initializeApp() {
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('examDate').setAttribute('min', today);
    
    // Add initial subject
    addSubject();
    
    // Event Listeners
    document.getElementById('addSubjectBtn').addEventListener('click', addSubject);
    document.getElementById('studyPlanForm').addEventListener('submit', handleFormSubmit);
    document.getElementById('editPlanBtn').addEventListener('click', () => switchSection('inputSection'));
    document.getElementById('startTrackingBtn').addEventListener('click', () => switchSection('trackingSection'));
    document.getElementById('viewPlanBtn').addEventListener('click', () => switchSection('planSection'));
    
    // Progress tracking buttons
    document.getElementById('markCompletedBtn').addEventListener('click', () => markProgress('completed'));
    document.getElementById('markPartialBtn').addEventListener('click', () => markProgress('partial'));
    document.getElementById('markMissedBtn').addEventListener('click', () => markProgress('missed'));
    
    // Modal buttons
    document.getElementById('closeReplanModal').addEventListener('click', closeReplanModal);
    document.getElementById('cancelReplanBtn').addEventListener('click', closeReplanModal);
    document.getElementById('confirmReplanBtn').addEventListener('click', confirmReplan);
}

// ===========================
// SUBJECT & TOPIC MANAGEMENT
// ===========================

let subjectCounter = 0;

function addSubject() {
    subjectCounter++;
    const container = document.getElementById('subjectsContainer');
    
    const subjectCard = document.createElement('div');
    subjectCard.className = 'subject-card';
    subjectCard.id = `subject-${subjectCounter}`;
    
    subjectCard.innerHTML = `
        <div class="subject-header">
            <input type="text" placeholder="Subject Name (e.g., Mathematics)" class="subject-name-input" required>
            <button type="button" class="btn-remove" onclick="removeSubject(${subjectCounter})">Remove</button>
        </div>
        <div class="topics-container" id="topics-${subjectCounter}"></div>
        <button type="button" class="btn-add-topic" onclick="addTopic(${subjectCounter})">+ Add Topic</button>
    `;
    
    container.appendChild(subjectCard);
    
    // Add initial topic
    addTopic(subjectCounter);
}

function removeSubject(id) {
    const subject = document.getElementById(`subject-${id}`);
    if (subject) {
        subject.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => subject.remove(), 300);
    }
}

let topicCounters = {};

function addTopic(subjectId) {
    if (!topicCounters[subjectId]) {
        topicCounters[subjectId] = 0;
    }
    topicCounters[subjectId]++;
    
    const container = document.getElementById(`topics-${subjectId}`);
    const topicId = topicCounters[subjectId];
    
    const topicGroup = document.createElement('div');
    topicGroup.className = 'topic-input-group';
    topicGroup.id = `topic-${subjectId}-${topicId}`;
    
    topicGroup.innerHTML = `
        <input type="text" placeholder="Topic name" class="topic-name-input" required>
        <input type="number" placeholder="Hours" min="0.5" step="0.5" class="topic-hours-input" required>
        <select class="topic-priority-input" required>
            <option value="">Priority</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
        </select>
        <button type="button" class="btn-remove" onclick="removeTopic(${subjectId}, ${topicId})">×</button>
    `;
    
    container.appendChild(topicGroup);
}

function removeTopic(subjectId, topicId) {
    const topic = document.getElementById(`topic-${subjectId}-${topicId}`);
    if (topic) {
        topic.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => topic.remove(), 300);
    }
}

// ===========================
// FORM SUBMISSION & PLANNING
// ===========================

function handleFormSubmit(e) {
    e.preventDefault();
    
    // Collect form data
    const examDate = new Date(document.getElementById('examDate').value);
    const dailyHours = parseFloat(document.getElementById('dailyHours').value);
    
    // Collect subjects and topics
    const subjects = [];
    const subjectCards = document.querySelectorAll('.subject-card');
    
    subjectCards.forEach(card => {
        const subjectName = card.querySelector('.subject-name-input').value.trim();
        const topics = [];
        
        const topicGroups = card.querySelectorAll('.topic-input-group');
        topicGroups.forEach(group => {
            const topicName = group.querySelector('.topic-name-input').value.trim();
            const hours = parseFloat(group.querySelector('.topic-hours-input').value);
            const priority = group.querySelector('.topic-priority-input').value;
            
            if (topicName && hours && priority) {
                topics.push({
                    name: topicName,
                    hours: hours,
                    priority: priority,
                    completed: false
                });
            }
        });
        
        if (subjectName && topics.length > 0) {
            subjects.push({
                name: subjectName,
                topics: topics
            });
        }
    });
    
    // Validate
    if (subjects.length === 0) {
        alert('Please add at least one subject with topics');
        return;
    }
    
    // Store data
    studyPlanData.examDate = examDate;
    studyPlanData.dailyHours = dailyHours;
    studyPlanData.subjects = subjects;
    studyPlanData.startDate = new Date();
    studyPlanData.currentDay = 0;
    studyPlanData.progress = [];
    
    // Generate plan
    generateStudyPlan();
    
    // Save to localStorage
    saveData();
    
    // Display plan
    displayStudyPlan();
    
    // Switch to plan section
    switchSection('planSection');
}

function generateStudyPlan() {
    const today = new Date();
    const examDate = studyPlanData.examDate;
    const daysLeft = Math.ceil((examDate - today) / (1000 * 60 * 60 * 24));
    
    // Collect all topics with priority sorting
    const allTopics = [];
    studyPlanData.subjects.forEach(subject => {
        subject.topics.forEach(topic => {
            allTopics.push({
                subject: subject.name,
                topic: topic.name,
                hours: topic.hours,
                priority: topic.priority,
                completed: false
            });
        });
    });
    
    // Sort by priority (high -> medium -> low)
    const priorityOrder = { high: 1, medium: 2, low: 3 };
    allTopics.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    
    // Calculate total hours needed
    const totalHours = allTopics.reduce((sum, topic) => sum + topic.hours, 0);
    const totalAvailableHours = daysLeft * studyPlanData.dailyHours;
    
    // Reserve last 2 days for revision (or 20% of time)
    const revisionDays = Math.max(2, Math.ceil(daysLeft * 0.2));
    const studyDays = daysLeft - revisionDays;
    
    // Distribute topics across days
    const plan = [];
    let currentDay = [];
    let currentDayHours = 0;
    let dayIndex = 0;
    
    allTopics.forEach(topic => {
        if (currentDayHours + topic.hours <= studyPlanData.dailyHours && dayIndex < studyDays) {
            currentDay.push(topic);
            currentDayHours += topic.hours;
        } else {
            if (currentDay.length > 0) {
                plan.push({
                    day: plan.length + 1,
                    date: new Date(today.getTime() + plan.length * 24 * 60 * 60 * 1000),
                    tasks: currentDay,
                    totalHours: currentDayHours,
                    status: 'pending'
                });
            }
            currentDay = [topic];
            currentDayHours = topic.hours;
            dayIndex++;
        }
    });
    
    // Add last day
    if (currentDay.length > 0) {
        plan.push({
            day: plan.length + 1,
            date: new Date(today.getTime() + plan.length * 24 * 60 * 60 * 1000),
            tasks: currentDay,
            totalHours: currentDayHours,
            status: 'pending'
        });
    }
    
    // Add revision days
    const revisionTopics = allTopics.filter(t => t.priority === 'high' || t.priority === 'medium');
    for (let i = 0; i < revisionDays; i++) {
        plan.push({
            day: plan.length + 1,
            date: new Date(today.getTime() + plan.length * 24 * 60 * 60 * 1000),
            tasks: [{
                subject: 'Revision',
                topic: `Revision Day ${i + 1} - Focus on important topics`,
                hours: studyPlanData.dailyHours,
                priority: 'high',
                completed: false
            }],
            totalHours: studyPlanData.dailyHours,
            status: 'pending',
            isRevision: true
        });
    }
    
    studyPlanData.plan = plan;
    studyPlanData.totalDays = daysLeft;
    studyPlanData.totalHours = totalHours;
    studyPlanData.totalAvailableHours = totalAvailableHours;
}

// ===========================
// DISPLAY STUDY PLAN
// ===========================

function displayStudyPlan() {
    const today = new Date();
    const daysLeft = Math.ceil((studyPlanData.examDate - today) / (1000 * 60 * 60 * 24));
    
    // Update overview cards
    document.getElementById('daysLeft').textContent = `${daysLeft} days`;
    
    const totalTopics = studyPlanData.subjects.reduce((sum, s) => sum + s.topics.length, 0);
    document.getElementById('totalTopics').textContent = totalTopics;
    
    document.getElementById('totalHours').textContent = `${studyPlanData.totalHours.toFixed(1)} hrs`;
    document.getElementById('dailyLoad').textContent = `${studyPlanData.dailyHours} hrs/day`;
    
    // Update header stats
    document.getElementById('daysLeftHeader').textContent = daysLeft;
    document.getElementById('headerStats').style.display = 'flex';
    
    // Display workload analysis
    displayWorkloadAnalysis();
    
    // Display day-wise plan
    displayDayWisePlan();
}

function displayWorkloadAnalysis() {
    const container = document.getElementById('workloadAnalysis');
    container.innerHTML = '';
    
    // Check if plan is feasible
    if (studyPlanData.totalHours > studyPlanData.totalAvailableHours) {
        const alert = document.createElement('div');
        alert.className = 'alert alert-danger';
        alert.innerHTML = `
            <span>⚠️</span>
            <div>
                <strong>Warning: Workload exceeds available time!</strong><br>
                You need ${studyPlanData.totalHours.toFixed(1)} hours but only have ${studyPlanData.totalAvailableHours.toFixed(1)} hours available.
                Consider increasing daily hours or reducing scope.
            </div>
        `;
        container.appendChild(alert);
    } else {
        const alert = document.createElement('div');
        alert.className = 'alert alert-success';
        alert.innerHTML = `
            <span>✓</span>
            <div>
                <strong>Plan is feasible!</strong><br>
                You have ${(studyPlanData.totalAvailableHours - studyPlanData.totalHours).toFixed(1)} hours of buffer time.
            </div>
        `;
        container.appendChild(alert);
    }
    
    // Subject-wise breakdown
    studyPlanData.subjects.forEach(subject => {
        const totalHours = subject.topics.reduce((sum, t) => sum + t.hours, 0);
        const div = document.createElement('div');
        div.className = 'subject-workload';
        div.innerHTML = `
            <span class="subject-name">${subject.name}</span>
            <div class="subject-stats">
                <span>${subject.topics.length} topics</span>
                <span>${totalHours.toFixed(1)} hours</span>
            </div>
        `;
        container.appendChild(div);
    });
}

function displayDayWisePlan() {
    const container = document.getElementById('dayWisePlan');
    container.innerHTML = '';
    
    studyPlanData.plan.forEach((day, index) => {
        const dayCard = document.createElement('div');
        dayCard.className = `day-card ${day.status}`;
        
        const dateStr = day.date.toLocaleDateString('en-US', { 
            weekday: 'short', 
            month: 'short', 
            day: 'numeric' 
        });
        
        const tasksHTML = day.tasks.map(task => `
            <div class="task-item">
                <span class="task-priority ${task.priority}">${task.priority}</span>
                <div class="task-details">
                    <div class="task-subject">${task.subject}</div>
                    <div class="task-topic">${task.topic}</div>
                </div>
                <span class="task-duration">${task.hours}h</span>
            </div>
        `).join('');
        
        dayCard.innerHTML = `
            <div class="day-header">
                <span class="day-title">Day ${day.day}${day.isRevision ? ' - Revision' : ''}</span>
                <span class="day-date">${dateStr}</span>
            </div>
            <div class="day-tasks">
                ${tasksHTML}
            </div>
        `;
        
        container.appendChild(dayCard);
    });
}

// ===========================
// PROGRESS TRACKING
// ===========================

function displayCurrentDayTasks() {
    const container = document.getElementById('currentDayTasks');
    
    if (studyPlanData.currentDay >= studyPlanData.plan.length) {
        container.innerHTML = `
            <div class="alert alert-success">
                <span>🎉</span>
                <div>
                    <strong>Congratulations!</strong><br>
                    You've completed your entire study plan!
                </div>
            </div>
        `;
        document.querySelector('.mark-progress-section').style.display = 'none';
        return;
    }
    
    const currentDay = studyPlanData.plan[studyPlanData.currentDay];
    const dayCard = document.createElement('div');
    dayCard.className = 'day-card';
    
    const dateStr = currentDay.date.toLocaleDateString('en-US', { 
        weekday: 'long', 
        month: 'long', 
        day: 'numeric' 
    });
    
    const tasksHTML = currentDay.tasks.map(task => `
        <div class="task-item">
            <span class="task-priority ${task.priority}">${task.priority}</span>
            <div class="task-details">
                <div class="task-subject">${task.subject}</div>
                <div class="task-topic">${task.topic}</div>
            </div>
            <span class="task-duration">${task.hours}h</span>
        </div>
    `).join('');
    
    dayCard.innerHTML = `
        <div class="day-header">
            <span class="day-title">Day ${currentDay.day} - ${dateStr}</span>
            <span class="day-date">Total: ${currentDay.totalHours}h</span>
        </div>
        <div class="day-tasks">
            ${tasksHTML}
        </div>
    `;
    
    container.innerHTML = '';
    container.appendChild(dayCard);
}

function updateProgressBar() {
    const completed = studyPlanData.progress.filter(p => p.status === 'completed').length;
    const total = studyPlanData.plan.length;
    const percentage = total > 0 ? (completed / total) * 100 : 0;
    
    document.getElementById('progressFill').style.width = `${percentage}%`;
    document.getElementById('progressText').textContent = `${percentage.toFixed(1)}% Complete`;
    document.getElementById('progressHeader').textContent = `${percentage.toFixed(0)}%`;
}

function displayProgressHistory() {
    const container = document.getElementById('progressHistory');
    container.innerHTML = '';
    
    if (studyPlanData.progress.length === 0) {
        container.innerHTML = '<p style="color: var(--text-muted);">No progress recorded yet. Start tracking your daily progress!</p>';
        return;
    }
    
    studyPlanData.progress.forEach((entry, index) => {
        const day = studyPlanData.plan[entry.dayIndex];
        const dayCard = document.createElement('div');
        dayCard.className = `day-card ${entry.status}`;
        
        const statusEmoji = {
            completed: '✓',
            partial: '⚡',
            missed: '✗'
        };
        
        const statusText = {
            completed: 'Completed',
            partial: 'Partially Done',
            missed: 'Missed'
        };
        
        dayCard.innerHTML = `
            <div class="day-header">
                <span class="day-title">${statusEmoji[entry.status]} Day ${day.day} - ${statusText[entry.status]}</span>
                <span class="day-date">${new Date(entry.timestamp).toLocaleDateString()}</span>
            </div>
        `;
        
        container.appendChild(dayCard);
    });
}

function markProgress(status) {
    if (studyPlanData.currentDay >= studyPlanData.plan.length) {
        return;
    }
    
    const currentDay = studyPlanData.plan[studyPlanData.currentDay];
    currentDay.status = status;
    
    studyPlanData.progress.push({
        dayIndex: studyPlanData.currentDay,
        status: status,
        timestamp: new Date().toISOString()
    });
    
    // Check if replanning is needed
    if (status === 'missed' || status === 'partial') {
        showReplanModal(status);
    } else {
        studyPlanData.currentDay++;
        saveData();
        updateTrackingDisplay();
    }
}

// ===========================
// REPLANNING ENGINE
// ===========================

function showReplanModal(status) {
    const modal = document.getElementById('replanModal');
    const body = document.getElementById('replanModalBody');
    
    const remainingDays = studyPlanData.plan.length - studyPlanData.currentDay - 1;
    const pendingTasks = studyPlanData.plan
        .slice(studyPlanData.currentDay)
        .flatMap(day => day.tasks.filter(t => !t.completed));
    
    const totalPendingHours = pendingTasks.reduce((sum, task) => sum + task.hours, 0);
    const availableHours = remainingDays * studyPlanData.dailyHours;
    
    let message = '';
    let warning = '';
    
    if (status === 'missed') {
        message = `
            <div class="alert alert-danger">
                <span>⚠️</span>
                <div>
                    <strong>Day Missed!</strong><br>
                    You missed Day ${studyPlanData.plan[studyPlanData.currentDay].day}.
                </div>
            </div>
        `;
    } else {
        message = `
            <div class="alert alert-warning">
                <span>⚡</span>
                <div>
                    <strong>Partial Completion</strong><br>
                    You partially completed Day ${studyPlanData.plan[studyPlanData.currentDay].day}.
                </div>
            </div>
        `;
    }
    
    if (totalPendingHours > availableHours) {
        warning = `
            <div class="alert alert-danger">
                <span>🚨</span>
                <div>
                    <strong>Critical: Backlog is too large!</strong><br>
                    Pending: ${totalPendingHours.toFixed(1)} hours<br>
                    Available: ${availableHours.toFixed(1)} hours<br><br>
                    <strong>Suggestions:</strong>
                    <ul style="margin-top: 0.5rem;">
                        <li>Increase daily study hours</li>
                        <li>Remove low-priority topics</li>
                        <li>Extend exam preparation time if possible</li>
                    </ul>
                </div>
            </div>
        `;
    } else {
        warning = `
            <div class="alert alert-warning">
                <span>📊</span>
                <div>
                    <strong>Replanning Analysis:</strong><br>
                    Remaining days: ${remainingDays}<br>
                    Pending hours: ${totalPendingHours.toFixed(1)}<br>
                    Available hours: ${availableHours.toFixed(1)}<br>
                    New daily load: ${(totalPendingHours / remainingDays).toFixed(1)} hours/day
                </div>
            </div>
        `;
    }
    
    body.innerHTML = message + warning;
    modal.classList.add('active');
}

function closeReplanModal() {
    document.getElementById('replanModal').classList.remove('active');
}

function confirmReplan() {
    // Collect all pending tasks
    const pendingTasks = [];
    
    for (let i = studyPlanData.currentDay; i < studyPlanData.plan.length; i++) {
        const day = studyPlanData.plan[i];
        if (day.status !== 'completed') {
            day.tasks.forEach(task => {
                if (!task.completed) {
                    pendingTasks.push(task);
                }
            });
        }
    }
    
    // Recalculate remaining days
    const today = new Date();
    const remainingDays = Math.ceil((studyPlanData.examDate - today) / (1000 * 60 * 60 * 24));
    
    // Redistribute tasks
    const newPlan = [];
    let currentDay = [];
    let currentDayHours = 0;
    
    pendingTasks.forEach(task => {
        if (currentDayHours + task.hours <= studyPlanData.dailyHours) {
            currentDay.push(task);
            currentDayHours += task.hours;
        } else {
            if (currentDay.length > 0) {
                newPlan.push({
                    day: newPlan.length + 1,
                    date: new Date(today.getTime() + newPlan.length * 24 * 60 * 60 * 1000),
                    tasks: currentDay,
                    totalHours: currentDayHours,
                    status: 'pending'
                });
            }
            currentDay = [task];
            currentDayHours = task.hours;
        }
    });
    
    if (currentDay.length > 0) {
        newPlan.push({
            day: newPlan.length + 1,
            date: new Date(today.getTime() + newPlan.length * 24 * 60 * 60 * 1000),
            tasks: currentDay,
            totalHours: currentDayHours,
            status: 'pending'
        });
    }
    
    // Update plan
    studyPlanData.plan = newPlan;
    studyPlanData.currentDay = 0;
    
    saveData();
    closeReplanModal();
    
    // Move to next day
    studyPlanData.currentDay++;
    updateTrackingDisplay();
    
    // Show updated plan
    displayStudyPlan();
}

// ===========================
// UI HELPERS
// ===========================

function switchSection(sectionId) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionId).classList.add('active');
    
    if (sectionId === 'trackingSection') {
        updateTrackingDisplay();
    }
}

function updateTrackingDisplay() {
    displayCurrentDayTasks();
    updateProgressBar();
    displayProgressHistory();
}

// ===========================
// DATA PERSISTENCE
// ===========================

function saveData() {
    localStorage.setItem('studyPlanData', JSON.stringify(studyPlanData));
}

function loadSavedData() {
    const saved = localStorage.getItem('studyPlanData');
    if (saved) {
        studyPlanData = JSON.parse(saved);
        studyPlanData.examDate = new Date(studyPlanData.examDate);
        studyPlanData.startDate = new Date(studyPlanData.startDate);
        studyPlanData.plan.forEach(day => {
            day.date = new Date(day.date);
        });
        
        // Check if we should display the plan
        if (studyPlanData.plan.length > 0) {
            displayStudyPlan();
            switchSection('trackingSection');
        }
    }
}

// ===========================
// ANIMATIONS
// ===========================

// Add slideOut animation to CSS dynamically
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(-20px);
        }
    }
`;
document.head.appendChild(style);
