"""LingoPet two-player Matgo reference model. Python 3.10+, standard library."""
from collections import Counter
from dataclasses import dataclass, field
from pathlib import Path
from statistics import mean, median
import json
import random

# Four physical card slots per month. P = one pi; D = fixed double pi.
# C is the printed September animal/cup, with a one-time scoring decision.
TABLE = [
    "GRPP", "ARPP", "GRPP", "ARPP", "ARPP", "ARPP",
    "ARPP", "GAPP", "CRPP", "ARPP", "GDPP", "GARD",
]
DECK = tuple(range(48))
CUP = 32
BIRDS = {4, 12, 29}
RIBBON_SETS = [{1, 5, 9}, {13, 17, 25}, {21, 33, 37}]
WEIGHT = {"G": 6, "C": 5, "D": 4, "A": 3, "R": 2, "P": 1}


def month(c):
    return c // 4 + 1


def kind(c, cup_mode=None):
    k = TABLE[c // 4][c % 4]
    return (cup_mode or "A") if k == "C" else k


def collectible(c):
    return WEIGHT[TABLE[c // 4][c % 4]] + 0.5 * (c in BIRDS)


def score(cards, cup_mode):
    types = Counter(kind(c, cup_mode) for c in cards)
    g, a, r = (types[k] for k in ("G", "A", "R"))
    p = types["P"] + types["D"] * 2
    bright = {3: 2 if 44 in cards else 3, 4: 4, 5: 15}.get(g, 0)
    bird = 5 * BIRDS.issubset(cards)
    sets = 3 * sum(s.issubset(cards) for s in RIBBON_SETS)
    base = bright + max(0, a - 4) + bird + max(0, r - 4) + sets + max(0, p - 9)
    return {"base": base, "gwang": g, "gwang_score": bright, "animal": a,
            "ribbon": r, "pi": p, "godori": bird, "ribbon_sets": sets}


@dataclass
class Game:
    rng: random.Random
    hands: list = field(default_factory=lambda: [[], []])
    floor: list = field(default_factory=list)
    stock: list = field(default_factory=list)
    captures: list = field(default_factory=lambda: [[], []])
    blanks: list = field(default_factory=lambda: [0, 0])
    shown: list = field(default_factory=lambda: [set(), set()])
    goes: list = field(default_factory=lambda: [0, 0])
    last_go_score: list = field(default_factory=lambda: [-1, -1])
    stuck_owner: dict = field(default_factory=dict)
    cup_mode: str = None
    events: Counter = field(default_factory=Counter)
    turns: int = 0
    audits: int = 0

    def deal(self, starter):
        """Shuffle and actually deal two packets of 5/5/4."""
        while True:
            cards = list(DECK)
            self.rng.shuffle(cards)
            self.stock = cards
            self.hands = [[], []]
            self.floor = []
            for _ in range(2):
                for p in [1 - starter, starter]:
                    self.hands[p].extend(cards.pop() for _ in range(5))
                self.floor.extend(cards.pop() for _ in range(4))
            def quad(group):
                return 4 in Counter(map(month, group)).values()
            winners = [p for p in (0, 1) if quad(self.hands[p])]
            if quad(self.floor) or len(winners) == 2:
                self.events["redeal"] += 1
                continue
            self.audit()
            return winners[0] if winners else None

    def audit(self):
        cards = self.hands[0] + self.hands[1] + self.floor + self.stock
        cards = cards + self.captures[0] + self.captures[1]
        assert sorted(cards) == list(DECK), "Lost, forged or duplicated physical card"
        assert all(n >= 0 for n in self.blanks)
        assert sum(map(len, self.hands)) + sum(self.blanks) == len(self.stock)
        assert all(sum(month(c) == m for c in self.floor) == 3 for m in self.stuck_owner)
        assert max(Counter(map(month, self.floor)).values(), default=0) <= 3
        if CUP in self.captures[0] or CUP in self.captures[1]:
            assert self.cup_mode in ("A", "D")
        for pile in self.captures:
            result = score(pile, self.cup_mode)
            assert result["base"] >= 0 and result["pi"] >= 0
        self.audits += 1

    def matching(self, card):
        return [c for c in self.floor if month(c) == month(card)]

    def choose_target(self, matches):
        if len(matches) == 2:
            self.events["target_choice"] += 1
        return max(matches, key=collectible)

    def take_stack(self, p, card, matches, claims):
        """The fourth card takes an entire stack; only a play-created stack awards pi."""
        chosen = matches if len(matches) == 3 else [self.choose_target(matches)]
        for c in chosen:
            self.floor.remove(c)
        if len(matches) == 3:
            owner = self.stuck_owner.pop(month(card), None)
            if owner is not None:
                claims.append(2 if owner == p else 1)
                self.events["self_ppeok" if owner == p else "take_ppeok"] += 1
            else:
                self.events["opening_triple_capture"] += 1
        return [card] + chosen

    def resolve(self, p, played, draw, is_bomb=False):
        """Resolve committed hand + stock reveal. played=[] spends one bomb blank."""
        claims = []
        taken = []
        was_nonempty = bool(self.floor)
        last = not self.stock
        if is_bomb:
            assert len(played) == 3 and len(self.matching(played[0])) == 1
            other = self.matching(played[0])[0]
            self.floor.remove(other)
            taken += played + [other]
            self.blanks[p] += 2
            self.shown[p].add(month(other))
            self.events["bomb"] += 1
            claims.append(1)
        elif played:
            card, = played
            matches = self.matching(card)
            if month(card) == month(draw):
                # A card already touched is chosen before seeing the draw.
                if matches:
                    self.choose_target(matches)
                if len(matches) == 1:
                    self.floor.extend([card, draw])
                    self.stuck_owner[month(card)] = p
                    self.events["ppeok"] += 1
                else:
                    assert len(matches) in (0, 2)
                    for c in matches:
                        self.floor.remove(c)
                    taken += [card, draw] + matches
                    event = "ttadak" if matches else "jjok"
                    self.events[event] += 1
                    if not last:
                        claims.append(1)
                draw = None
            elif matches:
                taken += self.take_stack(p, card, matches, claims)
            else:
                self.floor.append(card)
        else:
            self.events["blank_play"] += 1
        if draw is not None:
            matches = self.matching(draw)
            if matches:
                taken += self.take_stack(p, draw, matches, claims)
            else:
                self.floor.append(draw)
        self.captures[p].extend(taken)
        if CUP in taken:
            assert self.cup_mode is None
            # The bot chooses using only its own visible captures.
            a = score(self.captures[p], "A")
            d = score(self.captures[p], "D")
            self.cup_mode = "A" if (a["base"], a["animal"] >= 4) > (d["base"], False) else "D"
            self.events["cup_animal" if self.cup_mode == "A" else "cup_double"] += 1
        if was_nonempty and not self.floor and not last:
            claims.append(1)
            self.events["sweep"] += 1
        # Settle the turn's total once. One double-pi pays two combined claims.
        self.steal(p, sum(claims))

    def steal(self, p, points):
        other = self.captures[1 - p]
        while points > 0:
            pay = [c for c in other if kind(c, self.cup_mode) in ("P", "D")]
            if not pay:
                self.events["pi_unavailable"] += 1
                break
            # Offer the smallest denomination first, keep the physical card intact.
            card = min(pay, key=lambda c: int(kind(c, self.cup_mode) == "D"))
            value = 2 if kind(card, self.cup_mode) == "D" else 1
            other.remove(card)
            self.captures[p].append(card)
            self.events["pi_cards_transferred"] += 1
            points -= value

    def act(self, p):
        hand = self.hands[p]
        counts = Counter(map(month, hand))
        bombs = [c for c in hand if counts[month(c)] == 3 and self.matching(c)]
        is_bomb = bool(bombs)
        if is_bomb:
            chosen_month = month(max(bombs, key=collectible))
            played = [c for c in hand if month(c) == chosen_month]
        elif self.blanks[p] and (not hand or not any(self.matching(c) for c in hand)):
            played = []
            self.blanks[p] -= 1
        else:
            # Both agents see their own hand and the face-up field only.
            def priority(c):
                matches = self.matching(c)
                return 10 + collectible(c) + sum(sorted(map(collectible, matches), reverse=True)[:1]) if matches else -collectible(c)
            best = max(map(priority, hand))
            card = self.rng.choice([c for c in hand if priority(c) == best])
            if counts[month(card)] == 3 and not self.matching(card):
                self.shown[p].add(month(card))
                self.events["shake"] += 1
            played = [card]
        for c in played:
            hand.remove(c)
        draw = self.stock.pop()
        self.resolve(p, played, draw, is_bomb)
        self.turns += 1
        self.audit()

    def settlement(self, p):
        win = score(self.captures[p], self.cup_mode)
        lose = score(self.captures[1 - p], self.cup_mode)
        powers = {
            "shake_bomb": len(self.shown[p]), "three_plus_go": max(0, self.goes[p] - 2),
            "gwang_bak": int(win["gwang_score"] > 0 and lose["gwang"] == 0),
            "pi_bak": int(win["pi"] >= 10 and lose["pi"] <= 6),
            "seven_animals": int(win["animal"] >= 7),
            "go_bak": int(self.goes[1 - p] > 0),
        }
        return (win["base"] + self.goes[p]) * 2 ** sum(powers.values()), powers

    def play(self, starter):
        winner = self.deal(starter)
        if winner is not None:
            self.events["chongtong"] += 1
            return "chongtong", winner, 5, {}
        p = starter
        while self.stock:
            self.act(p)
            base = score(self.captures[p], self.cup_mode)["base"]
            if base >= 7 and base > self.last_go_score[p]:
                self.events["decision"] += 1
                future = len(self.hands[p]) + self.blanks[p]
                go = future and self.rng.random() < 0.52
                if go:
                    self.goes[p] += 1
                    self.last_go_score[p] = base
                    self.events["go"] += 1
                else:
                    self.events["forced_stop" if not future else "stop"] += 1
                    total, powers = self.settlement(p)
                    return "stop", p, total, powers
            p = 1 - p
        assert not self.floor
        assert sum(map(len, self.captures)) == 48
        return "nagari", None, 0, {}


def fixtures():
    """Pin rare paths without adding scripted hands to the 50 shuffled rounds."""
    checks = []
    def check(name, condition):
        assert condition, name
        checks.append(name)
    def mini(floor, last=False):
        return Game(random.Random(0), floor=floor, stock=[] if last else [47])
    g = mini([0]); g.resolve(0, [1], 2)
    check("ppeok_defers_all_three", g.stuck_owner == {1: 0} and not g.captures[0])
    g.captures[1] = [6, 7]; g.resolve(0, [3], 9)
    check("self_ppeok_takes_two", {0,1,2,3,6,7}.issubset(g.captures[0]))
    g = mini([0,1]); g.captures[1] = [6,7]; g.resolve(0, [2], 3)
    check("ttadak_and_sweep_stack", set(g.captures[0]) == {0,1,2,3,6,7})
    g = mini([0,1]); g.captures[1] = [41,47]; g.resolve(0, [2], 3)
    check("one_double_pays_combined_ttadak_and_sweep", g.captures[1] == [47] and 41 in g.captures[0])
    g = mini([0,1], last=True); g.captures[1] = [6,7]; g.resolve(0, [2], 3)
    check("last_turn_suppresses_ttadak_and_sweep", g.captures[1] == [6,7])
    g = mini([8]); g.captures[1] = [41]; g.resolve(0, [0], 1)
    check("jjok_surrenders_whole_double", 41 in g.captures[0] and g.floor == [8])
    g = mini([0,1,2], last=True); g.stuck_owner[1] = 1; g.captures[1] = [6]; g.resolve(0, [3], 12)
    check("opponent_ppeok_still_pays_on_last", 6 in g.captures[0])
    g = mini([0,1,2]); g.resolve(0, [3], 4)
    check("opening_triple_no_ppeok_bonus", g.events["opening_triple_capture"] == 1 and not g.events["take_ppeok"])
    g = mini([0,8]); g.resolve(0, [1,2,3], 7, True)
    check("bomb_four_and_two_blanks", g.blanks[0] == 2 and set(g.captures[0]) == {0,1,2,3})
    g = mini([8]); g.captures[1] = [32]; g.cup_mode = "D"; g.steal(0,1)
    check("cup_transferred_remains_double", g.captures[0] == [32] and score(g.captures[0],g.cup_mode)["pi"] == 2)
    check("cup_exactly_one_category", score([32],"A")["pi"] == 0 and score([32],"D")["animal"] == 0)
    check("five_gwang_15", score([0,8,28,40,44],None)["base"] == 15)
    check("rain_three_gwang_2", score([0,8,44],None)["base"] == 2)
    check("three_gwang_3", score([0,8,28],None)["base"] == 3)
    check("four_gwang_4", score([0,8,28,44],None)["base"] == 4)
    check("godori_no_dec_bird", score([4,12,29],None)["godori"] == 5 and score([4,12,45],None)["godori"] == 0)
    check("dec_ribbon_excluded", score([13,17,46],None)["ribbon_sets"] == 0)
    check("all_ribbon_sets", score([1,5,9,13,17,25,21,33,37],None)["ribbon_sets"] == 9)
    check("physical_counts", Counter("".join(TABLE)) == Counter(G=5,A=8,C=1,R=10,D=2,P=22))
    g = mini([]); g.captures = [[0,8,28,2,3,6,7,10,11,14,15,18,19],[]]; g.goes = [3,1]
    total,powers = g.settlement(0)
    check("stacked_multipliers", total == (4+3)*16 and powers["gwang_bak"] == powers["pi_bak"] == powers["go_bak"] == 1)
    return checks


def main():
    cases = fixtures()
    rounds = []
    tallies = Counter()
    for index in range(50):
        seed = 20261206 + index
        first = index % 2
        game = Game(random.Random(seed))
        end, winner, total, powers = game.play(first)
        assert game.turns <= 20
        tallies.update(game.events)
        rounds.append({"seed": seed, "starter": first, "winner": winner, "ending": end,
                       "turns": game.turns, "score": total, "multipliers_as_powers_of_two": powers,
                       "players": [score(cards,game.cup_mode) for cards in game.captures],
                       "go_calls": game.goes, "cup_mode": game.cup_mode,
                       "state_checks": game.audits, "events": dict(sorted(game.events.items()))})
    starts = sum(r["winner"] == r["starter"] for r in rounds)
    ts = [r["turns"] for r in rounds]
    summary = {"games": len(rounds), "endings": dict(Counter(r["ending"] for r in rounds)),
               "seat_wins": dict(Counter(r["winner"] for r in rounds if r["winner"] is not None)),
               "starter_wins": starts, "turn_min": min(ts), "turn_max": max(ts), "turn_mean": mean(ts),
               "turn_median": median(ts), "turn_total": sum(ts), "state_checks": sum(r["state_checks"] for r in rounds),
               "event_occurrences": dict(sorted(tallies.items())), "targeted_checks": len(cases)}
    result = {"profile": "lingopet-matgo-1", "seed_start": 20261206, "rules": "rules_ko.md", "summary": summary,
              "targeted_checks_passed": cases, "rounds": rounds}
    file = Path(__file__).with_name("results_50.json")
    file.write_text(json.dumps(result, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
