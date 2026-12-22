# J.S. Tablewares

The website for J.S. Tablewares, a family business in Moradabad that has supplied cutlery, chafing dishes, holloware and barware to hotels since 1969.

It is one long page that plays like a film. Scrolling is the timeline: cutlery floats, lays itself around a plate, the plate grows into a full screen film, and each product range gets its own world.

## Run it on your computer

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open the address it prints (usually http://localhost:5173). Save a file and the page updates by itself.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site locally while you edit |
| `npm run build` | Makes the finished site in `dist/` |
| `npm run preview` | Serves `dist/` so you can check the finished version |

## Deploy

Vercel builds it on every push. `vercel.json` tells it to run `npm run build` and serve `dist`, so there is nothing to change in the dashboard.

## The page, top to bottom

| Section | File | What happens |
| --- | --- | --- |
| Opening | `src/sections/Hero.jsx` | 3D cutlery floats and follows the mouse. On scroll it lays a table setting, and the plate grows into the film |
| Finishes | `src/sections/Finishes.jsx` | Scrolling pours eight real finishes over one set and repaints the room. Drag to spin |
| Cutlery | `src/sections/Wheel.jsx` | Every pattern sits on the rim of a giant wheel |
| Holloware | `src/sections/Tunnel.jsx` | A copper handi opens and you fly through 28 pots and chafing dishes |
| Barware | `src/sections/BarDrop.jsx` | Pieces fall with real physics. Grab them and throw them |
| Table | `src/sections/Susan.jsx` | A lazy Susan that turns with the scroll or a push |
| Names | `src/sections/Words.jsx` | The catalogue as one paragraph, with search by name, code or material |
| Story | `src/sections/Story.jsx` | The workshop, seen through the shape of a spoon |
| Hotels | `src/sections/Clients.jsx` | Client names that speed up as you scroll |
| Quote | `src/sections/Quote.jsx` | Chosen pieces land on a plate. The form writes a WhatsApp or email message |
| Footer | `src/sections/Footer.jsx` | The name in liquid metal |

Clicking any piece opens it full screen (`src/ui/Detail.jsx`). Long sections show a skip button that fills up as you move through them (`src/ui/Skip.jsx`). To make a section shorter or longer, change its `height` in `src/styles.css`.

## How it works

**One idea runs everything: scroll position becomes a number from 0 to 1.**

1. Each long section is a `track`: a very tall, empty element. Inside it a `pin` uses `position: sticky`, so it stays on screen while the track moves past.
2. `useTrack` in `src/lib.js` measures how far through the track you are and calls the section's `draw(p)` with a number `p` between 0 and 1.
3. `draw` turns that number into positions, sizes and opacity.

**The 3D stage** (`src/three/stage.js`) is a single canvas fixed behind the page. Sections never touch it directly. They write numbers into the shared `scroll` object, and the stage reads them 60 times a second and eases towards them. That easing is why everything feels smooth.

**The metal** (`src/three/metal.js`) has no picture on it. Polished metal only shows what is around it, so the file builds a dark studio with long soft lamps and lets the cutlery reflect them. The same file adds the line that travels along a piece when a new finish is poured on.

**The enquiry form** has no server. It writes a tidy message and opens WhatsApp or the visitor's email with it filled in. The phone number and email are at the bottom of `src/lib.js`.

## Change things

**Add a product**

1. Save a cut-out picture with a transparent background as `public/products/my-piece.webp`.
2. Add a line to `src/data/products.js` with `"id": "my-piece"`, and `"range"` as `flatware`, `holloware`, `barware` or `table`. `w` and `h` are the picture's size in pixels.

It appears in its section, in the name search and in the quote form automatically.

**Add or edit a finish:** `src/three/finishes.js`. Each has colours, roughness (0 is a mirror, 1 is matt) and a background.

**Change the colours:** the first lines of `src/styles.css`. The deep green and teal come from the company's own catalogue cover.

**Change the film:** replace `public/film.mp4`, and `public/film.webp` for the still shown before it loads.

## Folders

```
public/
  models/      3D cutlery
  photos/      workshop photographs
  products/    cut-out product pictures
  film.mp4     the film inside the plate
src/
  data/        the product list
  sections/    one file per section
  three/       the 3D stage, metal and models
  ui/          cursor, navigation, opened piece, text reveal
  lib.js       scroll helper, contact details
  App.jsx      puts it all together
```

## Built with

| Library | Used for | Licence |
| --- | --- | --- |
| React, Vite | Page and build | MIT |
| Three.js | 3D cutlery and handi | MIT |
| GSAP and ScrollTrigger | Scroll timeline | GSAP standard licence, free for commercial use |
| Lenis | Smooth scrolling | MIT |
| Matter.js | Barware physics | MIT |
| metal-fx, border-beam, distortion-waves (libraries.dev) | Metal button, glowing form edge, wave after sending | MIT |
| Paper Shaders | Liquid metal in the footer | Apache 2.0 |
| affectUI Text Reveal | Word by word headings | MIT |
| Mona Sans | Typeface | SIL Open Font Licence |

## Accessibility

Visitors who ask their device for less motion get no idle spinning, smooth scrolling or falling pieces. Everything can be reached with a keyboard, and opened pieces close with Escape and move with the arrow keys.
