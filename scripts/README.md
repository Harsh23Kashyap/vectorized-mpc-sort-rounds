# scripts

- `baseline.py`: primitive-level baseline on the development slice (Listings 1 and 2, the Section 5.3 example). Refuses to run if results/baseline/dev-slice.jsonl exists.
- `power_check.py`: pre-seal design check at k = 4 and 5.
- `run_eval.py [run dir]`: the sealed evaluation over seeds 1000 to 1059. Checks the seal first (needs the toolkit at ../../toolkit) and refuses to overwrite an existing eval.jsonl.
