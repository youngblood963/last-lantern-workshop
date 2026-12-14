"""Apply verified artwork references to a staged website."""
import hashlib
import json
import posixpath
import re
import subprocess
from pathlib import Path
from urllib.parse import unquote, urlsplit, urlunsplit

SOURCE_ATTRIBUTE = re.compile(
    r'(?P<prefix>\b(?:src|poster|href|content)\s*=\s*)(?P<quote>["\'])(?P<url>[^"\']+)(?P=quote)',
    re.IGNORECASE,
)
CSS_URL = re.compile(
    r'(?P<prefix>\burl\(\s*)(?:(?P<quote>["\'])(?P<url>[^"\']+)(?P=quote)'
    r'|(?P<bare_url>[^"\'\s)]+))(?=\s*\))',
    re.IGNORECASE,
)
BASE = re.compile(r"""<base\b[^>]*?\bhref\s*=\s*["']([^"']+)["']""", re.IGNORECASE)
HEAD = re.compile(r'<head\b[^>]*>', re.IGNORECASE)

BROWSER_RESOLVER = r"""
const siteOrigin = 'https://lastlanternworkshop.com';
function resolve(source, base = document.baseURI) {
 if (!source || (typeof source !== 'string' && !(source instanceof URL))) return source;
 try {
  const original = new URL(source, base);
  if (original.origin !== location.origin && original.origin !== siteOrigin) return source;
  const path = decodeURIComponent(original.pathname);
  if (!Object.hasOwn(paths, path)) return source;
  return paths[path] + original.hash;
 } catch {
  return source;
 }
}
function css(value) {
 return typeof value !== 'string' ? value : value.replace(
  /url\(\s*(?:(["'])(.*?)\1|([^\s)'"]+))\s*\)/gi,
  (original, quote, quoted, bare) => {
   const source = quoted ?? bare;
   const hosted = resolve(source);
   return hosted === source ? original : 'url("' + hosted + '")';
  });
}
function srcset(value) {
 if (typeof value !== 'string' || value.includes('data:')) return value;
 return value.replace(/(^|,)(\s*)([^\s,]+)/g,
  (original, comma, space, source) => comma + space + resolve(source));
}
function codeReference(source) {
 if (!/\.(?:m?js|css)(?:[?#]|$)/i.test(source)) return source;
 try {
  const original = new URL(source, document.baseURI);
  if (original.origin !== location.origin) return source;
  original.searchParams.set('llw_art', revision);
  return original.href;
 } catch {
  return source;
 }
}
function html(value) {
 if (typeof value !== 'string') return value;
 return value.replace(/<[^>]+>/g, tag => tag.replace(
  /(\s)(src|srcset|href|poster|style|xlink:href)(\s*=\s*)(?:(["'])(.*?)\4|([^\s>]+))/gi,
  (original, space, name, equals, delimiter, quoted, bare) => {
   const source = quoted ?? bare;
   const attribute = name.toLowerCase();
   const hosted = attribute === 'style' ? css(source)
     : attribute === 'srcset' ? srcset(source)
     : /^(?:<script\b|<link\b)/i.test(tag) ? codeReference(resolve(source)) : resolve(source);
   return hosted === source ? original : space + name + equals
     + (delimiter || '') + hosted + (delimiter || '');
  }));
}
globalThis.LastLanternArtwork = Object.freeze({resolve, css, srcset, html});
"""



def replace_reference(match, directory, urls, version=None):
    value = match['url'] or match.groupdict().get('bare_url')
    original = urlsplit(value)
    site_url = (original.scheme in ('https', 'http', '') and
                original.netloc == 'lastlanternworkshop.com')
    if ((original.scheme or original.netloc) and not site_url) or not original.path:
        return match[0]
    target = posixpath.normpath(posixpath.join(directory, unquote(original.path)))
    hosted = urls.get(target.lstrip('/'))
    if not hosted:
        if not version or not re.search(r'\.(?:m?js|css)$', target, re.IGNORECASE):
            return match[0]
        query = '&'.join(part for part in (original.query, 'llw_art=' + version) if part)
        hosted = urlunsplit((original.scheme, original.netloc, original.path, query, ''))
    if original.fragment:
        hosted += '#' + original.fragment
    delimiter = match['quote'] or ''
    return match['prefix'] + delimiter + hosted + delimiter


def publish_artwork_references(output, rows):
    urls = {row['path']: row['url'] for row in rows}
    browser_map = {'/' + path: url for path, url in sorted(urls.items())}
    revision = hashlib.sha256(json.dumps(browser_map, separators=(',', ':')).encode())
    for source in sorted(output.rglob('*')):
        if source.is_file() and source.suffix.lower() in ('.js', '.mjs', '.html', '.css'):
            revision.update(source.read_bytes())
    version = revision.hexdigest()[:16]
    script = output / 'artwork-hosting.js'
    script.write_text('(() => {\nconst paths = ' + json.dumps(browser_map, separators=(',', ':'))
                      + ';\nconst revision = ' + json.dumps(version) + ';\n' + BROWSER_RESOLVER + '})();\n', encoding='utf-8')
    route = output / 'route127'
    if route.is_dir():
        compiler = Path(__file__).with_name('compile-sinks.cjs')
        for environment in ('devtest', 'playtest'):
            source = route / environment
            if source.is_dir():
                subprocess.run(['node', compiler, source], check=True)

    for file in output.rglob('*'):
        if file.suffix.lower() not in ('.css', '.html') or not file.is_file():
            continue
        path = file.relative_to(output)
        # The Veiled Moon service worker keys offline precache by exact URL.
        if path.parts[0] == 'veiled-moon':
            continue
        original = file.read_text(encoding='utf-8')
        directory = '/' + path.parent.as_posix()
        if path.suffix.lower() == '.html' and (base := BASE.search(original)):
            base_url = urlsplit(base[1])
            if base_url.scheme or base_url.netloc:
                continue
            directory = posixpath.normpath(posixpath.join(directory, unquote(base_url.path)))
            if not base_url.path.endswith('/'):
                directory = posixpath.dirname(directory)
        rewritten = CSS_URL.sub(lambda match: replace_reference(match, directory, urls), original)
        if path.suffix.lower() == '.html':
            rewritten = SOURCE_ATTRIBUTE.sub(lambda match: replace_reference(match, directory, urls, version), rewritten)
            if (path.parts[0] == 'route127' and len(path.parts)>2
                    and path.parts[1] in ('devtest', 'playtest')) or path.as_posix() in (
                        'neon-in-the-snow/devtest/index.html', 'my-beautiful-nightmares/devtest/index.html'):
                tag = f'<script src="/artwork-hosting.js?v={version}"></script>'
                rewritten, count = HEAD.subn(lambda match: match[0] + tag, rewritten, count=1)
                if not count:
                    rewritten = tag + rewritten
        if rewritten != original:
            file.write_text(rewritten, encoding='utf-8')
