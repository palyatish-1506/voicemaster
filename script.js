// VoiceMaster Application - Main JavaScript File

class VoiceMasterApp {
    constructor() {
        this.currentUser = null;
        this.currentQuiz = null;
        this.quizScore = 0;
        this.currentQuestionIndex = 0;
        this.userStats = {
            conversions: 0,
            quizAttempts: 0,
            bestScore: 0,
            activity: []
        };
        this.apiBase = window.location.hostname === 'localhost' ? 'http://localhost:5000/api' : '/api';
        this.init();
    }

    init() {
        this.loadUserData();
        this.setupEventListeners();
        this.updateUI();
    }

    setupEventListeners() {
        // Navigation
        document.getElementById('navLogin').addEventListener('click', () => this.showPage('login'));
        document.getElementById('navRegister').addEventListener('click', () => this.showPage('register'));
        document.getElementById('navLogout').addEventListener('click', () => this.logout());
        document.getElementById('navDashboard').addEventListener('click', () => this.showDashboard());

        // Page Navigation
        document.getElementById('showRegister').addEventListener('click', () => this.showPage('register'));
        document.getElementById('showLogin').addEventListener('click', () => this.showPage('login'));

        // Forms
        document.getElementById('loginForm').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('registerForm').addEventListener('submit', (e) => this.handleRegister(e));

        // Converter
        document.getElementById('convertBtn').addEventListener('click', () => this.convertSentence());
        document.getElementById('clearBtn').addEventListener('click', () => this.clearConverter());
        document.getElementById('copyBtn').addEventListener('click', () => this.copyResult());
        document.getElementById('speakBtn').addEventListener('click', () => this.speakResult());
        document.getElementById('shareBtn').addEventListener('click', () => this.shareResult());

        // Tabs
        document.getElementById('converterTab').addEventListener('click', () => this.showTab('converter'));
        document.getElementById('quizTab').addEventListener('click', () => this.showTab('quiz'));
        document.getElementById('dashboardTab').addEventListener('click', () => this.showTab('dashboard'));

        // Quiz
        document.getElementById('startQuizBtn').addEventListener('click', () => this.startQuiz());
        document.getElementById('nextQuestionBtn').addEventListener('click', () => this.nextQuestion());
        document.getElementById('retakeQuizBtn').addEventListener('click', () => this.startQuiz());
    }

    // User Management
    async handleLogin(e) {
        e.preventDefault();
        const email = document.getElementById('loginEmail').value;
        const password = document.getElementById('loginPassword').value;

        try {
            const response = await fetch(`${this.apiBase}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                this.currentUser = data.user;
                localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                this.showMessage('Login successful! Welcome back!', 'success');
                this.showMainApp();
            } else {
                this.showMessage(data.message || 'Login failed', 'error');
            }
        } catch (error) {
            // Fallback to localStorage if backend is not available
            console.log('Backend not available, using localStorage');
            this.handleLoginFallback(email, password);
        }
    }

    async handleRegister(e) {
        e.preventDefault();
        const name = document.getElementById('registerName').value;
        const email = document.getElementById('registerEmail').value;
        const password = document.getElementById('registerPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;

        if (password !== confirmPassword) {
            this.showMessage('Passwords do not match!', 'error');
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                this.currentUser = data.user;
                localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
                this.showMessage('Registration successful! Welcome to VoiceMaster!', 'success');
                this.showMainApp();
            } else {
                this.showMessage(data.message || 'Registration failed', 'error');
            }
        } catch (error) {
            // Fallback to localStorage if backend is not available
            console.log('Backend not available, using localStorage');
            this.handleRegisterFallback(name, email, password);
        }
    }

    // Fallback methods for when backend is not available
    handleLoginFallback(email, password) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(u => u.email === email && u.password === password);

        if (user) {
            this.currentUser = user;
            this.saveUserData();
            this.showMessage('Login successful! Welcome back!', 'success');
            this.showMainApp();
        } else {
            this.showMessage('Invalid email or password', 'error');
        }
    }

    handleRegisterFallback(name, email, password) {
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        
        if (users.find(u => u.email === email)) {
            this.showMessage('Email already registered!', 'error');
            return;
        }

        const newUser = { name, email, password, stats: this.userStats };
        users.push(newUser);
        localStorage.setItem('users', JSON.stringify(users));

        this.currentUser = newUser;
        this.saveUserData();
        this.showMessage('Registration successful! Welcome to VoiceMaster!', 'success');
        this.showMainApp();
    }

    logout() {
        this.currentUser = null;
        this.saveUserData();
        this.showPage('login');
        this.showMessage('Logged out successfully', 'info');
    }

    // Page Management
    showPage(page) {
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('registerPage').classList.add('hidden');
        document.getElementById('mainApp').classList.add('hidden');

        if (page === 'login') {
            document.getElementById('loginPage').classList.remove('hidden');
        } else if (page === 'register') {
            document.getElementById('registerPage').classList.remove('hidden');
        } else if (page === 'main') {
            this.showMainApp();
        }
    }

    showMainApp() {
        document.getElementById('loginPage').classList.add('hidden');
        document.getElementById('registerPage').classList.add('hidden');
        document.getElementById('mainApp').classList.remove('hidden');
        
        if (this.currentUser) {
            document.getElementById('userWelcome').textContent = `Welcome, ${this.currentUser.name}!`;
            this.showTab('converter');
        }
    }

    showTab(tab) {
        // Update tab buttons
        document.getElementById('converterTab').className = 'flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 transition-all';
        document.getElementById('quizTab').className = 'flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 transition-all';
        document.getElementById('dashboardTab').className = 'flex-1 bg-gray-200 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-300 transition-all';

        // Hide all sections
        document.getElementById('converterSection').classList.add('hidden');
        document.getElementById('quizSection').classList.add('hidden');
        document.getElementById('dashboardSection').classList.add('hidden');

        // Show selected section
        if (tab === 'converter') {
            document.getElementById('converterTab').className = 'flex-1 bg-purple-600 text-white py-3 px-4 rounded-lg transition-all';
            document.getElementById('converterSection').classList.remove('hidden');
        } else if (tab === 'quiz') {
            document.getElementById('quizTab').className = 'flex-1 bg-purple-600 text-white py-3 px-4 rounded-lg transition-all';
            document.getElementById('quizSection').classList.remove('hidden');
        } else if (tab === 'dashboard') {
            document.getElementById('dashboardTab').className = 'flex-1 bg-purple-600 text-white py-3 px-4 rounded-lg transition-all';
            document.getElementById('dashboardSection').classList.remove('hidden');
            this.updateDashboard();
        }
    }

    // Voice Conversion Logic
    convertSentence() {
        const activeInput = document.getElementById('activeInput').value.trim();
        
        if (!activeInput) {
            this.showMessage('Please enter a sentence to convert', 'error');
            return;
        }

        const passiveResult = this.activeToPassive(activeInput);
        
        if (passiveResult) {
            document.getElementById('passiveResult').textContent = passiveResult;
            document.getElementById('resultSection').classList.remove('hidden');
            document.getElementById('resultSection').classList.add('fade-in');
            
            // Update stats
            this.userStats.conversions++;
            this.userStats.activity.unshift({
                type: 'conversion',
                text: activeInput,
                timestamp: new Date().toISOString()
            });
            this.saveUserData();
            
            this.showMessage('Conversion successful!', 'success');
        } else {
            this.showMessage('Unable to convert this sentence. Please try a different one.', 'error');
        }
    }

    activeToPassive(activeSentence) {
        // Simple active to passive conversion logic
        // This is a basic implementation - in a real app, you'd use NLP libraries
        
        const sentence = activeSentence.toLowerCase();
        
        // Common patterns for active to passive conversion
        const patterns = [
            {
                active: /(.+) eats (.+)/i,
                passive: (match) => `${match[2]} is eaten by ${match[1]}`
            },
            {
                active: /(.+) wrote (.+)/i,
                passive: (match) => `${match[2]} was written by ${match[1]}`
            },
            {
                active: /(.+) loves (.+)/i,
                passive: (match) => `${match[2]} is loved by ${match[1]}`
            },
            {
                active: /(.+) created (.+)/i,
                passive: (match) => `${match[2]} was created by ${match[1]}`
            },
            {
                active: /(.+) built (.+)/i,
                passive: (match) => `${match[2]} was built by ${match[1]}`
            },
            {
                active: /(.+) teaches (.+)/i,
                passive: (match) => `${match[2]} is taught by ${match[1]}`
            },
            {
                active: /(.+) sings (.+)/i,
                passive: (match) => `${match[2]} is sung by ${match[1]}`
            },
            {
                active: /(.+) drives (.+)/i,
                passive: (match) => `${match[2]} is driven by ${match[1]}`
            },
            {
                active: /(.+) plays (.+)/i,
                passive: (match) => `${match[2]} is played by ${match[1]}`
            },
            {
                active: /(.+) reads (.+)/i,
                passive: (match) => `${match[2]} is read by ${match[1]}`
            }
        ];

        for (const pattern of patterns) {
            const match = sentence.match(pattern.active);
            if (match) {
                // Capitalize first letter
                let result = pattern.passive(match);
                return result.charAt(0).toUpperCase() + result.slice(1);
            }
        }

        // Fallback: try to identify subject-verb-object pattern
        const words = sentence.split(' ');
        if (words.length >= 3) {
            const subject = words[0];
            const verb = words[1];
            const object = words.slice(2).join(' ');
            
            // Simple heuristic for common verbs
            const pastTenseVerbs = {
                'ate': 'was eaten',
                'wrote': 'was written',
                'loved': 'was loved',
                'created': 'was created',
                'built': 'was built',
                'taught': 'was taught',
                'sang': 'was sung',
                'drove': 'was driven',
                'played': 'was played',
                'read': 'was read'
            };

            const passiveVerb = pastTenseVerbs[verb] || `was ${verb}ed`;
            const result = `${object} ${passiveVerb} by ${subject}`;
            return result.charAt(0).toUpperCase() + result.slice(1);
        }

        return null;
    }

    clearConverter() {
        document.getElementById('activeInput').value = '';
        document.getElementById('resultSection').classList.add('hidden');
    }

    copyResult() {
        const result = document.getElementById('passiveResult').textContent;
        navigator.clipboard.writeText(result).then(() => {
            this.showMessage('Copied to clipboard!', 'success');
        });
    }

    shareResult() {
        const result = document.getElementById('passiveResult').textContent;
        const activeSentence = document.getElementById('activeInput').value;
        
        if (navigator.share) {
            navigator.share({
                title: 'VoiceMaster - Active to Passive Conversion',
                text: `Check out this conversion:\n\nActive: "${activeSentence}"\nPassive: "${result}"\n\nTry VoiceMaster!`,
                url: window.location.href
            }).then(() => {
                this.showMessage('Shared successfully!', 'success');
            }).catch(() => {
                this.copyShareLink(activeSentence, result);
            });
        } else {
            this.copyShareLink(activeSentence, result);
        }
    }

    speakResult() {
        const result = document.getElementById('passiveResult').textContent;
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(result);
            speechSynthesis.speak(utterance);
            this.showMessage('Speaking...', 'info');
        } else {
            this.showMessage('Speech synthesis not supported', 'error');
        }
    }

    copyShareLink(activeSentence, passiveSentence) {
        const shareText = `VoiceMaster Conversion:\nActive: "${activeSentence}"\nPassive: "${passiveSentence}"\n\nTry it at: ${window.location.href}`;
        navigator.clipboard.writeText(shareText).then(() => {
            this.showMessage('Share link copied to clipboard!', 'success');
        });
    }

    // Quiz System - Computer Generated Questions
    startQuiz() {
        this.currentQuiz = this.generateComputerizedQuestions();
        this.quizScore = 0;
        this.currentQuestionIndex = 0;
        
        document.getElementById('quizStart').classList.add('hidden');
        document.getElementById('quizContent').classList.remove('hidden');
        document.getElementById('quizResults').classList.add('hidden');
        
        document.getElementById('totalQuestions').textContent = this.currentQuiz.length;
        this.showQuestion();
        
        // Update stats
        this.userStats.quizAttempts++;
        this.saveUserData();
    }

    generateComputerizedQuestions() {
        const questions = [];
        const subjects = ['The teacher', 'John', 'Mary', 'The dog', 'The students', 'The artist', 'The chef', 'The company', 'The children', 'The scientist'];
        const verbs = [
            { active: 'teaches', passive: 'is taught', object: 'the lesson' },
            { active: 'wrote', passive: 'was written', object: 'a book' },
            { active: 'loves', passive: 'is loved', object: 'music' },
            { active: 'created', passive: 'was created', object: 'a masterpiece' },
            { active: 'built', passive: 'was built', object: 'the house' },
            { active: 'sings', passive: 'is sung', object: 'a song' },
            { active: 'drives', passive: 'is driven', object: 'the car' },
            { active: 'plays', passive: 'is played', object: 'the guitar' },
            { active: 'reads', passive: 'is read', object: 'the story' },
            { active: 'cooks', passive: 'is cooked', object: 'delicious food' },
            { active: 'paints', passive: 'is painted', object: 'a picture' },
            { active: 'waters', passive: 'is watered', object: 'the plants' },
            { active: 'cleans', passive: 'is cleaned', object: 'the room' },
            { active: 'fixes', passive: 'is fixed', object: 'the computer' },
            { active: 'designs', passive: 'is designed', object: 'the website' }
        ];

        // Generate 10 random questions
        for (let i = 0; i < 10; i++) {
            const subject = subjects[Math.floor(Math.random() * subjects.length)];
            const verb = verbs[Math.floor(Math.random() * verbs.length)];
            const activeSentence = `${subject} ${verb.active} ${verb.object}`;
            const correctPassive = `${verb.object} ${verb.passive} by ${subject}`;
            
            // Generate incorrect options
            const incorrectOptions = this.generateIncorrectOptions(correctPassive, subject, verb, verb.object);
            
            const options = [correctPassive, ...incorrectOptions];
            // Shuffle options
            options.sort(() => Math.random() - 0.5);
            
            const correctIndex = options.indexOf(correctPassive);
            
            questions.push({
                question: `Convert to passive: "${activeSentence}"`,
                options: options,
                correct: correctIndex,
                explanation: `In passive voice, the object "${verb.object}" becomes the subject and "${verb.passive}" is used with "by ${subject}".`
            });
        }
        
        return questions;
    }

    generateIncorrectOptions(correctAnswer, subject, verb, object) {
        const incorrect = [];
        
        // Option 1: Wrong subject-object order
        incorrect.push(`${subject} ${verb.passive} by ${object}`);
        
        // Option 2: Wrong verb form
        const wrongVerb = verb.passive.replace('is', 'are').replace('was', 'were');
        incorrect.push(`${object} ${wrongVerb} by ${subject}`);
        
        // Option 3: Active voice with different structure
        incorrect.push(`${subject} ${verb.active} ${object}`);
        
        return incorrect.slice(0, 3);
    }

    showQuestion() {
        const question = this.currentQuiz[this.currentQuestionIndex];
        
        document.getElementById('currentQuestion').textContent = this.currentQuestionIndex + 1;
        document.getElementById('questionText').textContent = question.question;
        document.getElementById('quizScore').textContent = this.quizScore;
        
        const progress = ((this.currentQuestionIndex + 1) / this.currentQuiz.length) * 100;
        document.getElementById('progressBar').style.width = progress + '%';
        
        const optionsContainer = document.getElementById('answerOptions');
        optionsContainer.innerHTML = '';
        
        question.options.forEach((option, index) => {
            const button = document.createElement('button');
            button.className = 'quiz-option w-full text-left p-4 rounded-lg border-2 border-gray-300 hover:border-purple-500 transition-all';
            button.textContent = option;
            button.addEventListener('click', () => this.selectAnswer(index));
            optionsContainer.appendChild(button);
        });
        
        document.getElementById('quizFeedback').classList.add('hidden');
        document.getElementById('nextQuestionBtn').classList.add('hidden');
    }

    selectAnswer(selectedIndex) {
        const question = this.currentQuiz[this.currentQuestionIndex];
        const options = document.querySelectorAll('.quiz-option');
        
        // Disable all options
        options.forEach(option => option.disabled = true);
        
        // Show correct answer
        options[question.correct].classList.add('correct');
        
        if (selectedIndex === question.correct) {
            options[selectedIndex].classList.add('selected');
            this.quizScore++;
            this.showFeedback(true, question.explanation);
        } else {
            options[selectedIndex].classList.add('incorrect');
            this.showFeedback(false, question.explanation);
        }
        
        document.getElementById('quizScore').textContent = this.quizScore;
        
        if (this.currentQuestionIndex < this.currentQuiz.length - 1) {
            document.getElementById('nextQuestionBtn').classList.remove('hidden');
        } else {
            setTimeout(() => this.showQuizResults(), 2000);
        }
    }

    showFeedback(isCorrect, explanation) {
        const feedbackDiv = document.getElementById('quizFeedback');
        const feedbackText = document.getElementById('feedbackText');
        const feedbackExplanation = document.getElementById('feedbackExplanation');
        
        feedbackDiv.classList.remove('hidden');
        feedbackDiv.className = 'mb-6 p-4 rounded-lg ' + (isCorrect ? 'bg-green-100 border-2 border-green-300' : 'bg-red-100 border-2 border-red-300');
        
        feedbackText.textContent = isCorrect ? '✓ Correct!' : '✗ Incorrect';
        feedbackText.className = 'font-semibold ' + (isCorrect ? 'text-green-800' : 'text-red-800');
        feedbackExplanation.textContent = explanation;
        feedbackExplanation.className = 'mt-2 text-gray-700';
    }

    nextQuestion() {
        this.currentQuestionIndex++;
        this.showQuestion();
    }

    showQuizResults() {
        document.getElementById('quizContent').classList.add('hidden');
        document.getElementById('quizResults').classList.remove('hidden');
        
        const percentage = Math.round((this.quizScore / this.currentQuiz.length) * 100);
        document.getElementById('finalScore').textContent = `${this.quizScore}/${this.currentQuiz.length} (${percentage}%)`;
        
        // Update best score
        if (percentage > this.userStats.bestScore) {
            this.userStats.bestScore = percentage;
        }
        
        // Performance message
        const performanceDiv = document.getElementById('performanceMessage');
        if (percentage >= 80) {
            performanceDiv.innerHTML = '<i class="fas fa-trophy text-4xl text-yellow-500 mb-2"></i><p class="text-lg font-semibold text-green-600">Excellent work! You\'re a voice transformation master!</p>';
        } else if (percentage >= 60) {
            performanceDiv.innerHTML = '<i class="fas fa-thumbs-up text-4xl text-blue-500 mb-2"></i><p class="text-lg font-semibold text-blue-600">Good job! Keep practicing to improve!</p>';
        } else {
            performanceDiv.innerHTML = '<i class="fas fa-book text-4xl text-purple-500 mb-2"></i><p class="text-lg font-semibold text-purple-600">Keep learning! Practice makes perfect!</p>';
        }
        
        // Add to activity
        this.userStats.activity.unshift({
            type: 'quiz',
            score: percentage,
            timestamp: new Date().toISOString()
        });
        
        this.saveUserData();
    }

    // Dashboard
    updateDashboard() {
        document.getElementById('conversionCount').textContent = this.userStats.conversions;
        document.getElementById('quizAttempts').textContent = this.userStats.quizAttempts;
        document.getElementById('bestScore').textContent = this.userStats.bestScore + '%';
        
        const activityLog = document.getElementById('activityLog');
        activityLog.innerHTML = '';
        
        if (this.userStats.activity.length === 0) {
            activityLog.innerHTML = '<p class="text-gray-500">No activity yet. Start converting sentences or taking quizzes!</p>';
        } else {
            this.userStats.activity.slice(0, 5).forEach(activity => {
                const item = document.createElement('div');
                item.className = 'p-3 bg-gray-100 rounded-lg';
                
                const date = new Date(activity.timestamp);
                const timeAgo = this.getTimeAgo(date);
                
                if (activity.type === 'conversion') {
                    item.innerHTML = `
                        <div class="flex items-center">
                            <i class="fas fa-exchange-alt text-purple-600 mr-3"></i>
                            <div>
                                <p class="font-semibold">Converted sentence</p>
                                <p class="text-sm text-gray-600">${timeAgo}</p>
                            </div>
                        </div>
                    `;
                } else if (activity.type === 'quiz') {
                    item.innerHTML = `
                        <div class="flex items-center">
                            <i class="fas fa-question-circle text-green-600 mr-3"></i>
                            <div>
                                <p class="font-semibold">Quiz completed - Score: ${activity.score}%</p>
                                <p class="text-sm text-gray-600">${timeAgo}</p>
                            </div>
                        </div>
                    `;
                }
                
                activityLog.appendChild(item);
            });
        }
    }

    getTimeAgo(date) {
        const seconds = Math.floor((new Date() - date) / 1000);
        
        if (seconds < 60) return 'Just now';
        if (seconds < 3600) return Math.floor(seconds / 60) + ' minutes ago';
        if (seconds < 86400) return Math.floor(seconds / 3600) + ' hours ago';
        return Math.floor(seconds / 86400) + ' days ago';
    }

    // Utility Functions
    showMessage(message, type) {
        const container = document.getElementById('messageContainer');
        const messageDiv = document.createElement('div');
        messageDiv.className = `message message-${type} fade-in`;
        messageDiv.innerHTML = `
            <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'} mr-3"></i>
            ${message}
        `;
        
        container.appendChild(messageDiv);
        
        setTimeout(() => {
            messageDiv.style.opacity = '0';
            setTimeout(() => messageDiv.remove(), 300);
        }, 3000);
    }

    updateUI() {
        if (this.currentUser) {
            document.getElementById('navLogin').classList.add('hidden');
            document.getElementById('navRegister').classList.add('hidden');
            document.getElementById('navLogout').classList.remove('hidden');
            document.getElementById('navDashboard').classList.remove('hidden');
        } else {
            document.getElementById('navLogin').classList.remove('hidden');
            document.getElementById('navRegister').classList.remove('hidden');
            document.getElementById('navLogout').classList.add('hidden');
            document.getElementById('navDashboard').classList.add('hidden');
        }
    }

    // Data Persistence
    saveUserData() {
        if (this.currentUser) {
            this.currentUser.stats = this.userStats;
            localStorage.setItem('currentUser', JSON.stringify(this.currentUser));
            
            // Update user in users array
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const userIndex = users.findIndex(u => u.email === this.currentUser.email);
            if (userIndex !== -1) {
                users[userIndex] = this.currentUser;
                localStorage.setItem('users', JSON.stringify(users));
            }
        }
    }

    loadUserData() {
        const savedUser = localStorage.getItem('currentUser');
        if (savedUser) {
            this.currentUser = JSON.parse(savedUser);
            this.userStats = this.currentUser.stats || this.userStats;
            this.showMainApp();
        }
    }
}

// Initialize the application
document.addEventListener('DOMContentLoaded', () => {
    new VoiceMasterApp();
});

// Add some interactive animations
document.addEventListener('DOMContentLoaded', () => {
    // Add hover effects to cards
    const cards = document.querySelectorAll('.card-hover');
    cards.forEach(card => {
        card.addEventListener('mouseenter', () => {
            card.style.transform = 'translateY(-5px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'translateY(0) scale(1)';
        });
    });
    
    // Add typing effect to welcome message
    const welcomeElement = document.getElementById('userWelcome');
    if (welcomeElement) {
        welcomeElement.style.opacity = '0';
        setTimeout(() => {
            welcomeElement.style.opacity = '1';
            welcomeElement.style.transition = 'opacity 1s ease-in';
        }, 500);
    }
});
