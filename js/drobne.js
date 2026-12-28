// drobne.js: budki, kiosk, bramki z siatką, słupki i opony, latarnie, barierki
import {T,V,Siatka,mat,tex,plotno,los,ziarno,hex} from './pom.js'; import {U} from '../uklad.js'; import {ziemia} from './teren.js'; import {kol} from './budynki.js'; import {SLUPY} from '../slupy.js';
const b=U.b; export const BRAMKI=[]; export const SLUPKI=[]; // walce do odbić: [a,b,r]
export function drobne(scena,M){
  const S=new Siatka(),vc=o=>mat({...o,vertexColors:true});
  // --- blacha falista na dachy i kiosk
  const fala=(k1,k2,n,zac)=>plotno(256,256,(g,w,h)=>{ziarno(8);const q=g.createLinearGradient(0,0,w/n,0);for(let x=0;x<w;x++){const f=.5+.5*Math.cos(x/w*n*6.2832);g.fillStyle=k1;g.fillRect(x,0,1,h);g.globalAlpha=f*.75;g.fillStyle=k2;g.fillRect(x,0,1,h);g.globalAlpha=1}for(let i=0;i<zac;i++){g.globalAlpha=los(.04,.16);g.fillStyle=los()<.5?'#5d564c':'#ffffff';g.fillRect(los(w),los(h),los(2,14),los(10,90))}g.globalAlpha=.25;g.fillStyle='#2b2f36';g.fillRect(0,h-3,w,3);g.globalAlpha=1},{powt:true});
  const dachN=mat({map:fala('#8f9db0','#c9d5e4',16,60)}),dachS=mat({map:fala('#8d8b86','#bdbab2',16,90)}),blaN=mat({map:fala('#234f96','#3f78c8',12,40)}),blaZ=mat({map:fala('#c79018','#eab53c',14,20)}),blaS=mat({map:fala('#6d6f72','#b2b4b6',10,60)});
  const grz=mat({color:0xb9c4d2});
  const d1=mat({map:tex('budka1')}),d1b=mat({map:tex('budka1b',1)}),d2=mat({map:tex('budka2',1)}),sz=mat({map:tex('szyld')}),dr=mat({color:0x6b4a30}),drc=mat({color:0x3a2a1d}),tynk=mat({color:0xb4b5b0});
  const graf=mat({map:plotno(512,256,(g,w,h)=>{ziarno(77);g.fillStyle='#b9bab6';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){g.globalAlpha=.08;g.fillStyle=los()<.5?'#777':'#fff';g.fillRect(los(w),los(h),los(40),los(30))}g.globalAlpha=.85;g.lineWidth=5;g.lineJoin='round';for(const [k,x,y,s] of [['#2f6fae',60,120,1.1],['#1f1f22',170,150,1],['#2f6fae',280,90,1.2],['#1f1f22',330,170,.9],['#3a7f95',420,130,1]]){g.strokeStyle=k;g.beginPath();g.moveTo(x,y);for(let i=0;i<13;i++)g.quadraticCurveTo(x+los(-30,60)*s,y+los(-60,60)*s,x+los(-26,70)*s,y+los(-45,45)*s);g.stroke()}g.globalAlpha=1})});
  // budka: prostokąt 5 x 4 m, dach namiotowy z okapem
  function budka(cx,cy,o={}){
    const L=o.L||5,G=o.G||4,z0=ziemia(cx,cy-G/2)-.25,zg=ziemia(cx,cy)+.03,ze=zg+2.42,za=zg+3.52,ok=.75,p=[[cx-L/2,cy-G/2],[cx+L/2,cy-G/2],[cx+L/2,cy+G/2],[cx-L/2,cy+G/2]];
    const m=o.m||d2,mb=o.mb||m,uv=o.uv||[0,0,1,1];
    S.sciana(m,p[0],p[1],z0+.2,ze,uv);S.sciana(mb,p[1],p[2],z0+.2,ze,[0,0,.6,1]);S.sciana(mb,p[2],p[3],z0+.2,ze,[0,0,.62,1]);S.sciana(mb,p[3],p[0],z0+.2,ze,[0,0,.6,1]);
    const E=[[cx-L/2-ok,cy-G/2-ok],[cx+L/2+ok,cy-G/2-ok],[cx+L/2+ok,cy+G/2+ok],[cx-L/2-ok,cy+G/2+ok]],zo=ze-.12,md=o.d||dachN;
    for(let i=0;i<4;i++){const A=E[i],B=E[(i+1)%4],W=Math.hypot(A[0]-B[0],A[1]-B[1])/1.3;S.troj(md,[...A,zo],[...B,zo],[cx,cy,za],[0,0],[W,0],[W/2,2.2]);
      S.q(drc,[...A,zo-.13],[...B,zo-.13],[...B,zo],[...A,zo]);S.q(drc,[...B,zo-.13],[...A,zo-.13],p[i].concat(ze-.05),p[(i+1)%4].concat(ze-.05));
      // gąsiory
      const N=[(A[0]-cx),(A[1]-cy)];S.rura(grz,[...A,zo+.03],[cx,cy,za+.04],.075,5)}
    kol([cx,cy],L,G,0,zg+2.6);return{zg,ze,za,p}}
  const y0=27.1;
  const g1=budka(4.0,y0,{m:d1,mb:d1b});S.sciana(sz,[1.62,y0-2.04],[6.25,y0-2.04],2.17,2.53);
  S.rura(mat({color:0xd8d8d6}),[2.25,y0-2.1,g1.zg-.2],[2.25,y0-2.1,g1.zg+1.25],.05,6);S.pud(M.betc,[2.25,y0-2.12],.3,.16,g1.zg+1.2,g1.zg+1.55);
  const g2=budka(11.4,y0,{m:d2,d:dachS});S.pud(M.kom,[11.4,y0],.3,.3,g2.za-.1,g2.za+.32);
  S.rura(M.met,[15.1,y0+.6,g2.zg],[15.1,y0+.6,g2.zg+6.2],.03,5);
  const d3=mat({map:tex('budka3')}),d4=mat({map:tex('budka4')}),gb=mat({map:tex('graf_biel')}),drzw=(k1,k2)=>mat({map:plotno(128,256,(g,w,h)=>{ziarno(k1.charCodeAt(1)+k2.charCodeAt(2));g.fillStyle=k1;g.fillRect(0,0,w,h);for(let i=0;i<7;i++){g.fillStyle=k2;g.globalAlpha=los(.15,.5);g.fillRect(i*18.3,0,17,h);g.globalAlpha=1;g.fillStyle='rgba(0,0,0,.6)';g.fillRect(i*18.3,0,1.6,h)}for(const y of[34,208]){g.fillStyle='#2f3032';g.fillRect(4,y,92,9);g.fillStyle='#77797a';for(const x of[12,40,68])g.fillRect(x,y+3,3,3)}g.fillStyle='#3b3c3e';g.fillRect(100,118,22,30);g.fillStyle='#8b8d8f';g.beginPath();g.arc(111,144,9,0,7);g.fill();g.fillStyle='rgba(30,24,16,.35)';g.fillRect(0,h-30,w,30)})});
  const okap=(g,cx)=>{S.rura(M.met,[cx-3.2,y0-2.8,g.ze-.16],[cx+3.2,y0-2.8,g.ze-.19],.05,7);S.rura(M.met,[cx+2.42,y0-2.75,g.ze-.2],[cx+2.42,y0-2.08,g.ze-.5],.035,6);S.rura(M.met,[cx+2.42,y0-2.08,g.ze-.5],[cx+2.42,y0-2.08,g.zg+.1],.035,6)};
  const drzwi=(g,x,m,w=.95)=>{S.pud(m,[x,y0-2.04],w,.07,g.zg+.05,g.zg+1.98);S.pud(drc,[x,y0-2.03],w+.14,.05,g.zg+.02,g.zg+2.05)},okn=(g,x,z,w,h)=>{S.pud(drc,[x,y0-2.04],w+.12,.07,g.zg+z-.06,g.zg+z+h+.06);S.pud(mat({color:0x3d4a50}),[x,y0-2.07],w,.05,g.zg+z,g.zg+z+h);for(let i=0;i<=Math.round(w/.12);i++)S.rura(M.met,[x-w/2+i*.12,y0-2.11,g.zg+z],[x-w/2+i*.12,y0-2.11,g.zg+z+h],.007,4)};
  const klapa=(g,x,z,w,h,m)=>{S.q(m,[x-w/2,y0-2.05,g.zg+z+h],[x+w/2,y0-2.05,g.zg+z+h],[x+w/2,y0-2.75,g.zg+z+h+.16],[x-w/2,y0-2.75,g.zg+z+h+.16]);S.q(m,[x-w/2,y0-2.75,g.zg+z+h+.16],[x+w/2,y0-2.75,g.zg+z+h+.16],[x+w/2,y0-2.05,g.zg+z+h],[x-w/2,y0-2.05,g.zg+z+h])};
  const ziel=drzw('#4a5f3c','#5f7a4b'),braz=drzw('#4d2f1c','#6d4527'),nieb=drzw('#36526e','#49708f'),czer=drzw('#6b2c22','#84402f');
  okap(g2,11.4);const g3=budka(18.6,y0,{m:d3,mb:d2}),g4=budka(25.8,y0-.1,{m:d4,mb:d2,d:dachS}),g5=budka(33,y0-.2,{m:graf,mb:tynk}),g6=budka(40.2,y0-.4,{m:d2,mb:d2,uv:[0,0,.62,1]});okap(g3,18.6);okap(g4,25.8);
  drzwi(g5,34.3,nieb);S.pud(M.betc,[34.3,y0-2.5],1.3,.7,g5.zg-.2,g5.zg+.1);drzwi(g6,38.9,braz);okn(g6,41.2,.95,1.3,.75);
  const w1=budka(-10.1,y0,{m:d2,mb:d1b,uv:[0,0,.6,1]});drzwi(w1,-11.6,ziel);okn(w1,-9.3,.85,1.5,.62);klapa(w1,-9.3,.85,1.7,.72,czer);okap(w1,-10.1);
  const w2=budka(-17.4,y0+.2,{m:d1b,mb:d1b,d:dachS});drzwi(w2,-16.0,czer);okn(w2,-18.2,.9,1.2,.7);
  { const m=mat({color:0x7a5a3a});for(const [x,y,k] of[[7.6,24.6,0],[8.1,24.9,1],[21.9,24.7,0],[-13.6,24.6,0]]){const z=ziemia(x,y);for(let j=0;j<=k+1;j++)for(let i=0;i<3;i++){S.pud(m,[x,y-.18+i*.18],.6,.02,z+j*.3+.02+i*0,z+j*.3+.10);S.pud(m,[x,y-.2+i*.2],.6,.02,z+j*.3+.16,z+j*.3+.24)}kol([x,y],.62,.45,0,z+.6)}}
  { const t=mat({map:plotno(256,64,(g,w,h)=>{g.fillStyle='#d9a21f';g.fillRect(0,0,w,h);g.strokeStyle='rgba(40,34,20,.55)';g.lineWidth=2;g.strokeRect(4,4,w-8,h-8)})});S.sciana(t,[-10.6,y0-2.03],[-8.6,y0-2.03],ziemia(-9,y0)+1.55,ziemia(-9,y0)+2) }
  {const cx=41,cy=19.3,z=ziemia(35,19);budka(cx,cy,{m:tynk,mb:tynk,L:7.2,G:6});for(let i=0;i<4;i++)S.sciana(gb,[cx-3.63,cy+3-i*1.5],[cx-3.63,cy+1.5-i*1.5],z+.05,z+2.1,i%2?[1,0,0,1]:[0,0,1,1])}
  // drewniane skrzynki i dechy przy budkach
  // --- kiosk: niebieski kontener z żółtym bokiem
  const krat=mat({map:plotno(256,64,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#2c3f58';g.lineWidth=5;g.strokeRect(2,2,w-4,h-4);g.lineWidth=3;for(let i=1;i<16;i++){g.beginPath();g.moveTo(i*16,0);g.lineTo(i*16,h);g.stroke()}for(let i=1;i<4;i++){g.beginPath();g.moveTo(0,i*16);g.lineTo(w,i*16);g.stroke()}}),alphaTest:.4,side:T.DoubleSide});
  { const A=[b.k1_x,b.k1_y],K=[b.k3_x,b.k3_y],L=Math.hypot(K[0]-A[0],K[1]-A[1]),e=[(K[0]-A[0])/L,(K[1]-A[1])/L],n=[-e[1],e[0]],q=(u,d)=>[A[0]+e[0]*u+n[0]*d,A[1]+e[1]*u+n[1]*d],zb=Math.min(b.k1_z,b.k3_z)-.12,k=mat({map:tex('kiosk')}),uv=(u0,u1,z0,z1)=>[(u0+.6)/9.6,(z0+.1)/3.5,(u1+.6)/9.6,(z1+.1)/3.5],UB=5.72,GL=8.4,zz=zb+2.42;
    const kr=Math.atan2(e[1],e[0]);
    S.sciana(k,q(0,0),q(UB,0),zb,zz,uv(.02,UB,.2,2.36));S.sciana(blaN,q(0,GL),q(0,0),zb,zz,[0,0,3,1]);S.sciana(blaN,q(L,GL),q(0,GL),zb,zz,[0,0,3,1]);
    // żółta wnęka i żółty bok południowy
    S.sciana(k,q(UB,1.1),q(L,1.1),zb+.12,zz,uv(5.95,7.75,.42,2.2));S.sciana(blaN,q(UB,0),q(UB,1.1),zb,zz,[0,0,.4,1]);S.sciana(blaZ,q(L,1.1),q(L,GL),zb,zz,[0,0,3.4,1]);S.sciana(M.b8n||blaN,q(L,1.1),q(L,1.15),zb,zz);
    S.pud(M.betc,q((UB+L)/2,.4),L-UB+.6,2.2,zb-.3,zb+.12,kr);S.pud(M.met,q(6.7,.75),.8,.35,zb+.12,zb+.42,kr);
    S.pud(blaN,q((UB+L)/2,.55),L-UB+.05,1.15,zz-.2,zz,kr);
    // daszek z falistej blachy i ażurowa attyka z reklamą
    const zd=zz+.02;S.q(blaS,[...q(-.35,-.55),zd-.22],[...q(L-.9,-.55),zd-.22],[...q(L-.9,1.2),zd+.1],[...q(-.35,1.2),zd+.1],[0,0,6,1]);S.q(blaS,[...q(-.35,1.2),zd+.1],[...q(L-.9,1.2),zd+.1],[...q(L-.9,-.55),zd-.22],[...q(-.35,-.55),zd-.22],[0,0,6,1]);
    S.q(M.papa,[...q(-.1,.3),zz],[...q(L,.3),zz],[...q(L,GL),zz],[...q(-.1,GL),zz]);
    S.q(k,[...q(.3,.55),zz+.12],[...q(L-.4,.55),zz+.12],[...q(L-.55,1.25),zz+.92],[...q(.9,1.25),zz+.92],uv(1.1,7.5,2.66,3.3));S.q(blaN,[...q(L+.45,.1),zz-.1],[...q(L+.45,GL),zz-.1],[...q(L-.5,GL),zz+.95],[...q(L-.5,.9),zz+.95],[0,0,5,1]);S.q(krat,[...q(L-.5,.9),zz+.95],[...q(L-.5,GL),zz+.95],[...q(L+.45,GL),zz-.1],[...q(L+.45,.1),zz-.1],[0,0,5,1]);
    kol(q(L/2,GL/2),L,GL,kr,zz) }
  // --- bramki: rury w biało-czarne pasy, zastrzały, siatka na zachodniej
  const pas=mat({map:plotno(64,256,(g,w,h)=>{ziarno(31);g.fillStyle='#e9e6de';g.fillRect(0,0,w,h);g.fillStyle='#24201d';g.fillRect(0,0,w,h/2);for(let i=0;i<9;i++){const x=los(w),y=los(h);const q=g.createRadialGradient(x,y,1,x,y,los(12,26));q.addColorStop(0,'rgba(104,58,28,.75)');q.addColorStop(1,'rgba(104,58,28,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}for(let i=0;i<230;i++){const x=los(w),y=los(h),r=los(.6,4.4);g.fillStyle=los()<.7?`rgba(112,62,30,${los(.4,.95)})`:'rgba(60,40,28,.8)';g.beginPath();g.ellipse(x,y,r,r*los(.6,2.4),0,0,7);g.fill()}},{powt:true})});
  const siec=(W,H,bw,bh,dz,zi)=>new T.MeshLambertMaterial({map:plotno(W,H,(g,w,h)=>{ziarno(zi);g.clearRect(0,0,w,h);const sx=w/bw,sy=h/bh,D=[];for(let i=0;i<dz;i++)D.push([los(w),los(h*.15,h),los(sx*.7,sx*2.1),los(sy*.8,sy*2.6)]);const zle=(x,y)=>D.some(d=>((x-d[0])/d[2])**2+((y-d[1])/d[3])**2<1),pt=(i,j)=>[i*sx+Math.sin(i*1.7+j*.9)*sx*.14,j*sy+Math.sin(j*1.3+i*.6)*sy*.16];g.lineCap='round';
    for(let j=0;j<=bh;j++)for(let i=0;i<=bw;i++){const a=pt(i+(j%2)*.5,j);for(const e of[-.5,.5]){const c=pt(i+(j%2)*.5+e,j+1),m=[(a[0]+c[0])/2,(a[1]+c[1])/2];const v=los(196,232)|0;g.strokeStyle=`rgb(${v},${v-6},${v-26})`;g.lineWidth=los(3.0,4.2);if(zle(...m)){if(los()<.28){g.beginPath();g.moveTo(...a);g.quadraticCurveTo(a[0]+los(-9,9),a[1]+sy*.8,a[0]+los(-14,14),a[1]+sy*los(1,2.2));g.stroke()}continue}g.beginPath();g.moveTo(...a);g.lineTo(...c);g.stroke()}}g.strokeStyle='#d9d3bd';g.lineWidth=6;g.beginPath();g.moveTo(0,3);g.lineTo(w,3);g.stroke()}),transparent:true,side:T.DoubleSide,depthWrite:false});
  const gesto=m=>{m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.a=clamp(diffuseColor.a*2.1,0.,.96);')};return m};
  const sia=siec(2048,1024,46,25,7,71),sib=siec(1024,1024,18,25,2,72);
  gesto(sia);gesto(sib);
  const siatka=new Siatka();
  for(const [q,tyl,net] of [['GW',-1,true],['G4',1,false]]){
    const r=b[q+'r'],w=b[q+'w']/2,h=b[q+'h'],o=[b[q+'x'],b[q+'y']],e=[-Math.sin(r),Math.cos(r)],n=[Math.cos(r)*tyl,Math.sin(r)*tyl],p=(s,d)=>[o[0]+e[0]*s+n[0]*d,o[1]+e[1]*s+n[1]*d],zz=ziemia(...o),R=.031;
    const gn=(s,d)=>[...p(s,d),ziemia(...p(s,d))-.1];
    for(const s of[-w,w]){S.rura(pas,gn(s,0),[...p(s,0),zz+h],R,10,null,1.15);S.rura(pas,[...p(s,.03),zz+h*.62],gn(s*1.02,1.28),.027,8,null,1.15);SLUPKI.push([gn(s,0),[...p(s,0),zz+h],R],[[...p(s,.03),zz+h*.62],gn(s,1.28),.03])}
    S.rura(pas,[...p(-w-R,0),zz+h],[...p(w+R,0),zz+h],R,10,null,1.15);SLUPKI.push([[...p(-w,0),zz+h],[...p(w,0),zz+h],R]);
    BRAMKI.push({o,e,n,w,h,z:zz,net,gl:1.75});
    if(net){const Nx=34,Ny=22,pt=(i,j)=>{const s=(i/Nx*2-1)*w*(1+.03*j/Ny),t=j/Ny,d=1.42*Math.pow(t,1.25)+Math.sin(t*3.14)*(.09*Math.sin(i/Nx*9.4)+.05*Math.sin(i/Nx*23+2)-.13*Math.sin(i/Nx*3.14)),zg=ziemia(...p(s,d));return[...p(s,d),zz+h-(h-.02)*(t+.10*Math.sin(t*3.14))*1.0*(1)+ (t>=1?(zg-zz):0)]};
      for(let i=0;i<Nx;i++)for(let j=0;j<Ny;j++)siatka.q(sia,pt(i,j+1),pt(i+1,j+1),pt(i+1,j),pt(i,j),[i/Nx,1-(j+1)/Ny,(i+1)/Nx,1-j/Ny]);
      for(const k of[0,Nx])for(let j=0;j<Ny;j++){const a=pt(k,j),c=pt(k,j+1),s=k?w:-w,sz=q=>Math.hypot(q[0]-p(s,0)[0],q[1]-p(s,0)[1])/1.45,A=[...p(s,0),c[2]],B=[...p(s,0),a[2]],ya=1-j/Ny,yc=1-(j+1)/Ny;siatka.troj(sib,A,c,a,[0,yc],[sz(c),yc],[sz(a),ya]);siatka.troj(sib,A,a,B,[0,yc],[sz(a),ya],[0,ya])}
      // wiązania ze szmatek i sznurka na poprzeczce i słupkach
      ziarno(73);const sznur=mat({color:0xd8d2bd});for(let i=0;i<17;i++){const s=(i/16*2-1)*w*.98,q=p(s,0),r2=.05;for(let k=0;k<6;k++){const f=k/6*6.28,f2=(k+1)/6*6.28;S.rura(sznur,[q[0]+n[0]*Math.cos(f)*r2,q[1]+n[1]*Math.cos(f)*r2,zz+h+Math.sin(f)*r2],[q[0]+n[0]*Math.cos(f2)*r2,q[1]+n[1]*Math.cos(f2)*r2,zz+h+Math.sin(f2)*r2],.006,4)}if(i%3==0)S.rura(sznur,[q[0],q[1],zz+h-.04],[q[0]+los(-.05,.05),q[1]+los(-.05,.05),zz+h-los(.16,.38)],.005,4)}}
  }
  siatka.zbuduj(scena,false);
  // --- słupki i opony wzdłuż drogi: tekstura, grubość i pochylenie z prawdziwych słupków na STA_5669 (slupki.py)
  { const mS=[0,1,2,3].map(i=>{const m=tex('slup'+i);m.wrapS=T.RepeatWrapping;return mat({map:m,bumpMap:m,bumpScale:2.2})}),czolo=mat({map:plotno(256,256,(g,w,h)=>{ziarno(44);g.fillStyle='#6a645a';g.fillRect(0,0,w,h);for(let r=126;r>3;r-=los(3,8)){g.strokeStyle=`rgba(${los()<.5?'34,30,26':'150,142,126'},${los(.15,.5)})`;g.lineWidth=los(1,3);g.beginPath();for(let k=0;k<=40;k++){const f=k/40*6.283,q=r*(1+.04*Math.sin(f*3+r));g.lineTo(128+Math.cos(f)*q,128+Math.sin(f)*q)}g.stroke()}for(let i=0;i<13;i++){const f=los(6.28);g.strokeStyle='rgba(16,13,11,.85)';g.lineWidth=los(1.5,5);g.beginPath();g.moveTo(128+los(-16,16),128+los(-16,16));g.quadraticCurveTo(128+Math.cos(f)*60+los(-9,9),128+Math.sin(f)*60+los(-9,9),128+Math.cos(f)*126,128+Math.sin(f)*126);g.stroke()}for(let i=0;i<240;i++){g.fillStyle=`rgba(${los()<.5?'25,24,24':'170,164,150'},.22)`;g.fillRect(los(w),los(h),los(2,9),los(2,6))}})}),zd=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const L=[[-7.4,17.7],[-5.5,17.5],[-4,17.4],[-1,16.9],[1,16.4],[4.5,16.1],[6.3,15.6],[8.5,15.2],[10.6,15],[12.6,14.6],[15,14.3],[17.2,14],[20,13.7],[-19.5,18.6],[-23,18.8]],kam=U.kam.STA_5669,N=30,K=16;
    L.forEach(([x,y],i)=>{ziarno(300+i*37);const wz=i<4?i:(los(4)|0),q=SLUPY[wz],sk=i<4?1:los(.86,1.16),sg=i<4?1:los(.9,1.12),h=q.h*sk,z=ziemia(x,y),ob=i<4?0:los(6.283),wid=Math.atan2(y-kam.y,x-kam.x),pr=[Math.sin(wid+ob),-Math.cos(wid+ob)],do_=[-Math.cos(wid+ob),-Math.sin(wid+ob)],wd=los(-.05,.05);
      const fz=[los(6),los(6),los(6)],sciecie=[los(-.05,.05),los(-.05,.05)],os=v=>{const g=Math.min(7.999,Math.max(0,v)*8),k=g|0,f=g-k;return[(q.r[k]*(1-f)+q.r[k+1]*f)*sg,(q.p[k]*(1-f)+q.p[k+1]*f)*sk+0]};
      // powierzchnia: bruzdy wzdłuż słoi, postrzępiona górna krawędź
      const pt=(a,v)=>{const [r,s]=os(v),gr=1+.045*Math.sin(a*5+fz[0]+v*1.3)+.03*Math.sin(a*11+fz[1]-v*2)+.02*Math.sin(a*19+fz[2]),R=r*gr*(1+.10*Math.pow(1-Math.min(1,v*5),2)),lx=Math.sin(a)*R+s,ly=Math.cos(a)*R+wd*v*h*2,st=v>.93?(v-.93)/.07:0,dz=st*(.012*Math.sin(a*7+fz[1])+.010*Math.sin(a*13+fz[0])+sciecie[0]*Math.sin(a)*r*6+sciecie[1]*Math.cos(a)*r*6);return[x+pr[0]*lx+do_[0]*ly,y+pr[1]*lx+do_[1]*ly,z-.12*(v<0?1:0)+Math.max(0,v)*h+dz]};
      const poz=[],nor=[],uv=[],idx=[];for(let j=-1;j<=K;j++)for(let k=0;k<=N;k++){const a=(k/N-.25)*6.2832,v=j<0?-.01:j/K,P0=pt(a,v),A=pt(a+.09,v),B=pt(a,Math.min(1,v+.05)+(v>.96?0:0)),C=pt(a,Math.max(0,v-.05)),u1=V(...A).sub(V(...P0)),v1=V(...B).sub(V(...C)),n=u1.cross(v1).normalize();if(n.dot(V(...P0).sub(V(x,y,P0[2])))<0)n.negate();poz.push(...V(...P0).toArray());nor.push(...n.toArray());uv.push(k/N,Math.max(0,v))}
      const M1=N+1;for(let j=0;j<=K;j++)for(let k=0;k<N;k++){const a=j*M1+k,b=a+1,c=a+M1,d=c+1;idx.push(a,b,d,a,d,c)}
      const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(poz,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(idx);
      {const A=new T.Vector3().fromArray(poz,0),B=new T.Vector3().fromArray(poz,3),C=new T.Vector3().fromArray(poz,M1*3),nn=B.sub(A).cross(C.sub(A));if(nn.dot(new T.Vector3().fromArray(nor,0))<0){for(let k=0;k<idx.length;k+=3){const w=idx[k+1];idx[k+1]=idx[k+2];idx[k+2]=w}g.setIndex(idx)}}
      const o=new T.Mesh(g,mS[wz]);o.castShadow=true;scena.add(o);
      // wierzch: dwa pierścienie, środek lekko zapadnięty
      const gor=k=>pt((k/N-.25)*6.2832,1),sr=[0,0,0];for(let k=0;k<N;k++){const c=gor(k);for(let e=0;e<3;e++)sr[e]+=c[e]/N}const pi=k=>{const c=gor(k);return[0,1,2].map(e=>sr[e]+(c[e]-sr[e])*.55-(e==2?.006:0))},uu=(k,f)=>[.5+Math.cos(k/N*6.283)*.49*f,.5+Math.sin(k/N*6.283)*.49*f],sd=[sr[0],sr[1],sr[2]-.012];
      for(let k=0;k<N;k++){const t3=(A,B,C,a,b_,c)=>{const n=V(...B).sub(V(...A)).cross(V(...C).sub(V(...A)));n.y>0?S.troj(czolo,A,B,C,a,b_,c):S.troj(czolo,A,C,B,a,c,b_)};t3(gor(k),gor(k+1),pi(k+1),uu(k,1),uu(k+1,1),uu(k+1,.55));t3(gor(k),pi(k+1),pi(k),uu(k,1),uu(k+1,.55),uu(k,.55));t3(pi(k),pi(k+1),sd,uu(k,.55),uu(k+1,.55),[.5,.5])}
      // kępa wyższej trawy u podstawy
      const r0=q.r[0]*sg;for(let k=0;k<95;k++){const a=los(6.283),R=r0*los(.95,2.5),bx=x+Math.cos(a)*R,by=y+Math.sin(a)*R,bh=los(.07,.26)*(1.15-.4*(R/r0-1)),l=los(6.283),d=bh*los(.15,.6),w=los(.0025,.0055),s1=-Math.sin(l)*w,c1=Math.cos(l)*w,j=los(.6,1.15),kk=los()<.1?[.20*j,.19*j,.07*j]:[.055*j,.125*j,.022*j],zz=ziemia(bx,by)-.01;S.troj(zd,[bx-s1,by-c1,zz],[bx+s1,by+c1,zz],[bx+Math.cos(l)*d,by+Math.sin(l)*d,zz+bh],0,0,0,kk)}
      const T1=pt(0,1);SLUPKI.push([[x,y,z],[T1[0],T1[1],z+h],q.r[4]*sg]);
    });
    // opony wkopane do połowy: szeroki bieżnik, starta guma
    const gu=mat({map:plotno(512,128,(g,w,h)=>{ziarno(45);g.fillStyle='#4a4f57';g.fillRect(0,0,w,h);for(let i=0;i<64;i++){g.fillStyle='rgba(18,20,24,.75)';const x=i*8;g.save();g.translate(x,h*.5);g.transform(1,0,.5,1,0,0);g.fillRect(0,-h*.24,2.4,h*.2);g.fillRect(4,h*.04,2.4,h*.2);g.restore()}g.fillStyle='rgba(14,16,19,.8)';for(const y of[.27,.42,.5,.58,.73])g.fillRect(0,h*y,w,2.2);for(let i=0;i<900;i++){g.fillStyle=los()<.55?`rgba(150,148,140,${los(.03,.14)})`:`rgba(20,20,22,${los(.05,.2)})`;g.fillRect(los(w),los(h),los(2,16),los(1,5))}},{powt:true}),side:T.DoubleSide}),pf=[[.185,-.075],[.20,-.088],[.245,-.098],[.285,-.094],[.306,-.072],[.314,-.036],[.316,0],[.314,.036],[.306,.072],[.285,.094],[.245,.098],[.20,.088],[.185,.075]].map(q=>new T.Vector2(...q));
    for(const [x,y,k,gl] of[[-2.9,17.1,-1.81,.055],[5.2,15.8,-1.7,.04],[-16.3,18.4,-1.2,.05]]){const o=new T.Mesh(new T.LatheGeometry(pf,46),gu),n=V(Math.cos(k),Math.sin(k),0),z=ziemia(x,y);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),n.normalize());o.position.copy(V(x,y,z+gl));o.castShadow=true;scena.add(o);const e=[-Math.sin(k),Math.cos(k)];for(const s of[-1,1])SLUPKI.push([[x+e[0]*.25*s,y+e[1]*.25*s,z],[x+e[0]*.10*s,y+e[1]*.10*s,z+.3],.09]);
      for(let i=0;i<70;i++){const s=los()<.5?-1:1,bx=x+e[0]*(.25*s+los(-.1,.1))+los(-.1,.1),by=y+e[1]*(.25*s+los(-.1,.1))+los(-.1,.1),bh=los(.05,.17),l=los(6.283),w=.004,j=los(.6,1.15),zz=ziemia(bx,by)-.01;S.troj(zd,[bx-w,by,zz],[bx+w,by,zz],[bx+Math.cos(l)*bh*.4,by+Math.sin(l)*bh*.4,zz+bh],0,0,0,[.055*j,.125*j,.022*j])}}
  }
  // --- latarnie z kulą
  const kula=mat({color:0xf1efe9,emissive:0x22211f}),mast=mat({color:0x24272b});
  for(const [x,y] of[[b.lampa_x,b.lampa_y],[35.2,-25.8],[3.1,-33.4],[-31.2,-36.2],[-14,-36.3],[-33.5,24.5]]){const z=ziemia(x,y);S.rura(mast,[x,y,z-.1],[x,y,z+1],.075,8);S.rura(mast,[x,y,z+1],[x,y,z+4.85],.045,8,null,1,.035);const o=new T.Mesh(new T.SphereGeometry(.21,20,14),kula);o.position.copy(V(x,y,z+5.03));o.castShadow=true;scena.add(o);SLUPKI.push([[x,y,z],[x,y,z+4.9],.07])}
  // barierki i kosz przy bloku 8
  const rdz=mat({color:0xa8442f});for(const [A,B] of[[[-24.5,-39.2],[-32,-39.2]],[[-24.5,-39.2],[-24.5,-42]]]){const n=Math.round(Math.hypot(A[0]-B[0],A[1]-B[1])/2.5);for(let i=0;i<=n;i++){const x=A[0]+(B[0]-A[0])*i/n,y=A[1]+(B[1]-A[1])*i/n,z=ziemia(x,y);S.rura(rdz,[x,y,z-.1],[x,y,z+.75],.03,6)}S.rura(rdz,[...A,ziemia(...A)+.75],[...B,ziemia(...B)+.75],.028,6)}
  S.rura(mat({color:0xd0481f}),[-20.4,-39,ziemia(-20.4,-39)],[-20.4,-39,ziemia(-20.4,-39)+.7],.17,10,null,1,.21);
  // kamienie i betonowe kloce przy ścieżce do parkingu (widoczne na panoramie)
  for(const [x,y,a,h] of[[21.5,4.2,.55,.42],[25.2,-1.3,.35,.5],[27,-5.2,.5,.35],[27.2,-7.6,.5,.35]]){S.pud(M.bet,[x,y],a,a*.8,ziemia(x,y)-.1,ziemia(x,y)+h,los(1.5));kol([x,y],a,a*.8,0,ziemia(x,y)+h)}
  S.zbuduj(scena);
}
