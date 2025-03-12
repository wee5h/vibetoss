// gameManager.js
import { score, fanSpeed, direction, updateFanPosition, pauseGame, resumeGame } from './main.js';
import { resetBall, updateFanSpeed } from './physics.js';
import { updateGameInfo } from './ui.js';

// --- Game State ---
export const gameMode = { value: null }; // 'hard' or 'easy'
export const attempts = { value: 3 }; // For Easy Mode

// --- High Score Management ---
function loadHighScores() {
    const highScoreHard = localStorage.getItem('highScoreHard') || 0;
    const highScoreEasy = localStorage.getItem('highScoreEasy') || 0;
    return { highScoreHard: parseInt(highScoreHard), highScoreEasy: parseInt(highScoreEasy) };
}

function saveHighScores(highScoreHard, highScoreEasy) {
    localStorage.setItem('highScoreHard', highScoreHard);
    localStorage.setItem('highScoreEasy', highScoreEasy);
}

export function updateHighScore() {
    const { highScoreHard, highScoreEasy } = loadHighScores();
    if (gameMode.value === 'hard' && score.value > highScoreHard) {
        saveHighScores(score.value, highScoreEasy);
    } else if (gameMode.value === 'easy' && score.value > highScoreEasy) {
        saveHighScores(highScoreHard, score.value);
    }
    updateHighScoreDisplay();
}

function updateHighScoreDisplay() {
    const { highScoreHard, highScoreEasy } = loadHighScores();
    document.getElementById('high-score-hard').textContent = highScoreHard;
    document.getElementById('high-score-easy').textContent = highScoreEasy;
    if (gameMode.value === 'hard') {
        document.getElementById('game-over-high-score').textContent = highScoreHard;
    } else {
        document.getElementById('game-over-high-score').textContent = highScoreEasy;
    }
}

// --- Menu Management ---
export function showStartMenu() {
    document.getElementById('start-menu').style.display = 'block';
    document.getElementById('game-over-menu').style.display = 'none';
    pauseGame();
    updateHighScoreDisplay();
}

export function showGameOverMenu() {
    document.getElementById('game-over-menu').style.display = 'block';
    pauseGame();
    updateHighScoreDisplay();
}

export function startGame(mode) {
    gameMode.value = mode;
    if (mode === 'easy') {
        attempts.value = 3;
    }
    score.value = 0;
    updateFanPosition();
    updateFanSpeed();
    updateGameInfo();
    resetBall();
    document.getElementById('start-menu').style.display = 'none';
    document.getElementById('game-over-menu').style.display = 'none';
    resumeGame();
}

// --- Event Listeners for Menus ---
document.getElementById('hard-mode').addEventListener('click', () => {
    startGame('hard');
});

document.getElementById('easy-mode').addEventListener('click', () => {
    startGame('easy');
});

document.getElementById('game-over-menu-button').addEventListener('click', () => {
    showStartMenu();
});

document.getElementById('game-over-replay-button').addEventListener('click', () => {
    startGame(gameMode.value);
});

// Initialize high scores on load
updateHighScoreDisplay();