// gracz.js: chodzenie, prowadzenie i kopanie piłki, fizyka piłki
import {T,V,mat,plotno} from './pom.js'; import {ziemia,podloze} from './teren.js'; import {KOLIZJE} from './budynki.js'; import {BRAMKI,SLUPKI} from './drobne.js';
export const G={x:-13.8,y:15.6,z:0,vz:0,az:-.36,poch:-.03,vx:0,vy:0,krok:0,moc:-1,oko:1.62};
export const P={x:-9.5,y:12.4,z:.3,vx:0,vy:0,vz:0,r:.11,ost:0,gole:0};
// gałka z telefonu (dotyk.js): f do przodu, b w prawo, -1..1; patrzy = drugi palec obraca widok
export const JOY={wl:false,f:0,b:0,patrzy:false,cisza:0};
// gdy trwa mecz, siedzi tu obiekt z mecz.js i to on decyduje o piłce, tempie i podaniach; przy spacerze null
export const TRYB={mecz:null};
const kl={};let ac=null;export const glos=()=>{ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()};export const kontekst=()=>ac;
// wychylenia dla wolnej kamery: do przodu, w bok, w górę, szybciej
export const wejscie=()=>({f:JOY.wl?JOY.f:(kl.KeyW||kl.ArrowUp?1:0)-(kl.KeyS||kl.ArrowDown?1:0),b:JOY.wl?JOY.b:(kl.KeyD||kl.ArrowRight?1:0)-(kl.KeyA||kl.ArrowLeft?1:0),g:(kl.KeyE?1:0)-(kl.KeyQ?1:0),szybko:!!(kl.ShiftLeft||kl.ShiftRight)});
export const zasieg=()=>JOY.wl?2.4:1.7;
export function dzwiek(typ,s=1){if(!ac)return;const t=ac.currentTime,o=ac.createGain();o.connect(ac.destination);
  const osc=(f0,f1,d,v,ty='sine')=>{const a=ac.createOscillator(),g=ac.createGain();a.type=ty;a.frequency.setValueAtTime(f0,t);a.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(v*s,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);a.connect(g);g.connect(o);a.start(t);a.stop(t+d)};
  const szum=(d,f,v)=>{const n=ac.sampleRate*d|0,b=ac.createBuffer(1,n,ac.sampleRate),q=b.getChannelData(0);for(let i=0;i<n;i++)q[i]=(Math.random()*2-1)*(1-i/n);const a=ac.createBufferSource(),l=ac.createBiquadFilter(),g=ac.createGain();a.buffer=b;l.type='lowpass';l.frequency.value=f;g.gain.value=v*s;a.connect(l);l.connect(g);g.connect(o);a.start(t)};
  if(typ=='kop'){osc(170,55,.13,.7);szum(.05,1600,.35)}else if(typ=='odbicie'){osc(140,70,.1,.35)}else if(typ=='slupek'){osc(720,690,.5,.25,'triangle');osc(1530,1500,.35,.12);szum(.03,3000,.2)}else if(typ=='siatka')szum(.28,900,.3);else if(typ=='krok')szum(.07,700,.10)}
export function sterowanie(el,naStart){
  addEventListener('keydown',e=>{kl[e.code]=1;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault()});addEventListener('keyup',e=>kl[e.code]=0);addEventListener('blur',()=>{for(const k in kl)kl[k]=0});
  addEventListener('mousemove',e=>{if(document.pointerLockElement!==el||(TRYB.mecz&&TRYB.mecz.tv))return;const mx=Math.max(-90,Math.min(90,e.movementX)),my=Math.max(-90,Math.min(90,e.movementY));G.recz=.8;G.az-=mx*.0021;G.poch=Math.max(-1.45,Math.min(1.45,G.poch-my*.0021))});
  addEventListener('mousedown',e=>{if(document.pointerLockElement===el){if(e.button==0&&!(TRYB.mecz&&TRYB.mecz.odbierz()))G.moc=0;if(e.button==2)TRYB.mecz?TRYB.mecz.podanie():kop(.38,.75)}});addEventListener('mouseup',e=>{if(e.button==0&&G.moc>=0){kop(G.moc);G.moc=-1}});addEventListener('contextmenu',e=>e.preventDefault());
  addEventListener('keydown',e=>{const M=TRYB.mecz;if(e.repeat||document.pointerLockElement!==el)return;if(!M){if(e.code=='KeyR')podaj()}else if(e.code=='KeyE')M.podanie();else if(e.code=='KeyQ')M.wolaj();else if(e.code=='KeyC')M.zmienWidok();else if(e.code=='Space')M.zmien()});
  return ()=>{glos();const p=el.requestPointerLock();p&&p.catch&&p.catch(()=>{});naStart()}}
export function podaj(o=1.1){P.x=G.x+Math.cos(G.az)*o;P.y=G.y+Math.sin(G.az)*o;P.z=ziemia(P.x,P.y)+.4;P.vx=P.vy=P.vz=0;P.ost=0}
export function kop(m,lob=0){if(TRYB.mecz){TRYB.mecz.strzal(m);return}const dx=P.x-G.x,dy=P.y-G.y,d=Math.hypot(dx,dy);if(d>zasieg()||P.z-ziemia(P.x,P.y)>1.5)return;wykop(m,lob)}
export function wykop(m,lob=0,az=G.az){const v=5+22*m,w=JOY.wl?.07+.15*m+Math.max(0,G.poch)*1.05+lob*.55:Math.max(.04,G.poch*1.05+.16+.18*m+lob*.55);P.vx=Math.cos(az)*Math.cos(w)*v+G.vx*.35;P.vy=Math.sin(az)*Math.cos(w)*v+G.vy*.35;P.vz=Math.sin(w)*v;P.ost=.35;dzwiek('kop',.5+.5*m)}
function pudla(x,y,r,z,f){for(const k of KOLIZJE){if(z>k.z1)continue;const dx=x-k.x,dy=y-k.y,u=dx*k.c+dy*k.s,v=-dx*k.s+dy*k.c,a=k.dl/2+r,b=k.gl/2+r;if(Math.abs(u)<a&&Math.abs(v)<b){const pu=a-Math.abs(u),pv=b-Math.abs(v);const nu=pu<pv?Math.sign(u)||1:0,nv=pu<pv?0:Math.sign(v)||1,g=Math.min(pu,pv);f(nu*k.c-nv*k.s,nu*k.s+nv*k.c,g)}}}
function najblizej(p,a,b){const d=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],L=d[0]*d[0]+d[1]*d[1]+d[2]*d[2];let t=((p[0]-a[0])*d[0]+(p[1]-a[1])*d[1]+(p[2]-a[2])*d[2])/L;t=Math.max(0,Math.min(1,t));return[a[0]+d[0]*t,a[1]+d[1]*t,a[2]+d[2]*t]}
// teren gry: budki na północy, chodnik przed blokiem 8 na południu, 5 m za wschodnią bramką (przed ulicą), skarpa przedszkola na zachodzie
export const TEREN={x0:-42,x1:22,y0:-36,y1:24.4};
const hamuj=(v,odl)=>v>0?v*Math.max(0,Math.min(1,odl/1.6)):v; // łagodne zwalnianie w ostatnich 1,6 m
// telefon, gdy drugi palec nie obraca widoku: gałka w bok skręca, a wzrok sam opada na piłkę przy nodze i wraca do poziomu w marszu
function prowadzWzrok(dt){
  if(TRYB.mecz&&TRYB.mecz.wolna)return;
  if(JOY.patrzy){JOY.cisza=0;return}JOY.cisza+=dt;G.az-=JOY.b*Math.abs(JOY.b)*(TRYB.mecz?TRYB.mecz.skret():1.9)*dt;if(JOY.cisza<.6)return;
  const dx=P.x-G.x,dy=P.y-G.y,d=Math.hypot(dx,dy),przed=(dx*Math.cos(G.az)+dy*Math.sin(G.az))>.3*d,idzie=Math.hypot(G.vx,G.vy)>.6;
  const cel=TRYB.mecz&&TRYB.mecz.plecy?-.18:d<3&&przed?-.34:idzie?-.04:null;if(cel!==null)G.poch+=(cel-G.poch)*(1-Math.exp(-dt*2.2))}
// wypycha postać ze ścian, aut, słupków i drzew
export function przeszkody(o,z){pudla(o.x,o.y,.32,z+1,(nx,ny,g)=>{o.x+=nx*g;o.y+=ny*g});for(const [a,e,r] of SLUPKI){if(Math.min(a[2],e[2])>z+1.75)continue;const dx=o.x-a[0],dy=o.y-a[1],d=Math.hypot(dx,dy);if(d<r+.27&&d>1e-6&&Math.abs(a[0]-e[0])+Math.abs(a[1]-e[1])<.4){o.x=a[0]+dx/d*(r+.27);o.y=a[1]+dy/d*(r+.27)}}}
export function krok(dt,gra){
  // gracz
  if(gra&&JOY.wl)prowadzWzrok(dt);const jm=Math.min(1,Math.hypot(JOY.f,JOY.b)),M=TRYB.mecz,jw=M?4.3:3.3,jv=jm<.75?jm/.75*jw:jw+(jm-.75)/.25*(6.1-jw);
  let bieg=JOY.wl?jv>jw+.3:kl.ShiftLeft||kl.ShiftRight;if(M)bieg=M.sprint(bieg,dt);const az_=M&&M.tv?M.azTV:G.az,c=Math.cos(az_),s=Math.sin(az_);let f=(kl.KeyW||kl.ArrowUp?1:0)-(kl.KeyS||kl.ArrowDown?1:0),b=(kl.KeyD||kl.ArrowRight?1:0)-(kl.KeyA||kl.ArrowLeft?1:0);if(jm>0){f=JOY.f;b=JOY.b*(JOY.patrzy||M?1:.3)}const n=Math.hypot(f,b)||1,v=(jm>0?(M&&!bieg?Math.min(jw,jv):jv)*Math.min(1,n/jm):bieg?6.1:M?4.3:3.1)*(f<0?.7:1)*(M?M.tempo:1);f/=n;b/=n;if(!gra){f=b=0}G.wej=f||b?Math.atan2(s*f-c*b,c*f+s*b):null;
  const tx=(c*f+s*b)*v,ty=(s*f-c*b)*v,k=1-Math.exp(-dt*9);G.vx+=(tx-G.vx)*k;G.vy+=(ty-G.vy)*k;G.vx=hamuj(G.vx,TEREN.x1-G.x);G.vx=-hamuj(-G.vx,G.x-TEREN.x0);G.vy=hamuj(G.vy,TEREN.y1-G.y);G.vy=-hamuj(-G.vy,G.y-TEREN.y0);G.x+=G.vx*dt;G.y+=G.vy*dt;
  przeszkody(G,G.z);
  G.x=Math.max(TEREN.x0,Math.min(TEREN.x1,G.x));G.y=Math.max(TEREN.y0,Math.min(TEREN.y1,G.y));
  const zg=ziemia(G.x,G.y);G.vz-=9.81*dt;if(gra&&!M&&kl.Space&&G.z<=zg+.02)G.vz=3.3;G.z+=G.vz*dt;if(G.z<zg){G.z=zg;G.vz=0}
  const sp=Math.hypot(G.vx,G.vy),kr0=G.krok;G.krok+=sp*dt*(bieg?1.35:1.75);if((kr0/Math.PI|0)!==(G.krok/Math.PI|0)&&sp>1&&G.z<=zg+.05)dzwiek('krok');if(G.moc>=0)G.moc=Math.min(1,G.moc+dt/.85);
  // piłka: kroki po 4 ms
  P.ost=Math.max(0,P.ost-dt);let nn=Math.ceil(dt/.004),h=dt/nn;for(let i=0;i<nn;i++)pilka(h);
  // piłka poza terenem: gdy zwolni albo poleci za daleko, ktoś ją odkopuje z najbliższego miejsca na krawędzi
  { const wx=Math.max(TEREN.x0-P.x,P.x-TEREN.x1,0),wy=Math.max(TEREN.y0-P.y,P.y-TEREN.y1,0),w=Math.hypot(wx,wy);P.poza=w>.3?(P.poza||0)+dt:0;
    if(!M&&w>.3&&((P.poza>1.2&&Math.hypot(P.vx,P.vy,P.vz)<1.2)||P.poza>5||w>22)){const x=Math.max(TEREN.x0+1,Math.min(TEREN.x1-1,P.x)),y=Math.max(TEREN.y0+1,Math.min(TEREN.y1-1,P.y)),cx=-4-x,cy=-3-y,l=Math.hypot(cx,cy)||1;P.x=x;P.y=y;P.z=ziemia(x,y)+.35;P.vx=cx/l*7.5;P.vy=cy/l*7.5;P.vz=2.6;P.ost=.2;P.poza=0;dzwiek('kop',.35)} }
  const dx=P.x-G.x,dy=P.y-G.y,d=Math.hypot(dx,dy);
  if(!M&&d<.52&&P.z-G.z<1.7&&P.ost<=0){const nx=dx/(d||1),ny=dy/(d||1),vr=(P.vx-G.vx)*nx+(P.vy-G.vy)*ny;P.x=G.x+nx*.52;P.y=G.y+ny*.52;if(vr<0){const wej=sp>1?1.28:.25;P.vx+=-vr*nx*wej;P.vy+=-vr*ny*wej;if(sp>1){const kx=c*.55+nx*.45,ky=s*.55+ny*.45;P.vx=P.vx*.4+kx*sp*1.32*.6;P.vy=P.vy*.4+ky*sp*1.32*.6}if(-vr>2)dzwiek('odbicie',Math.min(1,-vr/12))}}
}
function odbij(nx,ny,nz,rest,tar=.08){const vn=P.vx*nx+P.vy*ny+P.vz*nz;if(vn>=0)return 0;P.vx-=(1+rest)*vn*nx;P.vy-=(1+rest)*vn*ny;P.vz-=(1+rest)*vn*nz;P.vx*=1-tar;P.vy*=1-tar;return -vn}
function pilka(h){
  const x0=P.x,y0=P.y,z0=P.z,sp=Math.hypot(P.vx,P.vy,P.vz),op=.011*sp;P.vx-=P.vx*op*h;P.vy-=P.vy*op*h;P.vz-=(9.81+P.vz*op)*h;P.x+=P.vx*h;P.y+=P.vy*h;P.z+=P.vz*h;
  const zg=ziemia(P.x,P.y)+P.r;
  if(P.z<zg){const m=podloze(P.x,P.y),tw=Math.max(m[0]>.5?1:0,m[1]>.4?1:0,m[2]>.4?1:0),e=.35,gx=(ziemia(P.x+e,P.y)-ziemia(P.x-e,P.y))/(2*e),gy=(ziemia(P.x,P.y+e)-ziemia(P.x,P.y-e))/(2*e);P.z=zg;
    const u=-P.vz;if(P.vz<0){P.vz=u>.7?u*(tw?.62:.48):0;if(u>1.6){dzwiek('odbicie',Math.min(1,u/9));P.vx*=.93;P.vy*=.93}}
    if(u<=.7){const v=Math.hypot(P.vx,P.vy),a=(tw?.55:1.15)+(tw?.05:.13)*v;if(v>0){const w=Math.max(0,v-a*h);P.vx*=w/v;P.vy*=w/v}if(v>.25||Math.hypot(gx,gy)>.08){P.vx-=gx*7*h;P.vy-=gy*7*h}}}
  pudla(P.x,P.y,P.r,P.z,(nx,ny,g)=>{P.x+=nx*g;P.y+=ny*g;const s=odbij(nx,ny,0,.5);if(s>1)dzwiek('odbicie',Math.min(1,s/12))});
  for(const [a,e,r] of SLUPKI){if(Math.abs(P.x-a[0])>6&&Math.abs(P.x-e[0])>6)continue;const q=najblizej([P.x,P.y,P.z],a,e),dx=P.x-q[0],dy=P.y-q[1],dz=P.z-q[2],d=Math.hypot(dx,dy,dz);if(d<r+P.r&&d>1e-4){const nx=dx/d,ny=dy/d,nz=dz/d;P.x=q[0]+nx*(r+P.r);P.y=q[1]+ny*(r+P.r);P.z=q[2]+nz*(r+P.r);const s=odbij(nx,ny,nz,.62,.03);if(s>1)dzwiek('slupek',Math.min(1,s/14))}}
  for(const B of BRAMKI){const f=(x,y)=>[(x-B.o[0])*B.n[0]+(y-B.o[1])*B.n[1],(x-B.o[0])*B.e[0]+(y-B.o[1])*B.e[1]],[d0]=f(x0,y0),[d1,s1]=f(P.x,P.y),wys=P.z-B.z;
    if(d0<P.r&&d1>=P.r&&Math.abs(s1)<B.w&&wys<B.h&&wys>-.3){P.gole++;P.gol=1;P.w=B}
    if(B.net&&d1>.05&&d1<2.4&&wys<B.h){const t=Math.max(0,1-wys/B.h),gl=1.42*Math.pow(t,1.25)+.05;if(d1>gl&&d0<=gl+.12&&Math.abs(s1)<B.w){P.x-=B.n[0]*(d1-gl);P.y-=B.n[1]*(d1-gl);const vn=P.vx*B.n[0]+P.vy*B.n[1];if(vn>0){P.vx-=vn*1.08*B.n[0];P.vy-=vn*1.08*B.n[1];P.vx*=.55;P.vy*=.55;P.vz*=.6;if(vn>2)dzwiek('siatka',Math.min(1,vn/14))}}
      if(Math.abs(Math.abs(s1)-B.w)<.12&&d1<gl&&d1>.1){const q=Math.sign(s1),vs=(P.vx*B.e[0]+P.vy*B.e[1]);P.vx-=vs*1.1*B.e[0];P.vy-=vs*1.1*B.e[1];P.vx*=.7;P.vy*=.7}}}
  if(Math.abs(P.x)>70||Math.abs(P.y)>60){P.x=-5;P.y=0;P.z=1;P.vx=P.vy=P.vz=0}
}
// --- model piłki: skórzana, przybrudzona, czarne pięciokąty
export function modelPilki(scena){
  const t=(1+Math.sqrt(5))/2,W=[];for(const a of[-1,1])for(const b of[-t,t])W.push([0,a,b],[a,b,0],[b,0,a]);const w=W.map(v=>{const l=Math.hypot(...v);return v.map(q=>q/l)});
  const m=new T.MeshLambertMaterial({color:0xffffff});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 lp;').replace('#include <begin_vertex>','#include <begin_vertex>\nlp=normalize(position);');s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 lp;').replace('#include <map_fragment>',`vec3 q=normalize(lp);float a=-1.,b=-1.;${w.map(v=>`{float d=dot(q,vec3(${v.map(z=>z.toFixed(4)).join(',')}));if(d>a){b=a;a=d;}else if(d>b)b=d;}`).join('')}
    float pc=smoothstep(.932,.940,a);float sz=smoothstep(.0,.012,abs(a-b))*(1.-smoothstep(.920,.932,a)*(1.-pc));float br=.5+.5*sin(q.x*13.+sin(q.y*17.)*2.)*sin(q.z*11.+q.y*7.);vec3 bi=mix(vec3(.60,.57,.48),vec3(.44,.39,.30),br*.6);diffuseColor.rgb*=mix(bi*mix(.45,1.,sz),vec3(.045,.045,.05),pc);`)};
  const o=new T.Mesh(new T.SphereGeometry(P.r,32,22),m);scena.add(o);
  const c=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:plotno(64,64,(g,w,h)=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.75)');q.addColorStop(.45,'rgba(0,0,0,.32)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}),transparent:true,depthWrite:false}));scena.add(c);
  const os=new T.Vector3(),kw=new T.Quaternion();let ox=P.x,oy=P.y;
  return()=>{const dx=P.x-ox,dy=P.y-oy,d=Math.hypot(dx,dy);ox=P.x;oy=P.y;if(d>1e-5){os.copy(V(-dy,dx,0)).normalize();kw.setFromAxisAngle(os,d/P.r);o.quaternion.premultiply(kw)}o.position.copy(V(P.x,P.y,P.z));const z=ziemia(P.x,P.y),w=P.z-z-P.r,s=.42+w*.35;c.position.copy(V(P.x,P.y,z+.012));c.scale.setScalar(s);c.material.opacity=Math.max(0,.95-w*.45)}}
