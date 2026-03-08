gsap.registerPlugin(ScrollTrigger);
const nav = document.getElementById('main-nav');
let isScrolling = false, scrollEndTimer = null;
// nav ko chhupao dikhao scroll pe
window.addEventListener('scroll', () => {
    document.body.classList.add('is-scrolling');
    clearTimeout(scrollEndTimer);
    scrollEndTimer = setTimeout(() => { document.body.classList.remove('is-scrolling'); }, 150);
    if (!isScrolling) {
        window.requestAnimationFrame(() => {
            if (window.scrollY > 50) { nav.classList.add('visible'); } else { nav.classList.remove('visible'); }
            isScrolling = false;
        });
        isScrolling = true;
    }
}, { passive: true });
// canvas ka setup aur images load karo
const canvas = document.getElementById('hero-canvas'), ctx = canvas.getContext('2d');
let width, height;
const frameCount = 240, currentFrame = index => (`ezgif-6c68dc19a8bc62fa-jpg/ezgif-frame-${index.toString().padStart(3, '0')}.jpg`);
const images = [], seq = { frame: 0 };
let imagesLoaded = 0;
// scroll ke saath image sequence badlega
function render() {
    const frameIndex = Math.min(frameCount - 1, Math.max(0, Math.floor(seq.frame)));
    if (images[frameIndex] && images[frameIndex].complete) {
        ctx.clearRect(0, 0, width, height);
        const img = images[frameIndex], canvasRatio = width / height, imgRatio = img.width / img.height;
        let drawWidth, drawHeight, offsetX, offsetY;
        if (canvasRatio > imgRatio) { drawWidth = width; drawHeight = width / imgRatio; offsetX = 0; offsetY = (height - drawHeight) / 2; }
        else { drawHeight = height; drawWidth = height * imgRatio; offsetX = (width - drawWidth) / 2; offsetY = 0; }
        ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
    }
}
function resize() {
    width = window.innerWidth; height = window.innerHeight;
    canvas.width = width * window.devicePixelRatio; canvas.height = height * window.devicePixelRatio;
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio); render();
}
let resizeTimeout;
window.addEventListener('resize', () => { clearTimeout(resizeTimeout); resizeTimeout = setTimeout(resize, 150); });
resize();
for (let i = 1; i <= frameCount; i++) {
    const img = new Image(); img.src = currentFrame(i);
    img.onload = () => { imagesLoaded++; if (imagesLoaded === 1) render(); };
    images.push(img);
}
// main timeline yaha se hai
let mm = gsap.matchMedia();
mm.add({ isMobile: "(max-width: 768px)", isDesktop: "(min-width: 769px)" }, (context) => {
    let { isMobile } = context.conditions;
    const tl = gsap.timeline({
        scrollTrigger: { trigger: "#scroll-wrapper", start: "top top", end: "bottom bottom", scrub: isMobile ? 0.5 : 1 },
        onUpdate: () => { if (typeof render === 'function') render(); }
    });
    tl.to(seq, { frame: frameCount - 1, ease: "none", duration: 100 }, 0);
    let yStart = isMobile ? "-30%" : "-40%", yActive = "-50%", yEnd = isMobile ? "-70%" : "-60%";
    tl.to("#text-hero", { opacity: 1, autoAlpha: 1, y: yActive, duration: 5, ease: "power1.out" }, 0);
    tl.to("#text-hero", { opacity: 0, autoAlpha: 0, y: yEnd, duration: 5, ease: "power1.in" }, 10);
    tl.fromTo("#text-breakdown", { opacity: 0, y: yStart, autoAlpha: 0 }, { opacity: 1, autoAlpha: 1, y: yActive, duration: 5, ease: "power1.out" }, 15);
    tl.to("#text-breakdown", { opacity: 0, autoAlpha: 0, y: yEnd, duration: 5, ease: "power1.in" }, 35);
    tl.fromTo("#text-core", { opacity: 0, y: yStart, autoAlpha: 0 }, { opacity: 1, autoAlpha: 1, y: yActive, duration: 5, ease: "power1.out" }, 40);
    tl.to("#text-core", { opacity: 0, autoAlpha: 0, y: yEnd, duration: 5, ease: "power1.in" }, 60);
    tl.fromTo("#text-ingredients", { opacity: 0, y: yStart, autoAlpha: 0 }, { opacity: 1, autoAlpha: 1, y: yActive, duration: 5, ease: "power1.out" }, 65);
    tl.to("#text-ingredients", { opacity: 0, autoAlpha: 0, y: yEnd, duration: 5, ease: "power1.in" }, 80);
    tl.fromTo("#text-outro", { opacity: 0, y: yStart, autoAlpha: 0 }, { opacity: 1, autoAlpha: 1, y: yActive, duration: 5, ease: "power1.out" }, 85);
    return () => { tl.kill(); };
});
