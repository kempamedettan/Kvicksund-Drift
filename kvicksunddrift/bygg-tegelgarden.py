# Oskar 0.245: bygger stora stenen, lekgrejerna och basketkorgarna på Tegelvikens skolgård i Blender och skriver tegelgarden-data.js.
# Kör i Blender (Scripting-fliken) eller: blender -b --python bygg-tegelgarden.py
# Mått i meter: f = längs saken, r = tvärs, h = höjd över marken. Allt går ner en bit under marken, för gården lutar lite.
import bpy,bmesh,base64,struct,os,math,ast,random
from mathutils import Vector as V
MAPP=globals().get('MAPP') or os.path.dirname(os.path.abspath(__file__))
_t=ast.parse(open(os.path.join(MAPP,'bygg-sodravillor.py'),encoding='utf-8').read())
_t.body=[n for n in _t.body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) or isinstance(n,ast.Assign) and 'VIT' in ast.dump(n.targets[0]) and 'GLAS' in ast.dump(n.targets[0])]
exec(compile(_t,'byggdelar','exec'))
HUS=[];SCEN='Tegelvikens skolgård';sc=bpy.data.scenes.get(SCEN) or bpy.data.scenes.new(SCEN)
for o in list(sc.objects):bpy.data.objects.remove(o)
GRON,GUL,BLA,ROD,TRAF,STAL,SV,REP=0x2f7a45,0xe9b92f,0x2f6fb5,0x9a332c,0xa9773f,0xaab2b6,0x25282b,0xb9322c
def stav(H,c,p,q,t=.06):   # rak stång mellan två punkter (f,r,h)
 p,q=V(p),V(q);d=(q-p).normalized();u=d.cross(V((0,0,1)) if abs(d.z)<.9 else V((1,0,0))).normalized()*t/2;w=d.cross(u).normalized()*t/2
 a=[u+w,w-u,-u-w,u-w];P=[tuple(p+k) for k in a];Q=[tuple(q+k) for k in a];H.yta(c,*P);H.yta(c,*Q)
 for i in range(4):j=(i+1)%4;H.yta(c,P[i],P[j],Q[j],Q[i])
def skiva(H,c,f,r,q,h0,h1,n=16):
 P=[(f+q*math.cos(i*math.tau/n),r+q*math.sin(i*math.tau/n)) for i in range(n)]
 H.yta(c,*[(a,b,h1) for a,b in P]);H.yta(c,*[(a,b,h0) for a,b in P])
 for i in range(n):a,b=P[i],P[(i+1)%n];H.yta(c,(*a,h0),(*b,h0),(*b,h1),(*a,h1))

# Stora stenen: avlång som ett lastbilssläp, med ett lägre steg i ena änden (f-) att kliva upp på och en kant av småsten runt gruset.
# Höjderna 0,95 och 2,4 m står också i STENEN i tegelgarden.js (där man kan stå).
H=hus('sten');random.seed(7);N=26;M=13;R=[]
for i in range(N+1):
 f=-5.9+11.8*i/N;k=max(0,1-abs(f/5.9)**7)**.5;h=.95 if f<-3.2 else 2.4;ring=[]
 for j in range(M+1):
  t=math.pi*j/M;c,s=math.cos(t),math.sin(t);topp=.25<j/M<.75;b=random.uniform(-.17,.17)
  r=math.copysign(abs(c)**.42,c)*(1.72*(.55+.45*k))+(b if not topp else 0);y=h*min(1,abs(s)**.38*1.02)*(k**.5 if abs(f)>5.4 else 1)+(random.uniform(-.05,.04) if topp else b*.6)
  if j in(0,M):y=-.8;r*=1.06
  ring.append((f+(random.uniform(-.13,.13) if 0<i<N else 0),r,y))
 R.append(ring)
for i in range(N):
 for j in range(M):
  a,b,c,d=R[i][j],R[i+1][j],R[i+1][j+1],R[i][j+1]
  for tri in ((a,b,c),(a,c,d)):
   mossa=min(q[2] for q in tri)>.6 and random.random()<.1;H.yta(0x6f7d52 if mossa else random.choice((0x8d8b86,0x82807b,0x98958e,0x787671)),*tri)
for ring in (R[0],R[-1]):H.yta(0x82807b,*ring)
H=hus('kant');n=44
for i in range(n):
 t=i*math.tau/n;f,r=8*math.cos(t),4.3*math.sin(t);w=random.uniform(.45,.75);q=random.uniform(.12,.24)
 H.lada(random.choice((0x9b9890,0x8a8780,0xa8a59c)),f,r,q/2-.2,w if abs(math.sin(t))>.6 else .5,.42 if abs(math.sin(t))>.6 else w,q+.4)

# Klättertornet: två plattformar i grönt och gult, små tak, bro, rutschkana, klätternät och brandstång
H=hus('torn')
for f0,h in ((0,1.5),(-4,1.1)):
 for f in (-1,1):
  for r in (-1,1):H.lada(GUL,f0+f,r,1.5,.13,.13,4.2)
 H.lada(TRAF,f0,0,h,2.1,2.1,.1)
 for k in (-1,1):H.lada(GRON,f0,k,h+.45,1.9,.05,.75)
 for k in (-1,1):H.fall(GRON,(k*1.35,3.05),(0,3.75),'f',f0-1.3,f0+1.3,.07)
for k in (-1,1):   # bron mellan tornen
 stav(H,SV,(-3,k*.75,1.95),(-1,k*.75,2.3),.05)
 for i in range(5):stav(H,SV,(-2.8+i*.4,k*.75,1.95+i*.07),(-2.8+i*.4,k*.5,1.15+i*.08),.025)
for i in range(7):H.lada(TRAF,-2.85+i*.285,0,1.13+i*.055,.24,1.1,.06)
H.fall(STAL,(.98,1.5),(4.1,.28),'r',-.36,.36,.05);H.lada(STAL,4.4,0,.3,.75,.72,.05)
for k in (-1,1):H.fall(GUL,(.98,1.52),(4.1,.3),'r',k*.4-.04,k*.4+.04,.26);H.lada(GUL,4.4,k*.4,.42,.75,.08,.26)
for i in range(6):stav(H,REP,(-5.9+i*.17,-1,i*.22),(-5.9+i*.17,1,i*.22),.035)
for i in range(7):stav(H,REP,(-6,-1+i/3,-.1),(-5,-1+i/3,1.12),.035)
stav(H,STAL,(0,1.55,-.3),(0,1.55,3),.06);stav(H,STAL,(0,1.55,2.95),(0,1,2.95),.06)
for i in range(5):H.lada(TRAF,-4,-1.1-.1*(4-i),.12+i*.24,.8,.16,.06)
for k in (-1,1):stav(H,GRON,(-4+k*.42,-1.6,-.2),(-4+k*.42,-1.05,1.2),.08)

# Blå gungställning med en bred kompisgunga och två vanliga gungor (samma blå ram som på bilderna)
H=hus('gunga')
for f in (-3.4,3.4):
 for k in (-1,1):stav(H,BLA,(f,k*1.15,-.3),(f,0,2.5),.12)
stav(H,BLA,(-3.6,0,2.5),(3.6,0,2.5),.13)
for f in (1.1,2.4):
 for k in (-1,1):stav(H,STAL,(f+k*.24,0,2.45),(f+k*.24,0,.52),.025)
 H.lada(SV,f,0,.5,.56,.24,.05)
for k in (-1,1):
 for q in (-1,1):stav(H,SV,(-1.4+k*.55,0,2.45),(-1.4+k*.42,q*.42,.55),.03)
n=14
for i in range(n):a,b=i*math.tau/n,(i+1)*math.tau/n;stav(H,SV,(-1.4+.6*math.cos(a),.6*math.sin(a),.55),(-1.4+.6*math.cos(b),.6*math.sin(b),.55),.09)
for i in range(-2,3):
 l=(.36-(i*.2)**2)**.5;stav(H,REP,(-1.4+i*.2,-l,.5),(-1.4+i*.2,l,.5),.03);stav(H,REP,(-1.4-l,i*.2,.5),(-1.4+l,i*.2,.5),.03)

# Karusell
H=hus('karusell');skiva(H,SV,0,0,.16,-.3,1);skiva(H,ROD,0,0,1.35,.2,.28);skiva(H,GUL,0,0,1.05,.28,.3)
for i in range(6):a=i*math.tau/6;c,s=math.cos(a),math.sin(a);stav(H,STAL,(c*1.2,s*1.2,.25),(c*1.2,s*1.2,1),.05);stav(H,STAL,(c*1.2,s*1.2,1),(c*.1,s*.1,1),.05)

# Klätterpyramid av rep
H=hus('nat');stav(H,STAL,(0,0,-.4),(0,0,4.1),.16);T=(0,0,4);n=8;P=[(2.7*math.cos(i*math.tau/n),2.7*math.sin(i*math.tau/n)) for i in range(n)]
for a,b in P:stav(H,REP,(a,b,-.1),T,.045);H.lada(SV,a,b,-.05,.25,.25,.5)
for j in range(1,8):
 k=1-j/8.2
 for i in range(n):a,b=P[i],P[(i+1)%n];stav(H,REP,(a[0]*k,a[1]*k,4*(1-k)),(b[0]*k,b[1]*k,4*(1-k)),.035)

# Armgång
H=hus('armgang')
for f in (-2,2):
 for r in (-.55,.55):H.lada(GRON,f,r,.95,.12,.12,2.7)
for r in (-.55,.55):stav(H,GRON,(-2,r,2.3),(2,r,2.3),.1)
for i in range(9):stav(H,GUL,(-1.8+i*.45,-.55,2.3),(-1.8+i*.45,.55,2.3),.05)
for f in (-2,2):
 for h in (.45,.95,1.45):stav(H,GUL,(f,-.55,h),(f,.55,h),.05)

# Balansgång och stubbar
H=hus('balans')
for a,b in (((-2.6,-1),(0,-1.6)),((0,-1.6),(2.6,-.8))):
 stav(H,TRAF,(*a,.42),(*b,.42),.2)
 for p in (a,b):H.lada(0x7a5836,*p,.05,.24,.24,.75)
for i,(f,r,h) in enumerate(((2.4,.4,.3),(1.6,1,.45),(.7,1.3,.35),(-.3,1.2,.55),(-1.3,1.3,.4),(-2.2,.9,.3))):skiva(H,0x8a653f,f,r,.24,-.3,h,10);skiva(H,0xc9a06a,f,r,.2,h,h+.01,10)

# Basketkorgen: stolpen står vid f=0 och korgen sitter framför, vid f=1,2 på 3,05 m
H=hus('korg');stav(H,STAL,(0,0,-.4),(0,0,3.2),.16);stav(H,STAL,(0,0,3.15),(.78,0,3.4),.12);stav(H,STAL,(0,0,2.6),(.78,0,3.1),.08)
H.lada(VIT,.82,0,3.42,.05,1.8,1.05)
for w,l,c in ((.62,.05,ROD),):
 for h in (3.1,3.55):H.lada(c,.855,0,h,.02,w,l)
 for k in (-1,1):H.lada(c,.855,k*.29,3.325,.02,l,.45)
for h in (2.92,3.92):H.lada(ROD,.855,0,h,.02,1.8,.05)
for k in (-1,1):H.lada(ROD,.855,k*.88,3.42,.02,.05,1.05)
n=12;K=[(1.1+.235*math.cos(i*math.tau/n),.235*math.sin(i*math.tau/n)) for i in range(n)]
for i in range(n):
 a,b=K[i],K[(i+1)%n];stav(H,0xe2622b,(*a,3.05),(*b,3.05),.03);m=lambda q,s:(1.1+(q[0]-1.1)*s,q[1]*s)
 stav(H,0xf0f0ea,(*a,3.03),(*m(b,.62),2.62),.014);stav(H,0xf0f0ea,(*b,3.03),(*m(a,.62),2.62),.014)

# Pingisbord av plåt med galvat stativ
H=hus('pingis');H.lada(0xc9d2d5,0,0,.76,2.74,1.52,.04);H.lada(VIT,0,0,.785,2.74,.03,.01);H.lada(STAL,0,0,.86,.03,1.6,.15)
for k in (-1,1):
 H.lada(VIT,k*1.355,0,.785,.03,1.52,.01);H.lada(VIT,0,k*.745,.785,2.74,.03,.01)
 for q in (-1,1):stav(H,STAL,(k*.35,q*.55,-.2),(k*1.05,q*.55,.74),.06)
 stav(H,STAL,(k*.42,-.55,-.02),(k*.42,.55,-.02),.06)

# Picknickbord med böjda rörben
H=hus('picknick')
for i in range(4):H.lada(0x8d7f6a,0,-.3+i*.2,.74,1.9,.17,.05)
for k in (-1,1):
 for r in (.72,.9):H.lada(0x8d7f6a,0,k*r,.45,1.9,.16,.05)
 for f in (-.7,.7):stav(H,STAL,(f,k*.95,.4),(f,k*.7,-.12),.05);stav(H,STAL,(f,k*.7,-.05),(f,k*.2,.72),.05);stav(H,STAL,(f,k*.95,.41),(f,k*.3,.41),.05)

# Dubbel lyktstolpe och låga röda räcken
H=hus('lykta');stav(H,STAL,(0,0,-.4),(0,0,4.5),.12);stav(H,STAL,(-.55,0,4.35),(.55,0,4.35),.06)
for k in (-1,1):skiva(H,0xe9e4cf,k*.55,0,.14,4.02,4.32,10);skiva(H,STAL,k*.55,0,.33,4.4,4.46,14);skiva(H,STAL,k*.55,0,.1,4.46,4.54,10)
H.lada(SV,.2,0,1,.32,.32,.6)
H=hus('racke')
for f in (-1.9,0,1.9):H.lada(ROD,f,0,.2,.13,.13,.95)
H.lada(ROD,0,0,.7,4,.1,.16);H.lada(ROD,0,0,.36,4,.06,.12)

# ------------------------------------------------ skriv filen
b64=lambda t,v:base64.b64encode(struct.pack('<%d%s'%(len(v),t),*v)).decode()
rader,antal=[],{}
for i,H in enumerate(HUS):
 dl=[]
 for c,b in H.del_.items():
  if H.namn!='sten':bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0005);bmesh.ops.recalc_face_normals(b,faces=b.faces)
  bmesh.ops.triangulate(b,faces=b.faces);b.normal_update()
  if H.namn=='sten':   # varje yta för sig: vänd utåt från stenens mitt
   for y in list(b.faces):
    m=y.calc_center_median()
    if y.normal.dot(V((m.x*.15,m.y,m.z-.6)))<0:y.normal_flip()
  b.verts.index_update();v=[round(k*1000) for p in b.verts for k in (p.co.x,p.co.z,-p.co.y)];ix=[q.index for y in b.faces for q in y.verts]
  assert len(b.verts)<65536 and max(map(abs,v))<32768,H.namn
  dl.append('"%d":["%s","%s"]'%(c,b64('h',v),b64('H',ix)));antal[H.namn]=antal.get(H.namn,0)+len(ix)//3
  me=bpy.data.meshes.new(H.namn);b.to_mesh(me);b.free();me.materials.append(material(c));o=bpy.data.objects.new('%s %06x'%(H.namn,c),me);o.location=((i%5)*18,-(i//5)*14,0);sc.collection.objects.link(o)
 rader.append('"%s":{%s}'%(H.namn,','.join(dl)))
UT=os.path.join(MAPP,'tegelgarden-data.js')
open(UT,'w',encoding='utf-8',newline='\n').write('// Oskar 0.245: stora stenen, lekgrejerna och basketkorgarna på Tegelvikens skolgård, byggda i Blender av bygg-tegelgarden.py. Ändra dem där, inte här. Ritas av tegelgarden.js.\n// Varje sak: färg: [punkter i mm (f, höjd, r) (Int16), index (Uint16)] i base64\nexport const GARD={'+',\n'.join(rader)+'}\n')
result={'trianglar':sum(antal.values()),'saker':antal,'bytes':os.path.getsize(UT)};print(result)
