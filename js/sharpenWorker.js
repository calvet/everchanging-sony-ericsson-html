// Unsharp mask for the bitmaps of the plant (see sharpPlant.js). Plain arithmetic on the pixels,
// away from the page's thread so the animation never waits for it.
//
// result = image + 1.1 * (image - gauss(image, 1.0)) + 0.22 * (image - gauss(image, 3.0))
//
// on the four channels with premultiplied alpha. Stronger values put a halo around the petals
// and bring out the compression marks of the pictures.

const PASSES = [[1.0, 1.1], [3.0, 0.22]];

function gaussKernel(sigma) {
    const radius = Math.ceil(sigma * 3);
    const kernel = new Float32Array(radius * 2 + 1);
    let sum = 0;
    for (let i = -radius; i <= radius; i++) {
        kernel[i + radius] = Math.exp(-(i * i) / (2 * sigma * sigma));
        sum += kernel[i + radius];
    }
    for (let i = 0; i < kernel.length; i++) kernel[i] /= sum;
    return kernel;
}

/** Gaussian blur of one channel; past the edges the edge pixel repeats, so borders do not fade. */
function blur(source, target, scratch, width, height, kernel) {
    const radius = (kernel.length - 1) / 2;
    for (let y = 0; y < height; y++) {
        const row = y * width;
        for (let x = 0; x < width; x++) {
            let sum = 0;
            for (let k = -radius; k <= radius; k++) {
                const at = x + k;
                sum += source[row + (at < 0 ? 0 : at >= width ? width - 1 : at)] * kernel[k + radius];
            }
            scratch[row + x] = sum;
        }
    }
    for (let y = 0; y < height; y++) {
        const row = y * width;
        for (let k = -radius; k <= radius; k++) {
            const at = y + k;
            const from = (at < 0 ? 0 : at >= height ? height - 1 : at) * width;
            const weight = kernel[k + radius];
            if (k === -radius) for (let x = 0; x < width; x++) target[row + x] = scratch[from + x] * weight;
            else for (let x = 0; x < width; x++) target[row + x] += scratch[from + x] * weight;
        }
    }
}

/** @param pixels Uint8ClampedArray RGBA, not premultiplied (as canvas gives them); changed in place */
function sharpen(pixels, width, height) {
    const count = width * height;
    const channels = [0, 1, 2, 3].map(() => new Float32Array(count));
    for (let i = 0, p = 0; i < count; i++, p += 4) {
        const alpha = pixels[p + 3];
        channels[0][i] = pixels[p] * alpha / 255;
        channels[1][i] = pixels[p + 1] * alpha / 255;
        channels[2][i] = pixels[p + 2] * alpha / 255;
        channels[3][i] = alpha;
    }

    const blurred = new Float32Array(count);
    const scratch = new Float32Array(count);
    const kernels = PASSES.map(([sigma]) => gaussKernel(sigma));
    for (const channel of channels) {
        const original = channel.slice();
        for (let pass = 0; pass < PASSES.length; pass++) {
            const amount = PASSES[pass][1];
            blur(original, blurred, scratch, width, height, kernels[pass]);
            for (let i = 0; i < count; i++) channel[i] += amount * (original[i] - blurred[i]);
        }
    }

    for (let i = 0, p = 0; i < count; i++, p += 4) {
        const alpha = Math.min(255, Math.max(0, channels[3][i]));
        if (alpha < 0.5) {
            pixels[p] = pixels[p + 1] = pixels[p + 2] = pixels[p + 3] = 0;
            continue;
        }
        // (a premultiplied colour is never above its alpha)
        pixels[p] = Math.min(alpha, Math.max(0, channels[0][i])) * 255 / alpha;
        pixels[p + 1] = Math.min(alpha, Math.max(0, channels[1][i])) * 255 / alpha;
        pixels[p + 2] = Math.min(alpha, Math.max(0, channels[2][i])) * 255 / alpha;
        pixels[p + 3] = alpha;
    }
}

self.onmessage = (event) => {
    const { id, buffer, width, height } = event.data;
    sharpen(new Uint8ClampedArray(buffer), width, height);
    self.postMessage({ id, buffer, width, height }, [buffer]);
};
