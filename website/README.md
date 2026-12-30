# Vectorized sort study site

Live site: https://harsh23kashyap.github.io/vectorized-mpc-sort-rounds/
Repository: https://github.com/Harsh23Kashyap/vectorized-mpc-sort-rounds

Static Vite and TypeScript site for the CryptDough round-count study. The first view shows the saved n = 16 network. The sort bench compares any two of the 60 saved runs and exports a provenance-checked file. Design notes are in `UI-SPEC.md` and `UNSLOP_REVIEW.md`.

```sh
npm ci
npm run build      # Vite packages the checked-in projection into dist/
npm run check      # compares the projection with the validated result files
npm run data       # regenerates public/data.json when all sealed inputs are present
npm run preview    # serves dist/ on 127.0.0.1
```

`SITE_BASE` sets the base path (default `./`). `tools/check_export.py` checks a case-bench export against saved results.

The public checkout is missing `results/eval/run-1/receipt-eval.json.gz`, so `npm run data` stops at that file. The checked-in projection passes `npm run check` and is what the site build uses. The receipt was not recreated or inferred.
