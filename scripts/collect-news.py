"""Collect original headlines and links from publishers' public Chile news feeds."""
from concurrent.futures import ThreadPoolExecutor
import datetime as dt
from email.utils import parsedate_to_datetime
import json
import re
import sys
import unicodedata
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
import xml.etree.ElementTree as ET

# Public first-party feeds. Use only title, date and link; HTML excerpts and images stay with the publisher.
RSS = (
    ('País Circular', 'https://www.paiscircular.cl/feed/'),
    ('Chile Desarrollo Sustentable', 'https://www.chiledesarrollosustentable.cl/feed/'),
    ('Ciencia en Chile', 'https://www.cienciaenchile.cl/feed/'),
    ('Ministerio de las Culturas', 'https://www.cultura.gob.cl/feed/'),
    ('Dirección de Educación Pública', 'https://educacionpublica.gob.cl/feed/'),
    ('Cooperativa', 'https://www.cooperativa.cl/noticias/site/tax/port/all/rss____1.xml'),
    ('La Tercera', 'https://www.latercera.com/arc/outboundfeeds/rss/?outputType=xml'),
)

TOPICS = (
    ('Tecnología e innovación', r'tecnolog|innovaci|innovador|inteligencia artificial|digitaliz|robot|satelite'),
    ('Ciencia', r'ciencia|cientific|investigador|astronom|observatori|arqueolog'),
    ('Emprendimiento', r'emprend|startup|pyme|incubadora'),
    ('Logros deportivos', r'deport|medalla|campeon|clasifica|\btenis\b|paralimp|olimpic|\bfutbol|gala crack'),
    ('Turismo y naturaleza', r'turism|naturaleza|biodivers|humedal|parque nacional|sendero|bosque|fauna|conservacion'),
    ('Cultura', r'cultur|patrimonio|exposicion|\bmuseo|\barte\b|\blibro|teatro|\bmusica\b'),
    ('Educación', r'educaci|estudiante|escolar|escuela|docente|beca|aprendizaje|\baula\b'),
    ('Avances médicos', r'medic|biomed|tratamiento|\bsalud\b|diagnostic|hospital|vacuna'),
    ('Desarrollo nacional', r'recicl|circular|energia|desarrollo|infraestructura|sustentab|proyecto comunitario'),
    ('Historias de superación', r'superacion|resiliencia|reinsercion|historias? de vida|historia inspiradora'),
)
LOCAL = re.compile(
    r'\bchile(?:n[oa]s?)?\b|\bvalparaiso\b|\bbiobio\b|\btemuco\b|coquimbo|magallanes|antofagasta|'
    r'araucania|atacama|tarapaca|aysen|chilo[eé]|valdivia|puerto montt|puerto varas|punta arenas|'
    r'rapa nui|san pedro de atacama|\bconcepcion\b|\bchiloe\b|\bcurico\b|\btalca\b|'
    r'\brancagua\b|iquique|arica y parinacota|\bnuble\b|region metropolitana|\bu\. de chile\b|'
    r'\buc chile\b|\busach\b|la roja\b|team chile|chilecompra|ministerio de las culturas|direccion de educacion publica'
)
EXCLUDED = re.compile(
    r'\bpolicial|homicid|asesinat|femicid|\bcrimen|\bcrimenes|\btragedia|\bmuert[eoas]|'
    r'\bfallec|\bdesaparecid|\btiroteo|\bbalacera|\bnarcotr|\bviolacion|\babuso sexual|'
    r'\bfiscalia\b|\bimputad|\bdelito|\bdetenid|incendio fatal|\baccidente|\bfarandula|'
    r'\bescandal|\bpolemica|\bcontroversia|\belecciones\b|\bcandidato|\bcontroversi|'
    r'\bcrisis|\bdenuncia|\bquerella|\bcorrupcion|\balarmante|\bimpactante|\bsensacional|'
    r'\bcriticas\b|defenderse|\bsenado\b|\bcamara de diputados\b|politi(?:ca|co)s?\s+partidist|'
    r'\bresultados globales\b|sorpresiv|ganas de dirigir'
)
CONSTRUCTIVE = re.compile(
    r'\blogr|\bavanc|\bnuev|\bdescubr|\bdesarroll|\binaugur|\bcrean?\b|\blanz|\bpremi|'
    r'\bmedalla|\bclasific|\bcampeon|\bgan(?:a|an|o|aron)\b|\btriunf|\bimpuls|\bconserv|\bregener|'
    r'\bprotege|\brestaur|\bpromuev|\bestudio|\breconoc|\bexplor|\bfestival|\bimpacto positivo|'
    r'\bconoce\b|\bpresenta|\babre\b|\binvita|\brecorre|\bruta\b|\brecuper|\bcomparte|'
    r'\bincorpor|\binvestig|\baport|\bfortalec|\bfunciona|\bexplica|\bclaves|\bherramient'
)


def normalized(value):
    plain = unicodedata.normalize('NFD', value.casefold())
    return ''.join(char for char in plain if not unicodedata.combining(char))


def category_for(title, description, tags):
    headline = normalized(title)
    context = normalized(' '.join((title, description, tags)))
    if EXCLUDED.search(headline) or EXCLUDED.search(normalized(tags)):
        return None
    if not LOCAL.search(normalized(title + ' ' + description)) or not CONSTRUCTIVE.search(headline):
        return None
    for text in (headline, context):
        for category, pattern in TOPICS:
            if re.search(pattern, text):
                return category
    return None


def same_publisher(url, feed):
    target, origin = urlsplit(url), urlsplit(feed)
    target_host = (target.hostname or '').removeprefix('www.')
    origin_host = (origin.hostname or '').removeprefix('www.')
    return target.scheme == 'https' and bool(target_host) and (
        target_host == origin_host or target_host.endswith('.' + origin_host)
    )


def rss_entries(source, address):
    try:
        request = Request(address, headers={'User-Agent': 'BCM-OS News (github.com/AnymuzzOps/BCM)'})
        with urlopen(request, timeout=12) as response:
            if not same_publisher(response.geturl(), address):
                raise ValueError('redirección a un dominio ajeno')
            payload = response.read(2_000_000).lstrip()
            try:
                root = ET.fromstring(payload)
            except ET.ParseError:
                # Some publishers send bare ampersands in otherwise valid XML.
                escaped = re.sub(rb'&(?!amp;|lt;|gt;|quot;|apos;|#\d+;|#x[0-9a-fA-F]+;)', b'&amp;', payload)
                root = ET.fromstring(escaped)
    except (OSError, ET.ParseError, ValueError) as error:
        print(f'{source}: {error}', file=sys.stderr)
        return []
    items = root.findall('.//{*}item')
    output = []
    for item in items[:50]:
        title = (item.findtext('{*}title') or '').strip()
        url = (item.findtext('{*}link') or '').strip()
        tags = ' '.join(node.text or '' for node in item.findall('{*}category'))
        description = re.sub(r'<[^>]*>', ' ', item.findtext('{*}description') or '')
        description = re.split(
            r'(?:La entrada|El post)\s+.+?\s+(?:se publicó|apareció) primero en',
            description, maxsplit=1, flags=re.IGNORECASE | re.DOTALL,
        )[0]
        category = category_for(title, description, tags)
        if not title or not category or not same_publisher(url, address):
            continue
        try:
            rss_date = item.findtext('{*}pubDate')
            rdf_date = item.findtext('{*}date')
            published = (parsedate_to_datetime(rss_date) if rss_date else
                         dt.datetime.fromisoformat(rdf_date or '')).astimezone(dt.timezone.utc)
        except (TypeError, ValueError):
            continue
        if not dt.timedelta(0) <= dt.datetime.now(dt.timezone.utc) - published <= dt.timedelta(days=14):
            continue
        output.append(dict(title=title, source=source, category=category,
                           url=url.split('#', 1)[0], published=published.isoformat()))
    print(f'{source}: {len(items)} entradas RSS, {len(output)} seleccionadas', file=sys.stderr)
    return output


def diversify(groups):
    used_urls, used_titles = set(), set()
    output = []
    for _ in range(7):
        for items in groups:
            for index, item in enumerate(items):
                title = normalized(item['title'])
                if item['url'] in used_urls or title in used_titles:
                    continue
                if output and item['source'] == output[-1]['source']:
                    continue
                output.append(items.pop(index))
                used_urls.add(item['url'])
                used_titles.add(title)
                break
    return output


if __name__ == '__main__':
    with ThreadPoolExecutor(max_workers=len(RSS)) as pool:
        rss = [entry for group in pool.map(lambda source: rss_entries(*source), RSS) for entry in group]
    groups = [sorted((entry for entry in rss if entry['category'] == category),
                     key=lambda entry: entry['published'], reverse=True)
              for category, _ in TOPICS]
    articles = diversify(groups)
    if not articles:
        sys.exit('Sin noticias verificables para Chile. Se conserva la edición publicada.')
    source_count = len({item['source'] for item in articles})
    categories = ', '.join(sorted({item['category'] for item in articles}))
    print(f'{len(articles)} noticias de {source_count} medios. Categorías: {categories}', file=sys.stderr)
    print(json.dumps(dict(edition='chile', updated=dt.datetime.now(dt.timezone.utc).isoformat(), articles=articles),
                     ensure_ascii=False, separators=(',', ':')))
