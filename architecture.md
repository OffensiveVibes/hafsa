# Architecture

React 19 + TypeScript + Vite, static client only. Existing starter infrastructure is retained but no backend or database is enabled. Home composes the studio, letter, photo editor, music controls and celebratory overlays. The studio is a scalable SVG with independently clickable illustrated objects, photographic window and Polaroids. DeskObjects is a dedicated SVG component. Browser image uploads are decoded, resized with canvas and stored as JPEG data URLs in localStorage; optional audio lives in IndexedDB. No user images are sent to a server. Domain date and answer transitions have focused Vitest tests.

## Confirmed visual direction

An intimate art-studio diorama with warm cream walls, chocolate ink, faded burgundy, sage and slate-blue accents. Objects are miniature and subtly shaded with highlights, beveled edges and local cast shadows. The actual wooden desktop is separated from the floor by a front lip, drawers and legs. Airy asymmetrical wall collage and small Polaroids attached with clips to a bowed cord frame the scene.

Typography: Cormorant Garamond for large editorial headings, DM Sans for clear controls, Caveat for handwritten accents. Cream stationery dialogs feel like physical paper; copper/burgundy controls match the heart seal. Header wordmark has a tiny hand-drawn heart/orbit mark. Primary brand color is oxblood #793d44. Microcopy is personal and understated: 'A little world, just for you.' and 'Some things are better in a letter.'

Interactions feel physical: gentle envelope flap, paper rise, micro object lift, slowly drifting hearts and subtle warm lamp light. Reduced motion disables continuous movement. Scene is fit-width on desktop, larger and horizontally scrollable on small phones, with a fit-room toggle. Modal overlays are keyboard accessible and restore focus. Photo editor exposes direct replace hotspots and persistent previews, with storage scope disclosed.
