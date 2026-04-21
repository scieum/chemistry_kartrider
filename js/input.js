window.CK = window.CK || {};

window.CK.Input = (function () {
    const state = {
        left: false,
        right: false,
        accel: false,
        brake: false,
        enter: false,
        retry: false
    };

    const keyMap = {
        ArrowLeft: "left",
        a: "left",
        A: "left",
        ArrowRight: "right",
        d: "right",
        D: "right",
        ArrowUp: "accel",
        w: "accel",
        W: "accel",
        ArrowDown: "brake",
        s: "brake",
        S: "brake",
        Enter: "enter",
        " ": "enter",
        r: "retry",
        R: "retry"
    };

    let enabled = true;

    function onKeyDown(e) {
        if (!enabled) return;
        const action = keyMap[e.key];
        if (action) {
            state[action] = true;
            if (action === "accel" || action === "brake" || action === "left" || action === "right") {
                e.preventDefault();
            }
        }
    }

    function onKeyUp(e) {
        const action = keyMap[e.key];
        if (action) state[action] = false;
    }

    function reset() {
        for (const k of Object.keys(state)) state[k] = false;
    }

    function install() {
        window.addEventListener("keydown", onKeyDown);
        window.addEventListener("keyup", onKeyUp);
        window.addEventListener("blur", reset);
    }

    return {
        state,
        install,
        reset,
        setDrivingEnabled(on) { enabled = on; if (!on) reset(); }
    };
})();
