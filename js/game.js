window.CK = window.CK || {};

window.CK.Game = (function () {
    const STATES = {
        MENU: "MENU",
        COUNTDOWN: "COUNTDOWN",
        RACING: "RACING",
        POPUP: "POPUP",
        FINISH: "FINISH"
    };

    const TOTAL_LAPS = 3;
    const POPUP_INTERVAL = 8.0;    // seconds between problem popups (racing time only)
    const POPUP_COOLDOWN = 4.0;    // delay after popup closes before another can be queued
    const COUNTDOWN_SECONDS = 3.0;

    const state = {
        state: STATES.MENU,
        elapsed: 0,
        countdownLeft: 0,
        lap: 1,
        lastZ: 0,
        popupTimer: POPUP_INTERVAL,
        popupCooldown: 0,
        correctProblems: 0,
        totalProblems: 0,
        attempted: 0,
        playerProgress: 0,    // 0..1 over 3 laps
        won: false,
        finished: false
    };

    function reset() {
        state.state = STATES.MENU;
        state.elapsed = 0;
        state.countdownLeft = 0;
        state.lap = 1;
        state.lastZ = 0;
        state.popupTimer = POPUP_INTERVAL;
        state.popupCooldown = 0;
        state.correctProblems = 0;
        state.totalProblems = 0;
        state.attempted = 0;
        state.playerProgress = 0;
        state.won = false;
        state.finished = false;
    }

    function startRace() {
        reset();
        window.CK.Player.reset();
        window.CK.Bot.reset();
        state.state = STATES.COUNTDOWN;
        state.countdownLeft = COUNTDOWN_SECONDS;
        window.CK.Input.setDrivingEnabled(false);
        window.CK.UI.showRacing();
    }

    function returnToMenu() {
        reset();
        window.CK.Player.reset();
        window.CK.Bot.reset();
        window.CK.Input.setDrivingEnabled(false);
        window.CK.UI.showMenu();
    }

    function update(dt) {
        if (state.state === STATES.MENU || state.state === STATES.FINISH) return;

        if (state.state === STATES.COUNTDOWN) {
            state.countdownLeft -= dt;
            if (state.countdownLeft <= 0) {
                state.state = STATES.RACING;
                window.CK.Input.setDrivingEnabled(true);
            }
            return;
        }

        if (state.state === STATES.POPUP) {
            window.CK.UI.tickPopupTimer(dt);
            // Race clock keeps running during popup — that's the student's time pressure
            state.elapsed += dt;
            // Bot keeps going (but a bit slower to feel fair)
            window.CK.Bot.update(dt * 0.6);
            updateProgress();
            checkWinCondition();
            return;
        }

        if (state.state === STATES.RACING) {
            state.elapsed += dt;
            if (state.popupCooldown > 0) state.popupCooldown -= dt;

            const trackLength = window.CK.Track.getTotalLength();
            const segment = window.CK.Track.getSegmentAt(window.CK.Player.state.z);
            const segmentLength = window.CK.Track.getSegmentLength();

            const beforeZ = window.CK.Player.state.z;
            window.CK.Player.update(dt, window.CK.Input.state, trackLength, segment, segmentLength);
            const afterZ = window.CK.Player.state.z;

            // Lap detection: z wrapped from near-end to near-start
            if (beforeZ > trackLength * 0.75 && afterZ < trackLength * 0.25) {
                state.lap += 1;
                if (state.lap > TOTAL_LAPS) {
                    state.won = true;
                    state.finished = true;
                    finish();
                    return;
                }
            }
            state.lastZ = afterZ;

            window.CK.Bot.update(dt);
            updateProgress();

            // Trigger problem popup
            state.popupTimer -= dt;
            if (state.popupTimer <= 0 && state.popupCooldown <= 0) {
                openProblem();
                state.popupTimer = POPUP_INTERVAL + (Math.random() - 0.5) * 2;
            }

            checkWinCondition();
        }
    }

    function updateProgress() {
        const trackLength = window.CK.Track.getTotalLength();
        const lapFraction = window.CK.Player.state.z / trackLength;
        state.playerProgress = (state.lap - 1 + lapFraction) / TOTAL_LAPS;
        if (state.playerProgress > 1) state.playerProgress = 1;
    }

    function checkWinCondition() {
        if (state.finished) return;
        const botProgress = window.CK.Bot.getProgress();
        if (botProgress >= 1.0 && state.playerProgress < 1.0) {
            state.won = false;
            state.finished = true;
            finish();
        }
    }

    function openProblem() {
        const problem = window.CK.pickProblem();
        state.totalProblems += 1;
        state.attempted += 1;
        state.state = STATES.POPUP;
        window.CK.Input.setDrivingEnabled(false);
        window.CK.UI.showPopup(problem, (correct) => {
            if (correct) {
                state.correctProblems += 1;
                window.CK.Player.boost();
            } else {
                window.CK.Player.slow();
            }
            state.popupCooldown = POPUP_COOLDOWN;
            state.state = STATES.RACING;
            window.CK.Input.setDrivingEnabled(true);
        });
    }

    function finish() {
        state.state = STATES.FINISH;
        window.CK.Input.setDrivingEnabled(false);
        window.CK.UI.showFinish(state.won, {
            elapsed: state.elapsed,
            correctProblems: state.correctProblems,
            totalProblems: state.totalProblems
        });
    }

    function getHUDData() {
        return {
            lap: state.lap,
            totalLaps: TOTAL_LAPS,
            elapsed: state.elapsed,
            speedKmh: Math.round(window.CK.Player.getEffectiveSpeed() / 100),  // arbitrary display scale
            correct: state.correctProblems,
            attempted: state.attempted,
            playerProgress: state.playerProgress,
            botProgress: window.CK.Bot.getProgress()
        };
    }

    function getState() { return state.state; }
    function getCountdownLeft() { return state.countdownLeft; }
    function isRacingLike() {
        return state.state === STATES.RACING ||
               state.state === STATES.POPUP ||
               state.state === STATES.COUNTDOWN;
    }

    return {
        STATES,
        reset,
        startRace,
        returnToMenu,
        update,
        getHUDData,
        getState,
        getCountdownLeft,
        isRacingLike
    };
})();
