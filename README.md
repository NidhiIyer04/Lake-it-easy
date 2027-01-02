# Lake It Easy

A quiet place to end the day. Habits, a planner, a journal, a bookshelf and a vision board, drawn as a village on a lake.

![A small lit village on a lake at night, under a half moon and pearl-coloured clouds](public/og.jpg)

Each habit is a building. Tap it when you've done it, its windows light, and a lantern goes up. Say how the day felt, and the moon over the lake follows. Miss a week and you can fill it in later. Every day you keep adds a star, and at the end of the month the stars turn out to be something.

**[Open it](https://nidhiiyer04.github.io/Lake-it-easy/)** · [Watch how it works](https://nidhiiyer04.github.io/Lake-it-easy/how/) · [Why it is the way it is](docs/DESIGN.md) · [Running and deploying it](docs/RUNNING.md)

## Run it

You need Node 20 or newer.

```
npm install
npm start
```

Then open http://localhost:4173.

| Command             | What it does                                                  |
| ------------------- | ------------------------------------------------------------- |
| `npm run build`     | builds the site into `dist/`                                  |
| `npm run lint`      | formatting and unused or undefined names                      |
| `npm run test:unit` | dates, runs, the planner and backup checks                    |
| `npm run test:e2e`  | real browsers: saving, accessibility, slow networks, old bugs |
| `npm run seo`       | links, tags, structured data and size limits                  |
| `npm run images`    | redraws the share picture and icons from the app              |

The browser tests need `npx playwright install` once. To use the Chrome you already have, set `PW_CHANNEL=chrome`.

## How it works

There is no framework and no server. The one library is [three.js](https://threejs.org), which draws the village; it is bundled with the site, so the page still calls nobody else. `scripts/build.mjs` joins `src/app/*.js` in number order, adds the styles and written pages, and writes a static site.

| File                                      | What's in it                                                      |
| ----------------------------------------- | ----------------------------------------------------------------- |
| `01-storage.js`                           | saving, backups and checking them                                 |
| `05-pages.js`, `06-progress.js`           | what each page shows, and `render()`                              |
| `08-actions.js`                           | what every button does, and the routes                            |
| `10-sky.js`, `11-scene.js`                | the season, the weather and drawing the lake                      |
| `13-plan.js`                              | the energy planner: `fit()` decides what goes where               |
| `15-journal.js`                           | pages and stickers                                                |
| `18-rooms.js`                             | the drawer's four doors                                           |
| `19-move.js`, `20-watch.js`, `21-post.js` | three of the rooms                                                |
| `src/village/`                            | the 3D village on the Today page, loaded after the page is usable |
| `src/dawdle/`                             | the hotel, downloaded only when opened                            |

A tap calls an action, which calls `put()`. That saves one record and asks for a redraw. `render()` rebuilds only the parts whose text changed.

## Where your days are kept

In your own browser, in IndexedDB, and nowhere else. Clearing the browser **cache** doesn't touch them. Clearing **cookies and site data** does, so the app reminds you to save a backup file now and then. **Drawer → The lake → Bring in a backup** restores it, on any device. If that device already has a lake, you can add the two together or swap one for the other.

Fonts: Gowun Batang, Gowun Dodum, Caprasimo and Gaegu, under the SIL Open Font License.
