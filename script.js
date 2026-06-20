// Animation state
let animationRunning = false;
let gameActive = false;
let score = 0;
let threats = [];

// DOM elements
const startBtn = document.getElementById('startBtn');
const resetBtn = document.getElementById('resetBtn');
const toggleThemeBtn = document.getElementById('toggleTheme');
const gameSection = document.getElementById('gameSection');
const gameContainer = document.getElementById('gameContainer');
const shieldGame = document.getElementById('shieldGame');
const scoreDisplay = document.getElementById('score');
const newsecLogo = document.querySelector('.newsec-logo');
const loadingBar = document.querySelector('.loading-bar');
const shieldFill = document.querySelector('.shield-fill');

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    createShieldGameSVG();
    loadThemePreference();
});

function setupEventListeners() {
    startBtn.addEventListener('click', startAnimation);
    resetBtn.addEventListener('click', resetAnimation);
    toggleThemeBtn.addEventListener('click', toggleTheme);
    shieldGame.addEventListener('click', defendAttack);
    document.addEventListener('keydown', (e) => {
        if (e.code === 'Space' && gameActive) {
            e.preventDefault();
            defendAttack();
        }
    });
}

function startAnimation() {
    if (animationRunning) return;
    
    animationRunning = true;
    startBtn.disabled = true;
    startBtn.textContent = 'Loading...';
    
    // Simulate loading progress
    let progress = 0;
    const interval = setInterval(() => {
        progress += Math.random() * 0.3;
        if (progress >= 1) {
            progress = 1;
            clearInterval(interval);
            
            // Complete the animation
            loadingBar.classList.add('completed');
            shieldFill.classList.add('active');
            newsecLogo.classList.add('pulse');
            
            setTimeout(() => {
                startBtn.textContent = 'Play Game';
                startBtn.disabled = false;
                startGame();
            }, 800);
        }
    }, 300);
}

function startGame() {
    gameSection.classList.remove('hidden');
    gameActive = true;
    score = 0;
    threats = [];
    scoreDisplay.textContent = 'Score: 0';
    
    // Start spawning threats
    spawnThreats();
}

function defendAttack() {
    if (!gameActive) return;
    
    newsecLogo.classList.remove('pulse');
    void newsecLogo.offsetWidth; // Trigger reflow
    newsecLogo.classList.add('pulse');
    
    // Check if any threats are in the defense zone
    threats.forEach((threat, index) => {
        const threatRect = threat.element.getBoundingClientRect();
        const gameRect = gameContainer.getBoundingClientRect();
        
        // Defense zone is the bottom 100px
        if (threatRect.bottom > gameRect.bottom - 100) {
            threat.hit = true;
            threat.element.classList.add('hit');
            score += 10;
            scoreDisplay.textContent = `Score: ${score}`;
            
            setTimeout(() => {
                threat.element.remove();
                threats.splice(index, 1);
            }, 600);
        }
    });
}

function spawnThreats() {
    const spawnInterval = setInterval(() => {
        if (!gameActive) {
            clearInterval(spawnInterval);
            return;
        }
        
        const threat = document.createElement('div');
        threat.className = 'threat';
        const randomX = Math.random() * (gameContainer.clientWidth - 30);
        threat.style.left = randomX + 'px';
        threat.style.top = '-30px';
        
        gameContainer.appendChild(threat);
        
        const threatObj = {
            element: threat,
            hit: false,
            spawned: Date.now()
        };
        threats.push(threatObj);
        
        // Remove threat after animation
        setTimeout(() => {
            if (!threatObj.hit && threat.parentElement) {
                threat.remove();
                const idx = threats.indexOf(threatObj);
                if (idx > -1) threats.splice(idx, 1);
            }
        }, 3000);
    }, 1000);
}

function resetAnimation() {
    animationRunning = false;
    gameActive = false;
    loadingBar.classList.remove('completed');
    shieldFill.classList.remove('active');
    newsecLogo.classList.remove('pulse');
    gameSection.classList.add('hidden');
    startBtn.textContent = 'Start Animation';
    startBtn.disabled = false;
    score = 0;
    scoreDisplay.textContent = 'Score: 0';
    
    // Clear threats
    threats.forEach(threat => {
        threat.element.remove();
    });
    threats = [];
}

function toggleTheme() {
    const isDarkMode = document.body.classList.contains('light-mode');
    if (isDarkMode) {
        document.body.classList.remove('light-mode');
        toggleThemeBtn.textContent = '🌙 Dark Mode';
        localStorage.setItem('theme', 'dark');
    } else {
        document.body.classList.add('light-mode');
        toggleThemeBtn.textContent = '☀️ Light Mode';
        localStorage.setItem('theme', 'light');
    }
}

function loadThemePreference() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
        document.body.classList.add('light-mode');
        toggleThemeBtn.textContent = '☀️ Light Mode';
    }
}

function createShieldGameSVG() {
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 120');
    svg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    
    // Shield path
    const shield = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    shield.setAttribute('d', 'M 50 10 L 85 30 L 85 60 Q 50 100 50 100 Q 50 100 15 60 L 15 30 Z');
    shield.setAttribute('stroke', '#00A4EF');
    shield.setAttribute('stroke-width', '2');
    shield.setAttribute('fill', 'url(#shieldGameGradient)');
    shield.setAttribute('stroke-linecap', 'round');
    shield.setAttribute('stroke-linejoin', 'round');
    
    // Gradient
    const defs = document.createElementNS('http://www.w3.org/2000/svg', 'defs');
    const gradient = document.createElementNS('http://www.w3.org/2000/svg', 'linearGradient');
    gradient.setAttribute('id', 'shieldGameGradient');
    gradient.setAttribute('x1', '0%');
    gradient.setAttribute('y1', '0%');
    gradient.setAttribute('x2', '100%');
    gradient.setAttribute('y2', '100%');
    
    const stop1 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop1.setAttribute('offset', '0%');
    stop1.setAttribute('style', 'stop-color:#00A4EF;stop-opacity:0.5');
    
    const stop2 = document.createElementNS('http://www.w3.org/2000/svg', 'stop');
    stop2.setAttribute('offset', '100%');
    stop2.setAttribute('style', 'stop-color:#00A4EF;stop-opacity:0.9');
    
    gradient.appendChild(stop1);
    gradient.appendChild(stop2);
    defs.appendChild(gradient);
    
    // Center circle
    const circle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    circle.setAttribute('cx', '50');
    circle.setAttribute('cy', '50');
    circle.setAttribute('r', '8');
    circle.setAttribute('fill', '#00A4EF');
    circle.setAttribute('opacity', '0.7');
    
    svg.appendChild(defs);
    svg.appendChild(shield);
    svg.appendChild(circle);
    
    shieldGame.innerHTML = '';
    shieldGame.appendChild(svg);
}

// Keyboard navigation for better UX
document.addEventListener('keydown', (e) => {
    if (e.code === 'Enter') {
        if (!animationRunning && !gameActive) {
            startAnimation();
        }
    }
});
