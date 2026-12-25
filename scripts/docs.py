"""Render pinned Knotrail guides with Python-Markdown 3.6. Run from the site root."""
from pathlib import Path
import html
import posixpath
import re
import subprocess
from urllib.parse import urlsplit
import markdown
from plates import plate
from lessons import lesson
import json,os
repo = Path(os.getenv('KNOTRAIL_REPO','../../knotrail'))
pin = '99a9433474bc716bdb3b95763c3167fd2a92aac4'
def read(path):
    return subprocess.check_output(['git','-C',repo,'show',pin+':'+path])
data=json.loads(read('docs/operations/grid.json'))
data['queries']=json.loads(read('docs/operations/queries.json'))
Path('public/grid-data.js').write_text('window.knotrailTour='+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n')
Path('public/supply.ktr').write_bytes(read('workbench/Fixtures/supply.ktr'))
source = f'https://github.com/chrishayuk/knotrail/blob/{pin}/'
out = Path('public/docs')
out.mkdir(exist_ok=True)
pages = {
    'index': 'Overview', 'getting-started': 'Getting started', 'cli': 'CLI & revisions',
    'workbench': 'Workbench', 'architecture': 'Graph model', 'query-planning': 'Cypher queries',
    'storage-format': 'File formats', 'transactions-and-revisions': 'Journal & recovery',
    'ordered2': 'Experimental storage', 'compute': 'Incremental execution',
    'performance': 'Benchmarks', 'conformance': 'Conformance', 'roadmap': 'Roadmap'
}
paths = {f'docs/{slug}.md':slug for slug in pages if slug not in ('index','workbench','roadmap')}
paths.update({'docs/README.md':'index','workbench/README.md':'workbench','roadmap.md':'roadmap'})
pages.update(operations='Fundamental operations',cookbook='Cookbook')
paths.update({'docs/operations/README.md':'operations','docs/cookbook.md':'cookbook'})
for line in read('scripts/lessons.txt').decode().splitlines():
    if line.startswith('#'): continue
    word=line.split('|')[0]
    pages['op-'+word]=word.capitalize()
    paths['docs/operations/'+word+'.md']='op-'+word
home = Path('public/index.html').read_text()
head = home.split('<main')[0]
head = ''.join(line for line in head.splitlines(keepends=True) if not any(k in line for k in ['tour.js','tour.css','grid-data.js']))
head = head.replace('</head>', '''<link rel="stylesheet" href="exhibition-media.css">
<link rel="stylesheet" href="manual.css">
<script defer src="manual.js"></script>
</head>''')
head = head.replace('</svg>','''<defs>
<marker id="tip" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="var(--dim)"/></marker>
<marker id="hot-tip" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto"><path d="M0 0L7 3.5 0 7Z" fill="var(--accent)"/></marker>
</defs></svg>''',1)
foot = home[home.index('<footer>'):]
def relative(s):
    s = re.sub(r'(href|src)="(?!https:|#)([^"]+)"',r'\1="../\2"',s)
    return re.sub(r'href="#(engine|demo|workbench|tour)"',r'href="../index.html#\1"',s).replace('href=".././"','href="../index.html"')

def link(m):
    ref = urlsplit(m[1])
    if ref.scheme or not ref.path:
        return m[0]
    resolved = posixpath.normpath(posixpath.join(posixpath.dirname(path),ref.path))
    target = paths[resolved]+'.html' if resolved in paths else source+resolved
    return 'href="'+target+('#'+ref.fragment if ref.fragment else '')+'"'

urls=['https://knotrail.org/']
for slug,label in pages.items():
    path = next(key for key,value in paths.items() if value==slug)
    new = slug.startswith('op-') or slug in ('operations','cookbook')
    overlay=new or slug in ('index','getting-started','workbench','compute')
    md = read(path).decode()
    content=markdown.markdown(md,extensions=['fenced_code','tables','toc','sane_lists'])
    content=re.sub(r'href="([^"]+)"',link,content)
    content=content.replace('<h1 ', '<h1 class="voice-editorial" ').replace('<table>','<div class="scroll-table" tabindex="0"><table>').replace('</table>','</table></div>')
    url='https://knotrail.org/docs/'+slug+'.html'
    urls.append(url)
    top=re.sub('<title>.*?</title>',f'<title>{html.escape(label)} — Knotrail docs</title>',relative(head))
    top=re.sub('name="description" content="[^"]+"',f'name="description" content="Knotrail v0.2.1 documentation — {html.escape(label)}"',top)
    top=top.replace('href="https://knotrail.org/"',f'href="{url}"')
    nav=''
    for key,title in pages.items():
        if key.startswith('op-'): continue
        if key=='operations': nav+='<span class="exhibition-label voice-evidence">Practise</span>'
        if key in ('index','architecture','storage-format','performance'):
            group={'index':'Explore','architecture':'Understand','storage-format':'Persist & run','performance':'Qualify'}[key]
            nav+=f'<span class="exhibition-label voice-evidence">{group}</span>'
        selected=' aria-current="page"' if key==slug or (key=="operations" and slug.startswith("op-")) else ''
        nav+=f'<a href="{key}.html"{selected}>{html.escape(title)}</a>\n'
    i=list(pages).index(slug)
    visual = lesson(slug,md,data['frames'],data['names'],i+1) if new else plate(slug,i+1,md)
    origin='<a href="../supply.ktr" download>Download supply.ktr</a>' if overlay else f'<a href="{source}{path}">Source on GitHub ↗</a>'
    if slug=='architecture':
        content,count=re.subn(r'<pre><code class="language-mermaid">.*?</code></pre>',lambda _:visual,content,flags=re.S)
        assert count==1
    else:
        content=content.replace('</h1>','</h1>'+visual,1)
    adjacent=''.join(f'<a href="{key}.html">{html.escape(title)} →</a>' for key,title in list(pages.items())[i+1:i+2])
    body=f'''<main class="wrap manual hause-grid hause-bleed">
<aside><div class="book"><div class="mono">Knotrail / v0.2.1</div>
<nav aria-label="Documentation">{nav}<a href="https://docs.rs/knotrail/0.2.0/knotrail/">Rust API ↗</a></nav></div></aside>
<article>{content}
<div class="source">{origin}{adjacent}</div>
</article></main>'''
    (out/(slug+'.html')).write_text(top+body+relative(foot))
Path('public/sitemap.xml').write_text('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+
    ''.join(f'<url><loc>{url}</loc></url>\n' for url in urls)+'</urlset>\n')
