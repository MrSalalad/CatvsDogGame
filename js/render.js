// --- Rendering ---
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
    
    // Draw Dog
    if(dog.auraTimer > 0) {
        ctx.beginPath();
        ctx.arc(dog.x, dog.y, 250, 0, Math.PI*2);
        ctx.fillStyle = 'rgba(142, 68, 173, 0.2)'; 
        ctx.fill();
    }
    
    drawImageCenter(images.dog, dog.x, dog.y, dog.radius*2, dog.angle + offset);
    if(dog.slowTimer > 0) { ctx.fillStyle='orange'; ctx.fillText('SLOWED', dog.x-35, dog.y-40); }
    if(dog.stunTimer > 0) { ctx.fillStyle='yellow'; ctx.fillText('STUNNED', dog.x-40, dog.y-60); }

    // Draw Cat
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

    // On-screen UI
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