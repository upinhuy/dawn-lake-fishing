# Danau Pagi — Memancing di Danau Indonesia

[![Make the best fishing game](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Rank](https://make.fun/badge/best-fishing-game-20261213-1200/upinhuy/dawn-lake-fishing/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![Reward](https://make.fun/badge/best-fishing-game-20261213-1200/upinhuy/dawn-lake-fishing/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

An original 2D fishing game set on an Indonesian lake from dawn to dusk.
Built for the [Make the best fishing game](https://make.fun/bounty/best-fishing-game-20261213-1200) bounty on make.fun.

Made with make.fun — try it yourself: https://make.fun/r/hv9zk8y5

## Play

Open `game/index.html` from any static server (for example `node serve.ts`,
then http://localhost:8080). No network request, no build step — keyboard
and mouse, desktop browser.

1. **Pick a spot** (keys 1/2/3) and **bait** (key B). Each spot and time of
   day has its own fish: Ikan Mas at the bamboo pier, Gurame among the
   lotus, Gabus hunting at dawn, Patin only at dusk by the rocks.
2. **Click the water to cast.** Wait for the bobber: small wobbles are just
   nibbles — don't strike yet.
3. **When the bobber plunges and the alarm sounds**, press Space or click
   to strike.
4. **Hold Space / mouse to reel, release when the line turns red.** A line
   under too much tension snaps and the fish escapes.
5. Every catch is sold at once to Pasar Pagi. Spend the coins at Toko Pak
   Haji on better bait, rods, lines and reels — longer casts, stronger
   lines, faster reels. The day ends at dusk with a summary of what the
   day was worth; press N for the next day.

## What's inside

- `game/js/data.js` — fish species, spots, times, bait and gear tables
- `game/js/render.js` — sky, water, angler, line, bobber and fish drawing
- `game/js/mechanics.js` — casting, bites, the fight, catches, day clock
- `game/js/shop.js` — catch log and shop panels beside the water
- `game/js/audio.js` — synthesised WebAudio sounds, no audio files
- `game/js/main.js` — game loop, input, demo scenes for screenshots
- `main.ts` — hand-in program: copies `game/` + `screenshots/` and writes
  `dossier.json` with the kit's `vendor/makefun-game.ts`

All art, fish and sounds are original, drawn and synthesised in code.
No assets from any other game.

## License

MIT — see [LICENSE](LICENSE).
