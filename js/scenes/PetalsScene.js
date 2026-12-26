// Port of PetalsScene.java
import { Scene, ShortTypes } from '../engine/core.js';
import { Petal } from './Petal.js';

export class PetalsScene extends Scene {
    constructor(context) {
        super(ShortTypes.P);
        this.petal = new Petal(context);
    }

    getFps() {
        return 40;
    }

    hasObjectsInUse() {
        return this.petal.objects.objectsInUseCount() !== 0;
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.petal.setupPosition(width, height, ratio);
    }

    update(createObject) {
        this.petal.update(createObject);
    }

    render() {
        this.renderObject(this.petal);
    }
}
