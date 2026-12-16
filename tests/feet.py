import json,re
from PIL import Image
import numpy as np
m=json.loads(re.search(r'EDGAR_FRAMES_HAND = (\{.*?\n  \});',open('/home/claude/fort/js/edgar_frames_hand.js').read(),re.S).group(1))
# boot positions relative to the base point, in scene units, per frame
for n in ['idle','talk_0','talk_1','use_1','use_2','use_3','pickup_1','pickup_3','look_1','horror_1','turn','impatient_0']:
  f=m[n];a=np.array(Image.open('/home/claude/fort/assets/edgar_hand/%s.webp'%n))[...,3]>40
  low=a[int(a.shape[0]*0.96):];cols=np.where(low.any(axis=0))[0]
  print('%-12s boots from %6.1f to %6.1f'%(n,(cols.min()-f['ax'])*f['k'],(cols.max()-f['ax'])*f['k']))
