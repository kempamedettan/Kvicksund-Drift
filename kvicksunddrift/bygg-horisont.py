"""Horisont GT (Filip 0.189): bygger horisont.js, en japansk nittiotalskupé med utsvängda skärmar, runda bakljus och stor vinge.
Till skillnad från Tjuren är karossen mjuka ytor: en vägg som går hela varvet runt bilen (s = meter längs varvet, y = höjden),
en ovansida och en kupé. Lyktor, galler, dörrspringor och hjulhus ritas som former på ytan och skärs ut.
Kör: python bygg-horisont.py horisont.js   (kräver numpy, scipy, shapely och mapbox_earcut). -z är framåt, meter."""
import sys,json,math,base64,collections
import numpy as np, mapbox_earcut as earcut
from scipy.interpolate import PchipInterpolator as Pch
from shapely.geometry import Polygon,LineString,Point,box as rekt
from shapely.ops import unary_union
from shapely.prepared import prep
S=collections.defaultdict(list); D=collections.defaultdict(list); O=collections.defaultdict(lambda:collections.defaultdict(list)); W=collections.defaultdict(list)
HINGE=[-.95,.52,-.60]; R=RW=.418; HJ=((-1.44,.100),(1.46,.118)); sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def V(*a): return np.array(a,float)
def ge(T,m,P,ut):
    """trianglar (n,3,3), vända åt ut (riktning, eller punkt->riktning)"""
    P=np.asarray(P,float).reshape(-1,3,3); n=np.cross(P[:,1]-P[:,0],P[:,2]-P[:,0]); c=P.mean(1)
    u=np.array([ut(q) for q in c]) if callable(ut) else np.broadcast_to(np.array(ut,float),c.shape)
    f=(n*u).sum(1)<0; P[f]=P[f][:,::-1]; k=np.linalg.norm(n,axis=1)>2e-7; T[m].extend(P[k])
spegel=lambda P:np.asarray(P,float).reshape(-1,3,3)*[-1,1,1]
def yta(T,m,pts,ut): P=[V(*p) for p in pts]; ge(T,m,[[P[0],P[i],P[i+1]] for i in range(1,len(P)-1)],ut)
def yt2(m,pts,ut,T=None): T=S if T is None else T; yta(T,m,pts,ut); yta(T,m,[(-p[0],p[1],p[2]) for p in pts],(-ut[0],ut[1],ut[2]))
def tria(p):
    """polygon (med hål) till trianglar i planet"""
    if p.is_empty: return []
    if p.geom_type!='Polygon': return [t for g in getattr(p,'geoms',[]) if g.geom_type in('Polygon','MultiPolygon') for t in tria(g)]
    if p.area<1e-8: return []
    r=[np.array(q.coords)[:-1,:2] for q in [p.exterior,*p.interiors]]; v=np.vstack(r); e=np.cumsum([len(q) for q in r]).astype(np.uint32)
    return list(v[earcut.triangulate_float64(v,e)].reshape(-1,3,2))
# ---------- formen: varvet runt bilen sett uppifrån (höger halva), och ovansidans höjd
VARV=[(0,-2.372),(.22,-2.369),(.44,-2.354),(.63,-2.318),(.775,-2.245),(.872,-2.13),(.922,-1.98),(.941,-1.81),(.945,-1.6),(.945,-1.2),(.945,-.6),(.945,0),(.948,.6),(.953,1.2),(.954,1.6),(.950,1.92),(.935,2.07),(.890,2.19),(.800,2.262),(.66,2.296),(.44,2.312),(.22,2.319),(0,2.321)]
_p=np.array(VARV); _d=np.r_[0,np.cumsum(np.hypot(*np.diff(_p,axis=0).T))]; _x=Pch(_d,_p[:,0]); _z=Pch(_d,_p[:,1])
_t=np.linspace(0,_d[-1],4000); _l=np.r_[0,np.cumsum(np.hypot(np.diff(_x(_t)),np.diff(_z(_t))))]; SL=_l[-1]; _inv=lambda s:np.interp(s,_l,_t)
kx=lambda s:_x(_inv(s)); kz=lambda s:_z(_inv(s)); _sz=np.linspace(0,SL,4000)
def norm(s):
    h=.02; a=np.clip(s-h,0,SL); b=np.clip(s+h,0,SL); tx,tz=kx(b)-kx(a),kz(b)-kz(a); l=np.hypot(tx,tz); nx,nz=-tz/l,tx/l; g=nx*0+1
    nx,nz=nx*-1,nz*-1; nx=np.where((s<.03)|(s>SL-.03),0,nx); return nx,nz
_nx,_nz=norm(_sz); 
if np.interp(SL/2,_sz,_nx)<0: _nx,_nz=-_nx,-_nz
nx=lambda s:np.interp(s,_sz,_nx); nz=lambda s:np.interp(s,_sz,_nz)
_mid=np.argmax(kz(_sz)>-1.9); _bak=np.argmax(kz(_sz)>1.9)
sz=lambda z:float(np.interp(z,kz(_sz),_sz)); sf=lambda x:float(np.interp(x,kx(_sz[:_mid]),_sz[:_mid])); sb=lambda x:float(np.interp(-x,-kx(_sz[_bak:]),_sz[_bak:]))
YC=Pch(*zip((-2.42,.722),(-2.30,.745),(-2.05,.783),(-1.75,.822),(-1.44,.856),(-.95,.908),(-.4,.926),(.5,.948),(1.2,.972),(1.5,.988),(1.9,1.004),(2.15,1.006),(2.27,.994),(2.42,.970)))
def Y(x,z):
    x=np.abs(x); y=YC(np.clip(z,-2.4,2.4))-.040*np.clip(x/.93,0,1.1)**4
    for zc,a in((-1.44,.022),(1.46,.016)): y=y+a*np.exp(-((z-zc)/.42)**2)*sm(.50,.80,x)
    return y+.016*sm(.47,.37,x)*sm(-2.30,-1.9,z)*sm(-.80,-1.0,z)
def utsv(z,y):
    f=0
    for zc,a in HJ: d=np.hypot((z-zc)*.94,(y-.357)*.92); f=np.maximum(f,a*sm(.73,.43,d))
    return f
def av(s,y,yt):
    """hur långt utanför varvet plåten ligger på höjden y"""
    s=np.asarray(s,float); z=kz(s); fr=sm(-1.90,-2.2,z); ba=sm(1.92,2.2,z); si=1-fr-ba
    o=si*(-.060*np.clip((.50-y)/.30,0,1)**2-.050*np.clip((y-.70)/.28,0,1)**1.6+.016*np.exp(-((y-.715)/.026)**2)-.010*np.exp(-((y-.60)/.10)**2)+.030*sm(.30,.245,y)*sm(-.98,-.9,z)*sm(1.0,.92,z))
    o=o+fr*(.034*sm(.596,.568,y)*sm(.10,.30,y)-.026*np.clip((y-.58)/.16,0,1)**2+.022*sm(.265,.235,y))
    o=o+ba*(.046*sm(.640,.605,y)-.030*sm(.42,.22,y)-.022*np.clip((y-.66)/.32,0,1)**1.5)
    o=o+utsv(z,y)*(1-fr*.7-ba*.7); r=.050; k=np.clip((y-(yt-r))/r,0,1); return o-r*(1-np.sqrt(np.clip(1-k*k,0,1)))
_yt=Y(kx(_sz),kz(_sz))
for _ in range(12): _o=av(_sz,_yt,_yt); _yt=.5*_yt+.5*Y(kx(_sz)+_nx*_o,kz(_sz)+_nz*_o)
yt=lambda s:np.interp(s,_sz,_yt)
def vagg(s,y,ut=0): o=av(s,y,yt(s))+ut; return np.stack([np.maximum(kx(s)+nx(s)*o,0) if ut==0 else kx(s)+nx(s)*o,np.asarray(y,float),kz(s)+nz(s)*o],-1)
Yb=.190
def rader(s): t=yt(s); m=.62; a=t-.05; return np.array([Yb,.235,.265,.36,.47,.560,.600,m+.02,m+.02+(a-m-.02)*.34,m+.02+(a-m-.02)*.68,a,t-.024,t-.006,t])
def gles(a,b,tab):
    r=[a]; 
    while r[-1]<b-1e-9: r.append(min(b,r[-1]+float(np.interp(r[-1],*zip(*tab)))))
    if len(r)>2 and r[-1]-r[-2]<.012: r.pop(-2)
    return r
SP=gles(0,SL,[(0,.13),(sf(.55),.075),(sf(.72),.05),(sz(-2.0),.07),(sz(-1.86),.078),(sz(-.98),.078),(sz(-.80),.20),(sz(.75),.20),(sz(.96),.078),(sz(1.96),.078),(sz(2.0),.06),(sb(.74),.05),(sb(.6),.09),(SL,.13)])
_r=[rader(s) for s in SP]; CELL=[Polygon([(SP[i],_r[i][j]),(SP[i+1],_r[i+1][j]),(SP[i+1],_r[i+1][j+1]),(SP[i],_r[i][j+1])]) for i in range(len(SP)-1) for j in range(len(_r[0])-1)]
sida=lambda q:V(kx_n(q),0,0)
def utat(q): return V(q[0],0,0) if abs(q[2])<1.7 else V(q[0]*.7,0,q[2]-math.copysign(1.55,q[2]))
def lagg(F,celler,reg,m,djup=0,vagm='black',mal=((S,1),(S,-1)),ut=utat,lyft=0):
    """lägger området reg på ytan F. djup>0: nedsänkt med kanter av vagm"""
    pr=prep(reg); rand=reg.boundary; T0=[];K=[]
    for c in celler:
        if not pr.intersects(c): continue
        q=c if pr.contains(c) else c.intersection(reg)
        for t in tria(q): T0.append(F(np.round(t[:,0],6),np.round(t[:,1],6),lyft-djup))
        if djup:
            for g in getattr(q,'geoms',[q]):
                if g.geom_type!='Polygon': continue
                for ring in [g.exterior,*g.interiors]:
                    co=np.array(ring.coords)
                    for a,b in zip(co[:-1],co[1:]):
                        if np.hypot(*(a-b))>1e-5 and not(F is vagg and(max(a[0],b[0])<1e-4 or min(a[0],b[0])>SL-1e-4)) and not(F is globals().get('ovan') and max(a[0],b[0])<1e-4) and rand.distance(Point((a+b)/2))<1e-6:
                            p,r=F(a[0],a[1],lyft),F(b[0],b[1],lyft); p2,r2=F(a[0],a[1],lyft-djup),F(b[0],b[1],lyft-djup); mi=g.representative_point(); inn=F(mi.x,mi.y,lyft-djup/2)
                            K.append(([[p,r,r2],[p,r2,p2]],inn-(p+r)/2))
    for T,k in mal:
        if T0: P=np.array(T0); ge(T,m,P if k>0 else spegel(P),ut)
        for q,u in K: q=np.array(q); ge(T,vagm,q if k>0 else spegel(q),u if k>0 else u*[-1,1,1])
F=vagg; pol=lambda *p:Polygon(p); cirk=lambda x,y,r,n=22,e=1:Polygon([(x+e*r*math.cos(2*math.pi*i/n),y+r*math.sin(2*math.pi*i/n)) for i in range(n)])
rund=lambda p,r,n=4:p.buffer(-r).buffer(r,quad_segs=max(1,n//2))
def skiva(T,m,s,y,r,ut,n=18,r0=0,kupa=0):
    """rund skiva (eller ring) som ligger mot väggen"""
    c=vagg(s,y,ut); N=V(float(nx(s)),0,float(nz(s))); U=V(-N[2],0,N[0]); U=U if U@V(1,0,0)*1>0 else -U; Q=V(0,1,0); f=lambda a,q,h:c+U*q*math.cos(a)+Q*q*math.sin(a)+N*h
    a=[2*math.pi*i/n for i in range(n+1)]; P=[]
    for i in range(n):
        if r0: P+=[[f(a[i],r0,0),f(a[i],r,0),f(a[i+1],r,0)],[f(a[i],r0,0),f(a[i+1],r,0),f(a[i+1],r0,0)]]
        else: P+=[[f(a[i],r*.62,kupa),f(a[i],r,0),f(a[i+1],r,0)],[f(a[i],r*.62,kupa),f(a[i+1],r,0),f(a[i+1],r*.62,kupa)],[f(a[i],r*.62,kupa),f(a[i+1],r*.62,kupa),c+N*kupa*1.3]]
    for k in(1,-1): ge(T,m,P if k>0 else spegel(P),N*[k,1,1])
# ---------- former på väggen
arcs=[Polygon([(sz(zc)-RW,0)]+[(sz(zc)-RW*math.cos(math.pi*i/20),.357+RW*math.sin(math.pi*i/20)) for i in range(21)]+[(sz(zc)+RW,0)]) for zc,_ in HJ]
helt=Polygon([(s,Yb) for s in SP]+[(s,float(yt(s))) for s in SP[::-1]]).buffer(1e-9)
_e=lambda s,d:float(yt(s))-d
lykta=rund(pol((sf(.455),.612),(sf(.62),.608),(sz(-2.06),.622),(sz(-1.965),.668),(sz(-2.01),_e(sz(-2.01),.060)),(sf(.72),_e(sf(.72),.046)),(sf(.485),_e(sf(.485),.040))),.012)
grill=rund(pol((-1,.620),(sf(.415),.620),(sf(.440),_e(sf(.44),.050)),(-1,_e(0,.050))),.008)
mun=rund(pol((-1,.262),(sf(.44),.262),(sf(.53),.300),(sf(.525),.455),(sf(.49),.487),(-1,.487)),.014)
kanal=rund(pol((sf(.625),.275),(sf(.80),.290),(sf(.825),.40),(sf(.79),.452),(sf(.635),.452)),.012)
blink=rund(pol((sf(.585),.498),(sz(-2.13),.502),(sz(-2.115),.538),(sf(.585),.538)),.008)
fogF=pol((-1,.5905),(sz(-1.80),.5905),(sz(-1.80),.5975),(-1,.5975)); fogB=pol((sz(1.86),.6420),(SL+1,.6420),(SL+1,.6490),(sz(1.86),.6490))
Z0,Z1=-.60,.575; dorrY=.285
ds=lambda z,y:(sz(z),y)
dorr=rund(pol(ds(Z0,dorrY),ds(Z1-.03,dorrY),ds(Z1,.50),ds(Z1+.015,1.2),ds(Z0-.02,1.2)),.03); spring=dorr.buffer(.0045).difference(dorr.buffer(-.0045))
trosk=pol((sz(-.99),Yb),(sz(1.02),Yb),(sz(1.02),.2345),(sz(-.99),.2345))
marke=rund(pol(ds(-.93,.600),ds(-.86,.600),ds(-.86,.632),ds(-.93,.632)),.006); handtag=rund(pol(ds(.36,.795),ds(.515,.795),ds(.515,.845),ds(.36,.845)),.012)
lock=cirk(sz(1.12),.735,.075,24); lockfog=lock.buffer(.003).difference(lock.buffer(-.003))
gal=[rund(pol(ds(-.965+i*.0,.0),ds(0,0),ds(0,0)),.001) for i in range(0)]
bl=[(.690,.812,.091),(.468,.812,.080)]; runda=[cirk(sb(x),y,r+.008,22) for x,y,r in bl]
skylt=rund(pol((sb(.285),.668),(SL+1,.668),(SL+1,.792),(sb(.285),.792)),.01); diff=pol((sb(.70),Yb-.01),(SL+1,Yb-.01),(SL+1,.340),(sb(.60),.340)); reflex=rund(pol((sb(.82),.430),(sb(.60),.430),(sb(.60),.458),(sb(.82),.458)),.008)
lucka=LineString([(sb(.80),1.2),(sb(.795),.905),(sb(.76),.655)]).buffer(.0035); lucka2=LineString([(sb(.76),.655),(SL+1,.655)]).buffer(.0001)
AR=unary_union(arcs); NED=[(lykta,.075,'black','black'),(grill,.040,'black','black'),(mun,.085,'black','black'),(kanal,.070,'black','black'),(skylt,.014,'black','paint')]
for a in runda: NED.append((a,.030,'black','black'))
fogar=unary_union([fogF,fogB,spring,lockfog,lucka]).difference(unary_union([q for q,*_ in NED]).buffer(.002)).difference(AR)
flat=[(blink,'amber'),(marke,'amber'),(reflex,'tail2'),(trosk.difference(AR),'carbon'),(diff,'black'),(handtag,'black')]
upp=unary_union([q for q,*_ in NED]+[q for q,_ in flat]+[AR]); fogar=fogar.difference(unary_union([q for q,_ in flat])); lack=helt.difference(unary_union([upp,fogar])); innan=helt.intersection
sidor=lambda f:(f(1),f(-1))
def delat(reg,m,djup=0,vagm='black'):
    """vänster dörr blir en egen del"""
    reg=innan(reg); lagg(F,CELL,reg,m,djup,vagm,((S,1),)); i=reg.intersection(dorr); u=reg.difference(dorr)
    if not u.is_empty: lagg(F,CELL,u,m,djup,vagm,((S,-1),))
    if not i.is_empty: lagg(F,CELL,i,m,djup,vagm,((D,-1),))
delat(lack,'paint'); delat(fogar,'black')
for q,d,m,v in NED: lagg(F,CELL,innan(q),m,d,v)
for q,m in flat: delat(q,m,.006 if m=='black' and q is handtag else 0)
# hjulhusen: en vikt kant och ett mörkt innerhus
for zc,_ in HJ:
    n=20; A=[(sz(zc)-RW*math.cos(math.pi*i/n),.357+RW*math.sin(math.pi*i/n)) for i in range(n+1)]; A=[(A[0][0],Yb)]+A+[(A[-1][0],Yb)]; P=[vagg(s,y) for s,y in A]
    for a,b in zip(P[:-1],P[1:]):
        c=(a+b)/2; u=V(0,.357-c[1] if c[1]>.36 else 0,zc-c[2]); i1=lambda p:p-V(.028,0,0); g=lambda p:V(.58,p[1],p[2])
        for k in(1,-1):
            for m,q in(('paint',[a,b,i1(b),i1(a)]),('well',[i1(a),i1(b),g(b),g(a)])): yta(S,m,[p*[k,1,1] for p in q],u)
            yta(S,'well',[g(a)*[k,1,1],g(b)*[k,1,1],V(.58*k,.24,zc)],(k,0,0))
# ---------- lyktor
for x,r in((.550,.052),(.705,.050)):
    s=sf(x); y=(float(yt(s))-.046+.610)/2+.002; skiva(S,'silver',s,y,r+.010,-.052,22,r0=r*.93); skiva(S,'head',s,y,r*.93,-.054,18,kupa=.020)
skiva(S,'amber',sf(.835),.645,.019,-.040,12,kupa=.008); lagg(F,CELL,innan(lykta),'lins',lyft=-.003)
for a,(x,y,r) in zip(runda,bl):
    s=sb(x); skiva(S,'tail',s,y,r,-.022,22,r0=r*.60); skiva(S,'silver',s,y,r*.60,-.021,22,r0=r*.52); skiva(S,'tail',s,y,r*.52,-.024,20,kupa=.012); skiva(S,'silver',s,y,r+.007,-.006,22,r0=r*.955)
skiva(S,'reverse',sb(.245),.835,.016,.001,12)
skiva(S,'silver',sf(.715),.365,.036,-.040,18,r0=.030); skiva(S,'reverse',sf(.715),.365,.030,-.042,16,kupa=.012)
def lada(T,m,x0,x1,y0,y1,z0,z1,vrid=None):
    P=np.array([[x,y,z] for x in(x0,x1) for y in(y0,y1) for z in(z0,z1)],float); c=P.mean(0); P=P if vrid is None else np.array([vrid(p) for p in P]); c=P.mean(0)
    for q in((0,1,3,2),(4,5,7,6),(0,1,5,4),(2,3,7,6),(0,2,6,4),(1,3,7,5)): f=P[list(q)]; yta(T,m,f,f.mean(0)-c)
# laddluftkylaren bakom öppningen, gallret, emblemlöst
z=-2.322
for i in range(7): lada(S,'silver',-.44,.44,.283+i*.0275,.283+i*.0275+.017,z,z+.03)
for x in(-.40,-.2,0,.2,.40): lada(S,'trim',x-.006,x+.006,.27,.48,z-.006,z+.02)
for i in range(3):
    y=.630+i*.017; 
    if y<.68: lada(S,'trim',-.41,.41,y,y+.005,-2.345,-2.32)
# ---------- ovansidan
ring=np.array([vagg(s,float(yt(s))) for s in SP]); yttre=Polygon([(p[0],p[2]) for p in ring]).buffer(1e-9)
KB=[(0,-.985),(.30,-.970),(.56,-.920),(.735,-.830),(.805,-.700),(.832,-.350),(.840,.10),(.838,.55),(.828,.95),(.800,1.25),(.725,1.415),(.55,1.480),(.28,1.503),(0,1.508)]
KT=[(0,-.215),(.22,-.205),(.42,-.180),(.555,-.130),(.612,-.030),(.632,.10),(.640,.30),(.640,.52),(.632,.76),(.612,.935),(.548,1.025),(.42,1.058),(.21,1.070),(0,1.073)]
u_=np.arange(len(KB)); bx,bz=[Pch(u_,[p[i] for p in KB]) for i in(0,1)]; tx,tz=[Pch(u_,[p[i] for p in KT]) for i in(0,1)]; U1=len(KB)-1
tak=lambda x,z:1.420-.052*(np.abs(x)/.63)**2.4-.062*np.clip((.22-z)/.45,0,2)**2-.082*np.clip((z-.30)/.78,0,2)**2
def kupe(u,v,ut=0):
    u=np.asarray(u,float); v=np.asarray(v,float); X0,Z0_=bx(u),bz(u); X1,Z1_=tx(u),tz(u); Y0=Y(X0,Z0_)-.004; Y1=tak(X1,Z1_); b=4*v*(1-v); h=.01
    du=lambda f:f(np.clip(u+h,0,U1))-f(np.clip(u-h,0,U1)); ax,az=du(bx)+du(tx),du(bz)+du(tz); l=np.hypot(ax,az)+1e-12; mx,mz=az/l,-ax/l; mx=np.where(mx<0,-mx,mx); mx=np.where((u<.02)|(u>U1-.02),0,mx)
    mz=np.where(u<4,-np.abs(mz),np.where(u>8.5,np.abs(mz),mz)); q=.022*b-.012*np.clip((v-.94)/.06,0,1)**2+ut
    return np.stack([X0+(X1-X0)*v+mx*q,Y0+(Y1-Y0)*v+.25*np.abs(ut)*0+q*.45,Z0_+(Z1_-Z0_)*v+mz*q],-1)
UP=[0,.5,1,1.5,2,2.4,2.75,3.1,3.45,3.8,4.2,4.8,5.4,6,6.6,7.1,7.6,8.1,8.6,9,9.4,9.8,10.3,10.8,11.4,12,12.5,13]; VP=[0,.10,.32,.55,.77,.90,.95,.98,1]
KC=[rekt(a,c,b,d) for a,b in zip(UP[:-1],UP[1:]) for c,d in zip(VP[:-1],VP[1:])]; kall=rekt(0,0,U1,1)
vut=lambda q:V(q[0],.35,(q[2]-.35)*.75)
fram=pol((-1,.045),(2.72,.045),(2.95,.945),(-1,.945)); framS=pol((-1,0),(2.98,0),(3.10,.985),(-1,.985))
sido=pol((3.50,.035),(6.62,.035),(6.66,.915),(3.72,.915)); kvart=rund(pol((6.92,.035),(8.72,.035),(8.40,.50),(8.05,.915),(6.90,.915)),.03); sidS=pol((3.30,0),(8.92,0),(8.55,.52),(8.19,.965),(3.42,.965))
bakr=pol((10.35,.075),(14,.075),(14,.925),(10.45,.925)); bakS=pol((10.10,.02),(14,.02),(14,.975),(10.25,.975))
glasytor=unary_union([fram,sido,kvart,bakr]); svart=unary_union([framS,sidS,bakS]).difference(glasytor)
halv=((S,1),(S,-1)); K=lambda reg,m,mal=halv,**k:lagg(kupe,KC,reg.intersection(kall),m,mal=mal,ut=vut,**k)
K(kall.difference(unary_union([framS,sidS,bakS])),'paint'); K(fram,'glass'); K(bakr,'glass'); K(kvart,'glass'); K(sido,'glass',((S,1),(D,-1)))
ram=sido.buffer(.10,join_style=2).intersection(sidS).difference(sido); K(svart.difference(ram),'black'); K(ram,'black',((S,1),(D,-1)))
# insidan av stolparna, innertaket
inner=lambda q:-vut(q)
for reg in(kall.difference(unary_union([glasytor])),): lagg(kupe,[rekt(a,c,b,d) for a,b in zip(UP[:-1:2],UP[2::2]+[13]) for c,d in((0,.5),(.5,1))],reg,'liner',mal=halv,ut=inner,lyft=-.022)
taky=Polygon([(float(tx(u)),float(tz(u))) for u in UP]+[(-1,float(tz(13))),(-1,float(tz(0)))]).intersection(rekt(0,-9,9,9))
XG=lambda a,b,c,d,dx,dz:[rekt(x,z,min(x+dx,b),min(z+dz,d)) for x in np.arange(a,b-1e-9,dx) for z in np.arange(c,d-1e-9,dz)]
TC=XG(0,.67,-.24,1.10,.112,.125); taket=lambda x,z,ut=0:np.stack([np.asarray(x,float),tak(x,z)+ut+.0*np.asarray(x),np.asarray(z,float)],-1)
kb=lambda reg,m,T=S,lyft=0,ut=(0,1,0):lagg(taket,TC,reg,m,mal=((T,1),(T,-1)),ut=ut,lyft=lyft)
kb(taky,'paint'); kb(taky,'liner',lyft=-.026,ut=(0,-1,0))
fot=Polygon([(float(bx(u)),float(bz(u))) for u in UP]+[(-1,float(bz(13))),(-1,float(bz(0)))]).intersection(rekt(0,-9,9,9)); ovan=lambda x,z,ut=0:np.stack([np.asarray(x,float),Y(x,z)+ut,np.asarray(z,float)],-1)
_xs=[0,.12,.24,.34,.40,.45,.52,.62,.72,.80,.86,.92,1.1]; _zs=[-2.45,-2.28,-2.14,-2.0,-1.86,-1.72,-1.58,-1.44,-1.30,-1.16,-1.02,-.92,-.80,-.5,0,.5,1.0,1.2,1.35,1.46,1.6,1.74,1.88,2.02,2.14,2.22,2.29,2.45]
OC=[rekt(a,c,b,d) for a,b in zip(_xs[:-1],_xs[1:]) for c,d in zip(_zs[:-1],_zs[1:])]
OV=lambda reg,m,T=S,**k:lagg(ovan,OC,reg,m,mal=((T,1),(T,-1)),ut=(0,1,0),**k)
hu=lambda z:float(np.interp(z,[-2.3,-2.0,-1.44,-.95],[.70,.745,.765,.765])); hlin=LineString([(0,-2.290),(.45,-2.265),(.68,-2.185),(hu(-2.05),-2.05),(hu(-1.44),-1.44),(hu(-1),-1.0),(.70,-.90)]).buffer(.0045,cap_style=2)
llin=LineString([(.775,1.30),(.775,2.02),(.755,2.4)]).buffer(.0045); llin2=LineString([(0,1.525),(.70,1.500),(.775,1.44)]).buffer(.004); cowl=pol((-1,-1.075),(.40,-1.060),(.68,-.985),(.80,-.86),(.77,-.6),(-1,-.6))
fogT=unary_union([hlin,llin,llin2]).intersection(yttre).difference(cowl.buffer(.01)).difference(fot); topp=yttre.difference(fot)
OV(topp.difference(unary_union([fogT,cowl])),'paint'); OV(fogT,'black'); OV(cowl.intersection(topp),'black',djup=.010)
# vindrutetorkare
for x0,x1 in((-.52,.10),(.12,.66)):
    P=[V(x0,Y(x0,-.99)+.030,-.965),V(x1,Y(x1,-.93)+.052,-.900 if x1<.3 else -.83)]
    for a,b in((P[0],P[1]),): yta(S,'rubber',[a,b,b+V(0,.014,.012),a+V(0,.014,.012)],(0,.6,-1)); yta(S,'rubber',[a+V(0,.014,.012),b+V(0,.014,.012),b+V(0,0,.024),a+V(0,0,.024)],(0,1,1))
# ---------- dörrens insida, handtag, speglar
for T,k in((S,1),(D,-1)):
    x=.80*k; yta(T,'liner',[(x,.33,Z0+.02),(x,.33,Z1-.02),(x*1.0,.925,Z1-.02),(x,.90,Z0+.02)],(-k,0,0)); yta(T,'black',[(x,.925,Z1-.02),(x,.90,Z0+.02),(k*.855,.905,Z0+.02),(k*.86,.930,Z1-.02)],(0,1,0))
    for z,u in((Z0+.02,-1),(Z1-.02,1)): yta(T,'black',[(x,.33,z),(.915*k,.33,z),(.935*k,.70,z),(.86*k,.915,z),(x,.915,z)],(0,0,u))
    yta(T,'black',[(x,.33,Z0+.02),(x,.33,Z1-.02),(.915*k,.33,Z1-.02),(.915*k,.33,Z0+.02)],(0,-1,0))
    lada(T,'trim',*sorted((x-.055*k,x)),.60,.645,-.20,.34); lada(T,'silver',*sorted((x-.012*k,x)),.70,.725,-.36,-.26)
    s=sz(.4375); lada(T,'paint',*sorted([k*(float(vagg(s,.82)[0])-.006),k*(float(vagg(s,.82)[0])+.014)]),.822,.842,.372,.505)
    # spegel: en rundad kåpa på en fot
    C=V(.985,.965,-.520); Rr=V(.115,.066,.080); n1,n2=14,8
    def kap(i,j):
        a=2*math.pi*i/n1; b=math.pi/2*j/n2; f=lambda c:math.copysign(abs(c)**.72,c); r=math.cos(b)**.55 if j<n2 else 0; return C+Rr*V(f(math.cos(a))*r,f(math.sin(a))*r,-math.sin(b))
    P=[]
    for i in range(n1):
        for j in range(n2): a,b,c,d=kap(i,j),kap(i+1,j),kap(i+1,j+1),kap(i,j+1); P+=[[a,b,c],[a,c,d]]
    P=np.array(P); ge(T,'paint',P if k>0 else spegel(P),lambda q:q-C*[k,1,1])
    r1=[kap(i,0) for i in range(n1)]; r2=[C+(p-C)*.90 for p in r1]; r3=[p-V(0,0,.012) for p in r2]
    for m,q in(('black',(r1,r2)),('black',(r2,r3))):
        for i in range(n1): j=(i+1)%n1; f=[p*[k,1,1] for p in(q[0][i],q[0][j],q[1][j],q[1][i])]; yta(T,m,f,(0,0,1) if q[0] is r1 else C*[k,1,1]-sum(f)/4)
    yta(T,'spegel',[p*[k,1,1] for p in r3],(0,0,1)); lada(T,'black',*sorted((k*.815,k*.90)),.915,.950,-.560,-.490)
# trösklar inne i dörröppningen
yt2('trim',[(.80,.24,Z0),(.80,.24,Z1),(.80,.33,Z1),(.80,.33,Z0)],(-1,0,0)); yt2('black',[(.80,.33,Z0),(.80,.33,Z1),(.93,.29,Z1),(.93,.29,Z0)],(0,1,0))
# ---------- underrede, golv, torped och bagageutrymmets vägg
b=.88; yta(S,'black',[(-b,.195,-2.0),(b,.195,-2.0),(b,.195,2.0),(-b,.195,2.0)],(0,-1,0)); yta(S,'trim',[(-b,.235,-.98),(b,.235,-.98),(b,.235,1.3),(-b,.235,1.3)],(0,1,0))
yta(S,'trim',[(-.84,.23,-.90),(.84,.23,-.90),(.79,.885,-.86),(-.79,.885,-.86)],(0,0,1)); yta(S,'trim',[(-.84,.23,1.02),(.84,.23,1.02),(.80,.93,1.10),(-.80,.93,1.10)],(0,0,-1)); yta(S,'liner',[(-.80,.93,.98),(.80,.93,.98),(.66,.955,1.44),(-.66,.955,1.44)],(0,1,0))
yt2('liner',[(.80,.24,Z1),(.80,.24,1.1),(.80,.94,1.1),(.80,.93,Z1)],(-1,0,0)); yt2('trim',[(.80,.24,-.92),(.80,.24,Z0),(.80,.90,Z0),(.80,.88,-.86)],(-1,0,0))
yt2('black',[(.80,.93,Z1),(.80,.94,1.1),(.86,.95,1.1),(.86,.935,Z1)],(0,1,0))
# baksätet
lada(S,'trim',-.62,.62,.36,.52,.72,1.0); lada(S,'trim',-.62,.62,.50,.88,.93,1.05)
# diffusorns fenor och avgasröret
for x in(.10,.27,.44):
    for k in(1,-1): lada(S,'carbon',*sorted((k*x-.006,k*x+.006)),.150,.325,2.02,2.335,lambda p:V(p[0],p[1]+(.045 if p[2]<2.1 and p[1]<.2 else 0),p[2]))
def ror(T,x,y,z,r,l=.16,n=22):
    a=[2*math.pi*i/n for i in range(n+1)]; f=lambda i,q,h:V(x+q*math.cos(a[i]),y+q*math.sin(a[i]),z+h); c=V(x,y,0)
    for i in range(n):
        o=f(i,1,0)+f(i+1,1,0)-2*V(x,y,z); yta(T,'silver',[f(i,r,-l),f(i+1,r,-l),f(i+1,r,0),f(i,r,0)],o); yta(T,'silver',[f(i,r,0),f(i+1,r,0),f(i+1,r*.86,.004),f(i,r*.86,.004)],(0,0,1))
        yta(T,'well',[f(i,r*.86,.004),f(i+1,r*.86,.004),f(i+1,r*.80,-l*.8),f(i,r*.80,-l*.8)],-o); yta(T,'well',[f(i,r*.80,-l*.8),f(i+1,r*.80,-l*.8),V(x,y,z-l*.8)],(0,0,1))
ror(O['bak_1'],.565,.285,2.385,.066)
for x in(-.425,.425,.565): ror(O['bak_2'],x,.285,2.385,.058)
ror(S,-.565,.285,2.385,.066)
# ---------- tillvalen: vingar, framläpp, huv, ränder
def vinge(T,y,z,hw,ko,tj,lut,x0,plat,mb='paint'):
    n=11; f=[]                                  # vingprofilen: rundad framkant, smal bakkant
    for i in range(n): t=i/(n-1); f.append((t,.5*tj*(2.6*math.sqrt(t)-2.0*t-.6*t*t)))
    pr=[(t,h) for t,h in f]+[(t,-h*.55) for t,h in f[::-1][1:-1]]; ca,sa=math.cos(lut),math.sin(lut); q=lambda x,t,h:V(x,y+h*ca+t*ko*sa-.020*(abs(x)/hw)**2,z+t*ko*ca-h*sa); xs=np.linspace(-hw,hw,9); m=len(pr); P=[]
    for a,b_ in zip(xs[:-1],xs[1:]):
        for i in range(m): p1,p2=pr[i],pr[(i+1)%m]; A,B,C_,E=q(a,*p1),q(b_,*p1),q(b_,*p2),q(a,*p2); P+=[[A,B,C_],[A,C_,E]]
    ge(T,mb,P,lambda c:V(0,c[1]-(y+(c[2]-z)*math.tan(lut)-.020*(c[0]/hw)**2+tj*.25),(c[2]-z-ko*.5)*.02))
    for k in(1,-1):
        e=[q(k*hw,t,h) for t,h in pr]; yta(T,mb,e,(k,0,0)); pl=[(-.03,-plat),(ko+.03,-plat*.8),(ko+.045,.055),(.04,.055),(-.03,.02)]
        lada(T,'black',*sorted((k*hw,k*(hw+.014))),y-plat,y+.055,z-.03,z+ko+.04,lambda p:V(p[0],p[1]-(.030 if p[1]>y and p[2]<z else 0)+(p[2]-z)*math.tan(lut)*.8,p[2]))
        fz=lambda p:V(p[0]+(.012*k if p[1]>y-.05 else 0),p[1],p[2]+(.05 if p[1]>y-.05 else 0)); yb=float(Y(x0,z+.05))-.012; lada(T,'black' if mb!='paint' else 'paint',*sorted((k*(x0-.016),k*(x0+.016))),yb,y+.012,z-.02,z+ko*.62,fz)
vinge(O['spoiler_1'],1.170,2.03,.80,.225,.050,.17,.60,.045); lada(O['spoiler_1'],'tail',-.16,.16,1.196,1.209,2.250,2.262)
vinge(O['spoiler_2'],1.345,2.05,.93,.270,.050,.17,.46,.12,'carbon')
def lapp(T):
    n=[s for s in np.linspace(0,sz(-1.93),17)]; a=[vagg(s,.215,.055 if s<sf(.8) else .035) for s in n]; b=[vagg(s,.215,-.10) for s in n]; h=V(0,.014,0)
    for i in range(16):
        for k in(1,-1):
            q=[p*[k,1,1] for p in(a[i],a[i+1],b[i+1],b[i])]; yta(T,'carbon',[p-V(0,.018,0)+h for p in q],(0,1,0)); yta(T,'carbon',[p-V(0,.018,0) for p in q],(0,-1,0)); c=(q[0]+q[1])/2; yta(T,'carbon',[q[0]-V(0,.018,0),q[1]-V(0,.018,0),q[1]-V(0,.004,0),q[0]-V(0,.004,0)],(c[0],0,c[2]+1.5))
    for y,l in((.400,.17),(.505,.14)):
        sl=np.linspace(sz(-2.13),sz(-2.13)+l,5)
        for k in(1,-1):
            for i in range(4):
                g=lambda j:.012+.045*math.sin(math.pi*min(1,(j+.6)/4.6)); p=lambda j,o:vagg(sl[j],y+j*.014,o)*[k,1,1]; q=[p(i,-.004),p(i+1,-.004),p(i+1,g(i+1)),p(i,g(i))]; yta(T,'carbon',q,(0,1,0)); yta(T,'carbon',[v-V(0,.004,0) for v in q],(0,-1,0))
lapp(O['kjol_1'])
inne=Polygon([(0,-2.283),(.44,-2.257),(.665,-2.180),(hu(-2.05)-.012,-2.045),(hu(-1.44)-.012,-1.44),(hu(-1)-.012,-1.095),(0,-1.095)]); gal_=[rund(pol((.30-.0*i,-1.62+i*.115),(.60,-1.66+i*.115),(.60,-1.60+i*.115),(.30,-1.56+i*.115)),.012) for i in range(4)]; nack=rund(pol((-1,-2.02),(.20,-2.01),(.235,-1.93),(-1,-1.93)),.012).intersection(rekt(0,-9,9,9)); hal=unary_union(gal_+[nack])
OV(inne.difference(hal),'carbon',O['huv_1'],lyft=.007); OV(hal,'black',O['huv_1'],lyft=.0065,djup=.0)
for i in range(4): yt2('carbon',[(.305,float(Y(.3,-1.58+i*.115))+.030,-1.615+i*.115),(.595,float(Y(.6,-1.62+i*.115))+.030,-1.655+i*.115),(.595,float(Y(.6,-1.6+i*.115))+.008,-1.612+i*.115),(.305,float(Y(.3,-1.57+i*.115))+.008,-1.572+i*.115)],(0,1,.3),O['huv_1'])
for nr,m in((1,'white'),(2,'black')):
    T=O[f'rand_{nr}']
    for a,b_ in((.055,.185),): r=rekt(a,-9,b_,9); OV(topp.intersection(r).difference(cowl),m,T,lyft=.0045); kb(taky.intersection(r),m,T,lyft=.0045); lagg(F,CELL,innan(rekt(sf(a),.664,sf(b_),1.2)),m,mal=((T,1),(T,-1)),lyft=.004); lagg(F,CELL,innan(rekt(sb(b_),.80,sb(a),1.2)),m,mal=((T,1),(T,-1)),lyft=.004)
# ---------- hjulet (axeln längs x, utsidan mot +x): däck, fälg med sex ekrar, bromsskiva
def svarv(m,pr,n=30,T=W,mitt=None):
    a=[2*math.pi*i/n for i in range(n+1)]; f=lambda i,p:V(p[0],p[1]*math.cos(a[i]),p[1]*math.sin(a[i]))
    for p,q in zip(pr[:-1],pr[1:]):
        d=V(q[0]-p[0],q[1]-p[1],0); u=(d[1]*-1,d[0])                          # normalen till vänster om profilen
        for i in range(n):
            A,B,C_,E=f(i,p),f(i+1,p),f(i+1,q),f(i,q); r=(a[i]+a[i+1])/2; w=((p[0]+q[0])/2-mitt[0],(p[1]+q[1])/2-mitt[1]) if mitt else u; o=V(w[0],w[1]*math.cos(r),w[1]*math.sin(r)); yta(T,m,[A,B,C_] if q[1]<1e-6 else [A,B,C_,E],o)
svarv('rubber',[(-.132,.272),(-.150,.300),(-.150,.330),(-.134,.352),(-.10,.361),(.10,.361),(.134,.352),(.150,.330),(.150,.300),(.132,.272)],mitt=(0,.30)); svarv('silver',[(.132,.274),(.146,.276),(.146,.262),(.120,.250),(-.02,.240)],mitt=(.05,.285)) ; svarv('black',[(-.10,.27),(-.10,.0)],24)
svarv('disk',[(.055,.085),(.055,.190)][::-1],30); svarv('trim',[(.058,.0),(.058,.085)][::-1],20)
for i in range(6):
    a=2*math.pi*i/6; c,s_=math.cos(a),math.sin(a); ro=lambda x,r,t:V(x,r*c-t*s_,r*s_+t*c)
    pr=[(.030,.034,.118,.076),(.090,.024,.122,.080),(.170,.021,.128,.082),(.228,.026,.136,.086),(.258,.034,.140,.090)]            # radie, halv bredd, framsida, baksida
    for (r1,b1,x1,y1),(r2,b2,x2,y2) in zip(pr[:-1],pr[1:]):
        k1,k2=b1*.62,b2*.62; yta(W,'silver',[ro(x1,r1,-k1),ro(x1,r1,k1),ro(x2,r2,k2),ro(x2,r2,-k2)],(1,0,0))
        for g in(1,-1): yta(W,'silver',[ro(x1,r1,g*k1),ro(x1-.010,r1,g*b1),ro(x2-.010,r2,g*b2),ro(x2,r2,g*k2)],V(.6,-g*s_,g*c)); yta(W,'silver',[ro(x1-.010,r1,g*b1),ro(y1,r1,g*b1),ro(y2,r2,g*b2),ro(x2-.010,r2,g*b2)],V(0,-g*s_,g*c))
svarv('silver',[(.112,.050),(.126,.046),(.128,.030)],24); svarv('trim',[(.128,.030),(.134,.026),(.134,.0)],20)
for i in range(5): a=2*math.pi*(i+.5)/5; W['trim'].extend([]); c=V(.1275,.039*math.cos(a),.039*math.sin(a)); [yta(W,'trim',[c,c+V(0,.006*math.cos(q),.006*math.sin(q)),c+V(0,.006*math.cos(q+1.05),.006*math.sin(q+1.05))],(1,0,0)) for q in np.arange(6)*1.0472]
# bromsoken sitter i karossen, så att de inte snurrar
for zc,_ in HJ:
    for k in(1,-1):
        P=[]; n=6; ri,ry=.135,.205; X0,X1=.9+.045,.9+.088; a0=(math.pi*.80 if zc<0 else math.pi*.05); a=[a0+math.radians(62)*i/n for i in range(n+1)]; f=lambda i,r,x:V(k*x,.357+r*math.sin(a[i]),zc+r*math.cos(a[i]))
        for i in range(n):
            yta(S,'ok',[f(i,ri,X1),f(i+1,ri,X1),f(i+1,ry,X1),f(i,ry,X1)],(k,0,0)); yta(S,'ok',[f(i,ry,X0),f(i+1,ry,X0),f(i+1,ry,X1),f(i,ry,X1)],(0,math.sin(a[i]),math.cos(a[i]))); yta(S,'ok',[f(i,ri,X0),f(i+1,ri,X0),f(i+1,ri,X1),f(i,ri,X1)],(0,-math.sin(a[i]),-math.cos(a[i])))
        for i,g in((0,-1),(n,1)): yta(S,'ok',[f(i,ri,X0),f(i,ry,X0),f(i,ry,X1),f(i,ri,X1)],(0,g*math.cos(a[i]),-g*math.sin(a[i])))
# ---------- skriv: heltal om 1/8000 m, base64
def flat(d): return {m:base64.b64encode(np.round(np.array(t)*8000).astype('<i2').tobytes()).decode() for m,t in d.items() if len(t)}
ut=dict(static=flat(S),doorL=flat(D),opt={k:flat(v) for k,v in sorted(O.items())},hjul=flat(W),hinge=HINGE); an=lambda d:sum(len(t) for t in d.values())
print('trianglar: kaross',an(S)+an(D),'hjul',an(W),'tillval',{k:an(v) for k,v in O.items()}); print({m:len(t) for m,t in S.items()})
open(sys.argv[1],'w').write('// Horisont GT (Filip 0.189): japansk nittiotalskupé, byggd av ett skript (bygg-horisont.py). Ändra bilen där, inte här.\n// Trianglar per material, -z är framåt. Talen är heltal om 1/8000 meter i base64, så att filen blir liten.\nconst u=s=>{const b=atob(s),n=b.length/2,a=new Array(n);for(let i=0;i<n;i++){const v=b.charCodeAt(i*2)|b.charCodeAt(i*2+1)<<8;a[i]=(v>32767?v-65536:v)/8000}return a}\nconst alla=o=>Object.fromEntries(Object.entries(o).map(([k,v])=>[k,typeof v==="string"?u(v):alla(v)]))\nconst D='+json.dumps(ut,separators=(',',':'))+'\nexport const HORISONT={hinge:D.hinge,static:alla(D.static),doorL:alla(D.doorL),opt:alla(D.opt),hjul:alla(D.hjul)}\n')
if len(sys.argv)>2: np.savez(sys.argv[2],**{f'{g}|{m}':np.array(t) for g,d in [('S',S),('D',D),('W',W)]+[('O'+k,v) for k,v in O.items()] for m,t in d.items() if len(t)})
