# Slice House Arcade

Free pizza games from Slice House in Panama City, Florida. No ads, no catch.

- **Live site:** https://arcade.slice.house (shown inside https://www.slice.house/arcade)
- **Hosting:** GitHub Pages from the `main` branch. Every push to `main` goes live in about a minute.
- **Data:** scores, play history, visits, reviews, bans, saves and Slice Rewards live in the slice.house Wix CMS
  (collections `ArcadeScores`, `ArcadePlays`, `ArcadeVisits`, `ArcadeFeedback`, `ArcadeBans`, `ArcadeSaves`, `SliceRewards`, `SliceMembers`).

## Layout

| File | What it is |
|---|---|
| `index.html` | Arcade home page: menu, covers, leaderboard |
| `<game>.html` | One page per game |
| `common.js` / `common.css` | Shared drawing, sound, leaderboards, name filter, rewards, install and visit stats |
| `common.js` daily challenge | One game and target a day (`DAILY` list), streak and badges kept on the device |
| `common.js` game clock | Shared pause, 3-2-1 countdown and music pacing for timed games (end of the file) |
| `delivery-rush.html` | Slice House Delivery Rush, the 3D driving game. Stand-alone: does not load `common.js`, posts scores through `board.html` |
| `board.html` | Leaderboard window that stand-alone games open in a frame |
| `850.html` | 850 Delivery Dash, the top-down driving game. Stand-alone too; progress saves on the device |
| `vendor/` | three.js r128 (MIT), used by Delivery Rush |
| `sw.js` | Offline cache. **Bump `VERSION` on every deploy.** |
| `manifest.webmanifest`, `icons/` | Add to Home Screen app |
| `sfx/` | Short recorded sounds (made in Suno). `HITS` in `common.js` lists which page loads which; `playHit(name, level, fallback)` plays one |
| `music/` | Background songs (96 kbps MP3, about -16 LUFS, made in Suno). The `TRACKS` list in `common.js` sets which songs each game and the lobby rotate through, newest first. `cellar-lounge` and `st-andrews-bossa` are original pieces rendered in code for the jazz station in Delivery Rush |
| `widget.html` | Home-page leaderboard widget for slice.house (every game's champion, live score ticker) |
| `CNAME` | Custom domain `arcade.slice.house` |

## Updating

1. Edit the game file(s).
2. Bump `VERSION` in `sw.js`.
3. Commit and push to `main`.
