import { TextureObject } from '../engine/core.js';
import { R } from '../engine/android.js';

const textureList = [[
    R.drawable.image_13,
    R.drawable.image_15,
    R.drawable.shape_278,
]];

const matrixAnimationTransform = [
    [ 1.00, 1.00, 0.00, 0.00, -10.00, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -9.15, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -8.30, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -7.50, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -6.70, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -5.85, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -5.00, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -4.20, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -3.40, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -2.50, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -1.60, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, -0.80, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 0.00, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 0.80, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 1.60, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 2.50, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 3.40, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 4.20, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 5.00, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 5.85, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 6.70, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 7.50, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 8.30, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 9.15, 0.00],
    [ 1.00, 1.00, 0.00, 0.00, 10.00, 0.00],
];

const matrixTransform = [
    [ 0.7500, 0.7524, 0.0000, 0.0000, -2.0000, 0.0000],
    [ 0.7916, 0.7937, 0.0000, 0.0000, -1.5500, 0.0000],
    [ 0.8333, 0.8349, 0.0000, 0.0000, -1.1000, 0.0000],
    [ 0.8750, 0.8762, 0.0000, 0.0000, -0.6500, 0.0000],
    [ 0.9167, 0.9175, 0.0000, 0.0000, -0.2000, 0.0000],
    [ 0.9584, 0.9588, 0.0000, 0.0000, 0.1250, 0.0000],
    [ 1.0000, 1.0000, 0.0000, 0.0000, 0.4500, 0.0000],
    [ 0.9969, 0.9969, 0.0000, 0.0000, 0.4250, 0.0000],
    [ 0.9938, 0.9938, 0.0000, 0.0000, 0.4000, 0.0000],
    [ 0.9845, 0.9845, 0.0000, 0.0000, 0.3000, 0.0000],
    [ 0.9753, 0.9753, 0.0000, 0.0000, 0.2000, 0.0000],
    [ 0.9599, 0.9599, 0.0000, 0.0000, 0.0250, 0.0000],
    [ 0.9444, 0.9444, 0.0000, 0.0000, -0.1500, 0.0000],
    [ 0.9228, 0.9228, 0.0000, 0.0000, -0.3750, 0.0000],
    [ 0.9012, 0.9012, 0.0000, 0.0000, -0.6000, 0.0000],
    [ 0.8735, 0.8735, 0.0000, 0.0000, -0.8750, 0.0000],
    [ 0.8457, 0.8457, 0.0000, 0.0000, -1.1500, 0.0000],
    [ 0.8118, 0.8118, 0.0000, 0.0000, -1.5000, 0.0000],
    [ 0.7778, 0.7778, 0.0000, 0.0000, -1.8500, 0.0000],
    [ 0.7377, 0.7377, 0.0000, 0.0000, -2.2750, 0.0000],
    [ 0.6975, 0.6975, 0.0000, 0.0000, -2.7000, 0.0000],
    [ 0.6512, 0.6512, 0.0000, 0.0000, -3.2000, 0.0000],
    [ 0.6049, 0.6049, 0.0000, 0.0000, -3.7000, 0.0000],
    [ 0.5525, 0.5525, 0.0000, 0.0000, -4.2250, 0.0000],
    [ 0.5000, 0.5000, 0.0000, 0.0000, -4.7500, 0.0000],
];

const colorTransform = [
    [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 256], [0, 0, 0, 0]],
    [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 256], [0, 0, 0, 0]],
    [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 256], [0, 0, 0, 0]],
    [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 254], [0, 0, 0, 0]],
    [[256, 256, 256, 253], [0, 0, 0, 0]], [[256, 256, 256, 248], [0, 0, 0, 0]],
    [[256, 256, 256, 243], [0, 0, 0, 0]], [[256, 256, 256, 236], [0, 0, 0, 0]],
    [[256, 256, 256, 228], [0, 0, 0, 0]], [[256, 256, 256, 216], [0, 0, 0, 0]],
    [[256, 256, 256, 205], [0, 0, 0, 0]], [[256, 256, 256, 191], [0, 0, 0, 0]],
    [[256, 256, 256, 177], [0, 0, 0, 0]], [[256, 256, 256, 160], [0, 0, 0, 0]],
    [[256, 256, 256, 142], [0, 0, 0, 0]], [[256, 256, 256, 122], [0, 0, 0, 0]],
    [[256, 256, 256, 101], [0, 0, 0, 0]], [[256, 256, 256, 78], [0, 0, 0, 0]],
    [[256, 256, 256, 54], [0, 0, 0, 0]], [[256, 256, 256, 27], [0, 0, 0, 0]],
    [[256, 256, 256, 0], [0, 0, 0, 0]],
];

const selectList = [0, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2];

const sizeTexture = [
    [30.0, 31.5],
    [20.0, 21.0]
];

const NUM_CLIPS = 20;

export class TouchBlick extends TextureObject {
    constructor(context) {
        super(context, textureList, null);
    }

    resetObject(object, posX, posY) {
        const index = this.random.nextInt(selectList.length);
        const texture = this.textureManager.getTexture(
            this.textureManager.getTextureIndex(textureList[0][selectList[index]]));
        let svgScale;
        if (index < 2) {
            texture.width = sizeTexture[index][0];
            texture.height = sizeTexture[index][1];
            svgScale = 1.0;
        } else {
            svgScale = 1.0 / this.textureManager.dipToPixels(1);
        }
        object.setTexture(texture, svgScale);

        const _x = (posX * this.ratio) + this.random.nextInt(30) - 15;
        const _y = (posY * this.ratio) + this.random.nextInt(30) - 15;
        const _rotation = (this.random.nextInt(4) + 1) * 90;
        const _scale = this.random.nextInt(150);
        object.resetViewMatrix();
        object.setViewScale(_scale, _scale);
        object.setViewRotate(_rotation);
        object.setViewPosition(_x, _y);
        object.frameCounter = 0;
    }

    createObject(posX, posY) {
        if (this.objects.objectsInUseCount() >= NUM_CLIPS) return;
        const texture = this.textureManager.getTexture(this.textureManager.getTextureIndex(textureList[0][selectList[0]]));
        this.resetObject(this.objects.obtain(texture, 1.0), posX, posY);
    }

    update(createObject, posX, posY) {
        if (createObject) this.createObject(posX, posY);

        const iterator = this.objects.iterator();
        iterator.acquire();

        while (iterator.hasNext()) {
            const object = iterator.next();
            if (object.frameCounter < matrixTransform.length) {
                object.resetMatrix();
                object.setColorTransform(colorTransform[object.frameCounter]);
                object.setTransform(matrixTransform[object.frameCounter]);
                object.setTransform(matrixAnimationTransform[object.frameCounter]);
                object.frameCounter++;
            } else {
                if (createObject) this.resetObject(object, posX, posY);
                else iterator.remove();
            }
        }

        iterator.release();
    }
}
