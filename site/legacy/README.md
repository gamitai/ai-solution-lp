# Previous homepage (not live)

`legacy/index.html` is the homepage that was live on sochen.co until the new design replaced it.
It is not part of the build (`vite.config.ts` does not list it), so it is not served.
Its code is still in `src/App.tsx` and `src/main.tsx`.

To bring it back: move `legacy/index.html` to `index.html`, point `src/entry-server.tsx` back at `App`, and rebuild.
