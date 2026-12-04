import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

import { Duck } from './duck.js';
import { HellMap } from './map.js';
import { DemonManager } from './demons.js';

// ==========================================
// CONFIGURACIÓN PRINCIPAL
// ==========================================

const canvas = document.getElementById('gameCanvas');

const scene = new THREE.Scene();

scene.background = new THREE.Color(0x21100D);

scene.fog = new THREE.Fog(
    0x21100D,
    30,
    100
);

// ==========================================
// CÁMARA
// ==========================================

const camera = new THREE.PerspectiveCamera(
    65,
    window.innerWidth / window.innerHeight,
    0.1,
    200
);

camera.position.set(0, 7, 10);

const CAMERA_OFFSET = new THREE.Vector3(
    0,
    7,
    10
);

// ==========================================
// RENDERIZADOR
// ==========================================

const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    powerPreference: 'high-performance'
});

renderer.setPixelRatio(
    Math.min(window.devicePixelRatio, 2)
);

renderer.shadowMap.enabled = true;

renderer.shadowMap.type =
    THREE.PCFSoftShadowMap;

renderer.outputColorSpace =
    THREE.SRGBColorSpace;

renderer.toneMapping =
    THREE.ACESFilmicToneMapping;

renderer.toneMappingExposure = 1.2;

// ==========================================
// ILUMINACIÓN
// ==========================================

const ambient = new THREE.HemisphereLight(
    0xD8A18B,
    0x27100D,
    1.8
);

scene.add(ambient);

const sun = new THREE.DirectionalLight(
    0xFFB08A,
    3
);

sun.position.set(-15, 25, 10);

sun.castShadow = true;

sun.shadow.mapSize.set(2048, 2048);

sun.shadow.camera.left = -45;
sun.shadow.camera.right = 45;
sun.shadow.camera.top = 45;
sun.shadow.camera.bottom = -45;

scene.add(sun);

// ==========================================
// MUNDO
// ==========================================

const hellMap = new HellMap(scene);

// ==========================================
// PROTAGONISTA
// ==========================================

const duck = new Duck(
    scene,
    0,
    0
);

// ==========================================
// DEMONIOS
// ==========================================

const demons = new DemonManager(scene);

// ==========================================
// INTERFAZ
// ==========================================

const startScreen =
    document.getElementById('start-screen');

const startButton =
    document.getElementById('start-button');

const healthValue =
    document.getElementById('health-value');

const healthFill =
    document.getElementById('health-fill');

const killCount =
    document.getElementById('kill-count');

const damageOverlay =
    document.getElementById('damage-overlay');

const gameMessage =
    document.getElementById('game-message');

const messageText =
    document.getElementById('message-text');

const locationNotice =
    document.getElementById('location-notice');

// ==========================================
// ESTADO
// ==========================================

const keys = {};

let gameStarted = false;
let gameOver = false;

let previousTime = 0;
let elapsedTime = 0;

let messageTimer = 0;

// ==========================================
// CÁMARA
// ==========================================

function updateCamera(deltaTime) {

    const desiredPosition = new THREE.Vector3(
        duck.group.position.x + CAMERA_OFFSET.x,
        duck.group.position.y + CAMERA_OFFSET.y,
        duck.group.position.z + CAMERA_OFFSET.z
    );

    const smoothness =
        1 - Math.exp(-5 * deltaTime);

    camera.position.lerp(
        desiredPosition,
        smoothness
    );

    camera.lookAt(
        duck.group.position.x,
        duck.group.position.y + 1,
        duck.group.position.z
    );

}

// ==========================================
// LÍMITES DEL MAPA
// ==========================================

function updateWorldBounds() {

    duck.group.position.x =
        THREE.MathUtils.clamp(
            duck.group.position.x,
            -48,
            48
        );

    duck.group.position.z =
        THREE.MathUtils.clamp(
            duck.group.position.z,
            -48,
            48
        );

}

// ==========================================
// MENSAJES
// ==========================================

function showMessage(message, duration = 1.5) {

    if (!gameMessage || !messageText) return;

    messageText.textContent = message;

    gameMessage.classList.add('visible');

    messageTimer = duration;

}

// ==========================================
// SISTEMA DE DAÑO
// ==========================================

function receiveDamage() {

    if (gameOver) return;

    duck.health = Math.max(
        0,
        duck.health - 10
    );

    if (healthValue) {

        healthValue.textContent =
            duck.health;

    }

    if (healthFill) {

        healthFill.style.width =
            `${duck.health}%`;

    }

    // Efecto visual de daño

    if (damageOverlay) {

        damageOverlay.classList.remove('active');

        void damageOverlay.offsetWidth;

        damageOverlay.classList.add('active');

    }

    showMessage(
        'YOU HAVE BEEN HIT!',
        1
    );

    // Muerte

    if (duck.health <= 0) {

        gameOver = true;

        // Limpiar controles
        Object.keys(keys).forEach(key => {
            keys[key] = false;
        });

        duck.attacking = false;
        duck.attackActive = false;
        duck.dashing = false;

        showMessage(
            'YOU DIED. THE GOOSE WILL RETURN.',
            999
        );

    }

}

// ==========================================
// ATAQUE NORMAL
// ==========================================

function attack() {

    if (!gameStarted || gameOver) return;

    const started = duck.attack();

    if (started) {

        showMessage(
            'HELLFANG SLASH!',
            0.7
        );

    }

}

// ==========================================
// DASH INFERNAL
// ==========================================

function dash() {

    if (!gameStarted || gameOver) return;

    const started = duck.dash();

    if (started) {

        showMessage(
            'INFERNAL DASH!',
            0.6
        );

    }

}

// ==========================================
// ATAQUE GIRATORIO
// ==========================================

function spinAttack() {

    if (!gameStarted || gameOver) return;

    const started = duck.spinAttack();

    if (started) {

        showMessage(
            'INFERNAL SPIN!',
            1
        );

    }

}

// ==========================================
// ACTUALIZAR HUD
// ==========================================

function updateHUD() {

    if (killCount) {

        killCount.textContent =
            String(demons.kills).padStart(3, '0');

    }

}

// ==========================================
// ACTUALIZAR MENSAJES
// ==========================================

function updateMessages(deltaTime) {

    if (messageTimer > 0) {

        messageTimer -= deltaTime;

        if (
            messageTimer <= 0 &&
            gameMessage
        ) {

            gameMessage.classList.remove('visible');

        }

    }

}

// ==========================================
// ACTUALIZAR JUEGO
// ==========================================

function update(deltaTime) {

    if (gameOver) return;

    elapsedTime += deltaTime;

    // Personaje
    duck.update(deltaTime, keys);

    // Límites del mundo
    updateWorldBounds();

    // Mapa
    hellMap.update(elapsedTime);

    // Demonios
    const damaged = demons.update(
        deltaTime,
        duck
    );

    if (damaged) {

        receiveDamage();

    }

    // Cámara
    updateCamera(deltaTime);

    // Interfaz
    updateHUD();

    updateMessages(deltaTime);

}

// ==========================================
// RENDERIZADO
// ==========================================

function render() {

    renderer.render(
        scene,
        camera
    );

}

// ==========================================
// BUCLE PRINCIPAL
// ==========================================

function animate(timestamp) {

    requestAnimationFrame(animate);

    if (!gameStarted) {

        render();

        return;

    }

    const deltaTime = Math.min(
        (timestamp - previousTime) / 1000,
        0.05
    );

    previousTime = timestamp;

    update(deltaTime);

    render();

}

// ==========================================
// CONTROLES DE TECLADO
// ==========================================

window.addEventListener('keydown', event => {

    const key = event.key.toLowerCase();

    // Evitar desplazamiento de página
    if (
        key.startsWith('arrow') ||
        key === ' '
    ) {

        event.preventDefault();

    }

    keys[key] = true;

    // Evitar repetir ataques al mantener
    // presionada una tecla

    if (event.repeat) return;

    if (!gameStarted || gameOver) return;

    // ATAQUE NORMAL
    if (key === ' ') {

        attack();

    }

    // DASH
    if (key === 'shift') {

        dash();

    }

    // ATAQUE GIRATORIO
    if (key === 'e') {

        spinAttack();

    }

});

// ==========================================
// SOLTAR TECLAS
// ==========================================

window.addEventListener('keyup', event => {

    keys[event.key.toLowerCase()] = false;

});

// ==========================================
// ATAQUE CON RATÓN
// ==========================================

canvas.addEventListener('mousedown', event => {

    if (event.button === 0) {

        attack();

    }

});

// ==========================================
// PERDER EL FOCO
// ==========================================

window.addEventListener('blur', () => {

    Object.keys(keys).forEach(key => {

        keys[key] = false;

    });

});

// ==========================================
// INICIAR PARTIDA
// ==========================================

function startGame() {

    if (gameStarted) return;

    gameStarted = true;

    gameOver = false;

    if (startScreen) {

        startScreen.style.display = 'none';

    }

    if (locationNotice) {

        locationNotice.style.display = 'none';

    }

    previousTime = performance.now();

    showMessage(
        'WELCOME TO HELL, LITTLE GOOSE.',
        3
    );

}

if (startButton) {

    startButton.addEventListener(
        'click',
        startGame
    );

}

// ==========================================
// REDIMENSIONAR
// ==========================================

function resizeGame() {

    const width = canvas.clientWidth;

    const height = canvas.clientHeight;

    if (!width || !height) return;

    camera.aspect = width / height;

    camera.updateProjectionMatrix();

    renderer.setSize(
        width,
        height,
        false
    );

}

window.addEventListener(
    'resize',
    resizeGame
);

// ==========================================
// INICIALIZACIÓN
// ==========================================

resizeGame();

updateCamera(1 / 60);

animate(0);
