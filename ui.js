// UI functionality for updating the game info and handling button interactions

import { paperBall } from './environment.js';
import { score, direction, fanSpeed } from './main.js';
import { showStartMenu } from './gameManager.js';

// Exported function to update the UI, called externally when ready
export function updateGameInfo() {
    document.getElementById('score-value').textContent = score.value;
    document.getElementById('fan-direction-arrow').textContent = direction.value > 0 ? '→' : '←';
    document.getElementById('fan-speed-fill').style.width = (fanSpeed.value * 100) + '%';
}

// Change ball color randomly
document.getElementById('ball-color').addEventListener('click', () => {
    const colors = [0xff0000, 0x00ff00, 0x0000ff, 0xffff00, 0xff00ff, 0x00ffff];
    paperBall.material.color.set(colors[Math.floor(Math.random() * colors.length)]);
});

// Open X link in new tab
document.getElementById('x-link').addEventListener('click', () => {
    window.open('https://x.com/wl0mb', '_blank');
});

// Placeholder for mute functionality
document.getElementById('mute').addEventListener('click', () => {
    alert('Mute functionality not implemented yet.');
});

// Toggle help popup visibility
const helpPopup = document.getElementById('help-popup');
document.getElementById('help').addEventListener('click', () => {
    helpPopup.style.display = helpPopup.style.display === 'none' ? 'block' : 'none';
});

// Menu button to toggle start menu, disabled when game over menu is up
const startMenu = document.getElementById('start-menu');
const gameOverMenu = document.getElementById('game-over-menu');
document.getElementById('menu-button').addEventListener('click', () => {
    if (gameOverMenu.style.display === 'none') {
        const isMenuVisible = startMenu.style.display === 'block';
        startMenu.style.display = isMenuVisible ? 'none' : 'block';
        if (!isMenuVisible) pauseGame();
        else resumeGame();
    }
});