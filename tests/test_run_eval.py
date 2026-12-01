import importlib.util
import os

import pytest

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("run_eval", os.path.join(HERE, "..", "scripts", "run_eval.py"))
run_eval = importlib.util.module_from_spec(spec)
spec.loader.exec_module(run_eval)


def test_cohort_rule():
    assert len(run_eval.SEEDS) == 60
    assert sorted({run_eval.k_for(s) for s in run_eval.SEEDS}) == [4, 5, 6, 7, 8]
    assert all(s >= 1000 for s in run_eval.SEEDS)


def test_predicted_formula():
    assert run_eval.predicted(4) == {"vectorized_rounds": 80, "elementwise_rounds": 640, "bytes": 15360, "sub_stages": 10}


def test_refuses_broken_seal(monkeypatch, tmp_path):
    monkeypatch.setattr(run_eval.integrity, "check_seal", lambda pkg: ["changed: PROTOCOL.md"])
    with pytest.raises(SystemExit):
        run_eval.main(str(tmp_path))
    assert not (tmp_path / "eval.jsonl").exists()


def test_refuses_overwrite(monkeypatch, tmp_path):
    monkeypatch.setattr(run_eval.integrity, "check_seal", lambda pkg: [])
    (tmp_path / "eval.jsonl").write_text("earlier result\n")
    with pytest.raises(FileExistsError):
        run_eval.main(str(tmp_path))
    assert (tmp_path / "eval.jsonl").read_text() == "earlier result\n"
