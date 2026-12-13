
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js';

const container = document.getElementById('christmas-tree');

if (container) {
    // ===== SCENE, CAMERA & RENDERER =====
    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(
        40,
        container.clientWidth / Math.max(container.clientHeight, 1),
        0.1,
        100
    );

    camera.position.set(6, 4, 8);
    camera.lookAt(0, 2, 0);

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true
    });

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x000000, 0);

    container.appendChild(renderer.domElement);
    renderer.domElement.style.cursor = 'pointer';

    // ===== LIGHTING =====
    scene.add(new THREE.AmbientLight(0xffffff, 1.8));

    const warmLight = new THREE.PointLight(0xffd47a, 100);
    warmLight.position.set(3, 6, 4);
    scene.add(warmLight);

    const greenLight = new THREE.PointLight(0x1effa0, 35);
    greenLight.position.set(-3, 3, -3);
    scene.add(greenLight);

    // ===== CHRISTMAS TREE =====
    const tree = new THREE.Group();
    scene.add(tree);

    const greenMaterial = new THREE.MeshStandardMaterial({
        color: 0x08733b,
        roughness: 0.85
    });

    // Các tầng lá thông
    for (let i = 0; i < 5; i++) {
        const radius = 1.65 - i * 0.27;

        const cone = new THREE.Mesh(
            new THREE.ConeGeometry(radius, 1.55, 48),
            greenMaterial
        );

        cone.position.y = 0.65 + i * 0.72;
        tree.add(cone);
    }

    // Thân cây
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.22, 0.8, 16),
        new THREE.MeshStandardMaterial({
            color: 0x754321
        })
    );

    trunk.position.y = -0.15;
    tree.add(trunk);

    // ===== STAR =====
    const starShape = new THREE.Shape();

    for (let i = 0; i < 10; i++) {
        const angle = Math.PI / 2 + i * Math.PI / 5;
        const radius = i % 2 === 0 ? 0.38 : 0.17;

        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;

        if (i === 0) {
            starShape.moveTo(x, y);
        } else {
            starShape.lineTo(x, y);
        }
    }

    starShape.closePath();

    const starMaterial = new THREE.MeshStandardMaterial({
        color: 0xffd34e,
        emissive: 0xffa500,
        emissiveIntensity: 1.5,
        metalness: 0.6
    });

    const star = new THREE.Mesh(
        new THREE.ExtrudeGeometry(starShape, {
            depth: 0.08,
            bevelEnabled: true,
            bevelThickness: 0.03,
            bevelSize: 0.02,
            bevelSegments: 2
        }),
        starMaterial
    );

    star.position.y = 4.4;
    tree.add(star);

    // ===== COLORFUL BAUBLES =====
    const ornamentColors = [
        0xff243d,
        0xffd700,
        0x258cff,
        0xff78bd,
        0xffffff
    ];

    for (let i = 0; i < 45; i++) {
        const y = Math.random() * 4 + 0.2;
        const radius = 1.55 * (1 - y / 5.2);
        const angle = Math.random() * Math.PI * 2;
        const color = ornamentColors[i % ornamentColors.length];

        const ball = new THREE.Mesh(
            new THREE.SphereGeometry(0.075, 16, 16),
            new THREE.MeshStandardMaterial({
                color: color,
                emissive: color,
                emissiveIntensity: 0.35,
                metalness: 0.5
            })
        );

        ball.position.set(
            Math.cos(angle) * radius,
            y,
            Math.sin(angle) * radius
        );

        tree.add(ball);
    }

    // ===== GOLDEN GARLAND =====
    const garlandPoints = [];

    for (let i = 0; i <= 400; i++) {
        const t = i / 400;
        const y = 0.15 + t * 4.15;
        const radius = 1.58 * (1 - y / 5.2) + 0.03;
        const angle = t * Math.PI * 10;

        garlandPoints.push(
            new THREE.Vector3(
                Math.cos(angle) * radius,
                y,
                Math.sin(angle) * radius
            )
        );
    }

    const garland = new THREE.Mesh(
        new THREE.TubeGeometry(
            new THREE.CatmullRomCurve3(garlandPoints),
            400,
            0.022,
            8,
            false
        ),
        new THREE.MeshStandardMaterial({
            color: 0xffd15a,
            emissive: 0xffa500,
            emissiveIntensity: 0.5,
            metalness: 0.7
        })
    );

    tree.add(garland);

    // ===== FALLING SNOW =====
    const snowCount = 500;
    const snowPositions = new Float32Array(snowCount * 3);

    for (let i = 0; i < snowCount; i++) {
        snowPositions[i * 3] = (Math.random() - 0.5) * 9;
        snowPositions[i * 3 + 1] = Math.random() * 8;
        snowPositions[i * 3 + 2] = (Math.random() - 0.5) * 9;
    }

    const snowGeometry = new THREE.BufferGeometry();

    snowGeometry.setAttribute(
        'position',
        new THREE.BufferAttribute(snowPositions, 3)
    );

    const snow = new THREE.Points(
        snowGeometry,
        new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.035,
            transparent: true,
            opacity: 0.8,
            depthWrite: false
        })
    );

    scene.add(snow);

    // ===== CLICK EFFECT: SPARKLE BURST =====
    const sparkleColors = [
        0xffd700,
        0xffffff,
        0xff78bd,
        0x8feaff
    ];

    const activeSparkles = [];

    function createSparkleBurst(position) {
        const sparkleCount = 28;

        for (let i = 0; i < sparkleCount; i++) {
            const color = sparkleColors[i % sparkleColors.length];

            const sparkle = new THREE.Mesh(
                new THREE.SphereGeometry(
                    0.035 + Math.random() * 0.025,
                    8,
                    8
                ),
                new THREE.MeshBasicMaterial({
                    color: color,
                    transparent: true,
                    opacity: 1
                })
            );

            sparkle.position.copy(position);

            const direction = new THREE.Vector3(
                (Math.random() - 0.5) * 2,
                (Math.random() - 0.15) * 2,
                (Math.random() - 0.5) * 2
            ).normalize();

            scene.add(sparkle);

            activeSparkles.push({
                mesh: sparkle,
                velocity: direction.multiplyScalar(
                    1.2 + Math.random() * 1.8
                ),
                life: 1
            });
        }
    }

    // ===== CLICK / TAP INTERACTION =====
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    let spinBoost = 0;
    let starGlow = 0;

    function handleTreeClick(event) {
        const rect = renderer.domElement.getBoundingClientRect();

        pointer.x =
            ((event.clientX - rect.left) / rect.width) * 2 - 1;

        pointer.y =
            -((event.clientY - rect.top) / rect.height) * 2 + 1;

        raycaster.setFromCamera(pointer, camera);

        const hit = raycaster.intersectObjects(
            tree.children,
            true
        );

        if (hit.length > 0) {
            // Tăng tốc độ xoay
            spinBoost = 2.8;

            // Làm ngôi sao phát sáng
            starGlow = 1;

            // Tạo hiệu ứng hạt sáng
            createSparkleBurst(hit[0].point);
        }
    }

    renderer.domElement.addEventListener(
        'pointerdown',
        handleTreeClick
    );

    // ===== ANIMATION =====
    const clock = new THREE.Clock();

    function animate() {
        requestAnimationFrame(animate);

        const delta = Math.min(clock.getDelta(), 0.05);
        const time = clock.elapsedTime;

        // Cây tự xoay và tăng tốc khi được nhấn
        tree.rotation.y += delta * (0.45 + spinBoost);

        spinBoost = Math.max(
            0,
            spinBoost - delta * 1.8
        );

        // Ngôi sao nhấp nháy và phát sáng
        const pulse = 1 + Math.sin(time * 3) * 0.08;

        star.scale.setScalar(
            pulse + starGlow * 0.25
        );

        star.material.emissiveIntensity =
            1.5 + starGlow * 2;

        starGlow = Math.max(
            0,
            starGlow - delta * 1.5
        );

        // Tuyết rơi
        const positions =
            snow.geometry.attributes.position.array;

        for (let i = 0; i < snowCount; i++) {
            positions[i * 3 + 1] -= delta * 0.8;

            if (positions[i * 3 + 1] < -1) {
                positions[i * 3 + 1] = 7;
                positions[i * 3] =
                    (Math.random() - 0.5) * 9;

                positions[i * 3 + 2] =
                    (Math.random() - 0.5) * 9;
            }
        }

        snow.geometry.attributes.position.needsUpdate = true;

        // Cập nhật các hạt sáng
        for (let i = activeSparkles.length - 1; i >= 0; i--) {
            const item = activeSparkles[i];

            item.mesh.position.addScaledVector(
                item.velocity,
                delta
            );

            item.velocity.y -= delta * 0.5;
            item.life -= delta * 1.1;

            item.mesh.material.opacity = Math.max(
                0,
                item.life
            );

            if (item.life <= 0) {
                scene.remove(item.mesh);
                item.mesh.geometry.dispose();
                item.mesh.material.dispose();

                activeSparkles.splice(i, 1);
            }
        }

        renderer.render(scene, camera);
    }

    animate();

    // ===== RESPONSIVE RESIZE =====
    const resizeObserver = new ResizeObserver(() => {
        const width = container.clientWidth;
        const height = container.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();

        renderer.setSize(width, height);
    });

    resizeObserver.observe(container);
}
