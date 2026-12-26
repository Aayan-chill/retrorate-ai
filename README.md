# RetroRate AI

RetroRate turned photos of a branded or vintage garment into an AI-written report on its stitching, logo placement, tags, era, condition, price range and significance.

**[Try the demo](https://retrorate-ai.pages.dev)**. Live AI is turned off there, so every photo gives the same sample report. Photos stay in your browser.

## The problem

Second-hand and vintage clothes are often sold with a few photos and little proof of what they are. Checking the stitching, logo and tags takes knowledge that many buyers don't have. RetroRate was an attempt to put those checks into one readable report.

## How it works

1. The user signs in and uploads up to three photos.
2. An Express server checks the files, makes thumbnails and sends the photos to Gemini 2.5 Pro.
3. Three requests cover the general analysis, the authenticity signals and the price range.
4. The server turns the answers into one structured report, with a fallback for when the model's JSON can't be parsed.
5. The user can ask follow-up questions, answered by Gemini 2.5 Flash with the report as context.

| Part | Built with |
| --- | --- |
| Client | React, TypeScript, Vite, Tailwind CSS |
| Server | Node.js, Express, TypeScript, Multer, Sharp |
| AI | Google Gemini API |
| Accounts and data | Firebase Auth, Firestore, Google Cloud Storage |

Good places to start reading: [`gemini.ts`](server/src/services/gemini.ts) for the prompts and response parsing, [`upload.ts`](server/src/routes/upload.ts) for the scan flow, and [`scans.ts`](server/src/routes/scans.ts) for the scan credits.

## What happened

I built it solo with Cursor and the Gemini API. It was live from February to March 2026 and had about 20 users. Nobody paid for scans. I stopped it because each scan cost money to run and nothing covered that cost.

## What I learned

- **Work out the cost per use first.** Each scan sent the photos to Gemini Pro three times. One combined request, or a cheaper model for the first pass, would have been the first thing to test.
- **Using a product isn't the same as paying for it.** I added payments only after people were already using the app for their scans. They used it, but nobody bought a scan pack.
- **Test against answers you already know.** I tested it on clothes I already knew were real or fake, and it was right about 90% of the time. It was a small informal test, not a formal benchmark, so a report is a helpful opinion and not proof.

## Run it

You need Node.js 20 or newer. The demo needs no keys:

```bash
cd client
npm install
npm run dev
```

To run the full app, copy `server/.env.example` to `server/.env` and `client/.env.example` to `client/.env`, then add your own Gemini keys and Firebase project. Keys for Gemini belong only in the server file.

```bash
cd server
npm install
npm run dev
```

Run the server tests with `npm test` in `server`.

## Known gaps

The full app is kept here as a record and isn't ready for production. It has no rate limits, the chat and image routes don't check who owns a scan, and uploaded photos aren't deleted automatically.

This is a cleaned copy of the original private repository, with demo mode added and the old payment screens removed.
