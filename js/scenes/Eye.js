import { TextureObject } from '../engine/core.js';
import { Calendar, R } from '../engine/android.js';

const MAX_FRAMES = 45;

const textureList = [[
    R.drawable.image_1, R.drawable.image_2, R.drawable.image_3, R.drawable.image_4,
    R.drawable.image_5, R.drawable.image_6, R.drawable.image_7, R.drawable.image_8,
    R.drawable.image_9, R.drawable.image_10, R.drawable.image_11, R.drawable.image_12,
]];

export class Eye extends TextureObject {
    constructor(context, calendar) {
        super(context, textureList, null);
        // {texture, hold frames}; sequence starts at -1, 6, 10, 14, 21
        this.Frames = [
            [0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [5, 27], [6, 1],
            [0, 1], [7, 1], [5, 10], [6, 1],
            [0, 1], [7, 1], [5, 20], [6, 1],
            [0, 30], [1, 1], [2, 1], [3, 1], [4, 1], [5, 27], [6, 1],
            [0, 1], [7, 1], [5, 52], [8, 1], [9, 1], [10, 1],
            [11, 1]
        ];
        this.numClips = 0;
        this.frameCounter = 0;
        this.internalCounter = 0;
        this.scale = 0.25;
        this.init = false;
        this.calendar = calendar;
        this.positions = [false, false, false, false, false];
    }

    get0601() {
        const currentMonth = this.calendar.get(Calendar.MONTH) + 1;
        const currentDay = this.calendar.get(Calendar.DAY_OF_MONTH);
        return this.context.forceSpecialDay || ((currentMonth === 1) && (currentDay === 6));
    }

    createObject() {
        if (this.objects.objectsInUseCount() > this.numClips) return;
        let _x, _y, _r;
        _r = this.random.nextInt(5);
        if (this.positions[_r]) return;
        const textureIndex = this.textureManager.getTextureIndex(textureList[0][0]);
        const object = this.objects.obtain(this.textureManager.getTexture(textureIndex), this.scale);

        switch (this.random.nextInt(5)) {
            default:
                object.frameCounter = -1;
                break;
            case 1:
                object.frameCounter = 6;
                break;
            case 2:
                object.frameCounter = 10;
                break;
            case 3:
                object.frameCounter = 14;
                break;
            case 4:
                object.frameCounter = 21;
                break;
        }
        object.animCounter = 0;
        const _yscale = this.random.nextInt(75) + 50;
        let _xscale = _yscale;
        if (this.random.nextInt(2) === 0) _xscale *= -1;
        object.index = _r;
        this.positions[object.index] = true;
        switch (object.index) {
            default:
                _x = 229;
                _y = 179;
                break;
            case 1:
                _x = 47;
                _y = 65;
                break;
            case 2:
                _x = 14;
                _y = 138;
                break;
            case 3:
                _x = 139;
                _y = 158;
                break;
            case 4:
                _x = 165;
                _y = 177;
                break;
        }
        object.resetViewMatrix();
        object.setViewScale(_xscale, _yscale);
        object.setViewPosition(_x, this.height - 320 + _y);
    }

    update(createObject, skipEverySecondFrame) {
        this.internalCounter++;
        if (skipEverySecondFrame && this.internalCounter % 2 === 0) {
            return;
        }

        this.frameCounter = (this.frameCounter + 1) % MAX_FRAMES;
        if (!this.init && createObject) this.numClips = this.get0601() ? 10 : (this.random.nextInt(5) + 5);
        this.init = createObject;
        if (this.frameCounter === 2) if (createObject) this.createObject();

        const iterator = this.objects.iterator();
        iterator.acquire();

        while (iterator.hasNext()) {
            const object = iterator.next();
            if (object.animCounter === 0) {
                object.frameCounter++;
                if (object.frameCounter < this.Frames.length) {
                    object.animCounter = this.Frames[object.frameCounter][1];
                    object.resetMatrix();
                    object.setTexture(this.textureManager.getTexture(this.textureManager.getTextureIndex(textureList[0][this.Frames[object.frameCounter][0]])), this.scale);
                } else {
                    iterator.remove();
                    this.positions[object.index] = false;
                }
            }
            object.animCounter--;
        }

        iterator.release();
    }
}
