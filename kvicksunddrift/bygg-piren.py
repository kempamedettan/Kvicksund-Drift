# Oskar 0.280: bygger de nya sakerna runt ICA och bron i Blender och skriver piren-saker.bin (läses av piren.js, bara Grafik Hög).
# Kör i Blender (Scripting-fliken) eller: blender -b --python bygg-piren.py -- <mapp med Poly Haven-modeller>
# Mått i meter: f = längs saken, r = tvärs, h = uppåt, samma som i spelet. Piren ligger i kartans mått (f = x-45, r = z+243, h = höjden).
# Från Poly Haven (CC0): lifebuoy och namaqualand_boulder_04. Allt annat är byggt här. UV ligger i meter, bilderna väljs i piren.js.
import bpy,bmesh,struct,json,os,sys,math,random
from mathutils import Vector as V,Matrix as M,Euler,noise
MAPP=globals().get('MAPP') or os.path.dirname(os.path.abspath(__file__))
PH=globals().get('PH') or (sys.argv[sys.argv.index('--')+1] if '--' in sys.argv else '')
pi,sin,cos,tau=math.pi,math.sin,math.cos,math.tau
SCEN='Runt ICA';sc=bpy.data.scenes.get(SCEN) or bpy.data.scenes.new(SCEN)
for o in list(sc.objects):bpy.data.objects.remove(o)
if bpy.context.window:bpy.context.window.scene=sc
SAKER={};nu=None;ram=M()
R=random.Random(280)
def lin(c):return [((x/12.92) if x<=.04045 else ((x+.055)/1.055)**2.4) for x in ((c>>16&255)/255,(c>>8&255)/255,(c&255)/255)]
def sak(n):
 global nu,ram;nu=SAKER[n]={};ram=M()
def ram_(X,Z,a,h=0):   # en egen vinkel inne i saken
 global ram;ram=M.Translation((X,-Z,h))@M.Rotation(-a,4,'Z')
def hog(yta):
 if yta not in nu:
  b=bmesh.new();b.loops.layers.uv.new('uv');b.loops.layers.float_color.new('col');nu[yta]=b
 return nu[yta]
def P(f,r,h):return V((f,-r,h))
def lagg(yta,b,c,m=M(),s=1.0,slump=.06,uvf=None):
 """flyttar en färdig del till högen. uvf(punkt, normal) ger bildens plats i meter"""
 h=hog(yta);uv,co=h.loops.layers.uv['uv'],h.loops.layers.float_color['col'];ku=b.loops.layers.uv.active;kc=b.loops.layers.float_color.active
 k=1+R.uniform(-slump,slump);C=[x*k for x in lin(c)];o=(R.random()*7,R.random()*7);W=ram@m;b.normal_update();nya={}
 for v in b.verts:nya[v]=h.verts.new(W@v.co)
 for f in b.faces:
  try:g=h.faces.new([nya[v] for v in f.verts])
  except ValueError:continue
  g.smooth=f.smooth
  for l,q in zip(f.loops,g.loops):
   if ku:q[uv].uv=l[ku].uv
   else:u=(uvf or lada_uv)(l.vert.co,f.normal);q[uv].uv=(u[0]/s+o[0],u[1]/s+o[1])
   d=l[kc] if kc else (1,1,1,1);q[co]=(C[0]*d[0],C[1]*d[1],C[2]*d[2],1)
 b.free()
def lada_uv(p,n):
 a=[abs(x) for x in n]
 return (p.x,p.y) if a[2]>=max(a[0],a[1]) else (p.x,p.z) if a[1]>=a[0] else (p.y,p.z)
def fiber(L,W,H):   # ådringen längs den längsta sidan
 i=max(range(3),key=lambda k:(L,W,H)[k]);j=[k for k in range(3) if k!=i]
 def f(p,n):
  k=j[1] if abs(n[j[0]])>abs(n[j[1]]) else j[0]
  return (p[k],p[i]) if abs(n[i])<.8 else (p[j[0]],p[j[1]])
 return f
S_={'tra':1.1,'panel':2.7,'betong':2.2,'golv':3.0,'tak':2.4,'lack':1.4,'rost':1.2,'gummi':1,'glas':1,'slat':1,'duk':1,'ljus':1}
def lada(yta,c,f,r,h,L,D,H,rot=(0,0,0),b=.008,seg=1,slump=.06):
 q=bmesh.new();bmesh.ops.create_cube(q,size=1);bmesh.ops.scale(q,vec=(L,D,H),verts=q.verts)
 b=min(b,min(L,D,H)*.3)
 if b>.0015:
  bmesh.ops.bevel(q,geom=list(q.edges),offset=b,segments=seg,profile=.6,affect='EDGES')
 lagg(yta,q,c,M.Translation(P(f,r,h))@Euler(rot,'XYZ').to_matrix().to_4x4(),S_[yta],slump,fiber(L,D,H) if yta=='tra' else None)
def ror(yta,c,p,q,R0,n=10,R1=None,slump=.03,lock=True):
 p,q=P(*p),P(*q);d=q-p;b=bmesh.new();bmesh.ops.create_cone(b,cap_ends=lock,segments=n,radius1=R0,radius2=R0 if R1 is None else R1,depth=d.length)
 for f in b.faces:f.smooth=len(f.verts)==4
 L=d.length
 lagg(yta,b,c,M.Translation((p+q)/2)@d.to_track_quat('Z','Y').to_matrix().to_4x4(),S_[yta],slump,lambda v,m:(math.atan2(v.y,v.x)*max(R0,.03),v.z) if abs(m.z)<.9 else (v.x,v.y))
def bana(yta,c,pt,R0,n=8,sluten=False,slump=.03):
 pt=[P(*p) for p in pt];N=len(pt);b=bmesh.new();ring=[];up=None
 for i,p in enumerate(pt):
  t=((pt[(i+1)%N] if sluten or i<N-1 else p)-(pt[i-1] if sluten or i else p)).normalized()
  if up is None:up=t.orthogonal().normalized()
  up=(up-t*up.dot(t)).normalized();w=t.cross(up);ring.append([b.verts.new(p+(up*cos(k*tau/n)+w*sin(k*tau/n))*R0) for k in range(n)])
 for i in range(N if sluten else N-1):
  A,B=ring[i],ring[(i+1)%N]
  if sluten and i==N-1:
   j0=min(range(n),key=lambda j:(B[j].co-A[0].co).length);B=B[j0:]+B[:j0]
  for k in range(n):b.faces.new((A[k],A[(k+1)%n],B[(k+1)%n],B[k])).smooth=True
 if not sluten:b.faces.new(ring[0][::-1]);b.faces.new(ring[-1])
 lagg(yta,b,c,M(),S_[yta],slump)
def svarv(yta,c,prof,mitt,axel=(0,1,0),n=24,slump=.02):
 """en profil [(radie, läge längs axeln)] som snurras runt. axel i f,r,h"""
 b=bmesh.new();ring=[[b.verts.new((q*cos(k*tau/n),q*sin(k*tau/n),z)) for k in range(n)] if q>1e-4 else [b.verts.new((0,0,z))] for q,z in prof]
 for A,B in zip(ring,ring[1:]):
  for k in range(n):
   j=(k+1)%n;f=[A[k%len(A)],A[j%len(A)],B[j%len(B)],B[k%len(B)]];f=list(dict.fromkeys(f))
   if len(f)>2:b.faces.new(f).smooth=True
 bmesh.ops.recalc_face_normals(b,faces=b.faces);d=P(*axel)
 lagg(yta,b,c,M.Translation(P(*mitt))@d.to_track_quat('Z','Y').to_matrix().to_4x4(),S_[yta],slump)
def yta4(yta,c,*p,uv=None):
 b=bmesh.new();b.faces.new([b.verts.new(P(*q)) for q in p]);lagg(yta,b,c,M(),S_[yta],0,uv)
def brada(c,f,r,h,L,W,T,rot=(0,0,0),brott=(0,0),sag=0,skev=0,yta='tra'):
 """en bräda med lite böj, sprickor i ändarna och avbrutna, flisiga ändar (brott = hur lång flisan är i f- och f+)"""
 N=max(3,int(L/.45)) if L>.5 else 2;K=9 if max(brott)>0 else 4;b=bmesh.new();fr=R.random()*50;ov=[];un=[];kc=b.loops.layers.float_color.new('k');mork={}
 e0=[R.random()**1.6*brott[0]+(R.uniform(0,.012)) for _ in range(K+1)];e1=[R.random()**1.6*brott[1]+(R.uniform(0,.012)) for _ in range(K+1)]
 for i in range(N+1):
  t=i/N;A=[];B=[]
  for j in range(K+1):
   s=j/K-.5;x=(-L/2+e0[j])*(1-t)+(L/2-e1[j])*t;kant=abs(s)>.49;y=s*W;z=-sag*4*t*(1-t)+skev*(t-.5)*s*W+noise.noise(V((x*1.3,s*2,fr)))*.006
   tj=T*(1-.75*(i==0 and brott[0]>0 or i==N and brott[1]>0)*R.random())
   a=b.verts.new((x,y*(1 if not kant else 1-.012/max(W,.05)),z+tj/2));u=b.verts.new((x,y*(1 if not kant else 1-.012/max(W,.05)),z-tj/2));A.append(a);B.append(u)
   q=1-.35*(1-min(1,min(t,1-t)*L/.25))*.7+noise.noise(V((x*2.1,s*4,fr+9)))*.18;mork[a]=mork[u]=q
  ov.append(A);un.append(B)
 for i in range(N):
  for j in range(K):b.faces.new((ov[i][j],ov[i+1][j],ov[i+1][j+1],ov[i][j+1]));b.faces.new((un[i][j],un[i][j+1],un[i+1][j+1],un[i+1][j]))
  for j,v in ((0,1),(K,-1)):
   m0,m1=b.verts.new(((ov[i][j].co+un[i][j].co)/2)-V((0,v*.012,0))),b.verts.new(((ov[i+1][j].co+un[i+1][j].co)/2)-V((0,v*.012,0)));mork[m0]=mork[m1]=.8
   for q in ((ov[i][j],m0,m1,ov[i+1][j]),(m0,un[i][j],un[i+1][j],m1)):b.faces.new(q if v>0 else q[::-1])
 for j in range(K):b.faces.new((ov[0][j],ov[0][j+1],un[0][j+1],un[0][j]));b.faces.new((ov[N][j],un[N][j],un[N][j+1],ov[N][j+1]))
 bmesh.ops.recalc_face_normals(b,faces=b.faces)
 for g in b.faces:
  for l in g.loops:m=mork[l.vert];l[kc]=(m,m,m,1)
 lagg(yta,b,c,M.Translation(P(f,r,h))@Euler(rot,'XYZ').to_matrix().to_4x4(),S_[yta],.09,fiber(L,W,T))
def bult(f,r,h,q=.012,axel=(0,0,1),c=0x8b8f90,yta='slat'):svarv(yta,c,[(0,q*.75),(q*.7,q*.6),(q,q*.1),(q,-q*.3)],(f,r,h),axel,6)
def lin2(a,b,t):return a+(b-a)*t

# ================================================================ BORDET: picknickbord 1,8 m, samma mått som det gamla
WOOD=[0x9a7452,0x8f6b4b,0xa27b57,0x94704f,0x9d7753]
def bord():
 for i in range(5):brada(WOOD[i],0,-.32+i*.16,.742,1.82,.148,.036,sag=R.uniform(0,.004))
 for s in(-1,1):
  for i in range(2):brada(WOOD[(i+s)%5],0,s*(.605+i*.15),.448,1.82,.14,.036,sag=R.uniform(0,.004))
 for f in(-.62,.62):
  lada('tra',0x7a5a3f,f,0,.695,.045,.78,.07);lada('tra',0x7a5a3f,f,0,.395,.045,1.62,.075)
  for s in(-1,1):
   d=.36;L=math.hypot(d,.72);lada('tra',0x745539,f+.046,s*.47,.355,.045,.095,L+.06,(-s*math.atan2(d,.72),0,0))
   for h,r in((.695,s*.31),(.395,s*.45)):ror('slat',0x7f8486,(f+.06,r,h),(f+.078,r,h),.013,6)
   for i in range(2):
    for k in(-.035,.035):bult(f,s*(.605+i*.15)+k,.468,.006)
  for i in range(5):
   for k in(-.04,.04):bult(f,-.32+i*.16+k,.761,.006)
  lada('tra',0x745539,f*.55,0,.55,.52,.07,.045,(0,math.copysign(.62,f),0))
sak('bord');bord()

# ================================================================ PIREN: betongen, räcket, hoppet, det trasiga bordet, lampan
sak('piren');KY=2.7;X0,Z0=45,-243
HP=[(33.5,-238.4),(40.4,-245.6),(52,-250.4),(57.2,-241),(48,-236.2)];HL=[(x-X0,z-Z0) for x,z in HP]
def inne(x,y,pol,m=0):
 b=False
 for (u,v),(s,t) in zip(pol,pol[1:]+pol[:1]):
  if (v>y)!=(t>y) and x<(s-u)*(y-v)/(t-v)+u:b=not b
 return b
def kant(x,y,pol):
 m=9
 for (u,v),(s,t) in zip(pol,pol[1:]+pol[:1]):
  l=(s-u)**2+(t-v)**2;k=max(0,min(1,((x-u)*(s-u)+(y-v)*(t-v))/l));m=min(m,math.hypot(x-u-(s-u)*k,y-v-(t-v)*k))
 return m
b=bmesh.new();b.faces.new([b.verts.new(P(f,r,KY)) for f,r in HL])
for ax,steg in((V((1,0,0)),.55),(V((0,1,0)),.55)):
 q=-14
 while q<14:bmesh.ops.bisect_plane(b,geom=list(b.verts)+list(b.edges)+list(b.faces),plane_co=ax*q,plane_no=ax);q+=steg
kc=b.loops.layers.float_color.new('k');bmesh.ops.recalc_face_normals(b,faces=b.faces)
def fl(x,y):   # fläckar, smuts vid kanten och fukt
 e=kant(x,-y,HL);n=noise.noise(V((x*.35,y*.35,3)))*.22+noise.noise(V((x*1.3,y*1.3,8)))*.12
 return max(.45,1+n-.38*math.exp(-e*1.6))
for f in b.faces:
 if f.normal.z<0:f.normal_flip()
 for l in f.loops:m=fl(l.vert.co.x,l.vert.co.y);l[kc]=(m,m*.995,m*.97,1)
lagg('golv',b,0xb6b2a8,M(),S_['golv'],0)
def fog(a,b_):   # en gjutfog i betongen
 d=(V(b_)-V(a)).normalized();n=V((-d.y,d.x))*.012;yta4('slat',0x5b5953,(a[0]-n.x,a[1]-n.y,KY+.003),(b_[0]-n.x,b_[1]-n.y,KY+.003),(b_[0]+n.x,b_[1]+n.y,KY+.003),(a[0]+n.x,a[1]+n.y,KY+.003))
for t in(.27,.52,.77):
 a=(lin2(HL[0][0],HL[2][0],t),);p=V(HL[0]).lerp(V(HL[2]),t);q=V(HL[4]).lerp(V(HL[3]),t)*.999
 # från räcket till landsidan, rakt över plattan
 d=(q-p).normalized();s=p.copy()
 while inne(s.x-d.x*.1,s.y-d.y*.1,HL):s=s-d*.1
 e=q.copy()
 while inne(e.x+d.x*.1,e.y+d.y*.1,HL):e=e+d*.1
 fog(tuple(s),tuple(e))
fog(tuple(V(HL[0]).lerp(V(HL[4]),.45)),tuple(V(HL[2]).lerp(V(HL[3]),.5)))
for i in range(5):   # sidorna: ljusa uppe, gröna och mörka vid vattnet
 a,c=V(HL[i]),V(HL[(i+1)%5]);L=(c-a).length;n=max(1,int(L/1.1));nv=[(-.3,.28,.30,.22),(.12,.34,.38,.25),(.4,.55,.58,.44),(.75,.82,.82,.76),(1.6,.98,.97,.93),(KY,1.02,1.01,.97)]
 b=bmesh.new();kc=b.loops.layers.float_color.new('k');G=[[b.verts.new(P(*a.lerp(c,k/n),h)) for h,*_ in nv] for k in range(n+1)];fv={v:(nv[j],k) for k,g in enumerate(G) for j,v in enumerate(g)}
 for k in range(n):
  for j in range(len(nv)-1):b.faces.new((G[k][j],G[k+1][j],G[k+1][j+1],G[k][j+1]))
 for f in b.faces:
  for l in f.loops:
   (h,*k3),q=fv[l.vert];z=1+noise.noise(l.vert.co*.9)*.25+(noise.noise(V((q*2.3,i,0)))*.2 if h>.5 else 0);l[kc]=(k3[0]*z,k3[1]*z,k3[2]*z,1)
 d=(c-a).normalized();bmesh.ops.recalc_face_normals(b,faces=b.faces);ut=V((d.y,-(-d.x)));m=(a+c)/2;w=V((d.y,-d.x))
 if inne(m.x+w.x*.2,m.y+w.y*.2,HL):w=-w
 if b.faces[:][0].normal.dot(V((w.x,-w.y,0)))<0:
  for f in b.faces:f.normal_flip()
 lagg('betong',b,0xb3aea3,M(),S_['betong'],0,lambda p,nn,d=d:(p.x*d.x-p.y*d.y,p.z))
BLA=0x2c78c8
for i in range(3):   # kantbalken och det blå räcket, ett fack i taget
 a,c=HL[i],HL[i+1];an=math.atan2(c[1]-a[1],c[0]-a[0]);L=math.hypot(c[0]-a[0],c[1]-a[1]);ram_(a[0],a[1],an)
 n=round(L/2.4)
 for k in range(n):lada('betong',0xc6c2b7,(k+.5)*L/n,.13,KY+.085,L/n-.012,.32,.17,b=.022,seg=2,slump=.05)
 n=round(L/1.5);w=L/n
 for k in range(n+1):
  f=min(max(k*w,.06),L-.06);lada('lack',BLA,f,.28,KY+.75,.07,.07,1.16,b=.01);lada('lack',BLA,f,.28,KY+.176,.17,.17,.014,b=.003);svarv('lack',BLA,[(0,.03),(.03,.022),(.044,0),(.044,-.01)],(f,.28,KY+1.335),(0,0,1),10)
  for x in(-.06,.06):
   for y in(-.06,.06):bult(f+x,.28+y,KY+.185,.011)
 for k in range(n):
  f0,f1=k*w,(k+1)*w;m=(f0+f1)/2
  for h,q in((1.24,.026),(.34,.017)):ror('lack',BLA,(f0,.28,KY+h),(f1,.28,KY+h),q,10)
  q=round((w-.07)/.115)
  for j in range(1,q):x=f0+w*j/q;ror('lack',BLA,(x,.28,KY+.34),(x,.28,KY+1.23),.0095,6,lock=False)
# hoppet: det trasiga bordet som ligger lutat mot räcket. Samma skiva och samma mått som i piren() i platser.js
th,ln,rise,wd=-1.96,5.4,1.75,3.97;ram_(46.2-X0,-248-Z0,th);ang=math.atan2(rise,ln);sl=lambda f:KY+rise*(ln+f)/ln;Ls=math.hypot(ln,rise)
RW=[0xa27a57,0x94704f,0xab835f,0x9a7552,0xa67e5b,0x8d694a]
for k in range(7):
 r=-wd/2+.29+k*.565;cut=(0,.35,0,.1,.7,.05,.25)[k];l=Ls-cut;f=-ln/2+cut/2*cos(ang)
 brada(RW[k%6],f,r,sl(f)-.052,l,.535,.085,(0,-ang,0),brott=(.32 if cut>.2 else .07,.03),sag=.018,skev=R.uniform(-.02,.02))
 for g in(-.7,-2.7,-4.4):
  for q in(-.17,.17):bult(g,r+q,sl(g)+.0,.012,(-sin(ang),0,cos(ang)),0x6d6a64,'rost')
for f in(-.7,-2.7,-4.4):brada(0x7a5a3f,f,0,sl(f)-.155,wd-.1,.15,.11,(0,-ang,0)if False else (0,0,pi/2),brott=(.04,.05))
for r in(-1.25,1.25):
 lada('tra',0x745539,-.75,r,KY+.66,.13,.13,1.32,(0,.12,0),.012);lada('tra',0x745539,-1.7,r,KY+.5,.12,.12,1.05,(0,-.5,0),.012);ror('slat',0x7f8486,(-1.1,r-.09,KY+.75),(-1.1,r+.09,KY+.75),.02,8)
lada('tra',0x745539,-1.1,0,KY+.45,.09,wd-.5,.12,b=.012);brada(0x745539,-3.1,1.2,KY+.09,1.3,.12,.1,(0,-.05,-.5),brott=(.02,.2))
brada(0x94704f,-2.6,-2.35,KY+.2,3.6,.36,.06,(0,-.05,-.12),brott=(.03,.3),sag=.02);lada('tra',0x745539,-4.1,-2.5,KY+.09,.1,.34,.18)
for f,r,l,w,v in((-6,1.4,.7,.12,.7),(-5.9,-.9,.45,.1,-.5),(-6.4,.3,.3,.08,1.2),(-5.6,.7,.25,.05,2.1),(-5.75,-1.6,.34,.07,.2),(-6.2,-.4,.18,.04,-1.1),(-5.5,1.9,.5,.06,-.2)):brada(0xb08a64,f,r,KY+.025,l,w,.03,(0,0,-v),brott=(.12*l,.25*l))
# det andra trasiga bordet: avbrutet på mitten, ena halvan ligger på sidan
ram_(41.5-X0,-241.3-Z0,.6,KY)
for i in range(5):brada(WOOD[i],-.45,-.32+i*.16,.55-abs(i-2)*.004,.92,.148,.036,(0,.55,0),brott=(0,.22))
for i in range(2):brada(WOOD[i],-.45,.61+i*.15,.30,.92,.14,.036,(0,.3,0),brott=(0,.18))
lada('tra',0x7a5a3f,-.74,0,.56,.045,.78,.07);lada('tra',0x7a5a3f,-.74,.1,.36,.045,1.4,.07)
for s in(-1,1):lada('tra',0x745539,-.79,s*.4,.32,.045,.095,.74,(-s*.46,0,0))
for i in range(5):brada(WOOD[i],.75,.2+(i-2)*.02,.10+i*.16,.92,.148,.036,(pi/2-.12,0,0),brott=(.24,0))
for i in range(2):brada(WOOD[i+2],.8,-.55-i*.17,.03,.9,.14,.036,(0,0,.1*i),brott=(.15,0))
lada('tra',0x745539,1.2,.32,.42,.045,.08,.8,(.12,0,0));lada('tra',0x745539,1.24,-.1,.3,.045,.8,.08,(.5,0,0))
for f,r,l,v in((.15,.1,.42,.4),(.3,-.2,.3,-.6),(.05,-.45,.2,1.3),(.1,.5,.25,2.2),(-.1,.3,.16,.1)):brada(0xb08a64,f,r,.02,l,.06,.022,(0,0,v),brott=(.06,.1))
# lyktstolpen: fot med bultar, konisk stolpe och en lykta med glas
ram_(53.6-X0,-246.2-Z0,.4,KY);SV=0x2f3438
lada('lack',SV,0,0,.012,.34,.34,.024,b=.006)
for x in(-.12,.12):
 for y in(-.12,.12):bult(x,y,.03,.018)
svarv('lack',SV,[(.115,.02),(.115,.5),(.1,.54),(.075,.6),(.062,.66),(.045,3.72),(.07,3.75),(.07,3.8),(.1,3.84)],(0,0,0),(0,0,1),16)
svarv('ljus',0xfff1c0,[(.09,3.85),(.13,3.95),(.15,4.12),(0,4.12)],(0,0,0),(0,0,1),16)
svarv('lack',SV,[(0,4.27),(.05,4.25),(.12,4.2),(.27,4.12),(.28,4.1),(.16,4.11)],(0,0,0),(0,0,1),20)
for k in range(4):v=k*pi/2+.4;ror('lack',SV,(.1*cos(v),.1*sin(v),3.84),(.17*cos(v),.17*sin(v),4.13),.008,6)

# ================================================================ VINSCHEN: bockarna, trumman (snurrar) och en kedjelänk
sak('vinsch');J,RO,TR=0x565d5f,0x8a4a32,0x7a5f42
for k in(-1,1):
 lada('tra',TR,-.05,k*.52,.07,1.75,.17,.14,b=.014)
 for s,f in((-1,-.35),(1,.28)):
  lada('tra',TR,f,k*.52,.62,.15,.12,1.2,(0,-s*.32,0),.014)
  for h in(.2,1.02):ror('rost',J,(f-s*-.0+(.62-h)*s*.33*1,k*.45,h),(f+(.62-h)*s*.33,k*.6,h),.02,8)
 lada('rost',J,-.03,k*.52,.99,.3,.16,.1,b=.012);svarv('rost',J,[(.0,.05),(.05,.05),(.05,.09),(.1,.09),(.11,.06),(.11,-.06),(.1,-.09),(0,-.09)],(0,k*.54,1.02),(0,1,0),18)
 lada('rost',J,-.05,k*.44,.145,1.7,.012,.05,b=.003)
 svarv('rost',RO,[(.05,-.025),(.36,-.025),(.375,-.04),(.405,-.04),(.41,0),(.405,.04),(.375,.04),(.36,.025),(.05,.025)],(0,k*.4,1.02),(0,1,0),32)
 for i in range(6):v=i*tau/6;bult(.2*cos(v),k*.43,1.02+.2*sin(v),.018,(0,k,0),0x6d5a4c,'rost')
lada('tra',TR,-.62,0,.16,.14,1.2,.12,b=.012);lada('tra',TR,.55,0,.16,.14,1.2,.12,b=.012)
ror('rost',J,(0,-.78,1.02),(0,.78,1.02),.045,14)
g=30;b=bmesh.new()   # kugghjulet
ut=[]
for i in range(g*4):
 v=i*tau/(g*4);q=.505 if i%4 in(1,2) else .455;ut.append((q*cos(v),q*sin(v)))
for z in(-.03,.03):
 pass
A=[b.verts.new((x,y,-.03)) for x,y in ut];B=[b.verts.new((x,y,.03)) for x,y in ut];C=[b.verts.new((.4*cos(i*tau/len(ut)),.4*sin(i*tau/len(ut)),-.03)) for i in range(len(ut))];D=[b.verts.new((v.co.x,v.co.y,.03)) for v in C];N=len(ut)
for i in range(N):
 j=(i+1)%N;b.faces.new((A[i],A[j],B[j],B[i]));b.faces.new((D[i],D[j],C[j],C[i]));b.faces.new((B[i],B[j],D[j],D[i]));b.faces.new((C[i],C[j],A[j],A[i]))
bmesh.ops.recalc_face_normals(b,faces=b.faces);lagg('rost',b,J,M.Translation(P(0,.62,1.02))@M.Rotation(pi/2,4,'X'),S_['rost'],.02)
for i in range(6):v=i*tau/6;ror('rost',J,(.04*cos(v),.62,1.02+.04*sin(v)),(.41*cos(v),.62,1.02+.41*sin(v)),.026,8,.02)
svarv('rost',J,[(0,.06),(.08,.06),(.09,.04),(.09,-.05),(0,-.05)],(0,.62,1.02),(0,1,0),18)
sak('trumma');svarv('rost',RO,[(.23,-.37),(.23,.37)],(0,0,0),(0,1,0),28)
w=[]   # vajern, varv efter varv
for i in range(9*20+1):v=i*tau/20;w.append((.262*cos(v),-.33+.66*i/180,.262*sin(v)))
bana('rost',0x8c9294,w,.034,7);lada('rost',J,.26,-.86,0,.54,.055,.04,b=.01);ror('tra',TR,(.5,-.88,0),(.5,-1.12,0),.034,14,.028);svarv('rost',J,[(0,.02),(.06,.02),(.06,-.05),(0,-.05)],(0,-.86,0),(0,1,0),14)
sak('lank')   # en riktig länk: två raka sidor och två bågar. Längs x, som torusen i sixtenplatser.js
l=[];a_,b_=.036,.05
for i in range(20):v=i*tau/20;l.append((b_*cos(v)+(a_ if cos(v)>1e-6 else -a_ if cos(v)<-1e-6 else 0),0,b_*sin(v)))
bana('rost',0x8b8480,l,.0165,8,True)

# ================================================================ VITA HUSET vid piren: 6,2 × 4,1 m
sak('hus');L,W,wall,pt,ov=6.2,4.1,2.55,.52,.35;VIT,SVT,BL=0xf0eee7,0x33373a,0x23272a;top=.27+wall;rise=W/2*math.tan(pt)
lada('betong',0xa19d94,0,0,-.05,L+.1,W+.1,.66,b=.02,slump=0)
def vaggbit(p0,p1,h0,h1,ut,c=VIT,topp=None):   # panelvägg mellan två punkter, mörkare nere vid sockeln
 a,b2=V(p0),V(p1);L_=(b2-a).length;d=(b2-a)/L_;b=bmesh.new();kc=b.loops.layers.float_color.new('k');nx=max(1,int(L_/.7));T_=topp or (lambda t:h1);G=[]
 for i in range(nx+1):
  t=i/nx;H=T_(t);hs=[h0,h0+.22,h0+.7,max(h0+.75,H-.35),H] if H-h0>1.1 else [h0+(H-h0)*q for q in(0,.25,.5,.75,1)];G.append([(b.verts.new(P(*a.lerp(b2,t),h)),q) for h,q in zip(hs,(.68,.86,1,1,.8))])
 ko={v:q for g in G for v,q in g}
 for i in range(nx):
  for j in range(4):b.faces.new([G[i][j][0],G[i+1][j][0],G[i+1][j+1][0],G[i][j+1][0]])
 b.normal_update()
 for f in list(b.faces):
  if f.normal.dot(P(*ut,0))<0:f.normal_flip()
  for l in f.loops:q=ko[l.vert]*(1+noise.noise(l.vert.co*1.7)*.07);l[kc]=(q,q*.995,q*.98,1)
 lagg('panel',b,c,M(),S_['panel'],0,lambda p,n:(p.x*d.x-p.y*d.y,p.z))
hL,hW=L/2,W/2
vaggbit((-hL,hW),(-.45,hW),.27,top,(0,1));vaggbit((1.35,hW),(hL,hW),.27,top,(0,1));vaggbit((-.45,hW),(1.35,hW),2.43,top,(0,1))
vaggbit((-hL,-hW),(hL,-hW),.27,top,(0,-1))
for s in(-1,1):
 vaggbit((s*hL,-hW),(s*hL,0),.27,top,(s,0),topp=lambda t:top+rise*t);vaggbit((s*hL,0),(s*hL,hW),.27,top,(s,0),topp=lambda t:top+rise*(1-t))
 for r in(-1,1):   # knutbrädorna
  lada('panel',0xffffff,s*(hL+.012),r*(hW-.06),.27+wall/2,.03,.14,wall,slump=0);lada('panel',0xffffff,s*(hL-.06),r*(hW+.012),.27+wall/2,.14,.03,wall,slump=0)
 # vindskivor och ventil med lameller
 for r in(-1,1):
  l=(hW+ov)/cos(pt);lada('panel',0xf6f4ee,s*(hL+.27),r*(hW+ov)/2,top+rise-(hW+ov)/2*math.tan(pt)-.03,.03,l,.19,(-r*-pt*-1 if False else r*pt,0,0),slump=0)
 lada('slat',0x8f918f,s*(hL+.02),0,top+.45,.04,.66,.5,b=.01)
 for i in range(6):lada('slat',0xb5b7b4,s*(hL+.045),0,top+.27+i*.072,.012,.56,.06,(0,s*.6,0),b=.002)
lada('betong',0x8f8b83,0,hW+.1,.2,L+.2,.05,.03,slump=0)
# taket: pannor på två fall, nock, rännor och stuprör
hw=hW+ov
for s in(-1,1):
 l=hw/cos(pt);n=V((0,-s*sin(pt),cos(pt)));e=lambda f,t,o=0:(f,s*(hw*t+o*sin(pt)),top+rise+.1-hw*t*math.tan(pt)+o*cos(pt))
 b=bmesh.new();N_=24;kc=b.loops.layers.float_color.new('k');u=b.loops.layers.uv.new('u');rader=11;fl_=L/2+.3
 G=[];steg=[]
 for i in range(rader):   # varje rad pannor har en kant som sticker upp, och varje panna en våg
  t0,t1=i/rader,(i+1)/rader;G.append([(t0,.012),(t1,.045),(t1+.0001,.012 if i<rader-1 else -.06)])
 kol=int(L/.075);prof=lambda k:.018*(1+cos(k*tau/4))
 for rad in G:
  Q=[[b.verts.new(P(*e(-fl_+2*fl_*k/kol,t,o+(prof(k) if o>0 else 0)))) for k in range(kol+1)] for t,o in rad]
  for j in range(2):
   for k in range(kol):
    f=b.faces.new((Q[j][k],Q[j][k+1],Q[j+1][k+1],Q[j+1][k]));f.smooth=j==0
    if j:steg.append(f)
    for lp in f.loops:
     p=lp.vert.co;lp[u].uv=(p.x/2.4,abs(p.y)/2.4/cos(pt));q=(.55 if j else 1)*(1+noise.noise(V((round(p.x/.3)*1.7,rad[0][0]*31,s*4)))*.22);lp[kc]=(q,q,q,1)
 b.normal_update();steg=set(steg)   # trappstegen vänds nedåt taket
 for f in b.faces:
  if (f.normal.y*s>0 if f in steg else f.normal.z<0):f.normal_flip()
 lagg('tak',b,0x4a4e52,M(),1,0)
 lada('tra',0x8b8d8c,0,s*hw/2,top+rise+.03-hw/2*math.tan(pt),2*fl_-.02,l-.02,.03,(s*pt,0,0),slump=0)
 h=top+rise+.05-hw*math.tan(pt)
 lada('panel',0xf0eee7,0,s*(hw-.02),h-.07,2*fl_,.025,.15,slump=0)
 bana('slat',BL,[(-fl_,s*(hw+.07),h-.02),(fl_,s*(hw+.07),h-.045)],.058,10)
 f=fl_-.32;bana('slat',BL,[(f,s*(hw+.07),h-.06),(f,s*(hw+.06),h-.16),(f,s*(hW+.09),h-.42),(f,s*(hW+.08),h-.55),(f,s*(hW+.08),.35),(f,s*(hW+.14),.24)],.036,8)
 for q in(1.1,2.2):lada('slat',BL,f,s*(hW+.04),q,.1,.06,.025,b=.003)
for k in range(17):
 f=-fl_+(k+.5)*2*fl_/17;b=bmesh.new()   # nockpannor
 for j,(x,q) in enumerate(((-fl_/17-.02,.128),(fl_/17,.112))):pass
 A=[b.verts.new(P(x,q*cos(v*pi/8),q*.8*sin(v*pi/8))) for x,q in((-fl_/17-.02,.135),(fl_/17+.0,.115)) for v in range(9)]
 for v in range(8):b.faces.new((A[v],A[v+1],A[v+10],A[v+9])).smooth=True
 bmesh.ops.recalc_face_normals(b,faces=b.faces)
 if sum(f_.normal.z for f_ in b.faces)<0:
  for f_ in b.faces:f_.normal_flip()
 lagg('tak',b,0x43474b,M.Translation(P(f,0,top+rise+.085)),S_['tak'],.12)
# porten: två blad av stående bräder, karm, gångjärn och handtag
for x,w_ in((-.45,.09),(1.35,.09)):lada('panel',0xf6f4ee,x,hW+.02,1.36,w_,.09,2.24,slump=0)
lada('panel',0xf6f4ee,.45,hW+.02,2.47,1.98,.1,.11,slump=0);lada('betong',0x8f8b83,.45,hW+.12,.22,1.9,.3,.1,slump=0)
for s in(-1,1):
 for i in range(6):lada('tra',0x3b4146,.45+s*(.08+i*.143),hW+.005,1.34,.136,.03,2.13,b=.006,slump=.1)
 for h in(.55,2.05):lada('slat',0x15181a,.45+s*.56,hW+.028,h,.6,.012,.05,b=.003);svarv('slat',0x15181a,[(0,.05),(.018,.05),(.018,-.05),(0,-.05)],(.45+s*.875,hW+.03,h),(0,0,1),10)
bana('slat',0x9aa0a2,[(.55,hW+.02,1.2),(.55,hW+.07,1.22),(.55,hW+.07,1.4),(.55,hW+.02,1.42)],.011,8);lada('slat',0x9aa0a2,.45,hW+.03,1.12,.14,.02,.05,b=.004);lada('slat',0xb89a4a,.45,hW+.055,1.06,.06,.03,.07,b=.008)
lada('slat',0x101214,.45,hW-.03,1.34,1.76,.02,2.13,b=0)
# lampan över porten, fönstret på baksidan, elskåp
svarv('slat',BL,[(0,.1),(.03,.1),(.05,.04),(.15,-.05),(.16,-.07),(.13,-.06)],(.45,hW+.2,2.52),(0,0,1),18);bana('slat',BL,[(.45,hW,2.6),(.45,hW+.1,2.66),(.45,hW+.17,2.66),(.45,hW+.2,2.6)],.013,8);svarv('ljus',0xfff1c0,[(0,-.09),(.05,-.06),(.05,0)],(.45,hW+.2,2.52),(0,0,1),12)
def fonster(f,r,h,w,l,s,ruta=(2,2),kn=0xf6f4ee):
 yta4('glas',0x1a2228,(f-w/2,r+s*.012,h-l/2),(f+w/2,r+s*.012,h-l/2),(f+w/2,r+s*.012,h+l/2),(f-w/2,r+s*.012,h+l/2)) if s>0 else yta4('glas',0x1a2228,(f+w/2,r+s*.012,h-l/2),(f-w/2,r+s*.012,h-l/2),(f-w/2,r+s*.012,h+l/2),(f+w/2,r+s*.012,h+l/2))
 for x in(-1,1):lada('panel',kn,f+x*(w/2+.04),r+s*.03,h,.09,.06,l+.18,slump=0);lada('panel',kn,f,r+s*.03,h+x*(l/2+.04),w+.02,.06,.09,slump=0)
 for i in range(1,ruta[0]):lada('panel',kn,f-w/2+w*i/ruta[0],r+s*.025,h,.035,.04,l,slump=0)
 for i in range(1,ruta[1]):lada('panel',kn,f,r+s*.025,h-l/2+l*i/ruta[1],w,.04,.035,slump=0)
 lada('slat',0x8d9294,f,r+s*.07,h-l/2-.1,w+.24,.15,.018,(s*.14,0,0),b=.003)
fonster(-1.4,-hW,1.6,.9,.9,-1);lada('slat',0xb9bdbb,2.3,hW+.09,1.45,.36,.16,.5,b=.012);ror('slat',0xb9bdbb,(2.3,hW+.06,.3),(2.3,hW+.06,1.2),.018,8)

# ================================================================ SLÄPKÄRRAN vid garagen: låda med pressade sidor, kapell, stänkskärmar och riktiga hjul
sak('slap');GA,SID=0xa9afb2,0xd4d8d8
lada('tra',0x6d5a44,0,0,.64,2.48,1.38,.02)
for k in(-1,1):
 lada('lack',GA,0,k*.55,.58,2.5,.05,.09,b=.006)
 lada('lack',SID,0,k*.7,.86,2.5,.022,.4,b=.004)
 for i in range(6):lada('lack',SID,-1.02+i*.41,k*.716,.86,.3,.018,.28,b=.008,seg=2)     # präglingen i sidan
 lada('lack',GA,0,k*.705,1.065,2.52,.04,.035,b=.006);lada('lack',GA,0,k*.705,.655,2.52,.04,.035,b=.006)
 lada('lack',SID,k*1.25,0,.86,.022,1.4,.4,b=.004);lada('lack',GA,k*1.255,0,1.065,.035,1.42,.035,b=.006)
 for i in range(3):lada('lack',SID,k*1.265,-.44+i*.44,.86,.018,.33,.28,b=.008,seg=2)
 for x in(-1,1):lada('lack',GA,x*1.245,k*.7,.86,.05,.05,.43,b=.008);bana('slat',0x6b7174,[(x*1.27,k*.6,1.0),(x*1.3,k*.6,.98),(x*1.3,k*.6,.9),(x*1.27,k*.6,.88)],.007,6)
 # hjulet: däck med rundad sida och mönster, fälg med hål, navkapsel
 r=k*.84;svarv('gummi',0x26282a,[(.19,-.075),(.225,-.085),(.29,-.085),(.322,-.07),(.332,-.05),(.334,0),(.332,.05),(.322,.07),(.29,.085),(.225,.085),(.19,.075)],(0,r,.335),(0,1,0),36)
 for i in range(36):
  v=i*tau/36
  for z in(-.045,.0,.045):lada('gummi',0x1c1e20,.334*cos(v+(.05 if z else 0)),r+z,.335+.334*sin(v+(.05 if z else 0)),.02,.036,.034,(0,-v,0),b=.002,slump=0)
 svarv('lack',0xc3c7c8,[(.195,-.06),(.195,-.02),(.17,.0),(.15,.03),(.1,.045),(.07,.03),(0,.03)] if k>0 else [(.195,.06),(.195,.02),(.17,0),(.15,-.03),(.1,-.045),(.07,-.03),(0,-.03)],(0,r+k*.02,.335),(0,1,0),28)
 svarv('lack',GA,[(0,.035),(.035,.03),(.045,0)] if k>0 else [(0,-.035),(.035,-.03),(.045,0)],(0,r+k*.055,.335),(0,1,0),16)
 for i in range(5):v=i*tau/5;bult(.075*cos(v),r+k*.062,.335+.075*sin(v),.012,(0,k,0))
 for i in range(8):v=(i+.5)*tau/8;svarv('gummi',0x17191a,[(0,.001),(.02,.001)],(.125*cos(v),r+k*.066,.335+.125*sin(v)),(0,k,0),8)
 # stänkskärmen: en böjd plåt runt hjulet
 b=bmesh.new();G=[]
 for i in range(15):
  v=pi*(-.06+1.12*i/14);G.append([b.verts.new(P(.4*cos(v)*(1),k*q,.335+.385*sin(v)-(.03 if q>.955 else 0)*sin(v))) for q in(.72,.75,.94,.965,.965)])
  G[-1][4].co=P(.375*cos(v),k*.965,.335+.36*sin(v))
 for A,B in zip(G,G[1:]):
  for j in range(4):b.faces.new((A[j],B[j],B[j+1],A[j+1])).smooth=True
 b2=[(f.verts[:]) for f in b.faces]
 bmesh.ops.recalc_face_normals(b,faces=b.faces);bmesh.ops.solidify(b,geom=list(b.faces),thickness=.008);lagg('lack',b,0x3a3f43,M(),S_['lack'],0)
 # lampor, reflex
 lada('slat',0x2a2d2f,1.285,k*.55,.70,.04,.24,.12,b=.012);lada('slat',0xc22b2b,1.309,k*.60,.70,.012,.11,.09,b=.005);lada('slat',0xe08a2a,1.309,k*.50,.70,.012,.07,.09,b=.005)
 lada('slat',0xe08a2a,-.9,k*.722,.7,.08,.008,.035,b=.002);svarv('slat',0xd9dcda,[(0,.006),(.03,.004),(.03,0)],(-1.275,k*.55,.72),(-1,0,0),12)
 # draget i V-form
 ror('lack',GA,(-1.05,k*.55,.55),(-2.05,k*.03,.55),.032,10)
lada('slat',0xf3f3ee,1.29,0,.70,.012,.46,.1,b=.004);lada('slat',0x2b5fae,1.297,-.2,.70,.004,.04,.095,b=.001)
ror('lack',GA,(-1.9,0,.55),(-2.42,0,.56),.036,12);lada('slat',0x2c3033,-2.48,0,.57,.26,.09,.07,b=.02,seg=2);svarv('slat',0x2c3033,[(0,.05),(.04,.045),(.055,.02),(.055,-.05),(.035,-.055)],(-2.58,0,.565),(0,0,1),16);bana('slat',0x2c3033,[(-2.42,0,.6),(-2.36,0,.68),(-2.24,0,.7)],.014,8)
ror('lack',GA,(-1.95,.09,.3),(-1.95,.09,.86),.026,10);ror('slat',0x9aa0a2,(-1.95,.09,.1),(-1.95,.09,.4),.02,10);svarv('gummi',0x26282a,[(0,.03),(.06,.03),(.09,.022),(.095,0),(.09,-.022),(.06,-.03),(0,-.03)],(-1.95,.09,.095),(0,1,0),18);bana('slat',0x2c3033,[(-1.95,.09,.87),(-1.95,.16,.89),(-1.95,.19,.93)],.01,6)
ror('lack',GA,(0,-.8,.42),(0,.8,.42),.03,10)
for k in(-1,1):lada('lack',GA,0,k*.55,.48,.5,.05,.12,b=.01)
bana('slat',0x1c1e20,[(-1.2,.2,.56),(-1.6,.12,.47),(-2.0,.05,.5),(-2.3,.02,.46),(-2.42,.05,.38)],.011,6)
# kapellet: duken buktar mellan bågarna, hänger lite på mitten och har veck längs kanten
b=bmesh.new();NX,NY=36,20;G=[];kc=b.loops.layers.float_color.new('k')
def duk(u,v):   # u längs, v runt: kant, sida, tak, sida, kant
 x=(u-.5)*2.6;t=abs(v-.5)*2;s=1 if v>.5 else -1
 if t>.72:q=(t-.72)/.28;y=.745+.012*sin(u*70)*q;z=1.27-.24*q
 else:y=.745*(t/.72)**.96;z=1.27+.075*(1-(t/.72)**2.4)
 e=min(u,1-u);z-=.05*max(0,1-e/.05)**2;b_=abs(sin(u*pi*4));z-=.022*b_*(1-t**2);return (x,s*y,z+noise.noise(V((x*2.2,s*y*2.2,1)))*.014)
for i in range(NX+1):G.append([b.verts.new(P(*duk(i/NX,j/NY))) for j in range(NY+1)])
for i in range(NX):
 for j in range(NY):b.faces.new((G[i][j],G[i+1][j],G[i+1][j+1],G[i][j+1])).smooth=True
for g,s in((G[0],-1),(G[-1],1)):   # gavlarna
 K=[b.verts.new(v.co+V((s*.006,0,0))*1) for v in g];Kn=[b.verts.new(V((v.co.x+s*.01,v.co.y,1.03+.006*sin(j*3)))) for j,v in enumerate(g)]
 for j in range(NY):b.faces.new((K[j],K[j+1],Kn[j+1],Kn[j])).smooth=True
bmesh.ops.recalc_face_normals(b,faces=b.faces)
mi=V((0,0,1.0))
for f in b.faces:
 if f.normal.dot(f.calc_center_median()-mi)<0:f.normal_flip()
 for l in f.loops:
  q=1+noise.noise(l.vert.co*1.4)*.16+(-.16 if l.vert.co.z<1.1 else 0);l[kc]=(q,q,q,1)
lagg('duk',b,0xb8342d,M(),1,0)
for k in(-1,1):
 bana('slat',0xe9e6da,[(-1.31+i*.0655,k*(.765+.006*(i%2)),1.075+.012*(i%2)) for i in range(41)],.006,6)
 for i in range(9):svarv('slat',0xc9cdce,[(.008,.004),(.018,.004),(.02,0)],(-1.2+i*.3,k*.762,1.09),(0,k,0),10);lada('slat',0x2c3033,-1.2+i*.3,k*.735,1.0,.02,.02,.04,b=.004)

# ================================================================ GARAGELÄNGAN: sex dubbelportar av bräder, valmat tak, rännor
sak('langa');L,W=19.1,9.67;r=W/2;VA,PO,SK=0x8493a0,0x95a4b1,0x5f6d78
lada('betong',0x9b9a94,0,0,-.35,L+.1,W+.1,1.0,b=.02,slump=0)
vaggbit((-L/2,-r),(L/2,-r),.15,2.66,(0,-1),VA)
for s in(-1,1):
 vaggbit((s*L/2,-r),(s*L/2,r),.15,2.66,(s,0),VA)
 for q in(-1,1):lada('panel',0x74838f,s*(L/2+.012),q*(r-.07),1.4,.03,.15,2.5,slump=0);lada('panel',0x74838f,s*(L/2-.07),q*(r+.012),1.4,.15,.03,2.5,slump=0)
vaggbit((-L/2,r),(L/2,r),2.38,2.66,(0,1),VA)
bredd=(L-.7)/6
for i in range(7):
 f=-L/2+.35+bredd*i;f=min(max(f,-L/2+.16),L/2-.16);lada('panel',0x74838f,f,r-.01,1.27,.3,.08,2.26,slump=.02)
for i in range(6):
 f=-L/2+.35+bredd*(i+.5);w=1.36
 lada('panel',SK,f,r+.02,2.37,2.8,.07,.14,slump=0);lada('slat',0x14171a,f,r-.03,1.27,2.86,.02,2.3,b=0)
 for k in(-1,1):
  m=f+k*(w/2+.006)
  for j in range(9):lada('panel',PO,m-w/2+(j+.5)*w/9,r+.005,1.26,w/9-.007,.032,2.13,b=.006,slump=.07)
  for h in(.5,2.0):
   lada('slat',0x2b3034,f+k*1.02,r+.028,h,.62,.012,.055,b=.004)
   svarv('slat',0x2b3034,[(0,.045),(.017,.045),(.017,-.045),(0,-.045)],(f+k*1.37,r+.03,h),(0,0,1),10)
   for q in(.8,1.0,1.2):bult(f+k*q,r+.036,h,.011,(0,1,0))
 lada('slat',0x2b3034,f+.1,r+.028,1.2,.06,.014,.26,b=.004);bana('slat',0x8d9395,[(f+.1,r+.03,1.1),(f+.1,r+.085,1.12),(f+.1,r+.085,1.26),(f+.1,r+.03,1.28)],.011,8);lada('slat',0xb89a4a,f+.1,r+.06,1.02,.05,.025,.06,b=.006)
 lada('betong',0x8b8881,f,r+.14,.12,2.8,.3,.08,slump=.04)
 lada('slat',0xe6e4dc,f-1.52 if i else f-1.4,r+.045,1.95,.16,.01,.16,b=.002)
# taket: valmat, takpapp i våder med skarvar, som en platt mörk yta på bilderna
TL,TW,th_,rh,ut_=L+1,W+1,2.75,1.15,4.2;c0=[(-TL/2,-TW/2,th_),(TL/2,-TW/2,th_),(TL/2,TW/2,th_),(-TL/2,TW/2,th_)];n0,n1=(-TL/2+ut_,0,th_+rh),(TL/2-ut_,0,th_+rh)
sid=[(c0[0],c0[1],n1,n0),(c0[2],c0[3],n0,n1),(c0[1],c0[2],n1,n1),(c0[3],c0[0],n0,n0)]
def pannor(a,b_,c,d,farg,yta='tak',rad=.36,kolb=.1):
 """takpannor på en yta a-b (takfoten) till d-c (nocken): rader med kant och vågor, klippta mot sidorna"""
 a,b_,c,d=[V(q) for q in(a,b_,c,d)];ux=(b_-a).normalized();n=ux.cross((d-a) if (d-a).length>.01 else (c-a)).normalized()
 if n.z<0:n=-n
 up=n.cross(ux);up=up if up.z>0 else -up;HH=(d-a).dot(up);N=round(HH/rad);b=bmesh.new();kc=b.loops.layers.float_color.new('k');u=b.loops.layers.uv.new('u');sl_=R.random()*9;steg=set()
 lx=lambda t:((d-a).dot(ux)*t,(b_-a).length+(c-b_).dot(ux)*t)
 for i in range(N):   # nedersta kanten går en bit ner (w), annars lyser himlen igenom under pannorna
  t0,t1=i/N,(i+1)/N;Q=[]
  for t,o in((t0,.012),(t0+.0004,.048),(t1,.014)):
   x0,x1=lx(t);k0,k1=lx(t0);K=max(1,int((b_-a).length/kolb));rd=[]
   for k in range(K+1):x=min(max(k*(b_-a).length/K,x0),x1);w=-.075 if i==0 and t==0 else .02*(1+cos(x/.3*tau));p=a+ux*x+up*(HH*t)+n*(o+w);rd.append((b.verts.new(P(*p)),x))
   Q.append(rd)
  for j in range(2):
   for k in range(K):
    v=[Q[j][k],Q[j][k+1],Q[j+1][k+1],Q[j+1][k]]
    if abs(v[1][1]-v[0][1])<1e-5 and abs(v[2][1]-v[3][1])<1e-5:continue
    f=b.faces.new([q[0] for q in v]);f.smooth=j==1
    if j==0:steg.add(f)
    for lp,(_,x) in zip(f.loops,v):q=(.5 if j==0 else 1)*(1+noise.noise(V((round(x/.3)*1.7,i*2.3,sl_)))*.2);lp[kc]=(q,q,q,1);lp[u].uv=(x/2.4,HH*(t0 if lp.vert in(v[0][0],v[1][0]) else t1)/2.4)
 b.normal_update();ned=P(*-up)
 for f in b.faces:
  if (f.normal.dot(ned)<0 if f in steg else f.normal.z<0):f.normal_flip()
 lagg(yta,b,farg,M(),1,0)
for q in sid:pannor(*q,0x45494d)
for a,c in((n0,n1),(c0[0],n0),(c0[3],n0),(c0[1],n1),(c0[2],n1)):ror('tak',0x3d4145,(a[0],a[1],a[2]+.06),(c[0],c[1],c[2]+.06),.085,10)
lada('panel',0xdfe2e2,0,0,2.68,L+.94,W+.94,.03,slump=0);lada('slat',0x24272a,0,0,2.74,L+.95,W+.95,.05,b=0)
for s in(-1,1):
 lada('panel',0x5d6a74,0,s*(TW/2-.01),2.68,TL,.03,.17,slump=0);lada('panel',0x5d6a74,s*(TL/2-.01),0,2.68,.03,TW,.17,slump=0)
 bana('slat',0x2b3034,[(-TL/2,s*(TW/2+.07),2.72),(TL/2,s*(TW/2+.07),2.7)],.062,10)
 for f in(-1,1):bana('slat',0x2b3034,[(f*(L/2-.05),s*(TW/2+.07),2.66),(f*(L/2-.05),s*(TW/2+.05),2.55),(f*(L/2-.05),s*(r+.07),2.3),(f*(L/2-.05),s*(r+.07),.25),(f*(L/2-.05),s*(r+.14),.12)],.04,8)
for f in(-3,4):svarv('slat',0x33383b,[(.2,-.3),(.14,-.05),(.12,.4),(.2,.4),(.22,.44),(.16,.52),(0,.56)],(f,1.4,3.5),(0,0,1),16)

# ================================================================ STAKETEN: stolpar i stål, grindblad
sak('stolpe');GV=0xa6adaf
ror('lack',GV,(0,0,-.3),(0,0,2.02),.032,12);svarv('lack',GV,[(0,.03),(.025,.024),(.038,.005),(.038,-.03)],(0,0,2.03),(0,0,1),12);svarv('betong',0x8d8a83,[(0,.05),(.09,.035),(.13,-.02),(.14,-.2)],(0,0,.0),(0,0,1),12)
for h in(.12,.55,1.0,1.45,1.9):svarv('slat',0x8d9395,[(.036,-.012),(.042,-.012),(.042,.012),(.036,.012)],(0,0,h),(0,0,1),12);bult(.045,0,h,.009,(1,0,0))
sak('blad')   # ett grindblad, 1 m brett (skalas), 1,8 m högt
for h in(.12,1.0,1.9):ror('lack',GV,(0,0,h),(1,0,h),.022,10)
for f in(0,1):ror('lack',GV,(f,0,.1),(f,0,1.92),.026,10)
sak('blad2')   # grinden vid garagen, 2,7 m: spjälor i en ram
W_=2.7
for h in(.1,1.75):ror('lack',GV,(.1,0,h),(W_+.1,0,h),.026,10)
for f in(.1,W_+.1):ror('lack',GV,(f,0,.1),(f,0,1.75),.028,10)
for i in range(1,22):f=.1+W_*i/22;ror('lack',GV,(f,0,.1),(f,0,1.75),.0085,6,lock=False)
ror('lack',GV,(.1,0,.92),(W_+.1,0,.92),.014,8)
for h in(.35,1.5):svarv('slat',0x7d8386,[(.0,.05),(.036,.05),(.036,-.05),(0,-.05)],(.03,0,h),(0,0,1),12)
lada('slat',0x7d8386,W_+.05,0,1.05,.1,.05,.18,b=.008);bana('slat',0x7d8386,[(W_+.02,.03,1.1),(W_+.02,.08,1.1),(W_-.1,.08,1.1)],.011,8)
sak('gstolpe');lada('lack',GV,0,0,1.0,.12,.12,2.4,b=.012);svarv('lack',GV,[(0,.05),(.06,.02),(.085,0),(.085,-.02)],(0,0,2.22),(0,0,1),4);svarv('betong',0x8d8a83,[(0,.07),(.16,.05),(.22,-.02),(.24,-.3)],(0,0,0),(0,0,1),14)

# ================================================================ från Poly Haven: livbojen och en sten
def fran(namn,sakn,yta,tri,hojd=None):
 fore=set(bpy.data.objects);bpy.ops.import_scene.gltf(filepath=os.path.join(PH,namn,namn+'.gltf'));nya=[o for o in bpy.data.objects if o not in fore];sak(sakn);b=bmesh.new()
 dg=bpy.context.evaluated_depsgraph_get()
 for o in nya:
  if o.type!='MESH':continue
  t=sum(len(p.vertices)-2 for p in o.data.polygons);m=o.modifiers.new('d','DECIMATE');m.ratio=min(1,tri/t);dg.update();e=o.evaluated_get(dg);me=e.to_mesh();me.transform(o.matrix_world);b.from_mesh(me);e.to_mesh_clear();break
 for o in nya:bpy.data.objects.remove(o)
 lo=V([min(v.co[i] for v in b.verts) for i in range(3)]);hi=V([max(v.co[i] for v in b.verts) for i in range(3)]);mi=(lo+hi)/2;s=1/max(hi-lo)
 for v in b.verts:v.co=(v.co-mi)*s
 for f in b.faces:f.smooth=True
 for l in list(b.loops.layers.float_color):b.loops.layers.float_color.remove(l)
 lagg(yta,b,0xffffff,M(),1,0);print(namn,hi-lo)
if PH:
 fran('lifebuoy','boj','boj',2600);fran('namaqualand_boulder_04','sten','sten',900)

# ================================================================ skriv: en rubrik i JSON och sedan talen. Hörn som är lika slås ihop
ut=bytearray();rub=[];stat={}
for namn,ytor in SAKER.items():
 for yta,b in ytor.items():
  bmesh.ops.triangulate(b,faces=b.faces);me=bpy.data.meshes.new(namn+'_'+yta);b.to_mesh(me);b.free();me.set_sharp_from_angle(angle=.7)
  o=bpy.data.objects.new(namn+'_'+yta,me);sc.collection.objects.link(o)
  uv=me.uv_layers[0].data;co=me.color_attributes[0].data;no=me.corner_normals;s=max(max(abs(x) for x in v.co) for v in me.vertices) or 1;dic={};H=[];ix=[]
  for l in me.loops:
   v=me.vertices[l.vertex_index].co;n=no[l.index].vector;t=uv[l.index].uv;c=co[l.index].color
   k=(round(v.x/s*32767),round(v.z/s*32767),round(-v.y/s*32767),round(n.x*127),round(n.z*127),round(-n.y*127),max(-32767,min(32767,round(t.x*1024))),max(-32767,min(32767,round(t.y*1024))),*[max(0,min(255,round((max(0,q)**.5)*255))) for q in c[:3]])
   i=dic.get(k)
   if i is None:i=dic[k]=len(H);H.append(k)
   ix.append(i)
  a=len(ut);n=len(H);stor=n>65535
  ut+=struct.pack('<%dh'%(n*3),*[q for k in H for q in k[:3]]);ut+=struct.pack('<%dh'%(n*2),*[q for k in H for q in k[6:8]]);ut+=struct.pack('<%d%s'%(len(ix),'I' if stor else 'H'),*ix) if not stor else b''
  if stor:raise SystemExit('för många hörn i '+namn+' '+yta)
  ut+=struct.pack('<%db'%(n*3),*[q for k in H for q in k[3:6]]);ut+=struct.pack('<%dB'%(n*3),*[q for k in H for q in k[8:11]]);ut+=b'\0'*(-len(ut)%4)
  rub.append([namn,yta,n,len(ix),s/32767,a]);stat.setdefault(namn,0);stat[namn]+=len(ix)//3
j=json.dumps(rub,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
open(os.path.join(MAPP,'piren-saker.bin'),'wb').write(struct.pack('<I',len(j))+j+ut)
result={'trianglar':stat,'kB':len(ut)//1024};print(result)
