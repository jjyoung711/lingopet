"""stage 8: baby turn sheet [idle, idle, front] from ORIGINAL baby cells only (baby/<pet>.webp already has front-facing
sitting cells), same layout as the young turn sheets (1024 cells, the room cell drawn at 75% from 0.125). No generation.
Usage: python turn_sheet_baby.py <trial_root> <pet> <front_cell_index> <out_webp>"""
import sys, os
from PIL import Image
T, PET, FRONT, OUT = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]; assert not os.path.exists(OUT), 'never overwrite'
sh = Image.open(f'{T}/baby/{PET}.webp').convert('RGBA'); COLS = 7; cs = sh.width // COLS
cell = lambda i: sh.crop(((i % COLS) * cs, (i // COLS) * cs, (i % COLS + 1) * cs, (i // COLS + 1) * cs))
S = Image.new('RGBA', (3072, 1024))
for k, c in enumerate((cell(0), cell(0), cell(FRONT))): S.alpha_composite(c.resize((768, 768), Image.LANCZOS), (k * 1024 + 128, 128))
os.makedirs(os.path.dirname(OUT), exist_ok=True); S.save(OUT, 'WEBP', quality=92, method=6)
P = Image.new('RGBA', S.size, (214, 178, 138, 255)); P.alpha_composite(S); P.convert('RGB').resize((1536, 512)).save(OUT + '.png'); print('ok', OUT, os.path.getsize(OUT), 'cell', cs)
