// Written by rules/embed.mjs from rules/rules.json. Do not edit.
let rulesText = #"""
{
  "about": "Every number that decides a match. The app, the practice referee and the server read this one file. Times in ms, tide in thousandths of the way to a shop, shares in percent.",
  "version": 1,
  "match": { "length": 180000, "curtain": 950, "countdown": 3500, "highTide": 150000, "knockoutFrom": 75000, "door": 950, "brink": 900, "firstServe": 4000, "serveGap": 1200, "settle": 5000 },
  "orders": { "count": 60, "sizes": [3, 4, 4, 5, 4, 5, 5, 4, 6, 4, 5], "repeatFrom": 3, "beefLast": 1, "beefSecond": 3, "rushSize": 3, "toppings": "LTOPCE", "sauces": "khm", "saucePercent": 70, "twoPattiesFrom": 6 },
  "griddle": { "spots": 4, "press": 450, "side": 5000, "warm": [3400, 4900], "perfect": 800, "loss": 14, "good": 1400, "rest": 4000, "dark": 3500, "burnt": 8000, "flip": 450, "tray": 3 },
  "crane": { "carry": 250, "reach": 34, "decay": 140, "period": 800, "fall": 200, "fine": 12, "wobbly": 22, "sauce": 700, "undo": 350 },
  "quality": { "donenessLoss": 40, "neatLoss": 45, "neatFree": 4, "neatZero": 20, "mistake": 25, "flaw": 4, "ringGap": 500, "ringAgain": 2000 },
  "push": { "perLayer": 60, "highTide": 200, "golden": 250, "leaderLoses": 25, "most": 500, "goldenMost": 800, "grades": [[95, 130, 40], [75, 85, 30], [50, 40, 20], [0, 0, 0]] },
  "golden": { "from": 75000, "to": 105000, "notice": 10000, "size": 4, "patties": 2, "minimum": 75, "hold": 500 },
  "pranks": {
    "kinds": ["gull", "ink", "wave", "fish"], "start": [50, 15], "flight": 1800, "gap": 6000, "apart": 2500, "last": 10000, "answer": 7000, "seen": 600, "crash": 600, "shortest": 400, "early": 100, "startled": 600,
    "ease": { "start": 130, "countered": 93, "hit": 111, "least": 60, "most": 180 },
    "gull": { "window": 900 }, "ink": { "window": 3000, "stays": 7000, "wipe": 900, "blots": 5 }, "wave": { "window": 900, "hold": 300, "grace": 200, "rocks": 3000 },
    "fish": { "window": 1300, "faster": 100, "shortest": 500, "legs": 8, "stun": 1600, "back": 1200, "sooner": 200, "least": 700 }
  },
  "ducks": { "push": [100, 108, 122, 136], "against": [100, 93, 82, 74], "floats": [0, 10, 10, 20], "star": [0, 200, 350, 500], "swing": [100, 70, 35, 0], "hints": 2, "offer": [135, 145, 190], "third": 2 },
  "story": { "blitz": 90000, "comeback": 650, "nabs": 2, "crash": 2, "last": 2000, "rally": 7, "rallyAgain": 6, "streak": 6, "close": 60, "gold": 100, "learner": 85, "atlast": 3, "level": 2, "turns": 7, "lead": 150, "memory": 2 }
}
"""#
