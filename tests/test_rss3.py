import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "src"))
import rss3  # noqa: E402


def _vals(rng, n):
    return rng.integers(0, 2**64, size=n, dtype=np.uint64)


def test_and_and_greater_match_plaintext():
    rng = np.random.default_rng(1)
    eng = rss3.Engine(2)
    x, y = _vals(rng, 500), _vals(rng, 500)
    y[:50] = x[:50]
    y[50:100] = x[50:100] ^ np.uint64(1 << 63)
    xs, ys = eng.share(x), eng.share(y)
    assert np.array_equal(eng.open(eng.and_(xs, ys)), x & y)
    assert np.array_equal(eng.open(eng.greater(xs, ys)), (x > y).astype(np.uint64))


def test_rounds_elementwise_vs_vectorized():
    rng = np.random.default_rng(3)
    for n in (4, 16):
        a, b = _vals(rng, n), _vals(rng, n)
        e1, e2 = rss3.Engine(0), rss3.Engine(0)
        lo1, hi1 = rss3.cmp_swp_elementwise(e1, e1.share(a), e1.share(b))
        lo2, hi2 = rss3.cmp_swp_vectorized(e2, e2.share(a), e2.share(b))
        assert e1.counter.rounds == 8 * n
        assert e2.counter.rounds == 8
        assert e1.counter.bytes == e2.counter.bytes == 8 * 3 * 8 * n
        for lo, hi, e in ((lo1, hi1, e1), (lo2, hi2, e2)):
            assert np.array_equal(e.open(lo), np.minimum(a, b))
            assert np.array_equal(e.open(hi), np.maximum(a, b))


def test_virtual_vector_example_indices_and_split():
    eng = rss3.Engine(4)
    v = np.array([9, 3, 7, 1, 8, 2, 0, 6, 5, 4], dtype=np.uint64)
    base = eng.share(v)
    w1 = rss3.VirtualVector(base).limit(7).step(2)
    w2 = rss3.VirtualVector(base).offset(3).step(2)
    assert list(w1.indices()) == [0, 2, 4, 6]
    assert list(w2.indices()) == [3, 5, 7, 9]
    per_cluster = rss3.cmp_swp_virtual(eng, w1, w2, threads=2)
    assert per_cluster == [8, 8]
    ref = v.copy()
    for i, j in zip([0, 2, 4, 6], [3, 5, 7, 9]):
        ref[i], ref[j] = min(ref[i], ref[j]), max(ref[i], ref[j])
    assert np.array_equal(eng.open(base), ref)


def test_bitonic_sort_small():
    rng = np.random.default_rng(5)
    v = _vals(rng, 16)
    eng = rss3.Engine(6)
    out = rss3.bitonic_sort(eng, eng.share(v))
    assert np.array_equal(eng.open(out), np.sort(v))
    assert eng.counter.rounds == 8 * 4 * 5 // 2
