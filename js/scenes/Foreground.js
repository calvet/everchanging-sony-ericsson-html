import { TextureObject } from '../engine/core.js';

// [foreground][timesOfDay] -> [[multiply rgba], [add rgba]]
const colorTransformValues = [[[[77, 256, 461, 256], [0, -20, 0, 0]],  [[115, 256, 384, 256], [0, -20, 0, 0]],  [[166, 256, 256, 256], [0, -20, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[166, 256, 256, 256], [0, -20, 0, 0]],  [[115, 256, 384, 256], [0, -20, 0, 0]],  [[77, 256, 461, 256], [0, -20, 0, 0]]],
    [[[128, 282, 358, 256], [0, 0, 0, 0]],  [[192, 269, 307, 256], [0, 0, 0, 0]],  [[218, 261, 282, 256], [0, 0, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[218, 261, 282, 256], [0, 0, 0, 0]],  [[192, 269, 307, 256], [0, 0, 0, 0]],  [[128, 282, 358, 256], [0, 0, 0, 0]]],
    [[[0, 384, 640, 256], [0, -10, 0, 0]],  [[128, 320, 448, 256], [0, -5, 0, 0]],  [[192, 269, 320, 256], [0, 0, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[192, 269, 320, 256], [0, 0, 0, 0]],  [[128, 320, 448, 256], [0, -5, 0, 0]],  [[0, 384, 640, 256], [0, -10, 0, 0]]],
    [[[205, 294, 1024, 256], [-5, 0, -5, 0]],  [[192, 243, 448, 256], [0, 0, -5, 0]],  [[230, 254, 358, 256], [0, 0, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[230, 251, 358, 256], [0, 0, 0, 0]],  [[192, 243, 448, 256], [0, 0, -5, 0]],  [[205, 294, 1024, 256], [-5, 0, -5, 0]]],
    [[[64, 384, 768, 256], [0, -5, 0, 0]],  [[128, 333, 614, 256], [0, -4, 0, 0]],  [[192, 294, 435, 256], [0, -2, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[192, 294, 435, 256], [0, -2, 0, 0]],  [[128, 333, 614, 256], [0, -4, 0, 0]],  [[64, 384, 768, 256], [0, -5, 0, 0]]],
    [[[64, 282, 717, 256], [0, -10, 0, 0]],  [[115, 274, 563, 256], [0, -7, 0, 0]],  [[192, 264, 410, 256], [0, -3, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[192, 264, 410, 256], [0, -3, 0, 0]],  [[115, 274, 563, 256], [0, -7, 0, 0]],  [[64, 282, 717, 256], [0, -10, 0, 0]]],
    [[[51, 256, 512, 256], [0, 0, 0, 0]],  [[128, 256, 435, 256], [0, 0, 0, 0]],  [[205, 256, 333, 256], [0, 0, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[205, 256, 333, 256], [0, 0, 0, 0]],  [[128, 256, 435, 256], [0, 0, 0, 0]],  [[51, 256, 435, 256], [0, 0, 0, 0]]],
    [[[102, 282, 358, 256], [0, -40, 0, 0]],  [[192, 269, 307, 256], [0, 0, 0, 0]],  [[218, 261, 282, 256], [0, 0, 0, 0]],  [[256, 256, 256, 256], [0, 0, 0, 0]],  [[218, 261, 282, 256], [0, 0, 0, 0]],  [[192, 269, 307, 256], [0, 0, 0, 0]],  [[102, 282, 358, 256], [0, -40, 0, 0]]]];

// Green, Violet, Orange, Yellow, Red New Year, Red Chinese New Year, Red Valentine's day,
// Violet Halloween. The last texture of each row is only used on wide screens.
const textureList = [['image_287', 'image_285', 'image_287_continuation'],
    ['image_308', 'image_306', 'image_307', 'image_305', 'image_306_continuation'],
    ['image_318', 'image_320', 'image_316', 'image_319', 'image_320_continuation'],
    ['image_330', 'image_331', 'image_328', 'image_331_continuation'],
    ['image_359', 'image_358', 'image_355', 'image_357', 'image_358_continuation'],
    ['image_298', 'image_297', 'image_295', 'image_297_continuation'],
    ['image_341', 'image_339', 'image_341_continuation'],
    ['image_349', 'image_347', 'image_349_continuation']];

// Per texture: [y offset, x offset, 1 = the next texture overlaps this one instead of stacking]
const offsetValues = [[[0, 0, 0], [0, 6, 0], [179, 230, 0]],  [[0, 10, 0], [0, 0, 0], [0, 7, 1], [0, 135, 0], [73, 230, 0]],  [[0, 16, 0], [0, 0, 0], [0, 51, 1], [-16, 6, 0], [180, 230, 0]],  [[0, 26, 0], [0, 0, 0], [0, 12, 0], [163, 225, 0]],  [[0, 15, 0], [0, 0, 0], [0, 51, 1], [-25, 0, 0], [160, 225, 0]],  [[0, 26, 0], [0, 0, 0], [0, 10, 0], [164, 200, 0]],  [[0, 0, 0], [0, 6, 0], [179, 230, 0]],  [[0, 0, 0], [0, 38, 0], [168, 225, 0]], ];

// Web addition, for stages wider than the theme: only the grass of each continuation (some also
// hold the tips of the plant, below it), to repeat up to the right edge.
const GRASS_ROWS = 200;
const grassOf = (name) => name + '_grass';
textureList.push(textureList.map((row) => grassOf(row[row.length - 1])));

export class Foreground extends TextureObject {
    constructor(context) {
        for (const name of textureList[textureList.length - 1]) {
            const source = name.slice(0, -'_grass'.length);
            context.defineTopCrop(name, source, Math.min(GRASS_ROWS, context.assets.images[source].h));
        }
        super(context, textureList, null);
        this.scale = 0;
        this.plantPosition = 'left';
        this.grassX = [];
        this.offsetValueMultiplier = 0;
        this.current = -1;
        /** Web addition: called when the bitmaps on screen, or their size on it, change. */
        this.onTexturesChanged = null;
        this.continued = false;
        this.readScale(context);
    }

    readScale(context) {
        this.scale = context.getDimen('foreground_scale');
        this.offsetValueMultiplier = this.getOffsetValueMultiplier();
    }

    update(foregroundIndex, timesOfDay) {
        if (this.current !== foregroundIndex) {
            this.current = foregroundIndex;
            this.objects.markAllAsUnused();
            this.resetMatrix();
            this.createObjects();
        }

        const iterator = this.objects.iterator();
        while (iterator.hasNext()) {
            iterator.next().setColorTransform(colorTransformValues[this.current][timesOfDay]);
        }
    }

    setupPosition(width, height, ratio) {
        super.setupPosition(width, height, ratio);
        this.readScale(this.textureManager.getContext());

        if (this.current !== -1) {
            this.objects.markAllAsUnused();
            this.resetMatrix();
            this.createObjects();
        }
    }

    createObjects() {
        const textures = textureList[this.current];
        let textureListCurrentLength = textures.length;
        // Web addition: a stage wider than the theme's 240 also needs the continuation
        const continued = this.isWideScreen() || this.width > 240;
        this.continued = continued;
        if (!continued) {
            // Last texture is only for wide screens
            textureListCurrentLength--;
        }
        for (let i = 0; i < textureListCurrentLength; i++) {
            const textureIndex = this.textureManager.getTextureIndex(textureList[this.current][i]);
            const object = this.objects.obtain(this.textureManager.getTexture(textureIndex), this.scale);
            object.resetMatrix();
            object.resetViewMatrix();
            object.setObjectScale(1.0);
        }
        if (continued) {
            // Web addition: the grass of the continuation is repeated up to the right edge
            const last = textures.length - 1;
            const texture = this.textureManager.getTexture(this.textureManager.getTextureIndex(grassOf(textures[last])));
            const spriteWidth = texture.width * this.scale;
            const plantX = this.getPlantX();
            const covered = plantX + offsetValues[this.current][last][1] * this.offsetValueMultiplier + spriteWidth;
            // Left edge of each repeat: to the right of the plant, then to its left
            this.grassX = [];
            for (let x = covered; x < this.width; x += spriteWidth) this.grassX.push(x);
            for (let x = plantX - spriteWidth; x > -spriteWidth; x -= spriteWidth) this.grassX.push(x);
            for (let i = 0; i < this.grassX.length; i++) {
                const object = this.objects.obtain(texture, this.scale);
                object.resetMatrix();
                object.resetViewMatrix();
                object.setObjectScale(1.0);
            }
        }
        this.setObjectsPosition();
        if (this.onTexturesChanged) this.onTexturesChanged();
    }

    /** Web addition: names of the bitmaps drawn now. */
    getTexturesInUse() {
        if (this.current === -1) return [];
        const textures = textureList[this.current];
        if (!this.continued) return textures.slice(0, -1);
        return [...textures, grassOf(textures[textures.length - 1])];
    }

    setObjectsPosition() {
        const { scale, offsetValueMultiplier, current } = this;
        let deltaHeight = this.height;
        const numOfCurrentTextures = textureList[current].length;
        let index = 0;
        let fullContinuationHeight = 0;
        const plantX = this.getPlantX();

        const iterator = this.objects.iterator();
        while (iterator.hasNext()) {
            const object = iterator.next();
            // Repeats of the continuation (index past the list) go side by side after it
            const repeat = Math.max(0, index - (numOfCurrentTextures - 1));
            if (repeat > 0) index = numOfCurrentTextures - 1;
            const spriteWidth = object.texture.width * scale;
            let spriteHeight = object.texture.height * scale;
            // (a repeat is the top of the continuation: placed as if it had its full height)
            const croppedHeight = spriteHeight;
            if (repeat > 0) spriteHeight = fullContinuationHeight;
            else if (index === numOfCurrentTextures - 1) fullContinuationHeight = spriteHeight;

            const y = deltaHeight - spriteHeight + offsetValues[current][index][0] * offsetValueMultiplier;

            object.setTranslate(
                (repeat > 0
                    ? this.grassX[repeat - 1]
                    : plantX + offsetValues[current][index][1] * offsetValueMultiplier) + spriteWidth * 0.5,
                y + (repeat > 0 ? croppedHeight : spriteHeight) * 0.5
            );

            const appendTextureVertically = index < numOfCurrentTextures - 1;
            if (appendTextureVertically) {
                if (offsetValues[current][index][2] === 0) {
                    deltaHeight = deltaHeight - spriteHeight;
                }
            }

            index += repeat + 1;
        }
    }

    /**
     * Web addition: where the plant (drawn for the theme's 240 wide stage) starts on a wider one.
     */
    getPlantX() {
        // (only on a stage wider than the theme's: the portrait one stays as it was drawn)
        if (this.width <= 240 || this.plantPosition === 'left') return 0;
        const room = this.width - 240 * this.offsetValueMultiplier;
        return this.plantPosition === 'right' ? room : room / 2;
    }

    /** @param position 'left', 'center' or 'right' */
    setPlantPosition(position) {
        if (this.plantPosition === position) return;
        this.plantPosition = position;
        if (this.current !== -1) {
            this.objects.markAllAsUnused();
            this.resetMatrix();
            this.createObjects();
        }
    }

    isWideScreen() {
        return this.scale === 0.125;
    }

    getOffsetValueMultiplier() {
        if (this.scale === 0.125) return 0.5;
        if (this.scale === 0.25) return 1;
        throw new Error('Unhandled scale: ' + this.scale);
    }
}
