"""stage 9: turn sheet [idle, idle, mid] from ORIGINAL art only: the mid pose is an existing clip cell of the same pet
(head turned the other way), so identity is exact. No generation. Same layout as the young turn sheets
(1024 cells, the 512 room cell drawn at 768 from 128).
Usage: python turn_sheet_orig.py <trial_root> <pet> <clip_cell> <out_webp>"""
import sys, os
from PIL import Image
T, PET, CC, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; assert not os.path.exists(OUT), 'never overwrite'
idle = Image.open(f'{T}/pets/{PET}.webp').convert('RGBA'); idle = idle.crop((0, 0, idle.width // 3, idle.width // 3)).resize((512, 512), Image.LANCZOS)
cl = Image.open(f'{T}/clips/{PET}.webp').convert('RGBA'); NC = int(os.environ.get('LP_COLS', '6')); cs = cl.width // NC     # clip cells share the idle cell layout at half size
mid = cl.crop(((CC % NC) * cs, (CC // NC) * cs, (CC % NC + 1) * cs, (CC // NC + 1) * cs)).resize((512, 512), Image.LANCZOS)
S = Image.new('RGBA', (3072, 1024))
for k, c in enumerate((idle, idle, mid)): S.alpha_composite(c.resize((768, 768), Image.LANCZOS), (k * 1024 + 128, 128))
os.makedirs(os.path.dirname(OUT), exist_ok=True); S.save(OUT, 'WEBP', quality=92, method=6); print('ok', OUT, os.path.getsize(OUT))
