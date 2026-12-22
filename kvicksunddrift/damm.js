// William 0.180: vattenhindren på golfbanan är riktiga dammar. De är grävda i marken, har en egen vattenyta ovanför sjön, och man kan
// simma och fiska i dem. D.damm(x,z) ger dammen man är i (eller null), D.yta(x,z) vattenytans höjd (0 = sjön). Körs i game.js.
const {min,max,hypot}=Math
export function damm(D){
 const inuti=(x,z,p)=>{let i=false;for(let a=0,b=p.length-1;a<p.length;b=a++)if(p[a][1]>z!==p[b][1]>z&&x<(p[b][0]-p[a][0])*(z-p[a][1])/(p[b][1]-p[a][1])+p[a][0])i=!i;return i}
 const kant=(x,z,p)=>{let d=1e9;for(let i=1;i<=p.length;i++){const [a,b]=p[i-1],[c,e]=p[i%p.length],u=c-a,v=e-b,l=u*u+v*v||1,t=max(0,min(1,((x-a)*u+(z-b)*v)/l));d=min(d,hypot(x-a-t*u,z-b-t*v))}return d}
 const L=D.golf.filter(g=>g[1]===3).map(([p])=>{const X=p.map(q=>q[0]),Z=p.map(q=>q[1]);return {p,x0:min(...X)-6,x1:max(...X)+6,z0:min(...Z)-6,z1:max(...Z)+6,Y:min(...p.map(q=>D.mark(...q)))-.14}})
 const vid=(x,z)=>L.find(q=>x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1)
 D.dammar=L;D.damm=(x,z)=>{const q=vid(x,z);return q&&inuti(x,z,q.p)?q:null};D.yta=(x,z)=>D.damm(x,z)?.Y||0
 const bank=D.bank,pa=D.pabank
 // botten: en brant kant på en meter, sedan ner till 1,8 meters djup
 D.bank=(x,z,y)=>{if(bank)y=bank(x,z,y);const q=D.damm(x,z);if(!q)return y;const d=kant(x,z,q.p),b=q.Y-.12-min(1.7,d*.3);return y+(b-y)*min(1,d/1.1)}
 D.pabank=(x,z)=>!!pa?.(x,z)||!!vid(x,z)&&(!!D.damm(x,z)||kant(x,z,vid(x,z).p)<3)
}
