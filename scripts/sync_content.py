import json
import os
import re
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from pathlib import Path
from html import unescape

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"
DATA.mkdir(exist_ok=True)
HEADERS = {"User-Agent": "GameCircuitContentBot/1.0 (+https://github.com/steamacc98248-ui/ankit-food)"}

def get(url):
    request = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(request, timeout=25) as response:
        return response.read()

def clean_html(value):
    value = re.sub(r"<[^>]+>", " ", value or "")
    return re.sub(r"\s+", " ", unescape(value)).strip()

def sync_games():
    key = os.environ.get("RAWG_API_KEY")
    if not key:
        print("RAWG_API_KEY is not configured; leaving game data unchanged.")
        return
    query = urllib.parse.urlencode({"key": key, "ordering": "-added", "page_size": 24})
    payload = json.loads(get("https://api.rawg.io/api/games?" + query))
    results = []
    for game in payload.get("results", []):
        genres = [g.get("name", "") for g in game.get("genres", [])]
        slugs = [g.get("slug", "") for g in game.get("genres", [])]
        category = "competitive" if any(x in slugs for x in ("shooter", "fighting", "sports")) else "adventure" if "adventure" in slugs else "action" if "action" in slugs else "all"
        results.append({
            "id": game.get("id"),
            "name": game.get("name"),
            "released": game.get("released"),
            "background_image": game.get("background_image"),
            "genres": genres,
            "category": category,
            "url": game.get("website") or ("https://rawg.io/games/" + str(game.get("slug", "")))
        })
    (DATA / "games.json").write_text(json.dumps({"updated_at": datetime.now(timezone.utc).isoformat(), "source": "RAWG", "results": results}, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Synced", len(results), "games from RAWG.")

def sync_news():
    feeds = [
        ("PC Gamer", "https://www.pcgamer.com/rss/"),
        ("IGN", "https://feeds.feedburner.com/ign/all"),
    ]
    articles, seen = [], set()
    for source, url in feeds:
        try:
            root = ET.fromstring(get(url))
            for item in root.findall(".//item")[:20]:
                title = clean_html(item.findtext("title"))
                link = (item.findtext("link") or "").strip()
                description_raw = item.findtext("description") or ""
                summary = clean_html(description_raw)[:260]
                image_url = ""
                media = item.find("{http://search.yahoo.com/mrss/}content")
                if media is not None:
                    image_url = media.attrib.get("url", "")
                if not image_url:
                    enclosure = item.find("enclosure")
                    if enclosure is not None and enclosure.attrib.get("type", "").startswith("image/"):
                        image_url = enclosure.attrib.get("url", "")
                if not image_url:
                    match = re.search(r'<img[^>]+src="([^"]+)"', description_raw, re.IGNORECASE)
                    if match:
                        image_url = match.group(1)
                published = item.findtext("pubDate") or ""
                if not title or not link or link in seen:
                    continue
                seen.add(link)
                articles.append({"title": title, "url": link, "summary": summary, "source": source, "published": published, "image": image_url})
        except Exception as error:
            print("Could not read", source, "feed:", error)
    articles.sort(key=lambda x: x.get("published", ""), reverse=True)
    (DATA / "news.json").write_text(json.dumps({"updated_at": datetime.now(timezone.utc).isoformat(), "articles": articles[:30]}, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Synced", min(len(articles), 30), "gaming news links.")

if __name__ == "__main__":
    sync_games()
    sync_news()
