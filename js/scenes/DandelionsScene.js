import { Scene, ShortTypes } from '../engine/core.js';
import { Dandelion } from './Dandelion.js';

export class DandelionsScene extends Scene {

    constructor(context, calendar) {
        super(ShortTypes.D);
        this.dandelion = new Dandelion(context, calendar);
    }

    getFps() {
        return 40;
    }

    hasObjectsInUse() {
        return this.dandelion.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.dandelion.update(createObject);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.dandelion.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.dandelion);
    }
}
