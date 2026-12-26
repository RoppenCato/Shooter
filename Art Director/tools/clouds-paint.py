# Paints the game's clouds once for every hour of the day: not their colours but their shapes. Virgil, AD, 2026-12-26.
#   python tools/clouds-paint.py        writes out\look\clouds.webp (4096 x 1024) and work\light\clouds.png to look at
# A cloud is a heap of balls. For every dot the picture keeps which way the cloud's face looks there (red: right, green: up), how free it
# stands (blue: 0 at the foot and in the folds, 1 on top) and how much cloud there is (alpha). The sky's program lays the light of the hour on it.
# Rows 0 to 639: the great clouds, once round the compass, from 1 degree under the land's edge to 55 over it. Rows 640 to 1023: the far row, 0 to 16 degrees, twice round.
import numpy as np
from PIL import Image, ImageFilter
W, H1, H2 = 4096, 640, 384
S = 2  # painted twice as big, then made smaller
def field(w, h): return np.full((h * S, w * S), -1e9, np.float32), np.zeros((h * S, w * S, 2), np.float32), np.zeros((h * S, w * S), np.float32)
def ball(F, x, y, z, r, wide):  # x, y, r in dots of the big picture; y down
    Z, N, _ = F; h, w = Z.shape; y0, y1 = max(0, int(y - r)), min(h, int(y + r) + 2)
    if y0 >= y1: return
    xs = np.arange(int(x - r) - 1, int(x + r) + 2); ys = np.arange(y0, y1); X, Y = np.meshgrid(xs, ys); dx, dy = (X - x) / r, (Y - y) / r; q = dx * dx + dy * dy; ok = q < 1
    d = np.where(ok, z + np.sqrt(np.clip(1 - q, 0, 1)) * r, -1e9); xi = X % w; old = Z[Y, xi]; hit = d > old
    Z[Y[hit], xi[hit]] = d[hit]; N[Y[hit], xi[hit], 0] = dx[hit]; N[Y[hit], xi[hit], 1] = -dy[hit]
def cloud(F, R, cx, base, w, h, towers, lean=0.0):
    """A cumulus: first its outline (humps on a wide low foot), then balls packed inside it: as big as the outline lets them be, so the
    middle is a few great swellings and the rim is small ones. Laid from the back to the front, the front ones lower down."""
    n = 240; u = np.linspace(-1, 1, n); top = 0.26 * np.clip(1 - np.abs(u) ** 2.4, 0, 1) ** 0.6
    for (c, t, fat) in towers:
        q = np.clip(1 - np.abs((u - c) / (0.5 * fat * (0.62 + 0.42 * t))) ** 2.5, 0, 1) ** 0.6; top = np.maximum(top, t * q)
    for k in range(6, 46, 4): top = np.maximum(top + (0.05 / (1 + k * 0.05)) * np.sin(u * k + R.uniform(0, 6.3)) * np.clip(top * 3, 0, 1), 0.02) * (np.abs(u) < 0.985)
    X = cx + u * w * 0.5; T = top * h; hx, hy = np.concatenate([X, [X[0], X[-1]]]), np.concatenate([base - T, [base, base]])
    def room(x, y):  # how far to the outline (the foot does not count: a cloud is cut flat there)
        return np.min(np.hypot(X - x, (base - T) - y))
    balls = []; tries = 0
    while len(balls) < 230 and tries < 6000:
        tries += 1; i = R.integers(3, n - 3); v = R.uniform(0, 1) ** 0.75
        if T[i] < 2: continue
        x, y = X[i], base - T[i] * v; r = min(room(x, y), h * 0.2) * R.uniform(0.75, 1.0); 
        if r < h * 0.018: continue
        near = [1 for (a, b2, c, _) in balls if np.hypot(a - x, b2 - y) < max(c, r) * 0.62]
        if len(near) > 0: continue
        balls.append((x, y, r, room(x, y)))
    for (x, y, r, d) in balls:
        z = np.sqrt(max(d, 1) * h * 0.55) * 1.1 + (y - (base - h * 0.5)) * 0.16
        ball(F, x, y, z, r, w)
        for _ in range(int(R.integers(4, 9))):
            a = R.uniform(-0.1, 1.1) * np.pi; k = R.uniform(0.28, 0.5); d2 = R.uniform(0.62, 0.92); ball(F, x + np.cos(a) * r * d2, y - np.sin(a) * r * d2, z + r * R.uniform(0.1, 0.5), r * k, w)
    for i in range(0, n):  # the small swellings all along the rim
        for _ in range(2):
            if T[i] < h * 0.05: continue
            r = h * R.uniform(0.016, 0.05) * (0.7 + 0.6 * R.random()); j = R.uniform(-0.6, 0.4); ball(F, X[i], base - T[i] + r * (0.55 + j), h * 0.05 + R.uniform(0, 0.1) * h, r, w)
def finish(F, base_of, w, h):
    Z, N, U = F; solid = Z > -1e8; g = lambda a, r: np.asarray(Image.fromarray(a.astype(np.float32), 'F').filter(ImageFilter.GaussianBlur(r)) if False else blur(a, r))
    A = blur(solid.astype(np.float32), 1.6 * S); n = np.where(solid[..., None], N, 0); nx, ny = blur(n[..., 0], 0.8 * S), blur(n[..., 1], 0.8 * S)
    E = blur(np.where(solid, Z, 0.0), 22 * S); gy, gx = np.gradient(E); gx, gy = -gx * 0.9, gy * 0.9; k = np.sqrt(1 + gx * gx + gy * gy); nx, ny = nx * 0.4 + 0.78 * gx / k, ny * 0.4 + 0.78 * gy / k; depth = np.where(solid, Z, np.nan); m = np.nanmin(depth) if solid.any() else 0; D = np.where(solid, Z, m); mean = blur(D, 9 * S) ; fold = np.clip(0.5 + (D - mean) / (16 * S), 0, 1)
    free = np.clip(U * (0.72 + 0.28 * blur(fold, 1.0 * S)), 0, 1)
    P = np.stack([nx * 0.5 + 0.5, ny * 0.5 + 0.5, free, A], -1); P = P.reshape(h, S, w, S, 4).mean((1, 3)); return P
def blur(a, r):
    k = int(r * 3) + 1; x = np.arange(-k, k + 1); g = np.exp(-x * x / (2 * r * r)); g /= g.sum(); b = np.concatenate([a[:, -k:], a, a[:, :k]], 1)
    b = np.apply_along_axis(lambda v: np.convolve(v, g, 'valid'), 1, b) if False else sum(g[i] * b[:, i:i + a.shape[1]] for i in range(2 * k + 1)); c = np.pad(b, ((k, k), (0, 0)), 'edge'); return sum(g[i] * c[i:i + a.shape[0]] for i in range(2 * k + 1)).astype(np.float32)
def sheet(w, h, el0, el1, clouds, seed):
    """clouds: [azimuth, foot in degrees, wide, high, towers [(place -1 to 1, how high of 1, how fat)]]"""
    F = field(w, h); dx, dy = w * S / 360, h * S / (el1 - el0); R = np.random.default_rng(seed); Y = np.arange(h * S)[:, None]
    for (az, foot, wd, hd, tw) in clouds:
        G = field(w, h); base = h * S - (foot - el0) * dy; asp = dy / dx  # painted with round balls, then as wide as the compass wants
        cloud(G, R, az * dx, base, wd * dx, hd * dy, tw, R.uniform(-1, 1)); cut = Y < base; ok = (G[0] > -1e8) & cut
        up = np.clip((base - Y) / (hd * dy * 0.62), 0, 1) * np.ones((1, w * S)); F[0][ok] = G[0][ok]; F[1][ok] = G[1][ok]; F[2][ok] = up[ok]
    return finish(F, None, w, h)
# The great ones: one tower that rules the sky in the north, where the first street looks, and lesser ones with sky between them.
big = [[352, 5.0, 62, 34, [(-0.12, 1.0, 1.0), (0.42, 0.66, 0.95), (-0.62, 0.5, 0.85), (0.8, 0.42, 0.7)]],
       [47, 6.5, 30, 15, [(0.1, 1.0, 1.1), (-0.5, 0.6, 0.9)]], [96, 7, 44, 24, [(0.2, 1.0, 1.0), (-0.45, 0.72, 1.0), (0.72, 0.5, 0.8)]],
       [150, 6, 26, 12, [(-0.2, 1.0, 1.1), (0.5, 0.6, 1.0)]], [196, 8, 42, 25, [(-0.25, 1.0, 1.05), (0.35, 0.74, 0.9)]],
       [246, 5.5, 24, 9, [(0.0, 1.0, 1.2)]], [292, 6, 40, 20, [(0.25, 1.0, 1.0), (-0.4, 0.7, 1.0)]], [70, 26, 12, 4.2, [(0, 1, 1.2)]], [222, 33, 13, 4.4, [(0.1, 1, 1.2)]], [320, 36, 10, 3.4, [(0, 1, 1.2)]]]
R = np.random.default_rng(5); far = []; az = 0
while az < 356: w = R.uniform(9, 24); far.append([az + w / 2, R.uniform(1.8, 3.2), w, R.uniform(3.0, 6.5) * min(1, w / 14), [(R.uniform(-0.4, 0.1), 1, 1.15), (R.uniform(0.2, 0.6), R.uniform(0.5, 0.8), 1.1), (R.uniform(-0.75, -0.4), R.uniform(0.3, 0.6), 1.0)]]); az += w * R.uniform(0.85, 1.5)
A = sheet(W, H1, -1, 55, big, 23); B = sheet(W, H2, 0, 16, far, 31); P = np.concatenate([A, B], 0)
im = Image.fromarray((np.clip(P, 0, 1) * 255 + 0.5).astype(np.uint8), 'RGBA'); im.save('out/look/clouds.webp', quality=82, alpha_quality=90, method=6, exact=True)
# to look at: cream and blue, the sun from the right
nx, ny, fr, al = [P[..., i] for i in range(4)]; l = np.clip(((nx - 0.5) * 1.5 + (ny - 0.5) * 1.1) * 0.9 + 0.35, 0, 1) * np.clip(fr * 1.6, 0, 1); C = np.array([63, 111, 134]) * (1 - l[..., None]) + np.array([255, 241, 208]) * l[..., None]; a = np.clip((al - 0.35) / 0.3, 0, 1)[..., None] * np.clip(fr / 0.2, 0, 1)[..., None]
Image.fromarray((C * a + np.array([1, 95, 119]) * (1 - a)).astype(np.uint8)).save('work/light/clouds.png')
