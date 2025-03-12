// physics.js
import { paperBall, trashCanGroup, ballRadius, fanGroup } from './environment.js';
import { score, direction, fanSpeed, updateFanPosition } from './main.js';
import { updateGameInfo } from './ui.js';
import { attempts, gameMode, updateHighScore, showGameOverMenu } from './gameManager.js';

// --- Physics Constants ---
export const gravity = -0.005;
export const damping = 0.7;
export const rimRadius = 0.55;

// --- Physics State ---
export let velocity = new THREE.Vector3();
export const isDragging = { value: false };
export const isBallMoving = { value: false };
export const bounceCount = { value: 0 };
export const lastBounceTime = { value: Date.now() };
export const isInsideTrashCan = { value: false };

// --- Hitboxes for Collision Detection ---
export const hitboxes = [
    { type: 'cylinder', // Outer wall of trash can
      position: trashCanGroup.position.clone(),
      radius: 0.6, 
      height: 1.2, 
      topY: trashCanGroup.position.y + 1.2,
      bottomY: trashCanGroup.position.y,
      isTrashCan: true,
      isOuter: true
    },
    { type: 'cylinder', // Inner wall of trash can
      position: trashCanGroup.position.clone(),
      radius: 0.5, 
      height: 1.2, 
      topY: trashCanGroup.position.y + 1.2,
      bottomY: trashCanGroup.position.y,
      isTrashCan: true,
      isInner: true
    },
    { type: 'plane', position: new THREE.Vector3(0, 0, -10), normal: new THREE.Vector3(0, 0, 1) },
    { type: 'plane', position: new THREE.Vector3(0, 0, 10), normal: new THREE.Vector3(0, 0, -1) },
    { type: 'plane', position: new THREE.Vector3(-10, 0, 0), normal: new THREE.Vector3(1, 0, 0) },
    { type: 'plane', position: new THREE.Vector3(10, 0, 0), normal: new THREE.Vector3(-1, 0, 0) },
    { type: 'plane', position: new THREE.Vector3(0, 10, 0), normal: new THREE.Vector3(0, -1, 0) },
    { type: 'plane', position: new THREE.Vector3(0, 0, 0), normal: new THREE.Vector3(0, 1, 0) }
];

// Add fan hitbox after loading
let fanHitboxAdded = false;
function addFanHitbox() {
    if (fanGroup && !fanHitboxAdded) {
        const fanBox = new THREE.Box3().setFromObject(fanGroup);
        hitboxes.push({ type: 'box', box: fanBox });
        fanHitboxAdded = true;
        console.log('Fan hitbox added:', fanBox);
    }
}

const loader = new THREE.GLTFLoader();
loader.load('fan.gltf', () => {
    addFanHitbox();
});

// --- Collision Detection and Response ---
export function checkCollisions() {
    addFanHitbox();
    const prevPos = paperBall.position.clone();
    paperBall.position.add(velocity);
    velocity.y += gravity;

    const rimY = 1.2 + trashCanGroup.position.y;
    const dx = paperBall.position.x - trashCanGroup.position.x;
    const dz = paperBall.position.z - trashCanGroup.position.z;
    const dist = Math.sqrt(dx * dx + dz * dz);

    if (prevPos.y > rimY && paperBall.position.y <= rimY && dist < rimRadius && velocity.y < 0) {
        score.value++;
        if (gameMode.value === "easy"){
            attempts.value = 3;
        }
        updateHighScore(); // Update high score on successful throw
        isInsideTrashCan.value = true;
        direction.value = Math.random() > 0.5 ? 1 : -1;
        updateFanPosition();
        updateFanSpeed();
        updateGameInfo();
    }

    const rimHalfThickness = 0.05;
    const rimTopY = rimY + rimHalfThickness;
    const rimBottomY = rimY - rimHalfThickness;

    if (!isInsideTrashCan.value && 
        Math.abs(paperBall.position.y - rimY) <= (ballRadius + rimHalfThickness) && 
        dist <= (rimRadius + ballRadius) && 
        dist >= (rimRadius - ballRadius)) {
        if (paperBall.position.y >= rimY && velocity.y < 0) {
            velocity.y = -velocity.y * (0.5 + Math.random() * 0.3);
            const dirToCenter = new THREE.Vector3(
                trashCanGroup.position.x - paperBall.position.x,
                0,
                trashCanGroup.position.z - paperBall.position.z
            ).normalize();
            const nudgeFactor = 0.01 + Math.random() * 0.03;
            const sidewaysFactor = (Math.random() - 0.5) * 0.04;
            const sidewaysDir = new THREE.Vector3(-dirToCenter.z, 0, dirToCenter.x);
            velocity.x += dirToCenter.x * nudgeFactor + sidewaysDir.x * sidewaysFactor;
            velocity.z += dirToCenter.z * nudgeFactor + sidewaysDir.z * sidewaysFactor;
            paperBall.position.y = rimTopY + ballRadius + 0.01;
            bounceCount.value++;
            lastBounceTime.value = Date.now();
        }
    }

    if (isInsideTrashCan.value && paperBall.position.y <= trashCanGroup.position.y + ballRadius) {
        paperBall.position.y = trashCanGroup.position.y + ballRadius;
        velocity.set(0, 0, 0);
        setTimeout(resetBall, 500);
        return;
    }

    for (const hitbox of hitboxes) {
        if (hitbox.type === 'box') {
            const box = hitbox.box;
            const clampedPos = new THREE.Vector3(
                Math.max(box.min.x, Math.min(paperBall.position.x, box.max.x)),
                Math.max(box.min.y, Math.min(paperBall.position.y, box.max.y)),
                Math.max(box.min.z, Math.min(paperBall.position.z, box.max.z))
            );
            const toBall = paperBall.position.clone().sub(clampedPos);
            const distance = toBall.length();
            if (distance < ballRadius) {
                const deltaX = Math.min(Math.abs(paperBall.position.x - box.min.x), Math.abs(paperBall.position.x - box.max.x));
                const deltaY = Math.min(Math.abs(paperBall.position.y - box.min.y), Math.abs(paperBall.position.y - box.max.y));
                const deltaZ = Math.min(Math.abs(paperBall.position.z - box.min.z), Math.abs(paperBall.position.z - box.max.z));

                let normal;
                if (deltaX <= deltaY && deltaX <= deltaZ) {
                    normal = new THREE.Vector3(paperBall.position.x < (box.min.x + box.max.x) / 2 ? -1 : 1, 0, 0);
                } else if (deltaY <= deltaX && deltaY <= deltaZ) {
                    normal = new THREE.Vector3(0, paperBall.position.y < (box.min.y + box.max.y) / 2 ? -1 : 1, 0);
                } else {
                    normal = new THREE.Vector3(0, 0, paperBall.position.z < (box.min.z + box.max.z) / 2 ? -1 : 1);
                }

                const dot = velocity.dot(normal);
                velocity.sub(normal.clone().multiplyScalar(2 * dot)).multiplyScalar(damping);
                paperBall.position.add(normal.clone().multiplyScalar(ballRadius - distance));
                bounceCount.value++;
                lastBounceTime.value = Date.now();
            }
        } else if (hitbox.type === 'cylinder' && hitbox.isTrashCan) {
            const dx = paperBall.position.x - hitbox.position.x;
            const dz = paperBall.position.z - hitbox.position.z;
            const horizontalDist = Math.sqrt(dx * dx + dz * dz);

            if (hitbox.isOuter && !isInsideTrashCan.value) {
                if (horizontalDist < (hitbox.radius + ballRadius) && 
                    paperBall.position.y >= hitbox.bottomY && 
                    paperBall.position.y <= hitbox.topY) {
                    console.log('Outer wall hit:', { x: paperBall.position.x, z: paperBall.position.z, dist: horizontalDist });
                    const normal = new THREE.Vector3(dx, 0, dz).normalize();
                    const dot = velocity.dot(normal);
                    velocity.sub(normal.clone().multiplyScalar(2 * dot)).multiplyScalar(damping);
                    const penetrationDepth = hitbox.radius + ballRadius - horizontalDist;
                    paperBall.position.x += normal.x * penetrationDepth;
                    paperBall.position.z += normal.z * penetrationDepth;
                    bounceCount.value++;
                    lastBounceTime.value = Date.now();
                }
            } else if (hitbox.isInner && isInsideTrashCan.value) {
                if (horizontalDist > (hitbox.radius - ballRadius) && 
                    paperBall.position.y >= hitbox.bottomY && 
                    paperBall.position.y <= hitbox.topY) {
                    console.log('Inner wall hit:', { x: paperBall.position.x, z: paperBall.position.z, dist: horizontalDist, prevX: prevPos.x, prevZ: prevPos.z });
                    const toCenter = new THREE.Vector3(
                        trashCanGroup.position.x - paperBall.position.x,
                        0,
                        trashCanGroup.position.z - paperBall.position.z
                    ).normalize();
                    const dot = velocity.dot(toCenter);
                    velocity.sub(toCenter.clone().multiplyScalar(2 * dot)).multiplyScalar(damping);
                    const penetrationDepth = Math.max(0, horizontalDist - (hitbox.radius - ballRadius));
                    paperBall.position.x += toCenter.x * penetrationDepth;
                    paperBall.position.z += toCenter.z * penetrationDepth;
                    console.log('After inner correction:', { x: paperBall.position.x, z: paperBall.position.z });
                    bounceCount.value++;
                    lastBounceTime.value = Date.now();
                }
            }
        } else if (hitbox.type === 'plane') {
            const planePoint = hitbox.position;
            const normal = hitbox.normal;
            const distance = paperBall.position.clone().sub(planePoint).dot(normal);
            if (distance < ballRadius) {
                paperBall.position.add(normal.clone().multiplyScalar(ballRadius - distance));
                const dot = velocity.dot(normal);
                velocity.sub(normal.clone().multiplyScalar(2 * dot)).multiplyScalar(damping);
                bounceCount.value++;
                lastBounceTime.value = Date.now();
            }
        }
    }
}

export function updateFanSpeed() {
    if (score.value > 1) {
        let randomFactor = Math.random() * 0.2 + 0.9;
        const maxScore = 15;
        const maxBaseSpeed = 0.605;
        if (score.value <= maxScore) {
            fanSpeed.value = (Math.pow(score.value - 1, 2) / Math.pow(maxScore - 1, 2)) * maxBaseSpeed * randomFactor;
        } else {
            fanSpeed.value = maxBaseSpeed * randomFactor;
        }
    } else {
        fanSpeed.value = 0;
    }
}

export function resetBall() {
    paperBall.position.set(0, 0.5, 0);
    velocity.set(0, 0, 0);
    isBallMoving.value = false;
    isInsideTrashCan.value = false;
    bounceCount.value = 0;
    lastBounceTime.value = Date.now();
}