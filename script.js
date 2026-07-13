// ============ CONFIG ============
const CORRECT_PASSCODE = "1407"; // 🔁 Change to your custom 4-digit code (e.g., birthday "0712")

// ============ SCREEN NAVIGATION ============
function showScreen(id) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    const target = document.getElementById(id);
    target.classList.add('active');
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

// ============ SCREEN 1: PASSCODE ============
let entered = "";
const dots = document.querySelectorAll('.dot');
const errorMsg = document.getElementById('errorMsg');
const keypadSection = document.querySelector('.keypad-section');

document.querySelectorAll('.key').forEach(btn => {
    btn.addEventListener('click', () => {
        const val = btn.textContent;
        if (val === '*') {
            entered = entered.slice(0, -1);
        } else if (val === '#') {
            entered = "";
        } else if (entered.length < 4) {
            entered += val;
        }
        updateDots();
        if (entered.length === 4) checkPasscode();
    });
});

function updateDots() {
    dots.forEach((d, i) => d.classList.toggle('filled', i < entered.length));
}

function checkPasscode() {
    if (entered === CORRECT_PASSCODE) {
        setTimeout(() => showScreen('screen-2'), 400);
    } else {
        errorMsg.textContent = "Oops, try again 💔";
        keypadSection.classList.add('shake');
        setTimeout(() => {
            keypadSection.classList.remove('shake');
            entered = "";
            updateDots();
            errorMsg.textContent = "";
        }, 800);
    }
}

// ============ SCREEN 2: CAMERA ============
const seePicBtn = document.getElementById('seePicBtn');
const polaroidOutput = document.getElementById('polaroidOutput');
const revealSection = document.getElementById('revealSection');
const nextBtn = document.getElementById('nextBtn');

seePicBtn.addEventListener('click', () => {
    seePicBtn.style.opacity = '0';
    seePicBtn.style.pointerEvents = 'none';
    polaroidOutput.classList.add('eject');
    document.querySelector('.camera-wrap').classList.add('ejected');
    setTimeout(() => revealSection.classList.add('show'), 1500);
});

nextBtn.addEventListener('click', () => showScreen('screen-3'));

// ============ SCREEN 3: HUB NAVIGATION ============
document.querySelectorAll('.gift-card').forEach(card => {
    card.addEventListener('click', () => showScreen(card.dataset.target));
});

// ============ BACK BUTTONS ============
document.querySelectorAll('[data-back]').forEach(btn => {
    btn.addEventListener('click', () => showScreen('screen-3'));
});

// ============ SCREEN 5: GALLERY ============
const galleryItems = document.querySelectorAll('.gallery-item');
let currentPhoto = 0;

document.getElementById('nextPhoto').addEventListener('click', () => {
    galleryItems[currentPhoto].classList.remove('active');
    currentPhoto = (currentPhoto + 1) % galleryItems.length;
    galleryItems[currentPhoto].classList.add('active');
});

document.getElementById('prevPhoto').addEventListener('click', () => {
    galleryItems[currentPhoto].classList.remove('active');
    currentPhoto = (currentPhoto - 1 + galleryItems.length) % galleryItems.length;
    galleryItems[currentPhoto].classList.add('active');
});

// ============ SCREEN 6: MUSIC PLAYER ============
const audio = document.getElementById('audioPlayer');
const playBtn = document.getElementById('playBtn');
const cd = document.getElementById('cd');

playBtn.addEventListener('click', () => {
    // If using your own audio file, this will play it.
    // If src="#", we just toggle the CD animation visually.
    if (audio.src && audio.src !== window.location.href + '#' && audio.src !== '#') {
        if (audio.paused) {
            audio.play();
            playBtn.textContent = '❚❚';
            cd.classList.add('playing');
        } else {
            audio.pause();
            playBtn.textContent = '▶';
            cd.classList.remove('playing');
        }
    } else {
        // Fallback: just toggle the spin animation visually
        cd.classList.toggle('playing');
        playBtn.textContent = cd.classList.contains('playing') ? '❚❚' : '▶';
    }
});

audio.addEventListener('ended', () => {
    playBtn.textContent = '▶';
    cd.classList.remove('playing');
});

// ============ FIREWORKS (Cerulean Blue) ============
const fireworksCanvas = document.getElementById('fireworksCanvas');
const fCtx = fireworksCanvas ? fireworksCanvas.getContext('2d') : null;
let particles = [];

function resizeFireworksCanvas() {
    if (!fireworksCanvas) return;
    fireworksCanvas.width = fireworksCanvas.offsetWidth;
    fireworksCanvas.height = fireworksCanvas.offsetHeight;
}
window.addEventListener('resize', resizeFireworksCanvas);
// Call once shortly after load to ensure layout is done
setTimeout(resizeFireworksCanvas, 100);

class Particle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 5 + 2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed;
        this.alpha = 1;
        this.decay = Math.random() * 0.015 + 0.01;
        this.size = Math.random() * 2 + 1.5;
        // Cerulean blue shades
        this.color = Math.random() > 0.5 ? '#2a52be' : '#007ba7';
    }
    update() {
        this.vy += 0.08; // Gravity
        this.vx *= 0.98; // Friction
        this.vy *= 0.98;
        this.x += this.vx;
        this.y += this.vy;
        this.alpha -= this.decay;
    }
    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, this.alpha);
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        ctx.restore();
    }
}

function createFirework(x, y) {
    if (!fCtx) return;
    for (let i = 0; i < 60; i++) {
        particles.push(new Particle(x, y));
    }
}

function animateFireworks() {
    if (!fCtx) return;
    requestAnimationFrame(animateFireworks);
    
    // Only animate if screen-3 is active
    if (!document.getElementById('screen-3').classList.contains('active')) {
        return;
    }
    
    fCtx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    for (let i = particles.length - 1; i >= 0; i--) {
        let p = particles[i];
        p.update();
        p.draw(fCtx);
        if (p.alpha <= 0) {
            particles.splice(i, 1);
        }
    }
}

if (fCtx) {
    animateFireworks();
    
    // Launch fireworks periodically
    setInterval(() => {
        if (document.getElementById('screen-3').classList.contains('active')) {
            if(fireworksCanvas.width === 0) resizeFireworksCanvas();
            const x = Math.random() * (fireworksCanvas.width * 0.8) + (fireworksCanvas.width * 0.1);
            const y = Math.random() * (fireworksCanvas.height * 0.5) + (fireworksCanvas.height * 0.1);
            createFirework(x, y);
        }
    }, 600);
}