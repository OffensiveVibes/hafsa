# Hafsa Studio

A little interactive scene made for Hafsa.

**Open the live studio:** [For Hafsa — yours, in every universe](https://hafsastudio-dvzmuskh.manus.space/)

This GitHub repository contains the studio's source code. The repository page itself is not the website; use the live link above to see the scene.

## Add or replace shared photos

Scene image files live in [`client/public/images/`](client/public/images/). Upload an image there in GitHub and commit the change.

- To replace a photo already used in the scene, keep its existing filename and extension so the current scene slot continues to find it.
- To use a new filename, add it to [`client/src/lib/studio.ts`](client/src/lib/studio.ts) in the relevant photo-slot mapping. Scene placement and rendering are in [`client/src/components/StudioScene.tsx`](client/src/components/StudioScene.tsx).
- Photo changes made with the on-screen editor are saved only in that browser. They do not upload to this repository or appear on other devices.

## Publish on GitHub Pages

The live GitHub Pages site is [offensivevibes.github.io/hafsa](https://offensivevibes.github.io/hafsa/). Once the Pages workflow is enabled, commits to `main` automatically build and deploy the site. Check the repository's **Actions** tab if a deployment does not complete.

The separately hosted Manus version is not updated by a GitHub Pages deployment.

## Run and verify locally

Requires Node.js and pnpm.

```bash
pnpm install
pnpm dev:static
```

Useful checks:

```bash
pnpm check
pnpm test
pnpm build:static
```
