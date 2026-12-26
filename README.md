<div align="center">

# Bas Click Karo

<br/>

[![Live Demo](https://img.shields.io/badge/Live_Demo-078446?style=flat-square&logo=vercel&logoColor=white)](https://bas-click-karo.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Static Export](https://img.shields.io/badge/Static_Export-F5CB56?style=flat-square)](#quick-start)
[![GitHub stars](https://img.shields.io/github/stars/AliAbdullahpgr/Bas-Click-Karo?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/Bas-Click-Karo/stargazers)
[![GitHub forks](https://img.shields.io/github/forks/AliAbdullahpgr/Bas-Click-Karo?style=flat-square&logo=github)](https://github.com/AliAbdullahpgr/Bas-Click-Karo/network/members)

<br/>

**A clickable Pakistani street where chai, chaos, and mohalla gossip beat productivity.**

Internet pe aaye ho. Ab kuch kaam ka mat karna.

<br/>

[![Open live demo](https://img.shields.io/badge/Open_live_demo-078446?style=for-the-badge&logo=vercel&logoColor=white)](https://bas-click-karo.vercel.app)
&nbsp;
[![Quick start](https://img.shields.io/badge/Quick_start-121624?style=for-the-badge)](#quick-start)

<br/>

[Overview](#overview) &nbsp;•&nbsp; [Screenshots](#screenshots) &nbsp;•&nbsp; [Features & Interactions](#features--interactions) &nbsp;•&nbsp; [Tech Stack](#tech-stack) &nbsp;•&nbsp; [Quick Start](#quick-start) &nbsp;•&nbsp; [Contributing](#contributing)

</div>

---

## Overview

Bas Click Karo is a static Next.js playground built as a clickable Pakistani mohalla. The scene is a Lahore-style street at dusk: chai stall, truck-art rickshaw, uncle with unsolicited advice, shaadi tent, cricket bat, street cat, plastic chair, and a red button that should not be pressed.

The project runs entirely in the browser. There is no signup, backend, database, or runtime asset CDN. Scene art, character chats, sound effects, and the bundled song ship with the repository. Local music files you add in the player stay on the device and disappear after refresh.

**Live demo:** [https://bas-click-karo.vercel.app](https://bas-click-karo.vercel.app)

## Screenshots

<div align="center">

| Initial street | Chai chat |
| -------------- | --------- |
| ![Initial interactive street scene](docs/screenshots/01-street-initial.png) | ![Chai vendor conversation](docs/screenshots/02-chai-chat.png) |
| Rickshaw ride | Mohalla Gossip |
| ![Rickshaw ride with driver chat](docs/screenshots/03-rickshaw-ride.png) | ![Mohalla Gossip group chat](docs/screenshots/04-mohalla-gossip.png) |
| Music player | Cricket over |
| ![Good Music cassette player](docs/screenshots/05-music-player.png) | ![Street cricket overlay](docs/screenshots/06-cricket-over.png) |
| Load shedding | Pakistani CAPTCHA |
| ![Load shedding blackout overlay](docs/screenshots/07-load-shedding.png) | ![Pakistani quiz modal](docs/screenshots/08-pakistani-quiz.png) |
| Cat chat | Uncle boss fight |
| ![Billo the cat conversation](docs/screenshots/09-cat-chat.png) | ![Uncle boss fight modal](docs/screenshots/10-uncle-boss-fight.png) |

</div>

## Features & Interactions

### Street scene

- Photographic environment plate with layered props: rickshaw, chai glass, cricket bat, cat, and plastic chair
- Hotspot labels for chai, uncle, pole, shaadi dhol, gossip, music, and the cat
- Destination chips for the rickshaw and quick-reply chips for chai and uncle
- Pakistani CAPTCHA preview that can be closed, plus a bottom dock for games, chai, horn, bijli, surprise, and the citizenship quiz
- Plastic chair that can be dragged or moved with arrow keys
- Character visitor cards that rotate through the mohalla
- Horizontal street scrolling on smaller screens

### Character chats

- **Rickshaw:** destinations have distinct replies; the photographic rickshaw drives off with exhaust and a diesel cue
- **Chai:** greetings and order replies rotate independently; declining chai or asking for credit does not pour a cup; the fifth actual cup adds the acidity joke
- **Uncle:** clicking him plays a short laugh; answers escalate; asking for a rishta produces an angry reaction; a fourth visit opens the uncle boss fight
- **Cat:** a meow on click; preset and typed messages are answered only with meows
- **Mohalla Gossip:** WhatsApp-style group with Nida aunty, Bilal, and Ahmed chacha, with multiple conversations per topic
- **Rishta aunty** and other visitors appear as street cameos that open the matching chat

### Games, chaos, and overlays

- Shaadi tent plays the supplied Bombay Nights clip for up to 6 seconds
- Cricket uses the photographic bat and ends automatically after 12 seconds; Stop, clicking the bat again, or Escape also ends it
- Touching the pole triggers five-second load shedding and the line: “Mar jaata abhi! Shukar hai light nahi hai.”
- The red button starts a short burst of chaos, horn, rickshaw ride, and a street cameo
- The citizenship quiz creates a local PNG score card and supports user-initiated sharing
- Login, privacy, and the click counter stay in character: zero kaam, no account required

### Audio

- Bundled cues for cat meow, rickshaw engine, uncle laugh, shaadi dhol, and **Farak — Taare**
- Good Music player with play/pause, seeking, quieter default volume, and a local song picker
- Global mute, plus load shedding, stop active cues
- Horn and chai pours also use short Web Audio tones

## Tech Stack

| Layer | Choice |
| ----- | ------ |
| Framework | Next.js 15 App Router with `output: 'export'` |
| UI | React 19 client components |
| Language | TypeScript |
| Styling | Global CSS in `app/globals.css` |
| Audio | HTML audio plus Web Audio API |
| Preview server | Node `http` static server in `scripts/serve.mjs` |
| Hosting | Static `out/` directory, live on Vercel |

## Requirements

| | Local development | Static preview |
| --- | --- | --- |
| **Node.js** | 18.18 or newer | 18.18 or newer |
| **Package manager** | npm | npm |
| **Browser** | Current Chrome, Firefox, Safari, or Edge | Same |
| **Network** | Needed for `npm install` | Not needed after the build |
| **Optional** | Speakers or headphones for street audio | `PORT` in `.env` if 3000 is taken |

## Quick Start

```bash
git clone https://github.com/AliAbdullahpgr/Bas-Click-Karo.git
cd Bas-Click-Karo
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

To export and preview the static site:

```bash
npm run build
npm start
```

`npm run build` compiles the app, runs TypeScript checks, and writes the static export to `out/`. `npm start` serves that folder. Copy `.env.example` to `.env` if you need a different preview port.

## Repository Layout

```text
Bas-Click-Karo/
├── app/
│   ├── conversations.ts      # Character names, greetings, and reply banks
│   ├── globals.css           # Street layout, overlays, and motion
│   ├── layout.tsx            # Root metadata and document shell
│   ├── MohallaGossip.tsx     # WhatsApp-style mohalla group chat
│   ├── MusicPlayer.tsx       # Cassette player UI
│   ├── page.tsx              # Interactive street scene
│   ├── useSoundEffects.ts    # Trimmed one-shot street cues
│   └── useStreetAudio.ts     # Song player and shaadi dhol
├── docs/
│   └── screenshots/          # Desktop captures of the running scene
├── public/
│   ├── assets/               # Scene plate, props, and asset notes
│   └── audio/                # Bundled cues, dhol clip, and song
├── scripts/
│   └── serve.mjs             # Static preview server for out/
├── .env.example              # Optional PORT for npm start
├── next.config.ts            # Static export configuration
├── package.json
└── tsconfig.json
```

## Core Components

- `app/page.tsx` — street scene, hotspots, chats, cricket, quiz, load shedding, and chaos
- `app/conversations.ts` — driver, chai, uncle, aunty, cat, and gossip copy
- `app/MohallaGossip.tsx` — group chat with rotating topic rounds
- `app/MusicPlayer.tsx` — player chrome, seek bar, volume, and local file picker
- `app/useStreetAudio.ts` — song playback, dhol clip, mute, and power-cut handling
- `app/useSoundEffects.ts` — meow, engine, and laugh cues with fade-out
- `app/globals.css` — scene composition, chat panels, modals, and responsive street scroll
- `scripts/serve.mjs` — serves the exported `out/` directory
- `public/assets/` — `street-clean.png` plus photographic props; see `public/assets/ASSETS.md`
- `public/audio/` — supplied recordings; see `public/audio/README.md`

## Contributing

Contributions are welcome.

You can help by:

- reporting bugs with screenshots and reproduction steps
- tightening street interactions, copy, or mobile layout
- improving audio playback, accessibility, or keyboard support
- refining documentation or screenshot coverage
- sending pull requests for focused, well-tested changes

If you are making a larger change, open an issue first so the direction stays aligned with the project.

## License

This repository does not currently include a `LICENSE` file. Ask the maintainer before reusing the code, art, or audio.

---

<div align="center">

**Made in Pakistan. Proudly useless.**

**If Bas Click Karo wasted your time well, consider starring the repository.**

</div>
