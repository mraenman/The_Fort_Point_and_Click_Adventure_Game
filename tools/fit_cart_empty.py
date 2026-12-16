"""The Fort: fit the painted empty cart to the full cart's canvas.

art_sources/_orig/cart_empty_raw.png  the empty cart, an edit of 10_beat1_cart.png (the coffins removed)

The edit came back a little smaller and moved down, and with the shafts shorter again. This
scales and moves it onto the canvas of art_sources/cart_full.png (found by matching the wheels
and the bed), takes the long shafts from cart_full.png right of X0, and removes the faint grey
marks the edit left where the coffins were.
Writes art_sources/cart_empty_full.png. Run from the project root: python3 tools/fit_cart_empty.py
"""
import numpy as np
from PIL import Image
from scipy import ndimage

SCALE, DX, DY = 1.006, 1, 43
X0, X1 = 1590, 1630     # the join with the long shafts, the same as tools/splice_cart.py

full = Image.open('art_sources/cart_full.png').convert('RGBA')
raw = Image.open('art_sources/_orig/cart_empty_raw.png').convert('RGBA')
raw = raw.resize((round(raw.width * SCALE), round(raw.height * SCALE)), Image.LANCZOS)
canvas = Image.new('RGBA', full.size, (0, 0, 0, 0))
canvas.alpha_composite(raw.crop((0, 0, min(raw.width, full.width - DX), full.height - DY)), (DX, DY))
e = np.array(canvas).astype(float)
f = np.array(full).astype(float)

# Keep only the cart: the largest connected shape. The grey marks float free above it.
solid = ndimage.binary_dilation(e[..., 3] > 20, iterations=3)
lab, n = ndimage.label(solid)
sizes = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
e[..., 3] *= (lab == 1 + int(np.argmax(sizes)))

# The long shafts from the full cart, blended in over X0..X1.
t = np.clip((np.arange(full.width) - X0) / (X1 - X0), 0, 1)[None, :, None]
pe = np.concatenate([e[..., :3] * e[..., 3:] / 255, e[..., 3:]], -1)
pf = np.concatenate([f[..., :3] * f[..., 3:] / 255, f[..., 3:]], -1)
p = pe * (1 - t) + pf * t
out = np.zeros_like(p)
out[..., 3] = p[..., 3]
out[..., :3] = np.where(p[..., 3:] > 0, p[..., :3] * 255 / np.maximum(p[..., 3:], 1e-6), 0)
hx = slice(X0 - 30, X1 + 30)
out[:, hx, 3] = np.clip((out[:, hx, 3] - 70) * 255 / 130, 0, 255)
Image.fromarray(np.clip(out, 0, 255).astype('uint8')).save('art_sources/cart_empty_full.png')
print('cart_empty_full.png', full.size)
