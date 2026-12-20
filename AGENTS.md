## Project architecture

- Keep Tuzo presentation modules under `src/features/tuzo` and use separate TanStack route files for
  public pages so shared navigation and editorial data stay consistent.
- Page copy lives in `src/features/tuzo/site.ts`; long lists and articles live as JSON in
  `src/features/tuzo/content`.
- This is the demo of Tuzo, Brantech Solutions' awards platform. All nominees and figures are invented. `demo.ts` generates the sample data (fixed seeds, and a fixed opening
  date of 2 December 2026, so voting and ticket sales are open); `store.ts` saves changes in the
  browser; `operations.ts` holds the sample data and rules for judging, vote checks, seating,
  sponsors and team roles. No payment, backend or real sign-in. The site is `noindex` in `__root.tsx`.
- Vote counts are private to each nominee on Tuzo: show them only in the portal and admin.
- Flat colours only: no gradients. Colour and type tokens are in `src/styles.css`.
- `src/routeTree.gen.ts` is generated. Do not edit it by hand.

## Deployment

Vercel, server-rendered through Nitro's `vercel` preset. Do not add an SPA rewrite to `/index.html`:
there is no `index.html`, and Nitro already emits a catch-all route to the server function.
