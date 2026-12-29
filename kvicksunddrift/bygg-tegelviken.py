# Oskar 0.243: bygger husen på Tegelviken (Ringvägen), Sundbyviksvägen och Gäddvägen i Blender efter gatubilder och skriver tegelviken-data.js.
# Kör i Blender (Scripting-fliken) eller: blender -b --python bygg-tegelviken.py
# Byggdelarna (Hus, sadel, bage, spjalor ...) hämtas ur bygg-sodravillor.py. Mått i meter: f = längs huset, r = tvärs, h = höjd över golvet.
# Långsidan r- (eller gaveln f+) är vänd mot vägen. Från vägen sett är f+ till vänster (vid gavel mot vägen är r+ till vänster).
import bpy,bmesh,base64,struct,os,math,ast
MAPP=globals().get('MAPP') or os.path.dirname(os.path.abspath(__file__))
_t=ast.parse(open(os.path.join(MAPP,'bygg-sodravillor.py'),encoding='utf-8').read())
_t.body=[n for n in _t.body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) or isinstance(n,ast.Assign) and 'VIT' in ast.dump(n.targets[0]) and 'GLAS' in ast.dump(n.targets[0])]
exec(compile(_t,'byggdelar','exec'))
HUS=[]
SCEN='Tegelviken';sc=bpy.data.scenes.get(SCEN) or bpy.data.scenes.new(SCEN)
for o in list(sc.objects):bpy.data.objects.remove(o)
TILE,TILER,BRUNT,SV,FASAD=0xc65a30,0xa84a30,0x5b4334,0x2c2b2d,0xf4f2ec

# ------------------------------------------------ gemensamma delar
def sockel(H,f0,f1,r0,r1,djup=1.8,c=BETONG,topp=.1):H.lada(c,(f0+f1)/2,(r0+r1)/2,(topp-djup)/2,f1-f0+.08,r1-r0+.08,djup+topp)
def lada2(H,c,f0,f1,r0,r1,h0,h1):H.lada(c,(f0+f1)/2,(r0+r1)/2,(h0+h1)/2,f1-f0,r1-r0,h1-h0)
def horn(H,f0,f1,r0,r1,h,c=VIT,g=0,b=.18):
 for f in (f0,f1):
  for r in (r0,r1):H.lada(c,f,r,(g+h)/2,b,b,h-g)
def dorr(H,sida,plan,m,ut,c=VIT,h0=0,glas=True,w=1):
 H.pa(sida,plan,m,h0+1.08,w+.2,2.2,ut,.06,VIT);H.pa(sida,plan,m,h0+1.05,w,2.08,ut,.1,c)
 if glas:H.pa(sida,plan,m,h0+1.6,w*.5,.6,ut,.13,GLAS)
 H.pa(sida,plan,m+w*.36,h0+1,.05,.16,ut,.15,MORK)
def garageport(H,sida,plan,m,w,ut,c=0xf6f5f0,l=2.15,karm=VIT,falt=4):
 H.pa(sida,plan,m,l/2+.05,w+.24,l+.12,ut,.05,karm);H.pa(sida,plan,m,l/2,w,l,ut,.08,c)
 for i in range(1,falt):H.pa(sida,plan,m,i*l/falt,w,.03,ut,.095,0xb9b8b1)
def markis(H,sida,plan,m,h,w,ut,a,b,ned=.7,ran=7):   # randig markis som lutar ut från väggen
 for i in range(ran):
  x=m-w/2+w*(i+.5)/ran;d=w/ran*.5;P=(lambda s,o,y:(plan+ut*o,s,y)) if sida=='f' else (lambda s,o,y:(s,plan+ut*o,y))
  H.yta(a if i%2 else b,P(x-d,.05,h),P(x+d,.05,h),P(x+d,.8,h-ned),P(x-d,.8,h-ned))
  H.yta(a if i%2 else b,P(x-d,.05,h-.03),P(x-d,.8,h-ned-.03),P(x+d,.8,h-ned-.03),P(x+d,.05,h-.03))
def valm(H,f0,f1,r0,r1,e,n,tak,ut=.55,kant=VIT):   # valmat tak
 a,b,c,d=f0-ut,f1+ut,r0-ut,r1+ut;lf=b-a>=d-c;k=min(b-a,d-c)/2;y=e-ut*(n-e)/(k-ut)
 A,B=((a+k,(c+d)/2),(b-k,(c+d)/2)) if lf else (((a+b)/2,c+k),((a+b)/2,d-k))
 p,q,s,t=(a,c,y),(b,c,y),(b,d,y),(a,d,y);A,B=(*A,n),(*B,n)
 if b-a==d-c:B=A
 yt=[(p,q,B,A),(q,s,B),(s,t,A,B),(t,p,A)] if lf else [(p,q,A),(q,s,B,A),(s,t,B),(t,p,A,B)]
 for v in yt:
  u=[]
  for z in v:
   if z not in u:u.append(z)
  H.yta(tak,*u)
 H.yta(kant,p,q,s,t)
 for x,w,l,m in (((a+b)/2,c,b-a,.1),((a+b)/2,d,b-a,.1)):H.lada(kant,x,w,y+.02,l+.1,m,.22)
 for x in (a,b):H.lada(kant,x,(c+d)/2,y+.02,.1,d-c,.22)
 if A!=B:H.lada(tak,(A[0]+B[0])/2,(A[1]+B[1])/2,n+.03,abs(A[0]-B[0])+.3 if lf else .3,.3 if lf else abs(A[1]-B[1])+.3,.12)
def skorsten(H,f,r,h,c=MORK,b=.7,l=1.2):H.lada(c,f,r,h,b,b,l);H.lada(SV,f,r,h+l/2,b+.12,b+.12,.1)
def pulpet(H,f0,f1,r0,r1,h,c,tak=SV,ut=.3,kant=VIT,kh=.32):   # platt tak med synlig kant
 lada2(H,c,f0,f1,r0,r1,0,h);lada2(H,kant,f0-ut,f1+ut,r0-ut,r1+ut,h,h+kh);lada2(H,tak,f0-ut+.06,f1+ut-.06,r0-ut+.06,r1+ut-.06,h+kh,h+kh+.04)
def mansard(H,axel,m,b,a,z,e,vagg,tak,k=.3,h1=2.3,h2=1.35,ut=.45,ga=.4,andar=(-1,1),g=0,kant=VIT):   # brutet tak: brant nedtill, flackt upptill
 bk=b*(1-k);P=[(m-b,g),(m+b,g),(m+b,e),(m+bk,e+h1),(m,e+h1+h2),(m-bk,e+h1),(m-b,e)];H.ext(vagg,P,axel,a,z)
 A,Z=a-(ga if -1 in andar else 0),z+(ga if 1 in andar else 0);d=ut*h1/(b-bk)*.55
 for s in (-1,1):
  for p,q in (((m+s*(b+ut),e-d),(m+s*bk,e+h1+.03)),((m+s*bk,e+h1),(m,e+h1+h2+.02))):
   H.fall(tak,p,q,axel,A,Z,.15)
   for o in andar:y=A if o<0 else Z;H.fall(kant,(p[0],p[1]-.14),(q[0],q[1]-.14),axel,y-.05,y+.05,.3)
  c=(A+Z)/2;H.lada(kant,*((c,m+s*(b+ut+.03)) if axel=='f' else (m+s*(b+ut+.03),c)),e-d,*((Z-A,.1) if axel=='f' else (.1,Z-A)),.18)
 c=(A+Z)/2;H.lada(tak,*((c,m) if axel=='f' else (m,c)),e+h1+h2+.18,*((Z-A,.3) if axel=='f' else (.3,Z-A)),.12)
def solfjader(H,sida,plan,m,h,R,ut):bage(H,sida,plan,m,h,R,ut,4)

# ------------------------------------------------ Tegelviken: husen på Ringvägen vid skolan
# Vita huset med orange tak och kupa bakom granarna
H=hus('rv_vit');L,D=7.05,4.3
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,3,7.3,FASAD,TILE);horn(H,-L,L,-D,D,3)
sadel(H,'r',0,1.9,-D-.05,-.6,5.3,6.6,FASAD,TILE,.35,.4,g=2.6,andar=(-1,))
for m in (-.65,.65):H.fonster('r',-D-.05,m,4.35,.95,1.2,-1,2,3)
for m in (-5.2,-3,3,5.2):H.fonster('r',-D,m,1.55,1.1,1.25,-1,2,3)
dorr(H,'r',-D,0,-1,0x3a4a55);lada2(H,VIT,-1.3,1.3,-D-1.4,-D,2.45,2.65);lada2(H,BETONG,-1.3,1.3,-D-1.4,-D,-1,-.02)
for f in (-1.2,1.2):H.lada(VIT,f,-D-1.3,1.25,.14,.14,2.4)
for e in (-1,1):
 for m in (-1.3,1.3):H.fonster('f',e*L,m,4.6,.9,1.2,e,2,3);H.fonster('f',e*L,m*1.6,1.55,1.1,1.25,e,2,3)
for m in (-4.6,-1.6,1.6,4.6):H.fonster('r',D,m,1.55,1.2,1.25,1,2,3)
skorsten(H,2.4,.7,7.2)

# Vita låga funkisvillan uppe på slänten: platt tak, mörka fönsterband och träparti
H=hus('rv_funkis');L,D=11.3,6.6
sockel(H,-L,L,-D+2.4,D,2.6);sockel(H,-L,-1.5,-D,D,2.6);pulpet(H,-L,L,-D+2.4,D,2.9,FASAD,SV,.6,FASAD,.4);pulpet(H,-L,-1.5,-D,1,2.9,FASAD,SV,.6,FASAD,.4)
H.fonster('r',-D,-6.4,1.75,6.4,1.3,-1,5,1,SV);H.pa('r',-D+2.4,3.6,1.45,6,2.9,-1,.05,0x6b4a34);H.fonster('r',-D+2.4,2.6,1.55,3.2,1.9,-1,3,1,SV);dorr(H,'r',-D+2.4,5.6,-1,0x5a3a28)
H.fonster('r',-D+2.4,9.2,1.8,2.2,1.1,-1,2,1,SV)
for e in (-1,1):
 for m in (-.5,3.5):H.fonster('f',e*L,m,1.75,1.8,1.1,e,2,1,SV)
for m in (-8,-3,2,7):H.fonster('r',D,m,1.7,2.4,1.4,1,3,1,SV)
skorsten(H,1,2,3.9,FASAD,1.1,1.4)

# Tegelröda huset i två plan med mörkt träpanelat övre plan och platt tak
H=hus('rv_terra');L,D=9.6,5.6;TER=0xb5613a
sockel(H,-L,L,-D,D,2.6);lada2(H,TER,-L,L,-D,D,0,2.8);lada2(H,0x4a332a,-L+1.2,L,-D-.5,D,2.8,5.4);lada2(H,SV,-L+.6,L+.6,-D-1.1,D+.6,5.4,5.75);lada2(H,0x7a4a35,-L+.7,L+.5,-D-1,D+.5,5.2,5.4)
lada2(H,SV,-L-.2,-L+1.2,-D-.2,D+.2,2.8,2.95)
H.fonster('r',-D-.5,2.5,4.15,8,1.3,-1,6,1);H.fonster('r',-D-.5,-5,4.15,3,1.3,-1,3,1)
garageport(H,'r',-D,6.4,2.7,-1,0x6b4632);garageport(H,'r',-D,3.2,2.7,-1,0x6b4632);dorr(H,'r',-D,.4,-1,0x5a3a28);H.fonster('r',-D,-4,1.6,3,1.2,-1,3)
for e,p in ((-1,-L+1.2),(1,L)):
 for m in (-2.5,2.5):H.fonster('f',p,m,4.1,1.6,1.2,e,2)
for m in (-6,-2,2,6):H.fonster('r',D,m,4.1,1.8,1.3,1,2);H.fonster('r',D,m,1.6,1.5,1.2,1,2)

# Långa beige huset med mörkt lertegeltak
H=hus('rv_beige');L,D=11.7,4.7;BEI=0xd9cfb8
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.75,4.9,BEI,0x54504f,.8,.6)
for m,w in ((-9.6,1.5),(-6.6,1.5),(-3.4,2.2),(4.2,1.5),(7.2,1.5),(9.9,1.2)):H.fonster('r',-D,m,1.6,w,1.25,-1,2)
dorr(H,'r',-D,.6,-1,0x5b3b2a);H.pa('r',-D,-.6,1.3,.8,2,-1,.09,GLAS)
sadel(H,'r',7,3.4,D-1,7.5,2.75,4.3,BEI,0x54504f,.6,.5,andar=(1,));sockel(H,3.6,10.4,D,7.5);H.fonster('r',7.5,7,1.6,2.6,1.3,1,3)
for e in (-1,1):
 for m in (-2,2):H.fonster('f',e*L,m,1.6,1.4,1.2,e,2)
for m in (-9,-5.5,-2,1.5):H.fonster('r',D,m,1.6,1.6,1.25,1,2)
skorsten(H,-3,.6,5,0x6e6862)

# Mörkröda huset med vita knutar, veranda och mörkt tak
H=hus('rv_rod');L,D=7.45,4.3;MR=0x7c2a26
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.9,5.7,MR,0x4a3a34);horn(H,-L,L,-D,D,2.8)
sadel(H,'r',0,1.9,-D-1.9,-D+1,2.65,3.9,VIT,0x4a3a34,.35,.3,g=2.45,andar=(-1,));lada2(H,BETONG,-1.9,1.9,-D-1.9,-D,-1.3,.02);lada2(H,TRA,-1.9,1.9,-D-1.9,-D,.02,.08)
for f in (-1.75,1.75):H.lada(VIT,f,-D-1.75,1.25,.15,.15,2.45)
spjalor(H,(-1.75,-D-1.8),(-.6,-D-1.8),.05);spjalor(H,(.6,-D-1.8),(1.75,-D-1.8),.05)
for f in (-1.75,1.75):spjalor(H,(f,-D-1.75),(f,-D-.05),.05)
dorr(H,'r',-D,0,-1,VIT)
for m,w in ((-5.7,1.1),(-3.2,1.7),(3.2,1.7),(5.7,1.1)):H.fonster('r',-D,m,1.6,w,1.25,-1,3 if w>1.5 else 2,2)
for e in (-1,1):
 H.fonster('f',e*L,0,4.2,1,.95,e,2,2)
 for m in (-2.2,2.2):H.fonster('f',e*L,m,1.6,1.2,1.25,e,2,2)
for m in (-5,-1.8,1.8,5):H.fonster('r',D,m,1.6,1.3,1.25,1,2,2)
skorsten(H,-2,.4,5.8,0x7a3a2c)

# Rödvita huset i sluttningen: vitt källarplan med garage, rött trä ovanför
H=hus('rv_souterrang');L,D=6.55,6
sockel(H,-L,L,-D,D,2.2);lada2(H,FASAD,-L,L,-D,D,0,2.4);sadel(H,'f',0,D+.1,-L-.1,L+.1,5,6.9,0x8d2f27,0x40383a,.6,.5,g=2.4)
garageport(H,'r',-D,4.1,2.7,-1);dorr(H,'r',-D,1.3,-1,0x6e2a25);H.fonster('r',-D,-3.3,1.5,1.9,.9,-1,3)
lada2(H,TRA,-L,1.6,-D-1.6,-D,2.42,2.58);spjalor(H,(-L+.1,-D-1.5),(1.5,-D-1.5),2.55)
for f in (-L+.1,1.5):H.lada(VIT,f,-D-1.45,1.2,.14,.14,2.6);spjalor(H,(f,-D-1.5),(f,-D-.1),2.55)
for m,w in ((-4,2.2),(-.6,1),(3.8,1.8)):H.fonster('r',-D-.1,m,3.95,w,1.2,-1,3 if w>1.2 else 2)
for e in (-1,1):
 for m in (-3,2):H.fonster('f',e*(L+.1),m,3.95,1.3,1.2,e,2)
for m in (-4,0,4):H.fonster('r',D+.1,m,3.95,1.4,1.2,1,2)
skorsten(H,1,.5,6.9)

# ------------------------------------------------ Sundbyviksvägen
# De tre systerhusen med brutet tak, bred frontespis och balkong på vita stolpar (vitt, gult och rött)
def systerhus(namn,vagg,dc,luckor=False,tak=TILE):
 H=hus(namn);L,D=6.3,4.5
 sockel(H,-L,L,-D,D);mansard(H,'f',0,D,-L,L,2.85,vagg,tak);horn(H,-L,L,-D,D,2.7)
 mansard(H,'r',0,2.6,-D-.1,-.8,4.45,vagg,tak,.3,1.35,.85,.35,.45,(-1,),2.6)
 for k in (-1,1):H.lada(VIT,k*2.55,-D-.12,3.5,.18,.16,2)
 H.pa('r',-D-.1,0,3.75,2.3,2.1,-1,.07,VIT)
 for i in range(4):H.pa('r',-D-.1,-.81+i*.54,3.95,.42,1.55,-1,.1,GLAS)
 solfjader(H,'r',-D-.1,0,5.4,.62,-1)
 R=-D-1.75;lada2(H,VIT,-2.7,2.7,R,-D,2.52,2.72);spjalor(H,(-2.6,R+.08),(2.6,R+.08),2.68)
 for f in (-2.6,2.6):spjalor(H,(f,R+.08),(f,-D-.1),2.68);H.lada(VIT,f,R+.12,1.25,.16,.16,2.55);H.lada(VIT,f,-D-.1,1.25,.12,.12,2.55)
 lada2(H,BETONG,-2.7,2.7,R,-D,-1.5,-.03);lada2(H,TRA,-2.7,2.7,R,-D,-.03,.03)
 for a,b in ((-2.6,-.8),(.8,2.6)):spjalor(H,(a,R+.08),(b,R+.08),0)
 for f in (-2.6,2.6):spjalor(H,(f,R+.08),(f,-D-.1),0)
 for i in range(3):lada2(H,0x8d8a84,-.8,.8,R-.3*(i+1),R-.3*i,-1.2,-.12-i*.17)
 for m in (-.5,.5):H.pa('r',-D,m,1.07,.98,2.14,-1,.08,dc);H.pa('r',-D,m,1.45,.5,.95,-1,.11,GLAS)
 for m in (-5.05,-3.55,3.55,5.05):
  H.fonster('r',-D,m,1.55,.95,1.25,-1,2,3)
  if luckor:
   for k in (-1,1):H.pa('r',-D,m+k*.68,1.55,.22,1.4,-1,.06,VIT)
 for e in (-1,1):
  for m in (-1.25,1.25):H.fonster('f',e*L,m,4.05,.95,1.3,e,2,3)
  for m in (-2.3,1.9):H.fonster('f',e*L,m,1.55,1.05,1.3,e,2,3)
  solfjader(H,'f',e*L,0,5.35,.42,e);H.pa('f',e*L,0,2.83,2*D,.16,e,.04,VIT)
 for m in (-4.6,-1.8,3.8):H.fonster('r',D,m,1.55,1.3,1.3,1,2,3)
 H.pa('r',D,1,1.07,1.8,2.1,1,.08,VIT)
 for k in (-.45,.45):H.pa('r',D,1+k,1.2,.7,1.7,1,.11,GLAS)
 skorsten(H,1.6,.5,6.75,SV,.6,1.1);return H
systerhus('sb_vit',FASAD,VIT);systerhus('sb_gul',0xe0a04a,VIT);systerhus('sb_rod',0x6e1f22,VIT,tak=TILER)

# Grågröna huset i hörnet: stort brant orange tak och en öppen veranda med gavel
H=hus('sb_gragron');GG=0xb9c2ba;L=6.7;R0,R1=-4.3,4.7;m0=.2
sockel(H,-L,L,R0,R1);sadel(H,'f',m0,4.5,-L,L,2.85,7.4,GG,TILE,.55,.55);horn(H,-L,L,R0,R1,2.75)
lada2(H,GG,-6.4,-3,R1,6.3,0,2.6);sockel(H,-6.4,-3,R1,6.3);H.fall(TILE,(6.7,2.5),(4.4,3.25),'f',-6.7,-2.7,.14)
V=R0-2.4;sadel(H,'r',1.4,2,V,R0+1.5,2.75,4.3,GG,TILE,.4,.35,g=2.55,andar=(-1,));lada2(H,BETONG,-3.2,3.4,V,R0,-1.5,-.02);lada2(H,0xa37c56,-3.2,3.4,V,R0,-.02,.05)
for f in (-.45,3.25):H.lada(VIT,f,V+.15,1.3,.18,.18,2.55)
H.racke((-3.1,V+.1),(.35,V+.1),.05,0xa37c56,.95);H.racke((-3.1,V+.1),(-3.1,R0),.05,0xa37c56,.95);H.racke((3.3,V+.1),(3.3,R0),.05,0xa37c56,.95)
for i in range(3):lada2(H,0xa8a59d,.4,2.6,V-.32*(i+1),V-.32*i,-1.2,-.1-i*.16)
dorr(H,'r',R0,1.4,-1,VIT);H.fonster('r',R0,2.7,1.5,.8,1.4,-1,2,3)
for m in (-5.4,-3.7,-1.4,5.2):H.fonster('r',R0,m,1.55,1.1,1.25,-1,2,3)
for e in (-1,1):
 for m in (-1.2,1.5):H.fonster('f',e*L,m,4.4,.95,1.3,e,2,3)
 for m in (-2.2,2.4):H.fonster('f',e*L,m,1.55,1.1,1.25,e,2,3)
for m in (-1.2,1.5,4.4):H.fonster('r',R1,m,1.55,1.2,1.25,1,2,3)
skorsten(H,-1.5,.9,7.4)

# Mörkgröna huset med brant gavel mot vägen (f+), låg länga till höger och eget garage med rött tak
MG=0x4f5a55;H=hus('sb_morkgron');L,D=6.1,4
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.7,7.3,MG,SV,.5,.7);horn(H,-L,L,-D,D,2.6)
for m in (-1.2,1.2):H.fonster('f',L,m,4.3,1.1,1.35,1,2,1,0xd9dbd6);H.pa('f',L+.1,m,5,1.3,.4,1,.22,0x2f3634)
H.fall(VIT,(-1.3,5.72),(0,7.05),'f',L+.62,L+.7,.12);H.fall(VIT,(1.3,5.72),(0,7.05),'f',L+.62,L+.7,.12);H.lada(VIT,L+.66,0,5.75,.08,2.6,.12);H.lada(VIT,L+.66,0,6.3,.08,.12,1.2)
dorr(H,'f',L,2.2,1,0x2f3a36);H.fonster('f',L,-1,1.55,1.8,1.25,1,3)
pulpet(H,-1.5,4.4,-D-3.6,-D,2.6,MG,SV,.3,0x3b4440);sockel(H,-1.5,4.4,-D-3.6,-D);H.fonster('f',4.4,-D-1.7,1.9,1.4,.7,1,2);H.fonster('r',-D-3.6,1.4,1.6,1.4,1.1,-1,2)
for m in (-4,0,3.6):H.fonster('r',D,m,1.55,1.3,1.25,1,2)
for m in (-1.2,1.2):H.fonster('f',-L,m,4.3,1.1,1.3,-1,2);H.fonster('f',-L,m*1.7,1.55,1.3,1.25,-1,2)
skorsten(H,-1,.8,7.4)
H=hus('sb_morkgarage');L,D=5,2.7;sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.45,4.1,MG,TILER,.4,.45);horn(H,-L,L,-D,D,2.4);garageport(H,'f',L,0,2.6,1);H.fonster('r',-D,-2,1.5,1,.9,-1,2);dorr(H,'r',D,-1,1,VIT,0,False)

# Blå vinkelhuset med valmat tak: garagelänga mot vägen (f+) och bostad längst in
BL=0x34506e;H=hus('sb_bla')
sockel(H,-2,12,-2.4,7.4);sockel(H,-12,-2,-8.2,8.2);lada2(H,BL,-2.3,11.8,-2.2,7.2,0,2.7);lada2(H,BL,-11.8,-2,-8,8,0,2.7)
valm(H,-9,11.8,-2.2,7.2,2.7,5,TILE);valm(H,-11.8,-2,-8,8,2.7,5.2,TILE);horn(H,-2,11.8,-2.2,7.2,2.6);horn(H,-11.8,-2,-8,8,2.6)
garageport(H,'f',11.8,2.7,2.7,1);garageport(H,'f',11.8,-.4,2.4,1,0x2d4660,falt=2);garageport(H,'f',11.8,5.6,2,1,0x2d4660,falt=2)
for m in (1,3.6,6.4,9):H.fonster('r',7.2,m,1.55,1.05,1.25,1,2,3)
dorr(H,'r',7.2,-.6,1,VIT)
for m in (-10,-7,-4):H.fonster('r',8,m,1.55,1.2,1.25,1,2,3);H.fonster('r',-8,m,1.55,1.2,1.25,-1,2,3)
for m in (-6,-3.8):H.fonster('f',-2,m,1.55,1.2,1.25,1,2,3)
for m in (-5.5,-1.5,2,5.5):H.fonster('f',-11.8,m,1.55,1.3,1.25,-1,2,3)
for m in (1.5,5,8.5):H.fonster('r',-2.2,m,1.6,1.1,1,-1,2,3)
skorsten(H,-6.8,1,5.1)

# Tegelhusen med stora valmade tak bakom häckarna
def tegelhus(namn,A,B,vagg=0xa5674a,tak=TILER):   # A = kroppen mot vägen, B = kroppen innanför: (f0,f1,r0,r1)
 H=hus(namn)
 for i,q in enumerate((A,B)):
  sockel(H,*q);lada2(H,vagg,*q,0,2.7);valm(H,*q,2.7,4.9 if i==0 else 4.7,tak,.6,0x5d4b40)
  f0,f1,r0,r1=q
  for s,p in ((-1,r0),(1,r1)):
   n=max(1,int((f1-f0)/3.4))
   for j in range(n):H.fonster('r',p,f0+(f1-f0)*(j+.5)/n,1.6,1.4,1.25,s,2)
  for s,p in ((-1,f0),(1,f1)):
   n=max(1,int((r1-r0)/3.4))
   for j in range(n):H.fonster('f',p,r0+(r1-r0)*(j+.5)/n,1.6,1.4,1.25,s,2)
 f0,f1,r0,r1=A;skorsten(H,(f0+f1)/2+1,(r0+r1)/2,5,SV);return H
H=tegelhus('sb_tegel',(-1,8.8,-8.2,8.5),(-9,-.9,-3.2,7));dorr(H,'f',8.8,1.4,1,0x4a3328)
H=tegelhus('sb_tegel2',(-4.2,5.8,-8.7,-.7),(-9.8,9.8,-.8,8.7),0x9c5f45);dorr(H,'r',-8.7,.8,-1,0x4a3328)
H=hus('sb_tegelgarage');L,D=5.7,4.35;sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.6,4.6,0xdccfb4,TILE,.45,.5);garageport(H,'f',L,0,4.9,1);H.fonster('r',-D,0,1.5,1.1,.9,-1,2);dorr(H,'r',D,2,1,VIT,0,False)

# Grå villan med orange tak och dubbelgaraget framför, halva garaget är öppen carport
GR=0x8b9196;H=hus('sb_gra');L,D=6.6,4.5
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.85,6.9,GR,TILE);horn(H,-L,L,-D,D,2.75)
sadel(H,'r',0,1.7,-D-1.7,-D+1.4,2.65,3.95,GR,TILE,.35,.3,g=2.45,andar=(-1,));lada2(H,BETONG,-1.7,1.7,-D-1.7,-D,-1.4,.02)
for f in (-1.55,1.55):H.lada(VIT,f,-D-1.55,1.25,.18,.18,2.45)
dorr(H,'r',-D,0,-1,VIT);H.fonster('r',-D,-1.05,1.3,.45,1.7,-1,1,3)
for m in (-5,-3,3,5):H.fonster('r',-D,m,1.55,1.1,1.25,-1,2,3)
for e in (-1,1):
 for m in (-1.2,1.2):H.fonster('f',e*L,m,4.2,.95,1.25,e,2,3);H.fonster('f',e*L,m*1.7,1.55,1.1,1.25,e,2,3)
for m in (-4.8,-1.6,1.6,4.8):H.fonster('r',D,m,1.55,1.2,1.25,1,2,3)
skorsten(H,1.4,.7,7)
H=hus('sb_gragarage');L,D=3.9,4.2;sockel(H,-L,L,.2,D);lada2(H,GR,-L,L,.2,D,0,2.6);sadel(H,'f',0,D,-L,L,2.65,4.5,GR,TILE,.45,.5,g=2.5);lada2(H,GR,-L,-L+.12,-D,.2,0,2.6)
for f in (-L+.15,0,L-.15):H.lada(VIT,f,-D+.12,1.2,.2,.2,2.7)
garageport(H,'f',L,2.2,2.8,1);horn(H,L,L,.25,D-.05,2.6)
for i in range(14):H.pa('f',L+.02,-D+.3+i*.6,2.95,.04,.9,1,.03,0x7b8187)
# Gula garaget: vit port till höger, öppen carport till vänster
H=hus('sb_gulgarage');L,D=5.2,4.05;GU=0xe0a04a;sockel(H,-L,L,-D,.3);lada2(H,GU,-L,L,-D,.3,0,2.55);sadel(H,'f',0,D,-L,L,2.6,4.35,GU,TILE,.45,.5,g=2.45);lada2(H,GU,-L,-L+.12,.3,D,0,2.55)
for f in (-L+.15,-1.7,1.7,L-.15):H.lada(VIT,f,D-.12,1.2,.18,.18,2.7)
garageport(H,'f',L,-1.95,2.6,1);horn(H,L,L,-D+.05,.25,2.55)

# Stora mörkröda huset i två plan med gavel och förstukvist mot vägen, och garaget med gröna portar
MR2=0x5e2522;H=hus('sb_storrod');L,D=6.3,4.55
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,4.4,7.4,MR2,TILE,.6,.7,)
for m in (-2,2):H.fonster('f',L,m,4.5,1.3,1.35,1,2,2)
sadel(H,'f',.9,1.6,L-.5,L+1.9,2.6,3.7,MR2,TILER,.4,.3,g=2.4,andar=(1,));lada2(H,BETONG,L,L+1.9,-.7,2.5,-1.3,.02)
for r in (-.6,2.4):H.lada(0x7a5b4a,L+1.75,r,1.2,.16,.16,2.45)
spjalor(H,(L+1.8,-.6),(L+1.8,.7),.02,0xcfc6b8);dorr(H,'f',L,1.3,1,VIT);H.fonster('f',L,-2.6,1.55,1.1,1.25,1,2,2)
for m in (-4,0,4):
 for s in (-1,1):H.fonster('r',s*D,m,3.4,1.2,.95,s,2,2);H.fonster('r',s*D,m,1.55,1.2,1.25,s,2,2)
for m in (-2,2):H.fonster('f',-L,m,4.5,1.3,1.35,-1,2,2)
for i in range(4):   # solceller mot söder
 x=-3.6+i*1.75;p,q=(-3.6,5.2),(-1.3,6.72);H.fall(0x1d2a44,p,q,'f',x,x+1.65,.24)
skorsten(H,2,.7,7.5,0x7a3a2c)
H=hus('sb_rodgarage');L,D=3.83,4.1;RG=0x8a2f27;sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.6,4.7,RG,TILE,.45,.5);horn(H,-L,L,-D,D,2.55)
for m in (-1.75,1.75):
 garageport(H,'f',L,m,2.9,1,0x7fae6e,2.3,VIT,1)
 for i in range(-4,5):H.pa('f',L,m+i*.32,1.15,.03,2.3,1,.095,0x5f8c52)
for m in (-1.5,1.5):H.fonster('r',D,m,1.6,.8,.9,1,2,2)

# Gula huset i änden med orange tak, garaget intill och det breda dubbelgaraget med blågrå port
G2=0xe6cf8a;H=hus('sb_andgul');L,D=5.95,4.5
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,3.6,6.9,G2,TILE,.5,.6);horn(H,-L,L,-D,D,3.5)
for m in (-1.3,1.3):H.fonster('f',L,m,4.4,.95,1.25,1,2,3)
H.fall(VIT,(-1.2,5.85),(0,6.75),'f',L+.52,L+.6,.1);H.fall(VIT,(1.2,5.85),(0,6.75),'f',L+.52,L+.6,.1);H.lada(VIT,L+.56,0,5.8,.08,2.4,.1)
dorr(H,'f',L,2.4,1,VIT);H.fonster('f',L,-.6,1.55,1.4,1.25,1,2,3)
for s in (-1,1):
 for m in (-4,-1,2.4):H.fonster('r',s*D,m,1.6,1.2,1.25,s,2,3)
for m in (-2,2):H.fonster('f',-L,m,1.6,1.2,1.25,-1,2,3);H.fonster('f',-L,m*.6,4.4,.95,1.2,-1,2,3)
skorsten(H,-1,.7,7)
H=hus('sb_andgarage');L,D=3.9,2.75;sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.45,4.05,G2,TILE,.4,.45);horn(H,-L,L,-D,D,2.4);garageport(H,'f',L,0,2.6,1);H.lada(VIT,L+.1,0,3.05,.1,1.1,.8);H.lada(0xc23b22,L+.16,0,2.95,.04,.5,.4)
H=hus('sb_dubbelgarage');L,D=6.5,4.1;sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.65,4.3,G2,TILER,.5,.55);horn(H,-L,L,-D,D,2.6);garageport(H,'f',L,0,5.6,1,0x9fb5ba,2.25)
for m in (-3,1):H.fonster('r',-D,m,1.6,1.1,.9,-1,2);H.fonster('r',D,m,1.6,1.1,.9,1,2)
H=hus('sb_gullang');sockel(H,-9.4,9.4,-4.4,4.4);sockel(H,-9.4,-2,4.4,8.4);lada2(H,G2,-9.3,9.3,-4.3,4.3,0,2.75);lada2(H,G2,-9.3,-2,4.3,8.3,0,2.75);sadel(H,'f',0,4.3,-9.3,9.3,2.75,5.4,G2,TILER,.6,.6)
sadel(H,'r',-5.65,3.65,0,8.3,2.75,5,G2,TILER,.5,.5,andar=(1,))
for m in (-7,-4,-1,4.8,7.6):H.fonster('r',-4.3,m,1.6,1.3,1.3,-1,2,2)
dorr(H,'r',-4.3,2,-1,VIT)
for e in (-1,1):
 for m in (-2,2):H.fonster('f',e*9.3,m,1.6,1.2,1.25,e,2,2);H.pa('f',e*9.3,m+.85,1.6,.35,1.4,e,.06,0x6f9a86)
for m in (.5,3.5,6.8):H.fonster('r',4.3,m,1.6,1.4,1.3,1,2,2)
H.fonster('r',8.3,-5.6,1.6,2.6,1.4,1,3,2);skorsten(H,3,.6,5.5,0x8a4a38)

# ------------------------------------------------ Gäddvägen
TG=0x6b3029;MB=0x3c2b25
# Mörkrött tegelhus längst ner: två vita garageportar till vänster, tre svarta skorstenar
H=hus('gv_tegel1');L,D=7.45,4.6
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.6,4.1,TG,SV,.75,.5);lada2(H,0xeceae3,1.2,L+.02,-D-.04,D+.04,0,2.55)
for m in (5.9,3.1):
 garageport(H,'r',-D-.04,m,2.45,-1,karm=SV)
dorr(H,'r',-D,.4,-1,VIT);H.fonster('r',-D,-1.3,1.5,1.7,1.25,-1,2);H.pa('r',-D,-2.9,1.07,.95,2.1,-1,.08,VIT)
for m in (-4.1,-5.1,-6.2):H.fonster('r',-D,m,1.65,.7,.95,-1,1)
for m in (-5,-1.5,2,5.4):H.fonster('r',D,m,1.55,1.5,1.2,1,2)
for m in (-2,2):H.fonster('f',-L,m,1.55,1.3,1.2,-1,2)
for f in (4,-.5,-3.6):skorsten(H,f,.6,4.3,SV,.45,1.1)
# Mörkrött tegelhus med indragen uteplats i mörkt trä
H=hus('gv_tegel2');L,D=8.5,4.5
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.6,4.2,TG,SV,.85,.5);H.pa('r',-D,-.6,1.3,5,2.6,-1,.06,MB);H.pa('r',-D,-.2,1.2,2.6,2.05,-1,.1,GLAS)
for i in (-1,0,1):H.pa('r',-D,-.2+i*.65,1.2,.07,2.05,-1,.13,MB)
lada2(H,0x9b968c,-3.1,1.9,-D-2.2,-D,-1,-.02);H.fonster('r',-D,4.6,1.55,1.7,1.15,-1,2,1,MB);H.fonster('r',-D,-4.9,1.55,1.7,1.15,-1,2,1,MB);H.fonster('r',-D,-7.3,1.65,.8,.9,-1,1,1,MB);dorr(H,'r',-D,7.2,-1,0x4a3328)
for m in (-6,-2,2,6):H.fonster('r',D,m,1.55,1.7,1.2,1,2,1,MB)
for e in (-1,1):H.fonster('f',e*L,-1,1.55,1.4,1.15,e,2,1,MB)
for f in (2.6,-2.4):skorsten(H,f,.5,4.35,SV,.5,1.1)
# Ljusgult hus med förstukvist, randiga markiser och garage till vänster
GB=0xe4dfc6;H=hus('gv_gul');L,D=7,5
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.7,4.6,GB,SV,.7,.5);sockel(H,L,L+3.9,-3.6,3);pulpet(H,L,L+3.9,-3.6,3,2.55,GB,SV,.15,0x5b5148,.25);garageport(H,'r',-3.6,L+1.95,2.7,-1)
sadel(H,'r',4,1.5,-D-1.6,-D+1,2.5,3.5,GB,SV,.35,.3,g=2.35,andar=(-1,));lada2(H,BETONG,2.5,5.5,-D-1.6,-D,-1.2,.02)
for f in (2.65,5.35):H.lada(VIT,f,-D-1.45,1.2,.14,.14,2.35)
spjalor(H,(2.65,-D-1.5),(3.4,-D-1.5),.02);spjalor(H,(2.65,-D-1.45),(2.65,-D-.05),.02);dorr(H,'r',-D,4,-1,VIT);H.fonster('r',-D,6.2,1.6,.8,1.1,-1,1)
for m,w in ((.6,1.9),(-2.6,1.9),(-5.4,1.5)):H.fonster('r',-D,m,1.5,w,1.25,-1,2);markis(H,'r',-D,m,2.3,w+.3,-1,VIT,0xc65a4c)
for m in (-5,-1.7,1.7,5):H.fonster('r',D,m,1.55,1.5,1.25,1,2)
for m in (-2.2,2.2):H.fonster('f',-L,m,1.55,1.3,1.2,-1,2)
skorsten(H,1,.6,4.8,SV,.55,1.1)
# Grå villa på mörk källare med grönvita markiser, trappa och mörk carport till vänster
GV=0xd3d3cb;H=hus('gv_gra');L,D=7.35,4.55;Y=1.05
sockel(H,-L,L,-D,D,1.6);lada2(H,0x35373a,-L,L,-D,D,0,Y);sadel(H,'f',0,D,-L-.05,L+.05,Y+2.55,Y+3.7,GV,0x2f3a36,.85,.6,g=Y)
for i in range(1,12):H.pa('r',-D,0,Y+i*.21,2*L,.02,-1,.02,0xb3b3ab)
for m in (-2.4,0,2.4,4.6):H.fonster('r',-D,m,.55,.9,.5,-1,2,1,MORK)
for m,w in ((4.4,1.9),(.6,1.5)):H.pa('r',-D,m+1.4,Y+1.45,1.1,1.45,-1,.05,0xeceae3);H.fonster('r',-D,m,Y+1.45,w,1.3,-1,2);markis(H,'r',-D,m,Y+2.3,w+.3,-1,VIT,0x3f7a56)
H.fonster('r',-D,-5.9,Y+1.45,1.4,1.3,-1,2);dorr(H,'r',-D,-3.4,-1,0x5a4334,Y);markis(H,'r',-D,-3.4,Y+2.5,2.4,-1,VIT,0x3f7a56)
lada2(H,0x6d6b66,-4.5,-2.3,-D-1.3,-D,-1,Y)
for i in range(5):lada2(H,0x7d7a74,-4.3,-2.5,-D-1.3-.3*(i+1),-D-1.3-.3*i,-1,Y-.2*(i+1))
H.racke((-4.45,-D-1.25),(-4.45,-D-.05),Y,SV,.95);H.racke((-2.35,-D-1.25),(-2.35,-D-.05),Y,SV,.95)
for f in (L+.2,L+3.7):
 for r in (-3.4,3):H.lada(0x33302d,f,r,1.15,.16,.16,2.5)
lada2(H,0x2f3a36,L,L+4,-3.8,3.4,2.4,2.65);lada2(H,0x33302d,L+.1,L+3.8,3,3.12,0,2.4);H.pa('r',-3.8,L+2,2.52,4,.32,-1,.06,0x26302c)
for m in (-5,-1.7,1.7,5):H.fonster('r',D,m,Y+1.45,1.5,1.25,1,2)
for m in (-2,2):H.fonster('f',-L,m,Y+1.45,1.3,1.2,-1,2)
skorsten(H,-1.5,.5,Y+3.9,SV,.6,1)
# Vita tvåplanshuset med brun balkong längs hela framsidan och garage till vänster
H=hus('gv_balkong');L,A,B=7.6,-2.8,6.19;m0=(A+B)/2;b0=(B-A)/2;BR=0x5a3f33
sockel(H,-L,L,A,B);sadel(H,'f',m0,b0,-L,L,5.2,7,FASAD,0x6d5547,1.1,.6);lada2(H,BR,-L,L,A-1.15,A,2.45,2.62);lada2(H,BR,-L,L,A-1.18,A-1.08,2.5,3.6)
for e in (-1,1):lada2(H,BR,e*L-.05,e*L+.05,A-1.15,A,2.5,3.6)
for f in (-L+.15,-2.4,2.4):H.lada(FASAD,f,A-1.05,1.2,.22,.22,2.5)
for m,w in ((-5.6,1.5),(-2.8,1.5),(.4,2),(5.4,1.5)):H.fonster('r',A,m,4.15,w,1.2,-1,2,1,MB)
H.pa('r',A,2.9,3.7,.95,2.1,-1,.08,MB);H.pa('r',A,2.9,3.9,.6,1.5,-1,.11,GLAS);H.fonster('r',A,-4.8,1.5,2.2,1.2,-1,2,1,MB);dorr(H,'r',A,-1.2,-1,0xeceae3);H.fonster('r',A,1.3,1.6,1,1,-1,1,1,MB)
sockel(H,2.9,7.6,-6.19,A);lada2(H,FASAD,2.9,7.6,-6.19,A,0,2.5);H.ext(MB,[(2.6,2.5),(7.9,2.5),(7.9,2.7),(2.6,2.95)],'r',-6.6,A+.1);garageport(H,'r',-6.19,4.6,2.6,-1)
for m in (-5.4,-4.4,-3.4):H.fonster('f',7.6,m,1.6,.6,.7,1,1,1,MB)
for m in (-5,-1.7,1.7,5):H.fonster('r',B,m,4.1,1.5,1.2,1,2,1,MB);H.fonster('r',B,m,1.55,1.4,1.1,1,2,1,MB)
for e in (-1,1):H.fonster('f',e*L,3,4.1,1.3,1.2,e,2,1,MB)
skorsten(H,1,m0+.5,7.1,0xd8d4c8,.8,1.2)
# Långa ljusa tvåplanshuset med vit balkong över garaget till höger
H=hus('gv_ljus');L,D=7.5,4.65;LJ=0xe9e6da
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,5.25,7,LJ,0x6d5547,.75,.6)
for m,w in ((5.8,1.5),(3.1,1.4),(1,.8),(-.6,.8)):H.fonster('r',-D,m,4.1,w,1.15,-1,2 if w>1 else 1,1,MB)
H.fonster('r',-D,5.6,1.5,1.7,.95,-1,2,1,MB);dorr(H,'r',-D,.6,-1,0x5a4334)
lada2(H,VIT,-L,-1.4,-D-1.5,-D,2.5,2.68);spjalor(H,(-L+.05,-D-1.42),(-1.45,-D-1.42),2.62,0xf0efe9,1.0,.24)
for f in (-L+.08,-1.45):spjalor(H,(f,-D-1.4),(f,-D-.05),2.62,0xf0efe9,1.0,.24);H.lada(VIT,f,-D-1.4,1.2,.16,.16,2.6)
H.fonster('r',-D,-5.9,4.1,1.6,1.2,-1,2,1,MB);H.pa('r',-D,-3.6,3.75,1,2.1,-1,.08,VIT);H.pa('r',-D,-3.6,3.9,.65,1.5,-1,.11,GLAS)
garageport(H,'r',-D,-5.6,2.6,-1,0x6b4632);H.fonster('r',-D,-2.6,1.6,1,1,-1,1,1,MB)
for m in (-5,-1.7,1.7,5):H.fonster('r',D,m,4.1,1.4,1.2,1,2,1,MB);H.fonster('r',D,m,1.55,1.3,1.1,1,2,1,MB)
for e in (-1,1):
 for m in (-2,2):H.fonster('f',e*L,m,4.1,1.2,1.2,e,2,1,MB)
skorsten(H,1.6,.6,7.1,0x8f8b84,.8,1.2)
# Grått hus med flackt garage mot vägen (f+), tre små fönster och vit takkant
GG2=0x7d8388;H=hus('gv_garage');sockel(H,-6.7,2.6,-4.8,4.8);sockel(H,2.6,6.7,-4,5)
sadel(H,'f',0,4.8,-6.7,2.6,2.7,4.8,GG2,0x3f3a3a,.6,.5);pulpet(H,2.6,6.7,-4,5,2.55,GG2,SV,.2,0xf1f0ea,.5)
for i in range(16):H.pa('f',6.7,-3.7+i*.57,1.3,.04,2.5,1,.025,0x70767b)
for m in (-2.6,-1.2,.2):H.fonster('f',6.7,m,1.85,1,.6,1,1)
for m in (4.65,):garageport(H,'r',5,m,3.2,1)
H.fonster('r',4.8,-3.5,1.55,2.2,1.3,1,2);dorr(H,'r',4.8,.6,1,VIT)
for m in (-5,-1.5):H.fonster('r',-4.8,m,1.55,1.5,1.2,-1,2)
for m in (-2.2,2.2):H.fonster('f',-6.7,m,1.55,1.4,1.2,-1,2)
skorsten(H,-2,.6,4.9)
# Mörkrött tegelhus med tegelgavel mot vägen och mörk carport till vänster
H=hus('gv_tegelgavel');L,D=6.7,4.5
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.55,4.9,TG,0x4d3b33,.75,.8);H.ext(MB,[(-D-.02,2.5),(D+.02,2.5),(0,4.86)],'f',L,L+.05)
for i in range(-7,8):H.pa('f',L+.05,i*.55,2.5+(4.5-abs(i*.55))*.24,.04,(4.5-abs(i*.55))*.47,1,.02,0x2c1f1a)
H.fonster('f',L,2,1.55,1.5,1.2,1,2,1,MB)
for r in (D+.3,D+3.6):
 for f in (-1.5,1.6,4.7):H.lada(MB,f,r,1.15,.15,.15,2.5)
lada2(H,0x4d3b33,-1.9,5.1,D,D+3.9,2.4,2.62);lada2(H,MB,-1.7,-1.6,D+.2,D+3.7,0,2.4);H.pa('f',5.1,D+1.95,2.5,3.9,.34,1,.05,MB)
for m in (-4.5,-1,3):H.fonster('r',-D,m,1.55,1.5,1.2,-1,2,1,MB)
dorr(H,'r',D,2.4,1,0x4a3328)
for m in (-2,2):H.fonster('f',-L,m,1.55,1.4,1.2,-1,2,1,MB)
skorsten(H,1,.5,5.1,0x5c2b25,.8,1.1)
# Vitt tegelhus med platt länga mot vägen: röd dörr, två värmepumpar och svarta kanter
H=hus('gv_vit');sockel(H,-7.1,2.7,-5.2,5.2);sockel(H,2.7,7.1,-5.2,5.2);sadel(H,'f',0,5.2,-7.1,2.7,2.7,5,FASAD,SV,.6,.5);H.ext(0xaab6bc,[(-5.15,2.7),(5.15,2.7),(0,4.98)],'f',2.7,2.76)
for i in range(1,9):w=10.3*(1-i/9);H.pa('f',2.76,0,2.7+i*.253,w,.02,1,.02,0x8f9ba1)
pulpet(H,2.7,7.1,-5.2,5.2,2.55,FASAD,SV,.3,SV,.35)
H.pa('f',7.1,-3.2,1.07,1.15,2.2,1,.05,SV);H.pa('f',7.1,-3.2,1.05,.95,2.08,1,.09,0x8c2622)
for m in (-.6,1.7):H.pa('f',7.1,m,1,1.05,.75,1,.35,0xe6e6e2);H.lada(0x9a9c9c,7.46,m+.18,1,.02,.55,.55)
H.fonster('f',7.1,-1.9,1.9,.5,.8,1,1,1,SV);H.lada(SV,7.16,-4.4,1.3,.09,.09,2.5)
garageport(H,'r',5.2,4.9,2.7,1,karm=SV)
for m in (-5.4,-2.2,.8):H.fonster('r',5.2,m,1.5,1,1.3,1,1,1,SV);H.fonster('r',-5.2,m,1.5,1,1.3,-1,1,1,SV)
H.fonster('r',-5.2,4.8,1.5,1.2,1.1,-1,2,1,SV)
for m in (-2.4,2.4):H.fonster('f',-7.1,m,1.55,1.5,1.2,-1,2,1,SV)
skorsten(H,-1,.7,5.2,SV,.6,1.2)
# Lilla röda trähuset med vita knutar och bred vit takkant
H=hus('gv_rod');L,D=6.8,4.7;RO=0x8e2b22
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.6,4.9,RO,SV,.6,.5);horn(H,-L,L,-D,D,2.5);H.lada(VIT,L+.06,0,2.62,.1,2*D+1,.3)
H.fonster('f',L,2,1.65,1.7,1,1,2);H.fonster('f',L,-2.6,1.65,1.4,1,1,2)
for r in (-D-.3,-D-3.4):
 for f in (-1.4,1.8,5):H.lada(VIT,f,r,1.15,.14,.14,2.4)
lada2(H,SV,-1.8,5.4,-D-3.7,-D,2.35,2.58);H.pa('f',5.4,-D-1.85,2.45,3.7,.34,1,.05,VIT);lada2(H,RO,-1.6,-1.5,-D-3.5,-D,0,2.35);dorr(H,'r',-D,2,-1,VIT)
for m in (-5,-1.5,2,5):H.fonster('r',D,m,1.6,1.4,1.1,1,2)
for m in (-2,2):H.fonster('f',-L,m,1.6,1.4,1.1,-1,2)
skorsten(H,-1.5,.6,5.1)
# Vita huset med blågrå gavel, svarta fönsterbågar och siffran 11, garage till vänster
H=hus('gv_elva');L,D=10.1,5.2
sockel(H,-L,L,-D,D);sadel(H,'f',0,D,-L,L,2.6,4.8,FASAD,SV,.65,.6);H.ext(0x9fb0bd,[(-5.15,2.62),(5.15,2.62),(0,4.76)],'f',L,L+.05)
for i in range(1,9):w=10.3*(1-i/9);H.pa('f',L+.05,0,2.62+i*.238,w,.02,1,.02,0x8596a3)
H.lada(SV,L+.1,0,2.62,.08,2*D+.4,.1)
for m,w in ((2.9,1.7),(-.2,2)):H.fonster('f',L,m,1.65,w,.75,1,2,1,SV)
for m in (-3.5,-3.75):H.pa('f',L,m,1.7,.07,.36,1,.05,SV)
pulpet(H,3.2,9.2,D,D+4.2,2.45,FASAD,SV,.2,SV,.28);sockel(H,3.2,9.2,D,D+4.2);garageport(H,'f',9.2,D+2.1,2.7,1,karm=SV)
for m in (-8,-4.5,-1):H.fonster('r',D,m,1.6,1.4,1.1,1,2,1,SV)
for m in (-8,-4,0,4,8):H.fonster('r',-D,m,1.6,1.4,1.1,-1,2,1,SV)
for m in (-2.4,2.4):H.fonster('f',-L,m,1.6,1.5,1.1,-1,2,1,SV)
skorsten(H,3,.8,5,SV,.7,1.1)
# Vita huset vid vändplanen med platt garage intill vägen
H=hus('gv_vandplan');L,D=8,4.3
sockel(H,-L,L-4.5,-D,D);sockel(H,L-4.5,L,-D+.8,D);sadel(H,'f',0,D,-L,L-4.5,2.65,4.6,FASAD,0x6d5547,.6,.5);pulpet(H,L-4.5,L,-D+.8,D,2.45,FASAD,SV,.3,VIT,.4)
garageport(H,'f',L,-1.6,2.6,1);H.fonster('f',L,2,1.9,1.6,.55,1,2)
for s in (-1,1):
 for m in (-6,-2.6,.8):H.fonster('r',s*D,m,1.55,1.5,1.2,s,2)
for m in (-2,2):H.fonster('f',-L,m,1.55,1.4,1.2,-1,2)
skorsten(H,-2,.6,4.8,0x8f8b84,.6,1.1)

# ------------------------------------------------ skriv filen
b64=lambda t,v:base64.b64encode(struct.pack('<%d%s'%(len(v),t),*v)).decode()
rader,antal=[],{}
for i,H in enumerate(HUS):
 dl=[]
 for c,b in H.del_.items():
  bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0005);bmesh.ops.recalc_face_normals(b,faces=b.faces);bmesh.ops.triangulate(b,faces=b.faces)
  b.verts.index_update();v=[round(k*1000) for p in b.verts for k in (p.co.x,p.co.z,-p.co.y)];ix=[q.index for f in b.faces for q in f.verts]
  dl.append('"%d":["%s","%s"]'%(c,b64('h',v),b64('H',ix)));antal[H.namn]=antal.get(H.namn,0)+len(ix)//3
  me=bpy.data.meshes.new(H.namn);b.to_mesh(me);b.free();me.materials.append(material(c));o=bpy.data.objects.new('%s %06x'%(H.namn,c),me);o.location=((i%6)*32,-(i//6)*30,0);sc.collection.objects.link(o)
 rader.append('"%s":{%s}'%(H.namn,','.join(dl)))
UT=os.path.join(MAPP,'tegelviken-data.js')
open(UT,'w',encoding='utf-8',newline='\n').write('// Oskar 0.243: husen på Tegelviken, Sundbyviksvägen och Gäddvägen, byggda i Blender av bygg-tegelviken.py. Ändra dem där, inte här. Ritas av tegelvikenhus.js.\n// Varje hus: färg: [punkter i mm (f, höjd, r) (Int16), index (Uint16)] i base64\nexport const HUSEN={'+',\n'.join(rader)+'}\n')
result={'trianglar':sum(antal.values()),'hus':antal,'bytes':os.path.getsize(UT)};print(result)
