# Oskar 0.237: bygger husen längs Södra Kvicksundsvägen i Blender efter gatubilder och skriver sodravillor-data.js.
# Kör i Blender (Scripting-fliken) eller: blender -b --python bygg-sodravillor.py
# Mått i meter: f = längs huset, r = tvärs huset, h = höjd över golvet. I Blender är X=f, Y=-r, Z=h.
import bpy,bmesh,base64,struct,os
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
result={'trianglar':antal,'bytes':os.path.getsize(UT)}
