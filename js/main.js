// Page glue: replaces the Android WallpaperService (surface, frame scheduling, touch, visibility)
// and adds a hidden menu (X key) to preview any animation, scenery, time of day and date.

import { Clock } from './engine/android.js';
import { loadAssets } from './engine/assets.js';
import { Context, ShortTypes } from './engine/core.js';
import { EverchangingRender } from './EverchangingRender.js';
import { createHud } from './hud.js';
import { PlantSharpener } from './sharpPlant.js';

const SCENE_NAMES = {
    [ShortTypes.CB]: 'Brilhos de cristal',
    [ShortTypes.B]: 'Borboletas',
    [ShortTypes.BA]: 'Morcegos',
    [ShortTypes.D]: 'Dentes-de-leão',
    [ShortTypes.E]: 'Olhos',
    [ShortTypes.F]: 'Fadas',
    [ShortTypes.FF]: 'Vaga-lumes',
    [ShortTypes.FW]: 'Fogos de artifício',
    [ShortTypes.H]: 'Corações',
    [ShortTypes.L]: 'Folhas',
    [ShortTypes.P]: 'Pétalas',
    [ShortTypes.R]: 'Chuva',
    [ShortTypes.S]: 'Neve',
    [ShortTypes.V]: 'Namorados',
};

// Index in Foreground's texture list (each one comes with its own background colour)
const FOREGROUND_NAMES = [
    'Verde', 'Violeta', 'Laranja', 'Amarelo', 'Ano Novo', 'Natal / Ano Novo Chinês', 'Namorados', 'Halloween',
];

// The seven lighting steps of BackgroundScene, with the hours they cover
const TIME_NAMES = [
    'Madrugada (1h–6h)', 'Amanhecer (7h)', 'Manhã cedo (8h)', 'Dia (9h–18h)',
    'Entardecer (19h)', 'Anoitecer (20h)', 'Noite (21h–0h)',
];

// [label, month (1-12), day, hour]
const PRESETS = [
    ['Ano Novo', 1, 1, 0],
    ['Ano Novo Chinês', 2, 6, 12, 2027],
    ['Namorados', 2, 14, 2],
    ['Fadas', 6, 24, 2],
    ['Halloween', 10, 31, 4],
    ['Natal', 12, 25, 21],
];

const MAX_PIXEL_RATIO = 3;

const $ = (id) => document.getElementById(id);
const canvas = $('stage');

async function start() {
    const attributes = {
        alpha: false,
        antialias: false,
        depth: false,
        stencil: false,
        premultipliedAlpha: false,
        powerPreference: 'low-power',
    };
    // WebGL 2 when available (it allows mipmaps on textures of any size); same shaders either way
    const gl = canvas.getContext('webgl2', attributes) || canvas.getContext('webgl', attributes);
    if (!gl) throw new Error('Este navegador não tem suporte a WebGL.');

    const assets = await loadAssets(new URL('../assets/', import.meta.url).href, (fraction) => {
        $('loading-fill').style.width = (fraction * 100).toFixed(1) + '%';
    });

    // Left on for days, the graphics context can be taken away (the GPU restarts, the device
    // sleeps): everything drawn is lost with it, so the page simply starts again
    canvas.addEventListener('webglcontextlost', (event) => {
        event.preventDefault();
        setTimeout(() => location.reload(), 3000);
    });

    const context = new Context(gl, assets);
    const renderer = new EverchangingRender(context);

    // --- Surface -----------------------------------------------------------------------------

    function resize() {
        const rect = canvas.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return;
        // The time and the forecast sit over the stage and scale with its height
        const hudStyle = $('hud').style;
        // (offsetLeft/Top: where the stage is laid out, whatever the burn-in shift on it)
        hudStyle.left = canvas.offsetLeft + 'px';
        hudStyle.top = canvas.offsetTop + 'px';
        hudStyle.width = rect.width + 'px';
        hudStyle.height = rect.height + 'px';
        updateHudLayout(rect);
        // (larger in TV mode, which is seen from across the room)
        const hudScale = document.body.classList.contains('tv') ? 1.4 : 1;
        hudStyle.setProperty('--u', rect.height / 100 * hudScale + 'px');
        const pixelRatio = Math.min(window.devicePixelRatio || 1, MAX_PIXEL_RATIO);
        const width = Math.max(1, Math.round(rect.width * pixelRatio));
        const height = Math.max(1, Math.round(rect.height * pixelRatio));
        if (canvas.width === width && canvas.height === height) return;
        canvas.width = width;
        canvas.height = height;
        // Wider than 3:4 the stage only gets wider (EverchangingRender.onSurfaceChanged), so the
        // sizes that depend on the screen are those of the portrait stage of the same height
        context.setScreenSizeDp(Math.min(rect.width, rect.height * 0.75), rect.height);
        renderer.onSurfaceChanged(width, height);
    }

    /** Where the time and the forecast go depends on the shape of the stage and on the plant. */
    function updateHudLayout(rect = canvas.getBoundingClientRect()) {
        const classes = $('hud').classList;
        const position = renderer.backgroundScene.foreground.plantPosition;
        classes.toggle('wide', rect.width > rect.height * 0.75 + 1);
        for (const name of ['left', 'center', 'right']) classes.toggle('plant-' + name, name === position);
    }

    // The screen size must be known before the scenes read their size-dependent resources
    const initialRect = canvas.getBoundingClientRect();
    context.setScreenSizeDp(initialRect.width, initialRect.height);
    renderer.onSurfaceCreated();
    resize();
    new ResizeObserver(resize).observe(canvas);
    window.addEventListener('orientationchange', resize);

    // --- Frame loop (same pacing as Android: 20 FPS idle, 40 FPS for the smoother scenes) ----

    // Animations advance one step per update, so their speed depends on updates arriving at the
    // scene's rate. Updates are therefore timed by the clock, not by how often the browser
    // repaints: a late repaint runs the missed updates (up to a limit) instead of slowing the
    // animation down (upstream issue #48, 40 FPS animations playing at half speed).
    const MAX_CATCH_UP_STEPS = 3;
    let nextUpdateTime = 0;

    function frame(now) {
        requestAnimationFrame(frame);
        if (document.hidden) return;

        let steps = 0;
        while (now >= nextUpdateTime && steps < MAX_CATCH_UP_STEPS) {
            renderer.update();
            nextUpdateTime += 1000 / renderer.lastSceneMaxFps;
            steps++;
        }
        // After a long pause (tab in background, first frame) restart the clock instead
        if (now >= nextUpdateTime) nextUpdateTime = now + 1000 / renderer.lastSceneMaxFps;
        if (steps > 0) renderer.render();
    }

    requestAnimationFrame(frame);

    document.addEventListener('visibilitychange', () => {
        renderer.setVisible(!document.hidden);
        if (document.hidden) {
            renderer.onTouchEvent(false);
        } else {
            renderer.forceUpdateCalendar();
            requestWakeLock();
        }
    });

    // --- Touch ------------------------------------------------------------------------------

    function pointer(event, down) {
        const rect = canvas.getBoundingClientRect();
        renderer.onTouchEvent(
            down,
            (event.clientX - rect.left) * (canvas.width / rect.width),
            (event.clientY - rect.top) * (canvas.height / rect.height)
        );
    }

    canvas.addEventListener('pointerdown', (event) => {
        canvas.setPointerCapture(event.pointerId);
        pointer(event, true);
        cornerTap(event);
    });
    canvas.addEventListener('pointermove', (event) => {
        if (renderer.downTap) pointer(event, true);
    });
    canvas.addEventListener('pointerup', (event) => pointer(event, false));
    canvas.addEventListener('pointercancel', () => renderer.onTouchEvent(false));
    canvas.addEventListener('contextmenu', (event) => event.preventDefault());

    // --- Hidden scene menu (X key, or three quick taps on the top right corner) ---------------

    const menu = $('menu');
    const form = $('menu-form');
    const simDate = $('sim-date');
    const simHour = $('sim-hour');
    const specialDay = $('special-day');
    const status = $('status');
    const background = renderer.backgroundScene;
    let statusTimer = 0;

    /** Fills a container with radio chips; `choices` is a list of [value, label]. */
    function addOptions(container, name, choices) {
        for (const [value, label] of choices) {
            const option = document.createElement('label');
            const input = document.createElement('input');
            input.type = 'radio';
            input.name = name;
            input.value = value;
            input.checked = value === '';
            const text = document.createElement('span');
            text.textContent = label;
            option.append(input, text);
            container.append(option);
        }
    }

    addOptions($('scene-options'), 'scene', [['', 'Automática'], ...Object.entries(SCENE_NAMES)]);
    addOptions($('foreground-options'), 'foreground', [['', 'Automático'], ...FOREGROUND_NAMES.map((n, i) => [String(i), n])]);
    addOptions($('time-options'), 'time', [['', 'Automático'], ...TIME_NAMES.map((n, i) => [String(i), n])]);

    for (let hour = 0; hour < 24; hour++) {
        simHour.add(new Option(String(hour).padStart(2, '0') + ':00', hour));
    }

    for (const [label, month, day, hour, presetYear] of PRESETS) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = label;
        button.addEventListener('click', () => {
            const year = presetYear ?? new Date().getFullYear();
            simDate.value = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            simHour.value = hour;
            form.elements.clock.value = 'simulated';
            // A preset shows that day as scheduled, so the manual choices go back to automatic
            form.elements.scene.value = '';
            form.elements.foreground.value = '';
            form.elements.time.value = '';
            applyOverrides();
            applyClock();
        });
        $('presets').append(button);
    }

    function toDateInputValue(date) {
        const pad = (n) => String(n).padStart(2, '0');
        return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
    }

    function applyClock() {
        if (form.elements.clock.value === 'simulated' && simDate.value) {
            const [year, month, day] = simDate.value.split('-').map(Number);
            Clock.simulate(new Date(year, month - 1, day, Number(simHour.value), 0, 0));
        } else {
            Clock.simulate(null);
        }
        renderer.forceUpdateCalendar();
        applyRealWorld();
    }

    /** Copies the animation, scenery and time-of-day choices from the form to the renderer. */
    function applyOverrides() {
        const { scene, foreground, time } = form.elements;
        renderer.forcedScene = scene.value || null;
        background.forcedForeground = foreground.value === '' ? null : Number(foreground.value);
        background.forcedTimesOfDay = time.value === '' ? null : Number(time.value);
        if (context.forceSpecialDay !== specialDay.checked) {
            context.forceSpecialDay = specialDay.checked;
            renderer.restartActiveScene();
        }
        updateStatus();
    }

    // --- The real weather and daylight (loaded by js/hud.js) -------------------------------------

    const realWorld = { weather: false, sun: false };
    let lastWeather = null;
    /** How long after it was read the weather still counts as "now". */
    const WEATHER_NOW_MILLIS = 90 * 60 * 1000;

    const minutesOf = (time) => (/^\d\d:\d\d$/.test(time || '') ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : null);

    /**
     * Rain or snow outside plays the rain or the snow animation, and the scenery gets light and
     * dark with the real sun. Only with the real clock: a simulated date shows what the theme
     * schedules for it.
     */
    function applyRealWorld() {
        const forecast = lastWeather?.forecast;
        const real = Clock.offsetMillis === 0 && forecast;

        let scene = null;
        if (real && realWorld.weather && Date.now() - forecast.time < WEATHER_NOW_MILLIS) {
            const code = forecast.current.code;
            if ((code >= 71 && code <= 77) || code === 85 || code === 86) scene = ShortTypes.S;
            else if (code >= 51) scene = ShortTypes.R; // drizzle, rain, showers, thunderstorms
        }
        renderer.weatherScene = scene;

        let sunTimes = null;
        if (real && realWorld.sun) {
            const now = new Date();
            const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
            const day = forecast.days.find((entry) => entry.date === today);
            const sunrise = minutesOf(day?.sunrise);
            const sunset = minutesOf(day?.sunset);
            if (sunrise !== null && sunset !== null && sunset > sunrise) sunTimes = { sunrise, sunset };
        }
        background.sunTimes = sunTimes;
        updateStatus();
    }

    let settingsUrlReady = false;

    function updateStatus() {
        if (settingsUrlReady) updateSettingsUrl();
        const now = new Date(Clock.now());
        const when = now.toLocaleString('pt-BR', {
            day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit',
        });
        status.textContent = `${when} · programado: ${SCENE_NAMES[renderer.getScheduledAnim()]}`;
    }

    function setMenuOpen(open) {
        if (menu.hidden === !open) return;
        menu.hidden = !open;
        clearInterval(statusTimer);
        if (open) {
            if (form.elements.clock.value === 'real') {
                const now = new Date();
                simDate.value = toDateInputValue(now);
                simHour.value = now.getHours();
            }
            updateStatus();
            statusTimer = setInterval(updateStatus, 5000);
            $('close-button').focus({ preventScroll: true });
        }
    }

    $('close-button').addEventListener('click', () => setMenuOpen(false));
    form.addEventListener('submit', (event) => event.preventDefault());

    document.addEventListener('keydown', (event) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return;
        const typing = event.target instanceof HTMLSelectElement
            || (event.target instanceof HTMLInputElement && (event.target.type === 'date' || event.target.type === 'text'))
            || event.target instanceof HTMLTextAreaElement;
        if (event.key === 'Escape') {
            setMenuOpen(false);
        } else if ((event.key === 'x' || event.key === 'X') && !typing) {
            event.preventDefault();
            setMenuOpen(menu.hidden);
        } else if ((event.key === 'f' || event.key === 'F') && !typing) {
            event.preventDefault();
            toggleFullscreen();
        }
    });

    // Touch screens have no X key: three taps within 1.2 s on the top right corner
    const CORNER_SIZE = 72;
    let cornerTaps = [];

    function cornerTap(event) {
        const rect = canvas.getBoundingClientRect();
        if (event.clientX < rect.right - CORNER_SIZE || event.clientY > rect.top + CORNER_SIZE) {
            cornerTaps = [];
            return;
        }
        const now = performance.now();
        cornerTaps = cornerTaps.filter((time) => now - time < 1200);
        cornerTaps.push(now);
        if (cornerTaps.length === 3) {
            cornerTaps = [];
            setMenuOpen(true);
        }
    }

    for (const name of ['scene', 'foreground', 'time']) {
        for (const radio of form.elements[name]) radio.addEventListener('change', applyOverrides);
    }
    specialDay.addEventListener('change', applyOverrides);

    for (const radio of form.elements.clock) radio.addEventListener('change', applyClock);
    for (const field of [simDate, simHour]) {
        field.addEventListener('change', () => {
            form.elements.clock.value = 'simulated';
            applyClock();
        });
    }

    $('reset-button').addEventListener('click', () => {
        // The display settings are not part of the automatic choices
        const kept = ['fill-screen', 'show-clock', 'show-weather', 'real-weather', 'real-sun', 'sharp-plant'].filter((id) => $(id)).map((id) => [$(id), $(id).checked]);
        const keptTv = form.elements.tv.value;
        const keptGreeting = form.elements.greeting.value;
        const keptName = $('greeting-name').value;
        const keptShift = $('shift-minutes').value;
        form.reset();
        $('shift-minutes').value = keptShift;
        for (const [box, checked] of kept) box.checked = checked;
        form.elements.tv.value = keptTv;
        form.elements.greeting.value = keptGreeting;
        $('greeting-name').value = keptName;
        updateSettingsUrl();
        form.elements.plant.value = plantPosition;
        applyOverrides();
        applyClock();
    });

    // --- Fullscreen and keeping the screen awake -----------------------------------------------

    const fullscreenButton = $('fullscreen-button');
    const fullscreenTarget = document.documentElement;
    if (!fullscreenTarget.requestFullscreen) {
        // iPhone Safari: full screen comes from "Add to Home Screen" instead
        fullscreenButton.hidden = true;
    }
    async function toggleFullscreen() {
        if (!fullscreenTarget.requestFullscreen) return;
        if (document.fullscreenElement) {
            await document.exitFullscreen();
        } else {
            await fullscreenTarget.requestFullscreen().catch(() => {});
            requestWakeLock();
        }
    }
    fullscreenButton.addEventListener('click', toggleFullscreen);

    // Left alone (as a wallpaper), the mouse pointer gets out of the way
    let pointerTimer = 0;
    const showPointer = () => {
        document.body.classList.remove('idle');
        clearTimeout(pointerTimer);
        pointerTimer = setTimeout(() => document.body.classList.add('idle'), 3000);
    };
    window.addEventListener('pointermove', showPointer);
    showPointer();
    document.addEventListener('fullscreenchange', () => {
        fullscreenButton.textContent = document.fullscreenElement ? 'Sair da tela cheia (F)' : 'Tela cheia (F)';
    });

    let wakeLock = null;

    /** Used as a standby screen (full screen or installed on the home screen), keep the display on. */
    async function requestWakeLock() {
        const standalone = window.matchMedia('(display-mode: standalone), (display-mode: fullscreen)').matches
            || navigator.standalone === true;
        if (!('wakeLock' in navigator) || document.hidden || wakeLock) return;
        if (!standalone && !document.fullscreenElement) return;
        try {
            wakeLock = await navigator.wakeLock.request('screen');
            wakeLock.addEventListener('release', () => {
                wakeLock = null;
            });
        } catch {
            // Not allowed right now (e.g. low battery); the wallpaper still works
        }
    }

    requestWakeLock();

    // Deep links: ?scene=B forces an animation, ?date=2026-10-31T04 simulates a date and hour,
    // ?menu opens the scene menu
    const params = new URLSearchParams(location.search);
    const sceneParam = (params.get('scene') || '').toUpperCase();
    if (SCENE_NAMES[sceneParam]) form.elements.scene.value = sceneParam;
    // ?fg=0..7 scenery, ?tod=0..6 time of day, ?special=1 special-day amounts
    if (/^[0-7]$/.test(params.get('fg') || '')) form.elements.foreground.value = params.get('fg');
    if (/^[0-6]$/.test(params.get('tod') || '')) form.elements.time.value = params.get('tod');
    if (params.get('special') === '1') specialDay.checked = true;
    applyOverrides();
    const dateParam = /^(\d{4}-\d{2}-\d{2})(?:T(\d{1,2}))?/.exec(params.get('date') || '');
    if (dateParam) {
        simDate.value = dateParam[1];
        simHour.value = Math.min(23, Number(dateParam[2] || 12));
        form.elements.clock.value = 'simulated';
        applyClock();
    }
    // Filling the window is the default; the theme's portrait shape is a setting, remembered on
    // this device
    const fillScreen = $('fill-screen');
    const FILL_KEY = 'everchanging.fill';
    const storedFill = (() => {
        try {
            return localStorage.getItem(FILL_KEY) !== '0';
        } catch {
            return true;
        }
    })();
    const setFill = (fill) => {
        fillScreen.checked = fill;
        document.body.classList.toggle('fill', fill);
        resize();
    };
    setFill(params.has('fill') ? params.get('fill') !== '0' : storedFill);
    fillScreen.addEventListener('change', () => {
        setFill(fillScreen.checked);
        try {
            localStorage.setItem(FILL_KEY, fillScreen.checked ? '1' : '0');
        } catch {
            // Private browsing: the choice just lasts for this visit
        }
    });

    // Where the plant stands on a wide stage; also remembered on this device
    const PLANT_KEY = 'everchanging.plant';
    const PLANT_POSITIONS = [['left', 'Esquerda'], ['center', 'Meio'], ['right', 'Direita']];
    addOptions($('plant-options'), 'plant', PLANT_POSITIONS);
    const setPlant = (position) => {
        if (!PLANT_POSITIONS.some(([value]) => value === position)) position = 'center';
        form.elements.plant.value = position;
        renderer.backgroundScene.foreground.setPlantPosition(position);
        updateHudLayout();
        return position;
    };
    let plantPosition = setPlant(params.get('plant') ?? (() => {
        try {
            return localStorage.getItem(PLANT_KEY);
        } catch {
            return null;
        }
    })());
    $('plant-options').addEventListener('change', () => {
        plantPosition = setPlant(form.elements.plant.value);
        try {
            localStorage.setItem(PLANT_KEY, plantPosition);
        } catch {
            // Private browsing: the choice just lasts for this visit
        }
    });

    // The time and the weather forecast, each one shown unless turned off (also remembered), and
    // the wallpaper following the real weather and daylight
    setInterval(applyRealWorld, 5 * 60 * 1000);
    const hud = createHud($('hud'), (weather) => {
        lastWeather = weather;
        applyRealWorld();
    });
    const sharpener = new PlantSharpener(context, renderer.backgroundScene.foreground, canvas);
    const hudSettings = [
        ['sharp-plant', 'sharp', 'everchanging.sharp', (on) => sharpener.setEnabled(on)],
        ['show-clock', 'clock', 'everchanging.showClock', hud.setClock],
        ['show-weather', 'weather', 'everchanging.showWeather', hud.setWeather],
        ['real-weather', 'realweather', 'everchanging.realWeather', (on) => {
            realWorld.weather = on;
            hud.setWeatherNeeded(realWorld.weather || realWorld.sun);
            applyRealWorld();
        }],
        ['real-sun', 'sun', 'everchanging.realSun', (on) => {
            realWorld.sun = on;
            hud.setWeatherNeeded(realWorld.weather || realWorld.sun);
            applyRealWorld();
        }],
    ];
    for (const [id, param, key, apply] of hudSettings) {
        const box = $(id);
        let on = true;
        try {
            on = localStorage.getItem(key) !== '0';
        } catch {
            // Private browsing: shown
        }
        if (params.has(param)) on = params.get(param) !== '0';
        apply(on);
        // (a page kept from before the option existed has no box for it yet)
        if (!box) continue;
        box.checked = on;
        box.addEventListener('change', () => {
            apply(box.checked);
            try {
                localStorage.setItem(key, box.checked ? '1' : '0');
            } catch {
                // Private browsing: the choice just lasts for this visit
            }
        });
    }

    // TV mode: a larger time and forecast, and a greeting by name. Found out by itself (an
    // Android device with no touch screen is a TV or a TV box), or set here or with ?tv=1 / ?tv=0.
    const TV_KEY = 'everchanging.tv';
    const NAME_KEY = 'everchanging.name';
    const DEFAULT_NAME = 'Patricia';
    const looksLikeTv = /Android/i.test(navigator.userAgent)
        ? navigator.maxTouchPoints === 0 || /\bTV\b|AFT|BRAVIA|SHIELD|MiTV|MIBOX/i.test(navigator.userAgent)
        : /Tizen|Web0S|SmartTV|\bTV\b/i.test(navigator.userAgent);
    const readSetting = (key) => {
        try {
            return localStorage.getItem(key);
        } catch {
            return null;
        }
    };
    const writeSetting = (key, value) => {
        try {
            localStorage.setItem(key, value);
        } catch {
            // Private browsing: the choice just lasts for this visit
        }
    };
    const GREETING_KEY = 'everchanging.greeting';
    const threeWay = [['', 'Automático'], ['1', 'Ligado'], ['0', 'Desligado']];
    addOptions($('tv-options'), 'tv', threeWay);
    addOptions($('greeting-options'), 'greeting', [['', 'Automático'], ['1', 'Ligada'], ['0', 'Desligada']]);
    const nameField = $('greeting-name');
    const applyTv = () => {
        const choice = form.elements.tv.value;
        const tv = choice === '' ? looksLikeTv : choice === '1';
        document.body.classList.toggle('tv', tv);
        // The greeting goes with TV mode unless it was turned on or off by itself
        const greetingChoice = form.elements.greeting.value;
        const greet = greetingChoice === '' ? tv : greetingChoice === '1';
        hud.setGreeting(greet ? nameField.value.trim() || DEFAULT_NAME : null);
        resize();
    };
    const oneOf = (value) => (['', '1', '0'].includes(value) ? value : '');
    form.elements.tv.value = oneOf(params.get('tv') ?? readSetting(TV_KEY) ?? '');
    form.elements.greeting.value = oneOf(params.get('greeting') ?? readSetting(GREETING_KEY) ?? '');
    $('greeting-options').addEventListener('change', () => {
        writeSetting(GREETING_KEY, form.elements.greeting.value);
        applyTv();
    });
    nameField.value = (params.get('name') ?? readSetting(NAME_KEY) ?? '').slice(0, 30);
    applyTv();
    $('tv-options').addEventListener('change', () => {
        writeSetting(TV_KEY, form.elements.tv.value);
        applyTv();
    });
    nameField.addEventListener('input', () => {
        writeSetting(NAME_KEY, nameField.value.trim());
        applyTv();
    });

    // Burn-in protection: what never moves (the time, the forecast, the plant, the grass) is
    // drawn a few pixels away every so many minutes, so no pixel shows the same thing for hours
    const SHIFT_KEY = 'everchanging.shift';
    const SHIFT_PIXELS = 12;
    const shiftField = $('shift-minutes');
    let shiftTimer = 0;
    let shiftStep = 0;
    const applyShift = () => {
        clearInterval(shiftTimer);
        const minutes = Number(shiftField.value);
        const move = () => {
            // Round a small circle, eight stops to a turn
            const angle = (shiftStep++ % 8) * Math.PI / 4;
            const x = minutes ? Math.round(Math.cos(angle) * SHIFT_PIXELS) : 0;
            const y = minutes ? Math.round(Math.sin(angle) * SHIFT_PIXELS) : 0;
            canvas.style.transform = `translate(${x}px, ${y}px)`;
            // (the text, the brightest and most still, goes further than the picture)
            $('hud').style.transform = `translate(${x * 2}px, ${y * 2}px)`;
        };
        move();
        if (minutes) shiftTimer = setInterval(move, minutes * 60 * 1000);
    };
    const shiftChoice = params.get('shift') ?? readSetting(SHIFT_KEY) ?? '5';
    shiftField.value = ['0', '1', '5', '15'].includes(shiftChoice) ? shiftChoice : '5';
    applyShift();
    shiftField.addEventListener('change', () => {
        writeSetting(SHIFT_KEY, shiftField.value);
        applyShift();
    });

    // The address that opens the page with everything as it is chosen in the menu now, to paste
    // in another device or app (they do not share what this browser remembers)
    const urlField = $('settings-url');
    function updateSettingsUrl() {
        const query = new URLSearchParams();
        const flag = (id) => (!$(id) || $(id).checked ? '1' : '0');
        query.set('fill', flag('fill-screen'));
        query.set('plant', form.elements.plant.value);
        query.set('clock', flag('show-clock'));
        query.set('weather', flag('show-weather'));
        query.set('realweather', flag('real-weather'));
        query.set('sun', flag('real-sun'));
        query.set('sharp', flag('sharp-plant'));
        query.set('shift', shiftField.value);
        // (left out when automatic, so each device still decides by itself)
        if (form.elements.tv.value !== '') query.set('tv', form.elements.tv.value);
        if (form.elements.greeting.value !== '') query.set('greeting', form.elements.greeting.value);
        if (nameField.value.trim()) query.set('name', nameField.value.trim());
        if (form.elements.scene.value) query.set('scene', form.elements.scene.value);
        if (form.elements.foreground.value !== '') query.set('fg', form.elements.foreground.value);
        if (form.elements.time.value !== '') query.set('tod', form.elements.time.value);
        if (specialDay.checked) query.set('special', '1');
        if (form.elements.clock.value === 'simulated' && simDate.value) {
            query.set('date', `${simDate.value}T${String(simHour.value).padStart(2, '0')}`);
        }
        urlField.value = `${location.origin}${location.pathname}?${query}`;
    }
    form.addEventListener('change', updateSettingsUrl);
    form.addEventListener('input', updateSettingsUrl);
    settingsUrlReady = true;
    updateSettingsUrl();
    const copyButton = $('copy-url-button');
    copyButton.addEventListener('click', async () => {
        try {
            await navigator.clipboard.writeText(urlField.value);
        } catch {
            // No clipboard permission (or not https): the old way
            urlField.select();
            document.execCommand('copy');
        }
        copyButton.textContent = 'Copiado';
        setTimeout(() => {
            copyButton.textContent = 'Copiar endereço';
        }, 1500);
    });

    if (params.has('menu')) setMenuOpen(true);

    $('loading').classList.add('done');

    // Works without a connection after the first visit (needs https or localhost)
    if ('serviceWorker' in navigator && !params.has('nosw')) {
        navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    performance.mark('everchanging-ready');

    // Handy for debugging from the console
    window.everchanging = { renderer, context, Clock };
}

start().catch((error) => {
    console.error(error);
    $('loading-fill').parentElement.hidden = true;
    $('loading-text').textContent = location.protocol === 'file:'
        ? 'Abra por um servidor local (veja o README): o navegador bloqueia o carregamento direto do arquivo.'
        : 'Não foi possível iniciar: ' + error.message + '. Tentando de novo em instantes…';
    // Left alone as a wallpaper nobody is there to reload it: a start that failed (the network
    // was not up yet after waking, a slow moment) is simply tried again
    if (location.protocol !== 'file:') setTimeout(() => location.reload(), 20000);
});
