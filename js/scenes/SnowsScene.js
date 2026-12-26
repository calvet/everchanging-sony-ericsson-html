import { Scene, ShortTypes } from '../engine/core.js';
import { Snow } from './Snow.js';

export class SnowsScene extends Scene {
    constructor(context, calendar) {
        super(ShortTypes.S);
        this.show = new Snow(context, calendar);
    }

    getFps() {
        return 40;
    }
    hasObjectsInUse() {
        return this.show.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.show.update(createObject);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.show.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.show);
    }
}
