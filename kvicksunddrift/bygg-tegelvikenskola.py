# Oskar 0.244: bygger Tegelvikens skola (tegellängorna) och panncentralen i Blender efter gatubilder och skriver tegelvikenskola-data.js.
# Kör i Blender (Scripting-fliken) eller: blender -b --python bygg-tegelvikenskola.py
# Längorna har samma mått som D.wings i karta.json (nummer 3-13). Mått i meter: f = längs längan, r = tvärs, h = höjd över marken.
import bpy,bmesh,base64,struct,os,math,ast
MAPP=globals().get('MAPP') or os.path.dirname(os.path.abspath(__file__))
_t=ast.parse(open(os.path.join(MAPP,'bygg-sodravillor.py'),encoding='utf-8').read())
_t.body=[n for n in _t.body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) or isinstance(n,ast.Assign) and 'VIT' in ast.dump(n.targets[0]) and 'GLAS' in ast.dump(n.targets[0])]
exec(compile(_t,'byggdelar','exec'))
HUS=[];SCEN='Tegelvikens skola';sc=bpy.data.scenes.get(SCEN) or bpy.data.scenes.new(SCEN)
for o in list(sc.objects):bpy.data.objects.remove(o)
TEG,TEGM,TAK,TAKM,PLAT,PLATM,KARM,SOC,JARN=0xb5674b,0x8d4a37,0xa3482f,0x8b3b28,0x5f7485,0x4c5f6e,0xe3e6df,0x8b8a86,0x24272a
def lada2(H,c,f0,f1,r0,r1,h0,h1):H.lada(c,(f0+f1)/2,(r0+r1)/2,(h0+h1)/2,f1-f0,r1-r0,h1-h0)
def skolfonster(H,sida,plan,m,ut,w=1.4,h=1.75,l=1.6):   # vit karm, delad ruta, plåtbleck och tegelvalv
 H.pa(sida,plan,m,h,w+.2,l+.2,ut,.06,KARM);H.pa(sida,plan,m,h,w,l,ut,.08,GLAS);H.pa(sida,plan,m,h,.08,l,ut,.11,KARM);H.pa(sida,plan,m,h+l*.24,w,.06,ut,.11,KARM)
 H.pa(sida,plan,m,h-l/2-.13,w+.3,.07,ut,.2,PLAT);H.pa(sida,plan,m,h+l/2+.2,w+.3,.2,ut,.035,TEGM)
def torn(H,f,r,h,b=1.7,l=2.3,ljus=False):   # ventilationstorn: tegel med svarta galler, eller plåt med ljusinsläpp
 H.lada(PLAT if ljus else 0x3a2c28,f,r,h+l/2-.6,b,b,l+1.2);H.lada(0xb9c1c6 if ljus else JARN,f,r,h+l+.05,b+.24,b+.24,.14)
 for s in ('f','r'):
  for u in (-1,1):
   p=(f if s=='f' else r)+u*b/2;m=r if s=='f' else f
   if ljus:H.pa(s,p,m,h+l*.62,b*.76,l*.5,u,.04,0xc9dbe0);H.pa(s,p,m,h+l*.62,.07,l*.5,u,.07,PLAT)
   else:
    for k in range(6):H.pa(s,p,m,h+.55+k*(l-.6)/6,b-.2,.09,u,.06,0x5a4a44)
def tak(H,D,A,Z,e,n):   # lertegel överst och en flackare plåtkant ut över fönstren
 s=(n-e)/D;b=D*.7;yb=e+s*(D-b);u=D+.85;yu=e-.22
 for k in (-1,1):
  H.fall(TAK,(k*b,yb),(0,n),'f',A,Z,.2);H.fall(PLAT,(k*u,yu),(k*(b+.1),yb-.02),'f',A,Z,.12)
  for i in range(int((Z-A)/.95)+1):
   f=A+.12+i*.95
   if f<Z:H.fall(PLATM,(k*u,yu+.12),(k*(b+.1),yb+.1),'f',f-.025,f+.025,.05)
  for i in range(1,6):q=b*i/6;H.fall(TAKM,(k*(q+.07),n-s*(q+.07)+.19),(k*q,n-s*q+.19),'f',A,Z,.045)
  H.lada(PLATM,(A+Z)/2,k*(u+.05),yu+.02,Z-A,.14,.13)
 H.lada(TAKM,(A+Z)/2,0,n+.2,Z-A,.36,.16)
def gavel(H,D,x,ut,e,n):   # gavelmur som går upp över taket, med plåt på krönet
 s=(n-e)/D;P=[(-D-.12,-1.6),(D+.12,-1.6),(D+.12,e+.28),(0,n+.42),(-D-.12,e+.28)];H.ext(TEG,P,'f',min(x,x-ut*.35),max(x,x-ut*.35))
 for k in (-1,1):H.fall(PLATM,(k*(D+.2),e+.24),(0,n+.42),'f',min(x+ut*.08,x-ut*.43),max(x+ut*.08,x-ut*.43),.1)
 H.pa('f',x,0,.2,2*D+.24,.5,ut,.05,SOC);H.pa('f',x,0,.62,2*D+.24,.14,ut,.03,TEGM);H.pa('f',x,0,e-.05,2*D+.2,.16,ut,.03,TEGM)
def langa(namn,w,d,e,rise,gavlar=(),utan=(),tornen=(),lanternin=None):   # utan = (sida, från, till) utan fönster
 H=hus(namn);L,D=w/2,d/2;n=e+rise;s=rise/D
 H.ext(TEG,[(-D,-1.6),(D,-1.6),(D,e+.05),(0,n-.02),(-D,e+.05)],'f',-L+.02,L-.02)
 tak(H,D,-L+(.3 if -1 in gavlar else -.2),L-(.3 if 1 in gavlar else -.2),e,n)
 for g in gavlar:gavel(H,D,g*L,g,e,n)
 for k in (-1,1):
  H.lada(SOC,0,k*D,-.6,w,.1,2.1)
  for h in (.62,e-.18):H.lada(TEGM,0,k*D,h,w,.07,.14)
  m=-L+1.5;i=0
  while m<L-1.2:   # fönstren sitter tre och tre
   if not any(a==k and p-.9<m<q+.9 for a,p,q in utan):skolfonster(H,'r',k*D,m,k)
   i+=1;m+=1.85 if i%3 else 2.9
  for f in (-L+.25,L-.25):H.lada(PLATM,f,k*(D+.1),e/2,.13,.13,e)
 for f,lj in tornen:torn(H,f,0,n-.15,ljus=lj)
 if lanternin:
  a,b=lanternin;m=(a+b)/2;l=b-a;H.lada(PLAT,m,0,n+.35,l,2.7,1.7);H.lada(PLATM,m,0,n+1.27,l+.5,3.2,.16)
  for k in (-1,1):
   for i in range(int(l/1.6)):H.pa('r',k*1.35,a+.8+i*l/int(l/1.6),n+.66,l/int(l/1.6)-.25,.75,k,.05,0x8ba5b2)
 return H,L,D,e,n
def rundfonster(H,sida,plan,m,h,R,ut):   # stort runt fönster med murad ring
 n=20
 for q,t,c in ((R+.34,.05,TEGM),(R+.08,.08,PLATM),(R,.1,GLAS)):H.ext(c,[(m+q*math.cos(i*math.tau/n),h+q*math.sin(i*math.tau/n)) for i in range(n)],sida,min(plan,plan+ut*t),max(plan,plan+ut*t))
 H.pa(sida,plan,m,h,.07,2*R,ut,.13,PLATM);H.pa(sida,plan,m,h,2*R,.07,ut,.13,PLATM)
def port(H,sida,plan,m,ut,w=1.1,c=0xd8cdb4):   # ljus ståldörr med ruta
 H.pa(sida,plan,m,1.12,w+.2,2.3,ut,.06,PLATM);H.pa(sida,plan,m,1.08,w,2.16,ut,.09,c);H.pa(sida,plan,m+w*.2,1.5,w*.25,.95,ut,.12,GLAS);H.pa(sida,plan,m-w*.36,1.05,.05,.3,ut,.15,JARN)
def skarmtak(H,sida,plan,a,b,ut,h=2.95,u=1.9):   # lutande plåttak på konsoler
 p,q=plan+ut*u,plan;H.fall(PLAT,(p,h-.5),(q,h+.18),'r' if sida=='f' else 'f',a,b,.1)
 for i in range(max(2,round((b-a)/2.4)+1)):
  x=a+.15+(b-a-.3)*i/max(1,round((b-a)/2.4));H.fall(PLATM,(plan+ut*(u-.2),h-.55),(plan,h-1.15),'r' if sida=='f' else 'f',x-.05,x+.05,.1)
def bank(H,f,r,axel='f',l=1.8):
 a=(l,.42) if axel=='f' else (.42,l);H.lada(0xa9773f,f,r,.46,*a,.07)
 for k in (-.38,.38):H.lada(JARN,f+(k*l if axel=='f' else 0),r+(0 if axel=='f' else k*l),.12,.08 if axel=='f' else .36,.36 if axel=='f' else .08,.68)
def glasport(H,sida,plan,m,ut,w=5,h=2.9):   # glasparti med dubbeldörr
 H.pa(sida,plan,m,h/2,w+.2,h+.1,ut,.08,KARM);n=round(w/1)
 for i in range(n):H.pa(sida,plan,m-w/2+w*(i+.5)/n,h/2,w/n-.12,h-.16,ut,.11,GLAS)
 H.pa(sida,plan,m,2.15,w,.1,ut,.14,KARM)
 for k in (-.18,.18):H.pa(sida,plan,m+k,1.05,.05,.5,ut,.18,0x9aa3a8)

# ------------------------------------------------ längorna (mått och nummer ur D.wings)
# 3: kaféhuset närmast entrén. Kaféets fasad på västra gaveln byggs i platser.js
H,L,D,e,n=langa('w3',43.9,20.2,4.32,3.8,(-1,1),((1,-3.4,3.4),(1,11,16)),((-14,False),(14,False)),(-9,9))
glasport(H,'r',D,0,1);skarmtak(H,'r',D,-3.6,3.6,1,3.55,2.2)
# 4: mittlängan
H,L,D,e,n=langa('w4',53.7,19.5,4.35,3.7,(),((1,-3.4,3.4),(-1,-3,3)),((-19,False),(19,False),(-15.5,True)),(-10,10))
glasport(H,'r',D,0,1);skarmtak(H,'r',D,-3.6,3.6,1,3.55,2.2);port(H,'r',-D,0,-1);skarmtak(H,'r',-D,-1.4,1.4,-1)
# 5: matsalen och köket: den breda tegelgaveln mot öster
H,L,D,e,n=langa('w5',28.7,19.83,5.1,3.28,(-1,1),((-1,-4,14),),((-6,False),(5,False),(8,False)),None)
for m,w in ((3,2.6),(8.5,1.1)):H.pa('r',-D,m,1.4,w+.24,2.9,-1,.06,PLATM);H.pa('r',-D,m,1.36,w,2.75,-1,.09,0x8d989f)
skarmtak(H,'r',-D,.8,10,-1,3.7,2.4);H.lada(SOC,5.4,-D-1.1,.2,9,2.2,.9)
for r in (-5,0,5):skolfonster(H,'f',L,r,1)
# 6 och 9: förbindelserna ner till de två klasshusen
for namn,w,d,e,rise in (('w6',23.3,9.35,3.96,2.18),('w9',29.3,9.57,3.96,2.13)):langa(namn,w,d,e,rise)
# 7 och 10: klasshusens breda längor med runda fönstret på gaveln
for namn,w,d,e,rise in (('w7',48.5,15.1,4.1,3.35),('w10',46.6,15.4,4.22,3.3)):
 H,L,D,e,n=langa(namn,w,d,e,rise,(-1,1),((1,-18,-14.5),(1,14.5,18)),((-17,False),(-13,True),(13,True),(17,False)))
 rundfonster(H,'f',-L,2.6,2.45,1.15,-1);rundfonster(H,'f',L,-4.4,2.45,1.15,1)
 for m in (-2.6,-.7):skolfonster(H,'f',-L,m-.6,-1)
 for m in (-.4,3.9):port(H,'f',L,m,1)
 skarmtak(H,'f',L,-1.6,5.2,1,3.15);bank(H,L+.6,1.75,'r',2.2)
 for m in (-16.2,16.2):port(H,'r',D,m,1);skarmtak(H,'r',D,m-1.5,m+1.5,1)
# 8 och 11: gavlarna mot skolgården, med klockan på hörnet, dörrar och bänkar mot öster (r-)
for namn,w,d,e,rise in (('w8',24.5,13.7,4.48,2.44),('w11',25,11.93,4.25,2.6)):
 H,L,D,e,n=langa(namn,w,d,e,rise,(1,),((-1,w/2-7.5,w/2),),((-3.5,False),(1.2,True),(6,False)))
 for m in (L-5.6,L-2):port(H,'r',-D,m,-1)
 skarmtak(H,'r',-D,L-7,L-.4,-1,3.2,2.1);bank(H,L-3.8,-D-.5)
 H.lada(PLATM,L-.1,-D-.55,3.75,.1,.9,.08)
 for k in (-1,1):
  for q,t,c in ((.5,.09,JARN),(.42,.11,0xf4f4ee)):H.ext(c,[(-D-1.1+q*math.cos(i*math.tau/16),3.75+q*math.sin(i*math.tau/16)) for i in range(16)],'f',min(L-.1,L-.1+k*t),max(L-.1,L-.1+k*t))
  H.lada(JARN,L-.1+k*.12,-D-1.1,3.88,.02,.05,.3);H.lada(JARN,L-.1+k*.12,-D-1.0,3.75,.02,.24,.05)
 for m in (-3.4,-1.5,1.5,3.4):skolfonster(H,'f',L,m,1)
# 12 och 13: östra klasshuset, två längor i kors
for namn,w,d,e,rise in (('w12',43.17,13.3,4.1,2.46),('w13',42.1,13.3,4.22,2.73)):
 H,L,D,e,n=langa(namn,w,d,e,rise,(-1,1),(),((-15,False),(-11.5,True),(11.5,True),(15,False)))
 for s in (-1,1):
  for m in (-2.9,2.9):skolfonster(H,'f',s*L,m,s)
  port(H,'f',s*L,0,s);skarmtak(H,'f',s*L,-1.3,1.3,s)

# röda kiosken på gården: betongfot, rött trä och svarta lameller (luftintaget)
H=hus('kiosk');H.lada(0xa9a7a0,0,0,0,3.3,3.3,.9);H.lada(0x8c2f2a,0,0,1.15,3.1,3.1,1.5);H.lada(JARN,0,0,2.75,2.9,2.9,1.8)
for k in range(6):H.lada(0x34302f,0,0,2.02+k*.29,3.36,3.36,.12)
H.lada(0x1d1e20,0,0,3.72,3.9,3.9,.14);H.pa('r',-1.55,.6,1.12,.95,1.4,-1,.04,0x7a2623)
for i in range(-5,6):
 for s in ('f','r'):
  for u in (-1,1):H.pa(s,u*1.55,i*.29,1.15,.03,1.5,u,.02,0x6f2320)
# panncentralen: rött plank, svart torn med lameller, låg svart byggnad och den vita skorstensmasten med stege
H=hus('panna');R=8
for s in ('f','r'):
 for u in (-1,1):
  H.pa(s,u*R,0,1.05,2*R,2.1,u,.1,0x8c2f2a);H.pa(s,u*R,0,2.15,2*R+.2,.08,u,.18,0x6f2320)
  for i in range(-15,16):H.pa(s,u*R,i*.52,1.05,.05,2.1,u,.14,0x7a2623)
lada2(H,JARN,-3,1.8,-5.4,-.6,-.5,9.4);lada2(H,0x3a3b3d,-3.2,2,-5.6,-.4,9.4,9.6)
for k in range(9):lada2(H,0x35373a,-3.08,1.88,-5.48,-.52,5.6+k*.4,5.75+k*.4)
lada2(H,0x3c3a3a,-5.5,5,-.6,5,-.5,3.3);lada2(H,JARN,-5.8,5.3,-.9,5.3,3.3,3.5);H.pa('r',5,-2,1.2,2.4,2.4,1,.06,0x6b7075)
def ror(H,c,f,r,q,h0,h1,n=12):
 P=[(f+q*math.cos(i*math.tau/n),r+q*math.sin(i*math.tau/n)) for i in range(n)]
 H.yta(c,*[(a,b,h1) for a,b in P])
 for i in range(n):a,b=P[i],P[(i+1)%n];H.yta(c,(*a,h0),(*b,h0),(*b,h1),(*a,h1))
ror(H,0xecebe6,4.6,-3.6,.62,0,22);ror(H,0xc9c7c0,4.6,-3.6,.66,21.4,22.1)
for a,b in ((3.1,-4.1),(3.1,-3.1),(3.7,-3.6)):H.lada(0x8f979b,a,b,11.2,.09,.09,22.4)
for k in range(28):H.lada(0x8f979b,3.1,-3.6,.6+k*.8,.05,1,.05);H.lada(0x8f979b,3.4,-3.6,.6+k*.8,.6,.05,.05)
H.lada(0x8f979b,3.9,-3.6,21,2.6,2.2,.08)
for u in (-1,1):H.lada(0x8f979b,3.9,-3.6+u*1.1,22,2.6,.05,.06);H.lada(0x8f979b,3.9+u*1.3,-3.6,22,.05,2.2,.06)

# ------------------------------------------------ skriv filen
b64=lambda t,v:base64.b64encode(struct.pack('<%d%s'%(len(v),t),*v)).decode()
rader,antal=[],{}
for i,H in enumerate(HUS):
 dl=[]
 for c,b in H.del_.items():
  bmesh.ops.remove_doubles(b,verts=b.verts,dist=.0005);bmesh.ops.recalc_face_normals(b,faces=b.faces);bmesh.ops.triangulate(b,faces=b.faces)
  b.verts.index_update();v=[round(k*1000) for p in b.verts for k in (p.co.x,p.co.z,-p.co.y)];ix=[q.index for f in b.faces for q in f.verts]
  assert len(b.verts)<65536 and max(map(abs,v))<32768,H.namn
  dl.append('"%d":["%s","%s"]'%(c,b64('h',v),b64('H',ix)));antal[H.namn]=antal.get(H.namn,0)+len(ix)//3
  me=bpy.data.meshes.new(H.namn);b.to_mesh(me);b.free();me.materials.append(material(c));o=bpy.data.objects.new('%s %06x'%(H.namn,c),me);o.location=((i%4)*62,-(i//4)*36,0);sc.collection.objects.link(o)
 rader.append('"%s":{%s}'%(H.namn,','.join(dl)))
UT=os.path.join(MAPP,'tegelvikenskola-data.js')
open(UT,'w',encoding='utf-8',newline='\n').write('// Oskar 0.244: Tegelvikens skola och panncentralen, byggda i Blender av bygg-tegelvikenskola.py. Ändra dem där, inte här. Ritas av tegelvikenskola.js.\n// Varje del: färg: [punkter i mm (f, höjd, r) (Int16), index (Uint16)] i base64\nexport const SKOLA={'+',\n'.join(rader)+'}\n')
result={'trianglar':sum(antal.values()),'delar':antal,'bytes':os.path.getsize(UT)};print(result)
