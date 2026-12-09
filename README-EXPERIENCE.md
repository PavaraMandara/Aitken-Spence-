# Our Craft — liquid sculpture (homepage section)

Embedded on **`index.html`** after “What Drives Us”. Hero and all other sections are unchanged.

## How it works

- Source: `components/ui/liquid-sculpture-hero.tsx` + `src/craft-embed.tsx`
- Built to a classic script: `js/craft-embed.js` (works with `file://`, no blank page)
- Mounts into `#as-craft-root` only on the homepage

## Rebuild after editing the craft UI

```bash
npm install
npm run build:craft
```

Then hard-refresh `index.html` (Ctrl+F5) and scroll to the craft band.
