"""Set the HTTPS origin for every public metadata reference."""
from pathlib import Path
from urllib.parse import urlsplit
import sys,re,json
root=Path(__file__).resolve().parent/'public'
arg=sys.argv[1].rstrip('/') if len(sys.argv)==2 else ''
if not re.fullmatch(r'https://[A-Za-z0-9.-]+',arg) or '.' not in urlsplit(arg).hostname:
    raise SystemExit('Pass the full HTTPS site origin without a path.')
previous=re.search(r'<link rel="canonical" href="([^"]*)">',(root/'index.html').read_text())[1].rstrip('/')
def update(v):
    if isinstance(v,list):return [update(x) for x in v]
    if isinstance(v,dict):return {k:update(w) for k,w in v.items()}
    if isinstance(v,str) and v.startswith(previous+'/'):return arg+v[len(previous):]
    return v
for file in root.rglob('*.html'):
    s=file.read_text()
    s=re.sub(r'(<(?:link rel="canonical" href|meta property="og:(?:url|image)" content)=")([^"]+)"',lambda m:m[1]+update(m[2])+'"',s)
    s=re.sub(r'(<script type="application/ld\+json">)(.*?)(</script>)',lambda m:m[1]+json.dumps(update(json.loads(m[2])),ensure_ascii=False)+m[3],s)
    s=s.replace(previous+'/',arg+'/')
    file.write_text(s)
print('Updated metadata for',arg)
for name in ('sitemap.xml','robots.txt'):
    path=root/name
    if path.exists():
        path.write_text(path.read_text().replace(previous+'/',arg+'/'))
