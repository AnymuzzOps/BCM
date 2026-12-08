"""Build a compact directory of links from the public GDELT DOC index."""
import datetime as dt
import json
import sys
import time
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


def entries(category, query):
    params = urlencode(dict(query=f'{query} sourcelang:spanish', mode='ArtList',
                            format='json', startdatetime=(dt.datetime.now(dt.timezone.utc)
                            - dt.timedelta(days=3)).strftime('%Y%m%d%H%M%S'),
                            maxrecords=50, sort='DateDesc'))
    for attempt in range(2):
        try:
            request = Request(f'{API}?{params}', headers={'User-Agent': 'BCM-OS News (github.com/AnymuzzOps/BCM)'})
            with urlopen(request, timeout=25) as response:
                articles = json.load(response).get('articles', [])
            break
        except (OSError, ValueError) as error:
            if attempt:
                print(f'{category}: {error}', file=sys.stderr)
                return []
            time.sleep(8)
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
                if item['source'] in recent:
                    continue
                output.append(items.pop(index))
                used_urls.add(item['url'])
                used_titles.add(title)
                break
    return output


if __name__ == '__main__':
    groups = []
    for category, query in TOPICS:
        if groups:
            time.sleep(5)
        groups.append(entries(category, query))
    articles = diversify(groups)
    if not articles:
        sys.exit('Ninguna fuente respondió con noticias. Se conserva el archivo anterior.')
    print(json.dumps(dict(updated=dt.datetime.now(dt.timezone.utc).isoformat(), articles=articles),
                     ensure_ascii=False, separators=(',', ':')))
