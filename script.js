// Global state
let currentStep = 1; // Start at Step 1 (no Step 0)
let completedSteps = [];
let timerInterval;
let timerMinutes = 25;
let timerSeconds = 0;
let isTimerRunning = false;
let uploadedMaterials = []; // Store what materials were uploaded

// Mindset messages for encouragement
const mindsetMessages = [
    "You've got this! One step at a time.",
    "Progress isn't linear — and that's okay.",
    "Every small step counts toward your goal.",
    "Don't aim to finish everything — just make progress today.",
    "You're allowed to ask for help. That's wisdom, not weakness.",
    "Break it into small pieces. One topic at a time.",
    "Your brain is building new pathways. Keep going!",
    "Consistency beats perfection every time.",
    "You're not behind — you're exactly where you need to be.",
    "Learning happens in the struggle. You're doing great!"
];

// Initialize the app
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
    updateProgress();
    rotateMindsetMessage();
});

function initializeApp() {
    showStep(1); // Start at Step 1
    updateNavigation();
    generatePrompts();
}

function setupEventListeners() {
    // Step navigation - click any step circle to jump to that step
    document.querySelectorAll('.step').forEach(step => {
        step.addEventListener('click', function() {
            const stepNumber = parseInt(this.dataset.step);
            showStep(stepNumber);
        });
    });

    // Material type checkboxes
    document.querySelectorAll('input[name="uploaded-materials"]').forEach(checkbox => {
        checkbox.addEventListener('change', function() {
            updateUploadedMaterials();
            updateStyleOptions();
            generatePrompts();
        });
    });

    // Other material text input
    const otherCheckbox = document.getElementById('material-other');
    const otherGroup = document.getElementById('other-material-group');
    if (otherCheckbox) {
        otherCheckbox.addEventListener('change', function() {
            otherGroup.style.display = this.checked ? 'block' : 'none';
            updateUploadedMaterials();
            generatePrompts();
        });
    }

    const otherText = document.getElementById('other-material-text');
    if (otherText) {
        otherText.addEventListener('input', function() {
            updateUploadedMaterials();
            generatePrompts();
        });
    }

    // Form inputs for live prompt generation
    document.addEventListener('input', generatePrompts);
    document.addEventListener('change', generatePrompts);
    
    // Copy button feedback
    document.querySelectorAll('.copy-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            const originalText = this.innerHTML;
            this.innerHTML = '<i class="fas fa-check"></i> Copied!';
            this.style.background = '#4ecdc4';
            setTimeout(() => {
                this.innerHTML = originalText;
                this.style.background = '';
            }, 2000);
        });
    });
}

// Step Navigation
function showStep(stepNumber) {
    currentStep = stepNumber;
    
    // Hide all step contents
    document.querySelectorAll('.step-content').forEach(content => {
        content.classList.remove('active');
    });
    
    // Show current step content
    document.getElementById(`step-${stepNumber}`).classList.add('active');
    
    // Update step navigation
    document.querySelectorAll('.step').forEach(step => {
        step.classList.remove('active');
    });
    document.querySelector(`[data-step="${stepNumber}"]`).classList.add('active');
    
    // Mark completed steps
    updateStepProgress();
    updateNavigation();
    updateProgress();
    generatePrompts();
}

function nextStep() {
    if (currentStep < 5) {
        // Mark current step as completed
        if (!completedSteps.includes(currentStep)) {
            completedSteps.push(currentStep);
        }
        showStep(currentStep + 1);
    }
}

function previousStep() {
    if (currentStep > 1) { // Minimum step is now 1
        showStep(currentStep - 1);
    }
}

function updateNavigation() {
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    
    prevBtn.disabled = currentStep === 1; // Disable at Step 1
    
    if (currentStep === 5) {
        nextBtn.innerHTML = '<i class="fas fa-flag-checkered"></i> Complete';
    } else {
        nextBtn.innerHTML = 'Next <i class="fas fa-chevron-right"></i>';
    }
}

function updateStepProgress() {
    document.querySelectorAll('.step').forEach((step, index) => {
        // Remove any existing state classes
        step.classList.remove('completed', 'active');
        
        // Only mark current step as active (purple)
        // Convert 0-based index to 1-based step number
        const stepNumber = index + 1;
        if (stepNumber === currentStep) {
            step.classList.add('active');
        }
    });
}

function updateProgress() {
    const totalSteps = 5; // Now we have 5 steps (1-5)
    const progressPercent = ((completedSteps.length + (currentStep > 1 ? 1 : 0)) / totalSteps * 100).toFixed(0);
    
    document.getElementById('progress-percent').textContent = `${progressPercent}%`;
    
    // Update progress circle
    const circle = document.getElementById('progress-circle');
    const circumference = 2 * Math.PI * 54; // radius = 54
    const offset = circumference - (progressPercent / 100) * circumference;
    circle.style.strokeDashoffset = offset;
}

// Update uploaded materials list
function updateUploadedMaterials() {
    uploadedMaterials = [];
    document.querySelectorAll('input[name="uploaded-materials"]:checked').forEach(checkbox => {
        if (checkbox.value === 'other') {
            const otherText = document.getElementById('other-material-text')?.value;
            if (otherText) {
                uploadedMaterials.push(otherText);
            }
        } else {
            uploadedMaterials.push(checkbox.value);
        }
    });
}

// Update style options in Step 2 and 3 based on uploaded materials
function updateStyleOptions() {
    const practiceOptions = document.querySelector('#practice-style-options .checkbox-grid');
    const quizOptions = document.querySelector('#quiz-style-options .checkbox-grid');
    
    if (practiceOptions) {
        practiceOptions.innerHTML = '';
        uploadedMaterials.forEach(material => {
            const label = document.createElement('label');
            label.className = 'checkbox-item';
            const displayName = material.replace('-', ' ').charAt(0).toUpperCase() + material.slice(1).replace('-', ' ');
            label.innerHTML = `
                <input type="checkbox" name="practice-style" value="${material}" checked>
                <span class="checkmark"></span>
                ${displayName} style
            `;
            practiceOptions.appendChild(label);
        });
    }
    
    if (quizOptions) {
        quizOptions.innerHTML = '';
        uploadedMaterials.forEach(material => {
            const label = document.createElement('label');
            label.className = 'checkbox-item';
            const displayName = material.replace('-', ' ').charAt(0).toUpperCase() + material.slice(1).replace('-', ' ');
            label.innerHTML = `
                <input type="checkbox" name="quiz-style" value="${material}" checked>
                <span class="checkmark"></span>
                ${displayName} style
            `;
            quizOptions.appendChild(label);
        });
    }
}

// Get formatted list of uploaded materials
function getUploadedMaterialsList() {
    if (uploadedMaterials.length === 0) return '';
    
    const formattedMaterials = uploadedMaterials.map(m => {
        if (m === 'textbook') return 'textbook';
        if (m === 'lecture-notes') return 'lecture notes';
        if (m === 'worksheet') return 'worksheets';
        if (m === 'practice-exam') return 'practice exams';
        return m;
    });
    
    if (formattedMaterials.length === 1) {
        return formattedMaterials[0];
    } else if (formattedMaterials.length === 2) {
        return `${formattedMaterials[0]} and ${formattedMaterials[1]}`;
    } else {
        const last = formattedMaterials.pop();
        return `${formattedMaterials.join(', ')}, and ${last}`;
    }
}

// Prompt Generation
function generatePrompts() {
    generateStep1Prompt();
    generateStep2Prompt();
    generateStep3Prompt();
    generateStep4Prompt();
    generateStep5Prompt();
}

function generateStep1Prompt() {
    const subject = document.getElementById('subject')?.value || '[insert subject]';
    const topic = document.getElementById('study-topic')?.value || '[insert topic]';
    const materials = getUploadedMaterialsList();
    const checkedOptions = Array.from(document.querySelectorAll('input[name="study-options"]:checked')).map(cb => cb.value);
    
    let includeList = '';
    if (checkedOptions.includes('vocabulary')) includeList += '• Key vocabulary with definitions\n';
    if (checkedOptions.includes('formulas')) includeList += '• Important formulas\n';
    if (checkedOptions.includes('concepts')) includeList += '• Main concepts explained simply\n';
    if (checkedOptions.includes('cheatsheet')) includeList += '• A 1-page cheat sheet\n';
    if (checkedOptions.includes('diagrams')) includeList += '• Diagrams if helpful\n';
    if (checkedOptions.includes('mistakes')) includeList += '• Common mistakes students make\n';
    
    if (!includeList) {
        includeList = '• Key vocabulary with definitions\n• Important formulas\n• Main concepts explained simply\n• A 1-page cheat sheet\n';
    }
    
    let prompt = `I've uploaded my ${materials || '[your materials]'} for ${subject}.\n\n`;
    prompt += `Based on the materials I uploaded, please create a comprehensive study guide for ${topic}.\n\n`;
    prompt += `Include the following in the study guide:\n${includeList}\n`;
    prompt += `Make sure to:\n`;
    prompt += `1. Use the exact terminology and notation from my uploaded materials\n`;
    prompt += `2. Focus on the specific topics covered in my materials\n`;
    prompt += `3. Make it organized and beginner-friendly\n`;
    prompt += `4. Reference specific examples from my materials when possible`;
    
    document.getElementById('step1-prompt').textContent = prompt;
}

function generateStep2Prompt() {
    const topic = document.getElementById('practice-topic')?.value || '[insert topic]';
    const count = document.getElementById('problem-count')?.value || '5';
    const difficulty = document.querySelector('input[name="difficulty"]:checked')?.value || 'Medium';
    const includeSolutions = document.getElementById('include-solutions')?.checked;
    const materials = getUploadedMaterialsList();
    
    // Get selected styles
    const selectedStyles = Array.from(document.querySelectorAll('input[name="practice-style"]:checked')).map(cb => cb.value);
    const styleText = selectedStyles.length > 0 ? 
        selectedStyles.map(s => s.replace('-', ' ')).join(' and ') : 
        materials;
    
    let prompt = `Based on the ${materials || '[your materials]'} I uploaded earlier, please create ${count} ${difficulty.toLowerCase()} practice problems about ${topic}.\n\n`;
    
    if (selectedStyles.length > 0) {
        prompt += `Generate problems that match the style and format of my ${styleText}.\n`;
    }
    
    prompt += `Requirements:\n`;
    prompt += `• Use similar problem formats to those in my uploaded materials\n`;
    prompt += `• Match the difficulty level to what appears in my materials\n`;
    prompt += `• Use the same notation and terminology from my materials\n`;
    prompt += `• Cover the specific subtopics from my uploaded content\n`;
    
    if (includeSolutions) {
        prompt += `\nFor each problem, include:\n`;
        prompt += `• Step-by-step solution using the methods shown in my materials\n`;
        prompt += `• Clear explanations referencing concepts from my uploads\n`;
        prompt += `• Final answer clearly marked`;
    }
    
    document.getElementById('step2-prompt').textContent = prompt;
}

function generateStep3Prompt() {
    const topic = document.getElementById('quiz-topic')?.value || '[insert topic]';
    const questions = document.getElementById('quiz-questions')?.value || '10';
    const format = document.querySelector('input[name="quiz-format"]:checked')?.value || 'Multiple choice';
    const includeKey = document.getElementById('include-answer-key')?.checked;
    const materials = getUploadedMaterialsList();
    
    // Get selected styles
    const selectedStyles = Array.from(document.querySelectorAll('input[name="quiz-style"]:checked')).map(cb => cb.value);
    const styleText = selectedStyles.length > 0 ? 
        selectedStyles.map(s => s.replace('-', ' ')).join(' and ') : 
        materials;
    
    let prompt = `Based on the ${materials || '[your materials]'} I uploaded, create a ${questions}-question quiz on ${topic}.\n\n`;
    
    if (selectedStyles.length > 0) {
        prompt += `Model the quiz after the style and format of my ${styleText}.\n`;
    }
    
    prompt += `Quiz specifications:\n`;
    prompt += `• Format: ${format.toLowerCase()}\n`;
    prompt += `• Questions should increase in difficulty (start easy, end challenging)\n`;
    prompt += `• Use exact terminology and concepts from my uploaded materials\n`;
    prompt += `• Test the specific topics and examples covered in my materials\n`;
    prompt += `• Match the question style to what appears in my uploads\n`;
    
    if (format === 'Multiple choice') {
        prompt += `• Include 4 answer choices per question (A, B, C, D)\n`;
        prompt += `• Make distractors plausible based on common mistakes\n`;
    } else if (format === 'Mix') {
        prompt += `• Mix multiple choice and short answer questions\n`;
        prompt += `• Clearly indicate question type for each\n`;
    }
    
    if (includeKey) {
        prompt += `\nInclude a complete answer key at the end with:\n`;
        prompt += `• Correct answers clearly marked\n`;
        prompt += `• Brief explanations for each answer\n`;
        prompt += `• References to relevant sections in my uploaded materials`;
    }
    
    document.getElementById('step3-prompt').textContent = prompt;
}

function generateStep4Prompt() {
    const concept = document.getElementById('help-concept')?.value || '[insert concept]';
    const helpTypes = Array.from(document.querySelectorAll('input[name="help-type"]:checked')).map(cb => cb.value);
    const materials = getUploadedMaterialsList();
    
    let helpList = '';
    if (helpTypes.includes('explain')) helpList += '• Explain it simply using the approach from my materials\n';
    if (helpTypes.includes('example')) helpList += '• Give me examples similar to those in my uploads\n';
    if (helpTypes.includes('steps')) helpList += '• Break it into steps like my materials do\n';
    if (helpTypes.includes('quiz')) helpList += '• Quiz me using the style from my materials\n';
    if (helpTypes.includes('flashcards')) helpList += '• Create flashcards based on my material format\n';
    
    if (!helpList) {
        helpList = '• Explain it simply using the approach from my materials\n• Give me examples similar to those in my uploads\n• Break it into steps like my materials do\n• Quiz me using the style from my materials\n';
    }
    
    let prompt = `I'm stuck on understanding "${concept}" from the ${materials || '[your materials]'} I uploaded earlier.\n\n`;
    prompt += `Please help me by:\n${helpList}\n`;
    prompt += `Important: Use the same notation, terminology, and teaching approach from my uploaded materials so it matches what I'm learning.`;
    
    document.getElementById('step4-prompt').textContent = prompt;
}

function generateStep5Prompt() {
    const topic = document.getElementById('review-topic')?.value || '[insert topic]';
    const confusedConcept = document.getElementById('confused-concept')?.value || '[insert concept]';
    const materials = getUploadedMaterialsList();
    
    const progressItems = Array.from(document.querySelectorAll('input[name="progress-items"]:checked')).map(cb => cb.value);
    
    let prompt = `I've been studying ${topic} using the ${materials || '[your materials]'} I uploaded.\n\n`;
    
    if (progressItems.length > 0) {
        prompt += `What I've done so far:\n`;
        if (progressItems.includes('read-summary')) prompt += `• Read through the summary/study guide\n`;
        if (progressItems.includes('tried-quiz')) prompt += `• Attempted practice quizzes\n`;
        if (progressItems.includes('missed-questions')) prompt += `• Got some questions wrong\n`;
        if (progressItems.includes('still-confused')) prompt += `• Still confused about certain concepts\n`;
        prompt += `\n`;
    }
    
    prompt += `I'm specifically struggling with: ${confusedConcept}\n\n`;
    prompt += `Please help me by:\n`;
    prompt += `1. Re-explaining ${confusedConcept} using different examples from my materials\n`;
    prompt += `2. Showing me where this concept appears in my uploaded materials\n`;
    prompt += `3. Creating 3-5 practice questions focused on my weak areas\n`;
    prompt += `4. Giving me memory tricks or mnemonics based on my materials\n`;
    prompt += `5. Suggesting a study plan for mastering this concept\n\n`;
    prompt += `Use only information and examples from my uploaded materials to keep everything consistent.`;
    
    document.getElementById('step5-prompt').textContent = prompt;
}

// Copy to Clipboard
function copyPrompt(elementId) {
    const promptText = document.getElementById(elementId).textContent;
    navigator.clipboard.writeText(promptText).catch(err => {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = promptText;
        document.body.appendChild(textArea);
        textArea.select();
        document.execCommand('copy');
        document.body.removeChild(textArea);
    });
}

// Pomodoro Timer
function startTimer() {
    if (!isTimerRunning) {
        isTimerRunning = true;
        timerInterval = setInterval(() => {
            if (timerSeconds === 0) {
                if (timerMinutes === 0) {
                    // Timer finished
                    playNotificationSound();
                    showTimerNotification();
                    resetTimer();
                    return;
                }
                timerMinutes--;
                timerSeconds = 59;
            } else {
                timerSeconds--;
            }
            updateTimerDisplay();
        }, 1000);
    }
}

function pauseTimer() {
    isTimerRunning = false;
    clearInterval(timerInterval);
}

function resetTimer() {
    isTimerRunning = false;
    clearInterval(timerInterval);
    timerMinutes = 25;
    timerSeconds = 0;
    updateTimerDisplay();
}

function updateTimerDisplay() {
    document.getElementById('timer-minutes').textContent = timerMinutes.toString().padStart(2, '0');
    document.getElementById('timer-seconds').textContent = timerSeconds.toString().padStart(2, '0');
}

function playNotificationSound() {
    // Create a simple beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    oscillator.frequency.value = 800;
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 1);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 1);
}

function showTimerNotification() {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: #4ecdc4;
        color: white;
        padding: 20px 30px;
        border-radius: 15px;
        font-size: 1.2em;
        font-weight: bold;
        z-index: 9999;
        box-shadow: 0 10px 30px rgba(0,0,0,0.3);
    `;
    notification.innerHTML = '🎉 Great job! Time for a 5-minute break!';
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Mindset Message Rotation
function rotateMindsetMessage() {
    const messageElement = document.getElementById('mindset-message');
    let currentMessageIndex = 0;
    
    setInterval(() => {
        currentMessageIndex = (currentMessageIndex + 1) % mindsetMessages.length;
        messageElement.style.opacity = '0';
        
        setTimeout(() => {
            messageElement.textContent = mindsetMessages[currentMessageIndex];
            messageElement.style.opacity = '1';
        }, 300);
    }, 8000); // Change message every 8 seconds
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    if (e.ctrlKey || e.metaKey) {
        switch(e.key) {
            case 'ArrowLeft':
                e.preventDefault();
                previousStep();
                break;
            case 'ArrowRight':
                e.preventDefault();
                nextStep();
                break;
            case ' ':
                e.preventDefault();
                if (isTimerRunning) {
                    pauseTimer();
                } else {
                    startTimer();
                }
                break;
        }
    }
});

// Auto-save form data to localStorage
function saveFormData() {
    const formData = {
        uploadedMaterials: uploadedMaterials,
        subject: document.getElementById('subject')?.value,
        studyTopic: document.getElementById('study-topic')?.value,
        practiceTopic: document.getElementById('practice-topic')?.value,
        quizTopic: document.getElementById('quiz-topic')?.value,
        helpConcept: document.getElementById('help-concept')?.value,
        reviewTopic: document.getElementById('review-topic')?.value,
        confusedConcept: document.getElementById('confused-concept')?.value,
        otherMaterialText: document.getElementById('other-material-text')?.value,
        currentStep: currentStep,
        completedSteps: completedSteps
    };
    localStorage.setItem('catchUpWithAI', JSON.stringify(formData));
}

function loadFormData() {
    const saved = localStorage.getItem('catchUpWithAI');
    if (saved) {
        const formData = JSON.parse(saved);
        
        // Restore form values
        if (formData.uploadedMaterials) {
            uploadedMaterials = formData.uploadedMaterials;
            // Restore checkboxes
            uploadedMaterials.forEach(material => {
                const checkbox = document.querySelector(`input[name="uploaded-materials"][value="${material}"]`);
                if (checkbox) checkbox.checked = true;
            });
            updateStyleOptions();
        }
        if (formData.subject) document.getElementById('subject').value = formData.subject;
        if (formData.studyTopic) document.getElementById('study-topic').value = formData.studyTopic;
        if (formData.otherMaterialText) {
            document.getElementById('other-material-text').value = formData.otherMaterialText;
            document.getElementById('material-other').checked = true;
            document.getElementById('other-material-group').style.display = 'block';
        }
        if (formData.practiceTopic) document.getElementById('practice-topic').value = formData.practiceTopic;
        if (formData.quizTopic) document.getElementById('quiz-topic').value = formData.quizTopic;
        if (formData.helpConcept) document.getElementById('help-concept').value = formData.helpConcept;
        if (formData.reviewTopic) document.getElementById('review-topic').value = formData.reviewTopic;
        if (formData.confusedConcept) document.getElementById('confused-concept').value = formData.confusedConcept;
        
        // Restore progress
        if (formData.currentStep !== undefined) currentStep = formData.currentStep;
        if (formData.completedSteps) completedSteps = formData.completedSteps;
    }
}

// Auto-save on input
document.addEventListener('input', saveFormData);
document.addEventListener('change', saveFormData);

// Load saved data on page load
document.addEventListener('DOMContentLoaded', loadFormData);