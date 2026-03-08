// --- Helpers: Loaders ---
function loadImg(src) {
    let img = new Image();
    img.src = src;
    return img;
}

function loadAud(src) {
    let aud = new Audio(src);
    return aud;
}

// --- Assets Objects ---
const images = {
    cat: loadImg('assets/images/entities/cat.png'),
    dog: loadImg('assets/images/entities/dog.png'),
    mouse: loadImg('assets/images/entities/mouse.png'),
    food: [loadImg('assets/images/foods/meat.png'), loadImg('assets/images/foods/orange.png'), loadImg('assets/images/foods/egg.png')],
    chili: loadImg('assets/images/debuffs/chili.png'),
    cactus: loadImg('assets/images/debuffs/cactus.png'),
    heart: loadImg('assets/images/heart.png'),

    bgMenu: loadImg('assets/images/backgrounds/bg_main.png'),
    bgWin: loadImg('assets/images/backgrounds/bg_win.png'),
    bgLose: loadImg('assets/images/backgrounds/bg_lose.png'),

    skillDash: loadImg('assets/images/skills/skill_dash.png'),
    skillSlap: loadImg('assets/images/skills/skill_slap.png'),
    skillGrowl: loadImg('assets/images/skills/skill_growl.png'),

    btnPlay: loadImg('assets/images/btns/btn_play.png'),
    btnContinue: loadImg('assets/images/btns/btn_continue.png'),
    btnRestart: loadImg('assets/images/btns/btn_restart.png'),

    soundOn: loadImg('assets/images/btns/sound_on.png'),
    soundOff: loadImg('assets/images/btns/sound_off.png')
};

const backgrounds = [
    loadImg('assets/images/backgrounds/bg1.jpg'),
    loadImg('assets/images/backgrounds/bg2.jpg'),
    loadImg('assets/images/backgrounds/bg3.jpg')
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

// --- Sound Functions ---
function playSound(snd) {
    if(!soundEnabled || !snd.src) return;
    snd.currentTime = 0;
    snd.play().catch(e => console.log("Audio skipped"));
}

// --- Initialize Menu UI Sources ---
function initializeUISources() {
    mainMenu.style.backgroundImage = `url(${images.bgMenu.src})`;
    winScreen.style.backgroundImage = `url(${images.bgWin.src})`;
    loseScreen.style.backgroundImage = `url(${images.bgLose.src})`;

    playBtn.src = images.btnPlay.src;
    nextLevelBtn.src = images.btnContinue.src;
    restartBtn.src = images.btnRestart.src;

    document.getElementById('iconDash').src = images.skillDash.src;
    document.getElementById('iconSlap').src = images.skillSlap.src;
    document.getElementById('iconGrowl').src = images.skillGrowl.src;

    soundToggle.src = soundEnabled ? images.soundOn.src : images.soundOff.src;
}

window.addEventListener('load', initializeUISources);