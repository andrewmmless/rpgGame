#!/usr/bin/env python3
"""Stamp every image in play/art-manifest.js with a content version (?v=<hash>).

The server caches versioned art for a year, so a replaced picture gets a new URL and players see it
at once after a deploy, while unchanged art is never downloaded twice. Run by optimize_art.py; safe to
run on its own after editing art by hand: python3 scripts/version_art.py
"""
import hashlib, json, os, re, sys

ROOT = os.path.join(os.path.dirname(__file__), '..', 'resources', 'static')
MANIFEST = os.path.join(ROOT, 'play', 'art-manifest.js')


def main():
    text = open(MANIFEST, encoding='utf-8').read()
    m = re.search(r'const ART_FILES=(\{.*\});', text, re.S)
    if not m:
        print('art-manifest.js: ART_FILES not found'); return 1
    files = json.loads(m.group(1))
    missing = 0
    for entry in files.values():
        path = entry['src'].split('?')[0]
        disk = os.path.join(ROOT, path.lstrip('/'))
        if not os.path.exists(disk):
            missing += 1; entry['src'] = path; continue
        digest = hashlib.sha1(open(disk, 'rb').read()).hexdigest()[:10]
        entry['src'] = path + '?v=' + digest
    out = text[:m.start(1)] + json.dumps(files, separators=(',', ':')) + text[m.end(1):]
    open(MANIFEST, 'w', encoding='utf-8').write(out)
    print(f'{len(files)} images versioned, {missing} missing on disk')
    # art-manifest.js just changed: re-stamp the scripts in index.html
    import importlib.util
    spec = importlib.util.spec_from_file_location('version_scripts', os.path.join(os.path.dirname(__file__), 'version_scripts.py'))
    mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod); mod.main()
    return 0


if __name__ == '__main__':
    sys.exit(main())
