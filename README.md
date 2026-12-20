# Hafsa Studio

A little interactive scene made for Hafsa.

**Open the live studio:** [For Hafsa — yours, in every universe](https://hafsastudio-dvzmuskh.manus.space/)

This GitHub repository contains the studio's source code. The repository page itself is not the website; use the live link above to see the scene.

## Add or replace shared photos

Scene image files live in [`client/public/images/`](client/public/images/). Upload an image there in GitHub and commit the change. The static build automatically catalogs supported image files (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`) for the room's auto-rotation.

- To replace a photo already used in the scene, keep its existing filename and extension so the current scene slot continues to find it.
- New filenames are included in the rotation automatically after deployment. To make one a fixed default for a particular slot, update [`client/src/lib/studio.ts`](client/src/lib/studio.ts). Scene placement and rendering are in [`client/src/components/StudioScene.tsx`](client/src/components/StudioScene.tsx).
- Photo changes made with the on-screen editor are saved only in that browser. They do not upload to this repository or appear on other devices.
- The **Rotate all frames** setting in Customize Photos cycles the Polaroids, posters and window through the shared image catalog every five seconds. Its on/off choice is saved only in that browser; it is on by default for new visitors.

## Add a shared soundtrack

The committed audio folder is [`client/public/audio/`](client/public/audio/). Add one MP3 named `soundtrack.mp3` there and commit it to `main`. After Pages deploys it, the file will be available at `https://offensivevibes.github.io/hafsa/audio/soundtrack.mp3` and will play for visitors. To change the music, commit a replacement file at the same path. There is no audio upload or soundtrack-change control on the live site. The repository is public, so only commit music you have permission to share.

The site attempts to start the shared soundtrack when it opens. Browsers may block audible autoplay until a visitor interacts with the page; if that happens, they can tap the music player to start it. The file itself can only be changed through a GitHub commit.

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
