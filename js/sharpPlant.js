// Web addition: a sharper plant.
//
// The plant and the grass (scenes/Foreground.js) are bitmaps with 4 texels per logical unit. On
// most screens a texel covers more than one pixel, so the GPU enlarges them and they look soft,
// while the vector shapes around them are redrawn at the resolution of the screen. Here each
// bitmap in use is redrawn at the exact size it has on screen, sharpened (sharpenWorker.js) and
// handed to the engine in place of the original (Context.replaceBitmap).
//
// The original is always shown first and swapped when the sharp one is ready. The page's thread
// only resizes the picture (the browser's own code, a few milliseconds); the arithmetic on the
// pixels, the slow part, runs in a Worker. A Worker getting plain pixels needs nothing that some
// browser lacks (no OffscreenCanvas) and cannot stall a frame, unlike slicing the work between
// frames; a shader pass would be faster but adds framebuffers and a second program to an engine
// that has neither. Without Workers the plant just stays as it was.

/** After the last change of size, how long until the bitmaps are made again. */
const DEBOUNCE_MILLIS = 300;
/** Screen pixels per texel the bitmaps are made for. */
/** A bitmap the worker does not give back in this time counts as a failure. */
const JOB_TIMEOUT_MILLIS = 60000;
/** After a failure it is tried again a few times, this far apart, before giving up. */
const RETRY_MILLIS = 60000;
const MAX_FAILURES = 3;
const MIN_SCALE = 0.5;
const MAX_SCALE = 3;

export class PlantSharpener {
    /**
     * @param context Context
     * @param foreground Foreground
     * @param canvas the stage
     */
    constructor(context, foreground, canvas) {
        this.context = context;
        this.foreground = foreground;
        this.canvas = canvas;
        this.enabled = false;
        this.worker = null;
        this.failures = 0;
        this.timer = 0;
        /** Changes whenever what is wanted changes: results of an older run are thrown away. */
        this.run = 0;
        this.jobId = 0;
        /** name -> size ("WxH") of the sharp bitmap the engine has now */
        this.applied = new Map();
        this.scratch = document.createElement('canvas');
        this.maxTextureSize = context.gl.getParameter(context.gl.MAX_TEXTURE_SIZE);
        foreground.onTexturesChanged = () => this.schedule();
    }

    setEnabled(enabled) {
        if (this.enabled === enabled) return;
        this.enabled = enabled;
        if (enabled) {
            this.failures = 0;
            this.schedule(0);
        } else {
            clearTimeout(this.timer);
            this.run++;
            this.restore(() => true);
            this.stopWorker();
        }
    }

    schedule(delay = DEBOUNCE_MILLIS) {
        if (!this.enabled || this.failures >= MAX_FAILURES) return;
        clearTimeout(this.timer);
        this.timer = setTimeout(() => this.refresh(), delay);
    }

    /** Gives back the original bitmap of the names chosen by `which`. */
    restore(which) {
        for (const name of [...this.applied.keys()]) {
            if (!which(name)) continue;
            this.applied.delete(name);
            this.context.replaceBitmap(name, null);
        }
    }

    stopWorker() {
        if (this.worker) this.worker.terminate();
        this.worker = null;
    }

    /** Runs one bitmap through the worker. */
    sharpen(buffer, width, height) {
        return new Promise((resolve, reject) => {
            if (!this.worker) {
                this.worker = new Worker(new URL('./sharpenWorker.js', import.meta.url));
            }
            const id = ++this.jobId;
            const worker = this.worker;
            const timer = setTimeout(() => {
                done();
                reject(new Error('worker timed out'));
            }, JOB_TIMEOUT_MILLIS);
            const done = () => {
                clearTimeout(timer);
                worker.removeEventListener('message', onMessage);
                worker.removeEventListener('error', onError);
            };
            const onMessage = (event) => {
                if (event.data.id !== id) return;
                done();
                resolve(event.data.buffer);
            };
            const onError = (event) => {
                done();
                reject(new Error(event.message || 'worker failed'));
            };
            worker.addEventListener('message', onMessage);
            worker.addEventListener('error', onError);
            worker.postMessage({ id, buffer, width, height }, [buffer]);
        });
    }

    async refresh() {
        const { context, foreground, canvas } = this;
        const run = ++this.run;
        const names = foreground.getTexturesInUse();
        // The sets of plants that left the scene go back to their small originals
        this.restore((name) => !names.includes(name));
        if (names.length === 0 || !foreground.height) return;

        // Screen pixels per texel
        const wanted = canvas.height / foreground.height * foreground.scale;
        const jobs = [];
        for (const name of names) {
            const bitmap = context.assets.bitmaps.get(name);
            const sourceWidth = bitmap.naturalWidth || bitmap.width;
            const sourceHeight = bitmap.naturalHeight || bitmap.height;
            const scale = Math.min(
                Math.max(wanted, MIN_SCALE), MAX_SCALE,
                this.maxTextureSize / Math.max(sourceWidth, sourceHeight)
            );
            const width = Math.max(1, Math.round(sourceWidth * scale));
            const height = Math.max(1, Math.round(sourceHeight * scale));
            const size = width + 'x' + height;
            if (this.applied.get(name) !== size) jobs.push({ name, bitmap, width, height, size });
        }
        if (jobs.length === 0) return;

        try {
            const results = [];
            for (const job of jobs) {
                const scratch = this.scratch;
                scratch.width = job.width;
                scratch.height = job.height;
                const ctx = scratch.getContext('2d', { willReadFrequently: true });
                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';
                ctx.clearRect(0, 0, job.width, job.height);
                ctx.drawImage(job.bitmap, 0, 0, job.width, job.height);
                const pixels = ctx.getImageData(0, 0, job.width, job.height).data;
                const buffer = await this.sharpen(pixels.buffer, job.width, job.height);
                // (the window was resized, the plants changed or the option was turned off meanwhile)
                if (run !== this.run) return;
                results.push(new ImageData(new Uint8ClampedArray(buffer), job.width, job.height));
            }
            // All at once, so plant, continuation and grass never differ along their joins
            jobs.forEach((job, index) => {
                context.replaceBitmap(job.name, results[index]);
                this.applied.set(job.name, job.size);
            });
            this.failures = 0;
            // (for tests; one mark, however many times it runs)
            performance.clearMarks('everchanging-sharp');
            performance.mark('everchanging-sharp');
        } catch (error) {
            // (not the current run any more: whatever went wrong, the newer one is in charge)
            if (run !== this.run) return;
            // No Workers here, or no memory for it: the plant stays as the theme has it, and it
            // is tried again a few times in case it was a passing thing
            console.warn('Planta mais nítida indisponível:', error);
            this.failures++;
            this.restore(() => true);
            this.stopWorker();
            this.schedule(RETRY_MILLIS);
        } finally {
            this.scratch.width = this.scratch.height = 1;
        }
    }
}
