# The server of Cuven Hamburger

Two friends, one room, one referee. The room lives at Cloudflare as one Durable Object, the pages behind a link come from the same Worker. No accounts, no database of
players, nothing is logged, nothing runs while nobody plays.

Online: https://burger.cuven.us

## How it works

1. **A room.** `POST /v1/rooms` finds six free digits. The first digit says on which continent the room lives, near the one who has opened it. A link (`/r/123456`) or the
   button "last room" may open the same digits again (`make=1`), typed digits need a room that exists.
2. **A line.** Each phone holds one WebSocket (`/v1/rooms/<code>/ws`). A token of 16 random bytes, made by the phone for this one room, is its key to its place. Lose the
   line, come back with the same token, sit in the same place: score, ducks and the pile on the head are still there.
3. **One clock.** The room has it. Phones work out the difference from pings (`RoomClock.swift`), so "the fish lands at 41.250 s" means the same moment on both screens.
4. **Numbered actions.** Everything a player does carries a number and is repeated until the room has answered it. The room counts each number once. After a break the phone
   gets the whole state, compares it with its own and catches up with what it has missed (`Changes.swift`).
5. **The room decides.** Tide, golden order, pranks, headline, ducks and the lid are worked out here. A phone only reports "burger rung, quality 93, at 41.2 s", and the
   room refuses what cannot be true: too early, too fast after the last one, wrong order, prank not loaded.
6. **Sleep.** There is no clockwork. What is due is worked off when a message arrives or when the one alarm rings. Between two messages the room may sleep and costs
   nothing. Its state sits in a copy at each open connection; only one small row (digits, score of the evening, times) is ever written to disk.
7. **Away.** During a match a friend has 25 s to come back, then the match is called off and nobody loses. Outside of a match his place is kept for 3 minutes, his
   "ready" only for 10 seconds. Whoever is still there keeps his own, so his friend finds the wish when he comes back. 15 minutes after both have left the room is deleted.

| File | What it does |
| --- | --- |
| `src/worker.ts` | front door: opens rooms, checks tokens and limits, sends sockets to their room |
| `src/room.ts` | one room: who is here, the messages, the alarm, sleeping and waking |
| `src/match.ts` | the referee: burgers, tide, golden order, pranks, the end |
| `src/story.ts`, `src/evening.ts` | the headline of a match; what two friends carry from match to match |
| `src/rules.ts` | dice, orders, grades, flights. The numbers come from `../rules/rules.json` |
| `src/protocol.ts` | every message, with its limits and times |
| `src/pages.ts`, `src/look.ts`, `src/files.ts` | the pages behind a link, privacy, help, and their pictures |

The same rules exist in Swift (`Game/Sources/CuvenCore`), because the practice match needs a referee too. `../rules/vectors.json` proves that both count alike: it is made by
`node rules/vectors.mjs`, and the tests of both languages check themselves against it. **Whoever changes a number in `rules.json` runs `node rules/embed.mjs` and
`node rules/vectors.mjs`.** Examples of all messages are in `../rules/messages.json`.

## Run and test

    npm ci
    npm run dev          # http://127.0.0.1:8787, the test build: other rules by /tune/<json>/, a look inside by /test/<code>/peek
    npm run check        # types
    npm test             # about two minutes; "npm test duel pages" runs only these
    node ../Preview/duel.mjs                    # two real games in a browser against wrangler dev (needs Preview/build.sh)
    node ../Preview/cases.mjs                   # everything that can go wrong, on a clock of its own

The tests start their own server and stop it again. They play whole matches with 40, 150 and 300 ms, tunnels, broken lines, sleeping rooms and rude phones: bad JSON, floods,
numbers used twice, burgers too early, guessed codes.

## Bring it online

Once:

1. A Cloudflare account that holds the domain. `wrangler.jsonc` names the address (`routes`), `Flow.home` in the app has to be the same. Certificate and DNS entry are made by
   the first deployment. `workers.dev` stays off: it is blocked in mainland China.
2. In the dashboard of the domain, so that the privacy page stays true: Web Analytics "Disable" (it puts a script into pages), and Network, "Network Error Logging" off
   (browsers other than Safari report failed visits to Cloudflare). Both count for the whole domain. "Always Use HTTPS" on.
3. Recommended: one rate limiting rule for the whole address (Security, WAF; one is free), for example 300 requests in 10 s per IP address. The limits in the Worker count
   per location and only roughly.
4. Fill in `vars` in `wrangler.jsonc`. `npm run ready` says what is missing. The App Store needs all of them: `TEAM_ID`, `STORE_URL`, `SELLER`, `CONTACT`, `PRIVACY_DATE`. As
   long as one is empty the pages leave its sentence or its button out.
5. In the app: "Associated Domains" with `applinks:<address>`. With `TEAM_ID` it makes a link open the game at once.

Every time:

    npm run deploy       # looks at the settings, checks types, runs all tests, then uploads
    npm run live         # pages, link file, two phones meet in a real room
    npm run live match   # four minutes: also 100 pings, a whole match with a tunnel, a broken line and two last bites, and a second one that is given up

A running match is not disturbed: a room takes the new code when it sleeps, after 30 minutes at the latest. If the messages change, raise `version` in `rules.json`: an older
app is then asked to update, and `BOOKS` in `src/rules.ts` can keep the old numbers for as long as both have to work. Not between sending the app to Apple and their answer.

## What it costs

One match of three minutes is about 26 billed requests (20 incoming socket messages count as one, outgoing ones are free) and 8 written rows.

| Matches a day | Workers Free | Workers Paid |
| --- | --- | --- |
| up to 3,800 | $0 | $5 a month |
| 10,000 | above its limit all rooms stand still until midnight UTC | about $6 a month |

So: Free for trying out, Paid from the release on, with a notification for the budget. Rooms that wait cost nothing.

## Limits and what is honest to say

- One message at most 256 bytes, 8 a second per phone, 40 at once; whoever sends more is thrown out. A wrong code costs ten points of the 60 that an address has per minute.
- The room trusts the quality a phone reports. A changed app could cook perfect burgers. Between friends that is their own business; for a ranking it would not be enough.
- Nothing about a player is stored: digits, score, times. The tokens live in memory only and are never written to disk. Cloudflare itself keeps a log of the requests to a domain
  for up to 31 days (address, time, path); that cannot be switched off and stands in the privacy page. Backups of the storage exist for 30 days.
- How well the address can be reached from mainland China is not proven. If it fails there, the game says so within seconds and offers the match against the computer.
