# The outlaws' voices (Hank, SD, 2026-12-30): lines.json read by Kokoro 82M (Apache 2.0) on this PC, then given a throat.
#   python sfx/wave-22-voices/speak.py [a b c d] [name ...]      writes work/sfx/wave-22-voices/voice_<man>_<name>_<n>.wav (48 kHz, one channel)
# Each man is a mix of two or three of Kokoro's own voices, so he is nobody's voice: not one of its speakers as he is, and no living man's.
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
FF = 'C:/dev/ffmpeg/bin/ffmpeg.exe'; TTS = 'C:/dev/addon-refs/tts/'; OUT = 'work/sfx/wave-22-voices/'; R = 48000
LINES = json.load(open('sfx/wave-22-voices/lines.json', encoding='utf8'))
# mix: Kokoro's voices and their shares; pace; pitch: half tones; throat: how much larger (below 1) or smaller the head is; rasp 0 to 1; air: breath in it; shake: a nervous tremble
MEN = {
  'a': dict(mix={'am_michael': .45, 'bm_lewis': .55}, pace=.94, pitch=1.5, throat=.97, rasp=.75, air=.5, shake=.012),
  'b': dict(mix={'am_puck': .55, 'am_liam': .45}, pace=1.05, pitch=2.8, throat=1.06, rasp=.08, air=.25, shake=.02),
  'c': dict(mix={'am_onyx': .8, 'am_adam': .2}, pace=.86, pitch=-1.0, throat=.92, rasp=.25, air=.15, shake=0),
  'd': dict(mix={'am_fenrir': .7, 'am_eric': .3}, pace=1.03, pitch=-.5, throat=.99, rasp=.45, air=.2, shake=0),
}
# how it is said: up: half tones over his own; wide: how much the tune of the line is opened; tilt: dB more in 1.5 to 4 kHz (a raised voice is brighter); drive: how hard it is pressed; pace
HOW = {'say': dict(up=-.5, tilt=0, drive=.5, pace=.96, low=0, air=1.6), 'call': dict(up=1.5, tilt=5, drive=1.0, pace=1.0, low=-3, air=1), 'shout': dict(up=4.5, tilt=10, drive=1.7, pace=1.0, low=-8, air=.6)}

def ff(x, chain, r=R):
    p = subprocess.run([FF, '-v', 'error', '-f', 'f32le', '-ar', str(r), '-ac', '1', '-i', '-', '-af', chain, '-ar', str(R), '-ac', '1', '-f', 'f32le', '-'], input=x.astype('<f4').tobytes(), capture_output=True)
    if p.returncode: raise SystemExit(p.stderr.decode())
    return np.frombuffer(p.stdout, '<f4').astype(np.float64)

def track(x):
    """The pitch in 5 ms steps (0 where there is none), and how surely."""
    n, h = int(R * .04), int(R * .005); f = []
    win = np.hanning(n); wn = np.fft.irfft(np.abs(np.fft.rfft(win, 2 * n)) ** 2)[:n]; wn /= wn[0]; pk = np.abs(x).max()
    y = np.concatenate([np.zeros(n // 2), x, np.zeros(n)])
    for i in range(0, len(x), h):
        w = y[i:i + n]; w = w - w.mean()
        if np.abs(w).max() < .04 * pk: f.append(0); continue
        c = np.fft.irfft(np.abs(np.fft.rfft(w * win, 2 * n)) ** 2)[:n]; c = c / (c[0] + 1e-12) / (wn + 1e-3)
        lo, hi = int(R / 450), int(R / 60); j = lo + int(np.argmax(c[lo:hi])); f.append(R / j if c[j] > .45 else 0)
    f = np.array(f); g = f.copy()
    for i in range(2, len(f) - 2):                       # single leaps of an octave are the tracker's, not the man's
        m = np.median(f[i-2:i+3]); g[i] = m if f[i] and m and abs(np.log2(f[i] / m)) > .4 else f[i]
    return np.repeat(g, h)[:len(x)] if len(g) * h >= len(x) else np.pad(np.repeat(g, h), (0, len(x) - len(g) * h))

def throat(x, m, h, rng):
    """Rasp: every other beat of the cords weaker, unevenly; and breath that follows the voice."""
    f = track(x); on = np.convolve((f > 0).astype(float), np.ones(480) / 480, 'same')
    ph = np.cumsum(np.where(f > 0, f, 110) / R); n = len(x)
    slow = np.interp(np.arange(n), np.arange(0, n + 2400, 2400), rng.uniform(.45, 1, (n + 2400 - 1) // 2400 + 1)[:len(np.arange(0, n + 2400, 2400))])
    d = m['rasp'] * slow * on * (1.15 if h['drive'] > 1.5 else 1)
    sub = .5 + .5 * np.cos(np.pi * ph + .6 * np.sin(2 * np.pi * ph / 7.3)); x = x * (1 - np.clip(d, 0, .95) * .62 * sub)
    env = np.convolve(np.abs(x), np.ones(720) / 720, 'same'); no = rng.standard_normal(n)
    beat = .35 + .65 * np.clip(np.cos(2 * np.pi * ph), 0, 1)
    return x + ff(no, 'highpass=f=1400,lowpass=f=6500') * env * beat * m['air'] * h['air'] * (.35 + .9 * m['rasp'])

def last(x, text):
    """The model breathes out a hiss after the last word ("arm" is heard as "arms"): the line ends with its last sound. A t or a k keeps its click, an s stays."""
    w = ''.join(q for q in text.lower().split()[-1] if q.isalpha())
    lo = np.convolve(np.abs(ff(x, 'highpass=f=90,lowpass=f=700')), np.ones(480) / 480, 'same'); f = lo > .07 * lo.max()      # where the cords sound: the low part of the voice
    if w.endswith(('s', 'se', 'ce', 'x', 'sh')) or not f.any(): return x
    click = w.endswith(('t', 'k', 'd', 'p', 'f', 'te', 'ke', 'ck'))
    keep, out = (.12, .04) if click else (.045, .07)
    a = min(len(x), int(np.nonzero(f)[0][-1] + keep * R)); b = min(len(x), a + int(out * R)); y = x[:b].copy(); y[a:b] *= np.linspace(1, 0, b - a) ** 1.5
    # the hiss begins under the last sound: from its lowest point on, the line is taken from a copy without its top
    hi = np.convolve(np.abs(ff(y, 'highpass=f=4000')), np.ones(480) / 480, 'same'); i0 = max(0, b - int(.3 * R)); i1 = max(i0 + 1, b - int(.05 * R)); t0 = i0 + int(np.argmin(hi[i0:i1]))
    if hi[t0:].max() > 2.5 * hi[t0]:
        t0 += int((.05 if click else .0) * R); m = np.clip((np.arange(b) - t0) / (.015 * R), 0, 1); y = y * (1 - m) + ff(y, 'lowpass=f=1900,lowpass=f=1900')[:b] * m
    return y

def one(k, man, name, i, text, how):
    m, h = MEN[man], HOW[how]; rng = np.random.default_rng(sum(map(ord, man + name)) * 31 + i)
    v = sum(k.get_voice_style(q) * s for q, s in m['mix'].items())
    a, r = k.create(text, voice=v.astype(np.float32), speed=float(np.clip(m['pace'] * h['pace'], .5, 2)), lang='en-us')
    a = np.concatenate([np.zeros(r // 10), a, np.zeros(r // 5)])
    p = 2 ** ((m['pitch'] + h['up']) / 12); s = m['throat'] * (1.035 if how == 'shout' else 1)          # a shout opens the mouth: everything a little higher
    x = ff(a, f"aresample={R},rubberband=pitch={p / s:.5f}:tempo={1 / s:.5f}:formant=preserved:transients=smooth,asetrate={int(R * s)},aresample={R}", r)
    if m['shake']: t = np.arange(len(x)) / R; q = np.arange(len(x)) + m['shake'] * R / (2 * np.pi * 6.1) * np.sin(2 * np.pi * 6.1 * t + rng.uniform(0, 6)) * .12; x = np.interp(q, np.arange(len(x)), x)
    x = x / (np.abs(x).max() + 1e-9) * .7; x = throat(last(x, text), m, h, rng)
    c = 'highpass=f=95,' + (f"bass=g={h['low']}:f=260," if h['low'] else '') + (f"equalizer=f=2300:t=q:w=0.8:g={h['tilt']}," if h['tilt'] else '') + 'equalizer=f=420:t=q:w=1.2:g=-2'
    x = ff(x, c); x = x / np.abs(x).max()
    x = np.tanh(x * h['drive']) / np.tanh(h['drive'])
    x = ff(x, 'acompressor=threshold=-16dB:ratio=2:attack=8:release=140:makeup=1.5,highpass=f=95,lowpass=f=9500')
    x = x / np.abs(x).max(); e = np.convolve(np.abs(x), np.ones(240) / 240, 'same'); w = np.where(e > 10 ** (-38 / 20))[0]
    x = x[max(0, w[0] - 240):w[-1] + 1900]; x[:120] *= np.linspace(0, 1, 120); x[-1400:] *= np.linspace(1, 0, 1400) ** 1.5
    sf.write(f'{OUT}voice_{man}_{name}_{i}.wav', x / np.abs(x).max() * 10 ** (-1.5 / 20), R, subtype='PCM_16'); return len(x) / R

if __name__ == '__main__':
    ask = sys.argv[1:]; men = [q for q in ask if q in MEN] or list(MEN); names = [q for q in ask if q in LINES and q not in MEN] or [q for q in LINES if q != 'about']
    os.makedirs(OUT, exist_ok=True); k = Kokoro(TTS + 'kokoro-v1.0.onnx', TTS + 'voices-v1.0.bin')
    for man in men:
        for name in names:
            print(f'voice_{man}_{name}', ' '.join('%.2f' % one(k, man, name, i + 1, *q) for i, q in enumerate(LINES[name][man])), flush=True)
