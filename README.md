# Krisna Putra Purnomo

My portfolio, built with Next.js. It is one static page, and everything that moves is drawn with plain canvas and CSS.

## Run it

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

| Command             | What it does                        |
| ------------------- | ----------------------------------- |
| `npm run build`     | Builds the site for production      |
| `npm start`         | Serves the built site               |
| `npm run lint`      | Checks the code style               |
| `npm run typecheck` | Checks the types                    |

## Change it

- **Any text on the page:** `src/content.ts`.
- **The résumé:** replace `public/krisna-putra-purnomo-resume.pdf`. Everybody can open this file, so leave out your phone number.
- **What a word in the opening does:** `src/components/opening/scenes.ts`.
- **The picture of a project:** `src/components/projects/pictures.ts`. Every picture has an outside and an inside, and the black line decides which one you see.
- **The drawing of me:** `src/components/opening/drawings.ts`, one letter per pixel.

To add a big project, add it to `projects` in `src/content.ts` and draw its picture under the same name in `pictures.ts`. TypeScript tells you what is missing.

## Good to know

- People who turned off animations on their device get the finished pictures without movement.
- The font is [Science Gothic](https://github.com/googlefonts/science-gothic), used under the SIL Open Font License in `src/fonts/OFL.txt`.
