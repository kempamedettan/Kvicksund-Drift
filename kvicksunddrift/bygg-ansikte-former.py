import numpy as np,sys
D=sys.argv[1];g=np.load(D+'/gnm_head.npz',allow_pickle=False)
def mlp(f,z,c):
    d=np.load(D+'/'+f+'.npz',allow_pickle=False);x=np.concatenate([z,c]).astype('f4')
    for i,a in enumerate(d['activations']):
        x=x@d[f'kernel_{i}']+d[f'bias_{i}'];x=np.maximum(x,0) if a=='relu' else x
    return x
V=g['template_vertex_positions'];I=g['vertex_identity_basis'];X=g['expression_basis']
print([n for n in g['vertex_group_names']]);print([n for n in g['expression_names'] if not n[-3:].isdigit()] )
z=np.zeros(64)
ident=lambda k:mlp('identity',z,np.r_[[k==0,k==1],[.25]*4])
expr=lambda c:mlp('expression',z,np.eye(20)[c])
ut={}
for n,k in(('man',1),('kvinna',0)):ut[n]=V+np.tensordot(ident(k),I,1)
for n,c in(('glad',5),('wl',13),('wr',14),('forvanad',0)):ut[n]=np.tensordot(expr(c),X,1)
np.savez(D+'/former.npz',tri=g['triangles'],vg=g['vertex_groups'],vgn=g['vertex_group_names'],**ut)
for n in('man','kvinna'):print(n,ut[n].min(0),ut[n].max(0))
G=dict(zip(g['vertex_group_names'],g['vertex_groups']))
for n in G:
    m=G[n]>.5
    if m.any():p=ut['man'][m];print(n,int(m.sum()),p.min(0).round(3),p.max(0).round(3))
lm=[l.split() for l in open(D+'/landmarks.txt')]
L=np.array([sum(float(l[i+1])*ut['man'][int(l[i])] for i in(0,2,4)) for l in lm]);print({k:L[i].round(3).tolist() for k,i in dict(haka=8,nasa=30,mun=62,ogaY=37,ogaN=41,bryn=19,kak=3).items()})
