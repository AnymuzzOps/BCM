"""Build a compact directory of links from official publisher feeds."""
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
from email.utils import parsedate_to_datetime
import json
import sys
import re
import xml.etree.ElementTree as ET
from urllib.request import Request, urlopen

TOPICS = ('Nacional','Internacional','Tecnología','Inteligencia artificial','Ciencia',
          'Economía','Deportes','Cultura','Entretenimiento')
RSS = (
    ('BBC Mundo', 'https://feeds.bbci.co.uk/mundo/rss.xml', 'Internacional'),
    ('France 24', 'https://www.france24.com/es/rss', 'Internacional'),
    ('Cooperativa', 'https://www.cooperativa.cl/noticias/site/tax/port/all/rss____1.xml', 'Nacional'),
    ('El Mostrador', 'https://www.elmostrador.cl/feed/', 'Nacional'),
    ('La Tercera', 'https://www.latercera.com/arc/outboundfeeds/rss/?outputType=xml', 'Nacional'),
    ('Xataka', 'https://www.xataka.com/index.xml', 'Tecnología'),
    ('Genbeta', 'https://www.genbeta.com/index.xml', 'Tecnología'),
    ('Xataka Ciencia', 'https://www.xatakaciencia.com/index.xml', 'Ciencia'),
    ('El País', 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/economia/portada', 'Economía'),
    ('El País', 'https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/cultura/portada', 'Cultura'),
    ('Marca', 'https://e00-marca.uecdn.es/rss/portada.xml', 'Deportes'),
    ('Espinof', 'https://www.espinof.com/index.xml', 'Entretenimiento'),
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
        category = fallback
        if fallback in ('Nacional', 'Internacional', 'Tecnología'):
            category = next((name for name, words in RULES if re.search(words, title, re.I)), fallback)
        output.append(dict(title=title[:240], source=source, category=category,
                           url=url.split('#', 1)[0], published=published.isoformat()))
    print(f'{source}: {len(output)} titulares recientes', file=sys.stderr)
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
    groups = [sorted((entry for entry in rss if entry['category'] == category),
                     key=lambda entry: entry['published'], reverse=True)
              for category in TOPICS]
    articles = diversify(groups)
    if not articles:
        sys.exit('Ninguna fuente respondió con noticias. Se conserva el archivo anterior.')
    source_count = len({item['source'] for item in articles})
    categories = ', '.join(sorted({item['category'] for item in articles}))
    print(f'{len(articles)} noticias de {source_count} medios. Categorías: {categories}', file=sys.stderr)
    print(json.dumps(dict(updated=dt.datetime.now(dt.timezone.utc).isoformat(), articles=articles),
                     ensure_ascii=False, separators=(',', ':')))
