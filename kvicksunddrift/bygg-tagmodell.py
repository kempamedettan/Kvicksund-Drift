# Oskar: gör tagmodell-data.js av emu-cab.glb och emu-mid.glb från https://github.com/mvb78/3dcity-assets (Michael van Bonn, 3dcity.live, CC BY 4.0)
# Kör: python bygg-tagmodell.py <mappen med glb-filerna>
# Ändrat: vagnarna är kortade från 27 till 23,54 m (hjulen är orörda), strömavtagaren är lägre och färgerna är våra. Fram blir -z.
import sys,json,struct,base64
HALV,B0,B1=11.77,7.25,10.75          # halva vagnen, och boggins början och slut
K=(HALV-(B1-B0))/(13.5-(B1-B0))
FARG={'paint':0xd4d8db,'front':0x1f7f8c,'stripe':0xf08a24,'roof':0x8b9298,'steel':0x8d949a,'dark':0x23272c,'under':0x2f353c,'gloss':0x15191d,'bellows':0x1c1f23,'copper':0x9a5a34,'yellow':0xe0a020,'screen':0x11161b,'glass':0x9fc4d2,'light':0xfff3d6,'disp':0xffa030,'tail':0xc8201c}
def kort(x):
    a=abs(x);v=a*K if a<B0 else B0*K+a-B0 if a<B1 else B0*K+B1-B0+(a-B1)*K
    return v if x>0 else -v
def hojd(y): return y if y<4.1 else 4.1+(y-4.1)*.77
def las(f):
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);bn=b[28+n:]
    def acc(i):
        a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];fm={5126:'f',5123:'H',5125:'I',5121:'B',5120:'b',5122:'h'}[a['componentType']];m={'SCALAR':1,'VEC3':3}[a['type']];s=struct.calcsize(fm)*m
        o=v.get('byteOffset',0)+a.get('byteOffset',0);st=v.get('byteStride',s);assert not a.get('normalized')
        return [struct.unpack_from('<%d%s'%(m,fm),bn,o+i*st) for i in range(a['count'])]
    P=[];N=[];C=[];I={'skal':[],'glas':[],'ljus':[]};namn=[];sett={}
    for nd in j['nodes']:
        if 'mesh' not in nd: continue
        assert not any(k in nd for k in('translation','rotation','scale','matrix'))
        for p in j['meshes'][nd['mesh']]['primitives']:
            m=j['materials'][p['material']]['name'];ps=acc(p['attributes']['POSITION']);ns=acc(p['attributes']['NORMAL']);ix=[q[0] for q in acc(p['indices'])]
            if m not in namn: namn.append(m)
            del_='glas' if m=='glass' else 'ljus' if m in('light','disp','tail') else 'skal'
            for i in ix:
                x,y,z=ps[i];a,b_,c=ns[i];nk=(round(z*2000),round(hojd(y)*2000),round(-kort(x)*2000),round(c*127),round(b_*127),round(-a*127),namn.index(m))
                if nk not in sett: sett[nk]=len(P);P.append(nk[:3]);N.append(nk[3:6]);C.append(nk[6])
                I[del_].append(sett[nk])
    e=lambda fm,l:base64.b64encode(struct.pack('<%d%s'%(len(l),fm),*l)).decode()
    print(f,len(P),'hörn',{k:len(v)//3 for k,v in I.items()});assert len(P)<65536
    return {'p':e('h',[v for q in P for v in q]),'n':e('b',[v for q in N for v in q]),'c':e('B',C),'f':[FARG[m] for m in namn],**{k:e('H',v) for k,v in I.items()}}
d=sys.argv[1]
s='// Oskar: vagnarna till tag.js. Gjord av bygg-tagmodell.py ur 3dcity-assets (Michael van Bonn, 3dcity.live, CC BY 4.0, se tagmodell-LICENSE.txt). Ändra inte för hand.\n'
for k,f in(('HYTT','emu-cab'),('MITT','emu-mid')): s+='export const '+k+'='+json.dumps(las(d+'/'+f+'.glb'),separators=(',',':'))+'\n'
open('tagmodell-data.js','w',encoding='utf8',newline='\r\n').write(s);print(len(s)//1024,'kB')
