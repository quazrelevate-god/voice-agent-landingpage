# Quazr Elevate — voice agent landing page

The AI voice agent landing page for Quazr Elevate.

## Run it on your computer

You need Node.js 20 or newer (https://nodejs.org).

1. Open a terminal in this folder.
2. Install the packages:

       npm install

3. Start it:

       npm run dev -- --port 8080

4. Open http://localhost:8080 in your browser.

## Build for hosting

    npm run build

## Where things are

- `src/routes/index.tsx` is the landing page, and sets the order of the sections.
- `src/components/landing/` holds each section: Hero, Proof strip, The Leak, What it does, Stories, How it works, Earlier work, FAQ and Booking.
- `src/lib/stories.ts` holds the five example calls. `src/lib/call-demo.ts` holds the call player's script and audio settings.
- `src/styles.css` holds the colours and fonts.
- `public/` holds the statue images and the hero video.
