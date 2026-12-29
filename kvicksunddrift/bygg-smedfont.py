# Oskar 0.250: gör vapensmedjans font (Smedja.ttf) av Barlow Condensed Black Italic: rätas upp, stammarna sväller i ändarna och varje bokstav
# blir lite sned, som om den var klippt för hand. Kör: python bygg-smedfont.py (kräver fonttools). Licens: SIL Open Font License 1.1, som Barlow.
import math,random
from fontTools.ttLib import TTFont
from fontTools import subset
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.ttGlyphPen import TTGlyphPen
LUT=math.tan(math.radians(7))
f=TTFont('BarlowCondensed-BlackItalic.ttf')
o=subset.Options();o.layout_features=['kern'];o.name_IDs=['*'];o.notdef_outline=True
s=subset.Subsetter(o);s.populate(unicodes=[*range(32,127),*range(160,384),0x2013,0x2014,0x2018,0x2019,0x201c,0x201d,0x2026,0x2212,0x2715,0xd7]);s.subset(f)
gs=f.getGlyphSet();klar={}
STEG=34
def kurva(p,q,r,n):
    return [((1-t)**2*p[0]+2*t*(1-t)*q[0]+t*t*r[0],(1-t)**2*p[1]+2*t*(1-t)*q[1]+t*t*r[1]) for t in [i/n for i in range(1,n+1)]]
def konturer(namn):
    pen=DecomposingRecordingPen(gs);gs[namn].draw(pen);ut=[];c=[]
    for op,a in pen.value:
        if op=='moveTo':c=[a[0]]
        elif op=='lineTo':
            p,q=c[-1],a[0];n=max(1,round(math.dist(p,q)/STEG));c+=[(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(1,n+1)]
        elif op=='qCurveTo':
            a=list(a)
            if a[-1] is None:a=a[:-1];st=((a[-1][0]+a[0][0])/2,(a[-1][1]+a[0][1])/2);c=[st];a.append(st)
            for i in range(len(a)-1):
                e=a[-1] if i==len(a)-2 else ((a[i][0]+a[i+1][0])/2,(a[i][1]+a[i+1][1])/2)
                c+=kurva(c[-1],a[i],e,max(3,round(math.dist(c[-1],e)/22)))
        elif op in('closePath','endPath'):
            p,q=c[-1],c[0];n=max(1,round(math.dist(p,q)/STEG));c+=[(p[0]+(q[0]-p[0])*i/n,p[1]+(q[1]-p[1])*i/n) for i in range(1,n)]
            if len(c)>1 and math.dist(c[0],c[-1])<1:c.pop()
            ut.append(c)
    return ut
for namn in f.getGlyphOrder():
    ks=konturer(namn);b,_=f['hmtx'][namn];pen=TTGlyphPen(None)
    if ks:
        r=random.Random(namn);ys=[p[1] for k in ks for p in k];lo,hi=min(ys),max(ys)
        if len(namn)>1 and hi>720 and lo>-60:hi=700 if namn[0].isupper() else 520   # prickar och ringar räknas inte med i höjden
        mid,half=(lo+hi)/2,max(60,(hi-lo)/2);v=math.radians(r.uniform(-1.7,1.7));hopp=r.uniform(-7,7) if hi-lo>300 else 0;f1,f2=r.uniform(0,6),r.uniform(0,6);cx=b/2
        smal=r.uniform(-.035,.035);trang=namn[:1] in 'easg' and (len(namn)==1 or namn[1:2].islower())   # trånga bokstäver får större hål, annars går de igen i liten storlek
        for k in ks:
            n=len(k);ny=[]
            for i,(x,y) in enumerate(k):
                (x0,y0),(x1,y1)=k[i-1],k[(i+1)%n];tx,ty=x1-x0,y1-y0;l=math.hypot(tx,ty) or 1
                u=max(-1.15,min(1.15,(y-mid)/half));tj=(-11+17*u*u if trang else -5+19*u*u) if hi-lo>300 else 3
                X=x-LUT*(y-250)-ty/l*tj;Y=y+tx/l*((-15 if trang else 4) if hi-lo>300 else 2)
                X+=(X-cx)*smal*u+5*math.sin(Y/95+f1);Y+=5*math.sin(X/110+f2)+hopp
                a,c=X-cx,Y-mid;ny.append((round(cx+a*math.cos(v)-c*math.sin(v)),round(mid+a*math.sin(v)+c*math.cos(v))))
            ut=[p for i,p in enumerate(ny) if p!=ny[i-1]]
            if len(ut)<3:continue
            pen.moveTo(ut[0]);[pen.lineTo(p) for p in ut[1:]];pen.closePath()
    klar[namn]=(pen.glyph(),b+16 if ks else b)
g=f['glyf']
for namn,(q,b) in klar.items():
    g[namn]=q;q.recalcBounds(g);f['hmtx'][namn]=(b,getattr(q,'xMin',0) or 0)
for t in('fpgm','prep','cvt ','gasp','hdmx','VDMX','DSIG'):
    if t in f:del f[t]
f['post'].italicAngle=0;f['hhea'].caretSlopeRun=0;f['OS/2'].fsSelection=64;f['head'].macStyle=0
for r in f['name'].names:
    if r.nameID in(1,16):r.string='Smedja'
    elif r.nameID in(2,17):r.string='Regular'
    elif r.nameID==4:r.string='Smedja'
    elif r.nameID==6:r.string='Smedja-Regular'
    elif r.nameID==3:r.string='Smedja 1.0'
f.save('Smedja.ttf');print(len(klar),'tecken')
