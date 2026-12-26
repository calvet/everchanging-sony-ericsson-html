import { Scene, ShortTypes } from '../engine/core.js';
import { Fairy } from './Fairy.js';
import { Fly } from './Fly.js';
import { Crystal } from './Crystal.js';

/** Also acts as Fairy.CreatorCallback and Fly.CrystalCreatorCallback. */
export class FairiesScene extends Scene {

    constructor(context) {
        super(ShortTypes.F);
        this.fairy = new Fairy(context);
        this.fly = new Fly(context);
        this.crystal = new Crystal(context);
        this.fairy.registerCallBack(this);
        this.fly.registerCallBack(this);
    }

    getFps() {
        return 40;
    }

    hasObjectsInUse() {
        return this.crystal.objects.objectsInUseCount() !== 0 ||
                this.fairy.objects.objectsInUseCount() !== 0 ||
                this.fly.objects.objectsInUseCount() !== 0;
    }

    update(createObject) {
        this.fairy.update(createObject);
        this.fly.update();
        this.crystal.update(false);
    }

    setupPosition(width, height, ratio, displayRotation) {
        this.createProjectMatrix(width, height, displayRotation);
        this.fairy.setupPosition(width, height, ratio);
        this.fly.setupPosition(width, height, ratio);
        this.crystal.setupPosition(width, height, ratio);
    }

    render() {
        this.renderObject(this.fairy);
        this.renderObject(this.crystal);
        this.renderObject(this.fly);
    }

    callingCreatorCallback(transform, translate, xscale, index) {
        this.fly.createObject(transform, translate, xscale, index);
    }

    callingCrystallCreatorCallback(transform, translate) {
        this.crystal.createObject(transform, translate);
    }

    callingCrystallEndCallback(transform, translate) {
        this.crystal.createEndsObject(transform, translate);
    }
}
