# Editable sources

- `art.html`: brand guide, page pictures and posts, one element with an id for each picture
- `reel.html`: Reel 1. `render(seconds)` draws any moment, so each frame is exact
- `base.css`: colours, fonts and the clay band

The logo and the till come from `public/`. The fonts are not in the app's dependencies. Install them inside this folder only, and do not commit them:

    cd docs/brand/source
    npm install --no-save --prefix . @fontsource/yaldevi @fontsource/noto-sans-sinhala @fontsource/plus-jakarta-sans @fontsource/anek-tamil

Then open `art.html` in Chrome and, in DevTools, right-click the element and choose "Capture node screenshot". The finished reel video (5 MB) is kept out of git on purpose.
