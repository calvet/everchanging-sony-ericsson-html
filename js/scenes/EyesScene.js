import { Scene, ShortTypes } from '../engine/core.js';
import { Eye } from './Eye.js';

export class EyesScene extends Scene {
    constructor(context, calendar) {
        super(ShortTypes.E);
        this.eye = new Eye(context, calendar);
    }

    hasObjectsInUse() {
        return this.eye.objects.objectsInUseCount() !== 0;
    }

    update(createObject, actualFps) {
        this.eye.update(createObject, this.getFps() * 2 === actualFps);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.eye.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.eye);
    }
}
