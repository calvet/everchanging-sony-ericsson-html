import { TextureObject } from '../engine/core.js';
import { Calendar, R } from '../engine/android.js';

const textureList = [[
    R.drawable.shape_180, R.drawable.shape_181, R.drawable.shape_182, R.drawable.shape_183,
    R.drawable.shape_184, R.drawable.shape_185, R.drawable.shape_186, R.drawable.shape_187,
    R.drawable.shape_188, R.drawable.shape_189, R.drawable.shape_190, R.drawable.shape_191,
    R.drawable.shape_192, R.drawable.shape_193, R.drawable.shape_194, R.drawable.shape_195,
    R.drawable.shape_196, R.drawable.shape_197, R.drawable.shape_198, R.drawable.shape_199,
    R.drawable.shape_200, R.drawable.shape_201, R.drawable.shape_202, R.drawable.shape_203,
    R.drawable.shape_204, R.drawable.shape_205, R.drawable.shape_206, R.drawable.shape_207,
    R.drawable.shape_208, R.drawable.shape_209, R.drawable.shape_210, R.drawable.shape_211,
    R.drawable.shape_212, R.drawable.shape_213, R.drawable.shape_214, R.drawable.shape_215,
    R.drawable.shape_216, R.drawable.shape_217,
]];

const MAX_FRAMES = 5;

export class FireWork extends TextureObject {
    constructor(context, calendar) {
        super(context, textureList, null);
        this.spriteTable = [
            0, 1, 2, 3, 4, 5, 6, 7, 8, 8, 8, 8, 8, 8,
            9, 10, 11, 12, 13, 14, 15, 16, 17, 18,
            19, 20, 21, 22, 23, 24, 25, 26, 27, 28,
            29, 30, 31, 32, 33, 34, 35, 36, 37, 8,
        ];
        this.transformMatrix = [1.0, 1.0, 0.0, 0.0, 19.7, -88.5];
        this.colorTransform = [
            [[0, 0, 0, 256], [0, 213, 213, 0]],
            [[0, 0, 0, 256], [213, 0, 170, 0]],
            [[0, 0, 0, 256], [235, 114, 29, 0]],
            [[0, 0, 0, 256], [189, 236, 2, 0]],
            [[0, 0, 0, 256], [221, 66, 0, 0]],
        ];
        this.numClips = this.minObjects;
        this.svgScale = 1.0;
        this.frameCounter = 0;
        this.internalCounter = 0;
        this.init = false;
        this.calendar = calendar;
    }

    get010104() {
        this.svgScale = this.textureManager.dipToPixels(1);
        const currentMonth = this.calendar.get(Calendar.MONTH) + 1;
        const currentDay = this.calendar.get(Calendar.DAY_OF_MONTH);
        const currentYear = this.calendar.get(Calendar.YEAR);
        return this.context.forceSpecialDay || ((currentMonth === 1) && (currentDay === 1) && (currentYear % 4 === 0));
    }

    resetObject(object) {
        const _x = this.random.nextInt(Math.round(this.width));
        const _y = this.random.nextInt(Math.round(this.width));
        const _yscale = this.random.nextInt(150);

        object.resetMatrix();
        object.resetViewMatrix();
        object.setViewTransform(this.transformMatrix);
        object.setViewScale(_yscale, _yscale);
        object.setViewPosition(_x, this.height - 220 + _y);
        object.setViewRotate(object.getRotation());
        object.frameCounter = this.random.nextInt(5);
        object.index--;
    }

    createObject() {
        if (this.objects.objectsInUseCount() >= this.numClips) return;
        const textureIndex = this.textureManager.getTextureIndex(textureList[0][0]);
        const object = this.objects.obtain(this.textureManager.getTexture(textureIndex), 1.0);
        object.setObjectScale(1.0 / this.svgScale);

        const _x = this.random.nextInt(Math.round(this.width));
        const _y = this.random.nextInt(220);
        const _rotation = this.random.nextInt(20) - 10;
        const _yscale = this.random.nextInt(85) + 25;
        let _xscale = _yscale;
        if (this.random.nextInt(2) === 0) _xscale *= -1;
        object.resetViewMatrix();
        object.resetMatrix();
        object.setViewTransform(this.transformMatrix);
        object.setViewScale(_xscale, _yscale);
        object.setViewRotate(_rotation);
        object.setViewPosition(_x, this.height - 220 + _y);
        object.setColorTransform(this.colorTransform[this.random.nextInt(5)]);
        object.frameCounter = 0;
        object.index = this.random.nextInt(5);
    }

    update(createObject, skipEverySecondFrame) {
        this.internalCounter++;
        if (skipEverySecondFrame && this.internalCounter % 2 === 0) {
            return;
        }

        this.frameCounter = (this.frameCounter + 1) % MAX_FRAMES;
        if (!this.init && createObject)
            this.numClips = (this.get010104() ? this.maxObjects : (this.minObjects + this.random.nextInt(this.maxObjects - 4)));
        this.init = createObject;
        if ((createObject) && (this.frameCounter === 2) && (this.random.nextInt(3) === 0)) this.createObject();

        const iterator = this.objects.iterator();
        iterator.acquire();

        while (iterator.hasNext()) {
            const object = iterator.next();
            if (object.frameCounter < this.spriteTable.length) {
                object.resetMatrix();
                object.setTexture(this.textureManager.getTexture(this.textureManager.getTextureIndex(textureList[0][this.spriteTable[object.frameCounter]])), 1.0);
                object.frameCounter++;
            } else {
                if ((createObject) && (object.index > 0)) this.resetObject(object);
                else iterator.remove();
            }
        }

        iterator.release();
    }
}
