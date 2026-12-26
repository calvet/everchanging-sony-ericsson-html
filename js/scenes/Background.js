import { TextureObject } from '../engine/core.js';

// [season][timesOfDay] -> [[multiply rgba], [add rgba]]
// Seasons: 0-3 the four seasons, 4 red (Valentine's day & New Year), 5 red (Chinese New Year)
const colorTransformValues = [[[[0, 282, 768, 256], [0, -90, -30, 0]],  [[51, 282, 640, 256], [0, -70, -20, 0]],  [[128, 269, 384, 256], [0, -45, -15, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[128, 269, 384, 256], [0, -45, -15, 0]],  [[51, 282, 640, 256], [0, -70, -20, 0]],  [[0, 282, 768, 256], [0, -90, -30, 0]]],
    [[[0, 384, 256, 256], [0, -20, -20, 0]],  [[128, 320, 256, 256], [0, -10, -10, 0]],  [[192, 282, 256, 256], [0, -5, -5, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[192, 282, 256, 256], [0, -5, -5, 0]],  [[128, 320, 256, 256], [0, -10, -10, 0]],  [[0, 384, 256, 256], [0, -20, -20, 0]]],
    [[[0, 358, 640, 256], [0, -20, 0, 0]],  [[128, 320, 448, 256], [0, -5, 0, 0]],  [[192, 269, 320, 256], [0, 0, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[192, 269, 320, 256], [0, 0, 0, 0]],  [[128, 320, 448, 256], [0, -5, 0, 0]],  [[0, 358, 640, 256], [0, -20, 0, 0]]],
    [[[128, 333, 717, 256], [-255, -110, -50, 0]],  [[128, 205, 384, 256], [0, -10, -10, 0]],  [[192, 230, 320, 256], [0, -5, -5, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[192, 230, 320, 256], [0, -5, -5, 0]],  [[128, 205, 384, 256], [0, -10, -10, 0]],  [[128, 333, 717, 256], [-255, -110, -50, 0]]],
    [[[-256, 640, 896, 256], [0, -50, -30, 0]],  [[77, 435, 512, 256], [0, -20, -30, 0]],  [[179, 333, 461, 256], [0, -10, -10, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[179, 333, 461, 256], [0, -10, -10, 0]],  [[77, 435, 512, 256], [0, -20, -30, 0]],  [[-256, 640, 896, 256], [0, -50, -30, 0]]],
    [[[0, 512, 896, 256], [0, -40, -30, 0]],  [[77, 435, 512, 256], [0, -20, 0, 0]],  [[179, 333, 461, 256], [0, -10, -10, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[179, 333, 461, 256], [0, -10, -10, 0]],  [[77, 435, 512, 256], [0, -20, 0, 0]],  [[0, 512, 896, 256], [0, -40, -30, 0]]]];

const textureList = [[
    'image_290', // Green
    'image_311', // Violet
    'image_323', // Orange
    'image_334', // Yellow
    'image_301', // Red
]];

export class Background extends TextureObject {
    constructor(context) {
        super(context, textureList, null);
        this.scale = 0;
        this.currentSeason = -1;
        this.readScale(context);
    }

    readScale(context) {
        this.scale = context.getDimen('background_scale');
    }

    createObject(season) {
        this.currentSeason = season;
        const textureIndex = this.textureManager.getTextureIndex(textureList[0][season]);
        const texture = this.textureManager.getTexture(textureIndex);
        if (this.objects.objectsInUseCount() !== 0) {
            const iterator = this.objects.iterator();
            while (iterator.hasNext()) {
                iterator.next().setTexture(texture, this.scale);
            }
        } else {
            const object = this.objects.obtain(texture, this.scale);
            this.setObjectScaleAndTranslation(object);
        }
    }

    setObjectScaleAndTranslation(object) {
        const { scale, ratio, width } = this;
        object.setTexture(object.texture, scale);
        object.setObjectScale(1.0);
        object.resetMatrix();
        object.resetViewMatrix();
        object.setScale(ratio, ratio); // scaled by height, it looks better
        object.setTranslate(
            width - object.texture.width * scale * 0.5 * ratio,
            object.texture.height * scale * 0.5 * ratio
        );
    }

    update(season, timesOfDay) {
        const s = season === 5 ? 4 : season;
        if (this.currentSeason !== s) this.createObject(s);
        const iterator = this.objects.iterator();
        while (iterator.hasNext()) {
            iterator.next().setColorTransform(colorTransformValues[season][timesOfDay]);
        }
    }

    setupPosition(width, height, ratio) {
        super.setupPosition(width, height, ratio);
        this.readScale(this.textureManager.getContext());
        if (this.objects.objectsInUseCount() !== 0) {
            const iterator = this.objects.iterator();
            while (iterator.hasNext()) {
                this.setObjectScaleAndTranslation(iterator.next());
            }
        }
    }
}
