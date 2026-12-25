"""Render two silent, illustrated walkthroughs. Requires Pillow and ffmpeg."""
from pathlib import Path
from functools import lru_cache
import subprocess
from io import BytesIO
from fontTools.ttLib import TTFont

from PIL import Image, ImageDraw, ImageFont

out = Path(__file__).resolve().parents[1] / 'public'
ink,white,dim,hot,mint='#111213','#f5f4ee','#adafb0','#ff763b','#56dbba'
@lru_cache
def font(n):
    name = 'Fraunces' if n==42 else 'GeistMono' if n<=22 else 'Inter'
    raw = TTFont(out/'fonts'/(name+'.woff2'))
    raw.flavor = None
    buf = BytesIO()
    raw.save(buf)
    buf.seek(0)
    face=ImageFont.truetype(buf,n)
    face.set_variation_by_axes([480])
    return face

def text(x,y,v,n=32,c=white,a='mm'):
    d.text((x,y),str(v),font=font(n),fill=c,anchor=a)

def box(x,y,w,h,title,lit=False):
    d.rounded_rectangle((x-w//2,y-h//2,x+w//2,y+h//2),18,
                        '#15312b' if lit else '#212324',mint if lit else '#424245',2)
    text(x,y,title,30,mint if lit else white)

def grid(i,t):
    changed=i in [2,3]
    target=472 if changed else 213
    for n,y in enumerate([196,target,489]):
        points=[]
        for j in range(201):
            u=j/200
            points.append((340+575*u,343+40*(n-1)+(y-343-40*(n-1))*(3*u*u-2*u**3)))
        c=hot if n==1 else mint
        d.line(points,fill=c,width=6)
        x,y=points[round(200*(t*1.4%1))]
        d.ellipse((x-9,y-9,x+9,y+9),fill=white)
    box(208,343,270,165,'Generator 1',True)
    box(1042,205,265,120,'Switch 4',not changed)
    box(1042,480,265,120,'Switch 5',changed)
    text(640,538,'Query result    [ 4, 5, 5 ]' if changed else 'Query result    [ 4, 4, 5 ]',32,hot)
    return ['One generator, three connections','Two distinct wires feed switch 4','Repoint the middle wire to switch 5','Run the same query again','Select revision 1 to restore the original'][i]

def sheet(i,t):
    original= i in (0,4)
    formula=['A1 + A1','A1','A1','2 × A1','A1 + A1'][i]
    cols=[('Input','A1'),('Original','A1 + A1'),('Candidate' if not original else 'Current',formula)]
    for k,(name,expr) in enumerate(cols):
        x=268+k*372
        text(x,164,name,26,dim)
        text(x,217,expr,34,hot if k==2 else white)
        for j,v in enumerate((0,7,-4)):
            val=v if k==0 or (k==2 and i in (1,2)) else v*2
            active=j==0 if i==1 else j<=int(t*4)
            box(x,306+j*98,355,84,'—' if i==1 and j else val,active and k!=0)
            if k==2 and i==2 and j: text(x+108,306+j*98,'×',44,hot)
    return ['One formula reads A1 twice','At zero, reading A1 once looks correct','Two edits expose the difference','Doubling passes all three tests','Reopen and restore the original formula'][i]

for name,fn,title in [('grid',grid,'WORKBENCH    /    POWER GRID'),('sheet',sheet,'EXPERIMENT    /    SPREADSHEET')]:
    with subprocess.Popen(['ffmpeg','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1280x720','-r','20','-i','-','-threads','2','-vcodec','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',str(out/(name+'.mp4'))],stdin=subprocess.PIPE) as p:
        for frame in range(400):
            img=Image.new('RGB',(1280,720),ink)
            d=ImageDraw.Draw(img)
            i=frame//80
            text(70,62,'Knotrail',34,white,'lm')
            text(640,62,title,21,dim)
            text(1206,62,f'0{i+1}  /  05',22,hot,'rm')
            d.line((70,110,1210,110),fill='#454547',width=2)
            line=fn(i,frame%80/80)
            text(640,622,line,42)
            d.line((70,684,1210,684),fill='#454547',width=4)
            d.line((70,684,70+1140*frame/399,684),fill=hot,width=4)
            if frame==(32 if name=='grid' else 220):
                img.save(out/(name+'.jpg'),quality=94)
            p.stdin.write(img.tobytes())
        p.stdin.close()
        assert p.wait()==0
