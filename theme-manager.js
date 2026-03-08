const MONSTER_THEMES = {
    originalgreen: {
        accent: '#39ff14',
        rgb: '57, 255, 20',
        particleType: 'sparks',
        blob: '#39ff14',
        logoFilter: 'drop-shadow(0 0 8px #39ff14)',
        bg: '#050a05',
        model: 'originalgreen.glb'
    },
    zeroultra: {
        accent: '#c8f7ff',
        rgb: '200, 247, 255',
        particleType: 'mist',
        blob: '#a0dfff',
        logoFilter: 'grayscale(1) brightness(2) sepia(0.6) hue-rotate(175deg) saturate(3) brightness(1.3)',
        bg: '#05070a',
        model: 'zeroultra.glb'
    },
    pipelinepunch: {
        accent: '#ff5e78',
        rgb: '255, 94, 120',
        particleType: 'splash',
        blob: '#ff3d5a',
        logoFilter: 'grayscale(1) brightness(0.8) sepia(1) hue-rotate(300deg) saturate(5) brightness(1.2)',
        bg: '#0a0505',
        model: 'pipelinepunch.glb'
    }
};
function getActiveThemeKey() {
    return localStorage.getItem('monster_theme') || 'originalgreen';
}
function getActiveTheme() {
    return MONSTER_THEMES[getActiveThemeKey()];
}
function applyGlobalTheme(themeKey) {
    const theme = MONSTER_THEMES[themeKey] || MONSTER_THEMES.originalgreen;
    // css variables set karo globally
    document.documentElement.style.setProperty('--theme-accent', theme.accent);
    document.documentElement.style.setProperty('--theme-accent-rgb', theme.rgb);
    document.documentElement.style.setProperty('--theme-particle-type', theme.particleType);
    document.documentElement.style.setProperty('--theme-logo-filter', theme.logoFilter);
    document.documentElement.style.setProperty('--theme-bg', theme.bg);
    localStorage.setItem('monster_theme', themeKey);
    window.dispatchEvent(new CustomEvent('themeChanged', { detail: theme }));
}
// flavor change hone pe ye radial pulse wala effect chalenga
function triggerFlavorSweep(themeKey, callback) {
    const theme = MONSTER_THEMES[themeKey] || MONSTER_THEMES.originalgreen;
    const [r, g, b] = theme.rgb.split(',').map(s => parseInt(s.trim()));
    const duration = 580;
    const startTime = performance.now();
    let canvas = document.getElementById('flavor-wave-canvas');
    if (!canvas) {
        canvas = document.createElement('canvas');
        canvas.id = 'flavor-wave-canvas';
        document.body.appendChild(canvas);
    }
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const cx = W * 0.5;
    const cy = H * 0.48;
    const maxR = Math.sqrt(Math.max(cx, W - cx) ** 2 + Math.max(cy, H - cy) ** 2) + 60;
    const particles = [];
    const particleType = theme.particleType;
    function spawnRingParticle(angle, ringR) {
        const spread = (Math.random() - 0.5) * 0.4;
        const a = angle + spread;
        const speed = Math.random() * 3 + 2;
        particles.push({
            x: cx + Math.cos(a) * ringR,
            y: cy + Math.sin(a) * ringR,
            vx: Math.cos(a) * speed * (0.6 + Math.random() * 0.8),
            vy: Math.sin(a) * speed * (0.6 + Math.random() * 0.8),
            size: particleType === 'sparks' ? { w: 1.5, h: Math.random() * 7 + 3 } : { w: Math.random() * 4 + 2 },
            life: Math.random() * 0.45 + 0.3,
            age: 0
        });
    }
    let themeApplied = false;
    // har frame pe ye draw hoga
    function draw(now) {
        const elapsed = now - startTime;
        const rawT = Math.min(elapsed / duration, 1);
        const t = 1 - Math.pow(1 - rawT, 2.5);
        ctx.clearRect(0, 0, W, H);
        const ringR = t * maxR;
        const ringW = 55 + (1 - t) * 60;
        if (!themeApplied && ringR >= maxR * 0.4) {
            applyGlobalTheme(themeKey);
            if (typeof callback === 'function') callback();
            themeApplied = true;
        }
        if (ringR > 0) {
            const fillOpacity = (1 - t) * 0.45;
            const innerGrad = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - ringW * 1.5), cx, cy, ringR);
            innerGrad.addColorStop(0, `rgba(${r},${g},${b},0)`);
            innerGrad.addColorStop(0.6, `rgba(${r},${g},${b},${fillOpacity.toFixed(3)})`);
            innerGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.fillStyle = innerGrad;
            ctx.fill();
            const ringOpacity = Math.max(0, 1 - rawT * 1.2);
            const ringGrad = ctx.createRadialGradient(cx, cy, Math.max(0, ringR - ringW * 0.5), cx, cy, ringR + ringW * 0.5);
            ringGrad.addColorStop(0, `rgba(${r},${g},${b},0)`);
            ringGrad.addColorStop(0.3, `rgba(${r},${g},${b},${(ringOpacity * 0.85).toFixed(3)})`);
            ringGrad.addColorStop(0.6, `rgba(255,255,255,${(ringOpacity * 0.95).toFixed(3)})`);
            ringGrad.addColorStop(0.8, `rgba(${r},${g},${b},${(ringOpacity * 0.6).toFixed(3)})`);
            ringGrad.addColorStop(1, `rgba(${r},${g},${b},0)`);
            ctx.beginPath();
            ctx.arc(cx, cy, ringR, 0, Math.PI * 2);
            ctx.strokeStyle = ringGrad;
            ctx.lineWidth = ringW;
            ctx.shadowColor = `rgba(${r},${g},${b},0.9)`;
            ctx.shadowBlur = 30;
            ctx.stroke();
            ctx.shadowBlur = 0;
            if (rawT < 0.88 && Math.random() < 0.5) {
                spawnRingParticle(Math.random() * Math.PI * 2, ringR);
            }
        }
        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.age += 16;
            const lifeLeft = 1 - p.age / (p.life * 1000);
            if (lifeLeft <= 0) { particles.splice(i, 1); continue; }
            ctx.globalAlpha = lifeLeft * 0.8;
            ctx.fillStyle = `rgb(${r},${g},${b})`;
            ctx.shadowColor = `rgb(${r},${g},${b})`;
            ctx.shadowBlur = 5;
            if (particleType === 'sparks') {
                ctx.fillRect(p.x, p.y, p.size.w, p.size.h);
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size.w * lifeLeft, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.shadowBlur = 0;
            ctx.globalAlpha = 1;
        }
        if (rawT < 1) {
            requestAnimationFrame(draw);
        } else {
            ctx.clearRect(0, 0, W, H);
        }
    }
    requestAnimationFrame(draw);
}
applyGlobalTheme(getActiveThemeKey());
document.addEventListener('DOMContentLoaded', () => {
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    const navLinks = document.querySelectorAll('.nav-links a');
    navLinks.forEach(link => {
        const linkPath = link.getAttribute('href');
        if (linkPath === currentPath) {
            link.classList.add('active');
        } else if (currentPath === '' && linkPath === 'index.html') {
            link.classList.add('active');
        }
    });
    applyGlobalTheme(getActiveThemeKey());
    // nav pe hover karoge toh particles niklenge
    function spawnNavParticles(anchor) {
        const theme = getActiveTheme();
        const type = theme.particleType;
        const color = theme.accent;
        const rect = anchor.getBoundingClientRect();
        const count = type === 'mist' ? 6 : 8;
        for (let i = 0; i < count; i++) {
            const p = document.createElement('span');
            p.style.cssText = `position: fixed;pointer-events: none;z-index: 9999;border-radius: 50%;background: ${color};box-shadow: 0 0 6px ${color};`;
            const startX = rect.right - Math.random() * rect.width * 0.3;
            const startY = rect.bottom + 2;
            if (type === 'sparks') {
                p.style.width = '2px'; p.style.height = (Math.random() * 8 + 4) + 'px'; p.style.borderRadius = '2px';
            } else if (type === 'mist') {
                const s = Math.random() * 5 + 3;
                p.style.width = s + 'px'; p.style.height = s + 'px'; p.style.background = color; p.style.filter = 'blur(1px)'; p.style.opacity = '0.7';
            } else {
                const s = Math.random() * 4 + 2;
                p.style.width = s + 'px'; p.style.height = s + 'px';
            }
            p.style.left = startX + 'px';
            p.style.top = startY + 'px';
            document.body.appendChild(p);
            const vx = (Math.random() - 0.5) * 50;
            const vy = -(Math.random() * 40 + 20);
            const duration = Math.random() * 400 + 300;
            const startTime = performance.now();
            function animate(now) {
                const t = (now - startTime) / duration;
                if (t >= 1) { p.remove(); return; }
                const ease = 1 - t;
                p.style.transform = `translate(${vx * t}px, ${vy * t + 20 * t * t}px)`;
                p.style.opacity = String(ease * (type === 'mist' ? 0.7 : 0.9));
                requestAnimationFrame(animate);
            }
            requestAnimationFrame(animate);
        }
    }
    document.querySelectorAll('.nav-links a:not(.btn-cta)').forEach(link => {
        let timer = null;
        link.addEventListener('mouseenter', () => {
            timer = setTimeout(() => spawnNavParticles(link), 200);
        });
        link.addEventListener('mouseleave', () => {
            clearTimeout(timer);
        });
    });
});
// custom cursor banana hai bhai
document.addEventListener('DOMContentLoaded', () => {
    if (window.matchMedia("(pointer: fine)").matches) {
        const cursor = document.createElement('div');
        cursor.id = 'monster-custom-cursor';
        document.body.appendChild(cursor);
        let mouseX = 0, mouseY = 0, isTicking = false;
        function updateCursor() {
            cursor.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0) translate(-10%, -10%)`;
            isTicking = false;
        }
        document.addEventListener('mousemove', (e) => {
            mouseX = e.clientX; mouseY = e.clientY;
            if (!isTicking) {
                requestAnimationFrame(updateCursor);
                isTicking = true;
            }
        }, { passive: true });
    }
});
