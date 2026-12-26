#!/usr/bin/env python3
"""Copy the pizza test games into beta/ and get them ready for the public beta page.

    python3 tools/import-beta.py <test-kitchen folder> [<850 games folder>] [<driving games folder>]
    python3 tools/import-beta.py --beck <Beck Avenue game folder>

Run it again whenever a test game changes, then bump VERSION in sw.js.
It only writes inside beta/. Songs the arcade already has are played from music/.
"""
import hashlib, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / 'beta'
GAMES = ['rail', 'last', 'proof', 'pinball', 'counter', 'bandit', 'twotag', 'patio', 'split', 'drop', 'cut', 'sort', 'beat', 'escape', 'runaway']
DRIVING = ['pie-or-die', 'no-contact']
SHARED = ['kit.css', 'kit.js', 'kit3.js', 'gamepad.js', 'charts.js', 'lib/three.min.js', 'logo.png']

def beck(src):
    """Slice Quest: Beck Avenue, one folder that uses the gamepad.js already in beta/."""
    dst = OUT / 'beck'
    shutil.rmtree(dst, ignore_errors=True)
    shutil.copytree(src, dst)
    shutil.move(dst / 'cover.jpg', OUT / 'covers' / 'beck.jpg')
    page = dst / 'index.html'
    h = page.read_text().replace('href="../"', 'href="../../beta.html"', 1)
    h = h.replace('</body>', '<script src="../beta.js" defer></script></body>', 1)
    def stamp(m):
        return f'{m.group(1)}"{m.group(2)}?v={hashlib.sha1((dst / m.group(2)).read_bytes()).hexdigest()[:8]}"'
    page.write_text(re.sub(r'(src=|href=)"([\w./-]+\.(?:js|css))"', stamp, h))
    print('Beck Avenue copied into beta/')

def main():
    if sys.argv[1] == '--beck':
        return beck(pathlib.Path(sys.argv[2]))
    src = pathlib.Path(sys.argv[1])
    tag = {}
    for name in SHARED:
        data = (src / name).read_bytes()
        (OUT / name).parent.mkdir(parents=True, exist_ok=True)
        (OUT / name).write_bytes(data)
        tag[name] = hashlib.sha1(data).hexdigest()[:8]
    tag['beta.js'] = hashlib.sha1((OUT / 'beta.js').read_bytes()).hexdigest()[:8]
    (OUT / 'sfx').mkdir(exist_ok=True)
    for f in (src / 'sfx').glob('*.mp3'):
        shutil.copyfile(f, OUT / 'sfx' / f.name)
    live = {f.name for f in (ROOT / 'music').glob('*.mp3')}
    (OUT / 'music').mkdir(exist_ok=True)
    for f in (src / 'music').glob('beat-*.mp3'):
        shutil.copyfile(f, OUT / 'music' / f.name)
    for g in GAMES:
        h = (src / f'{g}.html').read_text()
        h = h.replace('href="index.html"', 'href="../beta.html"', 1)
        if g != 'beat':
            def song(m):
                if m.group(1) not in live:
                    sys.exit(f'{g}: music/{m.group(1)} is not in the arcade')
                return '../music/' + m.group(1)
            h = re.sub(r'(?<![\w/])music/([\w-]+\.mp3)', song, h)
        else:
            # charts.js names the songs, and only the beat-* ones are new
            old = "fetch('music/'+S.id+"
            if old not in h:
                sys.exit('beat: the song loader changed, update this script')
            h = h.replace(old, "fetch((/^beat-/.test(S.id)?'music/':'../music/')+S.id+")
        for name, v in tag.items():
            h = h.replace(f'"{name}"', f'"{name}?v={v}"')
        h = h.replace('</body>', f'<script src="beta.js?v={tag["beta.js"]}" defer></script></body>', 1)
        (OUT / f'{g}.html').write_text(h)
        shutil.copyfile(src / 'shots' / f'{g}.jpg', OUT / 'covers' / f'{g}.jpg')
    if len(sys.argv) > 2:
        covers = pathlib.Path(sys.argv[2]).parent / 'games-covers'
        for f in covers.glob('*.jpg'):
            shutil.copyfile(f, OUT / 'covers' / f'850-{f.name}')
        for d in sorted(pathlib.Path(sys.argv[2]).iterdir()):
            if (d / 'cover.jpg').exists():
                shutil.copyfile(d / 'cover.jpg', OUT / 'covers' / f'850-{d.name}.jpg')
    if len(sys.argv) > 3:
        for g in DRIVING:
            shutil.rmtree(OUT / g, ignore_errors=True)
            shutil.copytree(pathlib.Path(sys.argv[3]) / g, OUT / g)
            shutil.move(OUT / g / 'cover.jpg', OUT / 'covers' / f'{g}.jpg')
            (OUT / g / 'three.min.js').unlink()   # same file as beta/lib/three.min.js
            page = OUT / g / 'index.html'
            h = page.read_text().replace('href="../"', 'href="../../beta.html"').replace('"three.min.js"', '"../lib/three.min.js"')
            def stamp(m):
                f = OUT / g / m.group(2)
                return f'{m.group(1)}"{m.group(2)}?v={hashlib.sha1(f.read_bytes()).hexdigest()[:8]}"'
            h = re.sub(r'(src=|href=)"([\w./-]+\.(?:js|css))"', stamp, h)
            h = h.replace('</body>', f'<script src="../beta.js?v={tag["beta.js"]}" defer></script></body>', 1)
            page.write_text(h)
    print(f'{len(GAMES)} pizza games copied into beta/')

if __name__ == '__main__':
    main()
