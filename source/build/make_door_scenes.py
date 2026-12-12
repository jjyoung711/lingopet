#!/usr/bin/env python3
"""현관문 창 안의 풍경을 저녁(dusk)·밤(night) 버전으로 만들어 packs/room_doors/assets/room-doors/<테마>/front_<dusk|night>.webp 로 저장.
창 모양(원·타원·아치·사각)은 336x688 그림 좌표로 적어 두고, 가장자리 3px 안쪽만 바꿈. 하늘(파랑)·구름(흰색)·땅(나머지)을 따로 칠함."""
import math, sys, random, zlib
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageChops
import numpy as np

ROOT = Path(__file__).resolve().parent.parent / 'packs/room_doors/assets/room-doors'
S = 4      # 마스크는 4배로 그려 줄임 (부드러운 가장자리)

# 창 모양: ('ellipse', cx, cy, rx, ry) · ('rect', x0, y0, x1, y1, r) · ('arch', x0, x1, top, bottom) · ('gothic', x0, x1, apex, side_top, bottom)
WIN = {
    'basic':        ('ellipse', 166, 209, 68, 70),
    'modern':       ('rect', 62, 132, 277, 266, 8),
    'pure_white':   ('arch', 75, 264, 106, 298),
    'default':      ('ellipse', 172, 234, 66, 70),
    'oak':          ('ellipse', 167, 234, 69, 73),
    'cozy_cabin':   ('ellipse', 167, 242, 62, 69),
    'forest':       ('arch', 83, 253, 135, 328),
    'jungle_haven': ('arch', 82, 264, 128, 330),
    'gothic':       ('gothic', 93, 240, 150, 260, 355),
    'baroque':      ('arch', 80, 255, 148, 350),
    'royal':        ('rect', 88, 180, 249, 365, 0),
    'princess':     ('ellipse', 169, 250, 70, 68),
    'ribbon':       ('ellipse', 167, 243, 70, 69),
    'brick_pop':    ('rect', 92, 172, 247, 305, 16),
    'moon':         ('ellipse', 166, 233, 74, 69),
}

def shape_mask(spec, size, erode=2):
    W, H = size
    m = Image.new('L', (W * S, H * S), 0)
    d = ImageDraw.Draw(m)
    k = spec[0]
    e = erode
    if k == 'ellipse':
        _, cx, cy, rx, ry = spec
        d.ellipse([(cx - rx + e) * S, (cy - ry + e) * S, (cx + rx - e) * S, (cy + ry - e) * S], fill=255)
    elif k == 'rect':
        _, x0, y0, x1, y1, r = spec
        box = [(x0 + e) * S, (y0 + e) * S, (x1 - e) * S, (y1 - e) * S]
        if r: d.rounded_rectangle(box, radius=max(1, (r - e)) * S, fill=255)
        else: d.rectangle(box, fill=255)
    elif k == 'arch':
        _, x0, x1, top, bot = spec
        x0 += e; x1 -= e; top += e; bot -= e
        r = (x1 - x0) / 2
        d.ellipse([x0 * S, top * S, x1 * S, (top + 2 * r) * S], fill=255)
        d.rectangle([x0 * S, (top + r) * S, x1 * S, bot * S], fill=255)
    elif k == 'gothic':
        _, x0, x1, apex, side, bot = spec
        x0 += e; x1 -= e; apex += e; bot -= e
        cx = (x0 + x1) / 2
        pts = []
        n = 40
        for i in range(n + 1):      # 왼쪽 곡선: (x0, side) → 꼭대기 (cx, apex)  — 2차 베지어
            t = i / n
            bx = (1 - t) ** 2 * x0 + 2 * (1 - t) * t * (x0 + 3) + t * t * cx
            by = (1 - t) ** 2 * side + 2 * (1 - t) * t * (side - (side - apex) * 0.62) + t * t * apex
            pts.append((bx, by))
        for i in range(n, -1, -1):
            bx, by = pts[i]
            pts.append((2 * cx - bx, by))
        pts += [(x1, bot), (x0, bot)]
        d.polygon([(x * S, y * S) for x, y in pts], fill=255)
    m = m.resize(size, Image.LANCZOS).filter(ImageFilter.GaussianBlur(0.6))
    return np.asarray(m, dtype=np.float32) / 255.0

def clamp01(a): return np.clip(a, 0, 1)

def lerpc(a, b, t):      # a,b: (...,3) · t: (...,1)
    return a + (b - a) * t

def vgrad(h, w, y0, y1, stops):
    """세로 그라데이션 (h,w,3) — stops: [(0..1, (r,g,b)), ...]"""
    ys = np.linspace(0, 1, h)
    t = clamp01((np.arange(h) - y0) / max(1, (y1 - y0)))
    out = np.zeros((h, 3), np.float32)
    for c in range(3):
        out[:, c] = np.interp(t, [s[0] for s in stops], [s[1][c] for s in stops])
    return np.repeat(out[:, None, :], w, axis=1)

def grade(rgb, mask, spec, period, seed):
    h, w, _ = rgb.shape
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    mx = rgb.max(-1); mn = rgb.min(-1)
    sky = clamp01((b - r - 22) / 55) * clamp01((mx - 150) / 40)      # 파랑이 센 밝은 하늘
    cloud = clamp01((mn - 188) / 45) * (1 - sky)                       # 거의 흰색: 구름·유리 반사
    land = clamp01(1 - sky - cloud)
    ys, xs = np.where(mask > 0.5)
    y0, y1 = ys.min(), ys.max()
    if period == 'dusk':
        G = vgrad(h, w, y0, y1, [(0, (92, 86, 168)), (0.45, (214, 128, 166)), (0.8, (255, 170, 110)), (1, (255, 205, 130))])
        sky_out = G
        cloud_out = lerpc(G, np.array([255, 214, 200], np.float32), 0.78)
        land_out = rgb * np.array([0.62, 0.50, 0.56], np.float32) + np.array([30, 12, 6], np.float32)
    else:
        G = vgrad(h, w, y0, y1, [(0, (9, 16, 52)), (0.6, (24, 38, 88)), (1, (44, 62, 120))])
        sky_out = G
        cloud_out = lerpc(G, np.array([150, 165, 215], np.float32), 0.36)
        land_out = rgb * np.array([0.20, 0.28, 0.44], np.float32) + np.array([4, 8, 18], np.float32)
    out = (sky[..., None] * sky_out + cloud[..., None] * cloud_out + land[..., None] * land_out)
    # 위 세 가중치가 0인 곳(어두운 가장자리 등)은 땅 처리
    wsum = (sky + cloud + land)[..., None]
    out = out / np.maximum(wsum, 1e-3)
    img = Image.fromarray(np.uint8(clamp01(out / 255.0) * 255))
    # 별·달 (밤) / 첫 별 한 개 (저녁): 하늘이 넓은 곳에만
    dr = ImageDraw.Draw(img, 'RGBA')
    rnd = random.Random(seed)
    skym = (sky > 0.85) & (mask > 0.99)
    cand = np.argwhere(skym)
    def pick(pred, tries=400):
        for _ in range(tries):
            if len(cand) == 0: return None
            yy, xx = cand[rnd.randrange(len(cand))]
            if pred(yy, xx): return xx, yy
        return None
    def region_ok(xx, yy, rad):      # 반지름 안이 모두 하늘이어야 별·달이 땅 위에 안 얹힘
        y0_, y1_, x0_, x1_ = max(0, yy - rad), min(h, yy + rad + 1), max(0, xx - rad), min(w, xx + rad + 1)
        sub = skym[y0_:y1_, x0_:x1_]; return sub.size > 0 and sub.mean() > 0.9
    def star(x, y, r, a):
        dr.ellipse([x - r * 2.2, y - r * 2.2, x + r * 2.2, y + r * 2.2], fill=(255, 245, 200, int(a * 0.22)))
        dr.ellipse([x - r, y - r, x + r, y + r], fill=(255, 250, 225, a))
        dr.line([(x - r * 2, y), (x + r * 2, y)], fill=(255, 250, 225, int(a * 0.8)), width=1)
        dr.line([(x, y - r * 2), (x, y + r * 2)], fill=(255, 250, 225, int(a * 0.8)), width=1)
    if period == 'night':
        # 초승달: 창 오른쪽 위 하늘
        mpos = pick(lambda xx, yy: region_ok(xx, yy, 8) and yy < y0 + (y1 - y0) * 0.5 and xx > (xs.min() + xs.max()) / 2 - 10)
        if mpos:
            mx_, my_ = mpos
            big = Image.new('RGBA', (60, 60), (0, 0, 0, 0)); bd = ImageDraw.Draw(big)
            bd.ellipse([8, 8, 52, 52], fill=(255, 244, 196, 255)); bd.ellipse([20, 3, 62, 45], fill=(0, 0, 0, 0))
            big = big.resize((28, 28), Image.LANCZOS)
            glow = Image.new('RGBA', (56, 56), (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse([8, 8, 48, 48], fill=(255, 240, 190, 55))
            glow = glow.filter(ImageFilter.GaussianBlur(6))
            img.paste(glow, (int(mx_ - 28), int(my_ - 28)), glow); img.paste(big, (int(mx_ - 14), int(my_ - 14)), big)
        got = 0
        for _ in range(60):
            p = pick(lambda xx, yy: region_ok(xx, yy, 3))
            if not p: break
            if any((p[0] - q[0]) ** 2 + (p[1] - q[1]) ** 2 < 26 ** 2 for q in (mpos and [mpos] or [])): continue
            star(p[0], p[1], rnd.choice([2, 2, 3]), 255); got += 1
            cand = cand[~(((cand[:, 1] - p[0]) ** 2 + (cand[:, 0] - p[1]) ** 2) < 30 ** 2)]
            if got >= 4 or len(cand) == 0: break
    else:
        p = pick(lambda xx, yy: region_ok(xx, yy, 5) and yy < y0 + (y1 - y0) * 0.35)
        if p: star(p[0], p[1], 2, 230)
    return np.asarray(img, dtype=np.float32)

def make(theme, period):
    src = Image.open(ROOT / theme / 'front.png').convert('RGBA')
    W, H = src.size
    arr = np.asarray(src, dtype=np.float32)
    mask = shape_mask(WIN[theme], (W, H))
    if mask.sum() < 100: raise SystemExit('empty mask ' + theme)
    # 마스크 바깥으로 나간 곳이 문 투명 영역이면 건드리지 않게
    mask = mask * (arr[..., 3] > 250)
    # 손으로 적은 창 모양이 몇 px 어긋나도, 창 가장자리 바깥 9px 안에 남은 하늘색·초록 조각은 함께 칠함 (문틀의 크림색·갈색은 건드리지 않음)
    rgb = arr[..., :3]; r_, g_, b_ = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    skyish = (b_ - r_ > 28) & (rgb.max(-1) > 150)
    greenish = (g_ - r_ > 2) & (g_ - b_ > 14)
    coolwhite = (b_ - r_ >= 2) & (rgb.min(-1) > 190)
    near = Image.fromarray(np.uint8(mask > 0.3) * 255).filter(ImageFilter.MaxFilter(19))
    near = (np.asarray(near) > 0) & (mask < 0.5) & (skyish | greenish | coolwhite) & (arr[..., 3] > 250)
    near = np.asarray(Image.fromarray(np.uint8(near) * 255).filter(ImageFilter.GaussianBlur(0.5)), dtype=np.float32) / 255.0
    mask = np.maximum(mask, near)
    graded = grade(arr[..., :3], mask, WIN[theme], period, zlib.crc32((theme + period).encode()) & 0xffff)
    m3 = mask[..., None]
    out = arr.copy()
    out[..., :3] = arr[..., :3] * (1 - m3) + graded * m3
    im = Image.fromarray(np.uint8(np.clip(out, 0, 255)), 'RGBA')
    p = ROOT / theme / f'front_{period}.webp'
    im.save(p, 'WEBP', lossless=True, quality=100, method=6)
    return p

if __name__ == '__main__':
    only = sys.argv[1:] or list(WIN)
    for t in only:
        for per in ('dusk', 'night'):
            p = make(t, per)
            print(t, per, p.stat().st_size // 1024, 'KB')
