window.CK = window.CK || {};

window.CK.Bot = (function () {
    // Target: finish 3 laps in roughly TARGET_SECONDS
    const TARGET_SECONDS = 85;
    const TOTAL_PROGRESS = 1.0;

    const state = {
        progress: 0,
        paceMul: 1.0,
        nextJitterAt: 0,
        elapsed: 0
    };

    function reset() {
        state.progress = 0;
        state.paceMul = 1.0;
        state.nextJitterAt = 3 + Math.random() * 4;
        state.elapsed = 0;
    }

    function update(dt) {
        state.elapsed += dt;

        // Re-roll pace periodically to simulate bot answering problems (right/wrong)
        if (state.elapsed >= state.nextJitterAt) {
            const r = Math.random();
            if (r < 0.2) {
                state.paceMul = 0.55;       // got a "wrong answer"
            } else if (r < 0.55) {
                state.paceMul = 1.25;       // got a "boost"
            } else {
                state.paceMul = 0.95 + Math.random() * 0.15;
            }
            state.nextJitterAt = state.elapsed + 4 + Math.random() * 5;
        }

        const baseRate = TOTAL_PROGRESS / TARGET_SECONDS;
        state.progress += baseRate * state.paceMul * dt;
        if (state.progress > 1.2) state.progress = 1.2;
    }

    function getProgress() { return state.progress; }

    return {
        state,
        reset,
        update,
        getProgress
    };
})();
