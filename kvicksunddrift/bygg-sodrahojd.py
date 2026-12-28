# Oskar 0.237: skriver sodrahojd-data.js ur Lantmäteriets Markhöjdmodell (1 m, SWEREF 99 TM, RH 2000, CC BY 4.0).
# Kör: python bygg-sodrahojd.py sökväg/till/m659_57.tif   (kräver numpy och pillow)
import sys,math,base64,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
X0,X1,Z0,Z1,S,SJO=55,325,-265,25,2.5,.72   # området i spelets koordinater, rutans storlek och Mälarens yta i filen
im=Image.open(sys.argv[1]);t=im.tag_v2;ox,oy,s=t[33922][3],t[33922][4],t[33550][0]
def sweref(lat,lon):
 a=6378137.;f=1/298.257222101;e2=f*(2-f);n=f/(2-f);at=a/(1+n)*(1+n*n/4+n**4/64)
 B=(5*e2**2-e2**3)/6;C=(104*e2**3-45*e2**4)/120;D=1237*e2**4/1260
 b=(n/2-2*n*n/3+5*n**3/16,13*n*n/48-3*n**3/5,61*n**3/240)
 p=math.radians(lat);dl=math.radians(lon-15);v=math.sin(p);q=p-v*math.cos(p)*(e2+B*v*v+C*v**4+D*v**6)
 x=math.atan2(math.tan(q),math.cos(dl));y=math.atanh(math.cos(q)*math.sin(dl));k=.9996*at
 return k*(x+sum(c*math.sin(2*i*x)*math.cosh(2*i*y) for i,c in enumerate(b,1))),500000+k*(y+sum(c*math.cos(2*i*x)*math.sinh(2*i*y) for i,c in enumerate(b,1)))
spel=lambda x,z:sweref(59.450002-z/111320,16.319913+x/56620)
cs=[spel(x,z) for x in(X0,X1) for z in(Z0,Z1)]
r0,r1=int((oy-max(c[0] for c in cs))/s)-4,int((oy-min(c[0] for c in cs))/s)+5;c0,c1=int((min(c[1] for c in cs)-ox)/s)-4,int((max(c[1] for c in cs)-ox)/s)+5
A=np.asarray(im.crop((c0,r0,c1,r1)),dtype=np.float32)
def H(x,z):
 N,E=spel(x,z);u=(E-ox)/s-.5-c0;v=(oy-N)/s-.5-r0;i,j=int(u),int(v);u-=i;v-=j
 return (1-v)*((1-u)*A[j,i]+u*A[j,i+1])+v*((1-u)*A[j+1,i]+u*A[j+1,i+1])
nx,nz=int((X1-X0)/S)+1,int((Z1-Z0)/S)+1
G=np.array([[round((H(X0+i*S,Z0+j*S)-SJO)*100) for i in range(nx)] for j in range(nz)],dtype='<i2')
open('sodrahojd-data.js','w',encoding='utf-8',newline='\n').write('// Oskar 0.237: höjder över sjön i cm (Int16, base64) runt Södra Kvicksundsvägen. Gjord av bygg-sodrahojd.py, ändra inte för hand.\n// Källa: Markhöjdmodell © Lantmäteriet, CC BY 4.0 (omräknad till spelets koordinater och 2,5 m rutor)\nexport const HOJD={x0:%s,z0:%s,s:%s,nx:%d,nz:%d,h:"%s"}\n'%(X0,Z0,S,nx,nz,base64.b64encode(G.tobytes()).decode()))
print(nx,nz,G.min(),G.max())
