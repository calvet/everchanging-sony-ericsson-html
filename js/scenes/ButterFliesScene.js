import { Scene, ShortTypes } from '../engine/core.js';
import { ButterFlie } from './ButterFlie.js';

export class ButterFliesScene extends Scene {
    constructor(context, calendar) {
        super(ShortTypes.B);
        this.butterflie = new ButterFlie(context, calendar);
    }

    getFps() {
        return 40;
    }

    hasObjectsInUse() {
        return this.butterflie.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.butterflie.update(createObject);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.butterflie.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.butterflie);
    }
}
