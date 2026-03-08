// --- DOM Elements & Canvas ---
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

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

// --- Game State ---
let gameState = 'MENU'; 
let level = 1;
let soundEnabled = true;
let lastTime = 0;

// --- Entities ---
let cat, dog, mouse, foods, chilis, cacti;