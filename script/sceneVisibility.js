export function manageScene(container, coveringSelectors, createScene) {
    if (!container) return;

    const preloadDistance = 350;
    let scene = null;
    let ready = false;
    let active = false;
    let frame = null;
    let pendingCheck = null;
    let lastTime = null;

    function stop() {
        active = false;
        lastTime = null;
        if (frame !== null) cancelAnimationFrame(frame);
        frame = null;
    }

    function animate(time) {
        frame = null;
        if (!active || !ready || document.hidden) return;

        const delta = lastTime === null ? 1 / 60 : Math.min((time - lastTime) / 1000, 0.05);
        lastTime = time;
        scene.render(delta);
        frame = requestAnimationFrame(animate);
    }

    function start() {
        active = true;
        if (ready && frame === null) frame = requestAnimationFrame(animate);
    }

    function isCovered(left, top, right, bottom) {
        return coveringSelectors.some(selector => {
            const element = document.querySelector(selector);
            if (!element) return false;
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.height > 0 &&
                rect.left <= left + 1 && rect.right >= right - 1 &&
                rect.top <= top + 1 && rect.bottom >= bottom - 1;
        });
    }

    function check() {
        pendingCheck = null;
        if (document.hidden) {
            stop();
            return;
        }

        const rect = container.getBoundingClientRect();
        const left = Math.max(0, rect.left);
        const right = Math.min(window.innerWidth, rect.right);
        const top = Math.max(0, rect.top);
        const bottom = Math.min(window.innerHeight, rect.bottom);
        const inViewport = right > left && bottom > top;
        const covered = inViewport && isCovered(left, top, right, bottom);
        const visible = inViewport && !covered;
        const near = rect.width > 0 && rect.height > 0 && right > left &&
            rect.bottom > -preloadDistance && rect.top < window.innerHeight + preloadDistance;

        if (!scene && near && !covered) {
            scene = createScene(() => {
                ready = true;
                scheduleCheck();
            });
        }

        if (!scene || !visible) {
            stop();
            return;
        }

        scene.resize();
        if (scene.update) scene.update();
        start();
    }

    function scheduleCheck() {
        if (document.hidden) {
            stop();
            if (pendingCheck !== null) cancelAnimationFrame(pendingCheck);
            pendingCheck = null;
            return;
        }
        if (pendingCheck === null) pendingCheck = requestAnimationFrame(check);
    }

    const observer = new IntersectionObserver(scheduleCheck, {
        rootMargin: `${preloadDistance}px 0px`,
        threshold: [0, 0.01, 1]
    });
    observer.observe(container);
    new ResizeObserver(scheduleCheck).observe(container);
    window.addEventListener('scroll', scheduleCheck, { passive: true });
    window.addEventListener('resize', scheduleCheck);
    window.addEventListener('load', scheduleCheck);
    window.addEventListener('pageshow', scheduleCheck);
    document.addEventListener('visibilitychange', scheduleCheck);
    scheduleCheck();
}
