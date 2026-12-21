"""Collect round-02 checks into one test_results.json. Usage: python round02_results.py <pilot_dir> <out_json>"""
import sys, json, time, os
P, OUT = sys.argv[1], sys.argv[2]
r2 = os.path.join(P, 'r2')
runs = json.load(open(os.path.join(r2, 'final/test8/test8_results.json'), encoding='utf-8'))
L = {k: json.load(open(os.path.join(r2, f'final/live/live_{k}_layers.json'))) for k in ('food', 'water')}
T = json.load(open(os.path.join(r2, 'turn_live/turn_layers.json')))
pc = json.load(open(os.path.join(P, 'v2/pose_check.json'), encoding='utf-8'))
res = {'round': '02', 'time': time.strftime('%Y-%m-%dT%H:%M:%S'),
       'build': 'trial/maltese-hd-anim (test copy, uncommitted), served at 127.0.0.1 only',
       'device': 'headless Edge, 375x812 @ DPR3 mobile emulation (no real phone)',
       'runs8': [{k: r.get(k) for k in ('run', 'errors', 'left', 'stats', 'feed_frames', 'turns', 'turn_min_scale_and_width_ratio', 'ghosts_max', 'actors_max', 'feet_line_jumps')} for r in runs],
       'live_feeding_layers': {k: {x: L[k][x] for x in ('raf_frames_during_feeding', 'frames_with_2plus_full_layers', 'layer_combos')} for k in L},
       'live_feeding_gap_px_per_frame': {k: [[e[1], e[2]] for e in L[k]['feeding_events']] for k in L},
       'live_turn': {k: v for k, v in T.items() if k != 'slow_shots'}, 'pose_check': pc}
json.dump(res, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('runs', len(runs), 'errors', sum(len(r['errors']) for r in runs))
