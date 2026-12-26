// Port of EverchangingRender.java: decides which animation plays (by month, day and hour) and
// drives all scenes.

import { isChineseNewYear } from './specialDates.js';
import { Calendar, Clock } from './engine/android.js';
import { Scene, ShortTypes } from './engine/core.js';
import { BackgroundScene } from './scenes/BackgroundScene.js';
import { BatsScene } from './scenes/BatsScene.js';
import { ButterFliesScene } from './scenes/ButterFliesScene.js';
import { CrystalBlickScene } from './scenes/CrystalBlickScene.js';
import { DandelionsScene } from './scenes/DandelionsScene.js';
import { EyesScene } from './scenes/EyesScene.js';
import { FairiesScene } from './scenes/FairiesScene.js';
import { FireFliesScene } from './scenes/FireFliesScene.js';
import { FireWorksScene } from './scenes/FireWorksScene.js';
import { HeartsScene } from './scenes/HeartsScene.js';
import { LeavesScene } from './scenes/LeavesScene.js';
import { PetalsScene } from './scenes/PetalsScene.js';
import { RainsScene } from './scenes/RainsScene.js';
import { SnowsScene } from './scenes/SnowsScene.js';
import { TouchBlickScene } from './scenes/TouchBlickScene.js';
import { ValentinesScene } from './scenes/ValentinesScene.js';

const { B, BA, CB, D, E, F, FF, FW, H, L, P, R, S, V } = ShortTypes;

/*
 * TIME ANIMATION: one row per "day type", one column per hour (0-23).
 * B:butterflies, BA:bats, D:dandelions, E:eyes, F:fairies, FF:fireflies, FW:fireworks, H:hearts,
 * L:leaves, P:petals, R:rain, S:snow, V:valentines, CB:crystal blick (the idle animation)
 */
// @formatter:off
export const TimeAnimation = [
/* 01 | 00 */ [ E,  E, CB,  E,  E, CB, FF, FF, CB,  B,  B, CB, CB,  B,  B, CB,  B,  B, CB, CB, FF, FF, FF, CB],
/* 02 | 01 */ [FF, FF,  E,  E, CB,  E,  E, CB, FF, FF, CB, CB,  R,  R, CB,  B,  B,  R,  R, CB, FF, FF,  R,  R],
/* 03 | 02 */ [CB, FF, FF, CB, CB, FF, FF, FF, CB, CB,  R,  R,  R, CB, CB,  R,  R, CB, CB, FF, FF, CB, FF, FF],
/* 04 | 03 */ [ E,  E,  E,  E, CB, CB, FF, FF, CB,  B,  B,  D,  D, CB,  D,  D,  D, CB, CB, CB, FF, FF, FF, CB],
/* 05 | 04 */ [CB, CB,  E,  E,  E, CB, FF, FF, CB, CB,  P,  P, CB,  P,  P,  P, CB, CB, CB, CB, FF, FF, FF, CB],
/* 06 | 05 */ [CB,  E,  E,  E,  E, CB, FF, FF, CB, CB,  B,  B,  P,  P, CB,  B,  B,  P,  P, FF, FF, CB, FF, FF],
/* 07 | 06 */ [CB, FF, FF, CB, CB, FF, FF, FF, CB, CB,  L,  L, CB, CB, CB,  L,  L,  L, CB, FF, FF, CB, FF, FF],
/* 08 | 07 */ [CB, CB, CB, CB, CB,  R,  R, CB, CB,  R,  R, CB,  R,  R,  L,  L, CB,  L,  L, CB,  R,  R, FF, FF],
/* 09 | 08 */ [CB, FF, FF,  S,  S, FF, FF, FF, CB, CB, CB,  S,  S, CB,  S,  S, CB, CB, CB, FF, FF, CB, FF, FF],
/* 10 | 09 */ [ E,  E, CB,  E,  E,  S,  S, CB, CB,  S,  S, CB, CB, CB,  S,  S, CB, CB,  S,  S, CB, CB,  S,  S],
/* 11 | 10 */ [ E,  E,  E,  E, CB, CB, FF, FF, CB,  D,  D,  D, CB,  D,  D,  D,  D,  D, CB, CB, FF, FF, FF, CB],
/* 12 | 11 */ [ E,  E,  F,  F,  F, CB, FF, FF, CB,  B,  B,  D,  D, CB,  D,  D,  D, CB, CB, CB, FF, FF, FF, CB], // Fairies day (modified from the original theme)
/*  C | 12 */ [ S,  S,  S, CB,  S,  S, CB, CB,  S,  S, CB, CB,  S,  S,  S,  S, CB,  S,  S, CB,  S,  S,  S, CB], // Christmas
/*  N | 13 */ [FW, FW, FW, FW, FW, CB, FF, FF, CB, CB, CB, CB,  B,  B, CB, CB,  B,  B, CB, CB, FF, FF, CB, CB], // New Year
/* Ch | 14 */ [CB, CB,  E,  E,  E, CB, FF, FF, CB, CB,  B,  B, FW, FW, CB,  B,  B, CB, FW, FW, FF, FF, FW, FW], // Chinese New Year
/*  V | 15 */ [ H,  H,  V,  V,  V,  V,  V,  H,  H,  B,  B,  V,  V,  H,  H,  B,  B,  H,  H,  V,  V,  H,  H,  H], // Valentine's day
/*  H | 16 */ [ E,  E,  E,  E, BA, BA, FF, FF, CB, BA, BA, BA, BA,  E,  E, CB, BA, BA,  E,  E, FF, FF,  E,  E], // Halloween
];

/* DAY ANIMATION: [month][day of month - 1] -> row of TimeAnimation */
export const DayAnimation = [
    [13, 0, 4, 5, 0, 4, 4, 0, 0, 5, 5, 0, 4,  4, 4,  0, 0, 0, 5,  0, 0, 0,  0,  1,  1, 0, 0, 0, 0,  0,  0],
    [ 0, 0, 0, 4, 4, 5, 0, 0, 5, 5, 5, 5, 1, 15, 0,  0, 0, 3, 3, 10, 1, 1,  3,  3,  1, 1, 2, 2, 1,  1,  3],
    [ 3, 6, 6, 7, 7, 6, 6, 7, 0, 2, 2, 3, 3, 10, 3, 10, 1, 2, 2,  0, 3, 3, 10, 10,  3, 0, 3, 3, 3, 10, 10],
    [10, 2, 9, 9, 8, 9, 8, 8, 9, 9, 9, 8, 8,  8, 9,  8, 8, 7, 8, 10, 3, 3, 10,  3,  3, 3, 3, 0, 0,  0,  4],
    [ 0, 0, 4, 5, 0, 4, 4, 0, 0, 5, 5, 0, 4,  4, 4,  0, 0, 0, 5,  0, 0, 0,  0,  1,  1, 0, 0, 0, 0,  0,  0],
    [ 0, 0, 0, 4, 4, 5, 0, 0, 5, 5, 5, 5, 1,  1, 0,  0, 0, 3, 3, 10, 1, 1,  3, 11,  1, 1, 2, 2, 1,  1,  3],
    [ 3, 6, 6, 7, 7, 6, 6, 7, 0, 2, 2, 3, 3, 10, 3, 10, 1, 2, 2,  0, 3, 3, 10, 10,  3, 0, 3, 3, 3, 10, 10],
    [10, 2, 9, 9, 8, 9, 8, 8, 9, 9, 9, 8, 8,  8, 9,  8, 8, 7, 8, 10, 3, 3, 10,  3,  3, 3, 3, 0, 0,  0,  4],
    [ 0, 0, 4, 5, 0, 4, 4, 0, 0, 5, 5, 0, 4,  4, 4,  0, 0, 0, 5,  0, 0, 0,  0,  1,  1, 0, 0, 0, 0,  0,  0],
    [ 0, 0, 0, 4, 4, 5, 0, 0, 5, 5, 5, 5, 1,  1, 0,  0, 0, 3, 3, 10, 1, 1,  3,  3,  1, 1, 2, 2, 1,  1, 16],
    [ 3, 6, 6, 7, 7, 6, 6, 7, 0, 2, 2, 3, 3, 10, 3, 10, 1, 2, 2,  0, 3, 3, 10, 10,  3, 0, 3, 3, 3, 10, 10],
    [10, 2, 9, 9, 8, 9, 8, 8, 9, 9, 9, 8, 8,  8, 9,  8, 8, 7, 8, 10, 3, 3, 10, 12, 12, 3, 3, 0, 0,  0,  4],
];

const CHINESE_NEW_YEAR_ANIMATION = 14;
/** Rows of TimeAnimation from this one on belong to special days. */
const FIRST_SPECIAL_ANIMATION = 12;
// @formatter:on

const UPDATE_CALENDAR_DELAY_MILLIS = 40000;

export class EverchangingRender {
    constructor(context) {
        this.context = context;
        this.gl = context.gl;
        this.calendar = Calendar.getInstance();
        this.visible = true;
        this.downTap = false;
        this.scenes = [];
        this.posX = 0;
        this.posY = 0;
        this.lastCalendarUpdateTimeMillis = performance.now();
        this.lastSceneMaxFps = Scene.MINIMUM_FPS;
        /** Web addition: when set (a ShortTypes value), overrides the scheduled animation. */
        this.forcedScene = null;
        /** Web addition: ShortTypes.R or S while it really rains or snows outside, else null. */
        this.weatherScene = null;
        this.restartPending = false;
    }

    /** Pointer position in canvas pixels. */
    onTouchEvent(down, x, y) {
        if (x !== undefined) {
            this.posX = x;
            this.posY = y;
        }
        this.downTap = down;
    }

    onSurfaceCreated() {
        const { gl, context, calendar, scenes } = this;
        gl.clearColor(0, 0, 0, 1);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

        scenes.push(new BackgroundScene(context, calendar));   /* Only background. */
        scenes.push(new EyesScene(context, calendar));         /* Second background. 20 FPS Scene */
        scenes.push(new CrystalBlickScene(context));           /* Background glints */
        scenes.push(new ValentinesScene(context));             /* Background */
        scenes.push(new BatsScene(context));                   /* Maybe background */
        scenes.push(new HeartsScene(context, calendar));       /* Weather events (rain, snow) are slightly behind */
        scenes.push(new RainsScene(context, calendar));        /* -- */
        scenes.push(new SnowsScene(context, calendar));        /* -- */
        scenes.push(new FairiesScene(context));                /* Front animations. The order is not important */
        scenes.push(new ButterFliesScene(context, calendar));  /* -- */
        scenes.push(new DandelionsScene(context, calendar));   /* -- */
        scenes.push(new FireFliesScene(context, calendar));    /* -- */
        scenes.push(new LeavesScene(context, calendar));       /* -- */
        scenes.push(new PetalsScene(context));                 /* -- */
        scenes.push(new FireWorksScene(context, calendar));    /* -- and towards the end */
        scenes.push(new TouchBlickScene(context));             /* Always on top */
    }

    /** width/height in canvas pixels */
    onSurfaceChanged(width, height) {
        const displayRotation = 0;
        const ratio = height / width;
        let surfaceWidth = 240;
        let surfaceHeight = Math.trunc(surfaceWidth * ratio);
        if (ratio < 320 / 240) {
            // Web addition: a window wider than the theme's 240x320 keeps the stage 320 high and
            // makes it wider instead, so nothing is drawn larger than on the portrait stage. The
            // Android code kept 240 across, which zooms everything in on a landscape screen.
            surfaceHeight = 320;
            surfaceWidth = Math.round(surfaceHeight / ratio);
        }
        this.gl.viewport(0, 0, width, height);

        const scaleImageHeight = surfaceHeight / 320;
        const scaleImageWidth = surfaceWidth / width;

        for (const scene of this.scenes) {
            if (scene.sceneType === ShortTypes.TB) {
                scene.setupPosition(surfaceWidth, surfaceHeight, scaleImageWidth, displayRotation);
            } else {
                scene.setupPosition(surfaceWidth, surfaceHeight, scaleImageHeight, displayRotation);
            }
        }
    }

    /** The animation scheduled for the calendar's month, day and hour. */
    getScheduledAnim() {
        const currentMonth = this.calendar.get(Calendar.MONTH);
        const currentDay = this.calendar.get(Calendar.DAY_OF_MONTH) - 1;
        const currentHour = this.calendar.get(Calendar.HOUR_OF_DAY);
        // Christmas (24 and 25/12) and the last day of the year follow the original theme; the
        // Android table had them on ordinary days. Chinese New Year moves, so it is not in the table.
        const currentDayAnim = isChineseNewYear(this.calendar)
            ? CHINESE_NEW_YEAR_ANIMATION
            : DayAnimation[currentMonth][currentDay];
        // Web addition: the real weather takes the place of the animation of an ordinary day
        // (the days with a table of their own, from Christmas on, keep theirs)
        if (this.weatherScene !== null && currentDayAnim < FIRST_SPECIAL_ANIMATION) return this.weatherScene;
        return TimeAnimation[currentDayAnim][currentHour];
    }

    getAnim() {
        return this.forcedScene ?? this.getScheduledAnim();
    }

    /** The scene that draws the background and foreground. */
    get backgroundScene() {
        return this.scenes[0];
    }

    /**
     * Web addition: scenes choose how many objects to create when they become active. This makes
     * the current one become active again (one update with no active scene), so a change such as
     * Context.forceSpecialDay takes effect right away.
     */
    restartActiveScene() {
        this.restartPending = true;
    }

    update() {
        const currentScene = this.restartPending ? ShortTypes.DF : this.getAnim();
        this.restartPending = false;

        // The frame rate is settled before any scene updates. The Android code computed it while
        // looping, so the 20 FPS scenes (eyes, fireworks) were told a partial value and ran at
        // double speed next to a 40 FPS scene. The scheduled scene also counts while it has no
        // objects yet, so its spawn timer always ticks at the rate it was designed for
        // (upstream issue #48).
        let maxFps = Scene.MINIMUM_FPS;
        for (const scene of this.scenes) {
            if (scene.hasObjectsInUse() || scene.sceneType === currentScene) {
                maxFps = Math.max(maxFps, scene.getFps());
            }
        }
        this.lastSceneMaxFps = maxFps;

        for (const scene of this.scenes) {
            const createObject = scene.sceneType === currentScene;
            switch (scene.sceneType) {
                case ShortTypes.BG:
                    scene.update();
                    break;
                case ShortTypes.E:
                case ShortTypes.FW:
                    scene.update(createObject, this.lastSceneMaxFps);
                    break;
                case ShortTypes.TB:
                    scene.update(this.downTap, this.posX, this.posY);
                    break;
                default:
                    scene.update(createObject);
                    break;
            }
        }

        if (performance.now() >= this.lastCalendarUpdateTimeMillis + UPDATE_CALENDAR_DELAY_MILLIS) {
            this.forceUpdateCalendar();
        }
    }

    forceUpdateCalendar() {
        this.lastCalendarUpdateTimeMillis = performance.now();
        this.calendar.setTimeInMillis(Clock.now());
    }

    setVisible(visible) {
        this.visible = visible;
    }

    render() {
        if (this.visible) {
            const gl = this.gl;
            gl.clear(gl.COLOR_BUFFER_BIT);
            for (const scene of this.scenes) scene.render();
        }
    }
}
