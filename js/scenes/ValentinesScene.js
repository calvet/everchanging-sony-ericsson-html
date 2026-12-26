import { Scene, ShortTypes } from '../engine/core.js';
import { Valentine } from './Valentine.js';

export class ValentinesScene extends Scene {
    constructor(context) {
        super(ShortTypes.V);
        this.valentine = new Valentine(context);
    }

    getFps() {
        return 40;
    }
    hasObjectsInUse() {
        return this.valentine.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.valentine.update(createObject);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.valentine.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.valentine);
    }
}
