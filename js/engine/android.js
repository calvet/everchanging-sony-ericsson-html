// Small stand-ins for the Android/Java APIs the original code relies on, so the scene code can be
// ported from android/app/src/main/java almost line by line.

/** android.opengl.Matrix (column-major 4x4, same semantics, offsets dropped). */
export const Matrix = {
    setIdentityM(m) {
        m.fill(0);
        m[0] = m[5] = m[10] = m[15] = 1;
    },

    /** result = lhs * rhs. Safe when result aliases lhs or rhs. */
    multiplyMM(result, lhs, rhs) {
        const t = Matrix._tmp;
        for (let c = 0; c < 4; c++) {
            const r0 = rhs[c * 4], r1 = rhs[c * 4 + 1], r2 = rhs[c * 4 + 2], r3 = rhs[c * 4 + 3];
            t[c * 4] = lhs[0] * r0 + lhs[4] * r1 + lhs[8] * r2 + lhs[12] * r3;
            t[c * 4 + 1] = lhs[1] * r0 + lhs[5] * r1 + lhs[9] * r2 + lhs[13] * r3;
            t[c * 4 + 2] = lhs[2] * r0 + lhs[6] * r1 + lhs[10] * r2 + lhs[14] * r3;
            t[c * 4 + 3] = lhs[3] * r0 + lhs[7] * r1 + lhs[11] * r2 + lhs[15] * r3;
        }
        result.set(t);
    },

    /** m = m * translate(x, y, z) */
    translateM(m, x, y, z) {
        for (let i = 0; i < 4; i++) {
            m[12 + i] += m[i] * x + m[4 + i] * y + m[8 + i] * z;
        }
    },

    /** m = m * scale(x, y, z) */
    scaleM(m, x, y, z) {
        for (let i = 0; i < 4; i++) {
            m[i] *= x;
            m[4 + i] *= y;
            m[8 + i] *= z;
        }
    },

    /** Rotation of `angle` degrees around (x, y, z). Only the Z axis is used by the wallpaper. */
    setRotateM(m, angle, x, y, z) {
        const a = angle * Math.PI / 180;
        const s = Math.sin(a), c = Math.cos(a);
        Matrix.setIdentityM(m);
        if (x === 0 && y === 0 && z === 1) {
            m[0] = c; m[1] = s;
            m[4] = -s; m[5] = c;
            return;
        }
        const len = Math.hypot(x, y, z);
        x /= len; y /= len; z /= len;
        const nc = 1 - c;
        m[0] = x * x * nc + c; m[4] = x * y * nc - z * s; m[8] = z * x * nc + y * s;
        m[1] = x * y * nc + z * s; m[5] = y * y * nc + c; m[9] = y * z * nc - x * s;
        m[2] = z * x * nc - y * s; m[6] = y * z * nc + x * s; m[10] = z * z * nc + c;
    },

    orthoM(m, left, right, bottom, top, near, far) {
        const rw = 1 / (right - left), rh = 1 / (top - bottom), rd = 1 / (far - near);
        m.fill(0);
        m[0] = 2 * rw;
        m[5] = 2 * rh;
        m[10] = -2 * rd;
        m[12] = -(right + left) * rw;
        m[13] = -(top + bottom) * rh;
        m[14] = -(far + near) * rd;
        m[15] = 1;
    },

    _tmp: new Float32Array(16),
};

/** java.util.Random */
export class Random {
    /** nextInt(bound) -> [0, bound); nextInt() -> any 32-bit int */
    nextInt(bound) {
        if (bound === undefined) return (Math.random() * 4294967296 | 0);
        return Math.floor(Math.random() * bound);
    }

    nextFloat() {
        return Math.random();
    }

    nextDouble() {
        return Math.random();
    }

    nextBoolean() {
        return Math.random() < 0.5;
    }
}

/**
 * java.util.Calendar. All calendars share one clock, which can be frozen on a simulated date
 * (Clock.simulate) to preview any day/hour of the year.
 */
export const Clock = {
    offsetMillis: 0,
    now() {
        return Date.now() + Clock.offsetMillis;
    },
    /** Pass a Date to jump to it (time keeps running from there), or null to return to real time. */
    simulate(date) {
        Clock.offsetMillis = date ? date.getTime() - Date.now() : 0;
    },
};

export class Calendar {
    static YEAR = 1;
    static MONTH = 2;
    static DAY_OF_MONTH = 5;
    static DAY_OF_YEAR = 6;
    static DAY_OF_WEEK = 7;
    static HOUR_OF_DAY = 11;
    static MINUTE = 12;
    static SECOND = 13;
    static MILLISECOND = 14;

    static getInstance() {
        return new Calendar();
    }

    constructor() {
        this.date = new Date(Clock.now());
    }

    setTimeInMillis(millis) {
        this.date = new Date(millis);
    }

    getTimeInMillis() {
        return this.date.getTime();
    }

    get(field) {
        const d = this.date;
        switch (field) {
            case Calendar.YEAR: return d.getFullYear();
            case Calendar.MONTH: return d.getMonth(); // 0-based, like Java
            case Calendar.DAY_OF_MONTH: return d.getDate();
            case Calendar.DAY_OF_YEAR:
                return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
            case Calendar.DAY_OF_WEEK: return d.getDay() + 1; // SUNDAY = 1
            case Calendar.HOUR_OF_DAY: return d.getHours();
            case Calendar.MINUTE: return d.getMinutes();
            case Calendar.SECOND: return d.getSeconds();
            case Calendar.MILLISECOND: return d.getMilliseconds();
            default: throw new Error('Calendar field not supported: ' + field);
        }
    }
}

/** R.drawable.shape_147 -> 'shape_147' */
export const R = {
    drawable: new Proxy({}, { get: (_, name) => name }),
    dimen: new Proxy({}, { get: (_, name) => name }),
};
