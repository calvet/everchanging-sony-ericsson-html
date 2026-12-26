import { TextureObject } from '../engine/core.js';
import { R } from '../engine/android.js';

const textureList = [[
    R.drawable.shape_23,
    R.drawable.shape_262,
]];

const SPEED_SCALE_X = 1.15;
const SPEED_SCALE_Y = 1.025;

export class Ripple extends TextureObject {
    constructor(context, anim) {
        super(context, textureList, null);
        this.startAplpha = 80;
        this.maxFrames = 12;
        this.deltaAlpha = Math.fround(this.startAplpha / this.maxFrames);
        this.typesAnim = anim;
    }

    createObjectCopy(object) {
        const newObject = this.objects.obtain();
        newObject.copyFrom(object);
        newObject.setAplpha(0);
        newObject.frameCounter = 0;
    }

    update() {
        const iterator = this.objects.iterator();
        iterator.acquire();

        while (iterator.hasNext()) {
            const object = iterator.next();
            if (object.frameCounter > 0) {
                if (object.frameCounter === 1) {
                    const textureIndex = this.textureManager.getTextureIndex(textureList[0][this.typesAnim]);
                    object.setTexture(this.textureManager.getTexture(textureIndex), 1.0);
                    object.setAplpha(this.startAplpha);
                }
                object.setScale(SPEED_SCALE_X, (this.typesAnim > 0) ? SPEED_SCALE_Y : 1);
                object.setAplpha(Math.max((this.startAplpha - Math.trunc(Math.fround(this.deltaAlpha * object.frameCounter))), 0));
            }
            object.frameCounter++;
            if (object.frameCounter > this.maxFrames) iterator.remove();
        }

        iterator.release();
    }
}
