# Architecture

React 19 + TypeScript + Vite, static client only. Existing starter infrastructure is retained but no backend or database is enabled. Home composes the studio, letter, photo editor, music controls and celebratory overlays. The studio is a scalable SVG with independently clickable illustrated objects, photographic window and Polaroids. DeskObjects is a dedicated SVG component. Browser image uploads are decoded, resized with canvas and stored as JPEG data URLs in localStorage; optional audio lives in IndexedDB. No user images are sent to a server. Domain date and answer transitions have focused Vitest tests.

## Confirmed visual direction

An edge-to-edge night-time art-studio diorama with charcoal/slate walls, walnut furniture, muted burgundy curtains, warm amber string lights and a gentle desk-lamp pool. There is no outer website canvas, header, hero, card, counter strip or footer. Objects remain miniature and shaded with highlights, beveled edges and local cast shadows. The tabletop is separated from the floor by its front lip, drawers and legs. Small Polaroids stay clipped to the bowed cord.

Typography: Cormorant Garamond for letter headings, DM Sans for controls, Caveat for in-scene handwritten accents. Dark stationery dialogs use warm cream type and dusty-rose accents. A tiny floating group provides camera, music, mute and fit-room controls; it is not a page navigation header. A fixed radial vignette darkens all screen corners and has pointer-events:none, below controls, editor and dialogs.

Interactions feel physical: envelope flap, paper rise, slowly drifting hearts and warm lamp light. Reduced motion disables continuous movement. The default scene covers the viewport without outer margins; overflow can be panned in either axis, centered initially and on viewport resize. Fit-room mode shows the full artwork within a matching dark room field. Modal overlays are keyboard accessible and restore focus. The dark photo editor exposes direct replacement and persistent previews with browser-local storage scope disclosed. immersive.css and night-panels.css override the original reusable component stylesheet.
