# J.S. Tablewares: A Hotel Supplier's Catalogue You Scroll Through Like a Film

[![Live site](https://img.shields.io/badge/Live-jstableware.vercel.app-0B7A6E)](https://jstableware.vercel.app)
[![React](https://img.shields.io/badge/React-19-053B34?logo=react&logoColor=white)](https://react.dev)
[![Three.js](https://img.shields.io/badge/Three.js-3D_cutlery-02211D?logo=threedotjs&logoColor=white)](https://threejs.org)
[![GSAP](https://img.shields.io/badge/GSAP-ScrollTrigger-0AE448?logo=gsap&logoColor=black)](https://gsap.com)
[![Matter.js](https://img.shields.io/badge/Matter.js-Physics-4B5562)](https://brm.io/matter-js/)
[![Vite](https://img.shields.io/badge/Vite-7-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Vercel](https://img.shields.io/badge/Vercel-Hosting_+_1_function-000000?logo=vercel&logoColor=white)](https://vercel.com)

> **A website for a family business that has supplied hotels from Moradabad since 1969.**
> 79 real products, no shopping grid. Gold cutlery floats and lays its own table, a copper handi opens and the chafing dishes fly out, the barware can be thrown around, and a buyer sends their order by dropping an Excel sheet on a plate.

**Live site → [jstableware.vercel.app](https://jstableware.vercel.app)**

![The site from the opening scene to the lazy Susan](docs/preview.webp)

---

## Table of Contents

1. [The Problem](#the-problem)
2. [The Idea: Scroll Is the Timeline](#the-idea-scroll-is-the-timeline)
3. [The Page, Scene by Scene](#the-page-scene-by-scene)
4. [How a Quotation Works](#how-a-quotation-works)
5. [System Architecture](#system-architecture)
6. [How the Motion Works](#how-the-motion-works)
7. [How the Metal Works](#how-the-metal-works)
8. [Where the Pictures Came From](#where-the-pictures-came-from)
9. [Quickstart](#quickstart)
10. [Setting Up Quotation Emails](#setting-up-quotation-emails)
11. [Core Workflows](#core-workflows)
12. [Project Directory Layout](#project-directory-layout)
13. [Tech Stack](#tech-stack)
14. [Accessibility and Fallbacks](#accessibility-and-fallbacks)
15. [Known Limitations](#known-limitations)
16. [Roadmap](#roadmap)

---

## The Problem

J.S. Tablewares sells to hotels, not to walk-in customers. The buyer is a purchase manager or an F&B manager ordering hundreds of pieces at once.

The old site did not fit them in two ways:

- **It looked like every other supplier.** One static page, drawn icons where the products should be, and no real photographs.
- **It asked for the wrong thing.** The enquiry form had a small text box for requirements. Real bulk orders arrive as Excel sheets with a line for every item. Nobody retypes that into a box.

---

## The Idea: Scroll Is the Timeline

Tableware is hard to judge from a grid of small squares. What sells it is the way metal catches light when it moves.

So the page has no product grid. Every range gets its own scene, and scrolling plays it like a film. Buyers in a hurry are not trapped in it: every long scene has a **skip button** that shows how much is left, and the menu jumps straight to any section.

---

## The Page, Scene by Scene

| Scene | What happens | File |
|---|---|---|
| **Opening** | 3D gold cutlery floats and follows the mouse, then lays itself around a plate. The plate grows into a full screen film | `src/sections/Hero.jsx` |
| **Finishes** | Eight finishes pour over one set, from mirror steel to rainbow PVD, and the room changes colour with them. Drag to spin | `src/sections/Finishes.jsx` |
| **Cutlery** | 21 patterns on the rim of one enormous wheel | `src/sections/Wheel.jsx` |
| **Holloware** | A copper handi lifts its lid, the camera dives in, and 28 pots and chafing dishes fly past | `src/sections/Tunnel.jsx` |
| **Barware** | 12 pieces fall with real physics. Pick one up and throw it | `src/sections/BarDrop.jsx` |
| **Table** | 18 pieces on a lazy Susan that turns with the scroll or a push | `src/sections/Susan.jsx` |
| **Names** | The whole catalogue as one paragraph. Search by name, code or material, and point at a name to see the piece | `src/sections/Words.jsx` |
| **Story** | The engraver's bench, first seen in the bowl of a spoon | `src/sections/Story.jsx` |
| **Hotels** | Client names that speed up as you scroll faster | `src/sections/Clients.jsx` |
| **Quotation** | Drop an Excel sheet on the plate | `src/sections/Quote.jsx` |
| **Footer** | The company name in liquid metal | `src/sections/Footer.jsx` |

Clicking any piece makes it fly to the middle and fill the screen, where it can be added to the quote (`src/ui/Detail.jsx`).

---

## How a Quotation Works

![An Excel sheet and four picked pieces on the quotation plate](docs/quote.webp)

The buyer never has to type an order. There are three ways in:

| The buyer has | What they do | What the business gets |
|---|---|---|
| **An Excel sheet already** | Drops it on the plate, adds a hotel name and phone number, presses send | An email with the original file attached |
| **No list yet** | Downloads the order sheet, fills in quantities, drops it back on the plate | The same email, with product codes that match the catalogue |
| **A few pieces in mind** | Adds them while browsing. They land on the plate | An email listing the names and codes |

- The order sheet is a real `.xlsx` made in the browser. If the buyer picked pieces it lists only those, otherwise it lists all 79.
- The plate also takes CSV, PDF, Word and photos, up to 4 MB.
- **Reply goes to the buyer.** If they gave an email address, pressing Reply in the inbox answers them directly.
- **WhatsApp is always there.** On a phone the file can be shared straight into the chat. On a laptop the chat opens with the message written and a reminder to attach the file.
- **It never pretends.** If the email could not be sent, the page says the list has not arrived and offers email or WhatsApp instead.

---

## System Architecture

Everything is static except one small function that sends the email.

```
        +---------------------------------------------------+
        |                 Visitor's browser                 |
        |                                                   |
        |   Scroll position                                 |
        |        |                                          |
        |        v                                          |
        |   useTrack()  -> a number from 0 to 1             |
        |        |                                          |
        |        +--> section draws itself  (HTML, CSS)     |
        |        |                                          |
        |        +--> shared `scroll` object                |
        |                     |                             |
        |                     v                             |
        |             Stage: one 3D canvas  (Three.js)      |
        |                                                   |
        |   Excel sheet dropped on the plate                |
        +-------------------------+-------------------------+
                                  | POST /api/quote
                                  v
        +---------------------------------------------------+
        |   api/quote.js        (Vercel Function)           |
        |   checks the fields, file type and size           |
        +-------------------------+-------------------------+
                                  |
                                  v
        +---------------------------------------------------+
        |   Resend  ->  the business inbox, sheet attached  |
        +---------------------------------------------------+
```

Nothing is stored. There is no database, and the sheet goes straight from the buyer to the inbox.

---

## How the Motion Works

**One idea runs everything: scroll position becomes a number from 0 to 1.**

1. **A track is a very tall, empty box.** `.tunnel { height: 1050vh; }` is ten and a half screens of nothing.
2. **A pin sits inside it with `position: sticky`.** It stays on screen while the track moves past behind it.
3. **`useTrack` measures how far through you are** and calls the section's `draw(p)`, where `p` is 0 at the start and 1 at the end.
4. **`draw` turns `p` into positions, sizes and opacity.** No timers. Scroll backwards and the scene plays backwards.

Two helpers do most of the maths, both in `src/lib.js`:

```js
between(p, 0.2, 0.5)   // 0 before 0.2, 1 after 0.5, and a smooth ramp in the middle
ease(t)                // starts and stops gently instead of all at once
```

**The 3D stage** is a single canvas fixed behind the page. Sections never touch it. They write numbers into the shared `scroll` object, and the stage reads them on every frame and moves *towards* them instead of jumping. That small delay is why it feels heavy and smooth.

---

## How the Metal Works

There is no photograph on the 3D cutlery. Polished metal has no look of its own, it only shows the room around it.

So `src/three/metal.js` builds a room: a dark studio with long soft lamps. The cutlery reflects those lamps, and turning a spoon makes the reflections slide across it.

A finish is four numbers in `src/three/finishes.js`: a head colour, a handle colour, a roughness (0 is a mirror, 1 is matt) and whether the handle is metal or enamel. The pour effect gives each piece two finishes at once and moves the line between them.

---

## Where the Pictures Came From

- **Catalogue PDFs** supplied the cut-out cutlery, copperware and barware, with their product codes.
- **Phone photographs** supplied the chafing dishes, thalis and charger plates. Their backgrounds were removed.
- **The colours** come from the company's own catalogue cover: deep green, polished steel and gold.
- **The film** mixes close-ups of the 3D models with still photographs in slow movement.

---

## Quickstart

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
git clone https://github.com/vaanyaagarwal27/jstableware.git
cd jstableware
npm install
npm run dev
```

Open `http://localhost:5173`. Save a file and the page updates by itself.

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site while you edit |
| `npm run build` | Makes the finished site in `dist/` |
| `npm run preview` | Serves `dist/` to check the finished version |

> **Note:** `npm run dev` does not run the email function, so sending a sheet shows the "send it from your email" message. That is expected. Use `npx vercel dev` to run both.

### Deploy

Vercel is connected to this repository. Every push to `main` builds and goes live. `vercel.json` holds the build settings.

---

## Setting Up Quotation Emails

Do this once. Until it is done, buyers are offered email and WhatsApp instead.

1. **Create a free account at [resend.com](https://resend.com)** using the inbox that should receive enquiries. Without your own domain, Resend only delivers to the address the account was made with.
2. **Create an API key** in Resend with sending access only.
3. **Add it to Vercel** under Project → Settings → Environment Variables:

   | Name | Value | Required |
   |---|---|---|
   | `RESEND_API_KEY` | The key from step 2 | Yes |
   | `QUOTE_TO` | The inbox from step 1 | Yes |
   | `QUOTE_FROM` | For example `J.S. Tablewares <quotes@yourdomain.com>` | After verifying a domain |

4. **Redeploy**, because Vercel only reads new variables on the next deployment.
5. **Send yourself a test sheet** from the live site. Check spam the first time.

> **Never put the key in the code.** This repository is public. The key belongs in Vercel only.

---

## Core Workflows

### Workflow 1: Adding a Product

1. Save a cut-out picture with a transparent background as `public/products/my-piece.webp`.
2. Add one line to `src/data/products.js`:

   ```js
   {"id": "my-piece", "range": "barware", "code": "JS 6300", "name": "My piece", "note": "Steel", "w": 800, "h": 600},
   ```

   `range` is `flatware`, `holloware`, `barware` or `table`. `w` and `h` are the picture's size in pixels.

It appears in its scene, the name search, the full screen view and the order sheet. No other file changes.

### Workflow 2: Renaming a Product

Change `name` or `note` in `src/data/products.js`. Leave `id` alone, because it matches the picture's file name.

### Workflow 3: Adding a Finish

Add one entry to the list in `src/three/finishes.js`. The scroll and the menu of names adjust to however many there are.

### Workflow 4: Making a Scene Shorter or Longer

Change its height in `src/styles.css`. A smaller number plays the scene faster.

| Scene | Rule |
|---|---|
| Finishes | `.finishes { height: 720vh; }` |
| Cutlery | `.wheel { height: 700vh; … }` |
| Holloware | `.tunnel { height: 1050vh; }` |
| Table | `.susan { height: 420vh; }` |

### Workflow 5: Changing Contact Details

The phone number and email used by the buttons are the last lines of `src/lib.js`. The address is in `src/sections/Footer.jsx`. The number is also written out in `Quote.jsx` and `Footer.jsx`.

---

## Project Directory Layout

```
jstableware/
├── api/
│   └── quote.js             emails the buyer's sheet to the business
├── docs/                    pictures used in this README
├── public/
│   ├── film.mp4             the film inside the plate
│   ├── models/              3D fork, spoon, teaspoon and knife
│   ├── photos/              workshop photographs
│   └── products/            79 cut-out product pictures
├── src/
│   ├── App.jsx              puts the page together, runs the clock
│   ├── lib.js               scroll helper, maths helpers, contact details
│   ├── orderSheet.js        makes the Excel order sheet
│   ├── styles.css           colours, type and layout
│   ├── data/products.js     every product, one per line
│   ├── sections/            one file per scene
│   ├── three/               3D stage, studio lighting, finishes, handi
│   └── ui/                  menu, cursor, skip button, full screen view
├── index.html
├── vercel.json
└── vite.config.js
```

---

## Tech Stack

| Library | Used for | Licence |
|---|---|---|
| **React + Vite** | The page and the build | MIT |
| **Three.js** | 3D cutlery and the handi | MIT |
| **GSAP + ScrollTrigger** | Reading the scroll, opening and closing animations | GSAP standard licence, free for commercial use |
| **Lenis** | Smooth scrolling | MIT |
| **Matter.js** | Barware physics | MIT |
| **metal-fx, border-beam, distortion-waves** ([libraries.dev](https://libraries.dev)) | Metal button edge, glowing form edge, the wave after sending | MIT |
| **Paper Shaders** | Liquid metal in the footer | Apache 2.0 |
| **affectUI Text Reveal** | Word by word heading | MIT |
| **write-excel-file** | The order sheet | MIT |
| **Mona Sans** | Typeface | SIL Open Font Licence |

---

## Accessibility and Fallbacks

- **Less motion:** visitors who ask their device for it get no idle spinning, smooth scrolling or falling pieces.
- **Keyboard:** every product and button can be reached. In the full screen view, Escape closes it and the arrow keys move between pieces.
- **Without 3D:** if a browser cannot run WebGL, the text, products and quotation form still work.
- **Form errors** say what to fix, next to the field.

---

## Known Limitations

- **Weight.** This is a heavy page: a film, 3D models and 79 pictures. Older phones may drop frames.
- **Phone photographs** are lower quality than the catalogue cut-outs, and some edges are softer.
- **Several names are placeholders.** Pieces from the phone photographs had no names or codes, so theirs describe how they look.
- **79 pieces are shown.** The printed catalogue has many more.
- **Sheets over 4 MB** have to be emailed, because of Vercel's upload limit.

---

## Roadmap

- [ ] Real names and codes for the photographed pieces
- [ ] A custom domain, which also lets quotation emails come from the company's own address
- [ ] Workshop footage in the film
- [ ] A 360° turntable of a real product
