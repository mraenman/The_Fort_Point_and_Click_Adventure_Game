"""The Fort: join the two cart fixes into one source image.

art_sources/_orig/cart_coffins6.png    the cart with six-sided coffins (same canvas as the old cart_full.png)
art_sources/_orig/cart_long_shafts.png the cart with longer shafts

The long-shaft cart is scaled and moved to match the coffin cart (found by matching the
wheels and the bed), and its shafts replace the short ones from X0 to the right.
Writes art_sources/cart_full.png. Run from the project root: python3 tools/splice_cart.py
"""
import numpy as np
from PIL import Image

SCALE, DX, DY = 1.065, 0, 20     # the long-shaft cart onto the coffin cart
X0, X1 = 1590, 1630              # the join: coffin cart left of X0, long shafts right of X1, a blend between

A = Image.open('art_sources/_orig/cart_coffins6.png').convert('RGBA')
B = Image.open('art_sources/_orig/cart_long_shafts.png').convert('RGBA')
B = B.resize((round(B.width * SCALE), round(B.height * SCALE)), Image.LANCZOS)
W = max(A.width, B.width + DX)
H = A.height
ca = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ca.alpha_composite(A, (0, 0))
cb = Image.new('RGBA', (W, H), (0, 0, 0, 0)); cb.alpha_composite(B.crop((0, 0, B.width, H - DY)), (DX, DY))
a = np.array(ca).astype(float); b = np.array(cb).astype(float)
t = np.clip((np.arange(W) - X0) / (X1 - X0), 0, 1)[None, :, None]
# Blend in premultiplied colour, so the edges stay clean.
pa = np.concatenate([a[..., :3] * a[..., 3:] / 255, a[..., 3:]], -1)
pb = np.concatenate([b[..., :3] * b[..., 3:] / 255, b[..., 3:]], -1)
p = pa * (1 - t) + pb * t
out = np.zeros_like(p)
out[..., 3] = p[..., 3]
out[..., :3] = np.where(p[..., 3:] > 0, p[..., :3] * 255 / np.maximum(p[..., 3:], 1e-6), 0)
# The long-shaft cart has a soft grey shadow under each shaft that the coffin cart does not
# have. Harden the edge right of the join, so no smudge shows there.
hx = slice(X0 - 30, None)
out[:, hx, 3] = np.clip((out[:, hx, 3] - 70) * 255 / 130, 0, 255)
img = Image.fromarray(np.clip(out, 0, 255).astype('uint8'))
img = img.crop((0, 0, img.getchannel('A').getbbox()[2] + 4, H))
img.save('art_sources/cart_full.png')
print('cart_full.png', img.size)
