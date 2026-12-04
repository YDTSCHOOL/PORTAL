# Copies a public static site (index.html and every file it references) into a folder.
import re, sys, os, urllib.request, urllib.parse
site, out = sys.argv[1].rstrip('/') + '/', sys.argv[2]
seen, q = {}, ['index.html'] + sys.argv[3:]   # extra start files can follow the folder name
pat = re.compile(r'''(?:src|href)\s*=\s*["']([^"'#?]*)|["'`]((?:\.?\.?/)?[A-Za-z0-9_\-/ ()%.]+\.(?:html|js|css|json|png|jpe?g|svg|mp3|wav|ogg|webp|gif|txt|sql|ico|woff2?))["'`]|url\(\s*["']?([^"')]+)''')
while q:
    p = q.pop(0)
    if p in seen: continue
    try:
        with urllib.request.urlopen(site + urllib.parse.quote(p), timeout=30) as r:
            data = r.read(); ctype = r.headers.get('content-type', '')
    except Exception as e:
        seen[p] = None; print('skip', p, e); continue
    # Netlify serves index.html for unknown paths on some sites; skip those fake hits
    if p != 'index.html' and 'text/html' in ctype and not p.endswith(('.html', '.htm')):
        # extensionless link like /teacher -> Netlify serves teacher.html; save it under that name
        seen[p] = None
        if '.' not in p.rsplit('/', 1)[-1] and p + '.html' not in seen: q.append(p + '.html')
        continue
    seen[p] = len(data)
    dest = os.path.join(out, p); os.makedirs(os.path.dirname(dest) or '.', exist_ok=True)
    open(dest, 'wb').write(data)
    if re.search(r'\.(html?|js|css)$', p, re.I):
        base = p.rsplit('/', 1)[0] + '/' if '/' in p else ''
        for m in pat.finditer(data.decode('utf-8', 'replace')):
            u = m.group(1) or m.group(2) or m.group(3)
            if not u or re.match(r'^(https?:|data:|mailto:|//|javascript:|#)', u, re.I): continue
            u = urllib.parse.unquote(u.strip())
            full = u[1:] if u.startswith('/') else base + u
            parts = []
            for s in full.split('/'):
                if s == '..':
                    if parts: parts.pop()
                elif s not in ('.', ''): parts.append(s)
            full = '/'.join(parts) + ('/index.html' if u.endswith('/') and parts else '')
            if full and full not in seen: q.append(full)
print(site, sum(1 for v in seen.values() if v), 'files')
