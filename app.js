/* ============================================
   DEDICATORIA 3D — May-Tec
   Aplicación Principal con Three.js
   Animaciones avanzadas + Efectos inmersivos
   ============================================ */

(function () {
    'use strict';

    // ── Referencias DOM ──
    const introScreen = document.getElementById('intro-screen');
    const nameInput = document.getElementById('name-input');
    const startBtn = document.getElementById('start-btn');
    const canvas = document.getElementById('canvas3d');
    const messageOverlay = document.getElementById('message-overlay');
    const msgLove = document.getElementById('msg-love');
    const restartBtn = document.getElementById('restart-btn');
    const particlesBg = document.getElementById('particles-bg');
    const floatingHearts = document.getElementById('floating-hearts');
    const phaseIndicator = document.getElementById('phase-indicator');
    const phaseFill = document.getElementById('phase-fill');
    const phaseLabel = document.getElementById('phase-label');
    const starsBg = document.getElementById('stars-bg');

    // ── Estado global ──
    let scene, camera, renderer;
    let mouseX = 0, mouseY = 0;
    let targetMouseX = 0, targetMouseY = 0;
    let animationId;
    let currentPhase = 'idle';
    let phaseTime = 0;
    let totalElapsed = 0;
    let userName = '';

    // ── Grupos de la escena 3D ──
    let portalGroup, galaxyGroup, nameGroup, heartGroup, finaleGroup;
    let ambientParticles, nebulaGroup, streaksGroup;

    // ── Configuración ──
    const CONFIG = {
        PORTAL_DURATION: 3.5,
        GALAXY_DURATION: 2.5,
        NAME_DURATION: 4.0,
        HEART_DURATION: 3.5,
        FINALE_DURATION: 5.0,
        GALAXY_PARTICLES: 4000,
        PORTAL_RINGS: 12,
        PORTAL_TUNNEL_PARTICLES: 1200,
        HEART_PARTICLES: 1500,
        NAME_PARTICLES: 2000,
        AMBIENT_PARTICLES: 800,
        NEBULA_PARTICLES: 1500,
        STREAK_COUNT: 200,
    };

    const PHASE_LABELS = {
        portal: 'Abriendo portal...',
        galaxy: 'Entrando al universo...',
        name: 'Escribiendo tu nombre...',
        heart: 'Creando corazón...',
        finale: '💖',
    };

    // ============================================
    //  PARTÍCULAS DECORATIVAS CSS (Intro)
    // ============================================
    function createBgParticles() {
        // Partículas de luz
        for (let i = 0; i < 50; i++) {
            const dot = document.createElement('div');
            dot.className = 'particle-dot';
            dot.style.left = Math.random() * 100 + '%';
            dot.style.animationDuration = (5 + Math.random() * 8) + 's';
            dot.style.animationDelay = Math.random() * 6 + 's';
            const size = 1 + Math.random() * 4;
            dot.style.width = size + 'px';
            dot.style.height = size + 'px';

            // Colores variados
            const colors = [
                `rgba(255, 45, 85, ${0.3 + Math.random() * 0.5})`,
                `rgba(196, 77, 255, ${0.2 + Math.random() * 0.4})`,
                `rgba(255, 107, 157, ${0.3 + Math.random() * 0.4})`,
                `rgba(255, 255, 255, ${0.1 + Math.random() * 0.2})`,
            ];
            dot.style.background = colors[Math.floor(Math.random() * colors.length)];
            dot.style.boxShadow = `0 0 ${4 + Math.random() * 8}px ${dot.style.background}`;
            particlesBg.appendChild(dot);
        }

        // Corazones flotantes
        const heartEmojis = ['💖', '💕', '💗', '❤️', '💜', '🤍', '✨', '💫'];
        for (let i = 0; i < 15; i++) {
            const heart = document.createElement('div');
            heart.className = 'floating-heart';
            heart.textContent = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
            heart.style.left = Math.random() * 100 + '%';
            heart.style.animationDuration = (8 + Math.random() * 12) + 's';
            heart.style.animationDelay = Math.random() * 10 + 's';
            heart.style.fontSize = (10 + Math.random() * 16) + 'px';
            floatingHearts.appendChild(heart);
        }
    }

    // Estrellas para overlay final
    function createStarsBg() {
        for (let i = 0; i < 60; i++) {
            const star = document.createElement('div');
            star.className = 'star-dot';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animationDuration = (1 + Math.random() * 3) + 's';
            star.style.animationDelay = Math.random() * 2 + 's';
            const s = 1 + Math.random() * 2;
            star.style.width = s + 'px';
            star.style.height = s + 'px';
            starsBg.appendChild(star);
        }
    }

    // ============================================
    //  INICIALIZACIÓN THREE.JS
    // ============================================
    function initThree() {
        scene = new THREE.Scene();
        scene.fog = new THREE.FogExp2(0x050008, 0.008);

        camera = new THREE.PerspectiveCamera(
            75,
            window.innerWidth / window.innerHeight,
            0.1,
            2000
        );
        camera.position.set(0, 0, 5);

        renderer = new THREE.WebGLRenderer({
            canvas: canvas,
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance'
        });
        renderer.setSize(window.innerWidth, window.innerHeight);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.setClearColor(0x050008, 1);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;

        // Crear grupos
        portalGroup = new THREE.Group();
        galaxyGroup = new THREE.Group();
        nameGroup = new THREE.Group();
        heartGroup = new THREE.Group();
        finaleGroup = new THREE.Group();
        nebulaGroup = new THREE.Group();
        streaksGroup = new THREE.Group();

        scene.add(portalGroup, galaxyGroup, nameGroup, heartGroup, finaleGroup, nebulaGroup, streaksGroup);

        // Partículas ambientales permanentes
        createAmbientParticles();

        // Luces
        const ambient = new THREE.AmbientLight(0x220011, 0.5);
        scene.add(ambient);
        const pointLight = new THREE.PointLight(0xff2d55, 2, 50);
        pointLight.position.set(0, 0, -30);
        scene.add(pointLight);
        const pointLight2 = new THREE.PointLight(0xc44dff, 1.5, 60);
        pointLight2.position.set(5, 5, -20);
        scene.add(pointLight2);

        window.addEventListener('resize', onResize);
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('touchmove', onTouchMove, { passive: true });
    }

    function onResize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    function onMouseMove(e) {
        targetMouseX = (e.clientX / window.innerWidth - 0.5) * 2;
        targetMouseY = (e.clientY / window.innerHeight - 0.5) * 2;
    }

    function onTouchMove(e) {
        if (e.touches.length > 0) {
            targetMouseX = (e.touches[0].clientX / window.innerWidth - 0.5) * 2;
            targetMouseY = (e.touches[0].clientY / window.innerHeight - 0.5) * 2;
        }
    }

    // ============================================
    //  UTILIDADES
    // ============================================

    function createParticleTexture(glow) {
        const size = 128;
        const c = document.createElement('canvas');
        c.width = c.height = size;
        const ctx = c.getContext('2d');
        const gradient = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
        if (glow) {
            gradient.addColorStop(0, 'rgba(255,255,255,1)');
            gradient.addColorStop(0.1, 'rgba(255,200,220,0.9)');
            gradient.addColorStop(0.4, 'rgba(255,100,150,0.3)');
            gradient.addColorStop(1, 'rgba(255,50,100,0)');
        } else {
            gradient.addColorStop(0, 'rgba(255,255,255,1)');
            gradient.addColorStop(0.2, 'rgba(255,255,255,0.8)');
            gradient.addColorStop(0.5, 'rgba(255,255,255,0.3)');
            gradient.addColorStop(1, 'rgba(255,255,255,0)');
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, size, size);
        return new THREE.CanvasTexture(c);
    }

    function romanticColor() {
        const colors = [
            new THREE.Color(0xff2d55),
            new THREE.Color(0xff6b9d),
            new THREE.Color(0xc44dff),
            new THREE.Color(0xff1a44),
            new THREE.Color(0xff85a2),
            new THREE.Color(0xda70d6),
            new THREE.Color(0xff4081),
            new THREE.Color(0xe040fb),
            new THREE.Color(0xffcdd2), // rosa claro
            new THREE.Color(0xf8bbd0), // rosa pastel
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    function lightColor() {
        const colors = [
            new THREE.Color(0xffffff),
            new THREE.Color(0xffeeff),
            new THREE.Color(0xffe0f0),
            new THREE.Color(0xf0e0ff),
        ];
        return colors[Math.floor(Math.random() * colors.length)];
    }

    function smoothstep(t) {
        return t * t * (3 - 2 * t);
    }

    function easeOutBack(t) {
        const c1 = 1.70158;
        const c3 = c1 + 1;
        return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
    }

    function heartShape(t) {
        const x = 16 * Math.pow(Math.sin(t), 3);
        const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
        return { x: x * 0.1, y: y * 0.1 };
    }

    function getTextPoints(text, count) {
        const c = document.createElement('canvas');
        const w = 1024;
        const h = 400;
        c.width = w;
        c.height = h;
        const ctx = c.getContext('2d');
        ctx.fillStyle = '#000';
        ctx.fillRect(0, 0, w, h);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';

        const fontSize = Math.min(180, 800 / text.length);
        ctx.font = `bold ${fontSize}px Poppins, Arial`;
        ctx.fillText(text, w / 2, h / 2);

        const imageData = ctx.getImageData(0, 0, w, h).data;
        const whitePixels = [];
        const step = 2;

        for (let y = 0; y < h; y += step) {
            for (let x = 0; x < w; x += step) {
                const i = (y * w + x) * 4;
                if (imageData[i] > 128) {
                    whitePixels.push({ x, y });
                }
            }
        }

        const points = [];
        for (let i = 0; i < count && whitePixels.length > 0; i++) {
            const idx = Math.floor(Math.random() * whitePixels.length);
            const p = whitePixels[idx];
            points.push({
                x: (p.x / w - 0.5) * 8,
                y: -(p.y / h - 0.5) * 3.2,
                z: (Math.random() - 0.5) * 0.4
            });
        }

        return points;
    }

    // ============================================
    //  PARTÍCULAS AMBIENTALES (siempre visibles)
    // ============================================
    function createAmbientParticles() {
        const tex = createParticleTexture(false);
        const count = CONFIG.AMBIENT_PARTICLES;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 80;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 80;
            pos[i * 3 + 2] = -Math.random() * 100;

            const c = Math.random() > 0.7 ? romanticColor() : lightColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.08,
            map: tex,
            vertexColors: true,
            transparent: true,
            opacity: 0.6,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        ambientParticles = new THREE.Points(geo, mat);
        scene.add(ambientParticles);
    }

    // ============================================
    //  FASE 1: PORTAL ENERGÉTICO
    // ============================================
    function createPortal() {
        const tex = createParticleTexture(true);
        const texGlow = createParticleTexture(true);

        // Múltiples anillos del portal con diferentes tamaños
        for (let r = 0; r < CONFIG.PORTAL_RINGS; r++) {
            const radius = 1.2 + r * 0.35;
            const count = 100 + r * 30;
            const geo = new THREE.BufferGeometry();
            const positions = new Float32Array(count * 3);
            const colors = new Float32Array(count * 3);

            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2;
                const wobble = Math.sin(angle * 3 + r) * 0.1;
                positions[i * 3] = Math.cos(angle) * (radius + wobble);
                positions[i * 3 + 1] = Math.sin(angle) * (radius + wobble);
                positions[i * 3 + 2] = -r * 2.5;

                const col = r % 2 === 0 ? romanticColor() : lightColor();
                colors[i * 3] = col.r;
                colors[i * 3 + 1] = col.g;
                colors[i * 3 + 2] = col.b;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

            const mat = new THREE.PointsMaterial({
                size: r < 4 ? 0.12 : 0.07,
                map: r < 4 ? texGlow : tex,
                vertexColors: true,
                transparent: true,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });

            const ring = new THREE.Points(geo, mat);
            ring.userData = { radius, baseZ: -r * 2.5, speed: 0.6 + r * 0.12, ring: true };
            portalGroup.add(ring);
        }

        // Partículas del túnel de velocidad
        const tCount = CONFIG.PORTAL_TUNNEL_PARTICLES;
        const tGeo = new THREE.BufferGeometry();
        const tPos = new Float32Array(tCount * 3);
        const tCol = new Float32Array(tCount * 3);
        const tVel = new Float32Array(tCount);

        for (let i = 0; i < tCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r2 = 0.1 + Math.random() * 4;
            tPos[i * 3] = Math.cos(angle) * r2;
            tPos[i * 3 + 1] = Math.sin(angle) * r2;
            tPos[i * 3 + 2] = -Math.random() * 50;

            const col = Math.random() > 0.3 ? romanticColor() : lightColor();
            tCol[i * 3] = col.r;
            tCol[i * 3 + 1] = col.g;
            tCol[i * 3 + 2] = col.b;

            tVel[i] = 0.4 + Math.random() * 1.0;
        }

        tGeo.setAttribute('position', new THREE.BufferAttribute(tPos, 3));
        tGeo.setAttribute('color', new THREE.BufferAttribute(tCol, 3));

        const tMat = new THREE.PointsMaterial({
            size: 0.06,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const tunnel = new THREE.Points(tGeo, tMat);
        tunnel.userData = { velocities: tVel, tunnel: true };
        portalGroup.add(tunnel);

        // Glow central pulsante
        const glowGeo = new THREE.SphereGeometry(0.8, 32, 32);
        const glowMat = new THREE.MeshBasicMaterial({
            color: 0xff2d55,
            transparent: true,
            opacity: 0.2,
        });
        const glow = new THREE.Mesh(glowGeo, glowMat);
        glow.userData = { glow: true };
        portalGroup.add(glow);

        // Segundo glow más grande
        const glow2Geo = new THREE.SphereGeometry(1.5, 32, 32);
        const glow2Mat = new THREE.MeshBasicMaterial({
            color: 0xc44dff,
            transparent: true,
            opacity: 0.08,
        });
        const glow2 = new THREE.Mesh(glow2Geo, glow2Mat);
        glow2.userData = { glow2: true };
        portalGroup.add(glow2);

        // Rayos espirales
        createSpiralRays();
    }

    function createSpiralRays() {
        const tex = createParticleTexture(true);
        const rayCount = 300;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(rayCount * 3);
        const col = new Float32Array(rayCount * 3);

        for (let i = 0; i < rayCount; i++) {
            const t = i / rayCount;
            const angle = t * Math.PI * 8;
            const r = t * 5;
            pos[i * 3] = Math.cos(angle) * r;
            pos[i * 3 + 1] = Math.sin(angle) * r;
            pos[i * 3 + 2] = -t * 15;

            const c = romanticColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.1,
            map: tex,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const spiral = new THREE.Points(geo, mat);
        spiral.userData = { spiral: true };
        portalGroup.add(spiral);
    }

    function updatePortal(dt, elapsed) {
        portalGroup.children.forEach(child => {
            if (child.userData.ring) {
                child.rotation.z += child.userData.speed * dt;
                const pulse = 1 + Math.sin(elapsed * 3 + child.userData.radius) * 0.05;
                child.scale.set(pulse, pulse, 1);
            }

            if (child.userData.tunnel) {
                const pos = child.geometry.attributes.position.array;
                const vel = child.userData.velocities;
                for (let i = 0; i < vel.length; i++) {
                    pos[i * 3 + 2] += vel[i] * dt * 15;
                    if (pos[i * 3 + 2] > 5) pos[i * 3 + 2] = -50;
                }
                child.geometry.attributes.position.needsUpdate = true;
            }

            if (child.userData.glow) {
                const s = 1 + Math.sin(elapsed * 6) * 0.4;
                child.scale.set(s, s, s);
                child.material.opacity = 0.15 + Math.sin(elapsed * 4) * 0.1;
            }

            if (child.userData.glow2) {
                const s = 1.2 + Math.sin(elapsed * 3) * 0.3;
                child.scale.set(s, s, s);
                child.material.opacity = 0.05 + Math.sin(elapsed * 2) * 0.03;
            }

            if (child.userData.spiral) {
                child.rotation.z += dt * 0.8;
            }
        });

        // Absorción de cámara
        const progress = Math.min(phaseTime / CONFIG.PORTAL_DURATION, 1);
        const eased = smoothstep(progress);
        camera.position.z = 5 - eased * 45;
        camera.fov = 75 + eased * 40;
        camera.updateProjectionMatrix();

        // Vibración al inicio
        if (progress < 0.3) {
            const shake = (1 - progress / 0.3) * 0.05;
            camera.position.x += (Math.random() - 0.5) * shake;
            camera.position.y += (Math.random() - 0.5) * shake;
        }
    }

    // ============================================
    //  FASE 2: GALAXIA ROMÁNTICA + NEBULOSA
    // ============================================
    function createGalaxy() {
        const tex = createParticleTexture(false);
        const texGlow = createParticleTexture(true);
        const count = CONFIG.GALAXY_PARTICLES;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const arm = Math.floor(Math.random() * 4);
            const armAngle = (arm / 4) * Math.PI * 2;
            const dist = Math.pow(Math.random(), 0.5) * 12;
            const spiral = dist * 0.4;
            const angle = armAngle + spiral + (Math.random() - 0.5) * 0.6;

            pos[i * 3] = Math.cos(angle) * dist;
            pos[i * 3 + 1] = (Math.random() - 0.5) * (1.5 - dist * 0.05);
            pos[i * 3 + 2] = Math.sin(angle) * dist - 45;

            const c = Math.random() > 0.2 ? romanticColor() : lightColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.1,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const galaxy = new THREE.Points(geo, mat);
        galaxy.userData = { galaxyStars: true };
        galaxyGroup.add(galaxy);

        // Nebulosa — nubes de partículas grandes
        createNebula();

        // Estrellas distantes brillantes
        createDistantStars();
    }

    function createNebula() {
        const tex = createParticleTexture(true);
        const count = CONFIG.NEBULA_PARTICLES;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 30;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 20;
            pos[i * 3 + 2] = -30 - Math.random() * 40;

            const colors = [
                new THREE.Color(0x330011),
                new THREE.Color(0x1a0033),
                new THREE.Color(0x440022),
                new THREE.Color(0x220044),
                new THREE.Color(0x110022),
            ];
            const c = colors[Math.floor(Math.random() * colors.length)];
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.8,
            map: tex,
            vertexColors: true,
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const nebula = new THREE.Points(geo, mat);
        nebula.userData = { nebula: true };
        nebulaGroup.add(nebula);
    }

    function createDistantStars() {
        const tex = createParticleTexture(true);
        const count = 300;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 60;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 60;
            pos[i * 3 + 2] = -50 - Math.random() * 50;

            const c = lightColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.2,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const stars = new THREE.Points(geo, mat);
        stars.userData = { distantStars: true };
        galaxyGroup.add(stars);
    }

    function updateGalaxy(dt, elapsed) {
        galaxyGroup.children.forEach(child => {
            if (child.userData.galaxyStars) {
                child.rotation.y += dt * 0.08;
            }
            if (child.userData.distantStars) {
                child.rotation.y -= dt * 0.02;
                child.material.opacity = 0.5 + Math.sin(elapsed * 0.5) * 0.2;
            }
        });

        nebulaGroup.children.forEach(child => {
            if (child.userData.nebula) {
                child.rotation.y += dt * 0.015;
                child.rotation.x += dt * 0.008;
            }
        });

        const progress = Math.min(phaseTime / CONFIG.GALAXY_DURATION, 1);
        const eased = smoothstep(progress);
        galaxyGroup.rotation.x = eased * 0.2;
    }

    // ============================================
    //  FASE 3: NOMBRE 3D CON PARTÍCULAS
    // ============================================
    function createNameParticles() {
        const textPoints = getTextPoints(userName, CONFIG.NAME_PARTICLES);
        const tex = createParticleTexture(true);
        const count = textPoints.length;
        if (count === 0) return;

        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const targets = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);
        const delays = new Float32Array(count);

        for (let i = 0; i < count; i++) {
            // Posición inicial: dispersas en espiral
            const angle = Math.random() * Math.PI * 2;
            const r = 4 + Math.random() * 8;
            positions[i * 3] = Math.cos(angle) * r;
            positions[i * 3 + 1] = Math.sin(angle) * r;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 45;

            // Posición objetivo
            targets[i * 3] = textPoints[i].x;
            targets[i * 3 + 1] = textPoints[i].y;
            targets[i * 3 + 2] = textPoints[i].z - 45;

            const col = Math.random() > 0.3 ? romanticColor() : lightColor();
            colors[i * 3] = col.r;
            colors[i * 3 + 1] = col.g;
            colors[i * 3 + 2] = col.b;

            delays[i] = Math.random() * 0.5;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.07,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const namePoints = new THREE.Points(geo, mat);
        namePoints.userData = { targets, delays, namePoints: true };
        nameGroup.add(namePoints);

        // Aureola brillante detrás del texto
        createNameGlow();
    }

    function createNameGlow() {
        const tex = createParticleTexture(true);
        const count = 200;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = 2 + Math.random() * 3;
            pos[i * 3] = Math.cos(angle) * r;
            pos[i * 3 + 1] = Math.sin(angle) * r * 0.5;
            pos[i * 3 + 2] = -45 - 0.5;

            const c = romanticColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.3,
            map: tex,
            vertexColors: true,
            transparent: true,
            opacity: 0.15,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const glow = new THREE.Points(geo, mat);
        glow.userData = { nameGlow: true };
        nameGroup.add(glow);
    }

    function updateNamePhase(dt, elapsed) {
        nameGroup.children.forEach(child => {
            if (child.userData.namePoints) {
                const pos = child.geometry.attributes.position.array;
                const targets = child.userData.targets;
                const delays = child.userData.delays;
                const count = pos.length / 3;

                for (let i = 0; i < count; i++) {
                    const localProgress = Math.max(0, Math.min((phaseTime - delays[i]) / (CONFIG.NAME_DURATION * 0.6), 1));
                    const eased = easeOutBack(localProgress);

                    pos[i * 3] += (targets[i * 3] - pos[i * 3]) * eased * dt * 4;
                    pos[i * 3 + 1] += (targets[i * 3 + 1] - pos[i * 3 + 1]) * eased * dt * 4;
                    pos[i * 3 + 2] += (targets[i * 3 + 2] - pos[i * 3 + 2]) * eased * dt * 4;
                }
                child.geometry.attributes.position.needsUpdate = true;
            }

            if (child.userData.nameGlow) {
                child.rotation.z += dt * 0.2;
                child.material.opacity = 0.1 + Math.sin(elapsed * 2) * 0.05;
            }
        });
    }

    // ============================================
    //  FASE 4: CORAZÓN 3D CON LATIDO
    // ============================================
    function createHeart() {
        const tex = createParticleTexture(true);
        const count = CONFIG.HEART_PARTICLES;
        const geo = new THREE.BufferGeometry();
        const positions = new Float32Array(count * 3);
        const targets = new Float32Array(count * 3);
        const colors = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const t = (i / count) * Math.PI * 2;
            const h = heartShape(t);
            const layerOffset = (Math.random() - 0.5) * 0.5;

            targets[i * 3] = h.x + (Math.random() - 0.5) * 0.2;
            targets[i * 3 + 1] = h.y + (Math.random() - 0.5) * 0.2;
            targets[i * 3 + 2] = layerOffset - 45;

            // Desde datos del nombre o posición aleatoria
            positions[i * 3] = (Math.random() - 0.5) * 8;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 4;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 3 - 45;

            const col = Math.random() > 0.15 ? romanticColor() : lightColor();
            colors[i * 3] = col.r;
            colors[i * 3 + 1] = col.g;
            colors[i * 3 + 2] = col.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.09,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const heartPoints = new THREE.Points(geo, mat);
        heartPoints.userData = { targets, heartPoints: true };
        heartGroup.add(heartPoints);

        // Orbitas alrededor del corazón
        createHeartOrbits();

        // Mini corazones volando
        createFlyingMiniHearts();
    }

    function createHeartOrbits() {
        const tex = createParticleTexture(true);
        for (let o = 0; o < 3; o++) {
            const count = 150;
            const geo = new THREE.BufferGeometry();
            const pos = new Float32Array(count * 3);
            const col = new Float32Array(count * 3);

            for (let i = 0; i < count; i++) {
                const angle = (i / count) * Math.PI * 2;
                const r = 2.5 + o * 0.8;
                pos[i * 3] = Math.cos(angle) * r;
                pos[i * 3 + 1] = Math.sin(angle) * r * 0.6;
                pos[i * 3 + 2] = Math.sin(angle * 2) * 0.5 - 45;

                const c = romanticColor();
                col[i * 3] = c.r;
                col[i * 3 + 1] = c.g;
                col[i * 3 + 2] = c.b;
            }

            geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
            geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

            const mat = new THREE.PointsMaterial({
                size: 0.05,
                map: tex,
                vertexColors: true,
                transparent: true,
                opacity: 0.5,
                blending: THREE.AdditiveBlending,
                depthWrite: false,
            });

            const orbit = new THREE.Points(geo, mat);
            orbit.userData = { orbit: true, speed: 0.3 + o * 0.15, tilt: o * 0.3 };
            heartGroup.add(orbit);
        }
    }

    function createFlyingMiniHearts() {
        const tex = createParticleTexture(true);
        const count = 100;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);
        const vel = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 0.5;
            pos[i * 3 + 1] = -2;
            pos[i * 3 + 2] = -45 + (Math.random() - 0.5) * 2;

            vel[i * 3] = (Math.random() - 0.5) * 1;
            vel[i * 3 + 1] = 1 + Math.random() * 2;
            vel[i * 3 + 2] = (Math.random() - 0.5) * 0.5;

            const c = romanticColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.15,
            map: tex,
            vertexColors: true,
            transparent: true,
            opacity: 0.7,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const mini = new THREE.Points(geo, mat);
        mini.userData = { flyingHearts: true, velocities: vel };
        heartGroup.add(mini);
    }

    function updateHeartPhase(dt, elapsed) {
        heartGroup.children.forEach(child => {
            if (child.userData.heartPoints) {
                const pos = child.geometry.attributes.position.array;
                const targets = child.userData.targets;
                const formProgress = Math.min(phaseTime / (CONFIG.HEART_DURATION * 0.45), 1);
                const eased = smoothstep(formProgress);

                for (let i = 0; i < pos.length / 3; i++) {
                    pos[i * 3] += (targets[i * 3] - pos[i * 3]) * eased * dt * 4;
                    pos[i * 3 + 1] += (targets[i * 3 + 1] - pos[i * 3 + 1]) * eased * dt * 4;
                    pos[i * 3 + 2] += (targets[i * 3 + 2] - pos[i * 3 + 2]) * eased * dt * 4;
                }
                child.geometry.attributes.position.needsUpdate = true;

                // Latido doble (como un corazón real)
                if (formProgress > 0.6) {
                    const beatCycle = (elapsed * 1.8) % 1;
                    let beat = 1;
                    if (beatCycle < 0.1) beat = 1 + Math.sin(beatCycle / 0.1 * Math.PI) * 0.12;
                    else if (beatCycle > 0.15 && beatCycle < 0.25) beat = 1 + Math.sin((beatCycle - 0.15) / 0.1 * Math.PI) * 0.08;
                    heartGroup.scale.set(beat, beat, beat);
                }
            }

            if (child.userData.orbit) {
                child.rotation.z += child.userData.speed * dt;
                child.rotation.x = child.userData.tilt + Math.sin(elapsed) * 0.1;
            }

            if (child.userData.flyingHearts) {
                const pos = child.geometry.attributes.position.array;
                const vel = child.userData.velocities;
                for (let i = 0; i < pos.length / 3; i++) {
                    pos[i * 3] += vel[i * 3] * dt * 0.3;
                    pos[i * 3 + 1] += vel[i * 3 + 1] * dt * 0.3;
                    pos[i * 3 + 2] += vel[i * 3 + 2] * dt * 0.3;
                    if (pos[i * 3 + 1] > 5) {
                        pos[i * 3] = (Math.random() - 0.5) * 0.5;
                        pos[i * 3 + 1] = -2;
                    }
                }
                child.geometry.attributes.position.needsUpdate = true;
            }
        });
    }

    // ============================================
    //  FASE 5: EXPLOSIÓN FINAL + STREAKS DE LUZ
    // ============================================
    function createFinaleExplosion() {
        const tex = createParticleTexture(true);

        // Explosión principal
        const count = 800;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const vel = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            pos[i * 3] = 0;
            pos[i * 3 + 1] = 0;
            pos[i * 3 + 2] = -45;

            const angle1 = Math.random() * Math.PI * 2;
            const angle2 = Math.random() * Math.PI - Math.PI / 2;
            const speed = 1.5 + Math.random() * 4;
            vel[i * 3] = Math.cos(angle1) * Math.cos(angle2) * speed;
            vel[i * 3 + 1] = Math.sin(angle2) * speed;
            vel[i * 3 + 2] = Math.sin(angle1) * Math.cos(angle2) * speed;

            const c = Math.random() > 0.2 ? romanticColor() : lightColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.12,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const explosion = new THREE.Points(geo, mat);
        explosion.userData = { explosion: true, velocities: vel };
        finaleGroup.add(explosion);

        // Shockwave ring
        createShockwave();

        // Streaks de luz
        createLightStreaks();

        // Segunda oleada de partículas
        setTimeout(() => createSecondWave(), 800);
    }

    function createShockwave() {
        const geo = new THREE.RingGeometry(0.1, 0.3, 64);
        const mat = new THREE.MeshBasicMaterial({
            color: 0xff2d55,
            transparent: true,
            opacity: 0.6,
            side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(geo, mat);
        ring.position.z = -45;
        ring.userData = { shockwave: true, startTime: totalElapsed };
        finaleGroup.add(ring);
    }

    function createLightStreaks() {
        const tex = createParticleTexture(true);
        const count = CONFIG.STREAK_COUNT;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            const angle = Math.random() * Math.PI * 2;
            const r = Math.random() * 0.5;
            pos[i * 3] = Math.cos(angle) * r;
            pos[i * 3 + 1] = Math.sin(angle) * r;
            pos[i * 3 + 2] = -45;

            const c = lightColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.2,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const streaks = new THREE.Points(geo, mat);
        streaks.userData = { streaks: true };
        streaksGroup.add(streaks);
    }

    function createSecondWave() {
        if (currentPhase !== 'finale') return;
        const tex = createParticleTexture(true);
        const count = 400;
        const geo = new THREE.BufferGeometry();
        const pos = new Float32Array(count * 3);
        const vel = new Float32Array(count * 3);
        const col = new Float32Array(count * 3);

        for (let i = 0; i < count; i++) {
            pos[i * 3] = (Math.random() - 0.5) * 2;
            pos[i * 3 + 1] = (Math.random() - 0.5) * 2;
            pos[i * 3 + 2] = -45;

            const angle = Math.random() * Math.PI * 2;
            const speed = 0.5 + Math.random() * 2;
            vel[i * 3] = Math.cos(angle) * speed;
            vel[i * 3 + 1] = Math.sin(angle) * speed + 0.5;
            vel[i * 3 + 2] = (Math.random() - 0.5) * speed;

            const c = romanticColor();
            col[i * 3] = c.r;
            col[i * 3 + 1] = c.g;
            col[i * 3 + 2] = c.b;
        }

        geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
        geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

        const mat = new THREE.PointsMaterial({
            size: 0.08,
            map: tex,
            vertexColors: true,
            transparent: true,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
        });

        const wave2 = new THREE.Points(geo, mat);
        wave2.userData = { secondWave: true, velocities: vel };
        finaleGroup.add(wave2);
    }

    function updateFinale(dt, elapsed) {
        finaleGroup.children.forEach(child => {
            if (child.userData.explosion) {
                const pos = child.geometry.attributes.position.array;
                const vel = child.userData.velocities;
                for (let i = 0; i < vel.length / 3; i++) {
                    pos[i * 3] += vel[i * 3] * dt;
                    pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
                    pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
                    vel[i * 3] *= 0.985;
                    vel[i * 3 + 1] *= 0.985;
                    vel[i * 3 + 2] *= 0.985;
                }
                child.geometry.attributes.position.needsUpdate = true;
                child.material.opacity = Math.max(0, 1 - phaseTime / CONFIG.FINALE_DURATION * 0.6);
            }

            if (child.userData.shockwave) {
                const age = elapsed - child.userData.startTime;
                const scale = 1 + age * 15;
                child.scale.set(scale, scale, 1);
                child.material.opacity = Math.max(0, 0.6 - age * 0.4);
                if (child.material.opacity <= 0) {
                    child.visible = false;
                }
            }

            if (child.userData.secondWave) {
                const pos = child.geometry.attributes.position.array;
                const vel = child.userData.velocities;
                for (let i = 0; i < vel.length / 3; i++) {
                    pos[i * 3] += vel[i * 3] * dt;
                    pos[i * 3 + 1] += vel[i * 3 + 1] * dt;
                    pos[i * 3 + 2] += vel[i * 3 + 2] * dt;
                    vel[i * 3] *= 0.99;
                    vel[i * 3 + 1] *= 0.99;
                    vel[i * 3 + 2] *= 0.99;
                }
                child.geometry.attributes.position.needsUpdate = true;
            }
        });

        streaksGroup.children.forEach(child => {
            if (child.userData.streaks) {
                const scale = 1 + phaseTime * 3;
                child.scale.set(scale, scale, 1);
                child.material.opacity = Math.max(0, 1 - phaseTime / 2);
                child.rotation.z += dt * 2;
            }
        });
    }

    // ============================================
    //  MENSAJES FINALES
    // ============================================
    function showFinalMessages() {
        messageOverlay.classList.remove('hidden');
        msgLove.textContent = `Te amo ${userName} 💖`;

        const lines = messageOverlay.querySelectorAll('.msg-line');
        lines.forEach((line, i) => {
            setTimeout(() => line.classList.add('visible'), 600 + i * 900);
        });

        const hearts = messageOverlay.querySelector('.msg-hearts');
        setTimeout(() => hearts.classList.add('visible'), 600 + lines.length * 900);

        setTimeout(() => restartBtn.classList.add('visible'), 3500);
    }

    // ============================================
    //  INDICADOR DE FASE
    // ============================================
    function updatePhaseIndicator() {
        if (currentPhase === 'idle') return;

        phaseIndicator.classList.remove('hidden');
        phaseLabel.textContent = PHASE_LABELS[currentPhase] || '';

        const durations = {
            portal: CONFIG.PORTAL_DURATION,
            galaxy: CONFIG.PORTAL_DURATION + CONFIG.GALAXY_DURATION,
            name: CONFIG.PORTAL_DURATION + CONFIG.GALAXY_DURATION + CONFIG.NAME_DURATION,
            heart: CONFIG.PORTAL_DURATION + CONFIG.GALAXY_DURATION + CONFIG.NAME_DURATION + CONFIG.HEART_DURATION,
            finale: CONFIG.PORTAL_DURATION + CONFIG.GALAXY_DURATION + CONFIG.NAME_DURATION + CONFIG.HEART_DURATION + CONFIG.FINALE_DURATION,
        };

        const totalDur = durations.finale;
        const pct = Math.min((totalElapsed / totalDur) * 100, 100);
        phaseFill.style.width = pct + '%';

        if (currentPhase === 'finale' && phaseTime > 2) {
            phaseIndicator.classList.add('hidden');
        }
    }

    // ============================================
    //  ADMINISTRADOR DE FASES
    // ============================================
    function setPhase(phase) {
        currentPhase = phase;
        phaseTime = 0;

        switch (phase) {
            case 'portal': createPortal(); break;
            case 'galaxy': createGalaxy(); break;
            case 'name': createNameParticles(); break;
            case 'heart': createHeart(); break;
            case 'finale':
                createFinaleExplosion();
                showFinalMessages();
                break;
        }
    }

    function checkPhaseTransition() {
        switch (currentPhase) {
            case 'portal':
                if (phaseTime >= CONFIG.PORTAL_DURATION) setPhase('galaxy');
                break;
            case 'galaxy':
                if (phaseTime >= CONFIG.GALAXY_DURATION) setPhase('name');
                break;
            case 'name':
                if (phaseTime >= CONFIG.NAME_DURATION) setPhase('heart');
                break;
            case 'heart':
                if (phaseTime >= CONFIG.HEART_DURATION) setPhase('finale');
                break;
        }
    }

    // ============================================
    //  LOOP DE ANIMACIÓN PRINCIPAL
    // ============================================
    let lastTime = 0;

    function animate(time) {
        animationId = requestAnimationFrame(animate);

        const t = time * 0.001;
        const dt = Math.min(t - lastTime, 0.05);
        lastTime = t;
        phaseTime += dt;
        totalElapsed += dt;

        // Suavizado de mouse (parallax fluido)
        mouseX += (targetMouseX - mouseX) * 0.05;
        mouseY += (targetMouseY - mouseY) * 0.05;

        // Parallax
        camera.rotation.x += (-mouseY * 0.06 - camera.rotation.x) * 0.04;
        camera.rotation.y += (mouseX * 0.06 - camera.rotation.y) * 0.04;

        // Partículas ambientales — siempre en movimiento
        if (ambientParticles) {
            const aPos = ambientParticles.geometry.attributes.position.array;
            for (let i = 0; i < aPos.length / 3; i++) {
                aPos[i * 3 + 1] += Math.sin(t * 0.3 + i) * dt * 0.05;
                aPos[i * 3] += Math.cos(t * 0.2 + i * 0.5) * dt * 0.03;
            }
            ambientParticles.geometry.attributes.position.needsUpdate = true;
            ambientParticles.rotation.y += dt * 0.005;
        }

        // Actualizar fase
        switch (currentPhase) {
            case 'portal':
                updatePortal(dt, t);
                break;
            case 'galaxy':
                updateGalaxy(dt, t);
                updatePortal(dt, t);
                fadeGroup(portalGroup, dt, 0.3);
                break;
            case 'name':
                updateNamePhase(dt, t);
                updateGalaxy(dt, t);
                break;
            case 'heart':
                updateHeartPhase(dt, t);
                updateGalaxy(dt, t);
                fadeGroup(nameGroup, dt, 0.5);
                break;
            case 'finale':
                updateFinale(dt, t);
                updateHeartPhase(dt, t);
                updateGalaxy(dt, t);
                fadeGroup(heartGroup, dt, 0.2);
                break;
        }

        updatePhaseIndicator();
        checkPhaseTransition();
        renderer.render(scene, camera);
    }

    function fadeGroup(group, dt, speed) {
        group.children.forEach(child => {
            if (child.material && child.material.opacity > 0) {
                child.material.opacity = Math.max(0, child.material.opacity - dt * speed);
            }
        });
    }

    // ============================================
    //  REINICIAR
    // ============================================
    function resetExperience() {
        cancelAnimationFrame(animationId);

        [portalGroup, galaxyGroup, nameGroup, heartGroup, finaleGroup, nebulaGroup, streaksGroup].forEach(group => {
            while (group.children.length > 0) {
                const child = group.children[0];
                if (child.geometry) child.geometry.dispose();
                if (child.material) {
                    if (child.material.map) child.material.map.dispose();
                    child.material.dispose();
                }
                group.remove(child);
            }
            group.scale.set(1, 1, 1);
            group.rotation.set(0, 0, 0);
        });

        camera.position.set(0, 0, 5);
        camera.rotation.set(0, 0, 0);
        camera.fov = 75;
        camera.updateProjectionMatrix();

        messageOverlay.classList.add('hidden');
        messageOverlay.querySelectorAll('.msg-line').forEach(l => l.classList.remove('visible'));
        messageOverlay.querySelector('.msg-hearts').classList.remove('visible');
        restartBtn.classList.remove('visible');
        phaseIndicator.classList.add('hidden');
        phaseFill.style.width = '0%';

        canvas.style.display = 'none';
        introScreen.style.display = 'flex';
        introScreen.classList.remove('fade-out');
        nameInput.value = '';
        currentPhase = 'idle';
        totalElapsed = 0;
        lastTime = 0;
    }

    // ============================================
    //  INICIO
    // ============================================
    function startExperience() {
        const name = nameInput.value.trim();
        if (!name) {
            nameInput.classList.add('shake');
            nameInput.style.borderColor = '#ff2d55';
            nameInput.focus();
            setTimeout(() => {
                nameInput.classList.remove('shake');
                nameInput.style.borderColor = '';
            }, 500);
            return;
        }

        userName = name;

        introScreen.classList.add('fade-out');
        setTimeout(() => {
            introScreen.style.display = 'none';
            canvas.style.display = 'block';

            if (!renderer) initThree();

            totalElapsed = 0;
            setPhase('portal');
            lastTime = performance.now() * 0.001;
            animate(performance.now());
        }, 1000);
    }

    // ── Event Listeners ──
    startBtn.addEventListener('click', startExperience);
    nameInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') startExperience();
    });
    restartBtn.addEventListener('click', resetExperience);

    // Inicializar decoraciones
    createBgParticles();
    createStarsBg();

})();
