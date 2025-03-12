// main.js
import { scene, camera, renderer } from './scene.js';
import { paperBall, fanGroup, ballRadius } from './environment.js';
import { 
    velocity, isDragging, isBallMoving, bounceCount, lastBounceTime, isInsideTrashCan, 
    checkCollisions, resetBall, updateFanSpeed
} from './physics.js';
import { updateGameInfo } from './ui.js';
import { gameMode, attempts, startGame, showStartMenu, showGameOverMenu, updateHighScore } from './gameManager.js';

// --- Game State ---
export const score = { value: 0 };
export const direction = { value: Math.random() > 0.5 ? 1 : -1 }; // 1 = right, -1 = left
export const fanSpeed = { value: 0 };

// --- Audio Setup for Background Music ---
const listener = new THREE.AudioListener();
camera.add(listener);
const backgroundMusic = new THREE.Audio(listener);
const audioLoader = new THREE.AudioLoader();

audioLoader.load('path/to/your/music-loop.wav', (buffer) => {
    backgroundMusic.setBuffer(buffer);
    backgroundMusic.setLoop(true);
    backgroundMusic.setVolume(0.5);
    backgroundMusic.play();
});

// --- Fan Position Update ---
export function updateFanPosition() {
    if (!fanGroup) return;
    if (score.value === 0) {
        fanGroup.position.set(-10, -10, -10);
    } else {
        if (direction.value < 0) {
            fanGroup.position.set(5, 0, -1.5);
            fanGroup.rotation.y = Math.PI;
        } else {
            fanGroup.position.set(-5, 0, -1.5);
            fanGroup.rotation.y = -Math.PI * 2;
        }
    }
}

// --- Mouse Controls ---
let startX, startY;
let fanInfluenceStart = -1;
let fanInfluenceEnd = -3;
let fanXEnd = -3;
let fanXStart = 3;

let isGamePaused = false;

document.addEventListener('mousedown', (event) => {
    if (!isBallMoving.value && !isGamePaused) {
        isDragging.value = true;
        startX = event.clientX;
        startY = event.clientY;
    }
});

document.addEventListener('mousemove', (event) => {
    if (isDragging.value && !isBallMoving.value && !isGamePaused) {
        const mouseX = (event.clientX / window.innerWidth) * 2 - 1;
        const mouseY = -(event.clientY / window.innerHeight) * 2 + 1;
        const vector = new THREE.Vector3(mouseX, mouseY, 0.5).unproject(camera);
        const dir = vector.sub(camera.position).normalize();
        const distance = -camera.position.z / dir.z;
        const pos = camera.position.clone().add(dir.multiplyScalar(distance));
        paperBall.position.x = pos.x;
        paperBall.position.y = Math.max(ballRadius, pos.y);
    }
});

document.addEventListener('mouseup', (event) => {
    if (isDragging.value && !isGamePaused) {
        isDragging.value = false;
        const dx = event.clientX - startX;
        const dy = event.clientY - startY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > 5) {
            isBallMoving.value = true;
            bounceCount.value = 0;
            lastBounceTime.value = Date.now();
            isInsideTrashCan.value = false;
            velocity.set(dx * 0.0003, -dy * 0.0003, -distance * 0.0003);
        }
    }
});

// --- Ball Update Logic ---
function updateBall() {
    if (isBallMoving.value && !isGamePaused) {
        if (bounceCount.value > 5 || (Date.now() - lastBounceTime.value > 3000 && velocity.length() < 0.01 && !isInsideTrashCan.value)) {
            if (gameMode.value === 'hard') {
                if(score.value > 0){
                    updateHighScore();
                    showGameOverMenu();
                }
                score.value = 0;
                updateFanPosition();
                updateGameInfo();
                resetBall();
            } else if (gameMode.value === 'easy') {
                resetBall(); // Attempts decremented in resetBall only on miss
                if (score.value > 0){
                    attempts.value -= 1;
                    console.log(attempts.value)
                    if (attempts.value <= 0) {
                        updateHighScore();
                        showGameOverMenu();
                        score.value = 0;
                        attempts.value = 3;
                        updateFanPosition();
                        updateFanSpeed();
                        updateGameInfo();
                    }
                }
            }
            return;
        }
        if (paperBall.position.z < fanInfluenceStart && paperBall.position.z > fanInfluenceEnd) {
            if (paperBall.position.x > fanXEnd && paperBall.position.x < fanXStart) {
                velocity.x += direction.value * (0.003 * fanSpeed.value * 5);
            }
        }
        checkCollisions();
    }
}

// --- Main Animation Loop with FPS Cap ---
const targetFPS = 60;
const frameTime = 1000 / targetFPS;
let lastFrameTime = performance.now();

function animate(currentTime) {
    requestAnimationFrame(animate);

    const deltaTime = currentTime - lastFrameTime;

    if (deltaTime >= frameTime) {
        updateBall();
        renderer.render(scene, camera);
        lastFrameTime = currentTime - (deltaTime % frameTime);
    }
}

// Start the animation loop
requestAnimationFrame(animate);

// Initialize UI
updateGameInfo();
showStartMenu();

// Expose for gameManager.js
export function pauseGame() {
    isGamePaused = true;
}

export function resumeGame() {
    isGamePaused = false;
}