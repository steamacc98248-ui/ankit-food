# Game Circuit

**Everything Gaming. One Community.**

A responsive gaming discovery and community site with automatically refreshed game metadata and gaming news. No gameplay clips.

## Current features
- Premium dark editorial design with electric-green and subtle purple accents
- Searchable game directory populated from RAWG
- Gaming news links collected from publisher RSS feeds (currently PC Gamer and IGN)
- Creator directory section (curation still to be connected)
- Community issue board and report form (currently browser-local demo storage; not yet shared between visitors)
- Responsive mobile navigation and layout

## Automatic content updates

A GitHub Actions workflow at `.github/workflows/content-sync.yml` runs once every 24 hours at 00:17 UTC (05:47 Nepal time) and can also be started manually. It refreshes:
- Game metadata and cover artwork from RAWG
- Gaming news headlines, summaries, publication dates, images (when supplied), and links from RSS feeds

### One-time setup: add the RAWG API key
1. Open the repository on GitHub: https://github.com/steamacc98248-ui/ankit-food
2. Go to **Settings → Secrets and variables → Actions**.
3. Under **Repository secrets**, choose **New repository secret**.
4. Set the name to `RAWG_API_KEY` and paste the API key from https://rawg.io/apidocs.
5. Save the secret.
6. Open **Actions → Sync Game Circuit content → Run workflow** to run the first sync.

Keep the API key in GitHub Secrets. Never paste it into website files or public chat.

RAWG requires attribution and a link on pages using its game data. The site must show a visible RAWG source link alongside the game directory. Check RAWG's current terms before using its data commercially: https://rawg.io/apidocs

## Run locally
Open `index.html` in a browser, or serve this folder with any static web server.

## Deploy
This is a static site and can be deployed to Render as a Static Site:
- Build command: leave blank
- Publish directory: `.`

## Still to build
- Add visible RAWG attribution in the game section
- Connect creator profiles to a maintained source
- Replace browser-local report storage with a shared database and moderation workflow
- Verify the Render deployment after the latest GitHub commits
