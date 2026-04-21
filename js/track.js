window.CK = window.CK || {};

window.CK.Track = (function () {
    const SEGMENT_LENGTH = 200;
    const ROAD_WIDTH = 2000;
    const DRAW_DISTANCE = 200;
    const FIELD_OF_VIEW = 100;
    const CAMERA_HEIGHT = 1500;
    const RUMBLE_LENGTH = 3;

    const LANES = 3;

    const COLORS = {
        SKY_TOP: "#5bb9ff",
        SKY_BOTTOM: "#b8e2ff",
        LIGHT: {
            road: "#6b6b6b",
            grass: "#4caf50",
            rumble: "#ffffff",
            lane: "#cccccc"
        },
        DARK: {
            road: "#5c5c5c",
            grass: "#43a047",
            rumble: "#c62828",
            lane: "#5c5c5c"
        },
        START: {
            road: "#ffffff",
            grass: "#43a047",
            rumble: "#ffffff"
        },
        FINISH: {
            road: "#222222",
            grass: "#43a047",
            rumble: "#ffffff"
        }
    };

    let segments = [];
    let totalLength = 0;
    let cameraDepth = 1 / Math.tan((FIELD_OF_VIEW / 2) * Math.PI / 180);

    function addSegment(curve, y) {
        const n = segments.length;
        segments.push({
            index: n,
            curve: curve,
            p1: { world: { y: lastY(), z: n * SEGMENT_LENGTH }, camera: {}, screen: {} },
            p2: { world: { y: y, z: (n + 1) * SEGMENT_LENGTH }, camera: {}, screen: {} },
            color: Math.floor(n / RUMBLE_LENGTH) % 2 ? COLORS.DARK : COLORS.LIGHT
        });
    }

    function lastY() {
        return segments.length === 0 ? 0 : segments[segments.length - 1].p2.world.y;
    }

    function easeIn(a, b, percent) { return a + (b - a) * Math.pow(percent, 2); }
    function easeOut(a, b, percent) { return a + (b - a) * (1 - Math.pow(1 - percent, 2)); }
    function easeInOut(a, b, percent) { return a + (b - a) * ((-Math.cos(percent * Math.PI) / 2) + 0.5); }

    function addRoad(enter, hold, leave, curve, y) {
        const startY = lastY();
        const endY = startY + (y || 0) * SEGMENT_LENGTH;
        const total = enter + hold + leave;
        for (let n = 0; n < enter; n++) {
            addSegment(easeIn(0, curve, n / enter), easeInOut(startY, endY, n / total));
        }
        for (let n = 0; n < hold; n++) {
            addSegment(curve, easeInOut(startY, endY, (enter + n) / total));
        }
        for (let n = 0; n < leave; n++) {
            addSegment(easeInOut(curve, 0, n / leave), easeInOut(startY, endY, (enter + hold + n) / total));
        }
    }

    function addStraight(num) { addRoad(num, num, num, 0, 0); }
    function addCurve(num, curve, height) { addRoad(num, num, num, curve, height || 0); }
    function addHill(num, height) { addRoad(num, num, num, 0, height); }

    function build() {
        segments = [];

        addStraight(50);
        addCurve(40, 3, 0);
        addStraight(20);
        addCurve(40, -4, 2);
        addHill(30, -2);
        addStraight(30);
        addCurve(50, 5, 0);
        addStraight(20);
        addCurve(40, -3, -2);
        addStraight(30);
        addHill(40, 3);
        addCurve(40, 4, 0);
        addStraight(40);

        if (segments.length >= 2) {
            segments[0].color = COLORS.START;
            segments[1].color = COLORS.START;
            segments[segments.length - 1].color = COLORS.FINISH;
            segments[segments.length - 2].color = COLORS.FINISH;
        }

        totalLength = segments.length * SEGMENT_LENGTH;
    }

    function findSegment(z) {
        return segments[Math.floor(z / SEGMENT_LENGTH) % segments.length];
    }

    function project(p, cameraX, cameraY, cameraZ, cameraDepthVal, width, height, roadWidth) {
        p.camera.x = (p.world.x || 0) - cameraX;
        p.camera.y = (p.world.y || 0) - cameraY;
        p.camera.z = (p.world.z || 0) - cameraZ;
        p.screen.scale = cameraDepthVal / p.camera.z;
        p.screen.x = Math.round((width / 2) + (p.screen.scale * p.camera.x * width / 2));
        p.screen.y = Math.round((height / 2) - (p.screen.scale * p.camera.y * height / 2));
        p.screen.w = Math.round((p.screen.scale * roadWidth * width / 2));
    }

    function render(ctx, width, height, playerZ, playerX) {
        const baseSegment = findSegment(playerZ);
        const basePercent = (playerZ % SEGMENT_LENGTH) / SEGMENT_LENGTH;
        const playerY = interpolate(baseSegment.p1.world.y, baseSegment.p2.world.y, basePercent);
        const maxY = height;

        let x = 0;
        let dx = -(baseSegment.curve * basePercent);

        // Sky
        const sky = ctx.createLinearGradient(0, 0, 0, height / 2);
        sky.addColorStop(0, COLORS.SKY_TOP);
        sky.addColorStop(1, COLORS.SKY_BOTTOM);
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, width, height);

        let lastMaxY = maxY;

        for (let n = 0; n < DRAW_DISTANCE; n++) {
            const segment = segments[(baseSegment.index + n) % segments.length];
            const looped = segment.index < baseSegment.index;
            const camZ = playerZ - (looped ? totalLength : 0);

            project(segment.p1, (playerX * ROAD_WIDTH) - x, playerY + CAMERA_HEIGHT, camZ, cameraDepth, width, height, ROAD_WIDTH);
            project(segment.p2, (playerX * ROAD_WIDTH) - x - dx, playerY + CAMERA_HEIGHT, camZ, cameraDepth, width, height, ROAD_WIDTH);

            x = x + dx;
            dx = dx + segment.curve;

            if (segment.p1.camera.z <= cameraDepth ||
                segment.p2.screen.y >= segment.p1.screen.y ||
                segment.p2.screen.y >= lastMaxY) {
                continue;
            }

            renderSegment(ctx, width,
                segment.p1.screen.x, segment.p1.screen.y, segment.p1.screen.w,
                segment.p2.screen.x, segment.p2.screen.y, segment.p2.screen.w,
                segment.color);

            lastMaxY = segment.p2.screen.y;
        }
    }

    function renderSegment(ctx, width, x1, y1, w1, x2, y2, w2, color) {
        const r1 = rumbleWidth(w1), r2 = rumbleWidth(w2);
        const l1 = laneMarkerWidth(w1), l2 = laneMarkerWidth(w2);

        // Grass
        ctx.fillStyle = color.grass;
        ctx.fillRect(0, y2, width, y1 - y2);

        // Rumble strips
        polygon(ctx, x1 - w1 - r1, y1, x1 - w1, y1, x2 - w2, y2, x2 - w2 - r2, y2, color.rumble);
        polygon(ctx, x1 + w1 + r1, y1, x1 + w1, y1, x2 + w2, y2, x2 + w2 + r2, y2, color.rumble);

        // Road
        polygon(ctx, x1 - w1, y1, x1 + w1, y1, x2 + w2, y2, x2 - w2, y2, color.road);

        // Lane markers
        if (color.lane) {
            const laneW1 = (w1 * 2) / LANES;
            const laneW2 = (w2 * 2) / LANES;
            let lane1 = x1 - w1 + laneW1;
            let lane2 = x2 - w2 + laneW2;
            for (let lane = 1; lane < LANES; lane++) {
                polygon(ctx, lane1 - l1 / 2, y1, lane1 + l1 / 2, y1, lane2 + l2 / 2, y2, lane2 - l2 / 2, y2, color.lane);
                lane1 += laneW1;
                lane2 += laneW2;
            }
        }
    }

    function rumbleWidth(projectedRoadWidth) {
        return projectedRoadWidth / Math.max(6, 2 * LANES);
    }

    function laneMarkerWidth(projectedRoadWidth) {
        return projectedRoadWidth / Math.max(32, 8 * LANES);
    }

    function polygon(ctx, x1, y1, x2, y2, x3, y3, x4, y4, color) {
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.lineTo(x4, y4);
        ctx.closePath();
        ctx.fill();
    }

    function interpolate(a, b, percent) {
        return a + (b - a) * percent;
    }

    function getTotalLength() { return totalLength; }
    function getRoadWidth() { return ROAD_WIDTH; }
    function getSegmentLength() { return SEGMENT_LENGTH; }
    function getSegmentAt(z) { return findSegment(z); }

    return {
        build,
        render,
        getTotalLength,
        getRoadWidth,
        getSegmentLength,
        getSegmentAt
    };
})();
