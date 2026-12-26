import { Scene, ShortTypes } from '../engine/core.js';
import { Crystal } from './Crystal.js';
import { Blick } from './Blick.js';

export class CrystalBlickScene extends Scene {
    constructor(context) {
        super(ShortTypes.CB);
        this.crystal = new Crystal(context);
        this.blick = new Blick(context);
    }

    getFps() {
        return 40;
    }

    hasObjectsInUse() {
        return this.crystal.objects.objectsInUseCount() !== 0 || this.blick.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.blick.update(createObject);
        this.crystal.update(createObject);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.crystal.setupPosition(width, height, ratio);
        this.blick.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.crystal);
        this.renderObject(this.blick);
    }
}
