# Build Adhkar.java from the app's own bundled dataset so every text is copied verbatim.
import io, re, json

def load(fn):
    cats = {}
    rows = []
    for ln in io.open(fn, encoding='utf-8'):
        f = ln.rstrip('\n').split('|')
        if f[0] == 'C':
            cats[f[1]] = f[2]
        elif f[0] == 'I' and len(f) >= 6:
            rows.append({'cat': cats.get(f[1], ''), 'title': f[2], 'text': f[3], 'rep': f[4], 'ref': f[5]})
    return rows

adhkar = load('assets/a_adhkar.txt')
duas = load('assets/a_duas.txt')

def pick(rows, cat_word, title):
    for r in rows:
        if cat_word in r['cat'] and r['title'] == title:
            return r
    raise SystemExit('not found: %s / %s' % (cat_word, title))

def shortref(ref):
    segs = []
    for s in ref.split(';'):
        s = re.sub(r'\s*\([^)]*\)\s*$', '', s).strip()
        s = re.sub(r'\s*\[[^\]]*\]\s*$', '', s).strip()
        if s:
            segs.append(s)
    out = [segs[0]]
    for s in segs[1:]:
        if any(ch.isdigit() for ch in out[-1]):
            break
        out.append(s)
    return '; '.join(out)

MORNING = ['اللهم بك أصبحنا', 'بسم الله الذي لا يضر', 'رضيت بالله ربًا', 'يا حي يا قيوم',
           'التهليل (الصباح)', 'تسبيح جويرية', 'سبحان الله وبحمده (المختصر)']
EVENING = ['اللهم بك أمسينا', 'بسم الله الذي لا يضر', 'رضيت بالله ربًا', 'يا حي يا قيوم',
           'التهليل (المساء)', 'أعوذ بكلمات الله التامات', 'سبحان الله وبحمده (المختصر)']
DUAS = ['ربنا آتنا (حسنة الدارين)', 'المغفرة والرحمة والرزق', 'الهدى والتقى',
        'الدعاء للوالدين', 'عند صعوبة الأمر', 'دعاء موسى للتيسير']

def block(name, items):
    out = ['    public static final String[][] %s = {' % name]
    for it in items:
        out.append('        {%s, %s},' % (json.dumps(it['text'], ensure_ascii=False), json.dumps(shortref(it['ref']), ensure_ascii=False)))
    out.append('    };')
    return '\n'.join(out)

m = [pick(adhkar, 'الصباح', t) for t in MORNING]
e = [pick(adhkar, 'المساء', t) for t in EVENING]
d = [pick(duas, '', t) for t in DUAS]

src = '''package com.youssef.islam;

/**
 * Short adhkar and duas shown by the daily notifications (AdhkarNotify).
 * Every text is copied verbatim from the app's own bundled dataset
 * (assets/a_adhkar.txt and assets/a_duas.txt, themselves from the Daily-Dhikr-Adhkar-JSON
 * dataset with references); the reference after each text is the first source listed there.
 * Nothing is written or paraphrased here.
 */
public class Adhkar {
%s

%s

%s
}
''' % (block('MORNING', m), block('EVENING', e), block('DUAS', d))

io.open('src/com/youssef/islam/Adhkar.java', 'w', encoding='utf-8').write(src)
print('morning', len(m), 'evening', len(e), 'duas', len(d))
for it in m + e + d:
    print(' -', it['title'], '|', shortref(it['ref']))
