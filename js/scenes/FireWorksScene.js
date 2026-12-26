import { Scene, ShortTypes } from '../engine/core.js';
import { FireWork } from './FireWork.js';

export class FireWorksScene extends Scene {
    constructor(context, calendar) {
        super(ShortTypes.FW);
        this.firework = new FireWork(context, calendar);
    }

    getFps() {
        return 20;
    }
    hasObjectsInUse() {
        return this.firework.objects.objectsInUseCount() !== 0;
    }

    update(createObject, actualFps) {
        this.firework.update(createObject, this.getFps() * 2 === actualFps);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.firework.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.firework);
    }
}
