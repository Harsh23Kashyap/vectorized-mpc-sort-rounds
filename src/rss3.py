"""Pure-Python model of 3-party replicated boolean sharing (ABY3 style) over 64-bit words.

Separately implemented local validation of CryptDough Section 5.2 and 5.3. The comparison
circuit mirrors the log-depth `compare` in CryptDough include/core/protocols/interface/
protocol_circuits.h (commit d7bb01dd) for unsigned shares: `bit_same` (6 AND levels for 64
bits), one AND with the left operand, then a local bit parity. CryptDough shifts with sign
fill and corrects the top bit with one extra OR on packed sign bits for signed shares; this
model shifts ones in at the top instead, so it has no sign step. Each AND is one round in which
every party sends one 64-bit word per element to one neighbour, as in replicated_3pc.h and_b.
"""
import numpy as np

WORD_BITS = 64
LOG_WORD_BITS = 6
WORD_BYTES = 8
U64 = np.uint64


class Counter:
    """Counts communication rounds and bytes sent, summed over the three parties."""

    def __init__(self):
        self.rounds = 0
        self.bytes = 0

    def exchange(self, n_words):
        self.rounds += 1
        self.bytes += 3 * n_words * WORD_BYTES


class Shared:
    """x = s[0] ^ s[1] ^ s[2]; party i holds (s[i], s[i+1 mod 3])."""

    def __init__(self, s):
        self.s = [np.asarray(a, dtype=U64) for a in s]

    def __len__(self):
        return len(self.s[0])

    def __xor__(self, other):
        return Shared([a ^ b for a, b in zip(self.s, other.s)])

    def take(self, idx):
        return Shared([a[idx] for a in self.s])

    def put(self, idx, value):
        for a, b in zip(self.s, value.s):
            a[idx] = b


class Engine:
    def __init__(self, seed):
        self.rng = np.random.default_rng(seed)
        self.counter = Counter()

    def _rand(self, n):
        return self.rng.integers(0, 2**64, size=n, dtype=U64, endpoint=False)

    def share(self, x):
        x = np.asarray(x, dtype=U64)
        a, b = self._rand(len(x)), self._rand(len(x))
        return Shared([a, b, x ^ a ^ b])

    @staticmethod
    def open(v):
        return v.s[0] ^ v.s[1] ^ v.s[2]

    def and_(self, x, y):
        n = len(x)
        r0, r1 = self._rand(n), self._rand(n)
        zero = [r0, r1, r0 ^ r1]
        z = [(x.s[i] & y.s[i]) ^ (x.s[i] & y.s[(i + 1) % 3]) ^ (x.s[(i + 1) % 3] & y.s[i]) ^ zero[i]
             for i in range(3)]
        self.counter.exchange(n)
        return Shared(z)

    @staticmethod
    def invert(x):
        return Shared([~x.s[0], x.s[1], x.s[2]])

    @staticmethod
    def shr_fill1(x, k):
        """Right shift with ones shifted in at the top: a public constant XORed onto share 0."""
        fill = U64(((1 << k) - 1) << (WORD_BITS - k)) if k else U64(0)
        return Shared([(x.s[0] >> U64(k)) ^ fill, x.s[1] >> U64(k), x.s[2] >> U64(k)])

    @staticmethod
    def parity(x):
        out = []
        for a in x.s:
            p = a.copy()
            for k in (32, 16, 8, 4, 2, 1):
                p ^= p >> U64(k)
            out.append(p & U64(1))
        return Shared(out)

    @staticmethod
    def extend_bit(b):
        return Shared([(U64(0) - (a & U64(1))).astype(U64) for a in b.s])

    def greater(self, x, y):
        """Shares of the bit (x > y) for unsigned 64-bit x, y."""
        same = self.invert(x ^ y)
        for level in range(LOG_WORD_BITS):
            same = self.and_(same, self.shr_fill1(same, 1 << level))
        edge = self.shr_fill1(same, 1) ^ same
        return self.parity(self.and_(edge, x))

    def cmp_swp(self, a, b):
        """Returns (min, max) element-wise; one compare plus one AND for the masked swap."""
        c = self.extend_bit(self.greater(a, b))
        d = self.and_(c, a ^ b)
        return a ^ d, b ^ d


def cmp_swp_elementwise(eng, a, b):
    """Listing 1: one cmp-swp call per element pair."""
    lo, hi = Shared([x.copy() for x in a.s]), Shared([x.copy() for x in b.s])
    for i in range(len(a)):
        l1, h1 = eng.cmp_swp(a.take([i]), b.take([i]))
        lo.put([i], l1)
        hi.put([i], h1)
    return lo, hi


def cmp_swp_vectorized(eng, a, b):
    """Listing 2: one cmp-swp call over the whole vectors."""
    return eng.cmp_swp(a, b)


class VirtualVector:
    """W[i] = V[f(i)] with f built from offset, step and limit (limit exclusive), no copies of V."""

    def __init__(self, base, start=0, stride=1, stop=None):
        self.base = base
        self.start, self.stride = start, stride
        self.stop = len(base) if stop is None else stop

    def offset(self, k):
        return VirtualVector(self.base, self.start + k * self.stride, self.stride, self.stop)

    def step(self, k):
        return VirtualVector(self.base, self.start, self.stride * k, self.stop)

    def limit(self, k):
        return VirtualVector(self.base, self.start, self.stride, min(self.stop, self.start + k * self.stride))

    def indices(self):
        return np.arange(self.start, self.stop, self.stride)



def cmp_swp_virtual(eng, w1, w2, threads=1):
    """cmp-swp(w1, w2) written back into the shared base vector in place.

    With threads > 1 the index pairs are split into contiguous chunks, one per mini-cluster,
    as in the paper's virtual-vector figure. Mini-clusters run one after another here; the
    round count reported is the per-mini-cluster count (they would run concurrently).
    """
    base = w1.base
    pairs1, pairs2 = np.array_split(w1.indices(), threads), np.array_split(w2.indices(), threads)
    per_cluster = []
    for i1, i2 in zip(pairs1, pairs2):
        before = eng.counter.rounds
        lo, hi = eng.cmp_swp(base.take(i1), base.take(i2))
        base.put(i1, lo)
        base.put(i2, hi)
        per_cluster.append(eng.counter.rounds - before)
    return per_cluster


def bitonic_sort(eng, v, vectorized=True):
    """Ascending bitonic sort of a shared vector of length 2^k, in place, via virtual vectors.

    Each (stage, sub-stage) is one vectorized cmp-swp over n/2 pairs. The direction of each
    pair is fixed by the public index, so descending pairs swap the roles of lo and hi.
    """
    n = len(v)
    assert n & (n - 1) == 0
    size = 2
    while size <= n:
        stride = size // 2
        while stride >= 1:
            i = np.arange(n)
            partner = i ^ stride
            sel = partner > i
            lo_idx, hi_idx = i[sel], partner[sel]
            asc = (lo_idx & size) == 0
            left = np.where(asc, lo_idx, hi_idx)
            right = np.where(asc, hi_idx, lo_idx)
            a, b = v.take(left), v.take(right)
            if vectorized:
                mn, mx = cmp_swp_vectorized(eng, a, b)
            else:
                mn, mx = cmp_swp_elementwise(eng, a, b)
            v.put(left, mn)
            v.put(right, mx)
            stride //= 2
        size *= 2
    return v
