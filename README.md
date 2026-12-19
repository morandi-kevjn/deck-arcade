# Deck Arcade

Small games and a breathing guide for the 15-key Elgato Stream Deck. They run from a web page, without the Elgato software. Plain HTML, CSS and JavaScript: no dependencies, no build step, no network access.

## Run it

1. Quit the Elgato app from the menu bar. Only one program can use the deck at a time.
2. Open `index.html` in Chrome or Edge. Safari and Firefox do not support WebHID.
3. Click **Connect Stream Deck** and pick the deck.

Keep the page visible while you play, because browsers slow down hidden tabs. Click the page once to allow sound.

If the browser asks for the deck every time, serve the folder locally instead:

```sh
python3 -m http.server 8000 --bind 127.0.0.1
# then open http://localhost:8000
```

Without a deck, click the keys on screen.

## What is in it

| Menu key | Mode | How it plays |
|---|---|---|
| Top row, 2 | Opening | Plays the Kettle Run opening on its own |
| Middle row, 1 | Kettle Run | Platformer shown on the deck itself |
| Middle row, 2 | Snake | Deck is the controller, game is on the monitor |
| Middle row, 3 | Whack-a-mole | 30 seconds, on the keys |
| Middle row, 4 | Lights Out | Puzzle, on the keys |
| Middle row, 5 | Breathe | 4 seconds in, 6 seconds out |

The bottom row of the menu has dimmer, sound and brighter.

There is also a secret in the menu. Three keys seem to do nothing.

One of them sometimes has a visitor: Crumb, a jam biscuit. Press the key while Crumb is there. The lines are at the top of `js/crumb.js`.

To return to the menu, hold the top-left key for one second, or press Esc. In Kettle Run, hold the two lower keys of the left column instead.

## Kettle Run

A copper kettle crosses a kitchen at night to fill a teacup. There are three levels. A nine-second opening plays first; press any key to skip it.

```
[forward] [screen] [screen] [screen] [screen]
[ jump  ] [screen] [screen] [screen] [screen]
[ back  ] [screen] [screen] [screen] [screen]
```

| Key | Press | Action |
|---|---|---|
| Top | Hold | Go forward |
| Top | Double press | Jump |
| Middle | Press | Jump |
| Top or middle | Jump again in the air | Steam burst: a second hop that melts ice cubes below |
| Bottom | Hold | Go back |

On the keyboard: right, up and left arrows.

- You have three flames. Ice cubes and the sink each cost one.
- Candles are checkpoints.
- Tea leaves and melted ice cubes are worth 1 point. Each flame left at the end of a level is worth 5.

### Add a level

Levels are text, at the top of `js/games/kettle.js`. Add a 16-tile chunk to `CHUNKS`, then use its name in `KETTLE_LEVELS`. Each level needs `start` first and `goal` last.

Then check that every level can be finished (needs Node.js):

```sh
node tests/levels.js
```

A bot plays each level twice: once with all keys and once with the top key only.

## Project layout

```
index.html          page
style.css           page styles
js/deck.js          Stream Deck over WebHID: key input, images, video, brightness
js/keys.js          drawing on keys, pixel icons
js/sound.js         sound effects and saved settings
js/engine.js        switching modes, routing key presses
js/menu.js          menu
js/crumb.js         the biscuit who visits the menu
js/film.js          plays short films on all 15 keys
js/games/*.js       one file per mode
js/main.js          connects the deck and starts the menu
tests/levels.js     level checker
```

The scripts are ordinary `<script>` files rather than ES modules, because browsers block modules on pages opened straight from disk.

### Add a game

Create `js/games/mygame.js`, load it in `index.html` before `main.js`, and add it to the menu with `MENU[key] = { mode, label, draw(key) }`.

```js
MODES.mygame = function () {
  show('My game', '', 'Instructions shown on the page.');
  text(7, 'A');                 // key 7 is the centre; keys are 0-14, left to right
  every(() => {}, 100);         // timer, cleared when the mode ends
  return {
    down(key) { beep(440); },   // key pressed
    up(key) {},                 // key released (optional)
    stop() {}                   // clean up (optional)
  };
};
```

## How the video works

Each key is a 72x72 screen that accepts JPEG images over USB. Kettle Run draws one 360x264 picture and cuts 12 tiles out of it. The 24 pixels between tiles are skipped, so the scene stays continuous behind the plastic, like a view through a window frame.

Only keys that changed are sent, and a new frame starts only when the last one has been delivered. The speed therefore settles at what the deck can take. The page shows the current fps.

## Supported decks

The 15-key models that take JPEG images: Stream Deck V2, MK.2 (including scissor keys) and the 15-key modules. Other sizes need a different layout.

## Credits

The USB message format was checked against [node-elgato-stream-deck](https://github.com/Julusian/node-elgato-stream-deck) (MIT). Not affiliated with Elgato.
