# Oskar 0.237 och 0.241: bygger husen längs Södra Kvicksundsvägen i Blender efter gatubilder och skriver sodravillor-data.js.
# Kör i Blender (Scripting-fliken) eller: blender -b --python bygg-sodravillor.py
# Mått i meter: f = längs huset, r = tvärs huset, h = höjd över golvet. I Blender är X=f, Y=-r, Z=h.
import bpy,bmesh,base64,struct,os,math
UT=os.path.join(globals().get('MAPP') or os.path.dirname(os.path.abspath(__file__)),'sodravillor-data.js')
VIT,GLAS,TEGEL,ROD,BETONG,SVART,MORK,GRA,STEN,TRA=0xf2f0e8,0x3e5967,0xb4552f,0x8a2a26,0x8b8a84,0x26282b,0x33373a,0xb9c4c6,0x77756f,0x6d5a45
NAMN='Södra villorna'
sc=bpy.data.scenes.get(NAMN) or bpy.data.scenes.new(NAMN)
for o in list(sc.objects):bpy.data.objects.remove(o)
def material(c):
 m=bpy.data.materials.get('%06x'%c)
 if not m:
  m=bpy.data.materials.new('%06x'%c);v=[((c>>s&255)/255)**2.2 for s in (16,8,0)]+[1];m.diffuse_color=v;m.use_nodes=True;m.node_tree.nodes['Principled BSDF'].inputs[0].default_value=v
 return m
class Hus:
 def __init__(s,namn):s.namn,s.del_=namn,{}
 def bm(s,c):return s.del_.setdefault(c,bmesh.new())
 def yta(s,c,*p):   # en yta med hörnen (f,r,h)
  b=s.bm(c);b.faces.new([b.verts.new((f,-r,h)) for f,r,h in p])
 def ext(s,c,prof,axel,a,z):   # profil (tvärs,h) dragen längs f eller r
  P=(lambda q,t:(t,q[0],q[1])) if axel=='f' else (lambda q,t:(q[0],t,q[1]))
  n=len(prof);s.yta(c,*[P(q,a) for q in prof]);s.yta(c,*[P(q,z) for q in prof])
  for i in range(n):s.yta(c,P(prof[i],a),P(prof[(i+1)%n],a),P(prof[(i+1)%n],z),P(prof[i],z))
 def lada(s,c,f,r,h,w,d,l):   # mitt och mått längs f, r och h
  s.ext(c,[(r-d/2,h-l/2),(r+d/2,h-l/2),(r+d/2,h+l/2),(r-d/2,h+l/2)],'f',f-w/2,f+w/2)
 def fall(s,c,p,q,axel,a,z,t=.16):   # takfall från p till q (tvärs,h) med tjocklek uppåt
  s.ext(c,[p,q,(q[0],q[1]+t),(p[0],p[1]+t)],axel,a,z)
 def pa(s,sida,plan,m,h,w,l,ut,t,c):   # platta på en vägg: sida f/r, plan = väggens läge, ut = +1/-1
  k=plan+ut*t/2
  s.lada(c,*((k,m,h,t,w,l) if sida=='f' else (m,k,h,w,t,l)))
 def fonster(s,sida,plan,m,h,w=1.2,l=1.25,ut=1,sprojs=2,rader=1,ram=VIT):
  s.pa(sida,plan,m,h,w+.22,l+.22,ut,.07,ram);s.pa(sida,plan,m,h,w,l,ut,.1,GLAS)
  for i in range(1,sprojs):s.pa(sida,plan,m-w/2+w*i/sprojs,h,.06,l,ut,.13,ram)
  for i in range(1,rader):s.pa(sida,plan,m,h-l/2+l*i/rader,w,.05,ut,.13,ram)
 def port(s,sida,plan,m,w,l,ut,rutor=True,c=VIT):
  s.pa(sida,plan,m,l/2,w,l,ut,.06,c)
  for i in range(1,4):s.pa(sida,plan,m,l*i/4,w,.03,ut,.075,0xc9c8c2)
  if rutor:
   for k in (-1,0,1):
    s.pa(sida,plan,m+k*w*.31,l*.87,w*.21,l*.12,ut,.09,GLAS)
    for j in (-1,0,1):s.pa(sida,plan,m+k*w*.31+j*w*.07,l*.87,.03,l*.12,ut,.1,VIT)
  s.pa(sida,plan,m,l*.45,.25,.05,ut,.12,MORK)
 def racke(s,a,b,h,c,hojd=1,glas=None,delning=1.6):   # räcke från a till b (f,r)
  (f0,r0),(f1,r1)=a,b;L=max(abs(f1-f0),abs(r1-r0));n=max(1,round(L/delning));lf=abs(f1-f0);m=((f0+f1)/2,(r0+r1)/2)
  for i in range(n+1):s.lada(c,f0+(f1-f0)*i/n,r0+(r1-r0)*i/n,h+hojd/2,.07,.07,hojd)
  for y in ([hojd] if glas else [hojd,hojd*.7,hojd*.4,hojd*.12]):s.lada(c,*m,h+y,max(lf,.06),max(abs(r1-r0),.06),.05)
  if glas:s.lada(glas,*m,h+hojd*.5,max(lf,.03),max(abs(r1-r0),.03),hojd*.75)
HUS=[]
def hus(n):h=Hus(n);HUS.append(h);return h

# Nr 136: röda huset på berget: brutet tegeltak, gavel mot vägen (f+) och en bred frontespis mot öster (r+)
H=hus('roda');L,B=12.89/2,12.47/2-.4
H.lada(STEN,0,0,-1,2*L+.1,2*B+.1,2.1)
P=[(-B,0),(B,0),(B,3),(B-1.9,5.9),(0,7.7),(-B+1.9,5.9),(-B,3)];H.ext(ROD,P,'f',-L,L)
for k in (-1,1):
 for a,b in (((k*(B+.35),2.55),(k*(B-1.9),5.93)),((k*(B-1.9),5.9),(0,7.72))):
  H.fall(TEGEL,a,b,'f',-L-.4,L+.4)
  for e in (-1,1):H.fall(VIT,(a[0],a[1]-.12),(b[0],b[1]-.12),'f',e*(L+.42)-.05,e*(L+.42)+.05,.24)
 H.lada(VIT,0,k*(B+.36),2.6,2*L+.8,.1,.16)
H.lada(TEGEL,0,0,7.9,2*L+.8,.32,.14)
Q=[(-3.7,0),(3.7,0),(3.7,3.4),(2.6,6.1),(1.1,7.1),(-1.1,7.1),(-2.6,6.1),(-3.7,3.4)];R=B+.55;H.ext(ROD,Q,'r',1,R)
for k in (-1,1):
 for a,b in (((k*4.05,2.6),(k*2.6,6.13)),((k*2.6,6.1),(k*1.05,7.13))):
  H.fall(TEGEL,a,b,'r',1,R+.4);H.fall(VIT,(a[0],a[1]-.12),(b[0],b[1]-.12),'r',R+.36,R+.46,.24)
H.yta(TEGEL,(-1.15,R+.42,7.2),(1.15,R+.42,7.2),(0,R-1.1,8));H.yta(TEGEL,(-1.15,R+.42,7.2),(0,R-1.1,8),(-1.15,1,7.28));H.yta(TEGEL,(1.15,R+.42,7.2),(0,R-1.1,8),(1.15,1,7.28));H.yta(TEGEL,(-1.15,1,7.28),(1.15,1,7.28),(0,R-1.1,8))
H.lada(VIT,0,R+.42,7.1,2.3,.1,.2)
for m,w in ((-2.05,.9),(0,1.7),(2.05,.9)):H.fonster('r',R,m,4.75,w,1.45,1,3 if w>1 else 2,3)
for m in (-2.2,0,2.2):H.fonster('r',R,m,1.6,1.3,1.4,1,2,3)
for m in (-5.1,5.1):H.fonster('r',B,m,1.6,1.1,1.4,1,2,3)
for e in (-1,1):
 H.fonster('f',e*L,0,4.7,1.2,1.3,e,2,3);H.fonster('f',e*L,0,6.7,.6,.6,e,2,2)
 for m in (-3.6,0,3.6):H.fonster('f',e*L,m,1.6,1.3,1.4,e,2,3)
 for k in (-1,1):H.lada(VIT,e*(L+.01),k*(B+.01),1.45,.18,.18,3)
for m in (-4,-1.4,4):H.fonster('r',-B,m,1.6,1.3,1.4,-1,2,3)
H.pa('r',-B,1.4,1.05,1.1,2.1,-1,.1,VIT);H.lada(STEN,1.4,-B-.8,-.15,2,1.6,.3)
H.lada(0x9b4a30,-2.6,-.9,8,.8,.8,1.7);H.lada(MORK,-2.6,-.9,8.9,.9,.9,.1)

# Nr 135: vita huset i två plan med mörk balkong runt hela framsidan (r+) och nästan platt tak
H=hus('balkong');L,D=19.34/2,12.3/2
H.lada(BETONG,0,0,-1.1,2*L+.1,2*D+.1,2.3);H.lada(VIT,0,0,1.35,2*L,2*D,2.7);H.lada(GRA,0,-.5,4.05,2*L-1,2*D-1,2.7)
for k in (-1,1):H.fall(MORK,(k*(D+.5)-.5,5.3),(-.5,6.15),'f',-L-.3,L+.3,.14)
for k in (-1,1):H.lada(VIT,0,k*(D+.5)-.5,5.38,2*L+.7,.1,.3)
for e in (-1,1):H.ext(GRA,[(-D,5.3),(D-1,5.3),(-.5,6.1)],'f',e*(L-.55)-.05,e*(L-.55)+.05)
F,Rr=L+1.7,D+3
H.lada(SVART,0,D+.9,2.72,2*F,4.2,.3);H.lada(TRA,0,D+.9,2.89,2*F-.1,4.1,.05)
H.racke((-F+.1,Rr-.1),(F-.1,Rr-.1),2.9,SVART)
for e in (-1,1):H.racke((e*(F-.1),D-1.1),(e*(F-.1),Rr-.1),2.9,SVART)
for i in range(6):H.lada(SVART,-F+.3+(2*F-.6)*i/5,Rr-.3,-1.2,.2,.2,7.7)
H.lada(SVART,0,Rr-.3,2.45,2*F,.16,.26)
for m,w in ((-7.4,1.6),(-5.2,1.6),(-3,1.6),(-.7,1),(3,1.5),(7,2.2)):H.fonster('r',D-1,m,4.35,w,1.2,1,2,2)
H.pa('r',D-1,5,3.95,.95,2.1,1,.1,VIT);H.pa('r',D-1,5,4.2,.65,1.3,1,.13,GLAS)
for m,w in ((-5.2,2),(-2.6,1),(6.4,1.4)):H.fonster('r',D,m,1.45,w,1.3,1,2)
for m in (-7,-3,1,5):H.fonster('r',-D,m,4.3,1.4,1.2,-1,2)
H.pa('r',-D,-1,1.05,1,2.1,-1,.1,0x384756)
for e in (-1,1):
 for m in (-3,2):H.fonster('f',e*(L-.5),m,4.3,1.4,1.2,e,2);H.fonster('f',e*L,m,1.4,1.2,1.1,e,2)
H.lada(MORK,3,-1.5,6.5,.7,.7,1.1)

# Betonggaraget nedanför nr 135: tre vita portar med småfönster mot vägen (r-), ingrävt i slänten
H=hus('garage3');H.lada(BETONG,0,1.6,1.1,9.88,5.7,3.6);H.lada(STEN,0,1.45,2.98,10.2,6.2,.18)
for m in (-4.72,-1.6,1.6,4.72):H.pa('r',-1.25,m,1.35,.42,2.9,-1,.16,0x6f6e69)
H.pa('r',-1.25,0,2.62,9.88,.5,-1,.1,0x7b7a74)
for m in (-3.16,0,3.16):H.port('r',-1.25,m,2.6,2.3,-1)
for m,l in ((-4.1,.7),(-2.3,.45),(-.6,.8),(1.1,.5),(2.7,.75),(4.2,.5)):H.pa('r',-1.36,m,2.86-l/2,.32,l,-1,.02,0x4d4c48)

# Nr 131: vitt dubbelgarage med pulpettak mot vägen (f+)
H=hus('garage2');a,d=4,3.75
H.lada(BETONG,0,0,-.4,8.1,7.6,.9);H.ext(VIT,[(-a,0),(a,0),(a,2.75),(-a,2.45)],'r',-d,d)
H.fall(MORK,(-a-.2,2.45),(a+.35,2.78),'r',-d-.2,d+.2,.1);H.lada(VIT,a+.36,0,2.72,.1,7.95,.5)
for k in (-1,1):H.port('f',a,k*1.78,3,2.15,1,False);H.fall(VIT,(-a-.2,2.3),(a+.35,2.62),'r',k*(d+.22)-.04,k*(d+.22)+.04,.3)
for i in range(-12,13):
 if abs(abs(i*.3)-1.78)>1.52:H.pa('f',a,i*.3,1.2,.05,2.4,1,.04,0xdad8cf)
for i,t in enumerate((-.32,-.08)):H.pa('f',a+.41,t,2.75,.16,.24,1,.02,0x9c9a92)

# Nr 133: ljust hus i två plan med vit balkong och glasräcke mot vägen (r+), svart sadeltak
H=hus('vita');L,D=12.98/2,9.54/2
H.lada(BETONG,0,0,-.9,2*L+.1,2*D+.1,1.9);H.lada(0xe6e4da,0,0,2.65,2*L,2*D,5.3)
for e in (-1,1):H.ext(0xe6e4da,[(-D,5.3),(D,5.3),(0,6.75)],'f',e*(L-.08)-.08,e*(L-.08)+.08)
for k in (-1,1):
 H.fall(MORK,(k*(D+.6),5.12),(0,6.78),'f',-L-.5,L+.5);H.lada(VIT,0,k*(D+.62),5.16,2*L+1,.1,.24)
 for e in (-1,1):H.fall(VIT,(k*(D+.6),5),(0,6.66),'f',e*(L+.5)-.05,e*(L+.5)+.05,.24)
H.lada(VIT,0,D+1.05,2.68,2*L+1.4,2.1,.24);H.racke((-L-.6,D+2),(L+.6,D+2),2.8,VIT,.95,0xa9c3cc)
for e in (-1,1):H.racke((e*(L+.6),D+.1),(e*(L+.6),D+2),2.8,VIT,.95,0xa9c3cc)
for i in range(4):H.lada(VIT,-L-.4+(2*L+.8)*i/3,D+1.85,-.15,.16,.16,5.7)
for m,w in ((-4.7,1.9),(-2.2,1.9),(.4,1.9),(3.2,2.4)):H.fonster('r',D,m,4.05,w,1.5,1,2)
H.pa('r',D,5.3,3.85,.95,2.1,1,.1,VIT);H.pa('r',D,5.3,4.05,.6,1.4,1,.13,GLAS)
for m,w in ((-4.2,1.5),(3.8,1.8)):H.fonster('r',D,m,1.4,w,1.2,1,2)
H.pa('r',D,0,1.05,1.05,2.1,1,.1,0x384d47)
for m in (-4,0,4):H.fonster('r',-D,m,4,1.4,1.2,-1,2)
for e in (-1,1):
 for m in (-2,2):H.fonster('f',e*L,m,4,1.3,1.2,e,2);H.fonster('f',e*L,m,1.4,1.1,1.1,e,2)
H.lada(0x7a3c2c,2.4,-1.2,6.9,.7,.7,1.3)

# ---------------------------------------------------------------- Oskar 0.241: gatan vidare mot Tegelviken (husen vid nr 27)
def sadel(H,axel,m,b,a,z,e,n,vagg,tak=MORK,ut=.5,ga=.45,g=0,andar=(-1,1)):   # kropp med sadeltak: m,b = mitt och halv bredd, a..z = längden, e = takfot, n = nock, g = underkant
 H.ext(vagg,[(m-b,g),(m+b,g),(m+b,e),(m,n),(m-b,e)],axel,a,z);A,Z=a-(ga if -1 in andar else 0),z+(ga if 1 in andar else 0);d=ut*(n-e)/b
 for k in (-1,1):
  p,q=(m+k*(b+ut),e-d),(m,n+.02);H.fall(tak,p,q,axel,A,Z)
  for s in andar:y=A if s<0 else Z;H.fall(VIT,(p[0],p[1]-.12),(q[0],q[1]-.12),axel,y-.05,y+.05,.24)
  c=(A+Z)/2;H.lada(VIT,*((c,m+k*(b+ut+.03)) if axel=='f' else (m+k*(b+ut+.03),c)),e-d+.02,*((Z-A,.1) if axel=='f' else (.1,Z-A)),.2)
def bage(H,sida,plan,m,h,R,ut,spr=4,helt=False,karm=True):   # halvrunt (eller helt runt) fönster
 for q,t,c in ((R+.1,.07,VIT),(R,.1,GLAS)):
  if c==VIT and not karm:continue
  n=16 if helt else 10;P=[(m+q*math.cos(i*math.pi*(2 if helt else 1)/n),h+q*math.sin(i*math.pi*(2 if helt else 1)/n)-(0 if helt or c==GLAS else .1)) for i in range(n if helt else n+1)]
  if c==VIT and not helt:P=[(m+q,h-.1)]+[(x,y+.1) for x,y in P]+[(m-q,h-.1)]
  H.ext(c,P,sida,min(plan,plan+ut*t),max(plan,plan+ut*t))
 if helt:H.pa(sida,plan,m,h,.05,2*R,ut,.13,VIT);H.pa(sida,plan,m,h,2*R,.05,ut,.13,VIT);return
 for i in range(1,spr):
  x=-R+2*R*i/spr;H.pa(sida,plan,m+x,h+math.sqrt(R*R-x*x)/2,.05,math.sqrt(R*R-x*x),ut,.13,VIT)
def spjalor(H,a,b,h,c=VIT,hojd=.95,steg=.2):   # vitt räcke av stående bräder
 (f0,r0),(f1,r1)=a,b;L=max(abs(f1-f0),abs(r1-r0));n=max(1,round(L/steg));lf=abs(f1-f0)>abs(r1-r0)
 for i in range(n):t=(i+.5)/n;H.lada(c,f0+(f1-f0)*t,r0+(r1-r0)*t,h+hojd/2+.05,*((L/n*.72,.04) if lf else (.04,L/n*.72)),hojd-.15)
 for y in (.12,hojd):H.lada(c,(f0+f1)/2,(r0+r1)/2,h+y,*((L,.08) if lf else (.08,L)),.07)
RODN,PANN=0x93301f,0x34302f

# Vita huset i två plan med balkong mot vägen (r-)
H=hus('vitbalkong');L,D=6.25,4.56
H.lada(BETONG,0,0,-.75,2*L+.08,2*D+.08,1.7);sadel(H,'f',0,D,-L,L,5.25,6.75,VIT,PANN,.6)
H.lada(VIT,3.1,-D-.8,2.62,6.2,1.7,.2);spjalor(H,(.05,-D-1.6),(6.15,-D-1.6),2.7)
for f in (.05,6.15):spjalor(H,(f,-D-1.6),(f,-D-.05),2.7)
for f in (.15,3.1,6.05):H.lada(VIT,f,-D-1.5,1.05,.14,.14,3.1)
H.fonster('r',-D,1.4,3.95,1.6,1.35,-1,2);H.fonster('r',-D,5,3.95,1.3,1.35,-1,2);H.pa('r',-D,3.2,3.75,.95,2.1,-1,.1,VIT);H.pa('r',-D,3.2,3.95,.65,1.5,-1,.13,GLAS)
for m in (-1.7,-4.4):
 H.fonster('r',-D,m,3.95,1.05,1.35,-1,2);H.fonster('r',-D,m,1.35,1.05,1.2,-1,2)
 for k in (-1,1):H.pa('r',-D,m+k*.86,3.95,.42,1.5,-1,.06,0xdfe0da)
H.fonster('r',-D,1.6,1.35,1.8,1.3,-1,3);H.fonster('r',-D,4.7,1.35,1.4,1.3,-1,2)
H.pa('f',L,-3,1.05,1,2.1,1,.1,0x3c3a38);H.fonster('f',L,1.5,3.95,1.1,1.2,1,2)
for m in (-3.5,0,3.5):H.fonster('r',D,m,3.95,1.3,1.2,1,2);H.fonster('r',D,m,1.35,1.3,1.2,1,2)
for m in (-2,2):H.fonster('f',-L,m,3.95,1.1,1.2,-1,2)
H.lada(0x7d3b2b,-1.5,.8,6.9,.6,.6,1.3)

# Det lilla vita garaget bredvid, mörk port mot vägen (f+)
H=hus('vitgarage');L,D=3.34,2.17
H.lada(BETONG,0,0,-.35,2*L+.05,2*D+.05,.8);H.lada(VIT,0,0,1.25,2*L,2*D,2.4)
H.lada(VIT,.1,0,2.55,2*L+.5,2*D+.4,.34);H.lada(PANN,.1,0,2.74,2*L+.4,2*D+.3,.05)
H.pa('f',L,0,1.1,3.2,2.2,1,.05,0x3b2f2a)
for i in range(1,5):H.pa('f',L,0,i*.44,3.2,.04,1,.07,0x2a211d)
for k in (-1,1):H.pa('f',L,k*1.68,1.1,.14,2.2,1,.1,0xdcdad2)

# Röda garaget: gavel mot vägen (f+), vit port med rad av småfönster, mörkt tegeltak
def storgarage(namn,L,D,vagg,e,n):
 H=hus(namn);H.lada(BETONG,0,0,-.4,2*L+.08,2*D+.08,.9);sadel(H,'f',0,D,-L,L,e,n,vagg,PANN,.45,.55)
 H.pa('f',L,0,1.12,4.9,2.35,1,.05,VIT);H.pa('f',L,0,1.1,4.6,2.2,1,.08,0xf6f5f0)
 for i in range(1,4):H.pa('f',L,0,i*.55,4.6,.03,1,.095,0xcfcec7)
 for i in range(8):H.pa('f',L,-2.01+i*.575,1.88,.4,.24,1,.1,GLAS)
 return H
H=storgarage('rodgarage',6,4,RODN,2.65,4.55)
for s in (-1,1):
 for k in (-1,1):H.lada(VIT,s*6.01,k*4.01,1.3,.16,.16,2.6)
H.fonster('r',-4,3,1.55,.8,1,-1,1,2);H.pa('r',-4,-2.5,1.05,.95,2.1,-1,.1,VIT);H.fonster('f',-6,0,1.5,1.2,1,-1,2)
H=storgarage('garage27',5.5,4.5,VIT,2.75,4.7);bage(H,'f',5.5,0,3.0,.75,1,4)
H.pa('r',-4.5,2.6,1.05,1,2.1,-1,.1,0xe3e2dc);H.pa('r',-4.5,2.6,1.5,.6,.8,-1,.13,GLAS);H.fonster('r',-4.5,.6,1.5,1,1.2,-1,2,3);H.fonster('r',-4.5,-3,1.5,1,1.2,-1,2,3)
for m in (-3.6,3.6):H.pa('f',5.5,m,2.1,.2,.3,1,.12,SVART)

# Röda huset med två gavlar, balkong emellan och välvda fönster (r- mot vägen)
H=hus('rodagavlar');L,D=8.37,3.58
H.lada(STEN,0,0,-.75,2*L+.06,2*D+.06,1.7);H.lada(STEN,5.2,-2,-.75,6.4,4.9,1.7);H.lada(STEN,-4.4,-3,-.75,4.66,6.4,1.7)
sadel(H,'f',0,D,-L,L,5.3,7.7,RODN,PANN);sadel(H,'r',5.2,3.17,-4.4,0,5.3,7.4,RODN,PANN,andar=(-1,));sadel(H,'r',-4.4,2.3,-6.17,0,5.3,7.1,RODN,PANN,andar=(-1,))
H.lada(RODN,4.43,4.5,2.4,6.17,1.9,4.8);H.lada(PANN,4.43,4.6,4.9,6.6,2.2,.16)
for f,r in ((2.03,-4.4),(8.37,-4.4),(-2.1,-6.17),(-6.7,-6.17),(-L,-D),(-L,D),(L,D)):H.lada(VIT,f,r,2.5,.24,.24,5.2)
H.fonster('r',-4.4,5.2,1.35,4.7,2.2,-1,7,4);H.fonster('r',-4.4,5.2,4.05,4.7,1.45,-1,7,2);bage(H,'r',-4.4,5.2,5.45,1.15,-1,4)
for y in (1.5,4.05):H.fonster('r',-6.17,-4.4,y,1.7,1.35,-1,3,2)
bage(H,'r',-6.17,-4.4,5.4,.75,-1,3)
H.lada(SVART,0,-D-1,2.72,4.1,2,.2);H.racke((-2,-D-1.95),(1.95,-D-1.95),2.8,SVART,1)
for i in range(1,20):H.lada(SVART,-2+3.95*i/20,-D-1.95,3.3,.03,.03,.9)
H.pa('r',-D,-.7,1.05,1,2.1,-1,.1,VIT);H.fonster('r',-D,.9,1.5,.9,1.5,-1,2,3);H.pa('r',-D,-.9,3.85,.95,2.1,-1,.1,VIT);H.pa('r',-D,-.9,4,.65,1.6,-1,.13,GLAS);H.fonster('r',-D,.8,4.1,1.3,1.3,-1,2,2)
for y in (1.45,4.05):
 H.fonster('f',L,-1,y,1.2,1.25,1,2,2);H.fonster('f',-L,0,y,1.2,1.25,-1,2,2)
 for m in (-5.5,-2):H.fonster('r',D,m,y,1.3,1.25,1,2,2)
H.lada(0x7a3326,3.4,.9,7.9,.8,.8,1.7);H.lada(MORK,3.4,.9,8.8,.95,.95,.12)

# Vita villan med glasgavel och balkong på var sida (r- mot vägen)
H=hus('glasgavel');L,D=8.23,4.56;F=-6.76
H.lada(BETONG,0,0,-.75,2*L+.06,2*D+.06,1.7);H.lada(BETONG,0,-5,-.75,7.7,3.4,1.6)
sadel(H,'f',0,D,-L,L,5.45,7.75,VIT,PANN,.6);sadel(H,'r',0,3.8,F,0,5.55,7.5,VIT,PANN,.45,.5,g=2.6,andar=(-1,))
H.lada(0xe6e4dc,0,-4.6,1.3,7.2,1.7,2.6)
for k in (-1,1):H.lada(VIT,k*3.62,F+.18,.6,.36,.36,4.1);H.lada(VIT,k*3.7,F-.03,4,.2,.12,2.9);H.pa('r',F,k*3.15,3.7,.18,.3,-1,.14,SVART)
H.fonster('r',F,0,4.05,5.3,2.1,-1,8,2);bage(H,'r',F,0,5.5,1.2,-1,5)
for m in (-.55,.55):H.pa('r',-5.45,m,1.05,1,2.1,-1,.1,VIT);H.pa('r',-5.45,m,1.3,.6,1.2,-1,.13,GLAS)
for m in (-2.4,2.4):H.fonster('r',-5.45,m,1.4,1.2,1.4,-1,2,2)
for k,ut in ((-1,2.5),(1,1.6)):   # f- har den stora balkongen
 y=-D-ut;a,z=k*3.8,k*(L+.3);H.lada(VIT,(a+z)/2,-D-ut/2,2.6,abs(z-a),ut,.24);spjalor(H,(a,y+.06),(z,y+.06),2.72);spjalor(H,(z,y+.06),(z,-D),2.72)
 H.lada(VIT,z-k*.2,y+.2,.7,.3,.3,3.7);H.fonster('r',-D,k*6.9,4.05,1.5,1.35,-1,2,2);H.pa('r',-D,k*5,3.8,1.6,2.1,-1,.1,VIT)
 for j in (-.38,.38):H.pa('r',-D,k*5+j,3.9,.6,1.7,-1,.13,GLAS)
 H.fonster('r',-D,k*5.9,1.3,2.4,1.8,-1,3,3)
 for y in (1.4,4.05):H.fonster('f',k*L,1,y,1.3,1.25,k,2,2)
for m in (-6,-2,2,6):H.fonster('r',D,m,4.05,1.4,1.25,1,2,2)
H.lada(MORK,-2,1.6,7.9,.7,.7,1.3)

# Nr 27: ljust hus med två garage i källaren, takkupa och en vit gavel med valv (r+ mot vägen)
H=hus('garagehus');L,D=9.87,5.42;LJUS=0xe9e6da;KALL=0x4b4a4c
sadel(H,'f',0,D,-L,L,5.35,8.7,LJUS,PANN,.5,.6);H.lada(KALL,0,0,.7,2*L+.1,2*D+.1,3.9)
for m in (-7.7,-4.3):
 H.pa('r',D+.05,m,1.08,2.75,2.16,1,.06,0xf6f5f0)
 for i in range(1,4):H.pa('r',D+.05,m,i*.54,2.75,.03,1,.075,0xcfcec7)
 for i in range(4):H.pa('r',D+.05,m-.96+i*.64,1.85,.42,.24,1,.09,GLAS)
H.pa('r',D+.05,-1.6,1.05,1.1,2.1,1,.08,0xe3e2dc);H.pa('r',D+.05,-1.6,1.7,.7,.35,1,.1,GLAS)
for m in (-8,-5.4,-2.8):H.fonster('r',D,m,4,1.35,1.5,1,1 if m>-3 else 2)
sadel(H,'r',-5,1.35,1.5,4.1,6.75,7.75,0x3b3836,PANN,.4,.35,g=5.6,andar=(1,));bage(H,'r',4.1,-5,6.55,.5,1,2);H.pa('r',4.1,-5,6.3,1.2,.45,1,.07,VIT);H.pa('r',4.1,-5,6.32,1,.4,1,.1,GLAS)
R=7.1;sadel(H,'r',2.2,2.2,0,R,6.75,8.45,VIT,PANN,.45,.45,andar=(1,))
H.ext(0x4a4d50,[(1.1,2.9),(3.3,2.9),(3.3,4)]+[(2.2+1.1*math.cos(i*math.pi/10),4+1.1*math.sin(i*math.pi/10)) for i in range(1,10)]+[(1.1,4)],'r',R,R+.04);H.lada(VIT,2.2,R+.05,3.05,2.4,.14,.7)
for m in (1.35,3.05):H.fonster('r',R,m,6.05,.95,1.2,1,2)
bage(H,'f',0,6.45,6.2,.38,-1,helt=True)
H.pa('f',4.4,6.3,3.4,.95,2.1,1,.1,VIT)
# terrassen med vita murar och trappan ner mot vägen
H.lada(VIT,7.15,D+1.7,.9,5.4,3.4,2.6);H.lada(0x9b978f,7.15,D+1.7,2.22,5.2,3.2,.06)
for f,b in ((4.55,.18),(9.8,.18)):H.lada(VIT,f,D+1.7,2.6,b,3.4,.9)
H.lada(VIT,8.4,D+3.35,2.6,2.8,.18,.9)
for i in range(10):
 t=2.1-i*.22;H.lada(0x8f8c86,5.7,D+3.55+i*.3,t/2-.3,2.1,.32,t+.6)
 for f in (4.55,6.85):H.lada(VIT,f,D+3.55+i*.3,t/2+.1,.2,.32,t+1.3)
H.fonster('r',D,6.2,4,1.5,1.4,1,2);H.fonster('r',D,8.4,4,1.3,1.4,1,2)
for k in (-1,1):
 for m in (-2.6,1.2):H.fonster('f',k*L,m,4,1.2,1.4,k,2)
 for m in (-1,1):H.fonster('f',k*L,m,6.7,.8,1.2,k,2)
for m in (-7,-3,3,7):H.fonster('r',-D,m,4,1.4,1.3,-1,2)
H.lada(0x7a3c2c,-1,-1.2,8.9,.8,.8,1.4)

b64=lambda t,v:base64.b64encode(struct.pack('<%d%s'%(len(v),t),*v)).decode()
rader,antal=[],{}
for i,H in enumerate(HUS):
 dl=[]
 for c,b in H.del_.items():
  bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0005);bmesh.ops.recalc_face_normals(b,faces=b.faces);bmesh.ops.triangulate(b,faces=b.faces)
  b.verts.index_update();v=[round(k*1000) for p in b.verts for k in (p.co.x,p.co.z,-p.co.y)];ix=[q.index for f in b.faces for q in f.verts]
  dl.append('"%d":["%s","%s"]'%(c,b64('h',v),b64('H',ix)));antal[H.namn]=antal.get(H.namn,0)+len(ix)//3
  me=bpy.data.meshes.new(H.namn);b.to_mesh(me);b.free();me.materials.append(material(c));o=bpy.data.objects.new('%s %06x'%(H.namn,c),me);o.location=((i%3)*28,-(i//3)*26,0);sc.collection.objects.link(o)
 rader.append('"%s":{%s}'%(H.namn,','.join(dl)))
open(UT,'w',encoding='utf-8',newline='\n').write('// Oskar 0.237: husen längs Södra Kvicksundsvägen, byggda i Blender av bygg-sodravillor.py. Ändra dem där, inte här. Ritas av sodravillor.js.\n// Varje hus: färg: [punkter i mm (f, höjd, r) (Int16), index (Uint16)] i base64\nexport const VILLOR={'+',\n'.join(rader)+'}\n')
result={'trianglar':antal,'bytes':os.path.getsize(UT)};print(result)
