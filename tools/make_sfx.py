"""The Fort: make every sound effect from noise, tones and filters.

The list and the method for each sound are in the sound doc ("The Fort: sound"). Each sound
is one function below. Change a number in a function and run the script again: the new file
replaces the old one.

Writes assets/sound/sfx/<name>.ogg (mono, 44.1 kHz, OGG Vorbis through ffmpeg).
Run from the project root: python3 tools/make_sfx.py [name ...]   (no names: all of them)
"""
import os
import subprocess
import sys
import tempfile
import wave

import numpy as np
from scipy import signal

SR = 44100
OUT = 'assets/sound/sfx'
PEAK = 10 ** (-3 / 20)          # -3 dB
rng = np.random.default_rng(7)  # fixed seed: the same sounds on every run


# ---------- Building blocks ----------

def t(sec):
    return np.arange(int(sec * SR)) / SR


def white(sec):
    return rng.standard_normal(int(sec * SR))


def pink(sec):
    n = int(sec * SR)
    f = np.fft.rfft(rng.standard_normal(n))
    k = np.arange(len(f)); k[0] = 1
    x = np.fft.irfft(f / np.sqrt(k), n)
    return x / np.max(np.abs(x))


def brown(sec):
    x = np.cumsum(rng.standard_normal(int(sec * SR)))
    x = signal.sosfilt(signal.butter(1, 20, 'hp', fs=SR, output='sos'), x)
    return x / np.max(np.abs(x))


def bp(x, lo, hi, order=2):
    return signal.sosfilt(signal.butter(order, [lo, hi], 'bandpass', fs=SR, output='sos'), x)


def lp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, 'lowpass', fs=SR, output='sos'), x)


def hp(x, f, order=2):
    return signal.sosfilt(signal.butter(order, f, 'highpass', fs=SR, output='sos'), x)


def decay(sec, tau, attack=0.002):
    tt = t(sec)
    e = np.exp(-tt / tau)
    a = int(attack * SR)
    if a > 0:
        e[:a] *= np.linspace(0, 1, a)
    return e


def swell(sec, peak_at=0.5):
    """Rises to 1 at peak_at (a fraction of the length), then falls to 0."""
    n = int(sec * SR)
    p = max(1, int(n * peak_at))
    return np.concatenate([np.linspace(0, 1, p) ** 2, np.linspace(1, 0, n - p) ** 1.5])


def sine(freq, sec, phase=0.0):
    """freq: a number, or an array the length of the sound (a glide)."""
    n = int(sec * SR)
    f = np.full(n, float(freq)) if np.isscalar(freq) else np.asarray(freq, float)[:n]
    return np.sin(2 * np.pi * np.cumsum(f) / SR + phase)


def glide(f0, f1, sec, curve=1.0):
    return f0 + (f1 - f0) * np.linspace(0, 1, int(sec * SR)) ** curve


def place(total, *parts):
    """Mix (start_sec, sound) pairs into one buffer of total seconds."""
    out = np.zeros(int(total * SR))
    for start, x in parts:
        i = int(start * SR)
        j = min(len(out), i + len(x))
        out[i:j] += x[:j - i]
    return out


def mix(*xs):
    """Add sounds of different lengths, all from the start."""
    n = max(len(x) for x in xs)
    out = np.zeros(n)
    for x in xs:
        out[:len(x)] += x
    return out


def reverb(x, t60=1.2, wet=0.35, tone=3000):
    """A made-up room: exponentially decaying noise as the impulse response."""
    n = int(t60 * SR)
    ir = rng.standard_normal(n) * np.exp(-6.9 * np.arange(n) / n)
    ir = lp(ir, tone)
    ir /= np.sqrt(np.sum(ir ** 2))
    y = signal.fftconvolve(x, ir)
    dry = np.concatenate([x, np.zeros(len(y) - len(x))])
    return dry * (1 - wet) + y * wet * 0.6


def loopify(x, fade=1.0):
    """Crossfade the end into the start, so the sound loops with no click."""
    f = int(fade * SR)
    head, body, tail = x[:f], x[f:-f], x[-f:]
    ramp = np.linspace(0, 1, f)
    return np.concatenate([body, tail * (1 - ramp) + head * ramp])


def wood_knock(freq=160, sec=0.15, bright=0.5):
    body = sine(freq, sec) * decay(sec, 0.03)
    body += 0.5 * sine(freq * 2.3, sec) * decay(sec, 0.015)
    click = bp(white(sec), 1500, 6000) * decay(sec, 0.004) * bright
    return body + click


def metal_hit(base=600, sec=0.4, ratios=(1.0, 2.76, 5.4), tau=0.08):
    x = sum(sine(base * r, sec) * decay(sec, tau / (1 + i * 0.6)) / (1 + i) for i, r in enumerate(ratios))
    return x + 0.3 * hp(white(sec), 3000) * decay(sec, 0.003)


def creak(f0=300, f1=180, sec=0.8, q=8):
    jitter = 1 + 0.08 * lp(rng.standard_normal(int(sec * SR)), 30) * 20
    f = glide(f0, f1, sec) * jitter
    saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    pulses = (np.sin(2 * np.pi * np.cumsum(f / 6) / SR) > 0.7).astype(float)   # stick-slip
    x = saw * (0.4 + 0.6 * lp(pulses, 200))
    return bp(x, 400, 2400) * swell(sec, 0.3)


def bell(base=440, sec=3.0, tau=1.2):
    """A cast bell: partials at the classic ratios, the high ones dying first."""
    ratios = [0.5, 1.0, 1.19, 1.5, 2.0, 2.5, 2.67, 3.0, 4.0]
    amps = [0.6, 1.0, 0.7, 0.5, 0.5, 0.25, 0.25, 0.2, 0.12]
    x = sum(a * sine(base * r * (1 + rng.uniform(-0.003, 0.003)), sec) * decay(sec, tau / (0.6 + r * 0.5))
            for r, a in zip(ratios, amps))
    return x + 0.4 * metal_hit(base * 3, sec, tau=0.02)


def rustle(sec, lo=800, hi=5000):
    x = bp(pink(sec) + 0.3 * white(sec), lo, hi)
    grains = lp(np.abs(rng.standard_normal(int(sec * SR))) ** 3, 40)
    return x * (grains / grains.max()) * swell(sec, 0.4)


def thump(freq=80, sec=0.3, tau=0.06):
    return sine(glide(freq * 1.6, freq, sec, 0.3), sec) * decay(sec, tau) + 0.3 * lp(white(sec), 400) * decay(sec, 0.02)


# ---------- Edgar ----------

def edgar_step_mud(v):
    sec = 0.25
    hit = bp(white(sec), 200, 900) * decay(sec, 0.035) * (0.8 + 0.1 * v)
    suck_band = bp(white(sec), 500 + 60 * v, 1600) * swell(sec, 0.7) * 0.35
    return lp(hit + suck_band + 0.4 * thump(70 + 6 * v, sec, 0.03), 2500)


def edgar_step_wood(v):
    return mix(wood_knock(140 + 12 * v, 0.15, 0.6), 0.2 * rustle(0.15, 200, 1200))


def edgar_step_stone(v):
    sec = 0.12
    return hp(white(sec), 1500) * decay(sec, 0.006) * 0.6 + thump(90 + 5 * v, sec, 0.02) * 0.8 + 0.2 * bp(white(sec), 600, 2000) * decay(sec, 0.02)


def edgar_kneel():
    return place(0.6, (0, rustle(0.4, 400, 3000)), (0.3, thump(80, 0.3, 0.05) * 1.2))


def edgar_take():
    return rustle(0.3, 600, 4000)


def edgar_paper():
    sec = 0.5
    n = int(sec * SR)
    clicks = np.zeros(n)
    for i in rng.integers(0, n - 200, 70):
        clicks[i:i + 120] += rng.standard_normal(120) * np.exp(-np.arange(120) / 25)
    return bp(clicks, 2000, 6000) * swell(sec, 0.5) + 0.2 * rustle(sec, 1500, 6000)


def edgar_pen():
    sec = 1.2
    strokes = (np.sin(2 * np.pi * np.cumsum(glide(7, 11, sec)) / SR) > -0.2).astype(float)
    strokes = lp(strokes, 60)
    return hp(white(sec), 3000) * strokes * swell(sec, 0.15) * 0.5


def edgar_breath():
    sec = 8.0
    phase = np.sin(2 * np.pi * t(sec) / 4.0)           # one breath every 4 seconds
    inhale = np.clip(phase, 0, None) ** 1.5
    exhale = np.clip(-phase, 0, None) ** 1.5
    rubber = bp(white(sec), 300, 520, order=3)
    hiss = bp(white(sec), 1200, 3500)
    return loopify(np.concatenate([(rubber * 0.9 + hiss * 0.25) * (inhale * 0.6 + exhale), np.zeros(SR)]), 1.0)


# ---------- The world ----------

def world_wind():
    sec = 21.0
    x = pink(sec)
    centre = 400 + 250 * np.sin(2 * np.pi * t(sec) * 0.06) + 100 * np.sin(2 * np.pi * t(sec) * 0.17)
    # A slowly moving band: two fixed bands crossfaded by the drifting centre.
    lo, hi = bp(x, 150, 450), bp(x, 400, 900)
    mix = (centre - 150) / 500
    gust = 0.6 + 0.4 * lp(rng.standard_normal(len(x)), 0.3) * 60
    return loopify((lo * (1 - mix) + hi * mix) * np.clip(gust, 0.2, 1.3), 1.0)


def world_ossuary():
    sec = 21.0
    x = lp(brown(sec), 200) + 0.04 * sine(55, sec) + 0.02 * sine(110.5, sec)
    n = len(x)
    for i in rng.integers(0, n - 2000, 14):
        x[i:i + 600] += 0.15 * hp(rng.standard_normal(600), 2500) * np.exp(-np.arange(600) / 80)
    return loopify(x, 1.0)


def world_flame():
    sec = 11.0
    flutter = 0.7 + 0.3 * lp(rng.standard_normal(int(sec * SR)), 6) * 15
    return loopify(lp(brown(sec), 900) * np.clip(flutter, 0.3, 1.2) + 0.05 * bp(white(sec), 2000, 5000) * np.clip(flutter - 0.8, 0, 1), 1.0)


def world_pyre():
    sec = 16.0
    n = int(sec * SR)
    roar = lp(brown(sec), 300) * 0.8
    crack = np.zeros(n)
    for i in rng.integers(0, n - 3000, 220):
        ln = int(rng.integers(200, 2500))
        crack[i:i + ln] += rng.uniform(0.2, 1) * rng.standard_normal(ln) * np.exp(-np.arange(ln) / (ln / 6))
    return loopify(roar + 0.5 * hp(crack, 900), 1.0)


def world_rain():
    sec = 21.0
    n = int(sec * SR)
    drops = np.zeros(n)
    for i in rng.integers(0, n - 400, 9000):
        drops[i:i + 300] += rng.uniform(0.1, 1) * np.exp(-np.arange(300) / 30) * np.sin(np.arange(300) * rng.uniform(0.2, 0.6))
    return loopify(hp(drops, 800) * 0.6 + 0.35 * bp(pink(sec), 1000, 8000), 1.0)


def world_postern():
    return place(1.5, (0, creak(300, 180, 1.1)), (1.05, metal_hit(520, 0.45)))


def world_bolt():
    return mix(metal_hit(600, 0.4), 0.4 * thump(120, 0.4, 0.03))


def world_trapdoor():
    return place(1.2, (0, creak(260, 200, 0.7)), (0.75, mix(wood_knock(90, 0.4, 0.3) * 1.5, thump(60, 0.4, 0.08))))


def world_floor_break():
    snaps = [(0.0 + 0.09 * i, mix(hp(white(0.08), 800) * decay(0.08, 0.01) * 1.3, wood_knock(200 + 40 * i, 0.12, 1))) for i in range(3)]
    fall = (0.35, thump(55, 0.6, 0.12) * 1.6 + lp(white(0.6), 300) * decay(0.6, 0.1))
    n = int(1.2 * SR)
    rattle = np.zeros(n)
    for i in rng.integers(0, n - 800, 160):
        rattle[i:i + 500] += rng.uniform(0.2, 1) * np.sin(np.arange(500) * rng.uniform(0.3, 0.9)) * np.exp(-np.arange(500) / 60)
    rattle *= np.linspace(1, 0, n) ** 1.5
    return place(2.0, *snaps, fall, (0.45, rattle * 0.5))


def world_lid():
    sec = 0.7
    scrape = bp(white(sec), 300, 1200) * lp(np.abs(rng.standard_normal(int(sec * SR))), 25) * 6 * swell(sec, 0.5)
    return place(1.0, (0, scrape * 0.5), (0.65, mix(wood_knock(110, 0.35, 0.4) * 1.3, thump(70, 0.35, 0.05))))


def world_nail():
    hits = []
    for i, start in enumerate([0, 0.45, 1.0]):
        hits.append((start, mix(metal_hit(1800 + 100 * i, 0.3, tau=0.03) * 0.6, wood_knock(150, 0.25, 0.3))))
    return place(1.5, *hits)


def world_cart():
    sec = 6.0
    rumble = lp(brown(sec), 150) * 1.2
    clacks = [(1.5 * k + 0.2, mix(creak(420, 380, 0.35) * 0.4, wood_knock(110, 0.2, 0.2) * 0.5)) for k in range(4)]
    return loopify(np.concatenate([place(sec, (0, rumble), *clacks), lp(brown(1.0), 150) * 1.2]), 1.0)


def world_horse_snort():
    sec = 0.8
    breath = white(sec) * swell(sec, 0.15)
    f = bp(breath, 250, 450) + 0.6 * bp(breath, 1000, 1500)
    flutter = 1 + 0.5 * np.sin(2 * np.pi * 28 * t(sec))
    return f * flutter


def world_horse_stamp():
    return mix(edgar_step_mud(2) * 1.2, thump(65, 0.25, 0.04))


def world_wolf():
    sec = 2.5
    f = 80 + 10 * lp(rng.standard_normal(int(sec * SR)), 8) * 20
    saw = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR)
    throat = bp(saw, 150, 700) + 0.5 * bp(saw, 900, 1400)
    rumble = 0.6 + 0.4 * np.sin(2 * np.pi * 9 * t(sec) + lp(rng.standard_normal(int(sec * SR)), 4) * 40)
    return throat * rumble * swell(sec, 0.35) + 0.2 * bp(white(sec), 300, 900) * swell(sec, 0.35)


def world_thing():
    clicks = []
    for k, start in enumerate([0.0, 0.35, 0.55, 0.95, 1.2]):
        c = bp(white(0.06), 700, 3000) * decay(0.06, 0.008) + 0.5 * sine(240 + 40 * k, 0.06) * decay(0.06, 0.01)
        clicks.append((start, c * 0.8))
    sec = 1.8
    breath = bp(white(sec), 300, 1400) * swell(sec, 0.85) * 0.7 + 0.15 * sine(glide(90, 70, sec), sec) * swell(sec, 0.85)
    return place(3.2, *clicks, (1.35, breath))


def world_rat():
    parts = []
    for k, start in enumerate([0, 0.12, 0.3]):
        sec = 0.09
        parts.append((start, sine(glide(3200 + 400 * k, 4800, sec, 0.5), sec) * swell(sec, 0.3) * 0.5))
    for start in rng.uniform(0.35, 0.75, 12):
        parts.append((start, hp(white(0.01), 4000) * decay(0.01, 0.002) * 0.4))
    return place(0.8, *parts)


def world_bell_alarm():
    sec = 6.3
    strikes = [(0.7 * k, bell(440, 3.5, 1.4)) for k in range(9)]
    return loopify(place(sec + 1.0, *strikes), 0.3)


def world_bell_hand():
    return bell(1100, 1.5, 0.5) * 0.8


def world_lamp_lit():
    strike = hp(white(0.08), 2500) * decay(0.08, 0.02)
    hiss = bp(white(0.4), 2000, 7000) * decay(0.4, 0.12) * 0.4
    whoomp = lp(white(0.6), 300) * swell(0.6, 0.3) * 0.8 + 0.4 * sine(glide(60, 45, 0.6), 0.6) * swell(0.6, 0.3)
    return place(1.2, (0, strike), (0.03, hiss), (0.35, whoomp))


def world_lamp_out():
    clink = metal_hit(3100, 0.3, ratios=(1.0, 2.4, 4.1), tau=0.05) * 0.5
    clatter = [(0.08 + 0.07 * k, metal_hit(900 + 140 * k, 0.15, tau=0.02) * 0.4) for k in range(4)]
    hiss = bp(white(0.6), 1500, 5000) * np.linspace(1, 0, int(0.6 * SR)) ** 2 * 0.25
    return place(1.0, (0, clink), *clatter, (0.4, hiss))


def world_knock():
    return place(1.0, *[(0.28 * k, wood_knock(120, 0.2, 0.5) * 1.4) for k in range(3)])


# ---------- People and weapons ----------

def arms_shot():
    crack = hp(white(0.05), 2000) * decay(0.05, 0.008, attack=0.0005) * 1.6
    boom = mix(sine(glide(90, 40, 0.6, 0.4), 0.6) * decay(0.6, 0.12) * 1.4, lp(white(0.4), 500) * decay(0.4, 0.06))
    dry = place(0.6, (0, crack), (0, boom))
    return reverb(dry, 2.0, 0.55, 2500)[:int(2.5 * SR)]


def arms_shot_far():
    x = lp(arms_shot(), 1500) * 0.5
    return reverb(np.concatenate([x, np.zeros(SR // 2)]), 2.6, 0.7, 1200)[:int(3 * SR)]


def arms_bolt():
    slide = bp(white(0.2), 1500, 5000) * swell(0.2, 0.5) * 0.3
    return place(0.8, (0, metal_hit(1400, 0.2, tau=0.025)), (0.15, slide), (0.42, metal_hit(1100, 0.3, tau=0.03) * 1.2))


def arms_whistle():
    sec = 1.2
    f = 2800 + 120 * np.sin(2 * np.pi * 30 * t(sec))
    env = np.clip(swell(sec, 0.1) * 3, 0, 1)
    return (sine(f, sec) * 0.6 + bp(white(sec), 2400, 3400) * 0.25) * env


def arms_irons():
    hits = [(s, metal_hit(rng.uniform(1500, 4200), 0.15, ratios=(1.0, 2.3, 3.9), tau=0.02) * rng.uniform(0.3, 0.8))
            for s in np.sort(rng.uniform(0, 1.2, 22))]
    return place(1.5, *hits)


# ---------- The voice and the Procedure ----------

def voice_use():
    pre = (white(1.0) * np.linspace(0, 1, SR) ** 3)
    pre = bp(pre, 200, 3000) * 0.5
    drop = sine(glide(60, 25, 2.0, 0.6), 2.0) * decay(2.0, 0.9, attack=0.01) * 1.5
    ring = lp(brown(2.0), 400) * sine(37, 2.0) * decay(2.0, 0.7) * 1.2
    return place(3.0, (0, pre), (1.0, drop), (1.0, ring))


def proc_start():
    drum = mix(thump(55, 1.0, 0.25) * 1.5, lp(white(1.0), 200) * decay(1.0, 0.15))
    sec = 2.0
    cluster = sum(sine(f, sec) for f in (110, 116.5, 155.6, 164.8)) * swell(sec, 0.8) * 0.25
    return place(2.0, (0, drum), (0, cluster))


def proc_step():
    return mix(wood_knock(700, 0.12, 0.8) * 0.7, thump(90, 0.3, 0.04) * 0.5)


def proc_heart():
    one = thump(55, 0.25, 0.06) * 1.2
    beat = place(1.0, (0, one), (0.28, one * 0.7))
    return lp(beat, 400)


def proc_window():
    sec = 1.5
    return sum(sine(f, sec) * 0.15 for f in (2093, 2637, 3136, 3951)) * swell(sec, 0.7) + 0.05 * hp(white(sec), 6000) * swell(sec, 0.7)


def proc_escape():
    sec = 1.0
    x = white(sec)
    lo, hi = bp(x, 200, 800), bp(x, 1500, 5000)
    mix = np.linspace(1, 0, len(x))
    return (hi * mix + lo * (1 - mix)) * swell(sec, 0.25)


# ---------- Interface ----------

def ui_click():
    return wood_knock(900, 0.03, 0.3) * 0.6


def ui_bag():
    return rustle(0.2, 300, 2500)


def ui_gain():
    return place(0.4, (0, sine(880, 0.25) * decay(0.25, 0.08) * 0.4), (0.09, sine(1320, 0.3) * decay(0.3, 0.1) * 0.4))


def ui_ledger():
    return place(0.6, (0, edgar_pen()[:int(0.35 * SR)]), (0.3, edgar_paper()[:int(0.3 * SR)] * 0.7))


def ui_warning():
    sec = 1.0
    drone = (sine(73.4, sec) + 0.6 * sine(77.8, sec) + 0.3 * sine(146.8, sec)) * swell(sec, 0.8)
    return lp(drone, 600) * 0.6


def ui_death():
    sec = 3.0
    toll = bell(196, sec, 1.4) * 0.7
    drone = (sine(49, sec) + 0.5 * sine(73.5, sec)) * swell(sec, 0.3) * 0.3
    return toll + drone


# ---------- The list ----------

SOUNDS = {}
for v in range(1, 5):
    SOUNDS['edgar_step_mud_%d' % v] = (lambda v=v: edgar_step_mud(v))
    SOUNDS['edgar_step_wood_%d' % v] = (lambda v=v: edgar_step_wood(v))
    SOUNDS['edgar_step_stone_%d' % v] = (lambda v=v: edgar_step_stone(v))
for fn in [edgar_kneel, edgar_take, edgar_paper, edgar_pen, edgar_breath,
           world_wind, world_ossuary, world_flame, world_pyre, world_rain, world_postern, world_bolt,
           world_trapdoor, world_floor_break, world_lid, world_nail, world_cart, world_horse_snort,
           world_horse_stamp, world_wolf, world_thing, world_rat, world_bell_alarm, world_bell_hand,
           world_lamp_lit, world_lamp_out, world_knock,
           arms_shot, arms_shot_far, arms_bolt, arms_whistle, arms_irons,
           voice_use, proc_start, proc_step, proc_heart, proc_window, proc_escape,
           ui_click, ui_bag, ui_gain, ui_ledger, ui_warning, ui_death]:
    SOUNDS[fn.__name__] = fn

# Loops are written at the peak level of an effect, but quieter in the mix (js/sound.js).
QUIET = {'world_wind': 0.6, 'world_ossuary': 0.7, 'world_flame': 0.6, 'world_pyre': 0.8, 'world_rain': 0.6,
         'world_cart': 0.8, 'edgar_breath': 0.7, 'proc_heart': 0.9, 'ui_click': 0.5,
         'arms_shot_far': 0.4}


def write(name, x):
    x = np.asarray(x, float)
    # A 3 ms fade at each end of one-shot sounds, so none clicks.
    f = int(0.003 * SR)
    x[:f] *= np.linspace(0, 1, f)
    x[-f:] *= np.linspace(1, 0, f)
    x = x / (np.max(np.abs(x)) + 1e-9) * PEAK * QUIET.get(name, 1.0)
    pcm = (x * 32767).astype('<i2')
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
        path = tmp.name
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    out = os.path.join(OUT, name + '.ogg')
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', path, '-c:a', 'libvorbis', '-q:a', '4', out], check=True)
    os.remove(path)
    return out, len(x) / SR


def main():
    os.makedirs(OUT, exist_ok=True)
    names = sys.argv[1:] or list(SOUNDS)
    for name in names:
        out, sec = write(name, SOUNDS[name]())
        print('%-24s %5.2f s  %s' % (name, sec, out))


main()
