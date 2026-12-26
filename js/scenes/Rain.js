import { TextureObject } from '../engine/core.js';
import { Calendar, R } from '../engine/android.js';

const textureList = [[R.drawable.shape_22]];

const MAX_FRAMES = 4;
const SPEED = Math.fround(320.0 / 7.0 / 2);

/** Rain.FinishCallback: any object with callingFinishCallback(object). */
export class Rain extends TextureObject {
    constructor(context, calendar, anim) {
        super(context, textureList, null);
        this.colorTransform = [
            //{redMultiTerm, greenMultiTerm, blueMultiTerm, alphaMultiTerm},{redAddTerm, greenAddTerm, blueAddTerm, alphaAddTerm}
            [
                [[0, 0, 0, 256], [127, 232, 255, 0]],
                [[0, 0, 0, 256], [130, 8, 193, 0]],
                [[0, 0, 0, 256], [255, 253, 103, 0]],
                [[0, 0, 0, 256], [40, 94, 37, 0]],
                [[0, 0, 0, 256], [126, 3, 3, 0]],
            ],
            [
                [[0, 0, 0, 256], [213, 0, 170, 0]],
                [[0, 0, 0, 256], [255, 0, 72, 0]],
                [[0, 0, 0, 256], [221, 66, 0, 0]],
                [[0, 0, 0, 256], [255, 0, 255, 0]],
                [[0, 0, 0, 256], [255, 255, 255, 0]],
            ],
        ];
        this.calendar = calendar;
        this.frameCounter = 0;
        this.frameMoveCount = 0;
        this.numClips = this.minObjects;
        this.init = false;
        this.finishCallback = null;
        this.typesAnim = anim;
    }

    registerCallBack(callback) {
        this.finishCallback = callback;
    }

    createObject() {
        if (this.objects.objectsInUseCount() >= this.numClips) return;
        const textureIndex = this.textureManager.getTextureIndex(textureList[0][0]);
        const object = this.objects.obtain(this.textureManager.getTexture(textureIndex), 1.0);
        const svgScale = this.textureManager.dipToPixels(1);
        object.setObjectScale(0.5 / svgScale);
        const _scale = (this.random.nextInt(20) + 80);
        const half_w = Math.trunc(this.width * 0.5);

        const _x = this.random.nextInt(this.height + half_w) + half_w;
        const _y = (this.height - 90) - (this.frameMoveCount * SPEED * 0.8);
        object.resetMatrix();
        object.resetViewMatrix();
        object.setColorTransform(this.colorTransform[this.typesAnim][this.random.nextInt(5)]);
        object.setViewScale(_scale, _scale);
        object.setAplpha(85);
        object.setViewPosition(_x, _y);
        const frameScale = (this.random.nextInt(15) + 115) / 100.0;
        object.setScale(frameScale, frameScale);
        object.frameCounter = 0;
    }

    get0403() {
        this.frameMoveCount = 1 + Math.trunc(Math.fround(this.height / SPEED));
        const currentMonth = this.calendar.get(Calendar.MONTH) + 1;
        const currentDay = this.calendar.get(Calendar.DAY_OF_MONTH);
        return this.context.forceSpecialDay || ((currentMonth === 3) && (currentDay === 4));
    }

    update(createObject) {
        this.frameCounter = (this.frameCounter + 1) % MAX_FRAMES;
        if (!this.init && createObject)
            this.numClips = this.get0403() ? this.maxObjects : (this.minObjects + this.random.nextInt(this.maxObjects - 4));
        this.init = createObject;
        if (createObject && this.frameCounter === 1) this.createObject();

        const iterator = this.objects.iterator();
        iterator.acquire();

        while (iterator.hasNext()) {
            const object = iterator.next();
            object.setTranslate(-SPEED, SPEED);
            if (++object.frameCounter === this.frameMoveCount) {
                this.finishCallback.callingFinishCallback(object);
                iterator.remove();
            }
        }

        iterator.release();
    }
}
