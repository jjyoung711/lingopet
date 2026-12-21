"""Split an RGBA sheet into a color-bled RGB (for the upscaler) and save the original as PNG.
Usage: python prep_sheet.py <in.webp> <out_dir> <name>
"""
import sys, os
import numpy as np
from PIL import Image
from scipy import ndimage

src, out, name = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
im = Image.open(src).convert('RGBA')
a = np.asarray(im)
valid = a[..., 3] > 8
idx = ndimage.distance_transform_edt(~valid, return_distances=False, return_indices=True)
Image.fromarray(a[..., :3][idx[0], idx[1]]).save(os.path.join(out, name + '_rgb_bled.png'))
im.save(os.path.join(out, name + '_orig.png'))
print(im.size)
