import { Scene, ShortTypes } from '../engine/core.js';
import { FireFlie } from './FireFlie.js';

export class FireFliesScene extends Scene {

    constructor(context, calendar) {
        super(ShortTypes.FF);
        this.fireflie = new FireFlie(context, calendar);
    }

    hasObjectsInUse() {
        return this.fireflie.objects.objectsInUseCount() !== 0;
    }

    getFps() {
        return 40;
    }

    update(createObject) {
        this.fireflie.update(createObject);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.fireflie.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.fireflie);
    }
}
