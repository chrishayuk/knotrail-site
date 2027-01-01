"""The data of /zero/training, from Knotrail Zero's own records.
python3 scripts/zero-training.py ZERO LESSONS CURVE
ZERO is a checkout of knotrail-zero. LESSONS is what its examples/training.rs wrote for the games that taught
generation 1 of the first loop. CURVE has a line for each version: name, games, score, low, high."""
import json,re,sys
from collections import Counter
from pathlib import Path
zero,lessons,curve=map(Path,sys.argv[1:]);again=zero/"results/general/again"
LINES=[[7*(y+k*b)+x+k*a for k in range(4)] for y in range(6) for x in range(7) for a,b in((1,0),(0,1),(1,1),(1,-1)) if 0<=x+3*a<7 and 0<=y+3*b<6]
def marks(cells):
    """Who would complete four by filling a cell: bit 1 the side to move, bit 2 the other."""
    out=[0]*42
    for l in LINES:
        v=[cells[c] for c in l]
        for who in (1,2):
            if v.count(who)==3 and v.count(0)==1: out[l[v.index(0)]]|=who
    return out
def lands(cells,c): return next((7*y+c for y in range(6) if not cells[7*y+c]),None)
# The patterns that the page explains, as (cells above the move, answers that fit).
SHOWN=[("win",[(0,[1,2,3]),(0,[1,3])]),("block",[(0,[1,2,3])]),("careless",[(1,[2,3]),(0,[0])]),("stacked",[(2,[1,3]),(1,[1])])]
P=[l.split(" ") for l in (again/"player.mind").read_text().splitlines() if l.startswith("pattern ")]
chain=lambda i:(chain(int(P[i][1])) if P[i][1]!="-" else [])+[tuple(map(int,P[i][2:6]))]
depth=Counter(len(chain(i)) for i in range(len(P)))
L=[l.split(" ") for l in lessons.read_text().splitlines()]
num=lambda t:[None if v=="-" else float(v) for v in t.split(",")]
top=lambda p:max(range(7),key=lambda c:-1 if p[c] is None else p[c])
def fits(cells,m,asks):
    k=marks(cells);return all(m+7*up<42 and k[m+7*up] in yes for up,yes in asks)
patterns=[]
for name,asks in SHOWN:
    want=[(1,up,0,sum(1<<a for a in yes)) for up,yes in asks]
    i=next(i for i in range(len(P)) if chain(i)==want)
    for r in L:
        cells=[int(c) for c in r[1]];share=num(r[2]);last=num(r[6]);n=sum(c>0 for c in cells)
        if not 9<=n<=20 or None in share: continue
        k=marks(cells);at=[lands(cells,c) for c in range(7)];good=[c for c in range(7) if fits(cells,at[c],asks)]
        if len(good)!=1: continue
        c=good[0];win=any(k[a]&1 for a in at);lose=any(k[a]&2 for a in at)
        if name=="win" and not(top(share)==top(last)==c and share[c]>.9): continue
        if name=="block" and not(k[at[c]]==2 and not win and top(share)==top(last)==c and share[c]>.8): continue
        if name=="careless" and not(not win and not lose and share[c]<.03 and last[c]<.01): continue
        if name=="stacked" and not(not win and not lose and top(share)==top(last)==c and share[c]>.8): continue
        patterns.append(dict(id=name,vote=round(float(P[i][6]),2),asks=[dict(up=u,yes=y) for u,y in asks],cells=r[1],column=c,share=share,turn=1+n%2));break
    else: raise SystemExit("no example of "+name)
# Lessons that the first version had wrong, and the finished one had right: the first of each kind, one from a game.
taught,have,kinds=[],set(),Counter()
for r in L:
    cells=[int(c) for c in r[1]];n=sum(c>0 for c in cells);share=num(r[2])
    if r[0] in have or not 8<=n<=18 or None in share: continue
    says=[top(num(t)) for t in r[3:7]];c=top(share)
    if share[c]<.85 or says[0]==c or says[3]!=c: continue
    k=marks(cells);at=[k[lands(cells,x)] for x in range(7)]
    kind="win" if any(a&1 for a in at) else "block" if any(a&2 for a in at) else "quiet"
    if kinds[kind]>=(2 if kind!="quiet" else 6): continue
    kinds[kind]+=1;have.add(r[0]);taught.append(dict(cells=r[1],share=share,says=says,turn=1+n%2))
agree=[round(100*sum(top(num(r[3+k]))==top(num(r[2])) for r in L)/len(L),1) for k in range(4)]
score={w[0]:[int(w[1])]+list(map(float,w[2:])) for w in (l.split() for l in curve.read_text().splitlines())}
steps=[]
for l in (again/"training.log").read_text().splitlines():
    stage,rest,secs=l.split(" | ");secs=int(secs.split()[0]);joined=stage=="joined"
    g=re.match(r"generation (\d+)",rest);g=int(g[1]) if g else 1
    pick=lambda p:(lambda m:float(m[1]) if m else None)(re.search(p,rest))
    name=("player" if joined else stage.replace(" ","-"))+f"-{g}"
    steps.append(dict(path="joined" if joined else stage,generation=g,kind="lessons" if "lessons" in rest else "practice" if "practice" in rest else "join",lessons=pick(r"(\d+) lessons"),games=pick(r"(\d+) games, \d+ patterns"),patterns=int(re.search(r"(\d+) patterns",rest)[1]),beat=pick(r"([\d.]+)% against the holder"),seconds=secs,score=score[name]))
out=dict(taught=len(L),agree=agree,depth=[depth[k] for k in sorted(depth)],patterns=patterns,lessons=taught,steps=steps)
Path("src/data/zero/training.json").write_text(json.dumps(out,separators=(",",":"))+"\n")
print(kinds,agree,depth,len(steps));[print(p["id"],p["vote"],p["cells"],p["column"],p["share"]) for p in patterns]
