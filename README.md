# Mushtaq Ahmed, portfolio

My portfolio site, with 20 client websites in a 3D ring you can drag.

Live: https://my-portfolio-swart-nu.vercel.app/

![Home page](public/share.jpg)

Built with React, Vite, Three.js and GSAP.

## Run it

```
npm install
npm run dev
```

`npm run build` makes the production files in `dist`.

## Change the content

| What | Where |
| --- | --- |
| Phone, email, links, jobs, education, skills | `src/data/profile.js` |
| Client sites and GitHub apps | `src/data/projects.js` |
| CV | `public/Mushtaq-Ahmed.pdf` |
| Colours | top of `src/index.css` |

To add a client site, add an entry in `src/data/projects.js` and save two screenshots with the same `id`:
`public/work/<id>.webp` (1100 x 687) and `public/work/ring/<id>.webp` (512 x 320).

A site with a `color` shows as a large card. The others go in the sliding rows.

## How the motion works

- `src/three/ring.js` draws the ring and the dust. It loads after the text, stops when it is off screen, and can be dragged or paused.
- `src/three/character.js` moves the character in the middle. It bends one picture (`public/character/body.webp`) so the head turns towards the pointer, and draws the eyes separately so they look around and blink. Tap him and he says hello.
- GSAP ScrollTrigger opens the ring, stacks the project cards and slides the gallery rows.
- Visitors who ask their device for reduced motion get a still page. Browsers without WebGL get a photo and a row of images.
