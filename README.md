# The Digital Electorate

Jelani White · A visual investigation of sampled political discourse during the 2026 midterms.

## Research source and reproducibility

`notebooks/experiment4_corpus_first.ipynb` contains the original notebook source with all cell outputs stripped; it has not been rerun. `research/channel_selection.csv` preserves public roster metadata. See `research/README.md` for outstanding validation and provenance limitations. No private collection records are included. Run `python scripts/validate_public_data.py` to check the public data consistency.

## Refresh data

Run `python scripts/prepare_data.py path/to/public/discourse.json` with the notebook's public export, never private assignments. Verify article numbers after updating data; the narrative is written for the current locked corpus.
