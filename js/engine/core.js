// Port of the Android rendering core: Object, ObjectPool, TextureManager, TextureObject, Scene
// and the FloatArraysReader utilities. Names and behaviour follow the Java sources.

import { Matrix, Random } from './android.js';

/**
 * Logical screen density. The Java code multiplies vector sizes and pivots by the device density
 * (dipToPixels) and divides again when positioning, so the value cancels out; 1 keeps the numbers
 * identical to the original 240x320 Flash stage. Sharpness comes from SUPERSAMPLE instead.
 */
export const DENSITY = 1;

/** Pixel size, per logical unit, of the SVG images the shapes are loaded as (see assets.js). */
export const SUPERSAMPLE = 2;

/** Resolutions (pixels per logical unit) a vector shape can be rasterised at. */
const SHAPE_SCALES = [1, 2, 3, 4, 6, 8, 12, 16, 24, 32];
const MAX_SHAPE_TEXTURE_SIZE = 2048;

// ---------------------------------------------------------------------------------------------
// Context: WebGL state + preloaded assets + resource lookups (replaces android.content.Context)
// ---------------------------------------------------------------------------------------------

const VS_IMAGE = `
uniform mat4 uMVPMatrix;
attribute vec4 vPosition;
attribute vec2 a_texCord;
varying vec2 v_texCord;
void main() {
  gl_Position = uMVPMatrix * vPosition;
  v_texCord = a_texCord;
}`;

const FS_IMAGE = `
precision highp float;
varying vec2 v_texCord;
uniform sampler2D s_texture;
uniform vec4 MultiTerm;
uniform vec4 AddTerm;
uniform vec4 ViewMultiTerm;
uniform vec4 ViewAddTerm;
uniform float alpha;
uniform float unpremultiply;
void main() {
  vec4 textureColor = texture2D(s_texture, v_texCord);
  if (unpremultiply > 0.5 && textureColor.a > 0.0) textureColor.rgb /= textureColor.a;
  textureColor = clamp(((((textureColor * MultiTerm + AddTerm) / 256.0) * ViewMultiTerm + ViewAddTerm) / 256.0), 0.0, 1.0);
  textureColor.a = textureColor.a * alpha;
  gl_FragColor = textureColor;
}`;

/** Resource buckets from res/values-*: [minWidthDp, minHeightDp, value] */
const DIMENS = {
    background_scale: [[0, 0, 0], [0, 300, 0.17], [0, 400, 0.25], [600, 600, 0.3], [600, 860, 0.25], [860, 600, 0.25]],
    foreground_scale: [[0, 0, 0.25], [600, 0, 0.125]],
};

export class Context {
    /**
     * @param gl WebGLRenderingContext
     * @param assets {shapes, images, bitmaps: Map<string, HTMLImageElement>, binaries: Map<string, ArrayBuffer>}
     */
    constructor(gl, assets) {
        this.gl = gl;
        this.assets = assets;
        this.screenWidthDp = 360;
        this.screenHeightDp = 640;
        this.glTextures = new Map();
        /** Web addition: name -> { source: pixels drawn in place of a bitmap, until uploaded }. */
        this.replacements = new Map();
        /**
         * Web addition (scene menu): makes every animation behave as on its "special day", the one
         * date of the year when it runs with the maximum number of objects.
         */
        this.forceSpecialDay = false;
        // Mipmaps for textures of any size need WebGL 2
        // (?nomipmaps turns them off, to compare)
        this.mipmaps = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext
            && !new URLSearchParams(location.search).has('nomipmaps');
        this.rasterCanvas = document.createElement('canvas');
        this.maxShapeTextureSize = Math.min(MAX_SHAPE_TEXTURE_SIZE, gl.getParameter(gl.MAX_TEXTURE_SIZE));

        const program = gl.createProgram();
        gl.attachShader(program, this.loadShader(gl.VERTEX_SHADER, VS_IMAGE));
        gl.attachShader(program, this.loadShader(gl.FRAGMENT_SHADER, FS_IMAGE));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            throw new Error('Shader link failed: ' + gl.getProgramInfoLog(program));
        }
        gl.useProgram(program);
        this.program = {
            handle: program,
            mMultiTermHandle: gl.getUniformLocation(program, 'MultiTerm'),
            mAddTermHandle: gl.getUniformLocation(program, 'AddTerm'),
            mViewMultiTermHandle: gl.getUniformLocation(program, 'ViewMultiTerm'),
            mViewAddTermHandle: gl.getUniformLocation(program, 'ViewAddTerm'),
            mAlpha: gl.getUniformLocation(program, 'alpha'),
            mUnpremultiply: gl.getUniformLocation(program, 'unpremultiply'),
            mMVPMatrixHandle: gl.getUniformLocation(program, 'uMVPMatrix'),
            mPositionHandle: gl.getAttribLocation(program, 'vPosition'),
            mTexCordHandle: gl.getAttribLocation(program, 'a_texCord'),
        };

        this.uvBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.uvBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 0, 1, 1, 1, 1, 0]), gl.STATIC_DRAW);

        this.vertexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, this.vertexBuffer);
        gl.bufferData(gl.ARRAY_BUFFER, 12 * 4, gl.DYNAMIC_DRAW);

        this.indexBuffer = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.indexBuffer);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3]), gl.STATIC_DRAW);
    }

    loadShader(type, source) {
        const gl = this.gl;
        const shader = gl.createShader(type);
        gl.shaderSource(shader, source);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
            throw new Error('Shader compile failed: ' + gl.getShaderInfoLog(shader));
        }
        return shader;
    }

    /** Called on resize with the stage size in CSS pixels (= dp). */
    setScreenSizeDp(widthDp, heightDp) {
        this.screenWidthDp = widthDp;
        this.screenHeightDp = heightDp;
    }

    /** Resolves a float "dimen" the way Android picks the best matching values-wXdp-hYdp bucket. */
    getDimen(name) {
        let best = null;
        for (const entry of DIMENS[name]) {
            if (entry[0] > this.screenWidthDp || entry[1] > this.screenHeightDp) continue;
            if (best === null || entry[0] > best[0] || (entry[0] === best[0] && entry[1] > best[1])) {
                best = entry;
            }
        }
        return best[2];
    }

    dipToPixels(dipValue) {
        return dipValue * DENSITY;
    }

    /** context.getAssets() */
    getAssets() {
        return this.assets.binaries;
    }

    /**
     * Web addition: makes a new bitmap drawable out of the top rows of another one.
     * @param height in pixels of the source bitmap
     */
    defineTopCrop(name, sourceName, height) {
        if (this.assets.bitmaps.has(name)) return;
        const source = this.assets.bitmaps.get(sourceName);
        const canvas = document.createElement('canvas');
        canvas.width = source.naturalWidth || source.width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(source, 0, 0);
        this.assets.bitmaps.set(name, canvas);
        this.assets.images[name] = { ...this.assets.images[sourceName], h: this.assets.images[sourceName].h * height / (source.naturalHeight || source.height) };
    }

    /**
     * Web addition: draws other pixels in place of a bitmap drawable (same picture, made for the
     * size it has on screen: see sharpPlant.js), or goes back to the bitmap itself.
     * @param source ImageData or canvas; null for the original
     */
    replaceBitmap(name, source) {
        const entry = this.glTextures.get(name);
        if (source) {
            this.replacements.set(name, { source });
            if (entry) entry.stale = true;
        } else if (this.replacements.delete(name) && entry) {
            // (uploaded again, from the original, the next time it is drawn)
            this.gl.deleteTexture(entry.texture);
            this.glTextures.delete(name);
        }
    }

    /** Logical size of a drawable, like Drawable.getIntrinsicWidth/Height. */
    drawableSize(name) {
        const shape = this.assets.shapes[name];
        if (shape) return [shape.w * DENSITY, shape.h * DENSITY];
        const image = this.assets.images[name];
        if (image) return [image.w * DENSITY, image.h * DENSITY];
        throw new Error('Unknown drawable: ' + name);
    }

    /**
     * Binds the texture of a drawable, uploading it on first use.
     *
     * Vector shapes are rasterised at the resolution they are actually drawn at
     * (`pixelsPerUnit`: screen pixels per logical unit of the drawable) and rasterised again when
     * they are drawn clearly larger, so they stay sharp from a phone up to a 5K monitor without
     * paying for full-size textures of shapes that are only ever drawn tiny.
     */
    bindDrawable(name, pixelsPerUnit) {
        const gl = this.gl;
        let entry = this.glTextures.get(name);
        if (entry && !entry.stale && (entry.scale >= entry.maxScale || pixelsPerUnit <= entry.scale * 1.2)) {
            gl.bindTexture(gl.TEXTURE_2D, entry.texture);
            return;
        }

        const bitmap = this.assets.bitmaps.get(name);
        if (!bitmap) throw new Error('Drawable not loaded: ' + name);

        if (!entry) {
            entry = { texture: gl.createTexture(), scale: 0, maxScale: 0, stale: false };
            this.glTextures.set(name, entry);
        }

        let source = bitmap;
        const shape = this.assets.shapes[name];
        if (shape) {
            // Rasterise the vector, as TextureManager does with VectorDrawable.draw(canvas)
            entry.maxScale = Math.min(
                SHAPE_SCALES[SHAPE_SCALES.length - 1],
                this.maxShapeTextureSize / Math.max(shape.w, shape.h)
            );
            const wanted = SHAPE_SCALES.find((scale) => scale >= pixelsPerUnit) ?? entry.maxScale;
            entry.scale = Math.min(wanted, entry.maxScale);
            const canvas = this.rasterCanvas;
            canvas.width = Math.max(1, Math.round(shape.w * entry.scale));
            canvas.height = Math.max(1, Math.round(shape.h * entry.scale));
            const ctx = canvas.getContext('2d');
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
            source = canvas;
        } else {
            entry.scale = entry.maxScale = 1;
        }
        // Web addition: a bitmap made for the size it is drawn at (Context.replaceBitmap)
        const record = shape ? undefined : this.replacements.get(name);
        const replacement = record?.source;
        if (replacement) source = replacement;
        entry.stale = false;

        gl.bindTexture(gl.TEXTURE_2D, entry.texture);
        // Android bitmaps are uploaded premultiplied; keep that to get the same edges and tints.
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
        // (the texture has them now: no second copy is kept in memory)
        if (record) record.source = null;
        if (this.mipmaps && !replacement) {
            // Most shapes are drawn far smaller than they are stored (a dandelion is scaled to a
            // few percent). Without mipmaps thin lines break up into dots (upstream issue #38).
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        } else {
            // (a replacement is about one texel per pixel: blending in the next mipmap level
            // would blur it again)
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        }
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    }
}

// ---------------------------------------------------------------------------------------------
// FloatArraysReader (assets/*MatrixTransform, Java DataOutputStream format = big endian)
// ---------------------------------------------------------------------------------------------

class DataInput {
    constructor(buffer) {
        this.view = new DataView(buffer);
        this.pos = 0;
    }

    readInt() {
        const v = this.view.getInt32(this.pos, false);
        this.pos += 4;
        return v;
    }

    readFloat() {
        const v = this.view.getFloat32(this.pos, false);
        this.pos += 4;
        return v;
    }
}

function read1d(dis) {
    const output = new Array(dis.readInt());
    for (let i = 0; i < output.length; i++) output[i] = dis.readFloat();
    return output;
}

function read2d(dis) {
    const output = new Array(dis.readInt());
    for (let i = 0; i < output.length; i++) output[i] = read1d(dis);
    return output;
}

function read3d(dis) {
    const output = new Array(dis.readInt());
    for (let i = 0; i < output.length; i++) output[i] = read2d(dis);
    return output;
}

function openAsset(assets, assetName) {
    const buffer = assets.get(assetName);
    if (!buffer) throw new Error('Asset not loaded: ' + assetName);
    return new DataInput(buffer);
}

export const FloatArraysReader2d = {
    read2d: (assets, assetName) => read2d(openAsset(assets, assetName)),
};

export const FloatArraysReader3d = {
    read3d: (assets, assetName) => read3d(openAsset(assets, assetName)),
};

// ---------------------------------------------------------------------------------------------
// Repair of the 20 -> 40 FPS tables
// ---------------------------------------------------------------------------------------------

const TWO_PI = Math.PI * 2;
const wrapAngle = (a) => a - TWO_PI * Math.round(a / TWO_PI);

/**
 * The 40 FPS transform tables were generated from the original 20 FPS Flash frames by inserting,
 * between every two frames, the plain average of both matrices. That is wrong wherever the two
 * frames are far apart: the average of two rotations is a shrunken, skewed matrix, which shows as
 * a one-frame flash (upstream issue #50, "Leaves": the texture flashes when the leaf changes
 * direction). This rewrites those in-between frames in place.
 *
 * Rows are [scaleX, scaleY, skew0, skew1, translateX, translateY] as used by Obj.setTransform.
 *
 * @param frames the table; odd indexes are the generated in-between frames
 * @param mode   'next' / 'previous': copy that neighbour, for animations that swap to a
 *               differently drawn texture on the same frame, so matrix and texture stay paired;
 *               'rotate': interpolate rotation and scale instead of the matrix entries, for a
 *               single texture that really spins.
 */
export function repairInterpolatedFrames(frames, mode) {
    const isZero = (f) => f[0] === 0 && f[1] === 0 && f[2] === 0 && f[3] === 0;
    const area = (f) => Math.abs(f[0] * f[1] - f[2] * f[3]);

    for (let i = 1; i < frames.length - 1; i += 2) {
        const a = frames[i - 1], b = frames[i + 1];

        // One neighbour is the "hidden" all-zero matrix: never show a half-size blend of it
        if (isZero(a) !== isZero(b)) {
            frames[i] = (mode === 'next' ? b : a).slice();
            continue;
        }

        // A sound in-between frame covers about as much area as its neighbours. One that covers
        // far less than both is the collapsed average of two unrelated matrices.
        if (area(frames[i]) >= 0.6 * Math.min(area(a), area(b))) continue;

        if (mode === 'next' || mode === 'previous') {
            frames[i] = (mode === 'next' ? b : a).slice();
            continue;
        }

        // Matrix columns: x axis = (f[0], f[2]), y axis = (f[3], f[1])
        const angleXa = Math.atan2(a[2], a[0]), angleXb = Math.atan2(b[2], b[0]);
        const angleYa = Math.atan2(a[1], a[3]), angleYb = Math.atan2(b[1], b[3]);
        const deltaX = wrapAngle(angleXb - angleXa);
        let deltaY = wrapAngle(angleYb - angleYa);
        // Both axes must turn the same way
        if (deltaX * deltaY < 0 && Math.abs(deltaX - deltaY) > Math.PI) {
            deltaY += deltaY < 0 ? TWO_PI : -TWO_PI;
        }
        const lengthX = (Math.hypot(a[0], a[2]) + Math.hypot(b[0], b[2])) / 2;
        const lengthY = (Math.hypot(a[3], a[1]) + Math.hypot(b[3], b[1])) / 2;
        const angleX = angleXa + deltaX / 2, angleY = angleYa + deltaY / 2;
        frames[i] = [
            lengthX * Math.cos(angleX), lengthY * Math.sin(angleY),
            lengthX * Math.sin(angleX), lengthY * Math.cos(angleY),
            (a[4] + b[4]) / 2, (a[5] + b[5]) / 2,
        ];
    }
    return frames;
}

// ---------------------------------------------------------------------------------------------
// Object (named Obj to avoid shadowing the JS global)
// ---------------------------------------------------------------------------------------------

const m16 = () => new Float32Array(16);

export class Obj {
    constructor(texture = null, scale = 1.0) {
        this.modelMatrix = m16();
        this.viewMatrix = m16();
        this.matrix = m16();

        this.translateMatrix = m16();
        this.scaleMatrix = m16();
        this.rotateMatrix = m16();
        this.rotateSkewMatrix = m16();

        this.rotateSkewViewMatrix = m16();
        this.translateViewMatrix = m16();
        this.scaleViewMatrix = m16();
        this.rotateViewMatrix = m16();

        this.tmpTransformMatrix = m16();

        this.remove = false;
        this.used = false;

        this.scale = 1.0;
        this.textureScale = 1.0;

        this.vertexBuffer = new Float32Array(12);
        this.texture = null;
        this.ColorTransformValue = [[256, 256, 256, 256], [0, 0, 0, 0]];
        this.ViewColorTransformValue = [[256, 256, 256, 256], [0, 0, 0, 0]];
        this.alpha = 1.0;

        this.frameCounter = 0;
        this.animCounter = 0;
        this.index = 0;

        // Because we increased frame rate x2 but did not increase number of textures for some
        // objects, we need a way to control throttle for anim counter every second frame
        this.animCounterSkip = false;

        this.xscale = 0;
        this.yscale = 0;

        this.x_scalefactor = 0;
        this.y_scalefactor = 0;

        this.rotation = 0;
        this.ViewTranslate = [0.0, 0.0];
        this.viewTransformMatrix = [1.0, 1.0, 0.0, 0.0, 0.0, 0.0];
        this.transformMatrix = [1.0, 1.0, 0.0, 0.0, 0.0, 0.0];

        // The Java default constructor leaves these identity-less (all zeros) until reset
        this.resetMatrix();
        this.textureScale = scale;
        if (texture !== null) this.setTexture(texture, scale);
    }

    copyFrom(source) {
        this.modelMatrix.set(source.modelMatrix);
        this.viewMatrix.set(source.viewMatrix);
        this.matrix.set(source.matrix);

        this.translateMatrix.set(source.translateMatrix);
        this.scaleMatrix.set(source.scaleMatrix);
        this.rotateMatrix.set(source.rotateMatrix);
        this.rotateSkewMatrix.set(source.rotateSkewMatrix);

        this.rotateSkewViewMatrix.set(source.rotateSkewViewMatrix);
        this.translateViewMatrix.set(source.translateViewMatrix);
        this.scaleViewMatrix.set(source.scaleViewMatrix);
        this.rotateViewMatrix.set(source.rotateViewMatrix);
        this.tmpTransformMatrix.set(source.tmpTransformMatrix);

        // System.arraycopy on a float[][] copies the row references
        this.ColorTransformValue[0] = source.ColorTransformValue[0];
        this.ColorTransformValue[1] = source.ColorTransformValue[1];
        this.ViewColorTransformValue[0] = source.ViewColorTransformValue[0];
        this.ViewColorTransformValue[1] = source.ViewColorTransformValue[1];

        this.ViewTranslate[0] = source.ViewTranslate[0];
        this.ViewTranslate[1] = source.ViewTranslate[1];
        for (let i = 0; i < 6; i++) {
            this.viewTransformMatrix[i] = source.viewTransformMatrix[i];
            this.transformMatrix[i] = source.transformMatrix[i];
        }

        this.texture = source.texture;
        this.alpha = source.alpha;

        this.frameCounter = source.frameCounter;
        this.animCounter = source.animCounter;
        this.animCounterSkip = source.animCounterSkip;
        this.index = source.index;

        this.xscale = source.xscale;
        this.yscale = source.yscale;

        this.x_scalefactor = source.x_scalefactor;
        this.y_scalefactor = source.y_scalefactor;

        this.rotation = source.rotation;
    }

    setTexture(texture, scale) {
        if (this.texture !== texture || this.textureScale !== scale) {
            this.texture = texture;
            this.textureScale = scale;
            const x_width = texture.width * scale;
            const y_height = texture.height * scale;
            const x_begin = (0 - texture.pivot[0]) * scale;
            const y_begin = (0 - texture.pivot[1]) * scale;
            const x_end = x_begin + x_width;
            const y_end = y_begin + y_height;

            const v = this.vertexBuffer;
            v[0] = x_begin; v[1] = y_begin; v[2] = 0;
            v[3] = x_begin; v[4] = y_end; v[5] = 0;
            v[6] = x_end; v[7] = y_end; v[8] = 0;
            v[9] = x_end; v[10] = y_begin; v[11] = 0;
        }
    }

    setObjectScale(scale) {
        this.scale = scale;
        Matrix.scaleM(this.scaleMatrix, scale, scale, 0);
    }

    getRotation() {
        return this.rotation;
    }

    getViewScaleY() {
        return this.yscale;
    }

    setColorTransform(colorTransform) {
        this.ColorTransformValue = colorTransform;
    }

    setViewColorTransform(colorTransform) {
        this.ViewColorTransformValue = colorTransform;
    }

    resetViewMatrix() {
        Matrix.setIdentityM(this.viewMatrix);
        Matrix.setIdentityM(this.translateViewMatrix);
        Matrix.setIdentityM(this.scaleViewMatrix);
        Matrix.setIdentityM(this.rotateViewMatrix);
        Matrix.setIdentityM(this.rotateSkewViewMatrix);
    }

    setViewRotate(angle) {
        this.rotation = angle;
        Matrix.setRotateM(this.rotateViewMatrix, angle, 0, 0, 1);
    }

    setViewPosition(x, y) {
        Matrix.translateM(this.translateViewMatrix, x, y, 0);
    }

    setViewTransform(transform) {
        this.viewTransformMatrix = transform;
        const m = this.rotateSkewViewMatrix;
        m[0] = transform[0];
        m[1] = transform[2];
        m[4] = transform[3];
        m[5] = transform[1];
        m[12] = transform[4];
        m[13] = transform[5];
    }

    setViewTranslate(translateX, translateY) {
        this.ViewTranslate[0] = translateX;
        this.ViewTranslate[1] = translateY;
        Matrix.translateM(this.translateViewMatrix, translateX, translateY, 0);
    }

    setViewScale(scaleX, scaleY) {
        // Values are percentages
        this.xscale = scaleX;
        this.yscale = scaleY;
        Matrix.scaleM(this.scaleViewMatrix, scaleX / 100, scaleY / 100, 0);
    }

    resetMatrix() {
        Matrix.setIdentityM(this.scaleMatrix);
        Matrix.scaleM(this.scaleMatrix, this.scale, this.scale, 0);
        Matrix.setIdentityM(this.translateMatrix);
        Matrix.setIdentityM(this.rotateMatrix);
        Matrix.setIdentityM(this.modelMatrix);
        Matrix.setIdentityM(this.rotateSkewMatrix);
    }

    setTransform(transform) {
        this.transformMatrix = transform;
        const m = this.tmpTransformMatrix;
        Matrix.setIdentityM(m);
        m[0] = transform[0];
        m[1] = transform[2];
        m[4] = transform[3];
        m[5] = transform[1];
        m[12] = transform[4];
        m[13] = transform[5];
        Matrix.multiplyMM(this.rotateSkewMatrix, m, this.rotateSkewMatrix);
    }

    setRotate(angle) {
        Matrix.setRotateM(this.rotateMatrix, angle, 0, 0, 1);
    }

    setTranslate(translateX, translateY) {
        Matrix.translateM(this.translateMatrix, translateX, translateY, 0);
    }

    setScale(scaleX, scaleY) {
        this.x_scalefactor = scaleX;
        this.y_scalefactor = scaleY;
        Matrix.scaleM(this.scaleMatrix, scaleX, scaleY, 0);
    }

    /** (sic) name kept from the Java source */
    setAplpha(alpha) {
        this.alpha = alpha / 100.0; // 0-100%
    }

    setupPosition() {
    }

    calculateMatrix() {
        // Order matters: view = translateView * rotateSkewView * scaleView * rotateView
        Matrix.multiplyMM(this.viewMatrix, this.scaleViewMatrix, this.rotateViewMatrix);
        Matrix.multiplyMM(this.viewMatrix, this.rotateSkewViewMatrix, this.viewMatrix);
        Matrix.multiplyMM(this.viewMatrix, this.translateViewMatrix, this.viewMatrix);

        // model = translate * rotateSkew * rotate * scale
        Matrix.multiplyMM(this.modelMatrix, this.rotateMatrix, this.scaleMatrix);
        Matrix.multiplyMM(this.modelMatrix, this.rotateSkewMatrix, this.modelMatrix);
        Matrix.multiplyMM(this.modelMatrix, this.translateMatrix, this.modelMatrix);

        Matrix.multiplyMM(this.matrix, this.viewMatrix, this.modelMatrix);
        return this.matrix;
    }
}

// ---------------------------------------------------------------------------------------------
// ObjectPool
// ---------------------------------------------------------------------------------------------

class UsedObjectsIterator {
    constructor(pool) {
        this.pool = pool;
        this.i = 0;
        this.limit = 0;
        this.usedObjectsReturnedSoFar = 0;
    }

    // acquire/release only guarded against concurrent use in Java
    acquire() {
    }

    release() {
    }

    reset() {
        this.i = 0;
        this.limit = this.pool.usedObjectCount;
        this.usedObjectsReturnedSoFar = 0;
    }

    hasNext() {
        return this.usedObjectsReturnedSoFar < this.limit;
    }

    next() {
        const all = this.pool.all;
        while (!all[this.i].used) this.i++;
        this.usedObjectsReturnedSoFar++;
        return all[this.i++];
    }

    /** Marks as unused instead of actually removing */
    remove() {
        this.pool.all[this.i - 1].used = false;
        this.usedObjectsReturnedSoFar--;
        this.pool.usedObjectCount--;
        this.limit--;
    }
}

export class ObjectPool {
    constructor() {
        this.all = [];
        this.usedObjectCount = 0;
        this.usedObjectsIterator = new UsedObjectsIterator(this);
    }

    objectsInUseCount() {
        return this.usedObjectCount;
    }

    markAllAsUnused() {
        for (const object of this.all) {
            if (object.used) {
                object.used = false;
                this.usedObjectCount--;
            }
        }
    }

    iterator() {
        this.usedObjectsIterator.reset();
        return this.usedObjectsIterator;
    }

    /**
     * Retrieves an unused object from the pool or creates a new one and adds it to the pool.
     * With (texture, scale) it also applies the texture, like the Java overload.
     */
    obtain(texture, scale) {
        let toReturn = null;
        for (const object of this.all) {
            if (!object.used) {
                toReturn = object;
                break;
            }
        }
        if (toReturn === null) {
            toReturn = new Obj();
            this.all.push(toReturn);
        }
        if (!toReturn.used) {
            toReturn.used = true;
            this.usedObjectCount++;
        }
        if (texture !== undefined) toReturn.setTexture(texture, scale);
        return toReturn;
    }
}

// ---------------------------------------------------------------------------------------------
// TextureManager
// ---------------------------------------------------------------------------------------------

export class Texture {
    constructor() {
        this.pivot = [0.0, 0.0];
        this.width = 0;
        this.height = 0;
        // (the WebGL texture is looked up by textureResId when drawing: Context.bindDrawable)
        // Vector shapes get their colour un-premultiplied in the shader. Android uploads
        // premultiplied bitmaps and then multiplies by alpha again when blending, which squares
        // the coverage of anti-aliased edges: thin lines scaled down almost vanish (issue #38).
        // Bitmaps keep the Android behaviour, their look depends on it.
        this.isVector = false;
        this.textureResId = null; // drawable name
    }
}

export class TextureManager {
    /**
     * @param context Context
     * @param textureResIdsList string[][] drawable names
     * @param PivotList number[][] | null, one [x, y] per texture (flattened order)
     */
    constructor(context, textureResIdsList, PivotList) {
        this.context = context;
        const names = textureResIdsList.flat();
        this.textures = names.map((name, counter) => {
            const texture = new Texture();
            texture.textureResId = name;
            texture.isVector = name in context.assets.shapes;
            const [width, height] = context.drawableSize(name);
            texture.width = width;
            texture.height = height;
            if (PivotList != null) {
                texture.pivot[0] = this.dipToPixels(PivotList[counter][0]);
                texture.pivot[1] = this.dipToPixels(PivotList[counter][1]);
            } else {
                texture.pivot[0] = texture.width * 0.5;
                texture.pivot[1] = texture.height * 0.5;
            }
            return texture;
        });
    }

    dipToPixels(dipValue) {
        return this.context.dipToPixels(dipValue);
    }

    getContext() {
        return this.context;
    }

    getTexture(index) {
        return this.textures[index];
    }

    getTextureIndex(resId) {
        for (let i = 0; i < this.textures.length; i++) {
            if (this.textures[i].textureResId === resId) return i;
        }
        return -1;
    }

    getTexturesCount() {
        return this.textures.length;
    }
}

// ---------------------------------------------------------------------------------------------
// TextureObject
// ---------------------------------------------------------------------------------------------

export class TextureObject {
    constructor(context, textureList, pivotList) {
        this.context = context;
        this.objects = new ObjectPool();

        this.width = 0;
        this.height = 0;
        this.ratio = 0;
        this.maxObjects = 30;
        this.minObjects = 5;

        this.sceneMatrix = m16();
        this.rotateMatrix = m16();
        this.translateMatrix = m16();
        this.scaleMatrix = m16();

        this.textureManager = new TextureManager(context, textureList, pivotList);
        this.random = new Random();
        this.resetMatrix();
    }

    resetMatrix() {
        Matrix.setIdentityM(this.rotateMatrix);
        Matrix.setIdentityM(this.scaleMatrix);
        Matrix.setIdentityM(this.translateMatrix);
        Matrix.setIdentityM(this.sceneMatrix);
    }

    calculateMatrix() {
        Matrix.multiplyMM(this.sceneMatrix, this.scaleMatrix, this.rotateMatrix);
        Matrix.multiplyMM(this.sceneMatrix, this.translateMatrix, this.sceneMatrix);
        return this.sceneMatrix;
    }

    setupPosition(width, height, ratio) {
        this.width = width;
        this.height = height;
        this.ratio = ratio;
    }
}

// ---------------------------------------------------------------------------------------------
// Scene
// ---------------------------------------------------------------------------------------------

export const ShortTypes = Object.freeze({
    DF: 'DF', BG: 'BG', CB: 'CB', FF: 'FF', D: 'D', R: 'R', B: 'B', BA: 'BA', E: 'E',
    F: 'F', FW: 'FW', H: 'H', L: 'L', P: 'P', S: 'S', V: 'V', TB: 'TB',
});

const projectionMatrix = m16();
const finalMatrix = m16();

export class Scene {
    static MINIMUM_FPS = 20;

    constructor(type) {
        this.sceneType = type;
    }

    getFps() {
        return Scene.MINIMUM_FPS;
    }

    /** abstract */
    hasObjectsInUse() {
        return false;
    }

    /** abstract: setupPosition(width, height, ratio, displayRotation) */
    setupPosition() {
    }

    /** abstract */
    render() {
    }

    createProjectMatrix(width, height, displayRotation) {
        Matrix.setIdentityM(projectionMatrix);
        Matrix.orthoM(projectionMatrix, 0, width, height, 0, 0, 1);
    }

    /** Java: Scene.render(TextureObject) */
    renderObject(object) {
        if (object.objects.objectsInUseCount() === 0) return;

        const { gl, program } = object.context;
        gl.activeTexture(gl.TEXTURE0);

        gl.bindBuffer(gl.ARRAY_BUFFER, object.context.uvBuffer);
        gl.enableVertexAttribArray(program.mTexCordHandle);
        gl.vertexAttribPointer(program.mTexCordHandle, 2, gl.FLOAT, false, 0, 0);

        gl.bindBuffer(gl.ARRAY_BUFFER, object.context.vertexBuffer);
        gl.enableVertexAttribArray(program.mPositionHandle);
        gl.vertexAttribPointer(program.mPositionHandle, 3, gl.FLOAT, false, 0, 0);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, object.context.indexBuffer);

        const sceneMatrix = object.calculateMatrix();
        const halfWidth = gl.drawingBufferWidth / 2, halfHeight = gl.drawingBufferHeight / 2;

        const iterator = object.objects.iterator();
        while (iterator.hasNext()) {
            const subObject = iterator.next();
            // object matrix relative to the scene, then projected
            Matrix.multiplyMM(finalMatrix, sceneMatrix, subObject.calculateMatrix());
            Matrix.multiplyMM(finalMatrix, projectionMatrix, finalMatrix);

            // Screen pixels covered by one logical unit of the drawable, to pick its resolution
            const pixelsPerUnit = subObject.textureScale * Math.max(
                Math.hypot(finalMatrix[0] * halfWidth, finalMatrix[1] * halfHeight),
                Math.hypot(finalMatrix[4] * halfWidth, finalMatrix[5] * halfHeight)
            );
            object.context.bindDrawable(subObject.texture.textureResId, pixelsPerUnit);
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, subObject.vertexBuffer);
            gl.uniformMatrix4fv(program.mMVPMatrixHandle, false, finalMatrix);

            gl.uniform4fv(program.mViewMultiTermHandle, subObject.ViewColorTransformValue[0]);
            gl.uniform4fv(program.mViewAddTermHandle, subObject.ViewColorTransformValue[1]);
            gl.uniform4fv(program.mMultiTermHandle, subObject.ColorTransformValue[0]);
            gl.uniform4fv(program.mAddTermHandle, subObject.ColorTransformValue[1]);
            gl.uniform1f(program.mAlpha, subObject.alpha);
            gl.uniform1f(program.mUnpremultiply, subObject.texture.isVector ? 1 : 0);

            gl.drawElements(gl.TRIANGLES, 6, gl.UNSIGNED_SHORT, 0);
        }
    }
}
