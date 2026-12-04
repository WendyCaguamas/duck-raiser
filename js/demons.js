
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ==========================================
// TIPOS DE DEMONIOS
// ==========================================

const DEMON_TYPES = {

    normal: {
        name: 'HELL DEMON',
        health: 1,
        speed: 1.5,
        scale: 1,
        color: 0x85251E,
        size: 0.55
    },

    imp: {
        name: 'HELL IMP',
        health: 1,
        speed: 3.5,
        scale: 0.65,
        color: 0xC73525,
        size: 0.4
    },

    brute: {
        name: 'HELL BRUTE',
        health: 3,
        speed: 0.85,
        scale: 1.65,
        color: 0x54201C,
        size: 0.8
    },

    bomber: {
        name: 'HELL BOMBER',
        health: 1,
        speed: 2.5,
        scale: 1.1,
        color: 0xD94B19,
        size: 0.65
    },

    spitter: {
        name: 'HELL SPITTER',
        health: 2,
        speed: 1.3,
        scale: 1.15,
        color: 0x64852A,
        size: 0.65
    }

};

// ==========================================
// CLASE DEMONIO
// ==========================================

class Demon {

    constructor(scene, x, z, type = 'normal') {

        this.scene = scene;

        this.type = DEMON_TYPES[type] || DEMON_TYPES.normal;
        this.typeId = type;

        this.speed = this.type.speed;
        this.health = this.type.health;
        this.maxHealth = this.health;

        this.alive = true;

        this.group = new THREE.Group();

        this.group.position.set(x, 0, z);

        this.red = new THREE.MeshStandardMaterial({
            color: this.type.color,
            roughness: 0.8,
            emissive: type === 'bomber' ? 0x481000 : 0x000000
        });

        this.dark = new THREE.MeshStandardMaterial({
            color: 0x251817,
            roughness: 1
        });

        this.eye = new THREE.MeshBasicMaterial({
            color: type === 'spitter' ? 0xB8FF32 : 0xFFB329
        });

        this.arms = [];
        this.legs = [];

        this.walkTime = Math.random() * 10;

        // Bomber
        this.fuse = 0;
        this.fuseDuration = 1.15;

        // Spitter
        this.shootCooldown = 1 + Math.random() * 2;

        this.createModel();

        this.group.scale.setScalar(this.type.scale);

        scene.add(this.group);

        this.lastAttackId = -1;

    }

    // ======================================
    // MODELO 3D
    // ======================================

    createModel() {

        // Cuerpo
        const body = new THREE.Mesh(
            new THREE.SphereGeometry(
                this.type.size,
                20,
                16
            ),
            this.red
        );

        body.position.y = 0.75;
        body.scale.set(0.9, 1.1, 0.8);
        body.castShadow = true;

        this.group.add(body);
        this.body = body;

        // Cabeza
        const head = new THREE.Mesh(
            new THREE.SphereGeometry(0.34, 16, 16),
            this.red
        );

        head.position.set(0, 1.45, -0.1);

        this.group.add(head);

        // Cuernos
        for (const side of [-1, 1]) {

            const horn = new THREE.Mesh(
                new THREE.ConeGeometry(0.13, 0.55, 6),
                this.dark
            );

            horn.position.set(
                side * 0.25,
                1.85,
                -0.08
            );

            horn.rotation.z = side * -0.3;

            this.group.add(horn);

        }

        // Ojos
        for (const side of [-1, 1]) {

            const eye = new THREE.Mesh(
                new THREE.SphereGeometry(0.065, 12, 12),
                this.eye
            );

            eye.position.set(
                side * 0.15,
                1.5,
                -0.405
            );

            this.group.add(eye);

        }

        // Brazos
        for (const side of [-1, 1]) {

            const arm = new THREE.Mesh(
                new THREE.CapsuleGeometry(
                    0.12,
                    0.48,
                    4,
                    8
                ),
                this.red
            );

            arm.position.set(
                side * 0.55,
                0.85,
                -0.05
            );

            arm.rotation.z = side * -0.5;

            this.group.add(arm);
            this.arms.push(arm);

        }

        // Piernas
        for (const side of [-1, 1]) {

            const leg = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.10,
                    0.13,
                    0.45,
                    8
                ),
                this.dark
            );

            leg.position.set(
                side * 0.2,
                0.25,
                0
            );

            this.group.add(leg);
            this.legs.push(leg);

        }

        // Núcleo brillante del Bomber
        if (this.typeId === 'bomber') {

            const core = new THREE.Mesh(
                new THREE.SphereGeometry(0.25, 16, 12),
                new THREE.MeshBasicMaterial({
                    color: 0xFF5500
                })
            );

            core.position.set(0, 0.85, -0.42);

            this.group.add(core);

            this.core = core;

        }

        // Boca del Spitter
        if (this.typeId === 'spitter') {

            const mouth = new THREE.Mesh(
                new THREE.SphereGeometry(0.17, 12, 10),
                new THREE.MeshBasicMaterial({
                    color: 0xB8FF32
                })
            );

            mouth.scale.set(1, 0.6, 0.7);
            mouth.position.set(0, 1.25, -0.40);

            this.group.add(mouth);

        }

    }

    // ======================================
    // MOVIMIENTO
    // ======================================

    update(deltaTime, target) {

        if (!this.alive) return null;

        const dx = target.x - this.group.position.x;
        const dz = target.z - this.group.position.z;

        const distance = Math.sqrt(dx * dx + dz * dz);

        // HELL BOMBER
        if (this.typeId === 'bomber') {

            if (this.fuse > 0) {

                this.fuse -= deltaTime;

                const flash = Math.sin(
                    performance.now() * 0.025
                );

                this.red.emissiveIntensity =
                    flash > 0 ? 2.5 : 0.2;

                this.group.scale.setScalar(
                    this.type.scale *
                    (1 + Math.max(0, flash) * 0.08)
                );

                if (this.core) {

                    this.core.scale.setScalar(
                        1 + Math.max(0, flash) * 0.5
                    );

                }

                if (this.fuse <= 0) {
                    return 'explode';
                }

                return null;

            }

            if (distance < 2.6) {

                this.fuse = this.fuseDuration;

                return null;

            }

        }

        // HELL SPITTER
        if (this.typeId === 'spitter') {

            this.shootCooldown = Math.max(
                0,
                this.shootCooldown - deltaTime
            );

            if (distance > 11) {

                this.moveTowards(dx, dz, deltaTime);

            } else if (distance < 7) {

                this.moveTowards(-dx, -dz, deltaTime);

            }

            this.group.rotation.y = Math.atan2(-dx, -dz);

            if (
                distance < 19 &&
                distance > 2 &&
                this.shootCooldown <= 0
            ) {

                this.shootCooldown = 3;

                return 'shoot';

            }

            this.animate();

            return null;

        }

        // DEMONIOS NORMALES Y BOMBER
        if (distance > 1.35) {

            this.moveTowards(dx, dz, deltaTime);

        }

        this.group.rotation.y = Math.atan2(-dx, -dz);

        this.animate();

        return null;

    }

    // ======================================
    // MOVERSE HACIA UN OBJETIVO
    // ======================================

    moveTowards(dx, dz, deltaTime) {

        const distance = Math.sqrt(dx * dx + dz * dz);

        if (distance < 0.001) return;

        this.group.position.x +=
            (dx / distance) * this.speed * deltaTime;

        this.group.position.z +=
            (dz / distance) * this.speed * deltaTime;

        this.walkTime += deltaTime * 7;

    }

    // ======================================
    // ANIMACIÓN
    // ======================================

    animate() {

        const t = this.walkTime;

        this.group.position.y =
            Math.abs(Math.sin(t)) * 0.06;

        this.arms[0].rotation.z =
            -0.5 + Math.sin(t) * 0.15;

        this.arms[1].rotation.z =
            0.5 - Math.sin(t) * 0.15;

        this.legs[0].rotation.x =
            Math.sin(t) * 0.3;

        this.legs[1].rotation.x =
            Math.sin(t + Math.PI) * 0.3;

        if (this.core) {

            this.core.scale.y =
                1 + Math.sin(performance.now() * 0.006) * 0.12;

        }

    }

    // ======================================
    // RECIBIR DAÑO
    // ======================================

    takeDamage() {

        if (!this.alive) return false;

        this.health--;

        this.group.scale.multiplyScalar(0.94);

        return this.health <= 0;

    }

    // ======================================
    // MUERTE
    // ======================================

    destroy() {

        this.alive = false;

        this.scene.remove(this.group);

    }

}

// ==========================================
// GESTOR DE DEMONIOS
// ==========================================

export class DemonManager {

    constructor(scene) {

        this.scene = scene;

        this.demons = [];

        this.kills = 0;

        this.damageCooldown = 0;

        this.bloodParticles = [];
        this.bloodStains = [];

        // Progresión
        this.elapsedTime = 0;
        this.spawnTimer = 0;
        this.spawnInterval = 8;
        this.maxEnemies = 18;

        // Proyectiles
        this.projectiles = [];

        this.projectileGeometry =
            new THREE.SphereGeometry(0.22, 12, 12);

        this.projectileMaterial =
            new THREE.MeshStandardMaterial({
                color: 0xB8FF20,
                emissive: 0x7DFF00,
                emissiveIntensity: 2,
                roughness: 0.3
            });

        // Efectos de explosión
        this.explosionEffects = [];

        this.explosionMaterials = [
            new THREE.MeshBasicMaterial({
                color: 0xFF3300
            }),
            new THREE.MeshBasicMaterial({
                color: 0xFF9900
            }),
            new THREE.MeshBasicMaterial({
                color: 0xFFD43B
            })
        ];

        this.createBloodMaterials();

        this.spawnInitialDemons();

    }

    // ======================================
    // MATERIALES DE SANGRE
    // ======================================

    createBloodMaterials() {

        this.bloodMaterials = [

            new THREE.MeshBasicMaterial({
                color: 0xA60016
            }),

            new THREE.MeshBasicMaterial({
                color: 0xD00020
            }),

            new THREE.MeshBasicMaterial({
                color: 0x68000B
            })

        ];

        this.stainMaterial = new THREE.MeshBasicMaterial({
            color: 0x65000C,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
        });

    }

    // ======================================
    // GENERAR DEMONIOS INICIALES
    // ======================================

    spawnInitialDemons() {

        const positions = [
            [8, -12],
            [-10, -15],
            [15, 10],
            [-16, 12],
            [22, -5],
            [-22, -20],
            [12, 24],
            [-12, 27]
        ];

        positions.forEach((pos, index) => {

            let type = 'normal';

            if (index === 2 || index === 5) {
                type = 'imp';
            }

            if (index === 6 || index === 7) {
                type = 'brute';
            }

            this.spawn(pos[0], pos[1], type);

        });

    }

    // ======================================
    // GENERAR DEMONIO
    // ======================================

    spawn(x, z, type = 'normal') {

        const demon = new Demon(
            this.scene,
            x,
            z,
            type
        );

        this.demons.push(demon);

        return demon;

    }

    // ======================================
    // APARICIÓN PROGRESIVA
    // ======================================

    spawnProgressive(duck) {

        if (this.demons.length >= this.maxEnemies) {
            return;
        }

        const angle = Math.random() * Math.PI * 2;

        const distance = 18 + Math.random() * 10;

        const x =
            duck.group.position.x + Math.cos(angle) * distance;

        const z =
            duck.group.position.z + Math.sin(angle) * distance;

        const roll = Math.random();

        let type = 'normal';

        if (this.elapsedTime > 30) {

            if (roll < 0.18) {
                type = 'imp';
            } else if (roll < 0.32) {
                type = 'bomber';
            } else if (roll < 0.43) {
                type = 'spitter';
            }

        }

        if (this.elapsedTime > 90) {

            if (roll < 0.20) {
                type = 'imp';
            } else if (roll < 0.38) {
                type = 'bomber';
            } else if (roll < 0.55) {
                type = 'spitter';
            } else if (roll < 0.68) {
                type = 'brute';
            }

        }

        this.spawn(x, z, type);

    }

    // ======================================
    // EXPLOSIÓN DEL BOMBER
    // ======================================

    explode(demon, duck) {

        const position = demon.group.position.clone();

        const distance = position.distanceTo(
            duck.group.position
        );

        const explosionRadius = 5.5;

        // Efecto visual
        const sphere = new THREE.Mesh(
            new THREE.SphereGeometry(1, 20, 16),
            new THREE.MeshBasicMaterial({
                color: 0xFF5500,
                transparent: true,
                opacity: 0.65,
                wireframe: true
            })
        );

        sphere.position.copy(position);
        sphere.position.y = 1;

        this.scene.add(sphere);

        this.explosionEffects.push({
            mesh: sphere,
            life: 0.45,
            maxLife: 0.45
        });

        // Partículas
        for (let i = 0; i < 24; i++) {

            const particle = new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.12 + Math.random() * 0.15,
                    8,
                    8
                ),
                this.explosionMaterials[
                    Math.floor(Math.random() * 3)
                ]
            );

            particle.position.copy(position);

            particle.position.y += 0.5 + Math.random();

            this.scene.add(particle);

            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 9,
                Math.random() * 7,
                (Math.random() - 0.5) * 9
            );

            this.explosionEffects.push({
                mesh: particle,
                velocity,
                life: 0.65,
                maxLife: 0.65
            });

        }

        // Daño al pato
        if (distance < explosionRadius) {

            if (this.damageCooldown <= 0) {
                this.damageCooldown = 0.8;

                demon.destroy();

                return true;
            }

        }

        demon.destroy();

        return false;

    }

    // ======================================
    // DISPARAR LAVA
    // ======================================

    shootLava(demon, duck) {

        const projectile = new THREE.Mesh(
            this.projectileGeometry,
            this.projectileMaterial
        );

        projectile.position.copy(
            demon.group.position
        );

        projectile.position.y += 1.2;

        const direction = new THREE.Vector3(
            duck.group.position.x - projectile.position.x,
            0.2,
            duck.group.position.z - projectile.position.z
        ).normalize();

        this.scene.add(projectile);

        this.projectiles.push({

            mesh: projectile,

            velocity: direction.multiplyScalar(9),

            life: 3.5,

            damage: 10

        });

    }

    // ======================================
    // ACTUALIZAR PROYECTILES
    // ======================================

    updateProjectiles(deltaTime, duck) {

        let damage = false;

        for (
            let i = this.projectiles.length - 1;
            i >= 0;
            i--
        ) {

            const projectile = this.projectiles[i];

            projectile.life -= deltaTime;

            projectile.mesh.position.addScaledVector(
                projectile.velocity,
                deltaTime
            );

            // Rotación visual
            projectile.mesh.rotation.x += deltaTime * 5;
            projectile.mesh.rotation.z += deltaTime * 4;

            const distance =
                projectile.mesh.position.distanceTo(
                    duck.group.position.clone().add(
                        new THREE.Vector3(0, 0.8, 0)
                    )
                );

            // Impacto
            if (distance < 0.9) {

                if (this.damageCooldown <= 0) {

                    damage = true;

                    this.damageCooldown = 0.8;

                }

                this.scene.remove(projectile.mesh);

                this.projectiles.splice(i, 1);

                continue;

            }

            // Desaparición
            if (projectile.life <= 0) {

                this.scene.remove(projectile.mesh);

                this.projectiles.splice(i, 1);

            }

        }

        return damage;

    }

    // ======================================
    // EFECTOS DE EXPLOSIÓN
    // ======================================

    updateExplosionEffects(deltaTime) {

        for (
            let i = this.explosionEffects.length - 1;
            i >= 0;
            i--
        ) {

            const effect = this.explosionEffects[i];

            effect.life -= deltaTime;

            const progress =
                1 - effect.life / effect.maxLife;

            if (effect.velocity) {

                effect.velocity.y -= 12 * deltaTime;

                effect.mesh.position.addScaledVector(
                    effect.velocity,
                    deltaTime
                );

            } else {

                effect.mesh.scale.setScalar(
                    1 + progress * 6
                );

                effect.mesh.material.opacity =
                    0.65 * (1 - progress);

            }

            if (effect.life <= 0) {

                this.scene.remove(effect.mesh);

                this.explosionEffects.splice(i, 1);

            }

        }

    }

    // ======================================
    // EFECTO DE SANGRE
    // ======================================

    createBloodBurst(position, amount = 18) {

        for (let i = 0; i < amount; i++) {

            const material = this.bloodMaterials[
                Math.floor(
                    Math.random() * this.bloodMaterials.length
                )
            ];

            const particle = new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.045 + Math.random() * 0.065,
                    6,
                    6
                ),
                material
            );

            particle.position.copy(position);

            particle.position.y +=
                0.5 + Math.random() * 1.2;

            const velocity = new THREE.Vector3(
                (Math.random() - 0.5) * 7,
                2 + Math.random() * 5,
                (Math.random() - 0.5) * 7
            );

            this.scene.add(particle);

            this.bloodParticles.push({

                mesh: particle,

                velocity,

                life: 0.65 + Math.random() * 0.65

            });

        }

    }

    // ======================================
    // MANCHAS DE SANGRE
    // ======================================

    createBloodStain(position) {

        const stain = new THREE.Mesh(
            new THREE.CircleGeometry(
                0.45 + Math.random() * 0.45,
                16
            ),
            this.stainMaterial
        );

        stain.rotation.x = -Math.PI / 2;

        stain.position.set(
            position.x,
            0.015,
            position.z
        );

        stain.scale.set(
            1 + Math.random(),
            0.6 + Math.random() * 0.5,
            1
        );

        this.scene.add(stain);

        this.bloodStains.push(stain);

        if (this.bloodStains.length > 35) {

            const oldStain = this.bloodStains.shift();

            this.scene.remove(oldStain);

        }

    }

    // ======================================
    // ACTUALIZAR PARTÍCULAS DE SANGRE
    // ======================================

    updateBlood(deltaTime) {

        for (
            let i = this.bloodParticles.length - 1;
            i >= 0;
            i--
        ) {

            const particle = this.bloodParticles[i];

            particle.life -= deltaTime;

            particle.velocity.y -= 12 * deltaTime;

            particle.mesh.position.addScaledVector(
                particle.velocity,
                deltaTime
            );

            if (particle.mesh.position.y < 0.06) {

                particle.mesh.position.y = 0.06;

                particle.velocity.y *= -0.22;

                particle.velocity.x *= 0.65;
                particle.velocity.z *= 0.65;

            }

            if (particle.life <= 0) {

                this.scene.remove(particle.mesh);

                this.bloodParticles.splice(i, 1);

            }

        }

    }

    // ======================================
    // ACTUALIZAR DEMONIOS
    // ======================================

    update(deltaTime, duck) {

        let damage = false;

        // Tiempo de partida
        this.elapsedTime += deltaTime;

        // Dificultad progresiva
        this.spawnTimer += deltaTime;

        this.spawnInterval = Math.max(
            2.5,
            8 - this.elapsedTime * 0.015
        );

        this.maxEnemies = Math.min(
            35,
            18 + Math.floor(this.elapsedTime / 45)
        );

        if (this.spawnTimer >= this.spawnInterval) {

            this.spawnTimer = 0;

            this.spawnProgressive(duck);

        }

        // Enfriamiento del daño
        this.damageCooldown = Math.max(
            0,
            this.damageCooldown - deltaTime
        );

        this.updateBlood(deltaTime);

        this.updateExplosionEffects(deltaTime);

        // ==================================
        // ACTUALIZAR ENEMIGOS
        // ==================================

        for (
            let i = this.demons.length - 1;
            i >= 0;
            i--
        ) {

            const demon = this.demons[i];

            if (!demon.alive) continue;

            const action = demon.update(
                deltaTime,
                duck.group.position
            );

            // HELL BOMBER
            if (action === 'explode') {

                if (this.explode(demon, duck)) {
                    damage = true;
                }

                this.demons.splice(i, 1);

                continue;

            }

            // HELL SPITTER
            if (action === 'shoot') {

                this.shootLava(demon, duck);

            }

            const distance =
                demon.group.position.distanceTo(
                    duck.group.position
                );

            // ==================================
            // ESPADA DEL PATO
            // ==================================

            if (
                duck.attackActive &&
                demon.lastAttackId !== duck.attackId &&
                distance < 2.65 * demon.type.scale
            ) {

                demon.lastAttackId = duck.attackId;

                this.createBloodBurst(
                    demon.group.position.clone(),
                    demon.health > 1 ? 12 : 20
                );

                const dead = demon.takeDamage();

                if (dead) {

                    const deathPosition =
                        demon.group.position.clone();

                    this.createBloodBurst(
                        deathPosition,
                        32
                    );

                    this.createBloodStain(
                        deathPosition
                    );

                    demon.destroy();

                    this.demons.splice(i, 1);

                    this.kills++;

                }

                continue;

            }

            // ==================================
            // DAÑO POR CONTACTO
            // ==================================

            if (
                distance < 1.25 * demon.type.scale &&
                this.damageCooldown <= 0
            ) {

                damage = true;

                this.damageCooldown = 0.8;

            }

        }

        // ==================================
        // PROYECTILES
        // ==================================

        if (
            this.updateProjectiles(
                deltaTime,
                duck
            )
        ) {

            damage = true;

        }

        return damage;

    }

}
