"""Build a compact directory of links from the public GDELT DOC index."""
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
from email.utils import parsedate_to_datetime
import json
import sys
import time
import re
import xml.etree.ElementTree as ET
from urllib.parse import urlencode, urlsplit
from urllib.request import Request, urlopen

TOPICS = (
    ('Nacional', '(Chile OR Santiago) sourcecountry:chile'),
    ('Internacional', '(government OR elections OR diplomacy)'),
    ('Tecnología', '(technology OR cybersecurity OR software)'),
    ('Inteligencia artificial', '("artificial intelligence" OR ChatGPT)'),
    ('Ciencia', '(science OR research OR astronomy)'),
    ('Economía', '(economy OR inflation OR markets)'),
    ('Deportes', '(sports OR football OR tennis)'),
    ('Cultura', '(culture OR literature OR museum)'),
    ('Entretenimiento', '(entertainment OR cinema OR music)'),
)
MEDIA = {
    'biobiochile.cl': 'BioBioChile', '24horas.cl': '24 Horas', 't13.cl': 'T13',
    'meganoticias.cl': 'Meganoticias', 'cnnchile.com': 'CNN Chile',
    'cooperativa.cl': 'Cooperativa', 'bbc.com': 'BBC Mundo', 'bbc.co.uk': 'BBC Mundo',
    'dw.com': 'DW Español', 'france24.com': 'France 24', 'xataka.com': 'Xataka',
    'rtve.es': 'RTVE', 'elpais.com': 'El País', 'latercera.com': 'La Tercera',
}
API = 'https://api.gdeltproject.org/api/v2/doc/doc'
RSS = (
    ('BBC Mundo', 'https://feeds.bbci.co.uk/mundo/rss.xml', 'Internacional'),
    ('DW Español', 'https://rss.dw.com/rdf/rss-es-all', 'Internacional'),
    ('France 24', 'https://www.france24.com/es/rss', 'Internacional'),
    ('Xataka', 'https://www.xataka.com/index.xml', 'Tecnología'),
    ('BioBioChile', 'https://www.biobiochile.cl/lista/rss', 'Nacional'),
)
RULES = (
    ('Inteligencia artificial', r'inteligencia artificial|chatgpt|openai'),
    ('Deportes', r'fútbol|tenis|deport|mundial de clubes'),
    ('Economía', r'econom|inflaci|mercado financiero'),
    ('Ciencia', r'ciencia|astronom|\bnasa\b'),
    ('Tecnología', r'tecnolog|software|ciberseguridad'),
    ('Cultura', r'cultura|literatura|museo'),
    ('Entretenimiento', r'entretenimiento|cine|música'),
)


def rss_entries(source, address, fallback):
    try:
        request = Request(address, headers={'User-Agent': 'BCM-OS News (github.com/AnymuzzOps/BCM)'})
        with urlopen(request, timeout=12) as response:
            root = ET.fromstring(response.read(2_000_000))
    except (OSError, ET.ParseError) as error:
        print(f'{source}: {error}', file=sys.stderr)
        return []
    output = []
    for item in root.findall('.//{*}item')[:35]:
        title = ' '.join((item.findtext('{*}title') or '').split())
        url = (item.findtext('{*}link') or '').strip()
        if not title or not url.startswith('https://'):
            continue
        try:
            rss_date = item.findtext('{*}pubDate')
            rdf_date = item.findtext('{*}date')
            published = (parsedate_to_datetime(rss_date) if rss_date else
                         dt.datetime.fromisoformat(rdf_date or '')).astimezone(dt.timezone.utc)
        except (TypeError, ValueError):
            continue
        if published < dt.datetime.now(dt.timezone.utc) - dt.timedelta(days=3):
            continue
        category = next((name for name, words in RULES if re.search(words, title, re.I)), fallback)
        output.append(dict(title=title[:240], source=source, category=category,
                           url=url.split('#', 1)[0], published=published.isoformat()))
    print(f'{source}: {len(output)} titulares recientes', file=sys.stderr)
    return output


def entries(category, query):
    params = urlencode(dict(query=f'{query} sourcelang:spanish', mode='ArtList',
                            format='json', startdatetime=(dt.datetime.now(dt.timezone.utc)
                            - dt.timedelta(days=3)).strftime('%Y%m%d%H%M%S'),
                            maxrecords=50, sort='DateDesc'))
    try:
        request = Request(f'{API}?{params}', headers={'User-Agent': 'BCM-OS News (github.com/AnymuzzOps/BCM)'})
        with urlopen(request, timeout=10) as response:
            articles = json.load(response).get('articles', [])
    except (OSError, ValueError) as error:
        print(f'{category}: {error}', file=sys.stderr)
        return []
    output = []
    for entry in articles:
        url = entry.get('url', '')
        try:
            parsed = urlsplit(url)
        except ValueError:
            continue
        domain = (parsed.hostname or '').removeprefix('www.')
        title = ' '.join(entry.get('title', '').split())
        if parsed.scheme != 'https' or not domain or not title:
            continue
        try:
            detected = dt.datetime.strptime(entry.get('seendate', ''), '%Y%m%dT%H%M%SZ').isoformat() + 'Z'
        except ValueError:
            continue
        medium = next((name for site, name in MEDIA.items() if domain == site or domain.endswith('.' + site)), domain)
        if 'bbc.' in domain and '/mundo/' not in parsed.path:
            medium = domain
        output.append(dict(title=title[:240], source=medium, category=category,
                           url=parsed._replace(fragment='').geturl(), detected=detected))
    return output


def diversify(groups):
    used_urls, used_titles = set(), set()
    output = []
    for _ in range(7):
        for items in groups:
            for index, item in enumerate(items):
                title = item['title'].casefold()
                if item['url'] in used_urls or title in used_titles:
                    continue
                recent = [entry['source'] for entry in output[-3:]]
                if recent and item['source'] == recent[-1]:
                    continue
                output.append(items.pop(index))
                used_urls.add(item['url'])
                used_titles.add(title)
                break
    return output


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=len(RSS)) as pool:
        rss = [entry for group in pool.map(lambda feed: rss_entries(*feed), RSS) for entry in group]
    groups = []
    for category, query in TOPICS:
        if len({entry['source'] for entry in rss if entry['category'] == category}) >= 3:
            groups.append([entry for entry in rss if entry['category'] == category])
    requested = 0
    for category, query in TOPICS:
        own = [entry for entry in rss if entry['category'] == category]
        if len({entry['source'] for entry in own}) >= 3:
            continue
        if requested:
            time.sleep(5)
        groups.append(own + entries(category, query))
        requested += 1
    articles = diversify(groups)
    if not articles:
        sys.exit('Ninguna fuente respondió con noticias. Se conserva el archivo anterior.')
    print(json.dumps(dict(updated=dt.datetime.now(dt.timezone.utc).isoformat(), articles=articles),
                     ensure_ascii=False, separators=(',', ':')))
