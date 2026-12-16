"""Build an independent Worker deployment folder. Source always stays in review mode."""
import argparse,html,json,re,shutil,subprocess,sys
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree
root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser()
parser.add_argument('origin')
parser.add_argument('output',type=Path)
parser.add_argument('--worker',required=True)
parser.add_argument('--production',action='store_true',help='Only use after explicit approval to index the public site')
parser.add_argument('--business',type=Path,help='JSON with approved PUBLIC provider details only')
parser.add_argument('--owner-alerts',action='store_true',help='Enable verified Cloudflare email binding')
args=parser.parse_args()
origin=args.origin.rstrip('/')
if not re.fullmatch(r'https://[a-z0-9.-]+\.[a-z]{2,}',origin) or '..' in origin:parser.error('Provide a lowercase HTTPS origin without a path.')
if not re.fullmatch(r'[a-z][a-z0-9-]{1,60}',args.worker):parser.error('Use a short lowercase Worker name.')
if args.production and urlsplit(origin).hostname.endswith(('.workers.dev','.github.io')):parser.error('Use the approved canonical domain for this production build.')
out=args.output.resolve()
if out.exists() or (root/'public') in out.parents:parser.error('Choose a fresh folder outside public/.')
details={}
if args.business:
 details=json.loads(args.business.read_text())
 fields=['provider','business_address','grievance_contact','registrations']
 if not isinstance(details,dict) or not set(details)<=set(fields) or not all(isinstance(v,str) and 0<len(v.strip())<=400 for v in details.values()):parser.error('Use only approved public business fields.')
if not details:print('Public business disclosures remain limited to Puja Sharma, New Delhi and the listed contact channels. Verify applicability before launch.')
subprocess.run([sys.executable,'verify.py'],cwd=root,check=True)
out.mkdir(parents=True)
assets=out/'public'
shutil.copytree(root/'public',assets,ignore=shutil.ignore_patterns('.DS_Store','*.map','.env*','.git','*.bak'))
for f in ['worker.mjs','calendar.mjs','set-origin.py']:shutil.copy2(root/f,out/f)
subprocess.run([sys.executable,str(out/'set-origin.py'),origin],check=True)
(out/'set-origin.py').unlink()
cfg=json.loads((root/'wrangler.jsonc').read_text())
cfg['name']=args.worker
if args.owner_alerts:cfg['send_email']=[{'name':'OWNER_MAIL'}]
if args.production:
 cfg.update(workers_dev=False,preview_urls=False)
 h=assets/'_headers'
 h.write_text(h.read_text().replace('  X-Robots-Tag: noindex\n','').replace('/manage/*\n','/manage/*\n  X-Robots-Tag: noindex, nofollow\n'))
 (assets/'robots.txt').write_text('User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: '+origin+'/sitemap.xml\n')
(out/'wrangler.jsonc').write_text(json.dumps(cfg,indent=2)+'\n')
entries={n.text for n in ElementTree.parse(assets/'sitemap.xml').iter() if n.tag.endswith('loc')}
expected=set()
labels={'provider':'Service provider','business_address':'Business address','grievance_contact':'Grievance contact','registrations':'Registrations'}
for page in assets.rglob('*.html'):
 s=page.read_text()
 if page.parent.name=='manage' or page.name=='404.html':
  assert 'noindex' in s
  continue
 route='/'+str(page.relative_to(assets)).removesuffix('index.html')
 expected.add(origin+route)
 if args.production:
  s=s.replace('content="noindex,follow"','content="index,follow,max-image-preview:large"')
  assert 'noindex' not in s,page
 else:assert 'noindex' in s,page
 if details:
  business='<div class="business">'+''.join('<p><strong>'+label+'</strong> · '+html.escape(details[k])+'</p>' for k,label in labels.items() if k in details)+'</div>'
  assert '<div class="fine">' in s
  s=s.replace('<div class="fine">',business+'<div class="fine">')
 assert 'rel="canonical" href="'+origin+route+'"' in s,page
 assert s.count('rel="alternate" hreflang=')==3,page
 for link in re.findall(r'rel="alternate" hreflang="[^"]+" href="([^"]+)"',s):assert link in entries,(page,link)
 for block in re.findall(r'<script type="application/ld\+json">(.*?)</script>',s):
  assert json.loads(block)['@graph']
 page.write_text(s)
assert entries==expected and len(entries)==98
print('Production' if args.production else 'Review','build ready at',out,'with',len(entries),'verified canonical pages. No deployment performed.')
