"""98단계: 한글 단원 화면 = 장난감 기차 여행 지도. 그림(기차·나무·덤불·꽃·구름·종착역 깃발)을 SVG로 그려
   크롬으로 투명 PNG를 찍고 WebP로 저장 → build/journey/*.webp, 크기는 src/journey_meta.js (JOURNEY_IMG)
   그림체: 앱의 다른 그림처럼 테두리 없이, 부드러운 그러데이션·밝은 면·그림자, 옅은 종이 결
   python3 make_journey.py"""
import asyncio, io, json, os
from PIL import Image
from playwright.async_api import async_playwright
B = os.path.dirname(os.path.abspath(__file__)) + '/'
OUT = B + 'journey/'

# 공통: 종이 결(아주 옅게) + 부드러운 그림자
DEFS = '''
<filter id="grain" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="7" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.25  0 0 0 0 0.15  0 0 0 0.10 0" result="g"/>
  <feComposite in="g" in2="SourceGraphic" operator="in" result="gi"/>
  <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="gi"/></feMerge>
</filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="soft2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="2.2"/></filter>
'''

def lg(id, c1, c2, x1=0, y1=0, x2=0, y2=1, mid=None):
    stops = f'<stop offset="0" stop-color="{c1}"/>' + (f'<stop offset="{mid[0]}" stop-color="{mid[1]}"/>' if mid else '') + f'<stop offset="1" stop-color="{c2}"/>'
    return f'<linearGradient id="{id}" x1="{x1}" y1="{y1}" x2="{x2}" y2="{y2}">{stops}</linearGradient>'
def rg(id, c1, c2, cx=.35, cy=.3, r=.8):
    return f'<radialGradient id="{id}" cx="{cx}" cy="{cy}" r="{r}"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></radialGradient>'

def wheel(cx, cy, r, id, g='wheelG'):
    return f'''<g>
  <circle cx="{cx}" cy="{cy + r * .06}" r="{r}" fill="#3A2614" opacity=".18"/>
  <circle cx="{cx}" cy="{cy}" r="{r}" fill="url(#{g})"/>
  <circle cx="{cx}" cy="{cy}" r="{r * .56}" fill="url(#hubG)"/>
  <path d="M{cx - r * .42} {cy - r * .1}a{r * .44} {r * .44} 0 0 1 {r * .5} {-r * .34}" fill="none" stroke="#FFF3DC" stroke-opacity=".7" stroke-width="{r * .1}" stroke-linecap="round"/>
  <circle cx="{cx}" cy="{cy}" r="{r * .17}" fill="#B98048"/>
  <path d="M{cx - r * .78} {cy - r * .38}a{r * .86} {r * .86} 0 0 1 {r * .6} {-r * .44}" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="{r * .09}" stroke-linecap="round"/>
</g>'''

def puff(cx, cy, r):
    return f'''<g>
  <circle cx="{cx - r * .55}" cy="{cy + r * .18}" r="{r * .68}" fill="url(#steamG)"/>
  <circle cx="{cx + r * .5}" cy="{cy + r * .22}" r="{r * .62}" fill="url(#steamG)"/>
  <circle cx="{cx}" cy="{cy - r * .12}" r="{r * .82}" fill="url(#steamG)"/>
  <ellipse cx="{cx - r * .25}" cy="{cy - r * .4}" rx="{r * .34}" ry="{r * .2}" fill="#fff" opacity=".85"/>
</g>'''

def grain(x, y, w, h, n=5, op=.13, col='#9C6A35'):     # 나뭇결: 가는 물결선 몇 줄
    out = []
    for i in range(n):
        yy = y + h * (i + .7) / (n + .4)
        out.append(f'<path d="M{x + 6} {yy}c{w * .2} {-2.5} {w * .35} {2.5} {w * .55} 0s{w * .3} {-2} {w * .42} 1" fill="none" stroke="{col}" stroke-opacity="{op}" stroke-width="1.6" stroke-linecap="round"/>')
    return ''.join(out)

TRAIN = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -90 640 380" width="640" height="380">
<defs>{DEFS}
{lg('woodG', '#F6D7A4', '#D29C5C')}{lg('woodTop', '#FFF1D6', '#F4D6A4')}
{lg('cabG', '#FF8C79', '#DD4F45', mid=(.55, '#F26A5B'))}{lg('cabSide', '#FFA08F', '#F0695A', 0, 0, 1, 0)}
{lg('roofG', '#41CFAC', '#148A70', mid=(.5, '#26AE8F'))}
{lg('boilG', '#6BE0C1', '#178F75', mid=(.42, '#35BF9D'))}{rg('faceG', '#7DE6CA', '#1E9A7E', .38, .32, .8)}
{lg('goldG', '#FFE592', '#E9A030')}{lg('goldV', '#FFE592', '#E9A030', 0, 0, 1, 0)}
{lg('chimG', '#677486', '#323A46', 0, 0, 1, 0)}{lg('chimTop', '#7A8798', '#3A4350')}
{lg('winG', '#5E6B7C', '#3B4554')}{lg('boxG', '#F8DCA8', '#D9A464')}
{lg('pinkG', '#FFB6C4', '#EC7590')}{lg('blueG', '#A3DDFF', '#56ADE8')}{lg('yelG', '#FFE07A', '#F3AE2F')}
{rg('wheelG', '#FF8C79', '#C8433A', .38, .3, .8)}{rg('wheelG2', '#5CD8B6', '#168A6F', .38, .3, .8)}{rg('hubG', '#FBE5BC', '#D5A062', .38, .32, .8)}
{rg('lampG', '#FFF8D2', '#FFC23D', .4, .35, .7)}{rg('steamG', '#FFFFFF', '#E1ECF4', .42, .3, .85)}
<radialGradient id="ao" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#3A2614" stop-opacity=".35"/><stop offset="1" stop-color="#3A2614" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="324" cy="282" rx="300" ry="11" fill="#5A4026" opacity=".24" filter="url(#soft)"/>
<g filter="url(#grain)">
  <!-- steam: soft puffs trailing back from the funnel -->
  {puff(510, 34, 16)}{puff(478, 2, 22)}{puff(434, -38, 28)}
  <!-- ── wagon: natural wood with three letter blocks ── -->
  <path d="M26 206h178c6 0 10 4 10 10v8c0 6-4 10-10 10H26c-6 0-10-4-10-10v-8c0-6 4-10 10-10z" fill="url(#woodG)"/>
  <path d="M34 150h162c8 0 12 5 12 12l-4 44H26l-4-44c0-7 4-12 12-12z" fill="url(#boxG)"/>
  <path d="M36 154h158c5 0 8 3 8 7v4H28v-4c0-4 3-7 8-7z" fill="#FFF3DC" opacity=".8"/>
  {grain(28, 166, 176, 38, 4, .16)}
  <path d="M26 196h178l-1 10H27z" fill="#8C5A2C" opacity=".18"/>
  <ellipse cx="78" cy="152" rx="36" ry="6" fill="url(#ao)"/><ellipse cx="150" cy="154" rx="34" ry="6" fill="url(#ao)"/>
  <g transform="rotate(-6 78 118)">
    <rect x="44" y="84" width="68" height="68" rx="17" fill="url(#pinkG)"/>
    <rect x="51" y="90" width="54" height="15" rx="7.5" fill="#fff" opacity=".38"/>
    <rect x="44" y="132" width="68" height="20" rx="10" fill="#C24A6A" opacity=".18"/>
    <text x="78" y="138" font-family="Noto Sans CJK KR" font-weight="900" font-size="42" fill="#fff" text-anchor="middle">한</text>
  </g>
  <g transform="rotate(5 150 124)">
    <rect x="118" y="92" width="64" height="62" rx="16" fill="url(#blueG)"/>
    <rect x="125" y="98" width="50" height="14" rx="7" fill="#fff" opacity=".4"/>
    <rect x="118" y="136" width="64" height="18" rx="9" fill="#2D77B0" opacity=".18"/>
    <text x="150" y="141" font-family="Noto Sans CJK KR" font-weight="900" font-size="38" fill="#fff" text-anchor="middle">글</text>
  </g>
  <rect x="204" y="214" width="40" height="11" rx="5.5" fill="#8A6440"/>
  <circle cx="206" cy="219.5" r="8" fill="#9C7650"/><circle cx="242" cy="219.5" r="8" fill="#9C7650"/>
  <!-- ── locomotive ── -->
  <path d="M248 202h330c8 0 12 5 12 12v12c0 7-4 12-12 12H248c-8 0-12-5-12-12v-12c0-7 4-12 12-12z" fill="url(#woodG)"/>
  <path d="M250 205h326c4 0 7 2 7 5v3H243v-3c0-3 3-5 7-5z" fill="url(#woodTop)" opacity=".85"/>
  {grain(244, 212, 340, 24, 2, .14)}
  <!-- boiler: a cylinder seen from the side, its round face at the front -->
  <path d="M370 116h170c26 0 40 20 40 46s-14 46-40 46H370z" fill="url(#boilG)"/>
  <path d="M378 126h160c14 0 24 6 29 14H378z" fill="#fff" opacity=".26"/>
  <path d="M370 192h172c12 0 22-5 30-14-4 18-16 30-32 30H370z" fill="#0B5E4C" opacity=".22"/>
  <rect x="412" y="116" width="15" height="92" rx="5" fill="url(#goldV)"/>
  <rect x="482" y="116" width="15" height="92" rx="5" fill="url(#goldV)"/>
  <rect x="414" y="118" width="5" height="88" rx="2.5" fill="#fff" opacity=".35"/><rect x="484" y="118" width="5" height="88" rx="2.5" fill="#fff" opacity=".35"/>
  <ellipse cx="566" cy="162" rx="22" ry="44" fill="url(#faceG)"/>
  <ellipse cx="568" cy="162" rx="12" ry="30" fill="#fff" opacity=".12"/>
  <circle cx="570" cy="152" r="12" fill="url(#lampG)"/>
  <circle cx="574" cy="150" r="22" fill="#FFE27A" opacity=".28" filter="url(#soft2)"/>
  <circle cx="566" cy="148" r="4" fill="#fff" opacity=".9"/>
  <!-- funnel -->
  <path d="M500 118c-2-14-2-28 0-40h28c2 12 2 26 0 40z" fill="url(#chimG)"/>
  <path d="M494 80c-6-14-4-26 6-30h28c10 4 12 16 6 30z" fill="url(#chimTop)"/>
  <path d="M500 54h28c4 0 6 3 5 6l-2 4h-34l-2-4c-1-3 1-6 5-6z" fill="url(#goldG)"/>
  <path d="M504 58c4 10 4 18 1 22" fill="none" stroke="#fff" stroke-opacity=".3" stroke-width="4" stroke-linecap="round"/>
  <path d="M506 86c-1 10-1 20 0 28" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="4" stroke-linecap="round"/>
  <!-- dome -->
  <path d="M428 118c0-20 12-32 26-32s26 12 26 32z" fill="url(#goldG)"/>
  <ellipse cx="447" cy="98" rx="7" ry="5" fill="#fff" opacity=".6"/>
  <!-- cab -->
  <path d="M262 88h108c8 0 14 6 14 14v104H248V102c0-8 6-14 14-14z" fill="url(#cabG)"/>
  <path d="M254 100h4v98h-4z" fill="#fff" opacity=".22"/>
  <path d="M248 182h136v24H248z" fill="#A92F27" opacity=".2"/>
  <path d="M286 108h52c8 0 13 5 13 12v34c0 6-5 10-11 10h-56c-6 0-10-4-10-10v-34c0-7 5-12 12-12z" fill="#FFE6D9"/>
  <path d="M290 114h46c5 0 8 3 8 8v28c0 4-3 7-7 7h-48c-4 0-7-3-7-7v-28c0-5 3-8 8-8z" fill="url(#winG)"/>
  <path d="M292 152l20-34h14l-20 34z" fill="#fff" opacity=".14"/>
  <path d="M238 78c6-14 22-22 44-22h88c22 0 38 8 44 22 2 5-1 10-7 10H245c-6 0-9-5-7-10z" fill="url(#roofG)"/>
  <path d="M262 62c10-4 18-5 26-5h70c-24 2-60 4-96 12z" fill="#fff" opacity=".34"/>
  <path d="M246 84h162l-2 6H248z" fill="#0B5E4C" opacity=".25"/>
  <!-- cowcatcher -->
  <path d="M582 206h10c6 0 9 5 7 10l-10 22c-2 4-5 6-9 6h-6z" fill="url(#goldG)"/>
  <!-- wheels: painted wood with a natural hub -->
  <rect x="300" y="236" width="220" height="12" rx="6" fill="url(#goldG)"/>
  {wheel(306, 236, 40, 'w3', 'wheelG')}{wheel(434, 246, 30, 'w4', 'wheelG2')}{wheel(514, 246, 30, 'w5', 'wheelG2')}
  {wheel(70, 244, 24, 'w1', 'wheelG2')}{wheel(166, 244, 24, 'w2', 'wheelG2')}
  <circle cx="306" cy="242" r="6" fill="#F5C452"/><circle cx="434" cy="242" r="5" fill="#F5C452"/><circle cx="514" cy="242" r="5" fill="#F5C452"/>
</g>
</svg>'''

def blob(cx, cy, r, fill, op=1):
    return f'<circle cx="{cx}" cy="{cy}" r="{r}" fill="{fill}" opacity="{op}"/>'

TREE = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 250" width="200" height="250">
<defs>{DEFS}{lg('trunkG', '#C48C5E', '#8F5B36')}{rg('leafG', '#A8E58C', '#45A65A', .35, .28, .85)}{rg('leafD', '#7FCB72', '#3A9450', .4, .3, .9)}</defs>
<ellipse cx="100" cy="236" rx="62" ry="9" fill="#4A6B2E" opacity=".25" filter="url(#soft)"/>
<g filter="url(#grain)">
  <path d="M78 238c10-4 13-14 13-30 0-22 0-44-2-62h22c-2 18-2 40-2 62 0 16 3 26 13 30z" fill="url(#trunkG)"/><path d="M95 150h5c-1 30-1 60 1 84h-5c-2-24-2-54-1-84z" fill="#E2B48A" opacity=".45"/>
  <path d="M98 170c-10-10-20-14-30-14 10 4 18 10 24 20z" fill="url(#trunkG)"/>
  {blob(62, 132, 44, 'url(#leafD)')}{blob(142, 128, 46, 'url(#leafD)')}{blob(100, 150, 48, 'url(#leafD)')}
  {blob(100, 92, 64, 'url(#leafG)')}{blob(58, 110, 38, 'url(#leafG)')}{blob(144, 104, 40, 'url(#leafG)')}
  <ellipse cx="80" cy="66" rx="26" ry="16" fill="#E2FAD0" opacity=".55"/>
  {blob(128, 86, 7, '#FF8FA3')}{blob(72, 118, 6, '#FF8FA3')}{blob(116, 132, 6.5, '#FFB3C2')}{blob(152, 118, 5.5, '#FF8FA3')}
  {blob(126, 84, 2.4, '#fff', .8)}{blob(70, 116, 2, '#fff', .8)}
</g></svg>'''

PINE = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 250" width="160" height="250">
<defs>{DEFS}{lg('trunkG', '#C48C5E', '#8F5B36')}{lg('pineG', '#7BD08C', '#2E8D58')}{lg('pineL', '#9BE3A4', '#4DAE6C')}</defs>
<ellipse cx="80" cy="238" rx="48" ry="8" fill="#4A6B2E" opacity=".25" filter="url(#soft)"/>
<g filter="url(#grain)">
  <rect x="70" y="196" width="20" height="42" rx="7" fill="url(#trunkG)"/>
  <path d="M80 104c18 26 40 52 58 80 4 7 0 14-8 14H30c-8 0-12-7-8-14 18-28 40-54 58-80z" fill="url(#pineG)"/>
  <path d="M80 62c15 22 32 42 46 64 4 6 0 12-7 12H41c-7 0-11-6-7-12 14-22 31-42 46-64z" fill="url(#pineL)"/>
  <path d="M80 22c11 16 24 32 34 48 3 5 0 10-6 10H52c-6 0-9-5-6-10 10-16 23-32 34-48z" fill="url(#pineL)"/>
  <path d="M80 30c-6 10-14 22-22 34 8-6 16-10 22-12z" fill="#E2FAD0" opacity=".5"/>
  <path d="M74 76c-8 12-18 26-26 38 10-8 20-14 28-16z" fill="#E2FAD0" opacity=".35"/>
</g></svg>'''

def flower(cx, cy, r, petal, core='#FFD45C'):
    ps = ''.join(f'<circle cx="{cx + r * 0.62 * __import__("math").cos(a)}" cy="{cy + r * 0.62 * __import__("math").sin(a)}" r="{r * .5}" fill="{petal}"/>' for a in [i * 1.2566 - 1.57 for i in range(5)])
    return ps + f'<circle cx="{cx}" cy="{cy}" r="{r * .36}" fill="{core}"/><circle cx="{cx - r * .12}" cy="{cy - r * .12}" r="{r * .12}" fill="#fff" opacity=".7"/>'

BUSH = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 130" width="220" height="130">
<defs>{DEFS}{rg('bushG', '#A6E38A', '#4AA75C', .35, .25, .9)}{rg('bushD', '#82CE74', '#3C9A52', .4, .3, .9)}</defs>
<ellipse cx="110" cy="118" rx="92" ry="9" fill="#4A6B2E" opacity=".25" filter="url(#soft)"/>
<g filter="url(#grain)">
  {blob(56, 86, 34, 'url(#bushD)')}{blob(166, 84, 36, 'url(#bushD)')}
  {blob(110, 70, 48, 'url(#bushG)')}{blob(66, 80, 32, 'url(#bushG)')}{blob(158, 76, 34, 'url(#bushG)')}
  <rect x="26" y="88" width="168" height="30" rx="15" fill="url(#bushD)"/>
  <ellipse cx="92" cy="40" rx="20" ry="11" fill="#E2FAD0" opacity=".5"/>
  {flower(76, 66, 13, '#FFFFFF')}{flower(124, 52, 14, '#FFB3C2')}{flower(160, 78, 12, '#FFFFFF')}{flower(104, 92, 11, '#FFD3DD')}{flower(46, 92, 10, '#FFB3C2')}
</g></svg>'''

FLOWERS = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 90" width="150" height="90">
<defs>{DEFS}{lg('stemG', '#7CCB6E', '#3E9A50')}</defs>
<ellipse cx="75" cy="82" rx="60" ry="6" fill="#4A6B2E" opacity=".2" filter="url(#soft)"/>
<g filter="url(#grain)">
  <path d="M30 82c0-18 2-30 6-40h4c-3 10-4 22-4 40z" fill="url(#stemG)"/>
  <path d="M74 82c0-22 2-36 0-50h5c2 14 1 28 0 50z" fill="url(#stemG)"/>
  <path d="M116 82c0-16-2-26-6-34h4c4 8 6 18 6 34z" fill="url(#stemG)"/>
  <path d="M36 66c-10-6-18-6-24-2 8 2 14 6 20 10z" fill="#5CB866"/><path d="M78 60c10-8 20-8 26-4-8 2-16 6-22 10z" fill="#5CB866"/>
  <path d="M112 70c-8-6-16-6-22-2 7 1 13 5 18 9z" fill="#6CC270"/>
  {flower(38, 38, 16, '#FF9FB4')}{flower(76, 28, 18, '#FFD45C', '#FF9B54')}{flower(112, 44, 15, '#C9B6FF')}
  <ellipse cx="20" cy="80" rx="18" ry="6" fill="#7CCB6E"/><ellipse cx="132" cy="80" rx="16" ry="5" fill="#7CCB6E"/>
</g></svg>'''

CLOUD = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 120" width="260" height="120">
<defs>{DEFS}{rg('cloudG', '#FFFFFF', '#E7F1F8', .45, .3, .85)}</defs>
<g filter="url(#grain)" opacity=".96">
  {blob(70, 80, 30, 'url(#cloudG)')}{blob(112, 62, 42, 'url(#cloudG)')}{blob(164, 56, 46, 'url(#cloudG)')}{blob(208, 82, 30, 'url(#cloudG)')}
  <ellipse cx="140" cy="92" rx="100" ry="20" fill="url(#cloudG)"/>
  <ellipse cx="140" cy="104" rx="84" ry="7" fill="#C9DCEB" opacity=".45"/>
  <ellipse cx="150" cy="30" rx="22" ry="9" fill="#fff"/>
</g></svg>'''

FLAG = f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 220 260" width="220" height="260">
<defs>{DEFS}{lg('poleG', '#E9EDF1', '#AAB3BD', 0, 0, 1, 0)}{lg('flagG', '#FF8C7A', '#E9584B', 0, 0, 1, 1)}{rg('ballG', '#FFF0B0', '#F0AE36', .35, .3, .8)}
{lg('woodG', '#F7DCAE', '#D9A86A')}{lg('redG', '#FF8A78', '#E4554A')}</defs>
<ellipse cx="110" cy="246" rx="86" ry="9" fill="#5A4026" opacity=".22" filter="url(#soft)"/>
<g filter="url(#grain)">
  <rect x="62" y="24" width="12" height="206" rx="6" fill="url(#poleG)"/>
  <circle cx="68" cy="22" r="12" fill="url(#ballG)"/>
  <circle cx="64" cy="18" r="4" fill="#fff" opacity=".8"/>
  <path d="M74 36c26-10 52 8 78 0s40-10 52-4v66c-12-6-26-4-52 4s-52-10-78 0z" fill="url(#flagG)"/>
  <path d="M74 40c26-10 52 8 78 0s40-10 52-4v10c-12-6-26-4-52 4s-52-10-78 0z" fill="#fff" opacity=".22"/>
  <path d="M136 50l6 13 14 2-10 9 3 14-13-7-13 7 3-14-10-9 14-2z" fill="#FFF6DA"/>
  <!-- buffer stop: the end of the toy track -->
  <rect x="34" y="198" width="152" height="40" rx="14" fill="url(#woodG)"/>
  <rect x="40" y="202" width="140" height="9" rx="4.5" fill="#FFF0D4" opacity=".8"/>
  <rect x="96" y="176" width="28" height="30" rx="10" fill="url(#redG)"/>
  <rect x="100" y="180" width="20" height="7" rx="3.5" fill="#fff" opacity=".35"/>
</g></svg>'''

SPRITES = {'train': TRAIN, 'tree': TREE, 'pine': PINE, 'bush': BUSH, 'flowers': FLOWERS, 'cloud': CLOUD, 'flag': FLAG}

async def render():
    os.makedirs(OUT, exist_ok=True); meta = {}
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = await b.new_page(device_scale_factor=2)
        for name, svg in SPRITES.items():
            import re
            w, h = [int(x) for x in re.search(r'width="(\d+)" height="(\d+)"', svg).groups()]
            vx, vy = [float(x) for x in re.search(r'viewBox="(-?[\d.]+) (-?[\d.]+)', svg).groups()]
            await pg.set_viewport_size({'width': w, 'height': h})
            await pg.set_content(f'<html><body style="margin:0;background:transparent">{svg}</body></html>')
            await pg.wait_for_timeout(250)
            png = await pg.screenshot(omit_background=True, clip={'x': 0, 'y': 0, 'width': w, 'height': h})
            im = Image.open(io.BytesIO(png)).convert('RGBA'); bb = im.getbbox(); im = im.crop(bb)
            im.save(OUT + name + '.webp', 'WEBP', quality=90, method=6)
            meta[name] = {'w': round(im.width / 2, 1), 'h': round(im.height / 2, 1), 'ox': round(vx + bb[0] / 2, 1), 'oy': round(vy + bb[1] / 2, 1)}      # ox·oy: 잘라 낸 그림의 왼쪽 위 = 원래 그림 좌표
            print(name, im.size, os.path.getsize(OUT + name + '.webp') // 1024, 'KB')
        await b.close()
    json.dump(meta, open(OUT + 'meta.json', 'w'), indent=1)
asyncio.run(render())
