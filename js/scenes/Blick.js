import { TextureObject, FloatArraysReader3d } from '../engine/core.js';
import { R } from '../engine/android.js';

const textureList = [[
    R.drawable.shape_3,
    R.drawable.shape_6,
]];

const MAX_FRAMES = 48;

export class Blick extends TextureObject {
    constructor(context) {
        super(context, textureList, null);
        this.spritesStartTransform = [
            [ 0.319300, 0.459100, -0.006485, 0.009308, 73.900000, 159.450000],
            [ 0.193100, -0.193100, -0.416900, -0.416900, 136.150000, 322.800000],
            [ -0.460100, 0.460100, 0.000000, 0.000000, 249.500000, 133.100000],
            [ -0.103800, 0.103800, 0.447900, 0.447900, 24.000000, 119.850000],
            [ 0.446500, 0.446600, 0.105200, -0.105200, 75.500000, 48.650000],
            [ 0.375600, 0.375600, 0.264700, -0.264700, 129.300000, 71.200000],
            [ -0.230100, 0.230100, 0.398500, 0.398500, 124.000000, 82.450000],
            [ -0.276100, 0.276100, 0.000000, 0.000000, 172.700000, 148.200000],
            [ 0.444400, 0.444400, 0.119100, -0.119100, 104.050000, 177.400000],
            [ -0.694100, 0.997800, -0.014080, -0.020230, 287.850000, 78.400000],
            [ -0.419600, -0.419600, -0.906200, 0.906200, 151.000000, 433.350000],
            [ 1.000000, 1.000000, 0.000000, 0.000000, -95.450000, 22.500000],
            [ 0.225600, 0.225600, 0.973500, -0.973500, 396.700000, -5.650000],
            [ -0.970600, 0.970600, 0.228700, 0.228700, 284.700000, -162.450000],
            [ -0.816300, 0.816400, 0.575400, 0.575400, 168.050000, -112.500000],
            [ 0.500000, 0.500000, 0.866000, -0.866000, 178.100000, -89.100000],
            [ 0.600000, 0.600000, 0.000000, 0.000000, 73.700000, 54.400000],
            [ -0.965900, 0.965900, 0.258800, 0.258800, 221.450000, 118.400000],
        ];
        // {redMultiTerm, greenMultiTerm, blueMultiTerm, alphaMultiTerm}, {add terms}
        this.spritesStartColorTransform = [
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[184, 184, 184, 256], [29, 57, 57, 0]],
            [[184, 184, 184, 256], [ 0, 71, 71, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[256, 256, 256, 256], [ 0, 0, 0, 0]],
            [[184, 184, 184, 256], [29, 57, 57, 0]],
            [[184, 184, 184, 256], [ 0, 71, 71, 0]]
        ];
        this.spriteIndex = [0, 0, 0, 0, 1, 1, 1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1];
        this.animationObjectTransform = [
            [1, 1.00],
            [1, 0.54],
            [0, 0.08],
            [0, 0.27],
            [0, 0.46],
            [0, 0.73],
            [0, 1.00],
            [0, 0.73],
            [0, 0.46],
            [0, 0.27],
            [0, 0.08],
            [0, 0.08],
            [1, 0.08],
            [1, 0.27],
            [1, 0.46],
        ];
        this.numClips = this.minObjects;
        this.init = false;
        this.frameCounter = 0;
        this.matrixTransform = FloatArraysReader3d.read3d(context.getAssets(), 'BlickMatrixTransform');
    }

    createObject() {
        if (this.objects.objectsInUseCount() > this.numClips) return;
        const textureIndex = this.textureManager.getTextureIndex(textureList[0][0]);
        const object = this.objects.obtain(this.textureManager.getTexture(textureIndex), 1.0);
        const svgScale = this.textureManager.dipToPixels(1);
        const index = this.random.nextInt(this.spritesStartTransform.length);
        object.setObjectScale(1.0 / svgScale / this.ratio);
        object.resetViewMatrix();
        object.setViewTransform(this.spritesStartTransform[index]);
        object.setColorTransform(this.spritesStartColorTransform[index]);
        object.setViewScale(100 * this.ratio, this.ratio * 100);
        object.animCounter = 0;
        object.frameCounter = 0;
        object.index = index;
    }

    objectAnimate(object) {
        object.setTexture(this.textureManager.getTexture(this.textureManager.getTextureIndex(textureList[0][Math.trunc(this.animationObjectTransform[object.animCounter][0])])), 1.0);
        object.setColorTransform(this.spritesStartColorTransform[object.index]);
        object.setScale(1, this.animationObjectTransform[object.animCounter][1]);
        object.animCounter = (object.animCounter + 1) % this.animationObjectTransform.length;
    }

    update(createObject) {
        this.frameCounter = (this.frameCounter + 1) % MAX_FRAMES;
        if (!this.init && createObject)
            this.numClips = 15 + this.random.nextInt(this.maxObjects - 15);
        this.init = createObject;
        if (createObject && this.frameCounter === 2) this.createObject();

        const iterator = this.objects.iterator();
        iterator.acquire();

        while (iterator.hasNext()) {
            const object = iterator.next();
            object.resetMatrix();
            this.objectAnimate(object);
            object.setTransform(this.matrixTransform[this.spriteIndex[object.index]][object.frameCounter]);
            object.frameCounter = (object.frameCounter + 1) % this.matrixTransform[this.spriteIndex[object.index]].length;
            if (!createObject && (object.frameCounter === 0)) iterator.remove();
        }

        iterator.release();
    }
}
