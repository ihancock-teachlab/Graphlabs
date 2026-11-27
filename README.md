# Graph Lab

Picture, bar, line and circle graphs for elementary classrooms. Teachers and students build graphs from themed or their own data, fill them in, check answers, print worksheets, share by code/link, and copy or embed graphs into documents.

## Files

- `index.html` — the complete app in one self-contained file (fonts and icons included). This is what you publish.
- `source/` — the editable source: `Graph Lab.dc.html` plus its runtime (`support.js`) and design-system stylesheet (`_ds/`). Open `source/Graph Lab.dc.html` through a local web server to edit and preview.

## Publish with GitHub Pages

1. Create a new repository and upload everything in this folder.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, pick `main` and `/ (root)`, then **Save**.
4. After a minute your site is live at `https://<your-username>.github.io/<repo-name>/`.

Once it's published, share links and embed codes point to that address and work on any device.

## Notes

- Graphs are saved in each visitor's browser (localStorage).
- Share links carry the whole graph and work anywhere. Short codes only resolve in the browser that created them; syncing codes and live class surveys across devices would need a small backend.
