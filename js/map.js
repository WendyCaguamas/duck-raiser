import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

export class HellMap {

    constructor(scene) {

        this.scene = scene;
        this.group = new THREE.Group();

        this.size = 100;

        // Colisiones circulares
        this.colliders = [];

        // Piscinas de lava
        this.lavaPools = [];

        // Partículas ambientales
        this.embers = [];

        this.smokeParticles = [];

        this.createMaterials();
        this.createGround();
        this.createPaths();
        this.createLava();
        this.createRocks();
        this.createPillars();
        this.createDeadTrees();
        this.createAtmosphere();

        scene.add(this.group);

    }

    // =====================================
    // MATERIALES
    // =====================================

    createMaterials() {

        this.materials = {

            ground: new THREE.MeshStandardMaterial({
                color: 0x241614,
                roughness: 1
            }),

            ash: new THREE.MeshStandardMaterial({
                color: 0x49302B,
                roughness: 1
            }),

            rock: new THREE.MeshStandardMaterial({
                color: 0x171313,
                roughness: 1
            }),

            rockLight: new THREE.MeshStandardMaterial({
                color: 0x49302B,
                roughness: 1
            }),

            wood: new THREE.MeshStandardMaterial({
                color: 0x321B16,
                roughness: 1
            }),

            lava: new THREE.MeshStandardMaterial({
                color: 0xFF3510,
                emissive: 0xFF2200,
                emissiveIntensity: 3,
                roughness: 0.25
            }),

            lavaDeep: new THREE.MeshStandardMaterial({
                color: 0x601008,
                emissive: 0xA51E0A,
                emissiveIntensity: 1
            }),

            ember: new THREE.MeshBasicMaterial({
                color: 0xFF761C
            })

        };

    }

    // =====================================
    // REGISTRAR COLLIDERS
    // =====================================

    addCollider(x, z, radius) {

        this.colliders.push({
            x,
            z,
            radius
        });

    }

    // =====================================
    // RESOLVER COLISIONES
    // =====================================

    resolveCollision(position, radius = 0.5) {

        // Varias iteraciones para evitar quedar
        // atrapado entre dos obstáculos.

        for (let iteration = 0; iteration < 3; iteration++) {

            for (const collider of this.colliders) {

                const dx = position.x - collider.x;
                const dz = position.z - collider.z;

                const distance = Math.sqrt(
                    dx * dx + dz * dz
                );

                const minDistance =
                    radius + collider.radius;

                if (distance < minDistance) {

                    let nx = 0;
                    let nz = 0;

                    if (distance < 0.0001) {

                        nx = 1;
                        nz = 0;

                    } else {

                        nx = dx / distance;
                        nz = dz / distance;

                    }

                    const push =
                        minDistance - distance;

                    position.x += nx * push;
                    position.z += nz * push;

                }

            }

        }

        return position;

    }

    // =====================================
    // COMPROBAR SI ESTÁ EN LAVA
    // =====================================

    isOnLava(position) {

        for (const pool of this.lavaPools) {

            const dx = position.x - pool.x;
            const dz = position.z - pool.z;

            const normalizedX = dx / pool.radiusX;
            const normalizedZ = dz / pool.radiusZ;

            const distance =
                normalizedX * normalizedX +
                normalizedZ * normalizedZ;

            if (distance < 0.85) {

                return true;

            }

        }

        return false;

    }

    // =====================================
    // TERRENO
    // =====================================

    createGround() {

        const ground = new THREE.Mesh(
            new THREE.PlaneGeometry(
                this.size * 2,
                this.size * 2
            ),
            this.materials.ground
        );

        ground.rotation.x = -Math.PI / 2;
        ground.position.y = -0.1;
        ground.receiveShadow = true;

        this.group.add(ground);

        // Ceniza y pequeñas piedras
        for (let i = 0; i < 350; i++) {

            const rock = new THREE.Mesh(
                new THREE.DodecahedronGeometry(
                    0.08 + Math.random() * 0.12,
                    0
                ),
                this.materials.ash
            );

            rock.position.set(
                (Math.random() - 0.5) * 180,
                0,
                (Math.random() - 0.5) * 180
            );

            rock.rotation.set(
                Math.random(),
                Math.random(),
                Math.random()
            );

            this.group.add(rock);

        }

    }

    // =====================================
    // CAMINOS
    // =====================================

    createPaths() {

        const path = new THREE.Mesh(
            new THREE.PlaneGeometry(13, 120),
            this.materials.ash
        );

        path.rotation.x = -Math.PI / 2;
        path.position.set(0, -0.035, 0);

        this.group.add(path);

        const sidePath = new THREE.Mesh(
            new THREE.PlaneGeometry(55, 9),
            this.materials.ash
        );

        sidePath.rotation.x = -Math.PI / 2;
        sidePath.position.set(-20, -0.03, -15);

        this.group.add(sidePath);

    }

    // =====================================
    // CREAR PISCINA DE LAVA
    // =====================================

    createLavaPool(x, z, radiusX, radiusZ) {

        const pool = new THREE.Group();

        pool.position.set(x, -0.02, z);

        // Base oscura
        const base = new THREE.Mesh(
            new THREE.CircleGeometry(1, 40),
            this.materials.lavaDeep
        );

        base.rotation.x = -Math.PI / 2;

        base.scale.set(
            radiusX * 1.2,
            radiusZ * 1.2,
            1
        );

        pool.add(base);

        // Superficie de lava
        const surface = new THREE.Mesh(
            new THREE.CircleGeometry(1, 40),
            this.materials.lava
        );

        surface.rotation.x = -Math.PI / 2;
        surface.position.y = 0.025;

        surface.scale.set(
            radiusX,
            radiusZ,
            1
        );

        pool.add(surface);

        // Luz roja
        const light = new THREE.PointLight(
            0xFF3515,
            7,
            20
        );

        light.position.set(0, 2, 0);

        pool.add(light);

        this.group.add(pool);

        const data = {
            mesh: pool,
            surface,
            light,
            x,
            z,
            radiusX,
            radiusZ,
            phase: Math.random() * Math.PI * 2
        };

        this.lavaPools.push(data);

        return pool;

    }

    createLava() {

        const positions = [

            [-19, -25, 6, 4],
            [20, -18, 7, 5],
            [-29, 18, 5, 8],
            [28, 25, 7, 4],
            [0, 42, 8, 5],
            [-40, -2, 5, 4],

            [38, -42, 8, 6],
            [-43, 42, 7, 9],
            [5, -48, 9, 5],
            [43, 0, 6, 9],
            [-5, 20, 4, 6]

        ];

        positions.forEach(pos => {

            this.createLavaPool(
                pos[0],
                pos[1],
                pos[2],
                pos[3]
            );

        });

    }

    // =====================================
    // ROCAS
    // =====================================

    createRocks() {

        for (let i = 0; i < 75; i++) {

            const x =
                (Math.random() - 0.5) * 90;

            const z =
                (Math.random() - 0.5) * 90;

            // Evitar zona inicial
            if (
                Math.abs(x) < 7 &&
                Math.abs(z) < 7
            ) {
                continue;
            }

            const size =
                0.5 + Math.random() * 1.4;

            const rock = new THREE.Mesh(
                new THREE.DodecahedronGeometry(
                    size,
                    0
                ),
                Math.random() > 0.5
                    ? this.materials.rock
                    : this.materials.rockLight
            );

            rock.position.set(x, size * 0.4, z);

            rock.rotation.set(
                Math.random(),
                Math.random(),
                Math.random()
            );

            rock.scale.y =
                0.6 + Math.random();

            rock.castShadow = true;
            rock.receiveShadow = true;

            this.group.add(rock);

            this.addCollider(
                x,
                z,
                size * 0.65
            );

        }

    }

    // =====================================
    // COLUMNAS DESTRUIDAS
    // =====================================

    createPillars() {

        const positions = [

            [-18, -12],
            [18, -12],
            [-18, 16],
            [18, 16],
            [-35, -30],
            [35, -30],
            [-35, 30],
            [35, 30]

        ];

        positions.forEach((pos, i) => {

            const pillar = new THREE.Group();

            pillar.position.set(
                pos[0],
                0,
                pos[1]
            );

            const height =
                i % 2 === 0 ? 4 : 2.5;

            const base = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.9,
                    1.1,
                    0.5,
                    8
                ),
                this.materials.rockLight
            );

            base.position.y = 0.25;

            pillar.add(base);

            const column = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.55,
                    0.7,
                    height,
                    8
                ),
                this.materials.rock
            );

            column.position.y =
                height / 2 + 0.5;

            column.rotation.z =
                (Math.random() - 0.5) * 0.12;

            column.castShadow = true;

            pillar.add(column);

            this.group.add(pillar);

            this.addCollider(
                pos[0],
                pos[1],
                1.05
            );

        });

    }

    // =====================================
    // ÁRBOLES MUERTOS
    // =====================================

    createDeadTrees() {

        for (let i = 0; i < 16; i++) {

            const tree = new THREE.Group();

            const x =
                (Math.random() - 0.5) * 85;

            const z =
                (Math.random() - 0.5) * 85;

            if (
                Math.abs(x) < 8 &&
                Math.abs(z) < 8
            ) {
                continue;
            }

            tree.position.set(x, 0, z);

            const trunk = new THREE.Mesh(
                new THREE.CylinderGeometry(
                    0.18,
                    0.35,
                    4,
                    7
                ),
                this.materials.wood
            );

            trunk.position.y = 2;
            trunk.rotation.z = 0.12;

            tree.add(trunk);

            for (let j = 0; j < 3; j++) {

                const branch = new THREE.Mesh(
                    new THREE.CylinderGeometry(
                        0.06,
                        0.13,
                        1.8,
                        6
                    ),
                    this.materials.wood
                );

                branch.position.set(
                    j % 2 === 0 ? 0.55 : -0.55,
                    2.4 + j * 0.4,
                    0
                );

                branch.rotation.z =
                    j % 2 === 0 ? -0.8 : 0.8;

                tree.add(branch);

            }

            trunk.castShadow = true;

            this.group.add(tree);

            this.addCollider(
                x,
                z,
                0.65
            );

        }

    }

    // =====================================
    // ATMÓSFERA INFERNAL
    // =====================================

    createAtmosphere() {

        // Brasas flotantes
        for (let i = 0; i < 100; i++) {

            const ember = new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.035 + Math.random() * 0.055,
                    6,
                    6
                ),
                this.materials.ember
            );

            ember.position.set(
                (Math.random() - 0.5) * 100,
                Math.random() * 9 + 0.5,
                (Math.random() - 0.5) * 100
            );

            this.scene.add(ember);

            this.embers.push({

                mesh: ember,

                speed: 0.4 + Math.random() * 1.2,

                phase: Math.random() * Math.PI * 2

            });

        }

    }

    // =====================================
    // ACTUALIZAR EFECTOS
    // =====================================

    update(time) {

        // Animar lava
        this.lavaPools.forEach((pool, i) => {

            const pulse = Math.sin(
                time * 2 + pool.phase
            ) * 0.08;

            pool.surface.scale.set(
                pool.radiusX + pulse,
                pool.radiusZ + pulse,
                1
            );

            pool.light.intensity =
                6 + Math.sin(time * 3 + i) * 2;

        });

        // Animar brasas
        this.embers.forEach(ember => {

            ember.mesh.position.y +=
                ember.speed * 0.016;

            ember.mesh.position.x +=
                Math.sin(
                    time + ember.phase
                ) * 0.006;

            if (ember.mesh.position.y > 11) {

                ember.mesh.position.y = 0.2;

            }

        });

    }

}
