import json,re
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
from xml.etree import ElementTree as X
D=Path("public")
class Test(HTMLParser):
 def __init__(self):
  super().__init__()
  self.urls=[];self.h1=0;self.canonical=None;self.id=set();self.meta=None
 def handle_starttag(self,t,attrs):
  m=dict(attrs)
  if t=='h1': self.h1+=1
  if t=='img': assert 'alt' in m
  if t=='link' and m.get('rel')=='canonical':self.canonical=m['href']
  if t=='meta' and m.get('name')=='description':self.meta=m['content']
  if 'id' in m:assert m['id'] not in self.id;self.id.add(m['id'])
  self.urls.extend(v for k,v in attrs if k in ('src','srcset','poster','href'))
sitemap={n.text for n in X.parse(D/'sitemap.xml').iter() if n.tag.endswith('loc')}
texts=set();titles=set();refs=[];assets=set();origins=set()
for f in D.rglob('*.html'):
 if f.parent.name=='manage':continue
 html=f.read_text()
 page=Test();page.feed(html)
 edition='world' if 'international' in f.parts else 'india'
 title=edition+re.search('<title>(.*?)</title>',html)[1]
 assert page.h1==1 and title not in titles and page.meta and edition+page.meta not in texts, f
 texts.add(edition+page.meta);titles.add(title)
 if f.name!='404.html':
  assert page.canonical in sitemap and urlsplit(page.canonical).path=='/'+str(f.relative_to(D)).removesuffix('index.html'), f
  sitemap.remove(page.canonical)
 for block in re.findall('<script type="application/ld\\+json">(.*?)</script>',html):assert json.loads(block)['@graph']
 for ref in page.urls:
  u=urlsplit(ref)
  if u.scheme:assert u.scheme in ('tel','mailto','https');continue
  if u.fragment and not u.path:assert u.fragment in page.id, (f,ref)
  if not u.path:continue
  file=D/u.path.lstrip('/')
  if file.is_dir():file=file/'index.html'
  assert file.is_file(),(ref,f)
  if file.suffix=='.html':refs.append(file)
  else:assets.add(file)
assert not sitemap
assert all(p in refs for p in D.rglob('index.html') if p.parent.name!='manage')
print(len(titles),'unique titles, descriptions and structured pages including the 404 page.',len(refs),'internal page references verified.',len(assets),'static resources in page markup.')
# Review builds stay out of search until an explicit launch decision.
root=urlsplit(re.search(r'<link rel="canonical" href="([^"]+)"',(D/'index.html').read_text())[1])
expected=root.scheme+'://'+root.netloc
assert all(u.text.startswith(expected+'/') for u in X.parse(D/'sitemap.xml').iter() if u.tag.endswith('loc'))
assert 'noindex' in (D/'_headers').read_text()
for f in D.rglob('*.html'):
 if f.parent.name=='manage':continue
 raw=f.read_text()
 assert '<meta name="robots" content="noindex' in raw, f
 assert '<meta property="og:image" content="'+expected+'/media/share.jpg">' in raw
 assert re.search(r'<meta property="og:url" content="'+re.escape(expected)+r'/',raw)
 assert all(url.startswith(expected+'/') for url in re.findall(r'<link rel="canonical" href="(.*?)">',raw))
 parser=Test()
 parser.feed(raw)
 for ref in parser.urls:
  u=urlsplit(ref)
  if not u.scheme and u.path and u.fragment:
   page=(D/u.path.lstrip('/')/'index.html').read_text()
   assert 'id="'+u.fragment+'"' in page,(f,ref)
  if not u.scheme and u.query.startswith('session='):
   assert ('value="'+u.query.split('=',1)[1]+'"' in (D/u.path.lstrip('/')/'index.html').read_text() or 'id="'+u.query.split('=',1)[1]+'"' in (D/u.path.lstrip('/')/'index.html').read_text()),(f,ref)
 for node in json.loads(re.search(r'<script type="application/ld\+json">(.*?)</script>',raw)[1])['@graph']:
  if node['@type']=='FAQPage':
   for q in node['mainEntity']:
    from html import unescape
    assert q['name'] in unescape(raw.split('<body>')[1]) and q['acceptedAnswer']['text'] in unescape(raw.split('<body>')[1])
  if node['@type']=='Service' and 'offers' in node:
   assert ('₹'+format(node['offers']['price'],',')).replace('100,000','1,00,000') in raw
assert (D/'media/share.jpg').is_file()
for f in D.rglob('*'):
 if f.suffix in ('.html','.js','.xml'):
  assert not re.search(r'pujasharma[.]co[.]in|25,000|25000|45.minute|about three hours|about 3 hours|RTT_ACTION|FAQ_LIST|SWITCHHERE',f.read_text(),re.I), f
for edition in [D,D/'international']:
 rtt=(edition/'sessions/rtt/index.html').read_text()
 assert '₹35,000' in rtt and '21 days' in rtt and 'within a week' in rtt.lower()
 assert (edition/'practice/listening/index.html').read_text().count('class="tick"')==21
 assert 'wa.me/919818939687' in rtt
print("Both editions passed. No legacy website references. Fee, listening days and WhatsApp destinations verified.")
