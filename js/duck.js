import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class Duck {

    constructor(scene, x = 0, z = 0) {

        this.scene = scene;

        this.speed = 6;

        this.walking = false;
        this.walkTime = 0;

        this.health = 100;

        // =====================================
        // COMBATE NORMAL
        // =====================================

        this.attacking = false;
        this.attackTime = 0;
        this.attackDuration = 0.58;
        this.attackCooldown = 0;
        this.attackActive = false;
        this.attackId = 0;
        this.attackType = null;

        // =====================================
        // ATAQUE GIRATORIO
        // =====================================

        this.spinCooldown = 0;
        this.spinDuration = 0.85;
        this.spinStartRotation = 0;

        // =====================================
        // DASH INFERNAL
        // =====================================

        this.dashing = false;
        this.dashTime = 0;
        this.dashDuration = 0.18;

        this.dashCooldown = 0;
        this.dashCooldownDuration = 1.1;

        this.dashSpeed = 19;

        this.dashDirection = new THREE.Vector3(
            0, 0, -1
        );

        // =====================================
        // DIRECCIÓN
        // =====================================

        this.direction = new THREE.Vector3(
            0, 0, -1
        );

        // =====================================
        // GRUPO PRINCIPAL
        // =====================================

        this.group = new THREE.Group();

        this.group.position.set(x, 0, z);

        // =====================================
        // MATERIALES
        // =====================================

        this.materials = {

            body: new THREE.MeshStandardMaterial({
                color: 0xF4E7C5,
                roughness: 0.65
            }),

            wing: new THREE.MeshStandardMaterial({
                color: 0xE9D9B6,
                roughness: 0.8
            }),

            orange: new THREE.MeshStandardMaterial({
                color: 0xF28B28,
                roughness: 0.6
            }),

            black: new THREE.MeshStandardMaterial({
                color: 0x171313,
                roughness: 0.4
            }),

            blade: new THREE.MeshStandardMaterial({
                color: 0x393B43,
                metalness: 0.85,
                roughness: 0.3
            }),

            bladeEdge: new THREE.MeshStandardMaterial({
                color: 0xA8A9B1,
                metalness: 0.9,
                roughness: 0.2
            }),

            handle: new THREE.MeshStandardMaterial({
                color: 0x42251B,
                roughness: 0.9
            }),

            gold: new THREE.MeshStandardMaterial({
                color: 0xC28B36,
                metalness: 0.7,
                roughness: 0.35
            })

        };

        // =====================================
        // CREAR PERSONAJE
        // =====================================

        this.createBody();

        this.createHead();

        this.createWings();

        this.createFeet();

        this.createSword();

        scene.add(this.group);

    }

    // =====================================
    // CUERPO DE PATITO DE GOMA
    // =====================================

    createBody() {

        const body = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.65,
                32,
                24
            ),
            this.materials.body
        );

        body.scale.set(
            0.95,
            0.85,
            1.05
        );

        body.position.set(
            0,
            0.68,
            0
        );

        body.castShadow = true;
        body.receiveShadow = true;

        this.group.add(body);

        this.body = body;

    }

    // =====================================
    // CABEZA
    // =====================================

    createHead() {

        const head = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.53,
                32,
                24
            ),
            this.materials.body
        );

        head.scale.set(
            1,
            0.95,
            0.95
        );

        head.position.set(
            0,
            1.22,
            -0.22
        );

        head.castShadow = true;

        this.group.add(head);

        this.head = head;

        // Pico superior
        const beak = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.2,
                20,
                16
            ),
            this.materials.orange
        );

        beak.scale.set(
            1.2,
            0.42,
            0.75
        );

        beak.position.set(
            0,
            1.13,
            -0.71
        );

        this.group.add(beak);

        // Pico inferior
        const lowerBeak = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.14,
                16,
                12
            ),
            this.materials.orange
        );

        lowerBeak.scale.set(
            1.1,
            0.35,
            0.65
        );

        lowerBeak.position.set(
            0,
            1.04,
            -0.68
        );

        this.group.add(lowerBeak);

        // Ojos
        this.createEye(-0.30);

        this.createEye(0.30);

    }

    // =====================================
    // OJOS
    // =====================================

    createEye(x) {

        const eye = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.055,
                16,
                16
            ),
            this.materials.black
        );

        eye.position.set(
            x,
            1.32,
            -0.67
        );

        this.group.add(eye);

        const shine = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.018,
                8,
                8
            ),
            new THREE.MeshBasicMaterial({
                color: 0xFFFFFF
            })
        );

        shine.position.set(
            x - 0.015,
            1.34,
            -0.714
        );

        this.group.add(shine);

    }

    // =====================================
    // ALAS
    // =====================================

    createWings() {

        this.wings = [];

        for (const side of [-1, 1]) {

            const wing = new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.36,
                    24,
                    20
                ),
                this.materials.wing
            );

            wing.scale.set(
                0.38,
                0.55,
                0.85
            );

            wing.position.set(
                side * 0.58,
                0.73,
                0.05
            );

            wing.rotation.z =
                side * -0.12;

            wing.castShadow = true;

            this.group.add(wing);

            this.wings.push(wing);

        }

    }

    // =====================================
    // PATITAS
    // =====================================

    createFeet() {

        this.feet = [];

        for (const side of [-1, 1]) {

            const legGroup = new THREE.Group();

            legGroup.position.set(
                side * 0.24,
                0.27,
                0.12
            );

            // Pierna
            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.045,
                    0.06,
                    0.22,
                    10
                ),
                this.materials.orange
            );

            leg.position.y = -0.10;

            legGroup.add(leg);

            // Pie palmeado
            const foot = new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.17,
                    16,
                    12
                ),
                this.materials.orange
            );

            foot.scale.set(
                1,
                0.25,
                1.4
            );

            foot.position.set(
                0,
                -0.21,
                -0.07
            );

            legGroup.add(foot);

            this.group.add(legGroup);

            this.feet.push(legGroup);

        }

    }

    // =====================================
    // ESPADA GIGANTE HELLFANG
    // =====================================

    createSword() {

        this.swordPivot = new THREE.Group();

        // Unión a la espalda
        this.swordPivot.position.set(
            -0.42,
            0.82,
            0.48
        );

        this.swordPivot.rotation.x = -0.15;

        this.swordPivot.rotation.z = -0.20;

        this.sword = new THREE.Group();

        // Hoja enorme
        const blade = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.36,
                2.05,
                0.13
            ),
            this.materials.blade
        );

        blade.position.y = 0.92;

        blade.castShadow = true;

        this.sword.add(blade);

        // Filo brillante
        const edge = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.045,
                1.85,
                0.145
            ),
            this.materials.bladeEdge
        );

        edge.position.set(
            0.18,
            0.92,
            0
        );

        this.sword.add(edge);

        // Punta triangular
        const tip = new THREE.Mesh(
            new THREE.ConeGeometry(
                0.255,
                0.55,
                4
            ),
            this.materials.blade
        );

        tip.rotation.y = Math.PI / 4;

        tip.position.y = 2.20;

        this.sword.add(tip);

        // Guarda dorada
        const guard = new THREE.Mesh(
            new THREE.BoxGeometry(
                0.9,
                0.13,
                0.22
            ),
            this.materials.gold
        );

        guard.position.y = -0.12;

        this.sword.add(guard);

        // Empuñadura
        const handle = new THREE.Mesh(
            new THREE.CylinderGeometry(
                0.09,
                0.09,
                0.5,
                10
            ),
            this.materials.handle
        );

        handle.position.y = -0.40;

        this.sword.add(handle);

        // Pomo
        const pommel = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.13,
                12,
                12
            ),
            this.materials.gold
        );

        pommel.position.y = -0.68;

        this.sword.add(pommel);

        this.swordPivot.add(this.sword);

        this.group.add(this.swordPivot);

    }

    // =====================================
    // FIN PARTE 1
    // =====================================

    // Continúa aquí con la PARTE 2.

    // =====================================
    // ATAQUE NORMAL
    // =====================================

    attack() {

        if (
            this.attacking ||
            this.dashing ||
            this.attackCooldown > 0
        ) {

            return false;

        }

        this.attacking = true;

        this.attackTime = 0;

        this.attackDuration = 0.58;

        this.attackType = 'normal';

        this.attackActive = false;

        this.attackId++;

        return true;

    }

    // =====================================
    // ATAQUE GIRATORIO
    // =====================================

    spinAttack() {

        if (
            this.attacking ||
            this.dashing ||
            this.spinCooldown > 0
        ) {

            return false;

        }

        this.attacking = true;

        this.attackTime = 0;

        this.attackDuration = this.spinDuration;

        this.attackType = 'spin';

        this.attackActive = false;

        this.spinStartRotation =
            this.group.rotation.y;

        this.attackId++;

        return true;

    }

    // =====================================
    // DASH INFERNAL
    // =====================================

    dash() {

        if (
            this.dashing ||
            this.attacking ||
            this.dashCooldown > 0
        ) {

            return false;

        }

        this.dashing = true;

        this.dashTime = 0;

        this.dashCooldown =
            this.dashCooldownDuration;

        // Dirección del último movimiento
        this.dashDirection.copy(
            this.direction
        );

        if (this.dashDirection.lengthSq() < 0.001) {

            this.dashDirection.set(
                0,
                0,
                -1
            );

        }

        this.dashDirection.normalize();

        return true;

    }

    // =====================================
    // ACTUALIZACIÓN GENERAL
    // =====================================

    update(deltaTime, keys) {

        let dx = 0;
        let dz = 0;

        // Controles de movimiento
        if (keys['w'] || keys['arrowup']) dz -= 1;

        if (keys['s'] || keys['arrowdown']) dz += 1;

        if (keys['a'] || keys['arrowleft']) dx -= 1;

        if (keys['d'] || keys['arrowright']) dx += 1;

        this.walking =
            (dx !== 0 || dz !== 0) &&
            !this.dashing;

        // =================================
        // ENFRIAMIENTOS
        // =================================

        this.attackCooldown = Math.max(
            0,
            this.attackCooldown - deltaTime
        );

        this.spinCooldown = Math.max(
            0,
            this.spinCooldown - deltaTime
        );

        this.dashCooldown = Math.max(
            0,
            this.dashCooldown - deltaTime
        );

        // =================================
        // DASH
        // =================================

        if (this.dashing) {

            this.dashTime += deltaTime;

            this.group.position.x +=
                this.dashDirection.x *
                this.dashSpeed *
                deltaTime;

            this.group.position.z +=
                this.dashDirection.z *
                this.dashSpeed *
                deltaTime;

            this.walking = false;

            if (
                this.dashTime >=
                this.dashDuration
            ) {

                this.dashing = false;

            }

        }

        // =================================
        // MOVIMIENTO NORMAL
        // =================================

        else if (
            this.walking &&
            !this.attacking
        ) {

            const length = Math.sqrt(
                dx * dx + dz * dz
            );

            dx /= length;
            dz /= length;

            this.group.position.x +=
                dx * this.speed * deltaTime;

            this.group.position.z +=
                dz * this.speed * deltaTime;

            this.direction.set(
                dx,
                0,
                dz
            );

            this.group.rotation.y =
                Math.atan2(-dx, -dz);

            this.walkTime +=
                deltaTime * 11;

        }

        // =================================
        // ACTUALIZAR ATAQUES
        // =================================

        if (this.attacking) {

            this.attackTime += deltaTime;

            const progress = Math.min(
                this.attackTime /
                this.attackDuration,
                1
            );

            const swing = Math.sin(
                progress * Math.PI
            );

            // ---------------------------------
            // ATAQUE NORMAL
            // ---------------------------------

            if (this.attackType === 'normal') {

                this.swordPivot.rotation.x =
                    -0.15 - swing * 2.35;

                this.swordPivot.rotation.z =
                    -0.20 + swing * 0.7;

                this.swordPivot.rotation.y =
                    swing * 0.35;

                this.attackActive =
                    progress > 0.22 &&
                    progress < 0.72;

            }

            // ---------------------------------
            // ATAQUE GIRATORIO
            // ---------------------------------

            else if (
                this.attackType === 'spin'
            ) {

                // Rotación completa
                this.group.rotation.y =
                    this.spinStartRotation +
                    progress * Math.PI * 2;

                // Movimiento de la espada
                this.swordPivot.rotation.x =
                    -0.15 - swing * 1.1;

                this.swordPivot.rotation.z =
                    -0.20 - swing * 0.45;

                this.swordPivot.rotation.y =
                    swing * 0.5;

                // Ventana de impacto
                this.attackActive =
                    progress > 0.12 &&
                    progress < 0.88;

            }

            // =================================
            // FINALIZAR ATAQUE
            // =================================

            if (progress >= 1) {

                this.attacking = false;

                this.attackActive = false;

                if (
                    this.attackType === 'spin'
                ) {

                    this.group.rotation.y =
                        this.spinStartRotation;

                    this.spinCooldown = 1.6;

                } else {

                    this.attackCooldown = 0.25;

                }

                this.attackType = null;

                this.resetSword();

            }

        }

        // =================================
        // ANIMACIONES
        // =================================

        this.animate();

    }

    // =====================================
    // RESTAURAR ESPADA
    // =====================================

    resetSword() {

        this.swordPivot.rotation.set(
            -0.15,
            0,
            -0.20
        );

    }

    // =====================================
    // ANIMACIONES DEL PATO
    // =====================================

    animate() {

        // =================================
        // CAMINAR
        // =================================

        if (
            this.walking &&
            !this.attacking &&
            !this.dashing
        ) {

            const step = this.walkTime;

            // Rebote del cuerpo
            this.body.position.y =
                0.68 +
                Math.abs(Math.sin(step)) * 0.06;

            // Movimiento de cabeza
            this.head.position.y =
                1.22 +
                Math.abs(Math.sin(step)) * 0.035;

            // Patitas alternadas
            this.feet[0].rotation.x =
                Math.sin(step) * 0.65;

            this.feet[1].rotation.x =
                Math.sin(step + Math.PI) * 0.65;

            // Alas
            this.wings[0].rotation.z =
                -0.12 +
                Math.sin(step) * 0.12;

            this.wings[1].rotation.z =
                0.12 -
                Math.sin(step) * 0.12;

            // Balanceo de espada
            this.swordPivot.rotation.z =
                -0.20 +
                Math.sin(step * 0.5) * 0.025;

        }

        // =================================
        // QUIETO
        // =================================

        else if (
            !this.attacking &&
            !this.dashing
        ) {

            const breath = Math.sin(
                performance.now() * 0.002
            ) * 0.018;

            this.body.position.y =
                0.68 + breath;

            this.head.position.y =
                1.22 + breath;

            this.feet.forEach(foot => {

                foot.rotation.x *= 0.8;

            });

        }

        // =================================
        // DASH
        // =================================

        if (this.dashing) {

            // Inclinar el cuerpo hacia delante
            this.body.rotation.x = -0.18;

            this.head.rotation.x = -0.12;

        } else {

            this.body.rotation.x *= 0.8;

            this.head.rotation.x *= 0.8;

        }

    }

}
