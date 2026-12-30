import bpy,bmesh,numpy as np,sys,json,math
from mathutils import Vector
from mathutils.bvhtree import BVHTree
D,UT,ANTAL,FAK,MAX=sys.argv[-5],sys.argv[-4],int(sys.argv[-3]),float(sys.argv[-2]),float(sys.argv[-1])
g=np.load(D+'/former.npz',allow_pickle=False);tri=g['tri'];VG={str(n):v for n,v in zip(g['vgn'],g['vg'])}
lm=[l.split() for l in open(D+'/landmarks.txt')]
m,k=g['man'].astype(float),g['kvinna'].astype(float);M=(m+k)/2
# man och kvinna lite tydligare, och medelansiktet lika på båda sidor
OV=1.7;sm=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
gl=np.load(D+'/gnm_head.npz',allow_pickle=False)['mirror_indices'];FL=np.array([-1,1,1.])
sym=lambda a:(a+a[gl]*FL)/2
M=sym(M);m=M+(sym(m)-M)*OV;k=M+(sym(k)-M)*OV
blink=sym(g['wl']+g['wr']);glad=sym(g['glad'])
oga=M[VG['left_eye']>.5].mean(0)
def warp(P,ref):
    P=P.copy();e=ref[VG['left_eye']>.5].mean(0)
    for s in(1,-1):   # ögonen lite större
        c=e*np.array([s,1,1]);d=P-c;r=np.sqrt((d[:,0]/1.25)**2+d[:,1]**2+(d[:,2]*.5)**2);w=1-sm(.012,.034,r)
        P[:,0]+=d[:,0]*.22*w;P[:,1]+=d[:,1]*.55*w
    x=P[:,0];a=np.abs(x)
    return np.stack([x*(1.45+.42*sm(.012,.055,a)),(P[:,1]-.303)*1.44+.005,(P[:,2]-.02)*1.25],1)
FORM={'man':m,'kvinna':k};bas=warp(M,M)
SH={n:warp(v,v) for n,v in FORM.items()}
for n,v in FORM.items():SH[n+'_blink']=warp(v+blink*1.4,v);SH[n+'_glad']=warp(v+glad*.55,v)
skin=VG['skin_exterior']>.5
hals=bas[:,1]<-.185+.16*sm(.09,-.06,bas[:,2])*0-(bas[:,2]<.02)*0
ok=skin&(bas[:,1]>-.195+np.clip((.085-bas[:,2])/.17,0,1)*.085)
F=tri[ok[tri].all(1)];anv=np.unique(F);om=-np.ones(len(bas),int);om[anv]=np.arange(len(anv))
me=bpy.data.meshes.new('b');me.from_pydata([Vector((p[0],-p[2],p[1])) for p in bas[anv]],[],om[F].tolist());ob=bpy.data.objects.new('b',me);bpy.context.collection.objects.link(ob);bpy.context.view_layer.objects.active=ob
vik=np.zeros(len(bas))
for n,w in(('left_orbital_region',1),('right_orbital_region',1),('upper_lip',.95),('lower_lip',.95),('nose_region',.75),('upper_lip_region',.6),('lower_lip_region',.6),('chin_region',.4),('left_brow_region',.5),('right_brow_region',.5),('left_cheek_region',.3),('right_cheek_region',.3),('left_zygomatic_region',.35),('right_zygomatic_region',.35),('ears',.12)):vik=np.maximum(vik,VG[n]*w)
sock=VG['eye_sockets']>.5
vgp=ob.vertex_groups.new(name='w')
for i,o in enumerate(anv):vgp.add([i],float(1-MAX*vik[o]),'REPLACE')
mod=ob.modifiers.new('d','DECIMATE');mod.ratio=ANTAL/len(F);mod.vertex_group='w';mod.vertex_group_factor=FAK;mod.use_symmetry=True;mod.symmetry_axis='X';mod.use_collapse_triangulate=True
dg=bpy.context.evaluated_depsgraph_get();lo=ob.evaluated_get(dg).to_mesh()
LV=np.array([[v.co.x,v.co.z,-v.co.y] for v in lo.vertices]);LF=[tuple(p.vertices) for p in lo.polygons if len(p.vertices)==3]
print('ytor',len(LF),'horn',len(LV))
# varje nytt hörn binds till närmaste yta på det fina ansiktet, så att alla former kan läsas av
bvh=BVHTree.FromPolygons([Vector(p) for p in bas],F.tolist())
B=[]
for p in LV:
    q,_,i,_=bvh.find_nearest(Vector(p));a,b,c=[bas[j] for j in F[i]];T=np.stack([b-a,c-a],1);uv,*_=np.linalg.lstsq(T,np.array(q)-a,rcond=None);B.append((F[i],[1-uv.sum(),uv[0],uv[1]],np.array(p)-np.array(q)))
def lag(P):return np.array([sum(w*P[j] for j,w in zip(f,ws))+o for f,ws,o in B])
lapp=(VG['upper_lip']+VG['lower_lip'])>.4
Lap=lag(np.repeat(lapp[:,None],3,1).astype(float))[:,0]
def lk(P,i):l=lm[i];return sum(float(l[j+1])*P[int(l[j])] for j in(0,2,4))
ut={'f':[list(map(int,f)) for f in LF],'lapp':[int(np.mean([Lap[i] for i in f])>.55) for f in LF],'v':{},'bryn':{},'oga':{},'lm':{}}
for n,P in SH.items():
    ut['v'][n]=np.round(lag(P),4).tolist();ut['bryn'][n]=[np.round(lk(P,i),4).tolist() for i in range(22,27)]
    for t in('irises','scleras','eye_exteriors'):q=P[(VG['left_eye']>.5)&(VG[t]>.5)];ut['oga'][n+t]=[q.min(0).round(4).tolist(),q.max(0).round(4).tolist()]
    ut['lm'][n]=[np.round(lk(P,i),4).tolist() for i in range(68)]
json.dump(ut,open(UT+'.json','w'))
import base64
q=lambda a,t:base64.b64encode(np.asarray(a,t).tobytes()).decode()
def lager(n):
    v=np.array(ut['v'][n]);bl=np.array(ut['v'][n+'_blink'])-v;bl[np.abs(bl).max(1)<.0012]=0;i=np.nonzero(np.abs(bl).max(1))[0]
    e=[ut['oga'][n+'eye_exteriors'],ut['oga'][n+'irises']]
    return '{v:"%s",bi:%s,b:%s,oga:%s,bryn:%s,lock:%s,lockb:%s}'%(q(np.round(v*1e4),'<i2'),json.dumps(i.tolist(),separators=(',',':')),json.dumps(np.round(bl[i]*1e4).astype(int).ravel().tolist(),separators=(',',':')),json.dumps(e,separators=(',',':')),json.dumps(ut['bryn'][n],separators=(',',':')),json.dumps(ut['lm'][n][42:46],separators=(',',':')),json.dumps(ut['lm'][n+'_blink'][42:46],separators=(',',':')))
open(UT+'.js','w',newline='\n').write('export const YTOR="%s",LAPP=%s,\nMAN=%s,\nKVINNA=%s\n'%(q(ut['f'],'<u2'),json.dumps([i for i,x in enumerate(ut['lapp']) if x],separators=(',',':')),lager('man'),lager('kvinna')))
for n in('man','kvinna','man_blink'):print(n,'iris',ut['oga'][n+'irises'],'ovre lock',ut['lm'][n][43:45],'nedre',ut['lm'][n][46:48],'mun',ut['lm'][n][62],'haka',ut['lm'][n][8],'nasa',ut['lm'][n][30])
# ---- förhandsbild
def mat(n,c):
    x=bpy.data.materials.new(n);x.use_nodes=True;b=x.node_tree.nodes['Principled BSDF'];b.inputs['Base Color'].default_value=(*c,1);b.inputs['Roughness'].default_value=.9;return x
HUD,LAP,VIT,IRIS,HAR=mat('h',(.78,.45,.28)),mat('l',(.55,.2,.16)),mat('v',(.9,.9,.88)),mat('i',(.08,.05,.03)),mat('r',(.09,.035,.015))
for o in list(bpy.data.objects):bpy.data.objects.remove(o)
def lagg(V,F,ms,idx,dx,rz=0):
    me=bpy.data.meshes.new('x');me.from_pydata([(p[0],-p[2],p[1]) for p in V],[],F);[me.materials.append(q) for q in ms]
    for p,i in zip(me.polygons,idx):p.material_index=i
    o=bpy.data.objects.new('x',me);bpy.context.collection.objects.link(o);o.location.x=dx;o.rotation_euler.z=rz;return o
for j,(n,rz) in enumerate((('man',0),('man',.7),('kvinna',0),('kvinna',.7),('man_blink',0),('kvinna_glad',.35))):
    dx=j*.4;lagg(ut['v'][n],ut['f'],[HUD,LAP],ut['lapp'],dx,rz)
    a,b=map(np.array,ut['oga'][n+'eye_exteriors']);c=(a+b)/2;r=(b-a)/2;ia,ib=map(np.array,ut['oga'][n+'irises'])
    for s in(1,-1):
        V,Fs,ix=[],[],[]
        N=8
        for ri in range(5):
            th=ri/8*math.pi
            for q in range(N):
                ph=(q+.5)/N*2*math.pi;V.append((s*c[0]+r[0]*math.sin(th)*math.cos(ph),c[1]+r[1]*math.sin(th)*math.sin(ph),c[2]+r[2]*math.cos(th)-.002))
        for ri in range(4):
            for q in range(N):Fs.append((ri*N+q,(ri+1)*N+q,(ri+1)*N+(q+1)%N,ri*N+(q+1)%N));ix.append(0)
        lagg(V,Fs,[VIT],ix,dx,rz)
        ic=(ia+ib)/2;V=[(s*ic[0]+ (ib[0]-ia[0])*.62*math.cos(q/8*2*math.pi),ic[1]+(ib[1]-ia[1])*.62*math.sin(q/8*2*math.pi),b[2]+.0005) for q in range(8)];lagg(V,[tuple(range(8))],[IRIS],[0],dx,rz)
        br=[np.array(p)*np.array([s,1,1]) for p in ut['bryn'][n]];V=[];h=.011
        for t,p in enumerate(br):hh=h*(1-.12*t);V+= [p+np.array([0,hh,.006]),p+np.array([0,-hh*.6,.008])]
        lagg(V,[(2*t,2*t+1,2*t+3,2*t+2) for t in range(4)],[HAR],[0]*4,dx,rz)
sc=bpy.context.scene;sc.render.engine='BLENDER_WORKBENCH';sc.display.shading.light='STUDIO';sc.display.shading.color_type='MATERIAL';sc.display.shading.show_backface_culling=False
for m_ in(HUD,LAP,VIT,IRIS,HAR):m_.diffuse_color=m_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value
cam=bpy.data.cameras.new('c');cam.type='ORTHO';cam.ortho_scale=2.4;co=bpy.data.objects.new('c',cam);bpy.context.collection.objects.link(co);co.location=(1,-5,0);co.rotation_euler=(math.pi/2,0,0);sc.camera=co
sc.render.resolution_x=1800;sc.render.resolution_y=330;sc.view_settings.view_transform='Standard';sc.render.filepath=UT+'.png';bpy.ops.render.render(write_still=True)
