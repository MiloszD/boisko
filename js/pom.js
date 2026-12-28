// pom.js: pomocnicze: układ świata (x wschód, y północ, z góra) -> three (x, z, -y), zbieranie geometrii, materiały
import * as T from '../lib/three.module.min.js';
export {T};
// telefon ma mało pamięci: mniejsze tekstury aut i mapa cieni. OSZCZ: poprzednim razem przeglądarka zamknęła grę w trakcie, więc startujemy w najlżejszym trybie
export const TELEFON=matchMedia('(pointer:coarse)').matches||/[?&]dotyk/.test(location.search);
export const OSZCZ=(()=>{try{const l=localStorage;if(l.getItem('boisko-gra')){l.setItem('boisko-oszcz','1');l.removeItem('boisko-gra')}return TELEFON&&(l.getItem('boisko-oszcz')=='1'||/[?&]oszcz/.test(location.search))}catch(e){return false}})();
export const wTrakcie=t=>{try{t?localStorage.setItem('boisko-gra','1'):localStorage.removeItem('boisko-gra')}catch(e){}};
// płótno po wysłaniu do karty graficznej jest już niepotrzebne: oddaje pamięć
export const pamiec={plotna:0,razem:0};export const oddaj=(t,c)=>{const b=c.width*c.height*4;pamiec.plotna+=b;pamiec.razem+=b;t.onUpdate=()=>{t.onUpdate=null;pamiec.plotna-=b;c.width=c.height=1};return t};
export const V=(x,y,z=0)=>new T.Vector3(x,z,-y);
let _z=7; export const los=(a=1,b)=>{_z=(_z*16807)%2147483647; const r=_z/2147483647; return b===undefined?r*a:a+r*(b-a)}; export const ziarno=s=>{_z=s};
const ladowarka=new T.TextureLoader(); export const postep={n:0,gotowe:0};
export function tex(nazwa,powt){ postep.n++; const t=ladowarka.load((window.ZASOBY&&window.ZASOBY[nazwa])||`tex/${nazwa}${nazwa.includes('.')?'':'.jpg'}`,()=>postep.gotowe++,undefined,()=>{postep.gotowe++;console.error('brak',nazwa)}); t.colorSpace=T.SRGBColorSpace; t.anisotropy=8; if(powt)t.wrapS=t.wrapT=T.RepeatWrapping; return t}
export function plotno(w,h,f,opc={}){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=oddaj(new T.CanvasTexture(c),c);if(!opc.dane)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(opc.powt)t.wrapS=t.wrapT=T.RepeatWrapping;return t}
export const mat=(o)=>new T.MeshLambertMaterial(o);
// --- zbieranie czworokątów: jeden obiekt na materiał
export class Siatka{
  constructor(){this.m=new Map()}
  kub(m){let g=this.m.get(m);if(!g)this.m.set(m,g={p:[],n:[],u:[],c:[]});return g}
  troj(m,a,b,c,ua,ub,uc,kol){const g=this.kub(m);const A=V(...a),B=V(...b),C=V(...c);const n=B.clone().sub(A).cross(C.clone().sub(A)).normalize();for(const [P,q] of [[A,ua],[B,ub],[C,uc]]){g.p.push(P.x,P.y,P.z);g.n.push(n.x,n.y,n.z);g.u.push(...(q||[0,0]));const k=kol||[1,1,1];g.c.push(k[0],k[1],k[2])}}
  // BL,BR,TR,TL patrząc od przodu; uv=[u0,v0,u1,v1]
  q(m,a,b,c,d,uv=[0,0,1,1],kol){const [u0,v0,u1,v1]=uv;this.troj(m,a,b,c,[u0,v0],[u1,v0],[u1,v1],kol);this.troj(m,a,c,d,[u0,v0],[u1,v1],[u0,v1],kol)}
  // pionowa ściana od p0 do p1 (p0 po lewej patrząc od przodu)
  sciana(m,p0,p1,z0,z1,uv,kol){this.q(m,[...p0,z0],[...p1,z0],[...p1,z1],[...p0,z1],uv,kol)}
  // prostopadłościan: środek podstawy, wymiary wzdłuż osi e (dl) i n (gl)
  pud(m,o,dl,gl,z0,z1,kat=0,kol,uv){const c=Math.cos(kat),s=Math.sin(kat),r=(a,b)=>[o[0]+a*c-b*s,o[1]+a*s+b*c],x=dl/2,y=gl/2,A=r(-x,-y),B=r(x,-y),C=r(x,y),D=r(-x,y);
    this.sciana(m,A,B,z0,z1,uv,kol);this.sciana(m,B,C,z0,z1,uv,kol);this.sciana(m,C,D,z0,z1,uv,kol);this.sciana(m,D,A,z0,z1,uv,kol);
    this.q(m,[...A,z1],[...B,z1],[...C,z1],[...D,z1],uv,kol);this.q(m,[...D,z0],[...C,z0],[...B,z0],[...A,z0],uv,kol)}
  rura(m,a,b,r,n=8,kol,vdl=1,r2){const A=V(...a),B=V(...b),d=B.clone().sub(A),L=d.length();d.normalize();const u=Math.abs(d.y)<.9?new T.Vector3(0,1,0):new T.Vector3(1,0,0);const e=u.cross(d).normalize(),f=d.clone().cross(e);const g=this.kub(m),k=kol||[1,1,1];if(r2===undefined)r2=r;
    for(let i=0;i<n;i++){const t0=i/n*6.28319,t1=(i+1)/n*6.28319;const N0=e.clone().multiplyScalar(Math.cos(t0)).addScaledVector(f,Math.sin(t0)),N1=e.clone().multiplyScalar(Math.cos(t1)).addScaledVector(f,Math.sin(t1));
      const P=[A.clone().addScaledVector(N0,r),A.clone().addScaledVector(N1,r),B.clone().addScaledVector(N1,r2),B.clone().addScaledVector(N0,r2)],W=[[i/n,0],[(i+1)/n,0],[(i+1)/n,L*vdl],[i/n,L*vdl]],NN=[N0,N1,N1,N0];
      for(const j of [0,1,2,0,2,3]){g.p.push(P[j].x,P[j].y,P[j].z);g.n.push(NN[j].x,NN[j].y,NN[j].z);g.u.push(...W[j]);g.c.push(...k)}}}
  zbuduj(rodzic,cien=true){for(const [m,g] of this.m){const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));if(m.vertexColors)b.setAttribute('color',new T.Float32BufferAttribute(g.c,3));const o=new T.Mesh(b,m);o.castShadow=cien;o.receiveShadow=true;rodzic.add(o)}return rodzic}
}
export const hex=h=>{const c=new T.Color(h);return[c.r,c.g,c.b]};
