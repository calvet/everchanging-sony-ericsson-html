// Loads everything the scenes need before they are constructed: vector shapes (as SVG images),
// bitmaps and the binary animation tables. Produced by tools/convert_assets.py.

import { SUPERSAMPLE } from './core.js';

const BINARIES = ['ButterfliesMatrixTransform', 'BlickMatrixTransform'];

const ATTEMPTS = 3;
/** A request that stalls is given up (and tried again) instead of loading for ever. */
const TIMEOUT_MILLIS = 45000;

/** @param timeoutMillis 0 for an image that does not come from the network (it cannot stall) */
function loadImageOnce(url, timeoutMillis = TIMEOUT_MILLIS) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const timer = timeoutMillis && setTimeout(() => {
            image.src = '';
            reject(new Error('Timed out loading ' + url));
        }, timeoutMillis);
        image.onload = () => {
            clearTimeout(timer);
            resolve(image);
        };
        image.onerror = () => {
            clearTimeout(timer);
            reject(new Error('Failed to load ' + url));
        };
        image.src = url;
    });
}

/** Retries, because ~260 parallel requests can make a small server drop a connection. */
async function retry(load) {
    for (let attempt = 1; ; attempt++) {
        try {
            return await load();
        } catch (error) {
            if (attempt === ATTEMPTS) throw error;
            await new Promise((resolve) => setTimeout(resolve, 300 * attempt));
        }
    }
}

const loadImage = (url) => retry(() => loadImageOnce(url));

/** AbortSignal.timeout, also for the browsers that do not have it yet. */
function timeoutSignal(millis) {
    if (AbortSignal.timeout) return AbortSignal.timeout(millis);
    const controller = new AbortController();
    setTimeout(() => controller.abort(), millis);
    return controller.signal;
}

async function fetchOk(url) {
    const response = await fetch(url, { signal: timeoutSignal(TIMEOUT_MILLIS) });
    if (!response.ok) throw new Error(`Failed to load ${url} (${response.status})`);
    return response;
}

async function loadShape(name, shape) {
    // Explicit pixel size so every browser rasterises the SVG at the resolution we draw it at
    const width = Math.max(1, Math.round(shape.w * SUPERSAMPLE));
    const height = Math.max(1, Math.round(shape.h * SUPERSAMPLE));
    const svg = shape.svg.replace('<svg ', `<svg width="${width}" height="${height}" preserveAspectRatio="none" `);
    const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }));
    try {
        // (built here, not downloaded: no time limit, however slow the device is to draw it)
        return await loadImageOnce(url, 0);
    } finally {
        URL.revokeObjectURL(url);
    }
}

/**
 * @param base URL of the assets folder
 * @param onProgress called with a 0..1 fraction
 */
export async function loadAssets(base, onProgress = () => {}) {
    const [shapes, images] = await Promise.all([
        retry(() => fetchOk(base + 'shapes.json')).then((r) => r.json()),
        retry(() => fetchOk(base + 'images.json')).then((r) => r.json()),
    ]);

    const bitmaps = new Map();
    const binaries = new Map();
    const total = Object.keys(shapes).length + Object.keys(images).length + BINARIES.length;
    let done = 0;
    const tick = () => onProgress(++done / total);

    await Promise.all([
        ...Object.entries(shapes).map(async ([name, shape]) => {
            bitmaps.set(name, await loadShape(name, shape));
            tick();
        }),
        ...Object.keys(images).map(async (name) => {
            bitmaps.set(name, await loadImage(`${base}images/${name}.webp`));
            tick();
        }),
        ...BINARIES.map(async (name) => {
            binaries.set(name, await retry(() => fetchOk(`${base}${name}.bin`)).then((r) => r.arrayBuffer()));
            tick();
        }),
    ]);

    return { shapes, images, bitmaps, binaries };
}
