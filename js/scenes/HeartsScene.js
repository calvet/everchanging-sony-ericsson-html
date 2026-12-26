import { Scene, ShortTypes } from '../engine/core.js';
import { Rain } from './Rain.js';
import { Ripple } from './Ripple.js';

/** Implements Rain.FinishCallback (callingFinishCallback). */
export class HeartsScene extends Scene {
    constructor(context, calendar) {
        super(ShortTypes.H);
        this.rain = new Rain(context, calendar, 1);
        this.ripple = new Ripple(context, 1);
        this.rain.registerCallBack(this);
    }

    getFps() {
        return 40;
    }

    hasObjectsInUse() {
        return this.rain.objects.objectsInUseCount() !== 0 || this.ripple.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.rain.update(createObject);
        this.ripple.update();
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.rain.setupPosition(width, height, ratio);
        this.ripple.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.rain);
        this.renderObject(this.ripple);
    }

    callingFinishCallback(object) {
        this.ripple.createObjectCopy(object);
    }
}
