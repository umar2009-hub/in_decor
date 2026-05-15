// -------------------------------------------------------------------------- //
//                                INITIALIZATION                              //
// -------------------------------------------------------------------------- //

gsap.registerPlugin(ScrollTrigger);

const canvas = document.getElementById("hero-lightpass");
const context = canvas.getContext("2d");
const loader = document.getElementById("loader");
const mainNav = document.getElementById("main-nav");

// -------------------------------------------------------------------------- //
//                                SMOOTH SCROLL                               //
// -------------------------------------------------------------------------- //

const lenis = new Lenis({
    duration: 1.2,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    smoothTouch: false,
    touchMultiplier: 1.5,
    infinite: false,
});

function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
}

requestAnimationFrame(raf);

// -------------------------------------------------------------------------- //
//                                HERO PARALLAX                               //
// -------------------------------------------------------------------------- //

const hero = document.getElementById('hero');
const heroContent = document.querySelector('.hero-content-glass');

if (hero && window.innerWidth > 768) {
    hero.addEventListener('mousemove', (e) => {
        const x = (e.clientX / window.innerWidth - 0.5) * 30;
        const y = (e.clientY / window.innerHeight - 0.5) * 30;
        
        gsap.to(heroContent, {
            x: x,
            y: y,
            duration: 1.2,
            ease: "power2.out"
        });
    });
    
    hero.addEventListener('mouseleave', () => {
        gsap.to(heroContent, {
            x: 0,
            y: 0,
            duration: 1.5,
            ease: "elastic.out(1, 0.3)"
        });
    });
}

// -------------------------------------------------------------------------- //
//                               MAGNETIC BUTTONS                             //
// -------------------------------------------------------------------------- //

if (window.innerWidth > 768) {
    const magneticWraps = document.querySelectorAll('.magnetic-wrap');
    magneticWraps.forEach(wrap => {
        const btn = wrap.querySelector('button, a');
        
        wrap.addEventListener('mousemove', (e) => {
            const rect = wrap.getBoundingClientRect();
            const x = e.clientX - rect.left - rect.width / 2;
            const y = e.clientY - rect.top - rect.height / 2;
            
            gsap.to(btn, {
                x: x * 0.4,
                y: y * 0.4,
                duration: 0.6,
                ease: "power2.out"
            });
        });

        wrap.addEventListener('mouseleave', () => {
            gsap.to(btn, {
                x: 0,
                y: 0,
                duration: 0.6,
                ease: "elastic.out(1, 0.3)"
            });
        });
    });
}

// -------------------------------------------------------------------------- //
//                                HERO CANVAS                                 //
// -------------------------------------------------------------------------- //

const frameCount = 196;
const currentFrame = index => (
  `ezgif-120fc3159db91df1-jpg/ezgif-frame-${(index + 1).toString().padStart(3, '0')}.jpg`
);

const images = [];
const animationState = { frame: 0 };

let loadedCount = 0;

// Preload images with safety timeout
let isStarted = false;
const safetyTimeout = setTimeout(() => {
    if (!isStarted) startApp();
}, 5000);

for (let i = 0; i < frameCount; i++) {
  const img = new Image();
  img.src = currentFrame(i);
  img.onload = () => {
    loadedCount++;
    updateLoader(loadedCount / frameCount);
    if (loadedCount === frameCount && !isStarted) {
        clearTimeout(safetyTimeout);
        startApp();
    }
  };
  img.onerror = () => {
    loadedCount++;
    if (loadedCount === frameCount && !isStarted) {
        clearTimeout(safetyTimeout);
        startApp();
    }
  };
  images.push(img);
}

function updateLoader(progress) {
    gsap.to(".loader-bar", { width: `${progress * 100}%`, duration: 0.2 });
}

function startApp() {
    isStarted = true;
    const tl = gsap.timeline();
    
    tl.to(".loader-text span", {
        y: "0%",
        duration: 1,
        ease: "expo.out"
    })
    .to("#loader", {
        y: "-100%",
        duration: 1.2,
        ease: "expo.inOut",
        delay: 0.5
    })
    .from(".hero-tagline", {
        y: 20,
        opacity: 0,
        duration: 0.8
    }, "-=0.5")
    .to(".text-reveal span", {
        y: "0%",
        duration: 1.2,
        stagger: 0.1,
        ease: "expo.out"
    }, "-=0.5")
    .from(".hero-desc, .hero-btns, .scroll-indicator", {
        y: 30,
        opacity: 0,
        duration: 1,
        stagger: 0.2,
        ease: "power3.out"
    }, "-=0.8")
    .to("#scroll-line", {
        scaleY: 1,
        duration: 1.5,
        ease: "expo.out"
    }, "-=0.5");

    initAnimations();
}

function initAnimations() {
    let mm = gsap.matchMedia();

    // Desktop & Tablet
    mm.add("(min-width: 769px)", () => {
        gsap.utils.toArray(".gallery-card").forEach(card => {
            const speed = card.dataset.speed || 1;
            gsap.to(card, {
                y: -100 * speed,
                scrollTrigger: {
                    trigger: card,
                    scrub: true
                }
            });
        });

        gsap.utils.toArray(".parallax-img").forEach(img => {
            gsap.to(img, {
                y: "15%",
                scrollTrigger: {
                    trigger: img.parentElement,
                    scrub: true
                }
            });
        });
    });

    // Universal Mobile/Desktop Reveal
    gsap.utils.toArray(".reveal-content").forEach(el => {
        gsap.from(el.children, {
            y: 50,
            opacity: 0,
            duration: 1,
            stagger: 0.1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: el,
                start: "top 85%",
            }
        });
    });

    // Universal Resize
    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        render();
    };
    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();

    // Frame Animation
    gsap.to(animationState, {
        frame: frameCount - 1,
        snap: "frame",
        ease: "none",
        scrollTrigger: {
            scrub: 0.1,
            trigger: ".container-scroll",
            start: "top top",
            end: "bottom bottom",
        },
        onUpdate: render
    });

    // Scroll Captions Animation
    const captionsTl = gsap.timeline({
        scrollTrigger: {
            trigger: ".container-scroll",
            start: "top top",
            end: "bottom bottom",
            scrub: 1
        }
    });

    captionsTl
        .to("#caption-1", { opacity: 1, y: 0, duration: 3 })
        .to("#caption-1", { opacity: 0, y: -50, duration: 3 }, "+=2")
        .to("#caption-2", { opacity: 1, y: 0, duration: 3 })
        .to("#caption-2", { opacity: 0, y: -50, duration: 3 }, "+=2")
        .to("#caption-3", { opacity: 1, y: 0, duration: 3 })
        .to("#caption-3", { opacity: 0, y: -50, duration: 3 }, "+=2");

    // Canvas Fade
    gsap.to(canvas, {
        opacity: 0,
        scrollTrigger: {
            trigger: "#main-content",
            start: "top 80%",
            end: "top 20%",
            scrub: true,
        }
    });

    ScrollTrigger.refresh();
}

function render() {
  if (images[animationState.frame]) {
    const img = images[animationState.frame];
    const imgRatio = img.width / img.height;
    const canvasRatio = canvas.width / canvas.height;
    let drawWidth, drawHeight, offsetX, offsetY;
    
    if (imgRatio > canvasRatio) {
      drawHeight = canvas.height;
      drawWidth = canvas.height * imgRatio;
      offsetX = (canvas.width - drawWidth) / 2;
      offsetY = 0;
    } else {
      drawWidth = canvas.width;
      drawHeight = canvas.width / imgRatio;
      offsetX = 0;
      offsetY = (canvas.height - drawHeight) / 2;
    }
    context.clearRect(0, 0, canvas.width, canvas.height);
    context.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
  }
}
