// Written by rules/embed.mjs from rules/rules.json. Do not edit.
let rulesText = #"""
{
  "about": "Every number that decides a match. The app, the practice referee and the server read this one file. Times in ms, tide in thousandths of the way to a shop, shares in percent.",
  "version": 1,
  "match": { "length": 180000, "curtain": 950, "countdown": 3500, "highTide": 150000, "knockoutFrom": 75000, "door": 950, "firstServe": 4000, "serveGap": 1200, "settle": 5000 },
  "orders": { "count": 60, "sizes": [3, 4, 4, 5, 4, 5, 5, 4, 6, 4, 5], "repeatFrom": 3, "toppings": "LTOPCE", "sauces": "khm", "saucePercent": 70, "twoPattiesFrom": 6 },
  "griddle": { "spots": 4, "press": 450, "side": 5000, "perfect": 600, "good": 1400, "rest": 4000, "dark": 3500, "burnt": 8000, "flip": 450, "tray": 3 },
  "crane": { "carry": 250, "reach": 34, "decay": 140, "period": 800, "fall": 200, "neat": 5, "fine": 12, "wobbly": 22, "sauce": 700, "undo": 350 },
  "quality": { "donenessLoss": 40, "neatLoss": 30, "neatFree": 6, "neatZero": 30, "mistake": 20, "ringAgain": 2000 },
  "push": { "perLayer": 50, "highTide": 200, "golden": 200, "leaderLoses": 40, "grades": [[90, 130, 40], [75, 100, 30], [50, 50, 20], [0, 0, 0]] },
  "golden": { "from": 85000, "to": 100000, "size": 5, "minimum": 75, "hold": 500 },
  "pranks": {
    "kinds": ["gull", "ink", "wave", "fish"], "start": 50, "flight": 1800, "gap": 6000, "last": 5000, "answer": 6000,
    "gull": { "window": 1500 }, "ink": { "window": 2600, "stays": 7000, "wipe": 900 }, "wave": { "window": 1300, "hold": 500, "rocks": 3000 },
    "fish": { "window": 1500, "faster": 150, "shortest": 750, "legs": 6, "stun": 1600 }
  },
  "lifeRing": { "perfect": 160, "good": 130, "reach": 0, "window": 150 }
}
"""#
