# website/build

- `project_data.py`: writes public/data.json from claims.json and the 60 eval.jsonl rows, after asserting the validation passed and the input hashes match.
- `check_projection.py`: compares every case field and the hash in data.json back to the results.
