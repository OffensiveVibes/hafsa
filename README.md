# Hafsa Studio

A little interactive scene made for Hafsa, hosted on GitHub Pages.

**Open the live GitHub Pages site:** [For Hafsa — yours, in every universe](https://offensivevibes.github.io/hafsa/)

The [GitHub repository](https://github.com/OffensiveVibes/hafsa) contains the source code and shared site files. The repository page is not the website itself.

## Add, replace, or remove shared images

Shared images live in [`client/public/images/`](https://github.com/OffensiveVibes/hafsa/tree/main/client/public/images). The room automatically includes supported images (`.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, `.gif`) in its five-second rotation. Rotation is on by default for new visitors.

### Add an image

1. Open the [images folder on GitHub](https://github.com/OffensiveVibes/hafsa/tree/main/client/public/images).
2. Select **Add file → Upload files** and choose or drag in the image.
3. At the bottom of the page, commit the change to the `main` branch.
4. Open the repository's **Actions** tab and wait for **Deploy Hafsa Studio to GitHub Pages** to finish successfully. The new image will then join the rotation.

New filenames are picked up automatically. The scene can show committed images in all eight frames: the three Polaroids, four posters, and the window.

### Replace an image

To change a specific default photo, upload a replacement using the **same filename and extension**. The current defaults are `mountain-walk.jpg`, `dahlia.jpg`, `sunset.jpg`, and `stone-mountain.jpg`. Commit the replacement to `main` and wait for Pages to deploy.

### Remove an image

1. In the images folder, open the image file you want to remove.
2. Select the trash-can **Delete this file** control.
3. Commit the deletion to `main` and wait for Pages to deploy. The image will no longer be included in rotation.

The four default files above are also used when rotation is off. If you delete one, update its default path in [`client/src/lib/studio.ts`](client/src/lib/studio.ts) first, or that frame may show a missing image when rotation is disabled. Removing an extra image that is not a default is safe.

The browser's photo editor is separate from GitHub. Open it by adding `#edit` to the site URL. Its photo replacements and the **Rotate all frames** setting are saved only in that browser; they do not change the repository or other visitors' copies.

## Add shared laptop-screen pictures

The laptop screen uses only image files committed to GitHub in the [laptop-screen folder](https://github.com/OffensiveVibes/hafsa/tree/main/client/public/laptop-screen). Add any top-level `.jpg`, `.jpeg`, `.png`, `.webp`, `.avif`, or `.gif` files there; all supported files rotate on the laptop every five seconds. Commit changes to `main` and wait for **Deploy Hafsa Studio to GitHub Pages** to finish. There is no laptop image picker on the site. This folder is outside `client/public/images/`, so its images stay separate from the rotating room-photo set. The current uploaded picture is [`laptop-screen.png`](https://github.com/OffensiveVibes/hafsa/blob/main/client/public/laptop-screen/laptop-screen.png).

## Replace or remove the shared song

The live site uses exactly one shared file: [`client/public/audio/Kiss Me.mp3`](https://github.com/OffensiveVibes/hafsa/blob/main/client/public/audio/Kiss%20Me.mp3). Extra MP3 files in the folder are ignored; they do not create a playlist.

### Replace the song

1. Rename your replacement MP3 to exactly `Kiss Me.mp3` (same spelling, space, and capitalization).
2. Open the [audio folder on GitHub](https://github.com/OffensiveVibes/hafsa/tree/main/client/public/audio) and select **Add file → Upload files**.
3. Upload the new file and commit the change to `main`. If GitHub reports that a file with that name already exists, delete the old `Kiss Me.mp3`, commit the deletion, then upload and commit the replacement.
4. Wait for the Pages workflow in **Actions** to succeed. The site will then use the committed replacement; whether it autoplays depends on the visitor's browser.

### Remove the song

Open [`Kiss Me.mp3`](https://github.com/OffensiveVibes/hafsa/blob/main/client/public/audio/Kiss%20Me.mp3), select **Delete this file**, and commit the deletion to `main`. After Pages deploys, there will be no shared soundtrack until another `Kiss Me.mp3` is committed.

The site tries to autoplay the shared song when it opens. Browsers may block audible autoplay; visitors can click the blue MP3 player on the desk and tap Play. The live site has no audio upload or song-change control. Only commit music you have permission to share in this public repository.

## If the Manus project is unavailable

The GitHub Pages site is a separate static deployment. Its source code, images, and song are stored in this GitHub repository, and GitHub Actions deploys commits to `main`. If the Manus project or account data becomes unavailable, the GitHub Pages site can continue working as long as the GitHub repository, Pages, and Actions remain available.

The separate Manus-hosted version at `hafsastudio-dvzmuskh.manus.space` depends on Manus and is not updated by GitHub commits. Browser-only photo replacements and rotation preferences are stored on each device, not in GitHub.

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
