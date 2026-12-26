// Port of LeavesScene.java
import { Scene, ShortTypes } from '../engine/core.js';
import { Leave } from './Leave.js';

export class LeavesScene extends Scene {
    constructor(context, calendar) {
        super(ShortTypes.L);
        this.leave = new Leave(context, calendar);
    }

    getFps() {
        return 40;
    }

    hasObjectsInUse() {
        return this.leave.objects.objectsInUseCount() !== 0;
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.leave.setupPosition(width, height, ratio);
    }

    update(createObject) {
        this.leave.update(createObject);
    }

    render() {
        this.renderObject(this.leave);
    }
}
