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
| `sw.js` | Offline cache. **Bump `VERSION` on every deploy.** |
| `manifest.webmanifest`, `icons/` | Add to Home Screen app |
| `music/` | One background track per game (96 kbps MP3, made in Suno) |
| `sfx/` | Short cues: game over, new high score, level up, order up, prize win, new shift, ready |
| `widget.html` | Home-page leaderboard widget for slice.house (every game's champion, live score ticker) |
| `CNAME` | Custom domain `arcade.slice.house` |

## Updating

1. Edit the game file(s).
2. Bump `VERSION` in `sw.js`.
3. Commit and push to `main`.
