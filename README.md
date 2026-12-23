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
| `sw.js` | Offline cache. **Bump `VERSION` on every deploy.** |
| `manifest.webmanifest`, `icons/` | Add to Home Screen app |
| `sfx/` | Short recorded sounds (made in Suno). `HITS` in `common.js` lists which page loads which; `playHit(name, level, fallback)` plays one |
| `common.js` champ's sauce | Last week's champs see a free dipping sauce card on the arcade home page, Monday to Sunday. Starts with the week of Dec 21, 2026 |
| `common.js` sign-ups | Slice Rewards emails save to the private `ArcadeSignups` list in Wix |
| `music/` | Background songs (96 kbps MP3, about -16 LUFS, made in Suno). The `TRACKS` list in `common.js` sets which songs each game and the lobby rotate through, newest first. |
| `widget.html` | Home-page leaderboard widget for slice.house (every game's champion, live score ticker) |
| `beta.html`, `beta/` | New beta games page and the pizza games still in testing. Don't edit games in `beta/`: run `python3 tools/import-beta.py <test-kitchen folder> <850 games folder> <driving games folder>`. The 850 cards turn into links on their own once that site is up |
| `CNAME` | Custom domain `arcade.slice.house` |

Slice House Delivery Rush and 850 Delivery Dash are off the site while they get more work. Everything for them is on the `driving-games` branch.

## Updating

1. Edit the game file(s).
2. Bump `VERSION` in `sw.js`.
3. Commit and push to `main`.
