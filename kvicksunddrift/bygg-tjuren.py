"""Tjuren V12 (Filip 1.42): bygger tjuren.js, i samma format som kevin-bilar.js (trianglar per material, -z framåt, meter).
Kör: python bygg-tjuren.py tjuren.js   (kräver numpy)"""
import math,json,collections,sys
import numpy as np
S=collections.defaultdict(list); D=collections.defaultdict(list); O=collections.defaultdict(lambda:collections.defaultdict(list))
HINGE=[-.95,.52,-.62]
def V(*a): return np.array(a,float)
def tri(T,m,a,b,c): T[m].append([a,b,c])
def face(T,m,pts,out=None,both=False):
    """polygon, vriden utåt (out = riktning eller None: bort från bilens mitt)"""
    p=[np.array(q,float) for q in pts]; c=sum(p)/len(p); n=sum(np.cross(p[i]-c,p[(i+1)%len(p)]-c) for i in range(len(p)))
    if out is None: r=c-V(0,.55,max(-1.7,min(1.7,c[2]))); 
    else: r=np.array(out,float)
    if n@r<0: p=p[::-1]
    for i in range(1,len(p)-1): tri(T,m,p[0],p[i],p[i+1])
    if both:
        q=p[::-1]
        for i in range(1,len(q)-1): tri(T,m,q[0],q[i],q[i+1])
mir=lambda pts:[(-p[0],p[1],p[2]) for p in pts]
def sym(m,pts,out=None,T=None,both=False):
    T=S if T is None else T; face(T,m,pts,out,both); face(T,m,mir(pts),None if out is None else (-out[0],out[1],out[2]),both)
def box(T,m,x0,x1,y0,y1,z0,z1):
    P=lambda i,j,k:((x0,x1)[i],(y0,y1)[j],(z0,z1)[k])
    for ax in range(3):
        for s in(0,1):
            q=[]
            for a,b in((0,0),(1,0),(1,1),(0,1)): t=[0,0,0]; t[ax]=s; t[(ax+1)%3]=a; t[(ax+2)%3]=b; q.append(P(*t))
            o=[0,0,0]; o[ax]=1 if s else -1; face(T,m,q,o)
def prism(T,m,poly,a,b):
    """platta: polygonen poly (punkter) och samma punkter förskjutna b-a"""
    d=np.array(b,float)-np.array(a,float); p=[np.array(q,float) for q in poly]; q=[x+d for x in p]; c=sum(p+q)/len(p+q)
    n=np.cross(p[1]-p[0],p[2]-p[0]); s=1 if n@d>0 else -1
    face(T,m,p,-n*s); face(T,m,q,n*s)
    for i in range(len(p)): j=(i+1)%len(p); f=[p[i],p[j],q[j],q[i]]; face(T,m,f,sum(f)/4-c)
def lin(z,tab): return float(np.interp(z,[t[0] for t in tab],[t[1] for t in tab]))
# ---- linjerna längs bilen
W=[(-2.34,.70),(-2.12,.88),(-1.86,.965),(-1.44,1.0),(-1.02,.975),(-.62,.93),(0,.925),(.52,.955),(.86,1.0),(1.03,1.03),(1.46,1.045),(1.89,1.02),(2.2,.96),(2.30,.92)]
SH=[(-2.34,.43),(-2.12,.545),(-1.86,.66),(-1.44,.765),(-1.02,.775),(-.62,.79),(0,.82),(.52,.86),(1.03,.93),(1.46,.965),(1.89,.965),(2.2,.95),(2.30,.955)]     # axeln
EC=[(-2.40,.405),(-2.12,.50),(-1.86,.565),(-1.44,.66),(-1.02,.77),(-.92,.80)]                              # huvens mitt
w=lambda z:lin(z,W); sh=lambda z:lin(z,SH)
def side(z,t):
    """sidans form: t=0 tröskel, 1 veck, 2 axel"""
    ys=sh(z); yb=.30+.42*(ys-.22); P=[(w(z)-.055,.215),(w(z),yb),(w(z)-.10,ys)]
    i=min(1,int(t)); u=t-i; return (P[i][0]*(1-u)+P[i+1][0]*u,P[i][1]*(1-u)+P[i+1][1]*u,z)
# ---- hjulhus och skärmar
RW=.425
def arch(zc,mat='paint'):
    N=8; A=[]; M=[]; B=[]
    for i in range(N+1):
        th=math.pi*i/N; z=zc-RW*math.cos(th); y=.357+RW*math.sin(th)*.985; zs=zc-RW*math.cos(th)*(1.0); ys=sh(zs); y=min(y,ys-.035)
        xs=w(zs); A.append((xs+.012,y,z)); B.append((xs-.10,ys,zs)); u=.5; M.append((xs+.004,y+(ys-y)*u,zs))
        if i in(0,N): m=side(zs,1); M[-1]=m; lo_=side(zs,0); A[-1]=(lo_[0]+(m[0]-lo_[0])*(.357-.215)/(m[1]-.215),.357,z)
    for i in range(N):
        sym(mat,[A[i],A[i+1],M[i+1],M[i]],(1,.25,0)); sym(mat,[M[i],M[i+1],B[i+1],B[i]],(1,.6,0))
        a,b=A[i],A[i+1]; inn=lambda p:(p[0]-.05,p[1],p[2]); mid=np.array([0,.357,zc]); c=(np.array(a)+np.array(b))/2; o=mid-c; o[0]=0
        sym('black',[a,b,inn(b),inn(a)],o)                                                  # mörk kant
        g=lambda p:(.60,p[1],p[2]); sym('well',[inn(a),inn(b),g(b),g(a)],o); sym('well',[g(a),g(b),(.60,.24,zc)],(1,0,0))
    for z,s in((zc-RW,1),(zc+RW,-1)):
        sym('well',[(w(z)-.04,.357,z),(.60,.357,z),(.60,.2,z),(w(z)-.055,.215,z)],(0,0,s)); 
    return A
arch(-1.44); arch(1.46)
def skin(z0,z1,T=None,mat='paint',t0=0,t1=2,one=None):
    a,b,c=[lambda z,t=t:side(z,t) for t in(0,1,2)]
    for lo,hi in((0,1),(1,2)):
        if hi<=t0 or lo>=t1: continue
        l=max(lo,t0); h=min(hi,t1); q=[side(z0,l),side(z1,l),side(z1,h),side(z0,h)]
        if one is None: sym(mat,q,(1,.15,0),T)
        else: face(T,mat,q if one>0 else mir(q),(one,.15,0))
# framför framhjulen, mellan hjulen, bakom bakhjulen
for a,b in((-2.12,-1.99),(-1.99,-1.865)): skin(a,b)
skin(-1.015,-.62)
DZ=[-.62,-.05,.52]
for a,b in zip(DZ[:-1],DZ[1:]): skin(a,b,S,one=1,t0=.32); skin(a,b,D,one=-1,t0=.32)          # höger dörr sitter fast, vänster öppnas
skin(-.62,.52,t1=.32,mat='carbon'); skin(-1.015,-.62,t1=.02)
for a,b in((1.885,2.2),(2.2,2.30)): skin(a,b)
# dörrens fog, handtag, insida
for T,k in((S,1),(D,-1)):
    p=lambda z,t,o=.004:(k*(side(z,t)[0]+o),side(z,t)[1],z)
    for z in(-.62,.515): face(T,'black',[p(z,.34),p(z+.012,.34),p(z+.012,1),p(z,1)],(k,0,0)); face(T,'black',[p(z,1),p(z+.012,1),p(z+.012,2),p(z,2)],(k,.3,0))
    face(T,'black',[p(-.62,.34),p(.52,.34),p(.52,.38),p(-.62,.38)],(k,0,0))
    face(T,'black',[p(.30,1.62),p(.47,1.62),p(.45,1.50),p(.32,1.50)],(k,.3,0))
    face(T,'liner',[(k*.86,.36,-.6),(k*.86,.36,.5),(k*.86,.84,.5),(k*.86,.78,-.6)],(-k,0,0)); face(T,'black',[(k*.86,.84,.5),(k*.86,.78,-.6),(k*side(-.6,2)[0],sh(-.6),-.6),(k*side(.5,2)[0],sh(.5),.5)],(0,1,0))
    box(T,'trim',*sorted((k*.80,k*.86)),.58,.62,-.15,.30)
    for z,s in((-.6,-1),(.5,1)): face(T,'black',[(k*.86,.36,z),(k*side(z,.4)[0],.36,z),(k*side(z,2)[0],sh(z),z),(k*.86,sh(z)-.01,z)],(0,0,s))
    # tunn mörk list längs dörren, snett uppåt mot luftintaget
    face(T,'black',[p(-.35,.74),p(.50,1.02),p(.50,1.16),p(-.10,.90)],(k,.1,0))
sym('trim',[(.86,.22,-.62),(.86,.22,.52),(.86,.36,.52),(.86,.36,-.62)],(-1,0,0)); sym('black',[(.86,.36,-.62),(.86,.36,.52),(side(.52,.32)[0],.36,.52),(side(-.62,.32)[0],.36,-.62)],(0,1,0))
# ---- luftintaget bakom dörren: djup svart ficka och ett lackat blad snett över
z0,z1=.52,1.035
q=lambda z,t,o=0:(side(z,t)[0]+o,side(z,t)[1],z)
sym('paint',[q(z0,0),q(z1,0),q(z1,.45),q(z0,.45)],(1,0,0))
pocket=[q(z0,.45),q(z1,.45),q(z1,1),q(z1,1.72),q(z0,1.55),q(z0,1)]; back=[(p[0]-(.20 if p[2]>.8 else .13),p[1],p[2]) for p in pocket]
sym('black',back,(1,0,0))
for i in range(6):
    j=(i+1)%6; f=[pocket[i],pocket[j],back[j],back[i]]; c=sum(np.array(p) for p in f)/4; o=np.array([0,.60,.78])-c; o[0]=0; sym('black',f,o)
sym('paint',[q(z0,1.55),q(z1,1.72),q(z1,2),q(z0,2)],(1,.5,0))
sym('paint',[q(.56,.62,.004),q(.70,.50,.004),q(1.03,1.40,.004),q(1.03,1.70,.004)],(1,.1,0))
sym('carbon',[(.86,.60,.80),(.99,.60,.80),(.99,.615,1.03),(.86,.615,1.03)],(0,1,0),both=True)
# ---- fronten
nose=[(0,.405,-2.40),(.30,.405,-2.395),(.62,.425,-2.36),(.80,.47,-2.24),(side(-2.12,2)[0],sh(-2.12),-2.12)]
low=[(0,.225,-2.36),(.30,.225,-2.355),(.62,.225,-2.32),(.82,.225,-2.22),(side(-2.12,0)[0],.215,-2.12)]
sym('paint',[nose[0],nose[1],(.30,.335,-2.395),(0,.335,-2.40)],(0,0,-1)); sym('black',[(0,.335,-2.385),(.30,.335,-2.38),(.30,.235,-2.35),(0,.235,-2.355)],(0,0,-1)); sym('paint',[(0,.335,-2.40),(.30,.335,-2.395),(.30,.335,-2.36),(0,.335,-2.365)],(0,-1,0))
# stora snedställda luftintag
A=[(.30,.36,-2.385),(.66,.385,-2.335),(.80,.36,-2.215),(.76,.245,-2.23),(.40,.245,-2.335)]
sym('black',[(p[0],p[1],p[2]+.07) for p in A],(.2,0,-1)); 
for i in range(5):
    j=(i+1)%5; f=[A[i],A[j],(A[j][0],A[j][1],A[j][2]+.07),(A[i][0],A[i][1],A[i][2]+.07)]; c=sum(np.array(p) for p in f)/4; sym('black',f,V(.58,.31,c[2])-c)
sym('paint',[nose[1],nose[2],A[1],A[0]],(0,0,-1)); sym('paint',[nose[2],nose[3],A[2],A[1]],(.6,0,-1)); sym('paint',[nose[3],nose[4],side(-2.12,1),A[2]],(1,0,-.6)); sym('paint',[A[2],side(-2.12,1),side(-2.12,0),low[3],A[3]],(1,0,-.6)); sym('paint',[(.30,.335,-2.395),A[0],A[4],(.30,.235,-2.35)],(0,0,-1)); sym('paint',[A[4],A[3],low[3],low[2],(.30,.225,-2.355),(.30,.235,-2.35)],(0,-.2,-1))
sym('carbon',[(.44,.30,-2.35),(.79,.315,-2.235),(.79,.30,-2.235),(.44,.285,-2.35)],(.3,0,-1)); sym('carbon',[(.44,.30,-2.35),(.79,.315,-2.235),(.79,.315,-2.17),(.44,.30,-2.28)],(0,1,0))
# splitter
sp=[(0,-2.46),(.34,-2.45),(.70,-2.395),(.93,-2.24),(.96,-2.0)]
for i in range(4):
    a,b=sp[i],sp[i+1]; sym('carbon',[(a[0],.205,a[1]),(b[0],.205,b[1]),(b[0]*.9,.205,-1.95),(a[0]*.9,.205,-1.95)],(0,1,0)); sym('carbon',[(a[0],.18,a[1]),(b[0],.18,b[1]),(b[0]*.9,.18,-1.95),(a[0]*.9,.18,-1.95)],(0,-1,0)); sym('carbon',[(a[0],.18,a[1]),(b[0],.18,b[1]),(b[0],.205,b[1]),(a[0],.205,a[1])],(b[1]*0+.3,0,-1))
# ---- huven: mitten lägre än skärmarna, två veck som löper mot vindrutan
HZ=[-2.40,-2.12,-1.86,-1.44,-1.02,-.92]; ec=lambda z:lin(z,EC)
def hood(z):
    f=lin(z,[(-2.40,.30),(-1.86,.40),(-.92,.60)]); s=side(max(z,-2.12),2)
    return [(0,ec(z)+.006,z),(f,ec(z)+(.0 if z<-2.2 else .018),z),((s[0]+f)/2+.03,(ec(z)+sh(z))/2+(.012 if z>-2 else 0),z),(s[0],s[1],z)]
R=[hood(z) for z in HZ]; R[0]=[nose[0],nose[1],nose[2],nose[3]]
arcz=[-1.44-RW*math.cos(math.pi*i/8) for i in range(9)]
for i in range(5):
    for k in range(3):
        a,b,c,d=R[i][k],R[i][k+1],R[i+1][k+1],R[i+1][k]
        if k==2 and i in(2,3):                                                    # följ hjulhusets kant exakt
            zs=[z for z in arcz if HZ[i]-.01<=z<=HZ[i+1]+.01]; pts=[(w(z)-.10,sh(z),z) for z in zs]; pts=[R[i][3]]+[p for p in pts if HZ[i]+.01<p[2]<HZ[i+1]-.01]+[R[i+1][3]]
            for p,q_ in zip(pts[:-1],pts[1:]): sym('paint',[b if False else a,p,q_],(0,1,0))
            sym('paint',[a,pts[-1],d],(0,1,0)); continue
        sym('paint',[a,b,c,d],(0,1,-.2))
sym('paint',[nose[3],nose[4],R[1][2]],(0,1,0))
# svarta uttag i huven
hy=lambda x,z:float(np.interp(x,[p[0] for p in hood(z)],[p[1] for p in hood(z)]))
sym('black',[(.24,hy(.24,-1.55)+.008,-1.55),(.40,hy(.40,-1.48)+.012,-1.48),(.50,hy(.50,-1.10)+.012,-1.10),(.36,hy(.36,-1.10)+.008,-1.10)],(0,1,0))
for z in(-1.42,-1.31,-1.20): sym('paint',[(.27,hy(.27,z)+.022,z),(.46,hy(.46,z)+.026,z+.02),(.47,hy(.46,z)+.012,z+.065),(.28,hy(.27,z)+.010,z+.045)],(0,1,0))
# strålkastare: smal svart lykta med tre sneda streck
L=[(.47,-2.20),(.78,-2.13),(.875,-1.93),(.74,-1.90),(.56,-2.05)]; hh=lambda x,z:hy(x,z)+.012
sym('black',[(x,hh(x,z),z) for x,z in L],(0,1,-.5))
for k in range(3):
    x=.555+k*.085; z=-2.145+k*.055; pp=[(x,z),(x+.030,z-.006+.012),(x+.075,z+.095),(x+.045,z+.09)]; sym('head',[(a,hh(a,b)+.008,b) for a,b in pp],(0,1,-.5))
sym('amber',[(.80,hh(.80,-2.075)+.008,-2.075),(.815,hh(.815,-2.06)+.008,-2.06),(.862,hh(.862,-1.95)+.008,-1.95),(.845,hh(.845,-1.955)+.008,-1.955)],(0,1,0))
# ---- kupén: vindruta, tak, stolpar
WB=[(0,.80,-1.00),(.62,.80,-.90),(.835,.795,-.66)]; WT=[(0,1.205,-.02),(.40,1.195,.0),(.55,1.165,.06)]
RT=[(0,1.262,.36),(.41,1.252,.36),(.565,1.19,.36)]; RB=[(0,1.235,.80),(.40,1.225,.80),(.565,1.165,.80)]
for i in range(1): sym('glass',[WB[i],WB[i+1],WT[i+1],WT[i]],(0,1,-1))
sym('glass',[WB[1],(.79,.80,-.72),(.525,1.167,.045),WT[1]],(.4,1,-1)); 
def rodp(T,m,a,b,r,k=None):
    a=np.array(a,float);b=np.array(b,float);d=(b-a)/np.linalg.norm(b-a);u=np.cross(d,(0,1,0) if abs(d[1])<.9 else (1,0,0));u/=np.linalg.norm(u);v=np.cross(d,u);n=k or 4
    c=[u*math.cos(2*math.pi*(i+.5)/n)*r+v*math.sin(2*math.pi*(i+.5)/n)*r for i in range(n)]
    for i in range(n): f=[a+c[i],a+c[(i+1)%n],b+c[(i+1)%n],b+c[i]]; face(T,m,f,c[i]+c[(i+1)%n])
def rods(m,a,b,r): rodp(S,m,a,b,r); rodp(S,m,mir([a])[0],mir([b])[0],r)
rods('black',(.825,.795,-.69),(.545,1.17,.05),.022)                                       # A-stolpe
for P_,Q_ in((WT,RT),(RT,RB)):
    for i in range(2): sym('paint',[P_[i],P_[i+1],Q_[i+1],Q_[i]],(0,1,0)); sym('liner',[(p[0]*.98,p[1]-.022,p[2]) for p in(P_[i],P_[i+1],Q_[i+1],Q_[i])],(0,-1,0))
sym('paint',[hood(-.92)[0],hood(-.92)[1],WB[1],WB[0]],(0,1,0)); sym('black',[(0,.803,-1.0),(.62,.803,-.90),(.63,.795,-.99),(0,.795,-1.08)],(0,1,0)); sym('paint',[hood(-.92)[1],hood(-.92)[2],hood(-.92)[3],WB[2],WB[1]],(0,1,0)); sym('paint',[hood(-.92)[3],side(-.62,2),WB[2]],(0,1,0))
# sidoruta (vänster följer med dörren)
SG=[(.835,.80,-.62),(.86,.866,.50),(.56,1.172,.50),(.545,1.165,.09)]
for T,k in((S,1),(D,-1)):
    P=[(k*p[0],p[1],p[2]) for p in SG]; face(T,'glass',P,(k,.5,0))
    for a,b in((0,3),(3,2),(2,1)): rodp(T,'rubber',P[a],P[b],.012)
# B-stolpe och segel ner mot bakskärmen
sym('black',[(.86,.866,.50),(.862,.88,.64),(.563,1.168,.64),(.56,1.172,.50)],(1,.6,0))
SAIL=[(.565,1.165,.80),(.53,1.075,1.30),(.50,.99,1.92)]
sym('paint',[(.862,.88,.64),(side(1.03,2)[0]-.04,.945,1.03),SAIL[0],(.563,1.168,.64)],(1,.8,0))
b1=[(side(1.03,2)[0]-.04,.945,1.03)]+[(w(z)-.10,sh(z),z) for z in(1.03,1.2,1.46,1.7,1.89)]
sym('paint',[(side(1.03,2)[0]-.04,.945,1.03),(w(1.46)-.10,sh(1.46),1.46),SAIL[1],SAIL[0]],(.6,1,0)); sym('paint',[(w(1.46)-.10,sh(1.46),1.46),(w(1.89)-.10,sh(1.89),1.89),SAIL[2],SAIL[1]],(.6,1,0))
sym('paint',[(side(z,2)[0],sh(z),z) for z in(.52,1.03)]+[(side(1.03,2)[0]-.04,.945,1.03),(.862,.88,.64),(.86,.866,.50)],(.2,1,0)); sym('paint',[(side(1.03,2)[0],sh(1.03),1.03),(w(1.46)-.10,sh(1.46),1.46),(side(1.03,2)[0]-.04,.945,1.03)],(0,1,0))
for p_,q_ in zip(b1[1:-1],b1[2:]): pass
# motorluckan: nedsänkt svart med lameller
bot=[(.44,1.06,.86),(.42,.985,1.30),(.40,.90,1.92)]
sym('black',[(0,1.06,.86),bot[0],bot[1],(0,.985,1.30)],(0,1,0)); sym('black',[(0,.985,1.30),bot[1],bot[2],(0,.90,1.92)],(0,1,0)); sym('black',[(0,1.235,.80),(.40,1.225,.80),bot[0],(0,1.06,.86)],(0,0,1)); sym('paint',[(.40,1.225,.80),SAIL[0],SAIL[1],(.475,1.075,1.30)],(0,1,0)); sym('paint',[(.475,1.075,1.30),SAIL[1],SAIL[2],(.45,.985,1.92)],(0,1,0))
sym('black',[(.40,1.225,.80),(.475,1.075,1.30),bot[1],bot[0]],(-1,0,0)); sym('black',[(.475,1.075,1.30),(.45,.985,1.92),bot[2],bot[1]],(-1,0,0))
for i in range(5):
    z=.93+i*.195; y=1.185-i*.042; hw=.44-.004*i
    prism(S,'paint',[(-hw,y,z),(hw,y,z),(hw*.93,y-.030,z+.145),(-hw*.93,y-.030,z+.145)],(0,0,0),(0,-.014,0))
# ---- baken
TZ=2.30; tw=w(TZ)-.10
sym('paint',[SAIL[2],(w(1.89)-.10,sh(1.89),1.89),(w(2.2)-.10,sh(2.2),2.2),(.50,.965,2.2)],(0,1,0)); sym('paint',[(0,.985,1.92),SAIL[2],(.50,.965,2.2),(0,.975,2.2)],(0,1,0)); sym('black',[(0,.985,1.92),(.45,.985,1.92),(.40,.90,1.92),(0,.90,1.92)],(0,0,-1))
sym('paint',[(0,.975,2.2),(.50,.965,2.2),(.50,.985,2.32),(0,.995,2.325)],(0,1,0)); sym('paint',[(.50,.965,2.2),(w(2.2)-.10,sh(2.2),2.2),(tw,.955,TZ),(.50,.985,2.32)],(0,1,0))
sym('paint',[(0,.995,2.325),(.50,.985,2.32),(.50,.925,2.315),(0,.93,2.32)],(0,0,1)); sym('paint',[(.50,.985,2.32),(tw,.955,TZ),(tw+.03,.89,TZ),(.50,.925,2.315)],(0,0,1))
sym('black',[(0,.93,2.29),(.50,.925,2.29),(tw+.03,.89,2.285),(tw+.06,.66,2.285),(0,.62,2.29)],(0,0,1)); sym('paint',[(w(TZ)-.10,.955,TZ),(tw+.03,.89,TZ),(tw+.06,.66,TZ),side(TZ,1)],(.3,0,1))
sym('paint',[(0,.62,2.33),(.42,.62,2.33),(.42,.56,2.335),(0,.56,2.335)],(0,0,1)); sym('paint',[(.42,.62,2.33),(tw+.06,.66,TZ),side(TZ,1),side(TZ,.35),(.62,.40,2.33),(.42,.56,2.335)],(.1,0,1)); sym('paint',[(0,.62,2.33),(.42,.62,2.33),(tw+.06,.66,TZ),(tw+.06,.66,2.285),(.42,.62,2.285),(0,.62,2.285)],(0,1,0))
sym('black',[side(TZ,.35),(.62,.40,2.33),(.62,.22,2.28),side(TZ,0)],(0,0,1))
# bakljus: en smal list och tre pilar på var sida
sym('tail',[(.44,.862,2.297),(.80,.845,2.293),(.80,.825,2.293),(.44,.842,2.297)],(0,0,1))
for k in range(3):
    x=.50+k*.115; sym('tail',[(x,.80,2.297),(x+.035,.80,2.297),(x+.085,.75,2.297),(x+.035,.70,2.297),(x,.70,2.297),(x+.05,.75,2.297)][:3]+[(x+.05,.75,2.297)],(0,0,1)); sym('tail',[(x+.05,.75,2.297),(x+.085,.75,2.297),(x+.035,.70,2.297),(x,.70,2.297)],(0,0,1))
sym('reverse',[(.46,.695,2.296),(.485,.695,2.296),(.485,.655,2.296),(.46,.652,2.296)],(0,0,1))
for y in(.905,.885): sym('trim',[(.02,y,2.294),(.42,y-.004,2.294),(.42,y-.012,2.294),(.02,y-.008,2.294)],(0,0,1))
# avgasrör: fyra i mitten på en mörk platta
sym('black',[(0,.56,2.325),(.42,.56,2.325),(.62,.40,2.32),(.50,.34,2.30),(0,.34,2.30)],(0,0,1))
def pipe(x,y,z,r):
    n=8; c=[(x+r*math.cos(2*math.pi*(i+.5)/n),y+r*math.sin(2*math.pi*(i+.5)/n)) for i in range(n)]
    for i in range(n):
        a,b=c[i],c[(i+1)%n]; m=((a[0]+b[0])/2-x,(a[1]+b[1])/2-y,0); face(S,'silver',[(*a,z-.06),(*b,z-.06),(*b,z+.05),(*a,z+.05)],m)
        ia,ib=[(x+(p[0]-x)*.80,y+(p[1]-y)*.80) for p in(a,b)]; face(S,'silver',[(*a,z+.05),(*b,z+.05),(*ib,z+.05),(*ia,z+.05)],(0,0,1)); face(S,'well',[(*ia,z+.05),(*ib,z+.05),(*ib,z-.02),(*ia,z-.02)],(-m[0],-m[1],0))
    face(S,'well',[(x+(p[0]-x)*.80,y+(p[1]-y)*.80,z-.02) for p in c],(0,0,1))
for x in(-.225,-.085,.085,.225): pipe(x,.455,2.345,.058)
# diffusor
sym('carbon',[(0,.34,2.30),(.50,.34,2.30),(.62,.22,2.28),(.55,.19,1.95),(0,.19,1.95)],(0,-1,.6)); sym('carbon',[(0,.34,2.30),(.50,.34,2.30),(.55,.19,1.95),(0,.19,1.95)],(0,-1,.6),both=True)
for x in(.12,.30,.48): 
    for s in(1,-1): prism(S,'black',[(s*x,.34,2.31),(s*x,.17,2.38),(s*x,.165,2.0),(s*x,.20,1.97)],(0,0,0),(.014,0,0))
# underrede, golv, torped, bakvägg
face(S,'black',[(-.86,.20,-1.95),(.86,.20,-1.95),(.86,.20,1.95),(-.86,.20,1.95)],(0,-1,0)); face(S,'trim',[(-.86,.225,-.95),(.86,.225,-.95),(.86,.225,.95),(-.86,.225,.95)],(0,1,0))
face(S,'trim',[(-.86,.22,-.95),(.86,.22,-.95),(.80,.79,-.90),(-.80,.79,-.90)],(0,0,1)); face(S,'trim',[(-.86,.22,.86),(.86,.22,.86),(.82,.88,.84),(.45,1.20,.80),(-.45,1.20,.80),(-.82,.88,.84)],(0,0,-1))
sym('trim',[(.86,.22,.52),(.86,.22,.86),(.86,.88,.64),(.86,.86,.52)],(-1,0,0)); sym('trim',[(.86,.22,-.95),(.86,.22,-.62),(.86,.78,-.62),(.86,.78,-.95)],(-1,0,0)); sym('liner',[(.85,.86,.50),(.85,.87,.66),(.555,1.13,.66),(.55,1.13,.50)],(-1,-.5,0)); sym('liner',[(.85,.87,.66),(.82,.88,.84),(.45,1.20,.80),(.555,1.13,.66)],(-1,-.5,0))
# speglar på smala armar
for s,T in((1,S),(-1,D)):
    rodp(T,'black',(s*.84,.80,-.52),(s*.985,.865,-.50),.012)
    prism(T,'paint',[(s*.945,.84,-.535),(s*1.10,.86,-.505),(s*1.095,.935,-.50),(s*.955,.915,-.53)],(0,0,0),(0,0,.09)); face(T,'silver',[(s*.96,.85,-.440),(s*1.085,.868,-.410),(s*1.082,.925,-.405),(s*.966,.906,-.435)],(0,0,1))
# ---- tillval
def wing(o,y,z,hw,ch,plate,sup,end):
    prism(O[o],'carbon',[(-hw,y,z),(hw,y,z),(hw,y+.035,z+ch),(-hw,y+.035,z+ch)],(0,0,0),(0,.022,0)); prism(O[o],'paint',[(-hw,y+.030,z+ch*.55),(hw,y+.030,z+ch*.55),(hw,y+.075,z+ch+.05),(-hw,y+.075,z+ch+.05)],(0,0,0),(0,.014,0))
    for s in(1,-1):
        prism(O[o],'black',[(s*hw,y-plate,z-.02),(s*hw,y+.10,z-.01),(s*hw,y+.12,z+ch+.07),(s*hw,y-plate*.6,z+ch+.05)],(0,0,0),(s*.016,0,0)); prism(O[o],'black',[(s*sup,.95,z-.06),(s*sup,.95,z+.09),(s*sup,y+.01,z+ch*.75),(s*sup,y+.01,z+ch*.30)],(0,0,0),(s*.02,0,0))
wing('spoiler_1',1.06,2.09,.86,.22,.02,.42,0); wing('spoiler_2',1.27,2.12,.97,.28,.12,.40,0)
for s in(1,-1):
    prism(O['kjol_1'],'carbon',[(s*.80,.33,-2.27),(s*1.02,.35,-2.12),(s*1.01,.39,-1.96),(s*.93,.37,-2.0)],(0,0,0),(0,.014,0)); prism(O['kjol_1'],'carbon',[(s*.86,.43,-2.21),(s*1.02,.46,-2.10),(s*1.01,.50,-1.97),(s*.93,.48,-2.0)],(0,0,0),(0,.014,0))
t='tak_1'; prism(O[t],'paint',[(-.17,1.24,.34),(.17,1.24,.34),(.13,1.35,.40),(-.13,1.35,.40)],(0,0,0),(0,0,.02))
O[t]['paint']=[]; 
for s in(1,-1): face(O[t],'paint',[(s*.18,1.24,.36),(s*.13,1.355,.42),(s*.10,1.265,.98),(s*.14,1.18,1.0)],(s,.3,0))
face(O[t],'paint',[(-.13,1.355,.42),(.13,1.355,.42),(.10,1.265,.98),(-.10,1.265,.98)],(0,1,0)); face(O[t],'black',[(-.165,1.25,.385),(.165,1.25,.385),(.12,1.342,.435),(-.12,1.342,.435)],(0,0,-1))
for n,m in((1,'white'),(2,'black')):
    k=f'rand_{n}'
    for s in(1,-1):
        for a,b in((.05,.17),):
            Zs=[-2.36,-2.12,-1.86,-1.44,-1.02,-.93]
            for z,zz in zip(Zs[:-1],Zs[1:]): face(O[k],m,[(s*a,hy(a,z)+.007,z),(s*b,hy(b,z)+.007,z),(s*b,hy(b,zz)+.007,zz),(s*a,hy(a,zz)+.007,zz)],(0,1,0))
            r=lambda x,P_:float(np.interp(x,[p[0] for p in P_],[p[1] for p in P_]))+.007
            for P_,Q_ in((WT,RT),(RT,RB)): face(O[k],m,[(s*a,r(a,P_),P_[0][2]+.01),(s*b,r(b,P_),P_[0][2]+.01),(s*b,r(b,Q_),Q_[0][2]-.003),(s*a,r(a,Q_),Q_[0][2]-.003)],(0,1,0))
            face(O[k],m,[(s*a,.988+.006,1.925),(s*b,.988+.005,1.925),(s*b,.979+.005,2.2),(s*a,.981+.005,2.2)],(0,1,0)); face(O[k],m,[(s*a,.980+.005,2.2),(s*b,.979+.005,2.2),(s*b,1.0,2.322),(s*a,1.0,2.324)],(0,1,0))
# ---- skriv
def flat(d): 
    r={}
    for m,t in d.items():
        t=[x for x in t if np.linalg.norm(np.cross(x[1]-x[0],x[2]-x[0]))>1e-6]
        if t: r[m]=[round(float(v),3)+0. for x in t for p in x for v in p]
    return r
out=dict(static=flat(S),doorL=flat(D),opt={k:flat(v) for k,v in sorted(O.items())},hinge=HINGE)
n=sum(len(a)//9 for d in(out['static'],out['doorL']) for a in d.values()); print('trianglar',n,'tillval',sum(len(a)//9 for v in out['opt'].values() for a in v.values()))
open(sys.argv[1],'w').write('// Tjuren V12 (Filip): lågpolybil med mittmotor, byggd av ett skript (bygg-tjuren.py). Samma format som kevin-bilar.js:\n// trianglar per material, -z är framåt, meter. Ändra bilen i skriptet, inte här.\nexport const TJUREN='+json.dumps(out,separators=(',',':'))+'\n')
