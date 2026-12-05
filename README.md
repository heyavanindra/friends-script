# Friends Scripts · Central Perk Edition

A local Next.js reading room for *Friends*, using Sleekfolio’s dark design system with a winter Central Perk setting. The archive is searchable by title or episode code. The reader marks scenes and speakers, supports text sizing, and shows reading progress.

```sh
bun install
bun run dev
```

Open the local URL printed by Next.js. The reader uses [the selected transcript archive](https://github.com/edersoncorbari/friends-scripts) at a pinned revision. You can import the source files for offline reading with `bun run archive:import` or reuse a copy you already downloaded with `bun run archive:import /path/to/friends-scripts`. The local files are ignored by Git. With no local copy, the reader requests the transcript from GitHub on demand.

The catalog covers 236 episodes across 227 main transcripts, with some two-part episodes sharing a page. It also includes the uncut version of Ross’s wedding and season seven outtakes.

The reader saves your latest position automatically and supports one bookmark per episode. Continue reading and bookmarks stay in the current browser.

Goeist Sans and Goeist Mono are self-hosted. The site uses Sleekfolio’s stagger and pill animations, Motion for interactive elements, GSAP for the café backdrop’s pointer response, and Three.js for optional snow. The café sound is off until a visitor turns it on. The recording is adapted from [Café ambiance by Marble Toast (CC0)](https://commons.wikimedia.org/wiki/File:Cafe_ambiance.ogg).
