# Monarch Velour — Launch Frontend

Static, responsive launch page for **Monarch Velour** with:
- Hero **slider** + scroll reveal animations
- Sections: **About**, **Newly Launched**, **Events**, **Catalog**, **Contact**
- **Catalog filters**, product modal, and **cart drawer** (persists via `localStorage`)

## Run locally

From this folder, start any static server. For example (macOS):

```bash
python3 -m http.server 5173
```

Then open `http://localhost:5173` in your browser.

## Customize

- **Logo**: `assets/logo.png`
- **Theme colors**: `:root` variables in `styles.css`
- **Products**: edit the `PRODUCTS` array in `app.js`

