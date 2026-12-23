#!/usr/bin/env python3
"""Review Commons search candidates, then import an explicitly selected, licensed file.
python3 scripts/import-car-photos.py --model m0 --search
python3 scripts/import-car-photos.py --model m0 --file 'File:EXACT_FILENAME.jpg'
The operator must confirm that the candidate depicts the stated model/generation.
"""
import argparse
import hashlib
import html
import json
import re
import urllib.parse
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
API = 'https://commons.wikimedia.org/w/api.php'
AGENT = 'MotorEmpire/0.1 (vehicle photo attribution; Supreme Tech)'
LICENSES = {'CC0', 'CC BY 2.0', 'CC BY 2.5', 'CC BY 3.0', 'CC BY 4.0',
            'CC BY-SA 2.0', 'CC BY-SA 2.5', 'CC BY-SA 3.0', 'CC BY-SA 4.0', 'Public domain'}

def get(url):
    # urllib inherits the Cloud proxy and CA configuration; do not bypass policy.
    return urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': AGENT}), timeout=30)

def query(params):
    with get(API + '?' + urllib.parse.urlencode({'format': 'json', 'formatversion': 2, **params})) as response:
        return json.load(response)

def plain(value):
    return html.unescape(re.sub(r'<[^>]+>', '', value)).strip()

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--model', required=True)
    choice = parser.add_mutually_exclusive_group(required=True)
    choice.add_argument('--search', action='store_true')
    choice.add_argument('--file')
    parser.add_argument('--variant', help='Visually verified generation/trim, not an inferred badge')
    parser.add_argument('--year-from', type=int, help='First visually verified compatible model year')
    parser.add_argument('--year-to', type=int, help='Last visually verified compatible model year')
    args = parser.parse_args()
    models = json.loads((ROOT/'src/game/real-models.json').read_text())
    model = next((m for m in models if m['id'] == args.model), None)
    if not model:
        raise ValueError('Unknown model ID')
    if args.search:
        data = query({'action': 'query', 'generator': 'search', 'gsrsearch': f'"{model["brand"]} {model["name"]}"', 'gsrnamespace': 6, 'gsrlimit': 8, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata'})
        for page in data.get('query', {}).get('pages', []):
            info = page.get('imageinfo', [{}])[0]
            meta = info.get('extmetadata', {})
            print(json.dumps({'file': page['title'], 'source': info.get('descriptionurl'), 'license': meta.get('LicenseShortName', {}).get('value'), 'author': plain(meta.get('Artist', {}).get('value', ''))}, ensure_ascii=False))
        print('Review the source page and the depicted generation before selecting --file.')
        return
    if not args.variant or not args.variant.strip() or args.year_from is None or args.year_to is None:
        raise ValueError('Import requires reviewed --variant, --year-from and --year-to')
    if not (model['yearFrom'] <= args.year_from <= args.year_to <= model['yearTo']):
        raise ValueError('Reviewed photo years must be inside the catalogue model range')
    if not args.file.startswith('File:'):
        raise ValueError('Use an exact Commons File: title, not a guessed URL')
    data = query({'action': 'query', 'titles': args.file, 'prop': 'imageinfo', 'iiprop': 'url|extmetadata|mime', 'iiurlwidth': 1280})
    info = data['query']['pages'][0]['imageinfo'][0]
    meta = info['extmetadata']
    license_name = plain(meta.get('LicenseShortName', {}).get('value', ''))
    license_url = meta.get('LicenseUrl', {}).get('value', '')
    author = plain(meta.get('Artist', {}).get('value', ''))
    source = info['descriptionurl']
    if license_name not in LICENSES or not author:
        raise ValueError('Unreviewed license or missing author: import refused')
    if license_url.startswith('//'):
        license_url = 'https:' + license_url
    if not license_url.startswith('https://'):
        raise ValueError('Missing HTTPS license reference: import refused')
    if info.get('mime') not in ('image/jpeg', 'image/png'):
        raise ValueError('Only JPEG/PNG photographs are accepted')
    photo_url = info.get('thumburl', info['url'])
    if urllib.parse.urlparse(photo_url).hostname != 'upload.wikimedia.org':
        raise ValueError('Unexpected image host')
    extension = '.png' if info['mime'] == 'image/png' else '.jpg'
    destination = ROOT/'public/cars/photos'/f'{model["id"]}{extension}'
    manifest_path = ROOT/'src/game/photos.json'
    manifest = json.loads(manifest_path.read_text())
    if model['id'] in manifest or destination.exists():
        raise ValueError('Existing photo preserved; review a replacement separately')
    with get(photo_url) as response:
        blob = response.read(8 * 1024 * 1024 + 1)
    if len(blob) > 8 * 1024 * 1024:
        raise ValueError('Image exceeds 8 MB')
    if not (blob.startswith(b'\xff\xd8\xff') or blob.startswith(b'\x89PNG\r\n\x1a\n')):
        raise ValueError('Unexpected image bytes')
    destination.parent.mkdir(parents=True, exist_ok=True)
    destination.write_bytes(blob)
    manifest[model['id']] = {'image': '/cars/photos/' + destination.name, 'author': author,
        'license': license_name, 'licenseUrl': license_url, 'source': source,
        'fileTitle': args.file, 'sha256': hashlib.sha256(blob).hexdigest(),
        'yearFrom': args.year_from, 'yearTo': args.year_to, 'variant': args.variant.strip()}
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n')
    print(f'Imported {model["brand"]} {model["name"]}: {license_name}; credits saved in photos.json')

if __name__ == '__main__':
    main()
