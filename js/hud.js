// Web addition, not part of the theme: the local time, the moon phase and the weather forecast,
// drawn as HTML over the wallpaper. The weather it loads is also handed to the wallpaper itself
// (main.js), for the rain, the snow and the daylight to follow the real ones.
//
// The place comes from the IP address (no location permission is asked) and the forecast from
// Open-Meteo. Both are free services that need no key. The last answer is kept in localStorage,
// so the forecast still shows when the page is opened without a connection.

const LOCALE = 'pt-BR';
const WEATHER_KEY = 'everchanging.weather';
const REFRESH_MILLIS = 30 * 60 * 1000;
const RETRY_MILLIS = 2 * 60 * 1000;
const PLACE_MAX_AGE_MILLIS = 6 * 60 * 60 * 1000;
const TIMEOUT_MILLIS = 15000;

/** Services that tell where an IP address is; the next one is tried when one fails. */
const PLACE_SERVICES = [
    ['https://get.geojs.io/v1/ip/geo.json', (d) => d],
    ['https://ipwho.is/', (d) => (d.success === false ? null : d)],
];

// Line icons, drawn on a 24x24 grid
const ICONS = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M5.3 18.7l1.8-1.8M16.9 7.1l1.8-1.8"/>',
    moon: '<path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z"/>',
    partly: '<circle cx="8" cy="8" r="3"/><path d="M8 2v1.5M2 8h1.5M3.8 3.8l1 1M12.2 3.8l-1 1M8.5 19.5h9a3.5 3.5 0 0 0 .4-7 5 5 0 0 0-9.6 1.3 2.9 2.9 0 0 0 .2 5.7z"/>',
    cloud: '<path d="M7 18.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 18.5z"/>',
    fog: '<path d="M7 14h10.5a4 4 0 0 0 .5-8A6 6 0 0 0 6.4 7.6A3.3 3.3 0 0 0 7 14zM5 17.5h14M7.5 20.5h9"/>',
    rain: '<path d="M7 14.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 14.5zM8.5 17.5l-1 3M12.5 17.5l-1 3M16.5 17.5l-1 3"/>',
    snow: '<path d="M7 14.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 14.5zM8 18.5h.01M12 18.5h.01M16 18.5h.01M10 21h.01M14 21h.01"/>',
    storm: '<path d="M7 14.5h10.5a4 4 0 0 0 .5-8 6 6 0 0 0-11.6 1.6A3.3 3.3 0 0 0 7 14.5zM12.5 15.5l-2.5 3.5h3l-2 3"/>',
};

/** WMO weather interpretation codes (the ones Open-Meteo answers) -> [icon, description] */
function describe(code, isDay = true) {
    if (code === 0) return [isDay ? 'sun' : 'moon', 'Céu limpo'];
    if (code === 1) return [isDay ? 'sun' : 'moon', 'Poucas nuvens'];
    if (code === 2) return [isDay ? 'partly' : 'cloud', 'Parcialmente nublado'];
    if (code === 3) return ['cloud', 'Nublado'];
    if (code === 45 || code === 48) return ['fog', 'Neblina'];
    if (code >= 51 && code <= 57) return ['rain', 'Garoa'];
    if (code >= 61 && code <= 67) return ['rain', 'Chuva'];
    if (code >= 71 && code <= 77) return ['snow', 'Neve'];
    if (code >= 80 && code <= 82) return ['rain', 'Pancadas de chuva'];
    if (code === 85 || code === 86) return ['snow', 'Neve'];
    if (code >= 95) return ['storm', 'Trovoadas'];
    return ['cloud', ''];
}

function icon(name) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;
}

/** AbortSignal.timeout, also for the browsers that do not have it yet. */
function timeoutSignal(millis) {
    if (AbortSignal.timeout) return AbortSignal.timeout(millis);
    const controller = new AbortController();
    setTimeout(() => controller.abort(), millis);
    return controller.signal;
}

async function getJson(url) {
    const response = await fetch(url, { signal: timeoutSignal(TIMEOUT_MILLIS) });
    if (!response.ok) throw new Error(`${url}: ${response.status}`);
    return response.json();
}

async function findPlace() {
    for (const [url, read] of PLACE_SERVICES) {
        try {
            const data = read(await getJson(url));
            const latitude = Number(data?.latitude);
            const longitude = Number(data?.longitude);
            if (!data || !Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
            // (two decimals are about 1 km: plenty for a forecast)
            return {
                latitude: Math.round(latitude * 100) / 100,
                longitude: Math.round(longitude * 100) / 100,
                city: typeof data.city === 'string' ? data.city : '',
                time: Date.now(),
            };
        } catch {
            // Try the next service
        }
    }
    throw new Error('Could not find the place');
}

async function fetchForecast(place) {
    const url = 'https://api.open-meteo.com/v1/forecast'
        + `?latitude=${place.latitude}&longitude=${place.longitude}`
        + '&current=temperature_2m,weather_code,is_day'
        + '&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset'
        + '&timezone=auto&forecast_days=4';
    const data = await getJson(url);
    return {
        time: Date.now(),
        current: {
            temperature: data.current.temperature_2m,
            code: data.current.weather_code,
            isDay: data.current.is_day !== 0,
        },
        days: data.daily.time.map((date, i) => ({
            date,
            code: data.daily.weather_code[i],
            max: data.daily.temperature_2m_max[i],
            min: data.daily.temperature_2m_min[i],
            rain: data.daily.precipitation_probability_max[i],
            // "2026-12-26T07:58", in the time of the place -> "07:58"
            sunrise: data.daily.sunrise?.[i]?.slice(11, 16),
            sunset: data.daily.sunset?.[i]?.slice(11, 16),
        })),
    };
}

function readStored() {
    try {
        const value = JSON.parse(localStorage.getItem(WEATHER_KEY)) || {};
        // (kept by another version, or damaged: asked again instead of tripping on it)
        const forecast = value.forecast;
        const sound = !forecast || (typeof forecast.time === 'number' && forecast.current
            && typeof forecast.current === 'object' && Array.isArray(forecast.days)
            && forecast.days.every((day) => day && typeof day.date === 'string'));
        return sound && typeof value === 'object' ? value : {};
    } catch {
        return {};
    }
}

function store(value) {
    try {
        localStorage.setItem(WEATHER_KEY, JSON.stringify(value));
    } catch {
        // Private browsing: it is simply asked again next time
    }
}

const degrees = (value) => `${Math.round(value)}°`;

/** "2026-12-26" -> a local Date at noon (parsing it directly would read it as UTC) */
const localDate = (isoDate) => new Date(isoDate + 'T12:00:00');

// --- Greeting ------------------------------------------------------------------------------------

// {n} is the name. One is drawn at random when the page opens and again every few minutes,
// leaving out the ones shown lately. (Coffee comes up on purpose.)
const GREETINGS = {
    dawn: [
        'Ainda por aqui, {n}? O café de amanhã agradece o descanso.',
        'Boa madrugada, {n}. As melhores ideias aparecem a esta hora.',
        'Psiu, {n}… o travesseiro mandou lembranças.',
        'Boa madrugada, {n}. O mundo dorme e você aí, firme e forte.',
        '{n}, a essa hora até o café já foi dormir.',
        'Madrugada, {n}: hora oficial dos pensamentos importantes e dos lanchinhos.',
        'Ei, {n}, as estrelas mandaram avisar que já é tarde.',
        'Boa madrugada, {n}. Amanhã o café vai precisar ser duplo.',
        '{n}, só mais um episódio… foi o que disseram três episódios atrás.',
        'Silêncio total, {n}. Até a cafeteira está descansando.',
    ],
    morning: [
        'Bom dia, {n}! O café já está a caminho?',
        'Bom dia, {n}. Primeiro o café, depois o mundo.',
        'Bom dia, {n}! Que o dia seja leve e o café, forte.',
        'Bom dia, {n}. Dormiu bem?',
        'Bom dia, {n}! Hoje tem tudo para ser um bom dia.',
        'Bom dia, {n}. O cheirinho de café é o melhor despertador.',
        'Bom dia, {n}! O sol já bateu o ponto. E o café?',
        'Bom dia, {n}. Respira fundo: o cheiro é de café e de dia bom.',
        'Bom dia, {n}! Um gole de café e o dia começa a fazer sentido.',
        'Bom dia, {n}. A vida é curta demais para café fraco.',
        'Bom dia, {n}! Hoje o plano é simples: café, sorriso e seguir.',
        'Bom dia, {n}. Que a xícara esteja cheia e a agenda, leve.',
        'Bom dia, {n}! Acordar é difícil; por isso inventaram o café.',
        'Bom dia, {n}. Tudo bem por aí?',
        'Bom dia, {n}! O dia está só começando, e já começou bem.',
        'Bom dia, {n}. Coado ou expresso hoje?',
        'Bom dia, {n}! Que hoje venha com boas notícias.',
        'Bom dia, {n}. Uma coisa de cada vez. A primeira é o café.',
        'Bom dia, {n}! As flores daqui já acordaram. Agora é a sua vez.',
        'Bom dia, {n}. Sorria: hoje tem café.',
        'Bom dia, {n}! Energia carregando… falta só o café.',
        'Bom dia, {n}. Que o seu dia seja tão bom quanto o primeiro gole.',
        'Bom dia, {n}! Dia novo, página em branco, xícara cheia.',
        'Bom dia, {n}. Sem pressa: o café ainda está quente.',
        'Bom dia, {n}! O mundo pode esperar cinco minutinhos de café.',
        'Bom dia, {n}. Como você está hoje?',
        'Bom dia, {n}! Passou um café? Passa um para mim também.',
        'Bom dia, {n}. Hoje é um ótimo dia para ter um ótimo dia.',
        'Bom dia, {n}! Bons dias começam com bons cafés.',
        'Bom dia, {n}. Alongou? Tomou água? Tomou café? Então pode ir.',
        'Bom dia, {n}! Que não falte café nem motivo para sorrir.',
        'Bom dia, {n}. O dia pediu para avisar que vai colaborar.',
    ],
    afternoon: [
        'Boa tarde, {n}! Como está sendo o seu dia?',
        'Boa tarde, {n}. Hora de um cafezinho?',
        'Boa tarde, {n}! Uma pausa e um café caem bem agora.',
        'Boa tarde, {n}. Tudo bem por aí?',
        'Boa tarde, {n}! Metade do dia já foi, e você está indo bem.',
        'Boa tarde, {n}! Já almoçou? E o cafezinho depois?',
        'Boa tarde, {n}. O café das quatro é sagrado.',
        'Boa tarde, {n}! Passando só para lembrar de beber água. E café.',
        'Boa tarde, {n}. Como vai a tarde por aí?',
        'Boa tarde, {n}! Se bater o sono, você sabe a solução.',
        'Boa tarde, {n}. Um café e um pedaço de bolo resolvem quase tudo.',
        'Boa tarde, {n}! Respira, estica as costas e segue.',
        'Boa tarde, {n}. A tarde está bonita daqui.',
        'Boa tarde, {n}! Falta pouco para o descanso merecido.',
        'Boa tarde, {n}. Hora da pausa: o trabalho não foge.',
        'Boa tarde, {n}! Café da tarde é abraço em forma de xícara.',
        'Boa tarde, {n}. Tudo sob controle? Se não, café ajuda.',
        'Boa tarde, {n}! Que a tarde passe leve.',
        'Boa tarde, {n}. Lembrete carinhoso: você está indo muito bem.',
        'Boa tarde, {n}! Um expresso para dar aquele gás?',
        'Boa tarde, {n}. Daqui a pouco o sol se põe. Vale a pena olhar.',
        'Boa tarde, {n}! Como foi a manhã?',
        'Boa tarde, {n}. Café com leite, pão na chapa e paz.',
        'Boa tarde, {n}! A melhor parte do dia pode ser agora.',
        'Boa tarde, {n}. Uma xícara de café e cinco minutos de silêncio.',
        'Boa tarde, {n}! Um sorriso e um café: combinação imbatível.',
        'Boa tarde, {n}. O que tem de bom para o lanche?',
        'Boa tarde, {n}! Devagar e sempre, com um cafezinho no caminho.',
        'Boa tarde, {n}. Alguém falou em café?',
        'Boa tarde, {n}! Hoje você merece o café mais gostoso.',
    ],
    evening: [
        'Boa noite, {n}! Como foi o seu dia?',
        'Boa noite, {n}. Hora de desacelerar.',
        'Boa noite, {n}! Missão cumprida por hoje.',
        'Boa noite, {n}. Um descafeinado, talvez?',
        'Boa noite, {n}! Agora é sofá, manta e sossego.',
        'Boa noite, {n}! O dia foi longo; agora é a sua vez de descansar.',
        'Boa noite, {n}. Conta, qual foi a melhor parte do dia?',
        'Boa noite, {n}! Chá agora, café só amanhã.',
        'Boa noite, {n}. Amanhã tem café fresquinho esperando.',
        'Boa noite, {n}! Pés para cima e pensamento leve.',
        'Boa noite, {n}. Você fez o que dava hoje, e isso é bastante.',
        'Boa noite, {n}! Que tal um filme?',
        'Boa noite, {n}. As flores daqui também já vão dormir.',
        'Boa noite, {n}! Jantou bem?',
        'Boa noite, {n}. Hora de trocar a cafeína pela preguiça.',
        'Boa noite, {n}! O sofá estava com saudade.',
        'Boa noite, {n}. Tudo bem? Como foi hoje?',
        'Boa noite, {n}! Olha a lua, que bonita.',
        'Boa noite, {n}. O que ficou para amanhã, amanhã se resolve.',
        'Boa noite, {n}! Um bom livro, uma luz baixa e pronto.',
        'Boa noite, {n}. Dia encerrado com sucesso.',
        'Boa noite, {n}! Hoje foi bom? Amanhã vai ser melhor.',
        'Boa noite, {n}. Respira fundo e solta o dia.',
        'Boa noite, {n}! A cafeteira já está sonhando com amanhã.',
        'Boa noite, {n}. Que a noite seja calma e o sono, tranquilo.',
        'Boa noite, {n}! Vaga-lumes lá fora, sossego aqui dentro.',
        'Boa noite, {n}. Mais um dia para a conta, e foi um bom dia.',
        'Boa noite, {n}! Durma bem e sonhe com café da manhã.',
    ],
};
const HELLO = { dawn: 'Boa madrugada', morning: 'Bom dia', afternoon: 'Boa tarde', evening: 'Boa noite' };

/** Lines about the weather outside, used now and then when it is known and fresh. */
function weatherGreeting(hello, forecast) {
    const { code, temperature } = forecast.current;
    if (code >= 51 && !(code >= 71 && code <= 77) && code !== 85 && code !== 86) {
        return `${hello}, {n}! Chove lá fora: dia perfeito para um café quentinho.`;
    }
    if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
        return `${hello}, {n}! Está nevando: chocolate quente ou café?`;
    }
    if (temperature <= 8) return `${hello}, {n}! Está frio lá fora, mas um café quente resolve.`;
    if (temperature >= 30) return `${hello}, {n}! Que calor… hoje o café pode ser gelado.`;
    return null;
}

const GREETING_MILLIS = 10 * 60 * 1000;
const RECENT_KEY = 'everchanging.greetings';
/** How many of the last ones are not drawn again (kept across visits). */
const RECENT_COUNT = 15;

const periodOf = (now) => {
    const hour = now.getHours();
    return hour < 5 ? 'dawn' : hour < 12 ? 'morning' : hour < 19 ? 'afternoon' : 'evening';
};

/** Draws a line for the period (with {n} still in it) that is not among the recent ones. */
function drawGreetingLine(period, now, forecast, recent) {
    if (forecast && now.getTime() - forecast.time < 90 * 60 * 1000 && Math.random() < 0.2) {
        const line = weatherGreeting(HELLO[period], forecast);
        if (line && !recent.includes(line)) return line;
    }
    const lines = GREETINGS[period];
    // (a short period, like the small hours, has fewer lines than are remembered)
    const skip = recent.slice(-Math.min(RECENT_COUNT, lines.length - 1));
    const fresh = lines.filter((line) => !skip.includes(line));
    return fresh[Math.floor(Math.random() * fresh.length)];
}

// --- Moon ----------------------------------------------------------------------------------------

const SYNODIC_MONTH_DAYS = 29.530588853;
const KNOWN_NEW_MOON_MILLIS = Date.UTC(2000, 0, 6, 18, 14);
const MOON_NAMES = [
    'Lua nova', 'Lua crescente', 'Lua em quarto crescente', 'Lua crescente gibosa',
    'Lua cheia', 'Lua minguante gibosa', 'Lua em quarto minguante', 'Lua minguante',
];

/** @returns the age of the moon as a 0..1 fraction of its cycle (0 new, 0.5 full) */
export function moonPhase(date) {
    const days = (date.getTime() - KNOWN_NEW_MOON_MILLIS) / 86400000;
    return ((days / SYNODIC_MONTH_DAYS) % 1 + 1) % 1;
}

function moonName(phase) {
    // New, full and the quarters are moments: named so for about a day and a half around them
    const narrow = 0.03;
    for (const [at, index] of [[0, 0], [0.25, 2], [0.5, 4], [0.75, 6], [1, 0]]) {
        if (Math.abs(phase - at) < narrow) return MOON_NAMES[index];
    }
    return MOON_NAMES[1 + 2 * Math.floor(phase * 4)];
}

/**
 * The moon as it looks, in the line style of the weather icons: the whole disc faintly outlined
 * and the lit part drawn over it, on the right while it grows (north of the equator).
 */
function moonIcon(phase, southern) {
    const r = 8.5;
    const lit = (1 - Math.cos(2 * Math.PI * phase)) / 2;
    const terminator = (r * Math.abs(Math.cos(2 * Math.PI * phase))).toFixed(2);
    // Right half of the disc, then back along the terminator: bulging to the same side for a
    // crescent, to the other side when more than half is lit
    const shape = `M12 ${12 - r}A${r} ${r} 0 0 1 12 ${12 + r}A${terminator} ${r} 0 0 ${lit < 0.5 ? 0 : 1} 12 ${12 - r}z`;
    const mirrored = (phase > 0.5) !== southern;
    return `<svg class="hud-moon" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="${r}"/>
        <path d="${shape}"${mirrored ? ' transform="translate(24 0) scale(-1 1)"' : ''}/>
    </svg>`;
}

/** "17:09" -> minutes from midnight, or null */
const minutesOf = (time) => (/^\d\d:\d\d$/.test(time || '') ? Number(time.slice(0, 2)) * 60 + Number(time.slice(3)) : null);

/**
 * The moon is only announced when it is about to be seen: from one hour before sunset until
 * sunrise (17h to 6h while the real ones are not known).
 */
function isMoonTime(now, forecast) {
    const day = forecast?.days.find((entry) => entry.date === isoToday());
    const sunrise = minutesOf(day?.sunrise) ?? 6 * 60;
    const sunset = minutesOf(day?.sunset) ?? 18 * 60;
    const minute = now.getHours() * 60 + now.getMinutes();
    return minute >= sunset - 60 || minute < sunrise;
}

const isoToday = () => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
};

/**
 * @param root the element the time and the forecast are drawn in
 * @param onWeather called with { place, forecast } (see fetchForecast) whenever it is loaded
 * @returns setters to show or hide each part
 */
export function createHud(root, onWeather = () => {}) {
    root.innerHTML = `
        <div class="hud-top">
            <div class="hud-greeting" hidden></div>
            <div class="hud-clock">
                <div class="hud-time"></div>
                <div class="hud-date"></div>
                <div class="hud-moonline"></div>
            </div>
        </div>
        <div class="hud-weather" hidden>
            <div class="hud-now"></div>
            <div class="hud-days"></div>
        </div>`;
    const greetingElement = root.querySelector('.hud-greeting');
    const clockElement = root.querySelector('.hud-clock');
    const timeElement = root.querySelector('.hud-time');
    const dateElement = root.querySelector('.hud-date');
    const moonElement = root.querySelector('.hud-moonline');
    const weatherElement = root.querySelector('.hud-weather');
    const nowElement = root.querySelector('.hud-now');
    const daysElement = root.querySelector('.hud-days');

    const timeFormat = new Intl.DateTimeFormat(LOCALE, { hour: '2-digit', minute: '2-digit', hour12: false });
    const dateFormat = new Intl.DateTimeFormat(LOCALE, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const weekdayFormat = new Intl.DateTimeFormat(LOCALE, { weekday: 'short' });

    let clockOn = false;
    let weatherOn = false;
    let weatherNeeded = false; // by the wallpaper, even when the forecast is not shown
    let moonText = '';
    let greetingName = null;
    let clockTimer = 0;
    let weatherTimer = 0;
    let stored = readStored();
    let loading = false;

    // --- Clock -----------------------------------------------------------------------------------

    let greetingLine = null;
    let greetingPeriod = null;
    let greetingTime = 0;

    function drawGreeting() {
        greetingElement.hidden = !greetingName;
        if (!greetingName) return;
        const now = new Date();
        const period = periodOf(now);
        if (greetingLine === null || period !== greetingPeriod || now.getTime() - greetingTime >= GREETING_MILLIS) {
            let recent = [];
            try {
                recent = JSON.parse(localStorage.getItem(RECENT_KEY)) || [];
            } catch {
                // Nothing kept: any line will do
            }
            if (!Array.isArray(recent)) recent = [];
            greetingLine = drawGreetingLine(period, now, stored.forecast, recent);
            greetingPeriod = period;
            greetingTime = now.getTime();
            try {
                localStorage.setItem(RECENT_KEY, JSON.stringify([...recent, greetingLine].slice(-RECENT_COUNT)));
            } catch {
                // Private browsing: it may repeat sooner
            }
        }
        greetingElement.textContent = greetingLine.replace('{n}', () => greetingName);
    }

    /** Every minute, whether the time is shown or not: the greeting and the forecast need it too. */
    function drawClock() {
        const now = new Date();
        drawGreeting();
        timeElement.textContent = timeFormat.format(now);
        dateElement.textContent = dateFormat.format(now);
        const phase = moonPhase(now);
        const text = moonName(phase);
        if (text !== moonText) {
            moonText = text;
            moonElement.innerHTML = moonIcon(phase, stored.place?.latitude < 0) + '<span></span>';
            moonElement.querySelector('span').textContent = text;
        }
        moonElement.hidden = !isMoonTime(now, stored.forecast);
        // Again right when the minute turns
        clearTimeout(clockTimer);
        clockTimer = setTimeout(() => {
            drawClock();
            // (a new day moves the forecast one day on)
            if (weatherOn && !weatherElement.hidden) drawWeather();
        }, 60000 - (now.getSeconds() * 1000 + now.getMilliseconds()) + 50);
    }

    // --- Weather ---------------------------------------------------------------------------------

    function drawWeather() {
        const forecast = stored.forecast;
        // An old answer is still good for the days it has from today on
        const today = isoToday();
        const days = forecast ? forecast.days.filter((day) => day.date >= today) : [];
        if (days.length === 0) {
            weatherElement.hidden = true;
            return;
        }

        const fresh = Date.now() - forecast.time < 3 * 60 * 60 * 1000;
        const first = days[0];
        const [iconName, description] = fresh
            ? describe(forecast.current.code, forecast.current.isDay)
            : describe(first.code);
        nowElement.innerHTML = `
            ${icon(iconName)}
            <span class="hud-temperature"></span>
            <span class="hud-summary">
                <span class="hud-place"></span>
                <span class="hud-range"></span>
            </span>`;
        nowElement.querySelector('.hud-temperature').textContent =
            fresh ? degrees(forecast.current.temperature) : degrees(first.max);
        nowElement.querySelector('.hud-place').textContent =
            [stored.place?.city, description].filter(Boolean).join(' · ');
        nowElement.querySelector('.hud-range').textContent =
            `máx ${degrees(first.max)} · mín ${degrees(first.min)}`
            + (first.rain != null ? ` · chuva ${Math.round(first.rain)}%` : '');

        daysElement.textContent = '';
        for (const day of days.slice(1, 4)) {
            const row = document.createElement('div');
            row.className = 'hud-day';
            row.innerHTML = `
                <span class="hud-weekday"></span>
                ${icon(describe(day.code)[0])}
                <span class="hud-max"></span>
                <span class="hud-min"></span>
                <span class="hud-rain"></span>`;
            row.title = describe(day.code)[1];
            row.querySelector('.hud-weekday').textContent =
                weekdayFormat.format(localDate(day.date)).replace('.', '');
            row.querySelector('.hud-max').textContent = degrees(day.max);
            row.querySelector('.hud-min').textContent = degrees(day.min);
            row.querySelector('.hud-rain').textContent = day.rain != null ? `${Math.round(day.rain)}%` : '';
            daysElement.append(row);
        }
        weatherElement.hidden = false;
    }

    async function refreshWeather() {
        clearTimeout(weatherTimer);
        if (!(weatherOn || weatherNeeded) || loading) return;
        let next = REFRESH_MILLIS;
        const age = stored.forecast ? Date.now() - stored.forecast.time : Infinity;
        if (age >= REFRESH_MILLIS) {
            loading = true;
            try {
                let place = stored.place;
                if (!place || Date.now() - place.time > PLACE_MAX_AGE_MILLIS) {
                    // (when the place cannot be asked again, the last known one still serves)
                    place = await findPlace().catch((error) => {
                        if (stored.place) return stored.place;
                        throw error;
                    });
                }
                const forecast = await fetchForecast(place);
                stored = { place, forecast };
                store(stored);
                onWeather(stored);
            } catch {
                // No connection, or a service is down: keep what there is and try again soon
                next = RETRY_MILLIS;
            } finally {
                loading = false;
            }
        } else {
            next = REFRESH_MILLIS - age;
        }
        if (weatherOn) drawWeather();
        if (weatherOn || weatherNeeded) weatherTimer = setTimeout(refreshWeather, next);
    }

    // Timers are slowed down in a hidden tab; catch up when it shows again
    document.addEventListener('visibilitychange', () => {
        if (document.hidden) return;
        drawClock();
        refreshWeather();
    });
    window.addEventListener('online', refreshWeather);

    // What was kept from the last visit serves until the first answer comes
    if (stored.forecast) onWeather(stored);

    return {
        setClock(on) {
            clockOn = on;
            clockElement.hidden = !on;
            drawClock();
        },
        /** @param name who to greet above the time, or null for no greeting */
        setGreeting(name) {
            greetingName = name || null;
            drawGreeting();
        },
        setWeather(on) {
            weatherOn = on;
            if (on) drawWeather();
            else weatherElement.hidden = true;
            refreshWeather();
        },
        /** Keeps the weather loaded for the wallpaper, whether the forecast is shown or not. */
        setWeatherNeeded(needed) {
            weatherNeeded = needed;
            refreshWeather();
        },
    };
}
