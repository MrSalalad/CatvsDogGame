const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

// --- DOM UI Elements ---
const mainMenu = document.getElementById('mainMenu');
const winScreen = document.getElementById('winScreen');
const loseScreen = document.getElementById('loseScreen');
const playBtn = document.getElementById('playBtn');
const restartBtn = document.getElementById('restartBtn');
const nextLevelBtn = document.getElementById('nextLevelBtn');
const soundToggle = document.getElementById('soundToggle');

const cdDashUI = document.getElementById('cdDash');
const cdSlapUI = document.getElementById('cdSlap');
const cdGrowlUI = document.getElementById('cdGrowl');

// --- Helper: Load Image ---
function loadImg(src) {
    let img = new Image();
    img.src = src;
    return img;
}

// --- Helper: Load Audio ---
function loadAud(src) {
    let aud = new Audio(src);
    return aud;
}

// --- Assets ---
const images = {
    // Entities
    cat: loadImg('assets/images/cat.png'),
    dog: loadImg('assets/images/dog.png'),
    mouse: loadImg('assets/images/mouse.png'),
    food: [loadImg('assets/images/meat.png'), loadImg('assets/images/orange.png'), loadImg('assets/images/egg.png')],
    chili: loadImg('assets/images/chili.png'),
    cactus: loadImg('assets/images/cactus.png'),
    heart: loadImg('assets/images/heart.png'),

    // --- NEW: Screen Backgrounds ---
    bgMenu: loadImg('assets/images/bg_main.png'),
    bgWin: loadImg('assets/images/bg_win.png'),
    bgLose: loadImg('assets/images/bg_lose.png'),

    // --- NEW: UI Buttons & Skills ---
    skillDash: loadImg('assets/images/skill_dash.png'),
    skillSlap: loadImg('assets/images/skill_slap.png'),
    skillGrowl: loadImg('assets/images/skill_growl.png'),
    btnPlay: loadImg('assets/images/btn_play.png'),
    btnContinue: loadImg('assets/images/btn_continue.png'),
    btnRestart: loadImg('assets/images/btn_restart.png'),
    
    soundOn: loadImg('assets/images/sound_on.png'),
    soundOff: loadImg('assets/images/sound_off.png')
};

const backgrounds = [
    loadImg('assets/images/bg1.jpg'),
    loadImg('assets/images/bg2.jpg'),
    loadImg('assets/images/bg3.jpg')
];

const audio = {
    bgm: loadAud('assets/audio/bgm.mp3'),
    catHit: loadAud('assets/audio/cat_hit.wav'),
    dogHit: loadAud('assets/audio/dog_hit.wav'),
    mouseHit: loadAud('assets/audio/mouse_hit.wav'),
    win: loadAud('assets/audio/win.wav'),
    lose: loadAud('assets/audio/lose.wav')
};
audio.bgm.loop = true;

// --- Initialize Menu UI Sources ---
function initializeUISources() {
    // Apply background images to menu divs
    mainMenu.style.backgroundImage = `url(${images.bgMenu.src})`;
    winScreen.style.backgroundImage = `url(${images.bgWin.src})`;
    loseScreen.style.backgroundImage = `url(${images.bgLose.src})`;

    // Load button images into <img> tags
    playBtn.src = images.btnPlay.src;
    nextLevelBtn.src = images.btnContinue.src;
    restartBtn.src = images.btnRestart.src;

    // Load skill icon images
    document.getElementById('iconDash').src = images.skillDash.src;
    document.getElementById('iconSlap').src = images.skillSlap.src;
    document.getElementById('iconGrowl').src = images.skillGrowl.src;
}
// Run this once everything has started loading
window.addEventListener('load', initializeUISources);


// --- Game State ---
let gameState = 'MENU'; 
let level = 1;
let soundEnabled = true;
let lastTime = 0;

// Input
const keys = {};
window.addEventListener('keydown', e => keys[e.code] = true);
window.addEventListener('keyup', e => keys[e.code] = false);

// --- Entities ---
let cat, dog, mouse, foods, chilis, cacti;

function initLevel() {
    cat = { x: canvas.width/2, y: canvas.height/2, radius: 20, speed: 4, angle: 0, lives: 3, score: 0, dashCooldown: 0, slapCooldown: 0, slapTimer: 0, stunTimer: 0, slowTimer: 0 };
    dog = { x: 900, y: 600, radius: 30, speed: 3.5, dx: 3.5, dy: 3.5, angle: 0, stunTimer: 0, growlCooldown: 0, auraTimer: 0, slowTimer: 0 };
    mouse = { x: 100, y: 100, radius: 15, speed: 3.5, angle: 0, stunTimer: 0 };

    foods = [];
    for(let i=0; i<5; i++) spawnItem(foods, 12, images.food[Math.floor(Math.random()*3)]);

    chilis = [];
    spawnItem(chilis, 15, images.chili); // 1 Chili

    cacti = [];
    spawnItem(cacti, 15, images.cactus); // 1 Cactus
}

function spawnItem(array, radius, img) {
    array.push({ x: Math.random() * (canvas.width - 40) + 20, y: Math.random() * (canvas.height - 40) + 20, radius: radius, img: img });
}

function playSound(snd) {
    if(!soundEnabled || !snd.src) return;
    snd.currentTime = 0;
    snd.play().catch(e => console.log("Audio skipped"));
}

function distance(obj1, obj2) {
    return Math.hypot(obj1.x - obj2.x, obj1.y - obj2.y);
}

function pointDistance(x1, y1, x2, y2) {
    return Math.hypot(x1 - x2, y1 - y2);
}

function update(dt) {
    if(gameState !== 'PLAYING') return;

    // --- Timers ---
    if(cat.dashCooldown > 0) cat.dashCooldown -= dt;
    if(cat.slapCooldown > 0) cat.slapCooldown -= dt;
    if(cat.slapTimer > 0) cat.slapTimer -= dt; 
    if(cat.stunTimer > 0) cat.stunTimer -= dt;
    if(cat.slowTimer > 0) cat.slowTimer -= dt;

    if(dog.growlCooldown > 0) dog.growlCooldown -= dt;
    if(dog.auraTimer > 0) dog.auraTimer -= dt;
    if(dog.stunTimer > 0) dog.stunTimer -= dt;
    if(dog.slowTimer > 0) dog.slowTimer -= dt;

    if(mouse.stunTimer > 0) mouse.stunTimer -= dt;

    // Update UI Cooldowns
    cdDashUI.innerText = cat.dashCooldown > 0 ? Math.ceil(cat.dashCooldown/1000) : 'J';
    cdSlapUI.innerText = cat.slapCooldown > 0 ? Math.ceil(cat.slapCooldown/1000) : 'K';
    cdGrowlUI.innerText = dog.growlCooldown > 0 ? Math.ceil(dog.growlCooldown/1000) : 'AUTO';

    // --- Skills ---
    if(keys['KeyJ'] && cat.dashCooldown <= 0 && cat.stunTimer <= 0) {
        cat.x -= Math.cos(cat.angle) * 150; 
        cat.y -= Math.sin(cat.angle) * 150;
        cat.dashCooldown = 20000; 
    }
    
    if(keys['KeyK'] && cat.slapCooldown <= 0 && cat.stunTimer <= 0) {
        cat.slapTimer = 250; 
        cat.slapCooldown = 25000; 
        
        const forwardSlapX = cat.x + Math.cos(cat.angle) * 50;
        const forwardSlapY = cat.y + Math.sin(cat.angle) * 50;
        const slapAuraRadius = 60; 

        if(pointDistance(forwardSlapX, forwardSlapY, dog.x, dog.y) < dog.radius + slapAuraRadius) {
            dog.stunTimer = 3000; 
        }

        if(pointDistance(forwardSlapX, forwardSlapY, mouse.x, mouse.y) < mouse.radius + slapAuraRadius) {
            mouse.stunTimer = 3000; 
        }
    }

    if(dog.growlCooldown <= 0 && distance(dog, cat) < 200 && dog.stunTimer <= 0) {
        dog.auraTimer = 5000; 
        dog.growlCooldown = 25000; 
    }

    // Speeds
    let catCurrentSpeed = cat.speed;
    if (cat.slowTimer > 0) catCurrentSpeed /= 2; 
    if (dog.auraTimer > 0 && distance(cat, dog) < 250) catCurrentSpeed /= 2; 

    let dogCurrentSpeed = dog.speed;
    if (dog.slowTimer > 0) dogCurrentSpeed /= 2;

    let mouseCurrentSpeed = dog.auraTimer > 0 && distance(mouse, dog) < 250 ? mouse.speed / 2 : mouse.speed;

    // --- Cat Movement ---
    if(cat.stunTimer <= 0) {
        let dx = 0, dy = 0;
        if (keys['ArrowUp'] || keys['KeyW']) dy -= catCurrentSpeed;
        if (keys['ArrowDown'] || keys['KeyS']) dy += catCurrentSpeed;
        if (keys['ArrowLeft'] || keys['KeyA']) dx -= catCurrentSpeed;
        if (keys['ArrowRight'] || keys['KeyD']) dx += catCurrentSpeed;
        cat.x += dx; cat.y += dy;
        if (dx !== 0 || dy !== 0) cat.angle = Math.atan2(dy, dx);
        cat.x = Math.max(cat.radius, Math.min(canvas.width - cat.radius, cat.x));
        cat.y = Math.max(cat.radius, Math.min(canvas.height - cat.radius, cat.y));
    }

    // --- Mouse Movement ---
    if(mouse.stunTimer <= 0) {
        if (distance(cat, mouse) < 250) { 
            let mDx = 0, mDy = 0;
            if (cat.x < mouse.x) mDx = mouseCurrentSpeed;
            if (cat.x > mouse.x) mDx = -mouseCurrentSpeed;
            if (cat.y < mouse.y) mDy = mouseCurrentSpeed;
            if (cat.y > mouse.y) mDy = -mouseCurrentSpeed;
            mouse.x += mDx; mouse.y += mDy;
            if(mDx !== 0 || mDy !== 0) mouse.angle = Math.atan2(mDy, mDx);
            
            if(mouse.x <= mouse.radius || mouse.x >= canvas.width - mouse.radius) mouse.x -= mDx * 2;
            if(mouse.y <= mouse.radius || mouse.y >= canvas.height - mouse.radius) mouse.y -= mDy * 2;
        }
    }

    // --- Dog Movement ---
    if(dog.stunTimer <= 0) {
        let speedRatio = dogCurrentSpeed / dog.speed;
        dog.x += dog.dx * speedRatio; 
        dog.y += dog.dy * speedRatio;

        if (dog.x + dog.radius > canvas.width || dog.x - dog.radius < 0) dog.dx *= -1;
        if (dog.y + dog.radius > canvas.height || dog.y - dog.radius < 0) dog.dy *= -1;
        dog.angle = Math.atan2(dog.dy, dog.dx);
    }

    // --- Eating ---
    function handleEating(entity) {
        if(distance(entity, mouse) < entity.radius + mouse.radius) {
            entity.radius = Math.min(150, entity.radius + 10);
            if(entity === cat) { cat.score += 50; playSound(audio.mouseHit); }
            mouse.x = Math.random() * canvas.width; mouse.y = Math.random() * canvas.height;
        }
        for(let f of foods) {
            if(distance(entity, f) < entity.radius + f.radius) {
                entity.radius = Math.min(150, entity.radius + 3);
                if(entity === cat) cat.score += 10;
                f.x = Math.random() * canvas.width; f.y = Math.random() * canvas.height;
                f.img = images.food[Math.floor(Math.random()*3)];
            }
        }
        for(let c of chilis) {
            if(distance(entity, c) < entity.radius + c.radius) {
                entity.slowTimer = 4000; 
                playSound(audio.catHit);
                c.x = Math.random() * canvas.width; c.y = Math.random() * canvas.height;
            }
        }
        for(let c of cacti) {
            if(distance(entity, c) < entity.radius + c.radius) {
                entity.stunTimer = 3000;
                playSound(audio.catHit);
                c.x = Math.random() * canvas.width; c.y = Math.random() * canvas.height;
            }
        }
    }
    
    handleEating(cat);
    handleEating(dog);

    // --- Cat vs Dog ---
    if(distance(cat, dog) < cat.radius + dog.radius) {
        if(cat.radius > dog.radius) {
            playSound(audio.win);
            gameState = 'WIN';
            winScreen.classList.remove('hidden');
            winScreen.classList.add('active'); 
        } else {
            cat.lives--;
            playSound(audio.catHit);
            dog.x = Math.random() * canvas.width; 
            dog.y = Math.random() * canvas.height;
            if(cat.lives <= 0) {
                playSound(audio.lose);
                gameState = 'LOSE';
                loseScreen.classList.remove('hidden');
                loseScreen.classList.add('active'); 
            }
        }
    }
}

// Draw Helper
function drawImageCenter(img, x, y, size, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    if(img && img.complete && img.naturalHeight !== 0) {
        ctx.drawImage(img, -size/2, -size/2, size, size);
    } else {
        ctx.fillStyle = 'gray';
        ctx.beginPath(); ctx.arc(0,0,size/2,0,Math.PI*2); ctx.fill();
    }
    ctx.restore();
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    let bg = backgrounds[(level-1) % backgrounds.length];
    if(bg && bg.complete && bg.naturalHeight !== 0) {
        ctx.drawImage(bg, 0, 0, canvas.width, canvas.height);
    } else {
        ctx.fillStyle = '#2c3e50'; 
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    if(gameState !== 'PLAYING') return;

    foods.forEach(f => drawImageCenter(f.img, f.x, f.y, f.radius*2, 0));
    chilis.forEach(c => drawImageCenter(c.img, c.x, c.y, c.radius*2, 0));
    cacti.forEach(c => drawImageCenter(c.img, c.x, c.y, c.radius*2, 0));

    let offset = -Math.PI / 2;
    drawImageCenter(images.mouse, mouse.x, mouse.y, mouse.radius*2, mouse.angle + offset);
    
    if(dog.auraTimer > 0) {
        ctx.beginPath();
        ctx.arc(dog.x, dog.y, 250, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(142, 68, 173, 0.2)'; 
        ctx.fill();
    }
    
    drawImageCenter(images.dog, dog.x, dog.y, dog.radius*2, dog.angle + offset);
    if(dog.slowTimer > 0) { ctx.fillStyle='orange'; ctx.fillText('SLOWED', dog.x-35, dog.y-40); }
    if(dog.stunTimer > 0) { ctx.fillStyle='yellow'; ctx.fillText('STUNNED', dog.x-40, dog.y-60); }

    drawImageCenter(images.cat, cat.x, cat.y, cat.radius*2, cat.angle + offset);
    
    if(cat.slapTimer > 0) {
        const forwardAuraX = cat.x + Math.cos(cat.angle) * 50;
        const forwardAuraY = cat.y + Math.sin(cat.angle) * 50;
        const auraVisualRadius = 60; 
        
        ctx.beginPath();
        ctx.arc(forwardAuraX, forwardAuraY, auraVisualRadius, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(241, 196, 15, 0.4)'; 
        ctx.fill();
    }

    if(cat.slowTimer > 0) { ctx.fillStyle='orange'; ctx.fillText('SLOWED', cat.x-35, cat.y-40); }
    if(cat.stunTimer > 0) { ctx.fillStyle='yellow'; ctx.fillText('STUNNED', cat.x-40, cat.y-60); }

    if(mouse.stunTimer > 0) { ctx.fillStyle='yellow'; ctx.fillText('STUNNED', mouse.x-40, mouse.y-60); }

    // UI
    ctx.fillStyle = 'white';
    ctx.font = '24px Arial';
    ctx.fillText(`Level: ${level}  |  Score: ${cat.score}`, 20, 40);
    ctx.fillText(`Your Size: ${cat.radius.toFixed(0)}  |  Dog Size: ${dog.radius.toFixed(0)}`, 20, 70);

    for(let i=0; i<cat.lives; i++) {
        if(images.heart.complete && images.heart.naturalHeight !== 0) {
            ctx.drawImage(images.heart, 20 + (i * 40), 90, 30, 30);
        } else {
            ctx.fillStyle = 'red';
            ctx.fillText('❤', 20 + (i * 40), 115);
        }
    }
}

function gameLoop(timestamp) {
    let dt = timestamp - lastTime;
    lastTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(gameLoop);
}

// --- UI BUTTONS (Updated Sources) ---
playBtn.onclick = () => {
    mainMenu.classList.remove('active'); 
    mainMenu.classList.add('hidden');
    initLevel();
    gameState = 'PLAYING';
    if(soundEnabled) audio.bgm.play().catch(e => console.log("Audio skipped"));
};

nextLevelBtn.onclick = () => {
    winScreen.classList.remove('active');
    winScreen.classList.add('hidden');
    level++;
    initLevel();
    gameState = 'PLAYING';
};

restartBtn.onclick = () => {
    loseScreen.classList.remove('active');
    loseScreen.classList.add('hidden');
    level = 1; 
    initLevel();
    gameState = 'PLAYING';
};

soundToggle.onclick = () => {
    soundEnabled = !soundEnabled;
    soundToggle.src = soundEnabled ? images.soundOn.src : images.soundOff.src;
    if(soundEnabled && gameState === 'PLAYING') audio.bgm.play().catch(e => console.log("Audio skipped"));
    else audio.bgm.pause();
};

// Start the Loop
requestAnimationFrame(gameLoop);