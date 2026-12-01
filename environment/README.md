# Environment

Fresh machine setup (macOS or Linux, uv installed):

```
cd environment
uv sync            # creates environment/.venv from uv.lock (numpy 2.3.5, pytest 8.4.2)
cd ..
environment/.venv/bin/python -m pytest -q tests
environment/.venv/bin/python scripts/baseline.py      # refuses to run if results/baseline/dev-slice.jsonl exists
```

The sealed runner, scripts/run_eval.py, also needs the professor-research toolkit at ../../toolkit for the seal check. Python 3.12 or newer. No GPU, no network during runs.
