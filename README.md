# Tuzo

**Tuzo** is an awards platform from **Brantech Solutions**: one product for the public website,
nominations, paid voting, ticketing, a portal for nominees and an admin dashboard. "Tuzo" is Swahili
for "award".

This repository holds the demo, which runs a sample event: the **Tuzo Awards 2026**, celebrating
young entrepreneurs and changemakers in eight African countries.

> **Status: demo.** Every nominee, business, winner, vote and figure is made up. Votes, payments,
> tickets, sign-in and messages are simulated, and changes are saved only in the visitor's browser.
> The site asks search engines not to index it.

## Contents

- [Features](#features)
- [Technology](#technology)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Project structure](#project-structure)
- [How the demo works](#how-the-demo-works)
- [Deployment](#deployment)
- [Before going live](#before-going-live)
- [License](#license)

## Features

| Area               | Path                                                  | What it does                                                                                                      |
| ------------------ | ----------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| Public site        | `/`, `/about`, `/media`                               | Programme, news and the 8 participating countries                                                                 |
| Categories         | `/categories`                                         | 12 award categories, each with a Rising and an Established winner                                                 |
| Nominees           | `/nominees`, `/trending`                              | Searchable directory with a profile for each nominee                                                              |
| Nominations        | `/nominate`                                           | Step-by-step form with story templates and reference tracking                                                     |
| Voting             | `/vote`                                               | Vote packages priced by country, with M-Pesa, Airtel Money or card                                                |
| Tickets            | `/events`, `/tickets`                                 | Ticket tiers, checkout and a pass with a QR code                                                                  |
| Process and awards | `/award-process`, `/have-it-all`, `/previous-winners` | The eight phases, what winners receive, and past winners                                                          |
| Nominee portal     | `/portal`                                             | Votes and goals, inbox, posters, posts, certificate, judging documents and ceremony pass                          |
| Admin dashboard    | `/admin`                                              | Nominations, judging, winners, vote checks, tickets, seating, sponsors, payments, announcements, team and reports |

The layout adapts from 320-pixel phones to 4K displays, and respects reduced-motion settings.

## Technology

- [React 19](https://react.dev) and TypeScript
- [TanStack Start](https://tanstack.com/start) for routing and server rendering
- [Tailwind CSS 4](https://tailwindcss.com)
- [Vite](https://vite.dev) and [Vitest](https://vitest.dev)
- [Bun](https://bun.sh) as package manager and script runner
- [Vercel](https://vercel.com) for hosting, through Nitro

## Getting started

You need [Bun](https://bun.sh/docs/installation).

```sh
git clone https://github.com/Brandon05-dev/Tuzo-Award.git
cd Tuzo-Award
bun install
bun --bun run dev
```

Open <http://localhost:8080>. There are no environment variables and no database to set up.

## Scripts

| Command               | Purpose                       |
| --------------------- | ----------------------------- |
| `bun --bun run dev`   | Start the development server  |
| `bun --bun run build` | Build for production          |
| `bun --bun run test`  | Run the tests                 |
| `bun --bun run lint`  | Check the code with ESLint    |
| `bun run format`      | Format the code with Prettier |

## Project structure

```text
public/                 Logo, trophy, flags and city photos
src/
├── routes/             One file per URL
├── features/tuzo/
│   ├── pages/          Page layouts
│   ├── content/        Nominees, winners, articles and legal pages (JSON)
│   ├── site.ts         Page copy, categories, prices and dates
│   ├── demo.ts         Sample data
│   ├── store.ts        Demo state, saved in the browser
│   ├── sections.tsx    Larger page sections
│   ├── components.tsx  Shared page components
│   └── ui.tsx          Form and dashboard controls
├── styles.css          Colours, type and motion
└── test/               Tests
```

`src/routeTree.gen.ts` is generated, so do not edit it by hand. [AGENTS.md](AGENTS.md) lists the
project conventions.

## How the demo works

- **The date is fixed** at 2 December 2026, so voting and ticket sales are always open.
- **The sign-in is a demonstration.** It does not protect `/portal` or `/admin`.
- **To start fresh,** choose **Reset demo data** under Settings in the admin dashboard.

## Deployment

Import the repository into Vercel and deploy. [vercel.json](vercel.json) sets the framework, install
and build commands. The build creates a catch-all server route, so every URL works when opened
directly. Do not add a rewrite to `/index.html`.

## Before going live

The demo would need the following to become a production service:

- A database and API in place of browser storage
- Real accounts and permissions for nominees and administrators
- Payment provider integration with server-side confirmation
- Protection against vote fraud, plus rate limits and audit logs
- Transactional email and SMS
- Each client's own branding, categories, dates and prices
- Consent from real nominees to use their photos and profiles

## License

Copyright © 2026 Brantech Solutions. All rights reserved. This is proprietary software; see
[LICENSE](LICENSE).

The license does not cover third-party work. City photos are under Creative Commons licenses and credited on the site at
`/photo-credits`.
