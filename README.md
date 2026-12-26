# Everchanging

A web version of **Everchanging**, the animated standby theme of the Sony Ericsson S500i (2007): a
dark scene with a plant, grass and a softly lit tree that keeps changing with the hour, the day and
the season.

**Open it:** <https://calvet.github.io/everchanging-sony-ericsson-html/>

It runs in any modern browser, with no installation and no build step: plain HTML, CSS and
JavaScript (ES modules) drawing with WebGL. It is meant to be left on a screen, as a wallpaper or a
screensaver, on a computer, a phone or a TV.

## What it does

- **Scenery by the calendar.** The colours of the scene cycle through four palettes every ten days.
  New Year, Chinese New Year, Valentine's Day, Halloween and Christmas have a scenery of their own.
- **An animation for each hour.** Butterflies, dandelions, fireflies, petals, leaves, rain, snow,
  watching eyes at night, fairies, bats, hearts and fireworks follow a timetable that depends on
  the date, as in the original theme.
- **Light by the time of day.** The scene goes through seven steps of light, from the small hours
  to full day and back to night.
- **Touch.** Touching or clicking the scene leaves a trail of sparkles.

On top of the theme, this version adds a few things, each of which can be turned off:

- **The real world.** While it rains or snows where you are, the rain or snow animation plays, and
  dawn and dusk follow the real sunrise and sunset.
- **Time and weather.** The local time and date, the moon phase near and during the night, and the
  forecast for today and the next three days.
- **Any screen shape.** By default the scene fills the window, portrait or landscape, without
  stretching anything; the plant can stand on the left, in the middle or on the right.
- **Sharp plant.** The pictures of the plant and the grass are redrawn at the exact size they have
  on screen and sharpened, in a Worker, so they match the vector shapes around them.
- **TV mode.** On an Android TV or TV box the text gets larger and a greeting by name appears.
- **Burn-in protection.** Everything is drawn a few pixels away every few minutes.
- **Offline.** After the first visit the page works without a connection.

## Settings

Press **X** (or tap the top right corner three times) to open the settings menu. The choices are
remembered by the browser. The menu is in Portuguese.

At the end of the menu there is an address that opens the page with everything as it is chosen
there, to paste in another device or app. The same settings can be written by hand:

| Parameter | Values | Meaning |
|---|---|---|
| `fill` | `1` (default), `0` | Fill the window, or keep the portrait shape of the theme |
| `plant` | `left`, `center` (default), `right` | Where the plant stands when the window is wide |
| `sharp` | `1` (default), `0` | Sharper plant: its pictures are redrawn at the resolution of the screen |
| `clock` | `1` (default), `0` | Show the time and date |
| `weather` | `1` (default), `0` | Show the weather forecast |
| `realweather` | `1` (default), `0` | Rain and snow animations follow the real weather |
| `sun` | `1` (default), `0` | Light follows the real sunrise and sunset |
| `tv` | `1`, `0` (default: detected) | TV mode |
| `greeting` | `1`, `0` (default: with TV mode) | Greeting above the time |
| `name` | text | Name used in the greeting |
| `shift` | `0`, `1`, `5` (default), `15` | Minutes between burn-in protection moves (`0`: off) |
| `scene` | `B`, `BA`, `CB`, `D`, `E`, `F`, `FF`, `FW`, `H`, `L`, `P`, `R`, `S`, `V` | Always play one animation |
| `date` | `2026-10-31T04` | Simulate a date and hour |

Example: `https://calvet.github.io/everchanging-sony-ericsson-html/?plant=right&tv=1&name=Ana`

## How it works

- The scenes are a line-by-line port of the Android live wallpaper to JavaScript: the same tables
  decide which animation plays on each day and hour, and the same matrices move every object. The
  stage keeps the 240 × 320 units of the phone screen and is scaled to the window.
- Vector shapes are stored as SVG and drawn into textures at the size they appear on the screen, so
  they stay sharp from a phone to a large monitor.
- The place used for the weather comes from the IP address, with no location permission
  ([geojs.io](https://www.geojs.io/), falling back to [ipwho.is](https://ipwho.is/)), and the
  forecast from [Open-Meteo](https://open-meteo.com/). Nothing else leaves the browser, and no
  request is made when the weather features are turned off. The moon phase is computed locally.
- A service worker keeps a copy of the files for offline use.

## Using it as a wallpaper or screensaver

- **macOS:** an app that shows a web page behind the desktop icons, such as
  [Plash](https://github.com/sindresorhus/Plash), pointed at the address above.
- **Android TV:** a screensaver app that shows a web page.
- **iPhone and iPad:** "Add to Home Screen" in Safari opens it full screen.

## Credits

The artwork and animations belong to the original *Everchanging* theme by Sony Ericsson. This page
is based on the Android live wallpaper port by SCratORS
(<https://github.com/SCratORS/Everchanging>). It is a fan project, not affiliated with or endorsed
by Sony.

This repository only holds the published site; it is rebuilt from its source on every release, so
its history is a single commit.
