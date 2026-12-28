// detale.js: parapety, wejścia do klatek, schody przedszkola, kable, anteny, pranie, śmieci
import {T,V,Siatka,mat,tex,plotno,los,ziarno,hex} from './pom.js'; import {U} from '../uklad.js'; import {OKNA} from '../okna.js'; import {ziemia} from './teren.js'; import {kol} from './budynki.js'; import {SLUPKI} from './drobne.js';
const b=U.b;
export function detale(scena,M){
  const S=new Siatka(),bial=mat({color:0xd6d5d0}),cien=mat({color:0x4d4a45}),bl=mat({color:0x77797a}),stal=mat({color:0x3a3d40}),drz=mat({color:0x5e2f22}),szk=mat({color:0x36424c}),kab=mat({color:0x17181a}),bet=M.betc,zar=mat({color:0xf1ead2,emissive:0x5a4d2a});
  // --- parapety i nadproża: okna dostają głębię
  const rzad=(q,R,pr)=>{for(const [u0,v0,u1,v1] of Object.values(OKNA[q]))for(let k=0;k<5;k++){const a=2.8*k;R(u0-.04,u1+.04,v1+a+.01,v1+a+.055,pr,bl);R(u0-.01,u1+.01,v0+a-.035,v0+a+.005,.035,cien);R(u0-.03,u0+.01,v0+a,v1+a,.022,bial);R(u1-.01,u1+.03,v0+a,v1+a,.022,bial)}};
  for(const q of['B8']){const J=(b[q+'zE']+b[q+'zW'])/2,yE=b[q+'yE'],yW=yE-3.1,X=b[q+'x'];
    rzad('E',(u0,u1,v0,v1,p,m)=>S.pud(m,[X+21.62-(u0+u1)/2,yE+p/2],u1-u0,p,J-v1,J-v0),.11);rzad('W',(u0,u1,v0,v1,p,m)=>S.pud(m,[X-(u0+u1)/2,yW+p/2],u1-u0,p,J-v1,J-v0),.11)}
  for(const q of['P1','P2']){const r=b[q+'r'],e=[-Math.sin(r),-Math.cos(r)],n=[-Math.cos(r),Math.sin(r)],J=b[q+'z'],kr=-Math.PI/2-r;rzad('P',(u0,u1,v0,v1,p,m)=>{const u=(u0+u1)/2;S.pud(m,[b[q+'x']+e[0]*u+n[0]*p/2,b[q+'y']+e[1]*u+n[1]*p/2],u1-u0,p,J-v1,J-v0,kr)},.11)}
  // --- wejścia do klatek bloku 8: portal, drzwi z szybą, domofon, lampka, schodek, kosz, wycieraczka
  { const X=b.B8x,yE=b.B8yE,yW=yE-3.1,J=(b.B8zE+b.B8zW)/2,zz=J-15.6+.35;
    for(const [u,y] of[[4.2,yE],[17.4,yE],[21.62+9.24,yW]]){const x=X+21.62-u,z=ziemia(x,y+1.5);S.pud(bet,[x,y+1.1],2.6,1.9,z-.3,z+.14);S.pud(bet,[x,y+2.2],2.6,.36,z-.3,z+.03);
      for(const e of[-1,1]){S.pud(stal,[x+e*.03+(e>0?.46:-.46),y+.12],.90,.05,z+.16,z+2.2);S.pud(szk,[x+(e>0?.49:-.49),y+.155],.62,.02,z+1.05,z+2.05);S.pud(szk,[x+(e>0?.49:-.49),y+.155],.62,.02,z+.35,z+.92);S.rura(bl,[x+e*.09,y+.2,z+.95],[x+e*.09,y+.2,z+1.35],.014,6)}
      S.pud(bl,[x-1.02,y+.62],.02,.16,z+1.25,z+1.55);S.pud(zar,[x,y+.35],.26,.14,z+2.42,z+2.52);S.rura(bl,[x+1.5,y+1.5,z-.1],[x+1.5,y+1.5,z+.62],.15,10,null,1,.19);
      for(const e of[-1,1]){S.rura(stal,[x+e*1.28,y+.3,z+.95],[x+e*1.28,y+2.2,z+.95],.022,6);for(const d of[.3,1.25,2.2])S.rura(stal,[x+e*1.28,y+d,z],[x+e*1.28,y+d,z+.95],.02,6)}}
    // rynny i gzyms
    for(const [x,y] of[[X+21.45,yE],[X-.35,yW],[X-16.1,yW]])S.rura(bl,[x,y+.09,J-15.2],[x,y+.09,J+1.2],.055,7)}
  // --- przedszkole: barierki podestu i schodów, kraty, ściany boczne z oknami, rynny
  { const xs=b.PSx,ys=b.PSy,z0=b.PNb,xn=b.PNx,yn=b.PNy,w=b.PNw;const por=(A,B,h=.95)=>{S.rura(stal,[A[0],A[1],A[2]+h],[B[0],B[1],B[2]+h],.025,6);const n=Math.max(2,Math.round(Math.hypot(A[0]-B[0],A[1]-B[1])/.16));for(let i=0;i<=n;i++){const t=i/n,p=[0,1,2].map(k=>A[k]+(B[k]-A[k])*t);S.rura(stal,p,[p[0],p[1],p[2]+h],i%6==0?.02:.010,5)}};
    por([xs+1.75,ys-.05,z0+.85],[xs+1.75,ys-3.3,z0+.85]);por([xs+1.7,ys-3.3,z0+.85],[xs+1.7,ys-5.1,z0-.05]);por([xs+.1,ys-.02,z0+.85],[xs+1.75,ys-.02,z0+.85]);
    for(const y of[ys-.12,yn+.2,yn+w-.2])S.rura(bl,[(y<ys?xs:xn)+.08,y,z0-.3],[(y<ys?xs:xn)+.08,y,b.PNt-.1],.05,7);
    const okB=mat({map:tex('przed_n',0)});for(let i=0;i<4;i++)for(const zz of[z0+.95,z0+4.3]){const y=yn+w+.03,x=xn-4-i*6.4;S.sciana(okB,[x+1.7,y],[x-1.7,y],zz-.2,zz+2.1,[.27,zz>z0+2?.53:.17,.59,zz>z0+2?.76:.39])}
    for(const [x0,y,s] of[[xn-1.9,yn-.03,1],[xn-4.9,yn-.03,1],[xs-3.2,ys+.03,-1],[xs-8.2,ys+.03,-1]])for(const g of[0,1]){const z=z0+(g?4.1:.75);S.sciana(M.pl,s>0?[x0-1.05,y]:[x0+1.05,y],s>0?[x0+1.05,y]:[x0-1.05,y],z,z+(g?2.3:2.35),g?[.01,.61,.425,.888]:[.01,.176,.455,.462])}
    // ogrodzenie i ławka od strony boiska
    const lw=[xs+7,ys+9],lz=ziemia(...lw);for(const e of[-.7,.7])S.pud(bet,[lw[0],lw[1]+e],.42,.12,lz-.1,lz+.42,0);for(const d of[-.14,0,.14])S.pud(M.plyta,[lw[0]+d,lw[1]],.11,1.9,lz+.42,lz+.46,0);kol(lw,.45,1.9,0,lz+.45) }
  // --- kable między budkami, słupem i kioskiem (na panoramie wiszą nad dachami)
  const lina=(A,B,zw,r=.011)=>{let P=A;for(let i=1;i<=14;i++){const t=i/14,q=[0,1,2].map(k=>A[k]+(B[k]-A[k])*t);q[2]-=zw*4*t*(1-t);S.rura(kab,P,q,r,4);P=q}};
  const sl=[15.1,27.7,ziemia(15,27)+6.1],zk=x=>ziemia(x,27)+3.5;lina([39,47.4,14.2],sl,1.2,.007);lina(sl,[48,20.5,5.2],1.1,.007);
  S.pud(M.plyta,[15.1,27.7],.9,.09,sl[2]-.35,sl[2]-.27,.3);
  // --- anteny telewizyjne i satelitarne
  const ant=(x,y,z,k,h=1.6)=>{S.rura(bl,[x,y,z],[x,y,z+h],.02,5);const c=Math.cos(k),s=Math.sin(k);S.rura(bl,[x-c*.55,y-s*.55,z+h-.1],[x+c*.55,y+s*.55,z+h-.1],.012,4);for(let i=-3;i<4;i++){const l=.36-.03*i,X=x+c*i*.17,Y=y+s*i*.17;S.rura(bl,[X-s*-l,Y-c*l,z+h-.1],[X+s*-l,Y+c*l,z+h-.1],.007,4)}};
  for(const [x,y,z,k] of[[58,6,16.0,2.8],[61,2,16.0,2.6],[57,-1,16.0,2.9],[50,-39,15.3,2.7],[53,-44,15.3,2.8],[-2,-46,15.9,2.2],[-8,-47,15.9,2.4],[4,-45,15.9,2.3],[-20,-50,15.9,2.2],[18.6,26.5,zk(18.6)-.6,2.5],[43,30,3.4,2.4]])ant(x,y,z,k,z>10?1.9:1.3);
  const tal=mat({color:0xd9d9d6,side:T.DoubleSide}),bk=(q,u,k)=>{const r=b[q+'r'],e=[-Math.sin(r),-Math.cos(r)],n=[-Math.cos(r),Math.sin(r)],o=new T.Mesh(new T.SphereGeometry(.62,18,6,0,6.29,0,.62),tal);const p=[b[q+'x']+e[0]*u+n[0]*1.62,b[q+'y']+e[1]*u+n[1]*1.62,b[q+'z']-2.8*k-1.05];o.position.copy(V(...p));o.lookAt(V(p[0]-9,p[1]-12,p[2]+7));o.rotateX(1.571);o.scale.set(.72,.72,.72);o.castShadow=true;scena.add(o);S.rura(bl,[p[0]-n[0]*.3,p[1]-n[1]*.3,p[2]-.35],p,.018,5)};bk('P1',-1.0,1);bk('P2',11.0,2);bk('P2',-.6,3);
  // --- pranie na balkonach
  ziarno(88);const pran=['#e8e6e0','#8fb7c9','#5d3f55','#d8c7b0','#34405e','#b84a44','#dfe5ea'].map(k=>mat({color:k,side:T.DoubleSide}));
  for(const [q,lewy,pi] of[['P1',0,0],['P1',1,3],['P2',0,1],['P2',1,4]]){const r=b[q+'r'],e=[-Math.sin(r),-Math.cos(r)],n=[-Math.cos(r),Math.sin(r)],p=(u,d,z)=>[b[q+'x']+e[0]*u+n[0]*d,b[q+'y']+e[1]*u+n[1]*d,z],J=b[q+'z']-2.8*pi,a=lewy?-3.3:10.3;for(const d of[.75,1.05]){S.rura(bl,p(a,d,J-.42),p(a+3,d,J-.42),.006,4);let u=a+.15;while(u<a+2.6){const w=los(.28,.6),h=los(.4,.95),m=pran[(los(7))|0];if(los()<.75)S.q(m,p(u,d+los(-.04,.04),J-.42-h),p(u+w,d+los(-.04,.04),J-.42-h),p(u+w,d,J-.42),p(u,d,J-.42));u+=w+los(.03,.2)}}}
  // --- śmieci: torebki, butelki, kapsle, papiery; czarna torba za bramką (jest na IMG_5667)
  const papier=mat({color:0xdedcd2,side:T.DoubleSide}),foli=mat({color:0xc9d2d8,side:T.DoubleSide}),czar=mat({color:0x1a1b1f}),zie=mat({color:0x35582f}),pet=mat({color:0xaebfca}),pusz=mat({color:0xb33a30});
  const gniot=(m,x,y,r,h=.5)=>{const g=new T.IcosahedronGeometry(r,1),p=g.attributes.position,z=ziemia(x,y),mm=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!mm.has(k))mm.set(k,los(.55,1.2));const f=mm.get(k);p.setXYZ(i,p.getX(i)*f,Math.max(-r*.2,p.getY(i)*f*h),p.getZ(i)*f)}g.computeVertexNormals();const o=new T.Mesh(g,m);o.position.copy(V(x,y,z+r*.18));o.rotation.y=los(6);o.castShadow=true;scena.add(o)};
  gniot(czar,-28.6,-2.9,.34,.7);gniot(czar,-28.25,-3.35,.22,.6);
  for(let i=0;i<46;i++){const x=los(-34,31),y=los()<.45?los(17,23.6):los(-32,16);const z=ziemia(x,y)+.012,a=los(6.28),t=los();if(t<.42){const w=los(.04,.09),h=los(.035,.075),c=Math.cos(a),s=Math.sin(a),p=(u,v,q)=>[x+u*c-v*s,y+u*s+v*c,z+q];S.q(papier,p(-w,-h,0),p(w,-h,.012),p(w,h,.03),p(-w,h,.005))}else if(t<.62)gniot(foli,x,y,los(.05,.12),.4);else{const m=t<.8?zie:t<.92?pet:pusz,L=m===pusz?.115:.24,r=m===pusz?.033:.036,c=Math.cos(a),s=Math.sin(a);S.rura(m,[x,y,z+r],[x+c*L*.68,y+s*L*.68,z+r],r,9);S.rura(m,[x+c*L*.68,y+s*L*.68,z+r],[x+c*L,y+s*L,z+r],r,9,null,1,m===pusz?r:.012)}}
  S.zbuduj(scena)}
