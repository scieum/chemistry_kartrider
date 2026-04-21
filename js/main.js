(function () {
    const CK = window.CK;
    const canvas = document.getElementById("game");
    const ctx = canvas.getContext("2d");

    let lastTime = performance.now();
    let paused = false;

    function boot() {
        CK.UI.init();
        CK.Input.install();
        CK.Track.build();
        CK.Player.reset();
        CK.Bot.reset();
        CK.Game.reset();
        CK.UI.showMenu();

        CK.UI.onStart(() => CK.Game.startRace());
        CK.UI.onRetry(() => CK.Game.startRace());

        window.addEventListener("keydown", handleGlobalKeys);
        document.addEventListener("visibilitychange", () => {
            paused = document.hidden;
            if (!paused) lastTime = performance.now();
        });

        requestAnimationFrame(loop);
    }

    function handleGlobalKeys(e) {
        const state = CK.Game.getState();
        if ((e.key === "Enter" || e.key === " ") && state === CK.Game.STATES.MENU) {
            e.preventDefault();
            CK.Game.startRace();
        }
        if ((e.key === "r" || e.key === "R") && state === CK.Game.STATES.FINISH) {
            CK.Game.startRace();
        }
        if (e.key === "Escape" && CK.Game.isRacingLike()) {
            CK.Game.returnToMenu();
        }
    }

    function loop(now) {
        requestAnimationFrame(loop);
        if (paused) { lastTime = now; return; }

        let dt = (now - lastTime) / 1000;
        if (dt > 0.05) dt = 0.05;
        lastTime = now;

        CK.Game.update(dt);
        render();
    }

    function render() {
        const width = canvas.width;
        const height = canvas.height;
        const state = CK.Game.getState();

        // Always render the track if we're past the menu, so popup/finish have a visible backdrop
        if (CK.Game.isRacingLike() || state === CK.Game.STATES.FINISH) {
            CK.Track.render(ctx, width, height,
                CK.Player.state.z, CK.Player.state.x);
            CK.UI.renderKart(ctx, width, height, CK.Player.getSpeedFraction());

            const botProgress = CK.Bot.getProgress();
            const rel = botProgress - (CK.Game.getHUDData().playerProgress);
            CK.UI.renderBotOverlay(ctx, width, height, rel);

            if (state === CK.Game.STATES.COUNTDOWN) {
                const left = CK.Game.getCountdownLeft();
                const label = left > 2 ? "3" : left > 1 ? "2" : left > 0 ? "1" : "GO!";
                CK.UI.renderTitleBanner(ctx, width, height, label, "화학 카트라이더 시작!");
            }

            if (state === CK.Game.STATES.RACING || state === CK.Game.STATES.POPUP) {
                CK.UI.updateHUD(CK.Game.getHUDData());
            }
        } else {
            // Menu screen: draw still track as atmosphere
            ctx.fillStyle = "#0a0d14";
            ctx.fillRect(0, 0, width, height);
            CK.Track.render(ctx, width, height, 0, 0);
        }
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
