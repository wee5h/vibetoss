// environment.js
// Environment setup: textures, materials, lighting, and 3D objects

import { scene, textureLoader } from './scene.js';

// --- Texture Loading ---
const carpetTexture = textureLoader.load('https://threejs.org/examples/textures/hardwood2_diffuse.jpg');
carpetTexture.wrapS = THREE.RepeatWrapping;
carpetTexture.wrapT = THREE.RepeatWrapping;
carpetTexture.repeat.set(4, 4);

const wallTexture = textureLoader.load('https://threejs.org/examples/textures/brick_diffuse.jpg');
wallTexture.wrapS = THREE.RepeatWrapping;
wallTexture.wrapT = THREE.RepeatWrapping;
wallTexture.repeat.set(2, 1);

const ceilingTexture = textureLoader.load('https://threejs.org/examples/textures/floors/FloorsCheckerboard_S_Diffuse.jpg');
ceilingTexture.wrapS = THREE.RepeatWrapping;
ceilingTexture.wrapT = THREE.RepeatWrapping;
ceilingTexture.repeat.set(10, 10);

const woodTexture = textureLoader.load('https://threejs.org/examples/textures/hardwood2_diffuse.jpg');
woodTexture.wrapS = THREE.RepeatWrapping;
woodTexture.wrapT = THREE.RepeatWrapping;
woodTexture.repeat.set(1, 1);

// --- Materials ---
const wallMaterial = new THREE.MeshStandardMaterial({ 
    map: wallTexture,
    roughness: 0.9,
    metalness: 0.1,
    color: 0xe8e8e8
});
wallMaterial.receiveShadow = true;

const ceilingMaterial = new THREE.MeshStandardMaterial({ 
    map: ceilingTexture,
    roughness: 0.8,
    metalness: 0.1,
    color: 0xffffff
});
ceilingMaterial.receiveShadow = true;

const floorMaterial = new THREE.MeshStandardMaterial({ 
    map: carpetTexture,
    roughness: 0.7,
    metalness: 0.1,
    color: 0xffffff
});
floorMaterial.receiveShadow = true;

// --- Lighting ---
scene.add(new THREE.AmbientLight(0x666666, 0.7));

const mainLight = new THREE.DirectionalLight(0xffffff, 0.8);
mainLight.position.set(5, 8, 5);
mainLight.castShadow = true;
mainLight.shadow.mapSize.width = 512;
mainLight.shadow.mapSize.height = 512;
mainLight.shadow.camera.near = 0.5;
mainLight.shadow.camera.far = 30;
mainLight.shadow.camera.left = -15;
mainLight.shadow.camera.right = 15;
mainLight.shadow.camera.top = 15;
mainLight.shadow.camera.bottom = -15;
mainLight.shadow.radius = 2;
scene.add(mainLight);

const windowLight = new THREE.DirectionalLight(0xccddff, 0.4);
windowLight.position.set(-8, 6, 4);
scene.add(windowLight);

const deskLamp = new THREE.PointLight(0xffdc9e, 0.6, 5);
deskLamp.position.set(2, 2, -5);
scene.add(deskLamp);

function createLightFixture(x, z) {
    const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(1.5, 0.1, 0.8),
        new THREE.MeshBasicMaterial({ color: 0xffffee })
    );
    fixture.position.set(x, 9.95, z);
    scene.add(fixture);
}

createLightFixture(-5, -5);
createLightFixture(-5, 5);
createLightFixture(5, -5);
createLightFixture(5, 5);

// --- Walls and Floor ---
export const createWall = (width, height, material, x, y, z, rotY = 0, rotX = 0) => {
    const wall = new THREE.Mesh(new THREE.PlaneGeometry(width, height), material);
    wall.position.set(x, y, z);
    wall.rotation.y = rotY;
    wall.rotation.x = rotX;
    wall.receiveShadow = true;
    scene.add(wall);
};

createWall(20, 10, wallMaterial, 0, 5, -10);
createWall(20, 10, wallMaterial, -10, 5, 0, Math.PI / 2);
createWall(20, 10, wallMaterial, 10, 5, 0, -Math.PI / 2);
createWall(20, 10, wallMaterial, 0, 5, 10, Math.PI);
createWall(20, 20, ceilingMaterial, 0, 10, 0, 0, Math.PI / 2);
createWall(20, 20, floorMaterial, 0, 0, 0, 0, -Math.PI / 2);

// --- Objects ---
/*
export const table = new THREE.Mesh(
    new THREE.BoxGeometry(2, 1, 2), 
    new THREE.MeshStandardMaterial({ map: woodTexture, roughness: 0.8, metalness: 0.2 })
);
table.position.set(2, 0.5, -5);
table.castShadow = true;
table.receiveShadow = true;
scene.add(
);*/

export const trashCanGroup = new THREE.Group();
const trashCanBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.6, 0.4, 1.2, 32, 1, true), 
    new THREE.MeshStandardMaterial({ color: 0x444444, side: THREE.DoubleSide, roughness: 0.7, metalness: 0.3 })
);
trashCanBody.position.set(0, 0.6, 0);
trashCanBody.castShadow = true;
trashCanGroup.add(trashCanBody);

const trashCanBottom = new THREE.Mesh(
    new THREE.CircleGeometry(0.4, 32), 
    new THREE.MeshStandardMaterial({ color: 0x222222 })
);
trashCanBottom.rotation.x = -Math.PI / 2;
trashCanGroup.add(trashCanBottom);

const rimShape = new THREE.Shape();
rimShape.absarc(0, 0, 0.65, 0, Math.PI * 2);
rimShape.holes.push(new THREE.Path().absarc(0, 0, 0.55, 0, Math.PI * 2));
const trashCanRim = new THREE.Mesh(
    new THREE.ExtrudeGeometry(rimShape, { depth: 0.2, bevelEnabled: false }), 
    new THREE.MeshStandardMaterial({ color: 0x555555, roughness: 0.6, metalness: 0.4 })
);
trashCanRim.rotation.x = Math.PI / 2;
trashCanRim.position.set(0, 1.2, 0);
trashCanRim.castShadow = true;
trashCanGroup.add(trashCanRim);
trashCanGroup.position.set(0, 0, -5);
scene.add(trashCanGroup);

export const ballRadius = 0.15;
export const paperBall = new THREE.Mesh(
    new THREE.SphereGeometry(ballRadius, 32, 32), 
    new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9, metalness: 0.1 })
);
paperBall.position.set(0, 0.5, 0);
paperBall.castShadow = true;
scene.add(paperBall);

const loader = new THREE.GLTFLoader();

// Fan (loaded from fan.gltf)
export let fanGroup; // Export as let so it can be reassigned
loader.load('fan.gltf', (gltf) => {
    fanGroup = gltf.scene;
    fanGroup.position.set(-10, -10, -10); // Initial position (updated by updateFanPosition)
    fanGroup.scale.set(2, 2, 2); // Adjust scale if needed based on your model
    fanGroup.traverse((node) => {
        if (node.isMesh) {
            node.castShadow = true;
            node.receiveShadow = false;
        }
    });
    scene.add(fanGroup);
}, undefined, (error) => console.error('Error loading fan.gltf:', error));