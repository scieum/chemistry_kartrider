window.CK = window.CK || {};

window.CK.Player = (function () {
    const MAX_SPEED = 12000;         // world units per second
    const ACCEL = 6000;
    const BRAKE_DECEL = 9000;
    const COAST_DECEL = 2500;
    const OFFROAD_DECEL = 8000;
    const OFFROAD_MAX = 4000;
    const CENTRIFUGAL = 0.28;         // curve push strength
    const STEERING = 2.5;             // lateral speed (playerX units per second) at full steer

    const state = {
        z: 0,
        x: 0,           // -1..+1 relative to road center (1 = right edge)
        speed: 0,
        boostTimer: 0,
        slowTimer: 0
    };

    function reset() {
        state.z = 0;
        state.x = 0;
        state.speed = 0;
        state.boostTimer = 0;
        state.slowTimer = 0;
    }

    function update(dt, input, trackLength, segment, segmentLength) {
        // Apply accel / brake / coast
        if (input.accel) {
            state.speed += ACCEL * dt;
        } else if (input.brake) {
            state.speed -= BRAKE_DECEL * dt;
        } else {
            state.speed -= COAST_DECEL * dt;
        }

        // Clamp
        if (state.speed < 0) state.speed = 0;
        if (state.speed > MAX_SPEED) state.speed = MAX_SPEED;

        // Off-road penalty
        const offRoad = Math.abs(state.x) > 1;
        if (offRoad) {
            state.speed -= OFFROAD_DECEL * dt;
            if (state.speed < 0) state.speed = 0;
            if (state.speed > OFFROAD_MAX) state.speed = OFFROAD_MAX;
        }

        // Steering — effect scales with speed so high speed = more responsive but also more centrifugal
        const speedRatio = state.speed / MAX_SPEED;
        const dx = dt * STEERING * speedRatio;
        if (input.left) state.x -= dx;
        if (input.right) state.x += dx;

        // Centrifugal force from curve
        if (segment) {
            state.x -= dx * speedRatio * segment.curve * CENTRIFUGAL;
        }

        // Clamp lateral (allow a bit off-road to force the speed penalty)
        if (state.x < -2) state.x = -2;
        if (state.x > 2) state.x = 2;

        // Tick boost/slow timers
        if (state.boostTimer > 0) state.boostTimer -= dt;
        if (state.slowTimer > 0) state.slowTimer -= dt;

        // Advance Z with transient multiplier (doesn't compound into base speed)
        const mul = state.boostTimer > 0 ? 1.5 : (state.slowTimer > 0 ? 0.4 : 1.0);
        state.z += state.speed * mul * dt;

        // Loop z
        while (state.z >= trackLength) state.z -= trackLength;
        while (state.z < 0) state.z += trackLength;
    }

    function boost() { state.boostTimer = 2.0; state.slowTimer = 0; }
    function slow() { state.slowTimer = 2.0; state.boostTimer = 0; }

    function getEffectiveSpeed() {
        const mul = state.boostTimer > 0 ? 1.5 : (state.slowTimer > 0 ? 0.4 : 1.0);
        return state.speed * mul;
    }

    function getSpeedFraction() {
        return Math.min(1.6, getEffectiveSpeed() / MAX_SPEED);
    }

    return {
        state,
        reset,
        update,
        boost,
        slow,
        getSpeedFraction,
        getEffectiveSpeed,
        MAX_SPEED
    };
})();
