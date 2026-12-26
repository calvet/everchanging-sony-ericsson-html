import { Calendar } from '../engine/android.js';
import { Scene, ShortTypes } from '../engine/core.js';
import { isChineseNewYear } from '../specialDates.js';
import { Background } from './Background.js';
import { Foreground } from './Foreground.js';

export class BackgroundScene extends Scene {
    constructor(context, calendar) {
        super(ShortTypes.BG);
        this.calendar = calendar;
        this.background = new Background(context);
        this.foreground = new Foreground(context);
        this.currentSeason = 0;
        this.currentForeground = 0;
        this.currentTimesOfDay = 0;
        /** Web additions (scene menu): when not null they replace what the date and hour decide. */
        this.forcedForeground = null; // 0-7, index in Foreground's texture list
        this.forcedTimesOfDay = null; // 0-6
        /**
         * Web addition: today's real sunrise and sunset, in minutes from midnight
         * ({ sunrise, sunset }), or null to use the fixed hours of the theme.
         */
        this.sunTimes = null;
    }

    hasObjectsInUse() {
        // Do not make background affect other scene FPS
        return false;
    }

    GetDateTime() {
        const currentMonth = this.calendar.get(Calendar.MONTH) + 1;
        const currentDay = this.calendar.get(Calendar.DAY_OF_MONTH);
        const currentHour = this.calendar.get(Calendar.HOUR_OF_DAY);

        let r_day = currentDay;
        if (r_day > 30) r_day = 30;

        // The season changes every 10 days, cycling through the 4 palettes
        this.currentSeason = Math.trunc(((r_day - 1) + ((currentMonth - 1) * 30)) / 10) % 4;
        this.currentForeground = this.currentSeason;

        // New Year
        if ((currentMonth === 1 && currentDay === 1) ||
            (currentMonth === 12 && currentDay === 31)) {
            this.currentSeason = 4;
            this.currentForeground = 4;
        }

        // Orthodox Christmas and Valentine's day
        if ((currentMonth === 1 && currentDay === 6) ||
            (currentMonth === 1 && currentDay === 7) ||
            (currentMonth === 2 && currentDay === 14)) {
            this.currentSeason = 4;
            this.currentForeground = 6;
        }

        // Halloween
        if (currentMonth === 10 && currentDay === 31) {
            this.currentSeason = 1;
            this.currentForeground = 7;
        }

        // Christmas
        if ((currentMonth === 12 && currentDay === 24) ||
            (currentMonth === 12 && currentDay === 25)) {
            this.currentSeason = 4;
            this.currentForeground = 5;
        }

        // Chinese New Year: the red scenery the theme has for it, never shown by the Android port
        if (isChineseNewYear(this.calendar)) {
            this.currentSeason = 5;
            this.currentForeground = 5;
        }

        if (currentHour === 0) this.currentTimesOfDay = 6;
        if (currentHour > 0) this.currentTimesOfDay = 0;
        if (currentHour > 6) this.currentTimesOfDay = 1;
        if (currentHour > 7) this.currentTimesOfDay = 2;
        if (currentHour > 8) this.currentTimesOfDay = 3;
        if (currentHour > 18) this.currentTimesOfDay = 4;
        if (currentHour > 19) this.currentTimesOfDay = 5;
        if (currentHour > 20) this.currentTimesOfDay = 6;

        if (this.sunTimes !== null) {
            // The theme has the sun rising at 7h and setting at 20h: the same steps, moved to
            // the real sunrise and sunset. Night (6) and the small hours (0) meet at 1h as before.
            const { sunrise, sunset } = this.sunTimes;
            const minute = currentHour * 60 + this.calendar.get(Calendar.MINUTE);
            const morning = Math.min(sunrise + 120, sunset - 60); // (very short days)
            if (minute >= sunset + 60 || minute < 60) this.currentTimesOfDay = 6;
            else if (minute < sunrise) this.currentTimesOfDay = 0;
            else if (minute < sunrise + 60 && minute < morning) this.currentTimesOfDay = 1;
            else if (minute < morning) this.currentTimesOfDay = 2;
            else if (minute < sunset - 60) this.currentTimesOfDay = 3;
            else if (minute < sunset) this.currentTimesOfDay = 4;
            else this.currentTimesOfDay = 5;
        }

        if (this.forcedForeground !== null) {
            // Same foreground -> background pairs as the dates above
            this.currentForeground = this.forcedForeground;
            this.currentSeason = [0, 1, 2, 3, 4, 4, 4, 1][this.forcedForeground];
        }
        if (this.forcedTimesOfDay !== null) this.currentTimesOfDay = this.forcedTimesOfDay;
    }

    update() {
        this.GetDateTime();
        this.background.update(this.currentSeason, this.currentTimesOfDay);
        this.foreground.update(this.currentForeground, this.currentTimesOfDay);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.background.setupPosition(width, height, ratio);
        this.foreground.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.background);
        this.renderObject(this.foreground);
    }
}
