#!/usr/bin/env python3
"""Stamp every game script in play/index.html with a content version (?v=<hash>).

The server caches versioned scripts for a year, so a returning player loads the game without re-checking
thirty files, and a changed script gets a new URL at once. Run after editing any client script:
python3 scripts/version_scripts.py  (version_art.py runs it too). ScriptVersionsTest fails if a stamp is stale.
"""
import hashlib, os, re

ROOT = os.path.join(os.path.dirname(__file__), '..', 'resources', 'static')
INDEX = os.path.join(ROOT, 'play', 'index.html')


def main():
    html = open(INDEX, encoding='utf-8').read()
    n = 0
    def stamp(m):
        nonlocal n
        path = m.group(1)
        disk = os.path.join(ROOT, path.lstrip('/'))
        if not os.path.exists(disk):
            return m.group(0)
        n += 1
        return '<script src="' + path + '?v=' + hashlib.sha1(open(disk, 'rb').read()).hexdigest()[:10] + '">'
    out = re.sub(r'<script src="(/play/[A-Za-z0-9_./-]+\.js)(?:\?v=[0-9a-f]*)?">', stamp, html)
    open(INDEX, 'w', encoding='utf-8').write(out)
    print(f'{n} scripts versioned')


if __name__ == '__main__':
    main()
