#!/usr/bin/env python3
"""Build-time guard for the v1.28 bug (islam2 crashed on the qibla screen because QiblaActivity was
in the dex but missing from the v2 manifest).

For each APK:
  1. every component declared in the manifest must exist in classes.dex; relative names
     (".MainActivity") resolve against the manifest package;
  2. every class ending in "Activity" present in the dex must be declared, otherwise startActivity()
     on it throws ActivityNotFoundException.

Usage: python3 check_manifest.py <apk> [...]
Exit code 1 on any mismatch.
"""
import re, subprocess, sys, zipfile

AAPT = '/tmp/sdk/build-tools/34.0.0/aapt2'

def dump(apk):
    return subprocess.run([AAPT, 'dump', 'xmltree', '--file', 'AndroidManifest.xml', apk],
                          capture_output=True, text=True).stdout

def package(apk):
    out = subprocess.run([AAPT, 'dump', 'badging', apk], capture_output=True, text=True).stdout
    m = re.search(r"package: name='([^']+)'", out)
    return m.group(1) if m else ''

def declared(apk):
    names, kind = [], None
    for line in dump(apk).splitlines():
        s = line.strip()
        m = re.match(r'E: (activity|service|receiver|provider)\b', s)
        if m:
            kind = m.group(1)
            continue
        m = re.search(r'android:name\(0x01010003\)="([^"]+)"', s)
        if m and kind:
            names.append((kind, m.group(1)))
            kind = None
    return names

def classes(apk):
    with zipfile.ZipFile(apk) as z:
        data = z.read('classes.dex')
    return {'L' + f.decode() + ';' for f in re.findall(rb'L(com/youssef/islam[0-9]*/[A-Za-z0-9_$]+);', data)}

def resolve(name, pkg):
    if name.startswith('.'):
        return pkg + name
    if '.' not in name:
        return pkg + '.' + name
    return name

def main(apks):
    bad = 0
    for apk in apks:
        pkg = package(apk)
        cls = classes(apk)
        decl = declared(apk)
        print('== %s  (package %s)' % (apk, pkg))
        seen = set()
        for kind, name in decl:
            fq = resolve(name, pkg)
            ref = 'L' + fq.replace('.', '/') + ';'
            seen.add(ref)
            if ref in cls:
                print('   %-8s %-42s ok' % (kind, fq))
            else:
                print('   %-8s %-42s MISSING CLASS -> would crash on launch' % (kind, fq))
                bad += 1
        acts = {c for c in cls if c.endswith('Activity;')}
        for missing in sorted(acts - seen):
            print('   !! %s in the dex but NOT declared: startActivity() would crash' % missing)
            bad += 1
    print('RESULT:', 'FAIL' if bad else 'OK')
    return 1 if bad else 0

if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
