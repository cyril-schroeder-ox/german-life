"""Records every text of the game.

  node src/audio/strings.mjs 14 > /tmp/strings.json
  python3 src/audio/gen.py /tmp/strings.json <supertonic folder> <whisper folder> <work folder>

Voices: Supertonic 3 (sherpa-onnx-supertonic-3-tts-int8, https://github.com/k2-fsa/sherpa-onnx/releases/tag/tts-models), a woman for
words, a woman and a man in turn for sentences, the man for English. Each clip is checked by speech recognition (sherpa-onnx-whisper-small, release
asr-models) and spoken again when it was not understood. Texts that begin with E: are English, for the hands-free review. Needs pip sherpa-onnx numpy, ffmpeg with libopus.
Output: ../german-life-audio/audio/index.json {packs:[{f,n}], c:{fnv1a(text):[pack,offset,length]}} and pNN-hash.webm, WebM/Opus clips.
Clips in the work folder are kept, so a rerun only records new texts. Packs that exist are kept too and new ones are added, so that phones
only download what is new; FULL=1 packs everything afresh and drops texts that are gone.
"""
import difflib, json, os, re, subprocess, sys
from multiprocessing import Pool

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '../..'))
OUT = os.environ.get('AUDIO_OUT') or os.path.join(os.path.dirname(ROOT), 'german-life-audio', 'audio')
WOMAN, MAN, PACK = 3, 5, 1 << 20


def fnv(t):
    h = 0x811c9dc5
    b = t.encode('utf-16-le')
    for i in range(0, len(b), 2):
        h = ((h ^ (b[i] | b[i + 1] << 8)) * 16777619) & 0xffffffff
    return '%08x' % h


ONES = 'null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'.split()
TENS = '- - zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'.split()


def num(n, end=True):
    if n < 20:
        return 'ein' if n == 1 and not end else ONES[n]
    if n < 100:
        return (num(n % 10, False) + 'und' if n % 10 else '') + TENS[n // 10]
    for size, name in ((1000, 'tausend'), (100, 'hundert')):
        if n >= size:
            return num(n // size, False) + name + (num(n % size) if n % size else '')


def year(n):
    return num(n // 100) + 'hundert' + (num(n % 100) if n % 100 else '') if 1100 <= n < 2000 else num(n)


def ordinal(n, end):
    return ({1: 'erst', 3: 'dritt', 7: 'siebt', 8: 'acht'}.get(n) or num(n) + ('t' if n < 20 else 'st')) + end


MONTH = 'Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember'
LETTERS = {'Sonnabend': 'Sonn-Abend', 'DDR': 'De-De-Er', 'WG': 'Weh-Geh', 'ICE': 'I-Ce-E', 'EC': 'E-Ce', 'PIN': 'Pin', 'LKW': 'El-Ka-We', 'PKW': 'Pe-Ka-We', 'TÜV': 'Tüff', 'MfG': 'Em-Eff-Geh', '20*C+M+B*27': 'zwanzig, Ce, Em, Be, siebenundzwanzig', "O'zapft": 'Ozapft', 'CD': 'Ce-De',
           'km/h': 'Kilometer pro Stunde', 'km': 'Kilometer', 'kg': 'Kilo', 'z. B.': 'zum Beispiel', 'Nr.': 'Nummer', 'Str.': 'Straße', 'ca.': 'circa', '€': 'Euro', '%': 'Prozent', '&': 'und', 'EU': 'E-U', 'VHS': 'Vau-Ha-Ess', 'OV': 'O-Vau', 'EG': 'E-Geh', 'cm': 'Zentimeter', 'WLAN': 'Weh-Lahn', 'Pst': 'Pscht', 'Zi. heißt': 'Zett, Ie, heißt', 'Blk. heißt': 'Be, El, Ka, heißt', 'Zi.,': 'Zimmer,', 'Blk.,': 'Balkon,', 'Zi': 'Zimmer', 'Blk': 'Balkon',
           'Ärztin': 'Ährztin', 'Igel': 'Iegel', 'mähen': 'mä-en', 'dauern': 'dau-ern', 'verzieh': 'verzieh,'}  # the last ones are unclear as they are written


def aloud(s):
    if s.startswith('E:'):
        return s[2:]
    s = s.lstrip('♀♂')
    for a, b in LETTERS.items():
        s = re.sub(r'(?<!\w)' + re.escape(a) + r'(?!\w)', b, s)
    s = re.sub(r'(?<=\d)–(?=\d)', ' bis ', re.sub(r'(?<=\d) (?=\d{3}\b)', '', s))
    s = re.sub(r'(\d+)\. (?=(Stock)|bis )', lambda m: ordinal(int(m[1]), 'er' if m[2] else 'en') + ' ', s)
    s = re.sub(r'(\d+)\. (?=' + MONTH + ')', lambda m: ordinal(int(m[1]), 'en' if re.search(r'\b(am|vom|zum|bis|den|dem)\s$', s[:m.start()], re.I) else 'e') + ' ', s)
    s = re.sub(r'(\d+),(\d\d) Euro', lambda m: num(int(m[1]), False) + ' Euro' + (' ' + num(int(m[2])) if int(m[2]) else ''), s)
    s = re.sub(r'(?<!\d)(0\d+|\d{5})(?!\d)', lambda m: ' '.join(ONES[int(c)] for c in m[1]), s)
    s = re.sub(r'(\d+),(\d+)', lambda m: num(int(m[1])) + ' Komma ' + ' '.join(ONES[int(c)] for c in m[2]), s)
    s = re.sub(r'(\d+)([a-z])\b', lambda m: num(int(m[1])) + ' ' + {'a': 'Ah', 'b': 'Be', 'c': 'Ce'}.get(m[2], m[2]), s)
    s = re.sub(r'(\d+)(?= Uhr| Euro)', lambda m: num(int(m[1]), False), s)
    s = re.sub(r'(?<!\d)(1[1-9]\d\d)(?!\d)', lambda m: year(int(m[1])), s)
    s = re.sub(r'\d+', lambda m: num(int(m[0])), s)
    return re.sub('[\U0001F000-\U0001FFFF]', '', s).replace('…', '.').replace('„', '').replace('“', '').replace(' .', '.')


def plain(s):
    s = re.sub(r'\s*([+=–-])\s*(?=\d)', lambda m: {'+': ' plus ', '=': ' ist '}.get(m[1], ' minus '), s)  # recognition writes 8+1=9
    s = re.sub(r'(\d+)[.:](\d\d) Uhr', r'\1 Uhr \2', s)
    s = (aloud(s) if s.startswith('E:') else re.sub(r'\d+', lambda m: num(int(m[0])), aloud(s))).lower()
    return re.sub(r'[^a-zäöü]', '', s.replace('ß', 'ss'))


def sound(s):
    """Spelling that sounds alike becomes the same, for words heard on their own: teuer = Toya."""
    for a, b in (('chs', 'x'), ('sch', 'S'), ('sh', 'S'), ('ch', 'C'), ('ck', 'k'), ('ph', 'f'), ('th', 't'), ('dt', 't'), ('äu', 'oi'), ('eu', 'oi'), ('oy', 'oi'), ('ai', 'ei'),
                 ('ay', 'ei'), ('ey', 'ei'), ('ie', 'i'), ('v', 'f'), ('c', 'k'), ('y', 'i'), ('ä', 'e'), ('qu', 'kw'), ('z', 'ts')):
        s = s.replace(a, b)
    s = re.sub(r'(?<=[aeiouöü])h', '', re.sub(r'er$', 'a', s))
    s = re.sub(r'(.)\1+', r'\1', s)
    return s[:-1] + {'d': 't', 'b': 'p', 'g': 'k'}.get(s[-1], s[-1]) if s else s


def alike(a, b):
    return max(difflib.SequenceMatcher(None, f(a), f(b), autojunk=False).ratio() for f in (str, sound))


TTS = ASR = None
EARS = {}


def init(tts, asr):
    global TTS, ASR
    import sherpa_onnx as so
    p = tts + '/'
    TTS = so.OfflineTts(so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(num_threads=1, supertonic=so.OfflineTtsSupertonicModelConfig(
        duration_predictor=p + 'duration_predictor.int8.onnx', text_encoder=p + 'text_encoder.int8.onnx', vector_estimator=p + 'vector_estimator.int8.onnx',
        vocoder=p + 'vocoder.int8.onnx', tts_json=p + 'tts.json', unicode_indexer=p + 'unicode_indexer.bin', voice_style=p + 'voice.bin'))))
    EARS['path'] = asr + '/small-'


def ears(lang):
    """Speech recognition for one language at a time."""
    global ASR
    if EARS.get('lang') != lang:
        import sherpa_onnx as so
        p = EARS['path']
        ASR = so.OfflineRecognizer.from_whisper(encoder=p + 'encoder.int8.onnx', decoder=p + 'decoder.int8.onnx', tokens=p + 'tokens.txt', language=lang, num_threads=1)
        EARS['lang'] = lang


def record(job):
    import numpy as np
    import sherpa_onnx as so
    text, work = job
    lang = 'en' if text.startswith('E:') else 'de'
    ears(lang)
    say, sentence, best = aloud(text), text[-1] in '.!?…“', (-1, None, '')
    voice = MAN if lang == 'en' else {'♀': WOMAN, '♂': MAN}.get(text[0]) or MAN if text[0] == '♂' or sentence and int(fnv(text), 16) % 2 else WOMAN
    tries = [(say, 12, v) for v in ((.95, .88, 1.0, .82) if sentence else (.88, .95, .8, 1.02))]
    tries += [(say if sentence else say + end, 20, v) for v in (.9, .8, 1.0) for end in '.!']
    for words, steps, speed in tries:
        g = so.GenerationConfig()
        g.sid, g.num_steps, g.speed, g.extra = voice, steps, speed, {'lang': lang}
        a = TTS.generate(words, g)
        x, sr = np.asarray(a.samples, np.float32), a.sample_rate
        loud = np.nonzero(np.abs(x) > .012)[0]
        if not len(loud):
            continue
        x = x[max(0, loud[0] - int(.04 * sr)):loud[-1] + int(.12 * sr)]
        x = x * min(.89 / np.abs(x).max(), .1 / max(1e-4, float(np.sqrt(np.mean(x ** 2)))))
        s = ASR.create_stream()
        s.accept_waveform(sr, np.concatenate([np.zeros(sr // 3, np.float32), x, np.zeros(sr // 2, np.float32)]))
        ASR.decode_stream(s)
        q = alike(plain(text), plain(s.result.text))
        if q > best[0]:
            best = (q, x, s.result.text)
        if q > .9:
            break
    q, x, heard = best
    if x is None:
        return text, 0, ''
    f = os.path.join(work, fnv(text))
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(sr), '-ac', '1', '-i', '-', '-c:a', 'libopus', '-b:a', '28k', '-f', 'webm', f + '.tmp'],
                   input=(np.clip(x, -1, 1) * 32767).astype('<i2').tobytes(), check=True)
    json.dump([text, round(q, 3), heard, round(len(x) / sr, 2)], open(f + '.json', 'w'), ensure_ascii=False)
    os.replace(f + '.tmp', f + '.webm')
    return text, q, heard


def pack(texts, work):
    os.makedirs(OUT, exist_ok=True)
    packs, c, cur, old = [], {}, bytearray(), os.path.join(OUT, 'index.json')
    if os.path.exists(old) and not os.environ.get('FULL'):
        was = json.load(open(old))
        packs, c = was['packs'], was['c']
    else:
        for f in os.listdir(OUT):
            os.remove(os.path.join(OUT, f))

    def flush():
        if cur:
            f = 'p%02d-%s.webm' % (len(packs), fnv(cur.hex()))
            open(os.path.join(OUT, f), 'wb').write(cur)
            packs.append({'f': f, 'n': len(cur)})
            cur.clear()
    for t in [t for t in texts if fnv(t) not in c]:
        b = open(os.path.join(work, fnv(t) + '.webm'), 'rb').read()
        if len(cur) + len(b) > PACK:
            flush()
        c[fnv(t)] = [len(packs), len(cur), len(b)]
        cur += b
    flush()
    json.dump({'packs': packs, 'c': c}, open(os.path.join(OUT, 'index.json'), 'w'), separators=(',', ':'))
    print(len(c), 'clips,', len(packs), 'packs, %.1f MB' % (sum(p['n'] for p in packs) / 1e6))


def main():
    texts, (tts, asr, work) = json.load(open(sys.argv[1])), sys.argv[2:5]
    os.makedirs(work, exist_ok=True)
    assert len(set(map(fnv, texts))) == len(texts), 'two texts with one hash'
    todo = [t for t in texts if not os.path.exists(os.path.join(work, fnv(t) + '.webm'))]
    print(len(texts), 'texts,', len(todo), 'to record', flush=True)
    if todo:
        with Pool(os.cpu_count(), init, (tts, asr)) as pool:
            for i, (t, q, heard) in enumerate(pool.imap_unordered(record, [(t, work) for t in sorted(todo, key=lambda t: t.startswith('E:'))])):
                if q < .8:
                    print('%.2f %s | %s' % (q, t, heard), flush=True)
                if i % 100 == 99:
                    print(i + 1, 'of', len(todo), flush=True)
    pack(texts, work)


if __name__ == '__main__':
    main()
