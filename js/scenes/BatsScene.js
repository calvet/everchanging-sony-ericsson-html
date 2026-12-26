import { Scene, ShortTypes } from '../engine/core.js';
import { Bat } from './Bat.js';

export class BatsScene extends Scene {
    constructor(context) {
        super(ShortTypes.BA);
        this.bat = new Bat(context);
    }

    getFps() {
        return 40;
    }
    hasObjectsInUse() {
        return this.bat.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.bat.update(createObject);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.bat.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.bat);
    }
}
