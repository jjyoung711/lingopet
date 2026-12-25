"""The gate's pass / fail rule on made-up numbers. usage: python3 gate_test.py"""
import gate
K = 'yorkie@young|room|clips/yorkie.webp|0,0,256,256'; W = 'yorkie@young|walk|walk/yorkie.webp|0,0,256,256'
bad = lambda cur, base: [w for _, w in gate.compare(cur, base)]
assert bad({K: [1.0, 1.0]}, {}) == []                                   # under the limit: fine even when new
assert len(bad({K: [3.0, 1.0]}, {})) == 1                               # over the limit and not on the known list
assert bad({K: [3.0, 1.0]}, {K: [2.8, 1.0]}) == []                      # on the known list, not worse (within tolerance)
assert len(bad({K: [3.4, 1.0]}, {K: [2.8, 1.0]})) == 1                  # on the known list but worse
assert bad({K: [1.5, 1.0]}, {K: [2.8, 1.0]}) == []                      # improved
assert bad({W: [2.0, None]}, {}) == []                                  # other screens use the 2.5 limit
assert len(bad({K: [1.0, .70]}, {})) == 1                               # drawn at 70% of home: new size problem
assert bad({K: [1.0, .70]}, {K: [1.0, .68]}) == []                      # known size problem, not worse
assert len(bad({K: [1.0, .60]}, {K: [1.0, .70]})) == 1                  # smaller than the known one
assert len(bad({K: 'missing'}, {K: [1.0, 1.0]})) == 1                   # a recorded picture file is gone
M = {'yorkie@young': 1, 'panda@baby': 1}
assert gate.owner('assets/farm/pets/motion/panda-baby/approach.webp', M) == 'panda@baby' and gate.owner('grad/c-yorkie.webp', M) == 'yorkie@young'
assert gate.owner('assets/club/roulette/motion/panda/baby.webp', M) == 'panda@baby' and gate.owner('assets/club/roulette/motion/yorkie/adult.webp', M) == 'yorkie@young'
assert gate.owner('dj/giraffe.webp', M) is None and gate.owner('journey/train/loco.webp', M) is None
assert gate.scene('farm-till-worn') == 'farm' and gate.scene('cheer-jump') == 'cheer' and gate.scene('dj-play') is None and gate.scene('room-idle') == 'room' and gate.scene('out-walk') == 'walk'
print('gate_test: ok')
