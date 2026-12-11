# The Digital Electorate

Jelani White · A visual investigation of sampled political discourse during the 2026 midterms.

## Run locally

Extract the ZIP, open this directory in VS Code, and run `python -m http.server 8000` (Windows: `py -m http.server 8000`). Open http://localhost:8000. Do not double-click the HTML: browser modules and JSON fetches require HTTP. No npm packages, external fonts, or API keys are necessary.

## File map

- `index.html`: editorial article, figure containers, methodology, and source links.
- `css/style.css`, `css/map.css`: design tokens, layout, and map controls.
- `js/main.js`, `js/data.js`: data loading, denominators, control wiring.
- `js/charts/`: topic bars, daily trends, weighting comparison, channel heatmap, semantic map.
- `data/discourse.json`: public aggregate data; `data/points.json`: semantic coordinates loaded on request.
- `scripts/prepare_data.py`: rebuild site JSON files from the notebook's public export.

## Research and publication checklist

The article and charts are complete for the current export. Alternative cluster-size tests (30 and 75), independent human validation of AI-assisted annotations, and blind-review agreement remain pending. Update the methodology and affected interpretation once completed. Confirm source links before publication. The heatmap uses separate hues for production type, with the same 0–8% scale for both. Topic shares use the full relevant denominator, including unassigned and disregarded comments. The 2D UMAP map is not a measure of ideology.

Before publishing, review point-level release for privacy. Do not publish API keys, raw comments, private annotation files, IDs, or collection databases. Remove private outputs and credentials from any notebook you publish. The earlier pilot repository is https://github.com/jjwhite224/midtermdiscourseanalysis. The intended new repository is `jjwhite224/digital-electorate`; create it before deployment.

## Deploy on GitHub Pages

Copy the contents of this directory (not the enclosing directory) into the repository publishing root. Commit, then choose Settings → Pages → Deploy from a branch, selecting the appropriate branch and folder. All paths are relative. Check the published site and data download before sharing.

## Research source and reproducibility

`notebooks/experiment4_corpus_first.ipynb` contains the original notebook source with all cell outputs stripped; it has not been rerun. `research/channel_selection.csv` preserves public roster metadata. See `research/README.md` for outstanding validation and provenance limitations. No private collection records are included. Run `python scripts/validate_public_data.py` to check the public data consistency.

## Refresh data

Run `python scripts/prepare_data.py path/to/public/discourse.json` with the notebook's public export, never private assignments. Verify article numbers after updating data; the narrative is written for the current locked corpus.
