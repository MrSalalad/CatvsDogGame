// --- Game Logic ---
function initLevel() {
    cat = { x: canvas.width/2, y: canvas.height/2, radius: 20, speed: 4, angle: 0, lives: 3, score: 0, dashCooldown: 0, slapCooldown: 0, slapTimer: 0, stunTimer: 0, slowTimer: 0 };
    dog = { x: 900, y: 600, radius: 30, speed: 3.5, dx: 3.5, dy: 3.5, angle: 0, stunTimer: 0, growlCooldown: 0, auraTimer: 0, slowTimer: 0 };
    mouse = { x: 100, y: 100, radius: 15, speed: 3.5, angle: 0, stunTimer: 0 };

    foods = [];
    for(let i=0; i<5; i++) spawnItem(foods, 12, images.food[Math.floor(Math.random()*3)]);

    chilis = [];
    spawnItem(chilis, 15, images.chili);

    cacti = [];
    spawnItem(cacti, 15, images.cactus);
}

function update(dt) {
    if(gameState !== 'PLAYING') return;

    // Timers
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

    // UI Cooldowns
    cdDashUI.innerText = cat.dashCooldown > 0 ? Math.ceil(cat.dashCooldown/1000) : 'J';
    cdSlapUI.innerText = cat.slapCooldown > 0 ? Math.ceil(cat.slapCooldown/1000) : 'K';
    cdGrowlUI.innerText = dog.growlCooldown > 0 ? Math.ceil(dog.growlCooldown/1000) : 'AUTO';

    // Skills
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

    // Movement Cat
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

    // Movement Mouse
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

    // Movement Dog
    if(dog.stunTimer <= 0) {
        let speedRatio = dogCurrentSpeed / dog.speed;
        dog.x += dog.dx * speedRatio; 
        dog.y += dog.dy * speedRatio;

        if (dog.x + dog.radius > canvas.width || dog.x - dog.radius < 0) dog.dx *= -1;
        if (dog.y + dog.radius > canvas.height || dog.y - dog.radius < 0) dog.dy *= -1;
        dog.angle = Math.atan2(dog.dy, dog.dx);
    }

    // Eating Logic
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

    // Cat vs Dog Collision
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