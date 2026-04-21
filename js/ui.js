window.CK = window.CK || {};

window.CK.UI = (function () {
    const POPUP_TIMEOUT = 12.0;

    const el = {
        hud: null,
        lap: null,
        time: null,
        speed: null,
        score: null,
        progressPlayer: null,
        progressBot: null,
        menu: null,
        popup: null,
        popupQuestion: null,
        popupChoices: null,
        popupFeedback: null,
        popupTimerFill: null,
        finish: null,
        finishTitle: null,
        finishStats: null,
        startBtn: null,
        retryBtn: null,
        canvas: null
    };

    const popupState = {
        active: false,
        problem: null,
        timeLeft: 0,
        resolved: false,
        onResolve: null
    };

    function init() {
        el.hud = document.getElementById("hud");
        el.lap = document.getElementById("hud-lap");
        el.time = document.getElementById("hud-time");
        el.speed = document.getElementById("hud-speed");
        el.score = document.getElementById("hud-score");
        el.progressPlayer = document.getElementById("progress-player");
        el.progressBot = document.getElementById("progress-bot");
        el.menu = document.getElementById("menu");
        el.popup = document.getElementById("popup");
        el.popupQuestion = document.getElementById("popup-question");
        el.popupChoices = document.getElementById("popup-choices");
        el.popupFeedback = document.getElementById("popup-feedback");
        el.popupTimerFill = document.getElementById("popup-timer-fill");
        el.finish = document.getElementById("finish");
        el.finishTitle = document.getElementById("finish-title");
        el.finishStats = document.getElementById("finish-stats");
        el.startBtn = document.getElementById("start-btn");
        el.retryBtn = document.getElementById("retry-btn");
        el.canvas = document.getElementById("game");
    }

    function showMenu() {
        el.menu.classList.remove("hidden");
        el.hud.classList.add("hidden");
        el.popup.classList.add("hidden");
        el.finish.classList.add("hidden");
    }

    function showRacing() {
        el.menu.classList.add("hidden");
        el.hud.classList.remove("hidden");
        el.popup.classList.add("hidden");
        el.finish.classList.add("hidden");
    }

    function showFinish(won, stats) {
        el.finish.classList.remove("hidden");
        el.finishTitle.textContent = won ? "🏆 승리!" : "💨 패배...";
        el.finishTitle.className = won ? "win" : "lose";
        const correctRate = stats.totalProblems === 0 ? 0 :
            Math.round((stats.correctProblems / stats.totalProblems) * 100);
        el.finishStats.innerHTML = `
            <div><span class="label">총 시간</span>${stats.elapsed.toFixed(2)} 초</div>
            <div><span class="label">문제 정답</span>${stats.correctProblems} / ${stats.totalProblems} (${correctRate}%)</div>
        `;
    }

    function hideFinish() {
        el.finish.classList.add("hidden");
    }

    function updateHUD(data) {
        el.lap.textContent = `${Math.min(data.lap, data.totalLaps)}/${data.totalLaps}`;
        el.time.textContent = data.elapsed.toFixed(1);
        el.speed.textContent = Math.round(data.speedKmh);
        el.score.textContent = `${data.correct} / ${data.attempted}`;
        el.progressPlayer.style.width = `${Math.min(100, data.playerProgress * 100)}%`;
        el.progressBot.style.width = `${Math.min(100, data.botProgress * 100)}%`;
    }

    function showPopup(problem, onResolve) {
        popupState.active = true;
        popupState.problem = problem;
        popupState.timeLeft = POPUP_TIMEOUT;
        popupState.resolved = false;
        popupState.onResolve = onResolve;

        el.popupQuestion.textContent = problem.question;
        el.popupFeedback.classList.add("hidden");
        el.popupFeedback.textContent = "";

        el.popupChoices.innerHTML = "";
        problem.choices.forEach((choice, idx) => {
            const btn = document.createElement("button");
            btn.className = "choice-btn";
            btn.textContent = `${String.fromCharCode(65 + idx)}. ${choice}`;
            btn.onclick = () => submitAnswer(idx, btn);
            el.popupChoices.appendChild(btn);
        });

        el.popupTimerFill.style.transition = "none";
        el.popupTimerFill.style.width = "100%";
        // Force layout flush then enable transition
        void el.popupTimerFill.offsetWidth;

        el.popup.classList.remove("hidden");
    }

    function submitAnswer(idx, clickedBtn) {
        if (popupState.resolved) return;
        popupState.resolved = true;

        const problem = popupState.problem;
        const correct = idx === problem.correctIndex;

        // Highlight buttons
        Array.from(el.popupChoices.children).forEach((btn, i) => {
            btn.disabled = true;
            if (i === problem.correctIndex) btn.classList.add("correct");
            else if (btn === clickedBtn) btn.classList.add("wrong");
        });

        // Feedback
        el.popupFeedback.classList.remove("hidden");
        el.popupFeedback.textContent = (correct ? "✅ 정답! " : "❌ 오답. ") + problem.explanation;
        el.popupFeedback.className = "feedback " + (correct ? "correct" : "wrong");

        // Give brief read time then dismiss
        setTimeout(() => {
            closePopup();
            if (popupState.onResolve) popupState.onResolve(correct);
        }, correct ? 900 : 1600);
    }

    function tickPopupTimer(dt) {
        if (!popupState.active || popupState.resolved) return;
        popupState.timeLeft -= dt;
        const ratio = Math.max(0, popupState.timeLeft / POPUP_TIMEOUT);
        el.popupTimerFill.style.width = `${ratio * 100}%`;
        if (popupState.timeLeft <= 0) {
            // Timeout = wrong
            popupState.resolved = true;
            el.popupFeedback.classList.remove("hidden");
            el.popupFeedback.textContent = `⏰ 시간 초과! ${popupState.problem.explanation}`;
            el.popupFeedback.className = "feedback wrong";
            Array.from(el.popupChoices.children).forEach((btn, i) => {
                btn.disabled = true;
                if (i === popupState.problem.correctIndex) btn.classList.add("correct");
            });
            setTimeout(() => {
                closePopup();
                if (popupState.onResolve) popupState.onResolve(false);
            }, 1400);
        }
    }

    function closePopup() {
        popupState.active = false;
        el.popup.classList.add("hidden");
    }

    function isPopupActive() {
        return popupState.active;
    }

    function onStart(cb) { el.startBtn.addEventListener("click", cb); }
    function onRetry(cb) { el.retryBtn.addEventListener("click", cb); }

    function renderKart(ctx, width, height, speedFraction) {
        // Simple ground-level kart in lower-center of canvas
        const bob = Math.sin(performance.now() * 0.02 * Math.max(0.3, speedFraction)) * 2;
        const cx = width / 2;
        const cy = height - 70 + bob;
        ctx.font = "80px -apple-system, 'Segoe UI Emoji', 'Apple Color Emoji', sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("🏎️", cx, cy);
    }

    function renderBotOverlay(ctx, width, height, relativeProgress) {
        // relativeProgress = bot.progress - player.progress. Positive = bot ahead (visible).
        if (relativeProgress <= 0) return;
        // Render bot indicator shrinking as it pulls away
        const t = Math.min(1, relativeProgress * 4); // 0..1
        const size = 60 - t * 35;
        if (size < 18) return;
        ctx.font = `${size}px -apple-system, 'Segoe UI Emoji', sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const y = height * 0.55 - t * 40;
        ctx.fillText("🤖", width / 2, y);
    }

    function renderTitleBanner(ctx, width, height, text, subtitle) {
        ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
        ctx.fillRect(0, height / 2 - 60, width, 120);
        ctx.fillStyle = "#fff";
        ctx.font = "bold 56px -apple-system, sans-serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(text, width / 2, height / 2 - 10);
        if (subtitle) {
            ctx.font = "20px -apple-system, sans-serif";
            ctx.fillText(subtitle, width / 2, height / 2 + 30);
        }
    }

    return {
        init,
        showMenu,
        showRacing,
        showFinish,
        hideFinish,
        updateHUD,
        showPopup,
        tickPopupTimer,
        isPopupActive,
        onStart,
        onRetry,
        renderKart,
        renderBotOverlay,
        renderTitleBanner
    };
})();
