import { TextureObject } from '../engine/core.js';
import { R } from '../engine/android.js';

const textureList = [[R.drawable.image_13, R.drawable.image_15]];

const MAX_FRAMES = 4;

export class Crystal extends TextureObject {
    constructor(context) {
        super(context, textureList, null);
        this.matrixTransform = [
            [ 0.75000, 0.75240, 0.00000, 0.00000, 7.50000, 0.00000],
            [ 0.76955, 0.77175, 0.00000, 0.00000, 8.67500, 0.00000],
            [ 0.78910, 0.79110, 0.00000, 0.00000, 9.85000, 0.00000],
            [ 0.81645, 0.81815, 0.00000, 0.00000, 11.50000, 0.00000],
            [ 0.84380, 0.84520, 0.00000, 0.00000, 13.15000, 0.00000],
            [ 0.87895, 0.88005, 0.00000, 0.00000, 15.25000, 0.00000],
            [ 0.91410, 0.91490, 0.00000, 0.00000, 17.35000, 0.00000],
            [ 0.95705, 0.95745, 0.00000, 0.00000, 19.92500, 0.00000],
            [ 1.00000, 1.00000, 0.00000, 0.00000, 22.50000, 0.00000],
            [ 0.96780, 0.96780, 0.00000, 0.00000, 25.72500, 0.00000],
            [ 0.93560, 0.93560, 0.00000, 0.00000, 28.95000, 0.00000],
            [ 0.90560, 0.90560, 0.00000, 0.00000, 31.95000, 0.00000],
            [ 0.87560, 0.87560, 0.00000, 0.00000, 34.95000, 0.00000],
            [ 0.84780, 0.84780, 0.00000, 0.00000, 37.72500, 0.00000],
            [ 0.82000, 0.82000, 0.00000, 0.00000, 40.50000, 0.00000],
            [ 0.79445, 0.79445, 0.00000, 0.00000, 43.05000, 0.00000],
            [ 0.76890, 0.76890, 0.00000, 0.00000, 45.60000, 0.00000],
            [ 0.74555, 0.74555, 0.00000, 0.00000, 47.95000, 0.00000],
            [ 0.72220, 0.72220, 0.00000, 0.00000, 50.30000, 0.00000],
            [ 0.70110, 0.70110, 0.00000, 0.00000, 52.40000, 0.00000],
            [ 0.68000, 0.68000, 0.00000, 0.00000, 54.50000, 0.00000],
            [ 0.66110, 0.66110, 0.00000, 0.00000, 56.40000, 0.00000],
            [ 0.64220, 0.64220, 0.00000, 0.00000, 58.30000, 0.00000],
            [ 0.62555, 0.62555, 0.00000, 0.00000, 59.95000, 0.00000],
            [ 0.60890, 0.60890, 0.00000, 0.00000, 61.60000, 0.00000],
            [ 0.59445, 0.59445, 0.00000, 0.00000, 63.05000, 0.00000],
            [ 0.58000, 0.58000, 0.00000, 0.00000, 64.50000, 0.00000],
            [ 0.56780, 0.56780, 0.00000, 0.00000, 65.72500, 0.00000],
            [ 0.55560, 0.55560, 0.00000, 0.00000, 66.95000, 0.00000],
            [ 0.54560, 0.54560, 0.00000, 0.00000, 67.95000, 0.00000],
            [ 0.53560, 0.53560, 0.00000, 0.00000, 68.95000, 0.00000],
            [ 0.52780, 0.52780, 0.00000, 0.00000, 69.72500, 0.00000],
            [ 0.52000, 0.52000, 0.00000, 0.00000, 70.50000, 0.00000],
            [ 0.51445, 0.51445, 0.00000, 0.00000, 71.05000, 0.00000],
            [ 0.50890, 0.50890, 0.00000, 0.00000, 71.60000, 0.00000],
            [ 0.50555, 0.50555, 0.00000, 0.00000, 71.95000, 0.00000],
            [ 0.50220, 0.50220, 0.00000, 0.00000, 72.30000, 0.00000],
            [ 0.50110, 0.50110, 0.00000, 0.00000, 72.40000, 0.00000],
            [ 0.50000, 0.50000, 0.00000, 0.00000, 72.50000, 0.00000],
        ];
        this.colorTransform = [
            [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 256], [0, 0, 0, 0]],
            [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 256], [0, 0, 0, 0]],
            [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 256], [0, 0, 0, 0]],
            [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 256], [0, 0, 0, 0]],
            [[256, 256, 256, 256], [0, 0, 0, 0]], [[256, 256, 256, 240], [0, 0, 0, 0]],
            [[256, 256, 256, 223], [0, 0, 0, 0]], [[256, 256, 256, 208], [0, 0, 0, 0]],
            [[256, 256, 256, 192], [0, 0, 0, 0]], [[256, 256, 256, 178], [0, 0, 0, 0]],
            [[256, 256, 256, 164], [0, 0, 0, 0]], [[256, 256, 256, 151], [0, 0, 0, 0]],
            [[256, 256, 256, 138], [0, 0, 0, 0]], [[256, 256, 256, 126], [0, 0, 0, 0]],
            [[256, 256, 256, 114], [0, 0, 0, 0]], [[256, 256, 256, 103], [0, 0, 0, 0]],
            [[256, 256, 256, 92], [0, 0, 0, 0]], [[256, 256, 256, 82], [0, 0, 0, 0]],
            [[256, 256, 256, 73], [0, 0, 0, 0]], [[256, 256, 256, 64], [0, 0, 0, 0]],
            [[256, 256, 256, 56], [0, 0, 0, 0]], [[256, 256, 256, 48], [0, 0, 0, 0]],
            [[256, 256, 256, 41], [0, 0, 0, 0]], [[256, 256, 256, 34], [0, 0, 0, 0]],
            [[256, 256, 256, 28], [0, 0, 0, 0]], [[256, 256, 256, 23], [0, 0, 0, 0]],
            [[256, 256, 256, 18], [0, 0, 0, 0]], [[256, 256, 256, 14], [0, 0, 0, 0]],
            [[256, 256, 256, 10], [0, 0, 0, 0]], [[256, 256, 256, 8], [0, 0, 0, 0]],
            [[256, 256, 256, 5], [0, 0, 0, 0]], [[256, 256, 256, 3], [0, 0, 0, 0]],
            [[256, 256, 256, 1], [0, 0, 0, 0]], [[256, 256, 256, 0], [0, 0, 0, 0]],
            [[256, 256, 256, 0], [0, 0, 0, 0]],
        ];
        this.sizeTexture = [
            [30.0, 31.5],
            [20.0, 21.0]
        ];
        this.endPosition = [
            [-7.3, 9.9],
            [0.3, 2.4],
            [7.8, 9.9],
            [1.3, 7.4]
        ];
        this.frameCounter = 0;
    }

    createEndsObject(transform, translate) {
        for (let n = 0; n < 4; n++) {
            const i = this.random.nextInt(2);
            const texture = this.textureManager.getTexture(this.textureManager.getTextureIndex(textureList[0][i]));
            texture.width = this.sizeTexture[i][0];
            texture.height = this.sizeTexture[i][1];
            const crystalsEnd = this.objects.obtain(texture, 1.0);
            crystalsEnd.setObjectScale(1.0);
            const _x = this.endPosition[n][0];
            const _y = this.endPosition[n][1];
            const _rotation = n * 90;
            crystalsEnd.frameCounter = 0;
            crystalsEnd.animCounter = 0;
            crystalsEnd.animCounterSkip = false;
            crystalsEnd.resetViewMatrix();
            crystalsEnd.setViewTransform(transform);
            crystalsEnd.setViewRotate(_rotation);
            crystalsEnd.setViewTranslate(translate[0] + _x, translate[1] + _y);
        }
    }

    /**
     * Java overloads: createObject() and createObject(float[] transform, float[] translate).
     */
    createObject(transform, translate) {
        if (transform !== undefined) {
            this.createObjectAt(transform, translate);
            return;
        }
        const i = this.random.nextInt(2);
        const texture = this.textureManager.getTexture(this.textureManager.getTextureIndex(textureList[0][i]));

        const object = this.objects.obtain(texture, 1.0);
        object.setObjectScale(2.0);

        const _x = this.random.nextInt(this.width);
        const _y = this.random.nextInt(this.height);
        const _alpha = this.random.nextInt(100);
        const _rotation = this.random.nextInt(4) * 90;
        const _scale = this.random.nextInt(80);
        object.frameCounter = 0;
        object.resetViewMatrix();
        object.setViewScale(_scale, _scale);
        object.setViewRotate(_rotation);
        object.setViewPosition(_x, _y);
        object.setAplpha(_alpha);
    }

    /** Java: createObject(float[] transform, float[] translate) */
    createObjectAt(transform, translate) {
        if (this.frameCounter % 2 === 0) return;
        const i = this.random.nextInt(2);
        const texture = this.textureManager.getTexture(this.textureManager.getTextureIndex(textureList[0][i]));
        texture.width = this.sizeTexture[i][0];
        texture.height = this.sizeTexture[i][1];
        const crystal = this.objects.obtain(texture, 1.0);
        crystal.setObjectScale(1.0);
        crystal.resetViewMatrix();
        const _x = this.random.nextInt(20) - 10;
        const _y = this.random.nextInt(20) - 10;
        const _rotation = this.random.nextInt(4) * 90;
        const _scale = this.random.nextInt(120);
        crystal.frameCounter = 0;
        crystal.setViewTransform(transform);
        crystal.setViewScale(_scale, _scale);
        crystal.setViewRotate(_rotation);
        crystal.setViewTranslate(translate[0] + _x, translate[1] + _y);
    }

    update(createObject) {
        this.frameCounter = (this.frameCounter + 1) % MAX_FRAMES;
        if (createObject && (this.frameCounter === 1)) this.createObject();

        const iterator = this.objects.iterator();
        iterator.acquire();

        while (iterator.hasNext()) {
            const object = iterator.next();
            if (object.frameCounter < this.matrixTransform.length) {
                object.resetMatrix();
                object.setColorTransform(this.colorTransform[object.frameCounter]);
                object.setTransform(this.matrixTransform[object.frameCounter]);
                object.frameCounter++;
            } else {
                iterator.remove();
            }
        }

        iterator.release();
    }
}
