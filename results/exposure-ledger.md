# Exposure ledger

Every look at data before the seal. The evaluation cohort (PROTOCOL.md) uses seeds 1000 to 1059, which no run before the seal touches.

| Date | What was looked at | Seeds and sizes | Purpose |
|---|---|---|---|
| 2026-12-01 | unit tests in tests/test_rss3.py | seeds 1 to 6, n in {4, 10, 16, 500} | model correctness |
| 2026-12-01 | scripts/baseline.py development slice | seeds 0, 1, 2; n in {16, 64, 256}; the 10-element example | baseline fidelity |
| 2026-12-01 | discriminating-power check (scripts/power_check.py) | seeds 0, 1; n in {16, 32} | design check before the seal |
| 2026-12-01 | runner smoke test, run_eval.run_one(0), not written to disk | seed 0; n = 16 | runner logic check |
