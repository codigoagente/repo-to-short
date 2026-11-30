#!/usr/bin/env python3
"""short.py: turn a spec (JSON) into a 9:16 Short with local voice, word-by-word subtitles and music.

Usage:  python3 short.py <spec.json> check        validate the spec (keywords, CTA, length of the script)
        python3 short.py <spec.json> gen          build the piece, synthesise the voice, check it with Whisper
        python3 short.py <spec.json> voice <id>   redo one line after fixing its "dice" (spoken text)
        python3 short.py <spec.json> look         build and save look.png (one frame per scene)
        python3 short.py <spec.json> render       export, review and deliver <platform>.mp4 (+ .md) to $SHORTS_OUT/<clave>/

Environment (all optional):
  SHORTS_HOME   models and the animate engine (setup.sh)   ~/.cache/repo-to-short
  SHORTS_WORK   work folders (~1 GB of frames each)        $SHORTS_HOME/pieces
  SHORTS_OUT    delivery folder                            ./shorts

Spec keys are Spanish because the engine was born on a Spanish channel (codigoagente.blog);
English aliases are accepted at the top level: id/clave, platform/plataforma, lang/idioma,
lines/lineas, scenes/escenas, say/dice, show/muestra, line/linea, type/tipo.
"""
import json, os, re, shutil, subprocess, sys, unicodedata
from PIL import Image

ENGINE = os.path.dirname(os.path.abspath(__file__))
SK = os.path.dirname(ENGINE)
HOME = os.environ.get('SHORTS_HOME', os.path.expanduser('~/.cache/repo-to-short'))
A = os.path.join(HOME, 'animate/plugins/animate/skills/animate')
WORK = os.environ.get('SHORTS_WORK', os.path.join(HOME, 'pieces'))
OUT = os.path.abspath(os.environ.get('SHORTS_OUT', 'shorts'))

# Length in seconds: target and hard limits. `render` refuses to deliver outside the hard limits.
LENGTH = {'youtube': {'target': (28, 37), 'limits': (26, 40), 'lines': 7, 'words': (90, 105)},
          'facebook': {'target': (22, 28), 'limits': (20, 30), 'lines': 6, 'words': (66, 80)}}
LENGTH['tiktok'] = LENGTH['reels'] = LENGTH['facebook']
TYPES = {'titulo', 'numero', 'lista', 'terminal', 'captura', 'compara', 'tarjetas', 'cta_yt', 'cta_fb'}
BRAND = {'url': 'github.com', 'titulo': 'pruébalo gratis', 'tituloFb': 'pruébalo gratis',
         'chipFb': 'enlace en el primer comentario', 'palabraFb': 'enlace'}

if len(sys.argv) < 3:
    sys.exit(__doc__)
spec_path, cmd = os.path.abspath(sys.argv[1]), sys.argv[2]
SPEC_DIR = os.path.dirname(spec_path)


def alias(d, pairs):
    for en, es in pairs:
        if en in d and es not in d:
            d[es] = d.pop(en)
    return d


S = alias(json.load(open(spec_path, encoding='utf-8')),
          [('id', 'clave'), ('platform', 'plataforma'), ('lang', 'idioma'), ('lines', 'lineas'),
           ('scenes', 'escenas'), ('texts', 'textos'), ('brand', 'marca'), ('speed', 'velocidad')])
for l in S['lineas']:
    alias(l, [('say', 'dice'), ('show', 'muestra')])
    l.setdefault('muestra', l['dice'])
for sc in S['escenas']:
    alias(sc, [('line', 'linea'), ('type', 'tipo')])
S.setdefault('idioma', 'es')
MARCA = {**BRAND, **S.get('marca', {})}
P = os.path.join(WORK, f"{S['clave']}-{S['plataforma']}")


def run(*a):
    r = subprocess.run(a, cwd=P, capture_output=True, text=True)
    return r.stdout + r.stderr


def die(msg):
    sys.exit('ERROR: ' + msg)


def norm(w):  # same as VW() in head.html: lower case, letters, digits and dots only
    return ''.join(c for c in w.lower() if c == '.' or unicodedata.category(c)[0] in 'LN')


def validate():
    if S['plataforma'] not in LENGTH:
        die('platform must be youtube, facebook, tiktok or reels')
    lin = {l['id']: [norm(w) for w in l['muestra'].split()] for l in S['lineas']}
    errors = []
    for sc in S['escenas']:
        if sc['tipo'] not in TYPES:
            errors.append(f"scene {sc['linea']}: unknown type {sc['tipo']}")
        if sc['linea'] not in lin:
            errors.append(f"scene {sc['linea']}: no line with that id")
            continue
        if 'https://' in json.dumps(sc, ensure_ascii=False):
            errors.append(f"scene {sc['linea']}: remove 'https://' from scene text (the build rejects it)")
        words = [sc.get(k) for k in ('en', 'capEn', 'bajoEn', 'selloEn', 'subEn', 'extraEn', 'check')]
        words += [it.get('en') for it in sc.get('items', []) if isinstance(it, dict)]
        words += [l.get('en') for l in sc.get('lineas', []) if isinstance(l, dict)]
        words += [sc.get(k, {}).get('en') for k in ('izq', 'der') if isinstance(sc.get(k), dict)]
        if isinstance(sc.get('zoom'), dict):
            words.append(sc['zoom'].get('en'))
        if sc['tipo'] == 'cta_yt':
            words.append(MARCA['url'])
        if sc['tipo'] == 'cta_fb':
            words.append(MARCA['palabraFb'])
        for w in words:
            if isinstance(w, str) and not any(x.startswith(norm(w)) for x in lin[sc['linea']]):
                errors.append(f"scene {sc['linea']}: the word '{w}' is not in that line's 'muestra' "
                              '(the cue would silently fall at the start of the line)')
        if sc['tipo'] == 'captura' and not os.path.exists(asset_path(sc['img'])):
            errors.append(f"scene {sc['linea']}: image {sc['img']} not found (assets/ or spec folder)")
    last = 'cta_yt' if S['plataforma'] == 'youtube' else 'cta_fb'
    if S['escenas'][-1]['tipo'] != last:
        errors.append(f'the last scene must be {last} on {S["plataforma"]}')
    if errors:
        die('spec has errors:\n  ' + '\n  '.join(errors))
    cfg = LENGTH[S['plataforma']]
    n = sum(len(l['dice'].split()) for l in S['lineas'])
    print(f"spec OK: {len(S['lineas'])} lines, {n} spoken words "
          f"(target {cfg['words'][0]}-{cfg['words'][1]} words in {cfg['lines']} lines)")


def asset_path(name):
    a = S.get('assets', {}).get(name)
    if a:
        return os.path.join(SPEC_DIR, a['src']) if not os.path.isabs(a['src']) else a['src']
    return os.path.join(SPEC_DIR, name)


def length(final=False):
    v = json.load(open(P + '/voice.json'))
    d, cfg = v['duration'], LENGTH[S['plataforma']]
    (o0, o1), (l0, l1) = cfg['target'], cfg['limits']
    state = 'OK' if o0 <= d <= o1 else ('WARNING outside target' if l0 <= d <= l1 else 'OUTSIDE LIMITS')
    print(f"length {d:.1f} s · {state} (target {o0}-{o1} s, limits {l0}-{l1} s)")
    if final and state == 'OUTSIDE LIMITS' and '--force' not in sys.argv:
        die('shorten or lengthen the script and run gen again (or pass --force)')
    return d


def ensure_style():
    if not os.path.isdir(A):
        die(f'animate not found in {A}: run scripts/setup.sh first')
    shutil.copytree(os.path.join(SK, 'styles', 'dark'), os.path.join(A, 'styles', 'dark'), dirs_exist_ok=True)


def geom(sc):
    iw, ih = sc['iw'], sc['ih']; w = sc.get('w', 880); x = (1080 - 140 - w) / 2 + 10
    h = min(sc.get('maxh', 640), w * ih / iw); ww = h * iw / ih; xx = x + (w - ww) / 2
    y = sc.get('y', 600 if sc.get('titulo') else 560)
    return lambda px, py: (round(xx + px * ww / iw), round(y + py * ww / iw))


def gen():
    validate(); ensure_style()
    if os.path.exists(P): shutil.rmtree(P)
    shutil.copytree(os.path.join(SK, 'template'), P); os.makedirs(P + '/assets', exist_ok=True)
    pj = json.load(open(P + '/piece.json'))
    pj.update(name=os.path.basename(P), title=os.path.basename(P))
    json.dump(pj, open(P + '/piece.json', 'w'), indent=1)
    names = set(S.get('assets', {})) | {sc['img'] for sc in S['escenas'] if sc['tipo'] == 'captura'}
    for name in names:
        a = S.get('assets', {}).get(name, {})
        im = Image.open(asset_path(name))
        if a.get('crop'): im = im.crop(tuple(a['crop']))
        im.convert('RGB').save(P + '/assets/' + name)
    json.dump({'voz': S.get('voz', 1), 'velocidad': S.get('velocidad', 1.08), 'idioma': S['idioma'],
               'lineas': S['lineas']}, open(P + '/guion.json', 'w'), ensure_ascii=False, indent=1)
    esc = S['escenas']
    for sc in esc:
        if sc['tipo'] == 'captura':
            im = Image.open(P + '/assets/' + sc['img']); sc['iw'], sc['ih'] = im.size
    h = open(P + '/src/head.html').read()
    rows = ',\n'.join(f"  ['{sc['linea']}', 'S{i}', '{sc['tipo']}']" for i, sc in enumerate(esc))
    h = re.sub(r"const ESCENAS = \[.*?\];", "const ESCENAS = [\n" + rows + "\n];", h, flags=re.S)
    h = h.replace('<html>', f'<html lang="{S["idioma"]}">')
    open(P + '/src/head.html', 'w').write(h)
    js = ['// generated by short.py from ' + os.path.basename(spec_path),
          'const MARCA = ' + json.dumps(MARCA, ensure_ascii=False) + ';',
          'const SPEC = ' + json.dumps(esc, ensure_ascii=False) + ';']
    hits, keys, zooms = [], [], {}
    for i, sc in enumerate(esc):
        for k in ('en', 'capEn', 'bajoEn', 'selloEn', 'check'):
            if isinstance(sc.get(k), str): hits.append(f"VW({sc['linea']!r}, {sc[k]!r})")
        for it in sc.get('items', []) if isinstance(sc.get('items'), list) else []:
            if isinstance(it, dict) and it.get('en'): hits.append(f"VW({sc['linea']!r}, {it['en']!r})")
        if sc['tipo'] == 'terminal':
            for l in sc['lineas']:
                if l.get('prompt'):
                    t0 = f"VW({sc['linea']!r}, {l['en']!r}) + ({l.get('d', -0.2)})" if l.get('en') else 'E0'
                    keys.append(f"[{t0}, {t0} + {len(l['s']) / 30:.2f}]")
        if sc['tipo'] == 'captura' and sc.get('zoom'):
            z = sc['zoom']; X, Y = geom(sc)(z['x'], z['y'])
            zooms[i] = f"[[VW({sc['linea']!r}, {z['en']!r}) - 0.3, {z.get('z', 1.6)}, {X}, {Y}, 0.6]]"
    cue = MARCA['url'] if esc[-1]['tipo'] == 'cta_yt' else MARCA['palabraFb']
    if esc[-1]['tipo'] == 'cta_yt': hits.append(f"VW({esc[-1]['linea']!r}, {cue!r})")
    js.append(f"Object.assign(TIMELINE.cues, {{ url: VW({esc[-1]['linea']!r}, {cue!r}) }});")
    js.append('TIMELINE.hits = [' + ', '.join(hits) + '].sort((a, b) => a - b);')
    js.append('TIMELINE.keys = [' + ', '.join(keys) + '];')
    js.append('TIMELINE.zooms = {' + ', '.join(f'{k}: {v}' for k, v in zooms.items()) + '};')
    for i in range(len(esc)): js.append(f"function S{i}() {{ R[SPEC[{i}].tipo](SPEC[{i}]); }}")
    open(P + '/src/scenes.js', 'w').write('\n'.join(js) + '\n')
    print(run('python3', os.path.join(SK, 'scripts/voice.py'), '.'))
    print(run('node', A + '/tools/voice.mjs', '.'))
    length()


if cmd == 'check':
    validate()
elif cmd == 'gen':
    gen()
elif cmd == 'voice':
    validate()
    g = json.load(open(P + '/guion.json')); g['lineas'] = S['lineas']
    json.dump(g, open(P + '/guion.json', 'w'), ensure_ascii=False, indent=1)
    print(run('python3', os.path.join(SK, 'scripts/voice.py'), '.', '--line', sys.argv[3]))
    print(run('node', A + '/tools/voice.mjs', '.'))
    length()
elif cmd == 'look':
    ensure_style()
    print(run('node', A + '/tools/build.mjs', '.'))
    v = json.load(open(P + '/voice.json')); ts = [l['t0'] + 0.85 * (l['t1'] - l['t0']) for l in v['lines']]
    ts[-1] = v['duration'] - 0.3
    print(run('node', A + '/tools/still.mjs', '.', ','.join(f'{t:.2f}' for t in ts), 'look.png', '--scale', '0.4'))
    print('open', P + '/look.png'); length()
elif cmd == 'render':
    ensure_style(); length(final=True)
    print(run('node', A + '/tools/build.mjs', '.')[-200:])
    print(run('node', A + '/tools/export.mjs', '.', '--share')[-200:])
    rv = run('node', A + '/tools/review.mjs', '.')
    print('\n'.join(l for l in rv.splitlines() if re.search(r'^text:|FAIL  |loudness|dead beats:', l)))
    D = os.path.join(OUT, S['clave']); os.makedirs(D, exist_ok=True)
    shutil.copy(P + '/renders/share.mp4', f"{D}/{S['plataforma']}.mp4")
    shutil.rmtree(P + '/frames', ignore_errors=True)  # frames weigh ~1 GB
    if S.get('textos'):
        open(f"{D}/{S['plataforma']}.md", 'w', encoding='utf-8').write(S['textos'])
    print('OK', D, f"{length():.1f}s")
else:
    die(__doc__)
