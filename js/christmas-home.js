(() => {
    "use strict";

    const canvas = document.getElementById("home-snowfall");
    const santaButton = document.getElementById("home-santa-button");
    const speech = document.getElementById("home-santa-speech");
    const context = canvas?.getContext("2d");

    if (!santaButton || !speech) return;

    let speechTimer;
    santaButton.addEventListener("click", () => {
        window.clearTimeout(speechTimer);
        speech.hidden = false;
        speechTimer = window.setTimeout(() => {
            speech.hidden = true;
        }, 3200);
    });

    if (!canvas || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const flakes = Array.from({ length: 48 }, () => ({
        x: 0,
        y: 0,
        radius: 0,
        speed: 0,
        drift: 0,
        phase: 0,
        opacity: 0
    }));

    let width = 0;
    let height = 0;
    let frameId = 0;

    const resize = () => {
        const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.round(width * pixelRatio);
        canvas.height = Math.round(height * pixelRatio);
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

        flakes.forEach((flake) => {
            flake.x = Math.random() * width;
            flake.y = Math.random() * height;
            flake.radius = 1 + Math.random() * 2.2;
            flake.speed = 0.6 + Math.random() * 1.3;
            flake.drift = 0.15 + Math.random() * 0.55;
            flake.phase = Math.random() * Math.PI * 2;
            flake.opacity = 0.35 + Math.random() * 0.55;
        });
    };

    const drawSnow = () => {
        frameId = 0;
        if (document.hidden || reducedMotion.matches) return;

        context.clearRect(0, 0, width, height);
        flakes.forEach((flake) => {
            flake.y += flake.speed;
            flake.x += Math.sin(flake.phase) * flake.drift;
            flake.phase += 0.012;

            if (flake.y > height + flake.radius) {
                flake.y = -flake.radius;
                flake.x = Math.random() * width;
            }
            if (flake.x < -flake.radius) flake.x = width + flake.radius;
            if (flake.x > width + flake.radius) flake.x = -flake.radius;

            context.globalAlpha = flake.opacity;
            context.beginPath();
            context.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
            context.fillStyle = "#fff";
            context.fill();
        });
        context.globalAlpha = 1;
        frameId = window.requestAnimationFrame(drawSnow);
    };

    const startSnow = () => {
        canvas.hidden = reducedMotion.matches;
        if (!reducedMotion.matches && !document.hidden && !frameId) {
            frameId = window.requestAnimationFrame(drawSnow);
        }
    };

    const stopSnow = () => {
        if (frameId) window.cancelAnimationFrame(frameId);
        frameId = 0;
        context.clearRect(0, 0, width, height);
    };

    resize();
    startSnow();
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", () => {
        if (document.hidden) stopSnow();
        else startSnow();
    });
    reducedMotion.addEventListener("change", () => {
        if (reducedMotion.matches) stopSnow();
        startSnow();
    });
})();
