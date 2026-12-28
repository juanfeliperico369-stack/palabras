# El vocabulario del juego. Cada renglón es una idea y cada archivo, una lengua: así «casa», «house» y «家» comparten número.
# Sale de las tablas de traducción y las definiciones del Wikcionario (CC BY-SA 4.0, vía kaikki.org) y de la frecuencia de uso
# de wordfreq (CC BY-SA 4.0). Uso: python3 tools/lexico.py <carpeta con en*.jsonl, es.jsonl…>  →  datos/lexico/*.txt
import collections, glob, json, re, sys, unicodedata
from pathlib import Path
from wordfreq import top_n_list, zipf_frequency as z
from pypinyin import lazy_pinyin, Style
from opencc import OpenCC
C = Path(sys.argv[1]); SAL = Path(__file__).resolve().parent.parent / 'datos' / 'lexico'; simple = OpenCC('t2s').convert
L = ['es', 'en', 'fr', 'pt', 'it', 'de', 'ru', 'ja', 'zh', 'hi', 'ko']; TOPE = 5200
FUERA_T = {'archaic', 'obsolete', 'dated', 'historical', 'vulgar', 'slang', 'derogatory', 'offensive', 'nonstandard', 'rare', 'literary', 'poetic', 'dialectal', 'regional', 'humorous', 'attributive', 'misspelling', 'plural', 'honorific', 'colloquial', 'informal', 'standalone', 'euphemistic', 'diminutive', 'augmentative', 'childish', 'abstract', 'perfective'}
NEUTRO = {'masculine', 'feminine', 'neuter', 'common', 'imperfective', 'perfective', 'inanimate', 'animate', 'singular', 'formal', 'transitive', 'intransitive', 'reflexive', 'hiragana', 'katakana', 'kanji', 'invariable', 'concrete', 'masculine-usually', 'by-personal-gender', 'uncountable', 'countable', 'Brazil', 'Spain', 'Latin-America', 'Mandarin', 'Hindi'}
# Es para todo público: estas ideas no salen en los tableros.
FEO = set('''sex sexy sexual sexuality penis vagina breast breasts anus rape rapist porn pornography prostitute prostitution brothel whore bitch slut bastard fuck shit crap piss ass asshole dick cock pussy cunt orgasm erection erotic nude naked nudity masturbate masturbation condom semen sperm fetish incest pedophile abortion suicide suicidal genocide holocaust nazi terrorist terrorism torture slave slavery corpse murder murderer kill killer killing massacre slaughter execution hang strangle stab cocaine heroin marijuana cannabis meth drug drugs addict cigarette cigar tobacco vodka whiskey whisky rum gin drunk drunkard damn hell nigger negro faggot fag gay lesbian homosexual transgender tits tit boob boobs butt buttocks bum arse fart poop feces excrement urine urinate vomit lust seduce virgin virginity mistress concubine gun rifle pistol bomb bullet missile grenade weapon warhead gang mafia molest abuse harass harassment racist racism racial supremacy cancer tumor retard retarded idiot moron stupid ugly fat bra panties lingerie thong intercourse genital genitals testicle testicles ejaculation pimp hooker stripper harlot kidnapper hostage behead cannibal necrophilia zoophilia bugger wanker crack jew jewish muslim christian islam blowjob horny kinky lynch gore noose hatred hater hate terror castrate castration eunuch hemorrhoid enema douche menstruation menstrual uterus womb ovary scrotum clitoris vulva nipple prick screw bang knob shag tramp dyke queer sodomy bestiality'''.split())
FEO_L = {'es': 'coger puta puto mierda culo polla verga pene teta tetas maricón pito concha chocho pijo cabrón joder coño follar raza zorra marica'.split(), 'pt': 'puta merda cu caralho foder pau rola bicha buceta raça pica pinto veado cacete'.split(), 'it': 'cazzo merda culo figa fica troia puttana scopare finocchio uccello razza pene'.split(), 'fr': 'con cul bite pute merde chatte baiser queue race salope foutre'.split(), 'de': 'ficken scheiße arsch fotze hure schwanz rasse bumsen'.split(), 'ru': 'хуй пизда сука член голубой раса блядь'.split(), 'en': 'cum'.split(), 'ja': ['しり', '尻', 'ちんこ', 'まんこ', 'くそ'], 'zh': [], 'hi': ['लंड', 'चूत'], 'ko': ['섹스']}
# Sentidos que la tabla pone de primeros y nadie espera (la fecha que es un dátil).
SALTA = {(w, p) for p, ws in {'noun': 'win fine felt leading straight pick trump fan lord stage cover pass die couch content being call saw date are orange beta match bank bill mine row file lie might may will can must second well like china turkey bear mark', 'adj': 'record cover content country level chocolate audio orange kind', 'verb': 'race stuff record fire picture amount cover credit heart staff stock state book face court let please mean own like even season circle bear wound will', 'adv': 'first back'}.items() for w in ws.split()}
# Donde el primer sentido no es el corriente, se nombra el que sí lo es.
SENTIDO = {('heart', 'noun'): 'an organ', ('staff', 'noun'): 'employees', ('record', 'noun'): 'information put', ('range', 'noun'): 'selection', ('lead', 'noun'): 'chemical', ('fair', 'adj'): 'just', ('fair', 'noun'): 'market', ('character', 'noun'): 'being in a story', ('term', 'noun'): 'word or phrase', ('stock', 'noun'): 'store of goods', ('match', 'noun'): 'sporting', ('stand', 'noun'): 'small building', ('credit', 'noun'): 'privilege'}
PREFIERE = {('poor', 'adj', 'es'): 'pobre', ('answer', 'noun', 'es'): 'respuesta', ('phone', 'noun', 'es'): 'teléfono', ('guess', 'verb', 'es'): 'adivinar', ('gold', 'noun', 'es'): 'oro', ('blood', 'noun', 'es'): 'sangre', ('military', 'noun', 'es'): 'ejército'}
kana = re.compile(r'^[\u3041-\u3096\u30a1-\u30faー]+$'); hira = lambda s: ''.join(chr(ord(c) - 96) if '\u30a1' <= c <= '\u30f6' else c for c in s)
LETRAS = {'es': 'a-zñáéíóúü', 'en': 'a-z', 'fr': 'a-zàâäçéèêëîïôöùûüÿœæ', 'pt': 'a-zàáâãçéêíóôõúü', 'it': 'a-zàèéìíîòóùú', 'de': 'a-zäöüß', 'ru': 'а-яё', 'zh': '\u4e00-\u9fff', 'hi': '\u0901-\u0963', 'ko': '가-힣', 'ja': '\u3041-\u3096ー'}
def limpiar(l, w, alt, rom):
    w = re.sub(r'\s*\([^)]*\)', '', w).strip()
    if l == 'zh': w = simple(w.split('/')[-1].strip())
    lec = ''
    if l == 'ru': lec = w; w = unicodedata.normalize('NFC', re.sub('[\u0301\u0300]', '', unicodedata.normalize('NFD', w).replace('и\u0306', 'й').replace('е\u0308', 'ё')))
    if l == 'ru' and lec == w: lec = ''
    if l == 'ja':
        for t in [w] + re.split(r'[,、 ]+', alt or ''):
            if kana.match(t): lec = t; break
        if not lec: return None
    if l == 'zh': lec = ' '.join(lazy_pinyin(w, style=Style.TONE))
    if l == 'hi': lec = (rom or '').split(',')[0].strip()
    return unicodedata.normalize('NFC', w), lec
gen = lambda t: 'n' if 'neuter' in t else ('mf' if 'masculine' in t and 'feminine' in t else 'm' if 'masculine' in t else 'f' if 'feminine' in t else '')
POS = {'noun': 's', 'verb': 'v', 'adj': 'a', 'adv': 'd', 'num': 'n', 'intj': 'i', 'pron': 'p', 'prep': 'r', 'conj': 'c'}
SILABA = '[\u0915-\u0939\u0958-\u095f]\u093c?(?:\u094d[\u0915-\u0939]\u093c?)*[\u093e-\u094c]?[\u0901-\u0903]?\u094d?|[\u0905-\u0914][\u0901-\u0903]?|.'
ideas = []; vistas = set()
for f in glob.glob(str(C / 'en*.jsonl')):
    for ren in open(f):
        x = json.loads(ren); w = x['w']; p = POS.get(x['p'])
        if not p or not re.match(r'^[a-z]{2,14}$', w) or w in FEO or (w, x['p']) in SALTA or (w, p) in vistas or z(w, 'en') < 3.05: continue
        vistas.add((w, p)); por = collections.OrderedDict()
        for lc, t, rom, se, tg, alt in x['tr']: por.setdefault(se, []).append(('zh' if lc == 'cmn' else lc, t, rom, tg, alt))
        cands = []
        for k, (se, ts) in enumerate(por.items()):
            q = {}
            for lc, t, rom, tg, alt in ts:
                if any(g[0].isupper() and g not in NEUTRO for g in tg) or (FUERA_T - {'perfective'}) & set(tg) or ('perfective' in tg and 'imperfective' not in tg): continue
                r = limpiar(lc, t, alt, rom)
                if not r or not r[0] or len(r[0]) > 26 or '/' in r[0] or r[0][0] in '-~' or r[0][-1] in '-~': continue
                if lc == 'zh' and re.search('[^\u4e00-\u9fff]', r[0]): continue
                f_ = (9 if PREFIERE.get((w, x['p'], lc)) == r[0] else 0) + z(r[0], lc) - 0.55 * len(q.get(lc, [])) - (0.5 if ' ' in r[0] else 0) - (2 if '-' in r[0] else 0)
                q.setdefault(lc, []).append((f_, r[0], r[1], gen(tg)))
            if re.search(r'vulgar|sexual|slang|drug|intercourse', se): continue
            cands.append((len(q) - 0.9 * k, -k, se, q))
        if not cands: continue
        n, _, se, q = next((c for c in cands if (w, x['p']) in SENTIDO and SENTIDO[w, x['p']] in c[2] and len(c[3]) >= 8), None) or next((c for c in cands if len(c[3]) >= 9), None) or max(cands, key=lambda c: c[:2])  # el primer sentido es casi siempre el corriente
        if len(q) < 8: continue
        d = {lc: max(v)[1:] + (max(v)[0] % 9,) for lc, v in q.items()}; d['en'] = (w, '', '', z(w, 'en')); ideas.append((z(w, 'en') + 0.06 * len(q) - (0.7 if p not in 'sva' else 0), w, p, d))
ideas.sort(key=lambda i: -i[0])
# Dos ideas que dan las mismas palabras en casi todas las lenguas son la misma: queda la más usada.
fin = []; firmas = collections.Counter()
for i in ideas:
    fs = [(l, i[3][l][0], i[2]) for l in L if l in i[3]]
    if sum(firmas[f] > 0 for f in fs if f[0] != 'en') >= 6: continue
    for f in fs: firmas[f] += 1
    fin.append(i)
    if len(fin) >= TOPE: break
# La casa de cada palabra: entre las ideas que la usan, la más corriente. Las demás la muestran como significado, pero no la ponen a jugar.
casa = {}
for n, (_, w, p, d) in enumerate(fin):
    for l, v in d.items():
        k = (l, v[0].lower() if l != 'de' else v[0]); m = v[3] + (0.4 if p == 's' else 0) + 0.25 * z(w, 'en')
        if k not in casa or m > casa[k][0]: casa[k] = (m, n)
DEF = {}
VIEJO = re.compile(r'obsol|archa|anticuad|desus|vieilli|veralt|desuet|устар|ancient|古', re.I)
for l in ['es', 'fr', 'pt', 'it', 'de', 'ru', 'ja', 'zh', 'en']:
    for f in glob.glob(str(C / ('en?.jsonl' if l == 'en' else f'{l}.jsonl'))):
        for ren in open(f):
            x = json.loads(ren); w = simple(x['w']) if l == 'zh' else x['w']; p = POS.get(x['p'])
            for g, tg in x['g']:
                if any(VIEJO.search(t) for t in tg) or VIEJO.search(g[:20]) or 'по значению' in g or g.startswith('к нареч'): continue
                if l == 'zh': g = simple(g)
                g = re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]|^\([^)]*\)\s*', '', g)).strip(); g = re.sub(r'^([а-я]+\.\s?)+(, |\s)*', '', g) if l == 'ru' else g
                t = 60 if l in ('ja', 'zh') else 120
                if len(g) > t: g = re.split(r'[.;:。；]\s?', g)[0]
                if len(g) > t: g = g[:t].rsplit(' ' if t == 120 else '、', 1)[0].rstrip(',;') + '…'
                g = g.rstrip('.。;')
                if len(g) < 4 or '|' in g or w.lower() == g.lower() or re.search(r'^(Forma|Plural|Variante|Grafía|Pluriel|Variant|Alternative)', g): continue
                DEF.setdefault((l, w, p), g); break
SAL.mkdir(parents=True, exist_ok=True); cuenta = {}
for l in L:
    ls = []; jug = 0
    for n, (_, w, p, d) in enumerate(fin):
        v = d.get(l)
        if not v: ls.append(''); continue
        q, lec, g, _f = v; base = hira(lec) if l == 'ja' else q.lower(); f = z(q, l)
        largo = len(re.findall(SILABA, base)) if l == 'hi' else len(base)
        r = {'zh': (2, 4), 'ja': (2, 6), 'hi': (2, 6), 'ko': (2, 4)}.get(l, (3, 9)); k = q.lower() if l != 'de' else q
        juega = casa[(l, k)][1] == n and re.match(f'^[{LETRAS[l]}]+$', base) and r[0] <= largo <= r[1] and f >= 2.4 and base not in FEO_L[l] and q.lower() not in FEO_L[l] and p in 'svadni' and not (l == 'zh' and base[-1] == '的') and not (l == 'ko' and base[-1] == '의' and len(base) > 2)
        jug += bool(juega); df = DEF.get((l, q, p), '') if juega else ''
        ls.append('|'.join([q, lec if lec != q else '', g if p == 's' else '', str(round(f * 10)) if juega else '', df]).rstrip('|'))
    (SAL / f'{l}.txt').write_text('\n'.join(ls), encoding='utf-8'); cuenta[l] = (sum(1 for x in ls if x), jug, sum(1 for x in ls if x.count('|') == 4))
(SAL / 'clases.txt').write_text(''.join(i[2] for i in fin))
# Palabras de más: las que el jugador puede armar aunque no estén en el tablero. Así no se le rechaza una palabra buena.
val = {simple(json.loads(r)['w']) for r in open(C / 'zh.jsonl')}
for l in L:
    s = set()
    for w in top_n_list(l, 24000 if l in ('ru', 'de', 'es', 'it', 'pt', 'fr') else 15000):
        if l == 'zh': w = simple(w)
        if not re.match(f'^[{LETRAS[l]}]+$', w) or w in FEO or w in FEO_L[l]: continue
        if l in ('zh', 'ko', 'hi') and not 2 <= len(w) <= (4 if l != 'hi' else 9): continue
        if l == 'zh' and w not in val or l == 'ja': continue
        if l not in ('zh', 'ko', 'hi') and not 3 <= len(w) <= 8: continue
        if l not in ('en', 'zh', 'ko', 'hi', 'ru') and z(w, 'en') > z(w, l) + 0.2: continue
        s.add(w)
    o = sorted(s); a = ''; r = []
    for w in o:
        i = 0
        while i < min(len(a), len(w), 9) and a[i] == w[i]: i += 1
        r.append(f'{i}{w[i:]}'); a = w
    (SAL / f'extra-{l}.txt').write_text(''.join(r), encoding='utf-8')
print(len(fin), cuenta)
