import { Calendar, R } from '../engine/android.js';
import { FloatArraysReader3d, TextureObject } from '../engine/core.js';

const textureList = [[
    R.drawable.shape_147,
    R.drawable.shape_148,
    R.drawable.shape_149,
    R.drawable.shape_150,
    R.drawable.shape_151,
    R.drawable.shape_152,
    R.drawable.shape_153,
    R.drawable.shape_154,
    R.drawable.shape_155,
    R.drawable.shape_156,
    R.drawable.shape_157,
    R.drawable.shape_158,
]];

// [[redMultiTerm, greenMultiTerm, blueMultiTerm, alphaMultiTerm], [redAddTerm, greenAddTerm, blueAddTerm, alphaAddTerm]]
const animationStartColor = [
    [[192, 192, 192, 256], [103, 204, 0, 0]],
    [[192, 192, 192, 256], [157, 70, 255, 0]],
    [[192, 192, 192, 256], [227, 66, 0, 0]],
    [[192, 192, 192, 256], [228, 229, 0, 0]],
    [[192, 192, 192, 256], [254, 8, 0, 0]],
];

const MAX_FRAMES = 20;

const animationStartPosition = [1.0, 1.0, 0.0, 0.0, 3.40, -3.60];

export class ButterFlie extends TextureObject {
    constructor(context, calendar) {
        super(context, textureList, null);
        this.calendar = calendar;
        this.matrixTransform = FloatArraysReader3d.read3d(context.getAssets(), 'ButterfliesMatrixTransform');
        this.init = false;
        this.svgScale = 1.0;
        this.frameCounter = 0;
        this.numClips = this.minObjects;
    }

    ConvertRange(originalStart, originalEnd, newStart, newEnd, value) {
        const scale = (newEnd - newStart) / (originalEnd - originalStart);
        return Math.trunc(newStart + ((value - originalStart) * scale));
    }

    get2401() {
        this.svgScale = this.textureManager.dipToPixels(1);
        const currentMonth = this.calendar.get(Calendar.MONTH) + 1;
        const currentDay = this.calendar.get(Calendar.DAY_OF_MONTH);
        return this.context.forceSpecialDay || ((currentMonth === 1) && (currentDay === 24));
    }

    createObject() {
        const { objects, textureManager, random } = this;
        if (objects.objectsInUseCount() > this.numClips) return;
        const textureIndex = textureManager.getTextureIndex(textureList[0][0]);
        const object = objects.obtain(textureManager.getTexture(textureIndex), 1.0);
        object.index = (random.nextInt(5) === 0) ? 0 : 1;
        object.resetViewMatrix();
        object.resetMatrix();
        let _xscale = 100;
        if (random.nextInt(2) === 0) _xscale *= -1;
        object.setViewScale(_xscale, 100.0);
        object.setColorTransform(animationStartColor[random.nextInt(5)]);
        const _yscale = (random.nextInt(12) + 8) / 100.0;
        const _y = this.ConvertRange(-320, 320, -this.height, this.height, random.nextInt(640) - 320);
        object.setViewPosition(120, _y);
        object.setObjectScale(_yscale / this.svgScale);
        object.animCounter = 0;
        object.animCounterSkip = false;
        object.frameCounter = 0;
    }

    update(createObject) {
        const { textureManager, matrixTransform, random, minObjects, maxObjects } = this;
        this.frameCounter = (this.frameCounter + 1) % MAX_FRAMES;
        if (!this.init && createObject) {
            this.numClips = this.get2401()
                ? Math.trunc(maxObjects / 2 + 0.5)
                : Math.trunc(Math.trunc((minObjects + random.nextInt(maxObjects - 4)) / 2) + 0.5);
        }
        this.init = createObject;
        if (this.frameCounter === 2) if (createObject) this.createObject();

        const iterator = this.objects.iterator();
        while (iterator.hasNext()) {
            const object = iterator.next();
            if (object.frameCounter < matrixTransform[object.index].length) {
                object.resetMatrix();
                object.setTexture(textureManager.getTexture(textureManager.getTextureIndex(textureList[0][object.animCounter])), 1.0);
                object.setTransform(animationStartPosition);
                object.setTransform(matrixTransform[object.index][object.frameCounter]);
                object.frameCounter++;
                // At 40 FPS the wing texture advances every second frame
                if (object.frameCounter % 2 === 0) object.animCounter = (object.animCounter + 1) % textureList[0].length;
            } else iterator.remove();
        }
    }
}
