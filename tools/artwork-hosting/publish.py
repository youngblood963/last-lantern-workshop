"""Apply verified artwork references to a staged website."""
import json
import posixpath
import re
from urllib.parse import quote, unquote, urlsplit

SOURCE_ATTRIBUTE = re.compile(
    r'(?P<prefix>\b(?:src|poster|href)\s*=\s*)(?P<quote>["\'])(?P<url>[^"\']+)(?P=quote)',
    re.IGNORECASE,
)
CSS_URL = re.compile(
    r'(?P<prefix>\burl\(\s*)(?P<quote>["\']?)(?P<url>[^"\'\s)]+)(?P=quote)(?=\s*\))',
    re.IGNORECASE,
)
HEAD = re.compile(r'<head\b[^>]*>', re.IGNORECASE)

BROWSER_RESOLVER = """
globalThis.LastLanternArtwork = Object.freeze({
 resolve(source, base) {
  if (!source) return source;
  const original = new URL(source, base);
  if (original.origin !== location.origin || !Object.hasOwn(paths, original.pathname)) return source;
  const hosted = new URL(paths[original.pathname]);
  hosted.hash = original.hash;
  return hosted.href;
 }
});
"""


def replace_reference(match, path, urls):
    original = urlsplit(match['url'])
    if original.scheme or original.netloc or not original.path:
        return match[0]
    target = posixpath.normpath(posixpath.join('/' + path.parent.as_posix(), unquote(original.path)))
    hosted = urls.get(target.lstrip('/'))
    if not hosted:
        return match[0]
    if original.fragment:
        hosted += '#' + original.fragment
    return match['prefix'] + match['quote'] + hosted + match['quote']


def publish_artwork_references(output, rows):
    urls = {row['path']: row['url'] for row in rows}
    browser_map = {'/' + quote(path, safe='/'): url for path, url in urls.items()}
    script = output / 'artwork-hosting.js'
    script.write_text('(() => {\nconst paths = ' + json.dumps(browser_map, separators=(',', ':'))
                      + ';\n' + BROWSER_RESOLVER + '})();\n', encoding='utf-8')

    for file in output.rglob('*'):
        if file.suffix.lower() not in ('.css', '.html') or not file.is_file():
            continue
        path = file.relative_to(output)
        original = file.read_text(encoding='utf-8')
        rewritten = CSS_URL.sub(lambda match: replace_reference(match, path, urls), original)
        if path.suffix.lower() == '.html':
            rewritten = SOURCE_ATTRIBUTE.sub(lambda match: replace_reference(match, path, urls), rewritten)
            if path.as_posix() in ('route127/devtest/index.html', 'route127/playtest/index.html',
                                   'neon-in-the-snow/devtest/index.html'):
                rewritten = HEAD.sub(r'\g<0><script src="/artwork-hosting.js"></script>', rewritten, count=1)
        if rewritten != original:
            file.write_text(rewritten, encoding='utf-8')
