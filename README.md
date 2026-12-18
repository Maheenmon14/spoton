# SpotOn Web Export

This repository is a separate browser/web copy of the SpotOn Expo app. The original managed Expo Mobile project remains in Manus for Expo Go and native builds; this copy is intended for GitHub collaboration and Vercel hosting.

## Local development

```bash
pnpm install
pnpm exec expo start --web
```

## Vercel

The included `vercel.json` builds the Expo web export with:

```bash
pnpm exec expo export --platform web
```

Vercel serves the generated `dist` directory. Import this repository into Vercel, keep the detected package manager as pnpm, and deploy with the default project settings from `vercel.json`.

The app currently uses a curated local catalog and remote Unsplash images for sample place cards. No private Manus credentials are included in this repository.
