import { Scene, ShortTypes } from '../engine/core.js';
import { TouchBlick } from './TouchBlick.js';

export class TouchBlickScene extends Scene {
    constructor(context) {
        super(ShortTypes.TB);
        this.touchBlick = new TouchBlick(context);
    }

    getFps() {
        return 40;
    }
    hasObjectsInUse() {
        return this.touchBlick.objects.objectsInUseCount() !== 0;
    }

    update(createObject, posX, posY) {
        this.touchBlick.update(createObject, posX, posY);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.touchBlick.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.touchBlick);
    }
}
