# SpotOn Web Export

This repository is a separate browser/web copy of the SpotOn Expo app. The original managed Expo Mobile project remains in Manus for Expo Go and native builds; this copy is intended for GitHub collaboration, local production builds, and Vercel hosting.

## Prerequisites

Install a current Node.js LTS release and pnpm. The repository declares pnpm `9.12.0` in `package.json`, so using that version keeps local builds aligned with CI and Vercel.

```bash
corepack enable
corepack prepare pnpm@9.12.0 --activate
node --version
pnpm --version
```

## Install dependencies

Clone the repository and install the exact dependency versions from the lockfile:

```bash
git clone https://github.com/Maheenmon14/spoton-app.git
cd spoton-app
pnpm install --frozen-lockfile
```

Do not commit `.env` files, tokens, or other local credentials. This web copy uses the curated local SpotOn catalog and does not require a private environment file for its current browser experience.

## Keep your local folder connected to GitHub

The GitHub repository is the shared source of truth for this web copy. After cloning, your local folder is already connected to the `origin` remote. Confirm the connection with:

```bash
git remote -v
git branch --show-current
```

To get the newest changes from GitHub:

```bash
git pull origin main
```

After editing files locally, run the checks, review the changed files, and push your update:

```bash
pnpm check
git status
git add .
git commit -m "Describe the change"
git push origin main
```

Pushing to `main` is what makes a connected Vercel project start a new deployment. Keep generated folders such as `node_modules`, `dist`, and `.expo` uncommitted; they are ignored by the repository.

## Local development

Use the Expo web development server when actively editing the app:

```bash
pnpm exec expo start --web
```

Expo will print a local browser URL. Stop the server with `Ctrl+C`.

## Build a production web export locally

The production build is a static Expo Web export. It bundles the app and writes the deployable files to `dist`.

Run the type check first, then create a clean export:

```bash
pnpm check
rm -rf dist
pnpm exec expo export --platform web --output-dir dist
```

A successful export creates `dist/index.html`, JavaScript bundles under `dist/_expo`, and the static assets required by the app. The `dist` directory is intentionally ignored by Git because it is generated during deployment.

## Preview the production build locally

Do not use the Expo development server to validate the final static output. Serve `dist` with a static HTTP server instead:

```bash
python3 -m http.server 4173 --directory dist
```

Open <http://localhost:4173> in a browser. Confirm that the welcome screen loads, the “Let’s find a spot!” button enters discovery, filters update results, saved places persist during the session, and place details render correctly. Stop the server with `Ctrl+C`.

If Python is not available, use any static file server that serves the `dist` directory. The server must support the SPA fallback described below when testing deep links.

## SPA fallback and routing

Expo Router generates the static route files during export. The included `vercel.json` also rewrites unmatched browser paths to `/index.html`, which allows client-side navigation to continue working on hosting platforms that use a single-page fallback.

For a local static server that does not provide SPA fallback automatically, test the root route first. A platform such as Vercel uses the included rewrite configuration.

## Optional Vercel-compatible local build

To test the same build command used by Vercel, install or invoke the Vercel CLI and run its local build flow:

```bash
pnpm dlx vercel build
```

The command reads `vercel.json`, installs dependencies, runs the Expo web export, and prepares the Vercel build output locally. It may ask for Vercel project linkage the first time it runs. This step is optional; `pnpm exec expo export --platform web` is the canonical framework build command.

## Vercel deployment

The included `vercel.json` configures Vercel with:

```json
{
  "buildCommand": "pnpm exec expo export --platform web",
  "outputDirectory": "dist",
  "installCommand": "pnpm install --frozen-lockfile"
}
```

To deploy through the Vercel dashboard:

1. Create a new Vercel project and import `Maheenmon14/spoton-app` from GitHub.
2. Keep pnpm as the package manager.
3. Leave the build command and output directory managed by the committed `vercel.json`.
4. Deploy the project.

For automatic deployments, connect the Vercel project to the GitHub repository. Pushes to `main` will trigger a new web build.

If Vercel asks for a repository permission, approve access to the private `Maheenmon14/spoton-app` repository. You do not need to add a GitHub token to the codebase or create an `.env` file for this current app.

## Add the live Vercel URL to a personal portfolio

After the first Vercel deployment, copy the production URL from the Vercel project overview. Add that URL to the portfolio project or card as the live demo link. A typical portfolio link looks like this:

```html
<a href="https://your-spoton-project.vercel.app" target="_blank" rel="noreferrer">
  View the live SpotOn app
</a>
```

If you later add a custom domain in Vercel, replace the `.vercel.app` URL in the portfolio with the custom domain. Because the portfolio points to the stable Vercel production URL, future pushes to GitHub update the app without requiring the portfolio link to change.

## Production checklist

Before merging or deploying a production change, run:

```bash
pnpm install --frozen-lockfile
pnpm check
rm -rf dist
pnpm exec expo export --platform web --output-dir dist
python3 -m http.server 4173 --directory dist
```

Then smoke-test the served site in a browser and stop the local server. Verify that generated files are present and that no `.env` files or credentials are staged:

```bash
test -f dist/index.html
git status --short
```

## Relationship to the mobile app

This repository is a separate web deployment copy. Changes pushed here do not change the Manus-managed Expo Mobile project used for Expo Go, iOS, or Android builds. Native production builds must continue through the Manus mobile project workflow; the instructions above produce the browser production build only.

The app currently uses a curated local catalog and remote Unsplash images for sample place cards. No private Manus credentials are included in this repository.
