# validate

Written separately from the producer code; imports nothing from src/ or scripts/.

- `validate_eval.py [run dir] [output]`: recomputes the primary endpoint from eval.jsonl, progress.jsonl and the receipt, checks the seal hashes and runs 8 planted corruptions. Default output: results/eval-validation.json.
- `compare_rerun.py <run a> <run b>`: compares two run directories field by field and prints the differences as JSON.
