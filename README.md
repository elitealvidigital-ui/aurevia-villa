# Aurevia Private Residence

A cinematic, scroll-directed luxury villa concept built with React, Vite, GSAP, and ScrollTrigger. The experience follows a continuous property journey from arrival through the foyer, living spaces, private suite, wellness amenities, and final sunset viewing invitation.

## Run locally

```bash
npm install
npm run dev
```

Production build:

```bash
npm run build
npm run preview
```

## Content and media

- Property copy and contact placeholders live in `src/data/site.js`.
- Scroll choreography is implemented in `src/components/CinematicScene.jsx`.
- Responsive styling and reduced-motion behavior live in `src/styles.css`.
- User-supplied images and videos were optimized for the web and are stored in `public/media`.
- The current email, location, dimensions, availability, and property name are concept placeholders and must be replaced with verified listing details before commercial use.

## Deployment

The repository includes a GitHub Pages workflow in `.github/workflows/deploy.yml`. Vite is configured for the `/aurevia-villa/` project path.
