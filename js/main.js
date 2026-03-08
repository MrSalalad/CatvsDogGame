// --- Game Loop & Control ---
function gameLoop(timestamp) {
    let dt = timestamp - lastTime;
    lastTime = timestamp;

    update(dt);
    draw();
    requestAnimationFrame(gameLoop);
}

// --- UI BUTTONS ---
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
    if(soundEnabled && gameState === 'PLAYING') {
        audio.bgm.play().catch(e => console.log("Audio skipped"));
    } else {
        audio.bgm.pause();
    }
};

// Start the Loop
requestAnimationFrame(gameLoop);