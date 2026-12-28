// auta.js: auta z parkingu 2004: gładkie nadwozia z przekrojów, detale malowane na teksturze, prawdziwy bok Żuka ze zdjęcia
import {T,V,Siatka,TELEFON,OSZCZ,oddaj,mat,tex,plotno,los,ziarno,hex} from './pom.js'; import {ziemia} from './teren.js'; import {U} from '../uklad.js'; import {kol} from './budynki.js'; import {odbija} from './odbicia.js';
// l długość, s szerokość, h wysokość, zm linia okien, mp/mt maska przód/przy szybie, sb podstawa szyby, dp/dt dach przód/tył, tb podstawa tylnej szyby, kl klapa, ro rozstaw osi, pz zwis przedni, sl słupki
const T_={
 uno:{l:3.64,s:1.55,h:1.41,zm:.90,mp:.74,mt:.89,sb:.98,dp:.40,dt:-1.46,tb:-1.72,kl:.93,ro:2.36,pz:.74,sl:[-.36],prz:'uno',tyl:'pion',zd:'cz',ka:.6},
 polonez:{l:4.32,s:1.65,h:1.40,zm:.90,mp:.75,mt:.92,sb:.86,dp:.20,dt:-1.0,tb:-1.86,kl:1.0,ro:2.51,pz:.80,sl:[-.30,-1.06],prz:'polonez',tyl:'poz',zd:'cz',ka:.6},
 lada:{l:4.13,s:1.62,h:1.44,zm:.91,mp:.86,mt:.94,sb:.78,dp:.34,dt:-.84,tb:-1.20,kl:.93,ro:2.42,pz:.72,sl:[-.26],prz:'lada',tyl:'poz',zd:'chr',ka:1},
 passat:{l:4.57,s:1.70,h:1.48,zm:.95,mp:.76,mt:.95,sb:1.02,dp:.34,dt:-2.0,tb:-2.20,kl:.97,ro:2.62,pz:.86,sl:[-.34,-1.30],prz:'passat',tyl:'poz',zd:'cz'},
 kadett:{l:4.23,s:1.66,h:1.45,zm:.92,mp:.72,mt:.93,sb:1.0,dp:.36,dt:-1.84,tb:-2.04,kl:.94,ro:2.52,pz:.78,sl:[-.32,-1.20],prz:'kadett',tyl:'pion',zd:'cz'},
 golf:{l:3.99,s:1.67,h:1.41,zm:.92,mp:.78,mt:.92,sb:.9,dp:.34,dt:-1.50,tb:-1.84,kl:.95,ro:2.48,pz:.76,sl:[-.36],prz:'golf',tyl:'poz',zd:'cz',ka:.6},
 sedan:{l:4.40,s:1.70,h:1.40,zm:.91,mp:.74,mt:.92,sb:.86,dp:.24,dt:-.90,tb:-1.46,kl:.98,ro:2.55,pz:.84,sl:[-.34],prz:'passat80',tyl:'poz',zd:'cz'},
 focus:{l:4.44,s:1.70,h:1.47,zm:.95,mp:.74,mt:.97,sb:1.16,dp:.38,dt:-1.94,tb:-2.14,kl:1.0,ro:2.61,pz:.84,sl:[-.32,-1.26],prz:'focus',tyl:'pion',zd:'lak'},
 maluch:{l:3.05,s:1.38,h:1.33,zm:.86,mp:.77,mt:.88,sb:.78,dp:.34,dt:-.74,tb:-1.20,kl:.86,ro:1.84,pz:.60,sl:[-.30],prz:'maluch',tyl:'poz',zd:'chr',ka:.75,d2:1},
 cinquecento:{l:3.23,s:1.49,h:1.43,zm:.89,mp:.78,mt:.90,sb:1.00,dp:.42,dt:-1.28,tb:-1.52,kl:.92,ro:2.20,pz:.64,sl:[-.34],prz:'cc',tyl:'pion',zd:'cz',ka:.7,d2:1},
 tico:{l:3.34,s:1.40,h:1.39,zm:.88,mp:.76,mt:.90,sb:1.0,dp:.44,dt:-1.32,tb:-1.56,kl:.92,ro:2.34,pz:.62,sl:[-.26,-1.02],prz:'golf',tyl:'pion',zd:'cz'},
 favorit:{l:3.82,s:1.62,h:1.42,zm:.91,mp:.76,mt:.92,sb:.94,dp:.34,dt:-1.40,tb:-1.72,kl:.95,ro:2.45,pz:.76,sl:[-.32,-1.08],prz:'favorit',tyl:'poz',zd:'cz',ka:.7},
 bus:{l:4.65,s:1.82,h:1.93,zm:1.12,mp:.95,mt:1.14,sb:1.5,dp:.82,dt:-2.18,tb:-2.29,kl:1.16,ro:2.9,pz:.9,sl:[-.1,-1.2],prz:'bus',tyl:'pion',zd:'cz',bag:1}};
const CZ=mat({color:0x1d1e20}),GUM=mat({color:0x1a1a1b}),CHR=mat({color:0xb9bcc0});
const KOLO=plotno(128,128,(g,w,h)=>{const t=(r,k)=>{g.fillStyle=k;g.beginPath();g.arc(64,64,r,0,7);g.fill()};t(64,'#1b1b1c');t(61,'#262627');t(43,'#0f0f10');t(41,'#8f9295');t(36,'#a9acaf');for(let i=0;i<10;i++){const a=i*.6283;g.fillStyle='#2c2d2f';g.beginPath();g.ellipse(64+Math.cos(a)*28,64+Math.sin(a)*28,5.5,3.4,a,0,7);g.fill()}t(15,'#7d8083');t(12,'#b9bbbe');t(5,'#5d5f62')});
const KM=mat({map:KOLO});
const gladz=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};
function lam(p,n=2){for(let k=0;k<n;k++){const q=[p[0]];for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]];q.push([a[0]*.8+b[0]*.2,a[1]*.8+b[1]*.2],[a[0]*.2+b[0]*.8,a[1]*.2+b[1]*.8])}q.push(p[p.length-1]);p=q}return p}
const zlin=(p,x)=>{for(let i=0;i<p.length-1;i++){const [a,b]=[p[i],p[i+1]];if(x<=a[0]&&x>=b[0])return a[1]+(b[1]-a[1])*(a[0]-x)/Math.max(1e-6,a[0]-b[0])}return x>p[0][0]?p[0][1]:p[p.length-1][1]};
// atlas: bok (góra), widok z góry (środek), przód i tył (dół); druga płachta = co i jak mocno odbija
function atlas(a,kolor,sk=1){sk*=OSZCZ?.25:TELEFON?.5:1;const W=1024*sk,H=768*sk,c=document.createElement('canvas'),d=document.createElement('canvas');c.width=d.width=W;c.height=d.height=H;const g=c.getContext('2d'),s=d.getContext('2d');g.scale(sk,sk);s.scale(sk,sk);
  const L=a.l/2+.03,zM=a.h+.06,sW=a.s/2+.03,X=l=>(l+L)/(2*L)*1024,Yb=z=>306-z/zM*300,Yg=w=>412+w/sW*100,Xp=w=>256+w/sW*250,Yp=z=>764-z/zM*240,jas=(k,f)=>{const q=new T.Color(k);q.multiplyScalar(f);return'#'+q.getHexString()};
  const pol=(p,k,m)=>{for(const [q,f] of[[g,k],[s,`rgb(${m},${m},${m})`]]){q.fillStyle=f;q.beginPath();p.forEach((v,i)=>i?q.lineTo(...v):q.moveTo(...v));q.closePath();q.fill()}},pr=(x0,y0,x1,y1,k,m)=>pol([[x0,y0],[x1,y0],[x1,y1],[x0,y1]],k,m),lin=(p,k,w)=>{g.strokeStyle=k;g.lineWidth=w;g.beginPath();p.forEach((v,i)=>i?g.lineTo(...v):g.moveTo(...v));g.stroke()},ow=(x,y,rx,ry,k,m)=>{for(const [q,f] of[[g,k],[s,`rgb(${m},${m},${m})`]]){q.fillStyle=f;q.beginPath();q.ellipse(x,y,rx,ry,0,0,7);q.fill()}};
  pr(0,0,1024,768,kolor,58);const gr=g.createLinearGradient(0,Yb(a.zm),0,Yb(.18));gr.addColorStop(0,'rgba(255,255,255,.10)');gr.addColorStop(.35,'rgba(0,0,0,0)');gr.addColorStop(.8,'rgba(0,0,0,.22)');gr.addColorStop(1,'rgba(40,34,26,.62)');g.fillStyle=gr;g.fillRect(0,0,1024,306);
  const SZ='#2a3238',GU='#111213',cz=a.zd=='lak'?jas(kolor,.8):'#26282a';
  // okna boczne
  const A=a.sb-.16,B=a.dp-.05,C=a.dt+.10,D=a.tb+(a.tyl=='poz'&&a.dt-a.tb>.4?.42:.20),zb=a.zm+.035,zg=a.h-.105,okno=(m)=>[[X(A+m),Yb(zb-m)],[X(B+m*.7),Yb(zg+m)],[X(C-m*.7),Yb(zg+m)],[X(D-m),Yb(zb-m)]];pol(okno(.022),GU,20);
  const kr=[A,...a.sl,D],gd=[B,...a.sl,C];for(let i=0;i<kr.length-1;i++){const e=.035,l0=kr[i]-(i?e:0),l1=kr[i+1]+(i<kr.length-2?e:0),g0=gd[i]-(i?e:0),g1=gd[i+1]+(i<kr.length-2?e:0);pol([[X(l0),Yb(zb)],[X(g0),Yb(zg)],[X(g1),Yb(zg)],[X(l1),Yb(zb)]],SZ,235);g.fillStyle='rgba(8,10,12,.35)';g.fillRect(X(l1)+6,Yb(zb+.17),X(l0)-X(l1)-12,Yb(zb)-Yb(zb+.17))}
  for(const l of a.sl)if(l<-.6||a.sl.length==1)pol([[X(l+.045),Yb(zb-.01)],[X(l+.045),Yb(zg+.01)],[X(l-.045),Yb(zg+.01)],[X(l-.045),Yb(zb-.01)]],a.prz=='uno'||a.prz=='golf'?jas(kolor,.92):GU,40);
  // drzwi, klamki, listwa, próg
  const o1=L-.03-a.pz,o2=o1-a.ro,dz='rgba(0,0,0,.55)';lin([[X(a.sb-.13),Yb(a.zm)],[X(a.sb-.13),Yb(.42)],[X(a.sb-.17),Yb(.26)],[X(a.sl[0]),Yb(.24)],[X(a.sl[0]),Yb(a.zm)]],dz,2.2);if(!a.d2&&a.prz!='uno'&&a.prz!='bus')lin([[X(a.sl[0]-.02),Yb(.24)],[X(o2+.42),Yb(.26)],[X(o2+.36),Yb(.55)],[X((a.sl[1]??D+.1)+.02),Yb(a.zm)]],dz,2.2);
  for(const l of[a.sl[0]+.12,...(!a.d2&&a.prz!='uno'&&a.prz!='bus'?[(a.sl[1]??D+.12)+.13]:[])])pr(X(l-.07),Yb(a.zm-.075),X(l+.07),Yb(a.zm-.105),'#1a1b1c',40);
  pr(X(-L+.12),Yb(.56),X(L-.12),Yb(.50),cz,30);lin([[X(L-.25),Yb(a.mp-.02)],[X(a.sb),Yb(a.zm-.03)],[X(-L+.2),Yb(a.kl-.05)]],'rgba(255,255,255,.16)',2);pr(0,Yb(.235),1024,Yb(0),'#1b1b1a',5);
  for(const o of[o1,o2])for(const [r,k,m] of[[.365,jas(kolor,.72),30],[.345,'#0b0b0b',0]]){ow(X(o),Yb(.30),r/(2*L)*1024,r/zM*300,k,m)}
  pr(X(L-.18),Yb(a.mp-.06),X(L),Yb(a.mp-.18),'#cf7a2a',120);pr(X(-L),Yb(a.kl-.14),X(-L+.14),Yb(a.kl-.36),'#8d1614',120);
  // z góry: maska, szyby, dach
  const wg=a.s/2*.80,wb=a.s/2*.93;pol([[X(a.sb+.02),Yg(-wb)],[X(a.sb+.02),Yg(wb)],[X(a.dp-.02),Yg(wg)],[X(a.dp-.02),Yg(-wg)]],GU,30);pol([[X(a.sb-.03),Yg(-wb+.05)],[X(a.sb-.03),Yg(wb-.05)],[X(a.dp+.03),Yg(wg-.05)],[X(a.dp+.03),Yg(-wg+.05)]],SZ,240);
  pol([[X(a.tb-.02),Yg(-wb)],[X(a.tb-.02),Yg(wb)],[X(a.dt+.02),Yg(wg)],[X(a.dt+.02),Yg(-wg)]],GU,30);pol([[X(a.tb+.03),Yg(-wb+.07)],[X(a.tb+.03),Yg(wb-.07)],[X(a.dt-.03),Yg(wg-.06)],[X(a.dt-.03),Yg(-wg+.06)]],SZ,240);
  lin([[X(L-.08),Yg(-wb*.9)],[X(a.sb+.06),Yg(-wb*.96)],[X(a.sb+.06),Yg(wb*.96)],[X(L-.08),Yg(wb*.9)]],dz,2);for(const e of[-1,1]){lin([[X(L-.2),Yg(e*.36)],[X(a.sb+.12),Yg(e*.44)]],'rgba(255,255,255,.13)',3);lin([[X(a.sb+.02),Yg(e*.1)],[X(a.sb-.16),Yg(e*.1+.42)]],'#0b0b0c',3)}
  // przód
  const R=(w0,z0,w1,z1,k,m)=>pr(Xp(w0),Yp(z1),Xp(w1),Yp(z0),k,m),q=a.s/2,zl=a.mp-.045,lam_=(w0,w1,h,kier=1)=>{for(const e of[-1,1]){const x0=Math.min(e*w0,e*w1),x1=Math.max(e*w0,e*w1);R(x0-.012,zl-h-.012,x1+.012,zl+.012,'#17181a',30);R(x0,zl-h,x1,zl,'#dfe4e6',200);for(let i=1;i<9;i++)lin([[Xp(x0+(x1-x0)*i/9),Yp(zl)],[Xp(x0+(x1-x0)*i/9),Yp(zl-h)]],'rgba(110,120,128,.5)',1.2);if(kier)R(e>0?x1-.075:x0,zl-h,e>0?x1:x0+.075,zl,'#d77f22',150)}},atr=(w,h,n,k='#141516',l='#3a3d40')=>{R(-w,zl-h,w,zl,k,20);for(let i=1;i<n;i++)lin([[Xp(-w),Yp(zl-h*i/n)],[Xp(w),Yp(zl-h*i/n)]],l,2)};
  if(a.prz=='lada'){R(-q*.93,zl-.25,q*.93,zl,'#8e9194',150);R(-.25,zl-.27,.25,zl+.045,'#c8cbcd',200);for(let i=-6;i<7;i++)lin([[Xp(i*.036),Yp(zl+.03)],[Xp(i*.036),Yp(zl-.25)]],'#26282a',4);lam_(.33,.72,.19)}
  else if(a.prz=='golf'){atr(q*.92,.21,6);for(const e of[-1,1]){ow(Xp(e*.60),Yp(zl-.105),24,20,'#c9ced2',210);ow(Xp(e*.60),Yp(zl-.105),14,12,'#eef1f2',230)}ow(Xp(0),Yp(zl-.1),12,11,'#b9bcbf',150)}
  else if(a.prz=='uno'){atr(.36,.15,4);lam_(.38,.72,.17);for(let i=-2;i<3;i++)lin([[Xp(i*.035-.012),Yp(zl-.05)],[Xp(i*.035+.012),Yp(zl-.10)]],'#c4c7ca',4)}
  else if(a.prz=='passat'){lam_(.42,.80,.14);ow(Xp(0),Yp(zl-.06),15,14,'#c4c7ca',160);R(-.55,.20,.55,.33,'#141516',20)}
  else if(a.prz=='focus'){for(const e of[-1,1])pol([[Xp(e*.40),Yp(zl-.12)],[Xp(e*.80),Yp(zl+.02)],[Xp(e*.82),Yp(zl-.10)],[Xp(e*.55),Yp(zl-.19)]],'#d9dee1',210);atr(.33,.09,3);R(-.6,.20,.6,.34,'#141516',20)}
  else if(a.prz=='maluch'){for(const e of[-1,1]){R(e*.52-.11,zl-.20,e*.52+.11,zl-.02,'#17181a',30);ow(Xp(e*.52),Yp(zl-.11),30,27,'#cfd5d8',210);ow(Xp(e*.52),Yp(zl-.11),17,15,'#eef1f2',230);R(e*.52-.10,zl-.27,e*.52+.10,zl-.225,'#d77f22',150)}R(-.10,zl-.10,.10,zl-.05,'#b9bcbf',150)}
  else if(a.prz=='cc'){atr(.40,.06,2);lam_(.42,.70,.14);for(let i=-2;i<3;i++)lin([[Xp(i*.035-.012),Yp(zl-.10)],[Xp(i*.035+.012),Yp(zl-.15)]],'#c4c7ca',4)}
  else{const h=a.prz=='polonez'?.13:.15;atr(.40,h,5);lam_(.42,.80,h);if(a.prz=='bus')ow(Xp(0),Yp(zl-.07),16,15,'#c4c7ca',160);else R(-.05,zl-.09,.05,zl-.04,'#b9bcbf',150)}
  const tab=(z,x)=>{R(-.27+x,z-.065,.27+x,z+.065,'#0c0c0c',20);R(-.26+x,z-.055,.26+x,z+.055,'#f0f0ec',90);g.fillStyle='#1a1a1a';for(let i=0;i<7;i++)if(i!=2)g.fillRect(Xp(x-.20+i*.058),Yp(z+.032),7,11);R(-.26+x,z-.055,-.225+x,z+.055,'#1c3f9a',60)};
  const zdz=(k)=>{R(-q,.34,q,.55,a.zd=='chr'?'#bfc2c5':a.zd=='lak'?kolor:'#2a2c2e',a.zd=='chr'?190:35);if(a.zd=='chr')R(-q,.42,q,.47,'#1d1e1f',20);R(-q,.18,q,.335,'#1a1b1b',10)};zdz();tab(.445,0);
  // tył (przesunięty o 512 px)
  g.save();s.save();g.translate(512,0);s.translate(512,0);const zk=a.kl-.10;zdz();if(a.tyl=='pion')for(const e of[-1,1]){R(e>0?.60:-.80,zk-.42,e>0?.80:-.60,zk,'#a11513',150);R(e>0?.60:-.80,zk-.12,e>0?.80:-.60,zk-.05,'#d77f22',150);R(e>0?.60:-.80,zk-.27,e>0?.80:-.60,zk-.21,'#d8d8d6',150)}else for(const e of[-1,1]){R(e>0?.38:-.80,zk-.20,e>0?.80:-.38,zk,'#a11513',150);R(e>0?.66:-.80,zk-.20,e>0?.80:-.66,zk-.10,'#d77f22',150);R(e>0?.38:-.50,zk-.20,e>0?.50:-.38,zk-.10,'#dcdcda',150)}tab(a.tyl=='pion'?zk-.30:zk-.12,0);lin([[Xp(-.72),Yp(zk-.45)],[Xp(-.72),Yp(zk+.06)],[Xp(.72),Yp(zk+.06)],[Xp(.72),Yp(zk-.45)]],dz,2);g.restore();s.restore();
  ziarno((kolor.charCodeAt(2)*31+a.l*100)|0);g.globalAlpha=.05;for(let i=0;i<260;i++){g.fillStyle=los()<.6?'#4a4234':'#fff';g.fillRect(los(1024),los(180,306),los(2,20),los(1,5))}g.globalAlpha=1;
  const tx=q=>{const t=oddaj(new T.CanvasTexture(q),q);t.anisotropy=8;return t},t=tx(c);t.colorSpace=T.SRGBColorSpace;return{t,s:tx(d),X:l=>X(l)/1024,Yb:z=>1-Yb(z)/768,Yg:w=>1-Yg(w)/768,Xp:w=>Xp(w)/1024,Yp:z=>1-Yp(z)/768}}
const PAM=new Map();
export function auto(sc,S,typ,x,y,kat,kolor,sk=1){
  const a=T_[typ],kl=typ+kolor;if(!PAM.has(kl)){const t=atlas(a,kolor,sk);t.m=odbija(mat({map:t.t}),t.s,{moc:.16});PAM.set(kl,t)}const t=PAM.get(kl),L=a.l/2,W=a.s/2;
  const gor=lam([[L,a.mp-.13],[L-.05,a.mp-.03],[L-.22,a.mp+.015],[a.sb+.05,a.mt],[a.dp-.03,a.h-.035],[(a.dp+a.dt)/2,a.h+.008],[a.dt+.03,a.h-.03],[a.tb+.02,a.kl+.01],[-L+.10,a.kl-.02],[-L+.02,a.kl-.08],[-L,a.kl-.2]],(a.ka||0)>.8?1:2);const ka=1-.62*(a.ka||0);
  const ls=[];for(let i=0;i<=64;i++){const u=i/64;ls.push(L*Math.cos(u*Math.PI)*(1-.0)*1);}ls.splice(1,0,L*.9995);const st=[...new Set([...ls,a.sb,a.sb-.05,a.dp,a.dt,a.tb,a.tb+.05,L-.02,L-.06,-L+.02,-L+.06].map(v=>+Math.max(-L,Math.min(L,v)).toFixed(4)))].sort((p,q)=>q-p);
  const szer=l=>{const k=Math.abs(l)/L;return W*(1-.085*ka*Math.pow(k,5)-.07*ka*Math.pow(k,22))},sek=l=>{const zt=zlin(gor,l),c=Math.max(0,Math.min(1,(zt-a.zm-.04)/(a.h-a.zm-.04))),w=szer(l),zb=Math.min(a.zm+(l>a.sb?(a.mt-a.zm)*0:0),zt-.035),zs=.20+.10*Math.pow(Math.abs(l)/L,14),wr=w*(.93-.165*c);
    const P=[[w*.90,zs],[w*.955,zs+.05],[w*.985,.42],[w,.56],[w*.99,.72],[w*.955,zb]];const zk=zt-.05*(.35+.65*c)-.012;for(const f of[.33,.67,1])P.push([w*.945+(wr-w*.945)*f,zb+(Math.max(zk,zb)-zb)*f]);P.push([wr*.955,zt-.018],[wr*.80,zt-.002],[wr*.4,zt+.012],[0,zt+.016]);return P};
  const M=st.map(sek),n=M[0].length,nn=2*n-1,pos=[],idx=[],pu=(i,j)=>{const lew=j<n?1:-1,k=j<n?j:2*n-2-j,[w,z]=M[i][k];return[st[i],w*lew*-1,z]};
  // osobne wierzchołki dla boku i góry (różne rzuty tekstury), normalne liczone wspólnie
  const N=[];const P3=[];for(let i=0;i<st.length;i++)for(let j=0;j<nn;j++)P3.push(pu(i,j));const nor=P3.map(()=>[0,0,0]),id=(i,j)=>i*nn+j,cr=(A,B,C)=>{const u=B.map((v,k)=>v-A[k]),v=C.map((q,k)=>q-A[k]);return[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]]};const tr=[];
  for(let i=0;i<st.length-1;i++)for(let j=0;j<nn-1;j++){const q=[id(i,j),id(i+1,j),id(i+1,j+1),id(i,j+1)];tr.push([q[0],q[1],q[2],j],[q[0],q[2],q[3],j])}
  let zn=1;{const m=tr[(st.length>>1)*(nn-1)*2+2*(n-2)];const c=cr(P3[m[0]],P3[m[1]],P3[m[2]]);zn=c[2]>0?1:-1}
  for(const q of tr){const c=cr(P3[q[0]],P3[q[1]],P3[q[2]]);for(let k=0;k<3;k++)for(let e=0;e<3;e++)nor[q[k]][e]+=c[e]*zn}
  const c=Math.cos(kat),s=Math.sin(kat),z0=ziemia(x,y),g={p:[],n:[],u:[]},do_=(v,m,uv)=>{g.p.push(x+v[0]*c-v[1]*s,z0+v[2],-(y+v[0]*s+v[1]*c));const h=Math.hypot(...m)||1,mx=m[0]/h,my=m[1]/h;g.n.push(mx*c-my*s,m[2]/h,-(mx*s+my*c));g.u.push(...uv)};
  for(const q of tr){const j=q[3]<n-1?q[3]:nn-2-q[3],gora=j>=8,k=zn>0?[0,1,2]:[0,2,1];for(const e of k){const v=P3[q[e]];do_(v,nor[q[e]],gora?[t.X(v[0]),t.Yg(v[1])]:[t.X(v[0]),t.Yb(v[2])])}}
  // czoło i tył
  for(const [i,f] of[[0,1],[st.length-1,-1]]){const o=[st[i],0,(M[i][0][1]+M[i][n-1][1])/2];for(let j=0;j<nn-1;j++){const A=pu(i,j),B=pu(i,j+1),uv=v=>[t.Xp(v[1]*-f)+(f<0?.5:0),t.Yp(v[2])],kk=f*zn>0?[o,A,B]:[o,B,A];const cc=cr(kk[0],kk[1],kk[2]),ok=cc[0]*f>0?kk:[kk[0],kk[2],kk[1]];for(const v of ok)do_(v,[f,0,.05],uv(v))}}
  const b=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(g.p,3));b.setAttribute('normal',new T.Float32BufferAttribute(g.n,3));b.setAttribute('uv',new T.Float32BufferAttribute(g.u,2));const o=new T.Mesh(b,t.m);o.castShadow=o.receiveShadow=true;sc.add(o);
  // zderzaki, lusterka, koła
  const P=(l,w,z)=>[x+l*c-w*s,y+l*s+w*c,z0+z];if(a.zd!='lak'){const zm=a.zd=='chr'?CHR:CZ;for(const f of[1,-1]){const d=w=>f*(L+.075-.10*ka*Math.pow(Math.abs(w)/W,3)),nn=8;for(let i=0;i<nn;i++){let w0=(-1+2*i/nn)*W*.94,w1=(-1+2*(i+1)/nn)*W*.94;if(f<0)[w0,w1]=[w1,w0];const z0=.345,z1=.535,r=.035;S.q(zm,P(d(w0),w0,z0),P(d(w1),w1,z0),P(d(w1),w1,z1),P(d(w0),w0,z1));S.q(zm,P(d(w0),w0,z1),P(d(w1),w1,z1),P(d(w1)-f*.13,w1,z1+.02),P(d(w0)-f*.13,w0,z1+.02));S.q(zm,P(d(w0)-f*.13,w0,z0-.02),P(d(w1)-f*.13,w1,z0-.02),P(d(w1),w1,z0),P(d(w0),w0,z0));if(a.zd=='chr')S.q(CZ,P(d(w0)+f*.006,w0,.41),P(d(w1)+f*.006,w1,.41),P(d(w1)+f*.006,w1,.46),P(d(w0)+f*.006,w0,.46))}
      for(const e of[1,-1]){const w=e*W*.94,p=[P(d(w),w,.345),P(d(w)-f*.34,e*W*1.0,.345),P(d(w)-f*.34,e*W*1.0,.535),P(d(w),w,.535)];f*e<0?S.q(zm,...p):S.q(zm,p[1],p[0],p[3],p[2])}}
    const d=mat({map:t.t});}
  for(const f of[1,-1]){const zt=f>0?.445:null;if(zt){const q=[[L+.10,.26],[L+.10,-.26]];S.q(t.m2||(t.m2=mat({map:t.t})),P(q[1][0],.26,zt-.055),P(q[0][0],-.26,zt-.055),P(q[0][0],-.26,zt+.055),P(q[1][0],.26,zt+.055),[t.Xp(-.26),t.Yp(zt-.055),t.Xp(.26),t.Yp(zt+.055)])}}
  for(const e of[1,-1]){const p=P(a.sb-.20,e*(W+.05),0);S.pud(CZ,[p[0],p[1]],.08,.17,z0+a.zm+.03,z0+a.zm+.135,kat)}
  if(a.bag)for(const e of[1,-1])S.rura(CZ,P(a.dp-.2,e*W*.62,a.h+.12),P(a.dt+.2,e*W*.62,a.h+.12),.02,5);
  const R=typ=='bus'?.32:.29;for(const l of[L-a.pz,L-a.pz-a.ro])for(const e of[1,-1])kolo(S,P,l,e,W-.015,R,kat,KM);
  kol([x,y],a.l+.1,a.s+.05,kat,z0+a.h)}
function kolo(S,P,l,e,W,R,kat,m){S.rura(GUM,P(l,e*(W-.17),R),P(l,e*W,R),R,18);S.rura(GUM,P(l,e*W,R),P(l,e*(W+.022),R),R,18,null,1,R*.93);const n=20,o=P(l,e*(W+.022),R);for(let i=0;i<n;i++){const a=i/n*6.2832*e,b=(i+1)/n*6.2832*e,p=t=>P(l+Math.cos(t)*R*.93,e*(W+.022),R+Math.sin(t)*R*.93),u=t=>[.5+Math.cos(t)*.485,.5+Math.sin(t)*.485];S.troj(m,o,p(b),p(a),[.5,.5],u(b),u(a))}}
// Żuk: bok prosto ze zdjęcia STA_5669, reszta bryły dopasowana do jego obrysu
function zuk(S,x,y,kat){
  const c=Math.cos(kat),s=Math.sin(kat),z0=ziemia(x,y),P=(l,w,z)=>[x+l*c-w*s,y+l*s+w*c,z0+z],m=mat({map:tex('zuk')}),W=.88,px=p=>[p[0]/780*5.8-2.9+.59,(390-p[1])/390*2.9-.48],uv=p=>[p[0]/780,1-p[1]/390];
  const O=[[21,178],[25,26],[62,16],[384,17],[400,23],[401,75],[470,74],[512,80],[530,92],[575,160],[592,186],[600,214],[600,284],[556,286],[466,276],[376,271],[368,236],[28,218]],zi=mat({color:0x4e8577}),zc=mat({color:0x35584c}),pl=mat({color:0x2c4b9c}),sz=mat({color:0x2f3a42});
  const tri=T.ShapeUtils.triangulateShape(O.map(p=>new T.Vector2(p[0],-p[1])),[]);for(const e of[1,-1])for(const t of tri){const q=t.map(i=>P(px(O[i])[0],e*W,px(O[i])[1])),u=t.map(i=>uv(O[i]));const A=V(...q[0]),n=V(...q[1]).sub(A).cross(V(...q[2]).sub(A)),b=V(...P(0,e,0)).sub(V(...P(0,0,0)));n.dot(b)>0?S.troj(m,...q,...u):S.troj(m,q[0],q[2],q[1],u[0],u[2],u[1])}
  const kl=[zc,pl,pl,pl,zi,zi,zi,zi,sz,zi,zi,zi,CZ,CZ,CZ,CZ,CZ,pl];for(let i=0;i<O.length;i++){const a=px(O[i]),b=px(O[(i+1)%O.length]);S.q(i==0?pl:kl[i],P(a[0],-W,a[1]),P(b[0],-W,b[1]),P(b[0],W,b[1]),P(a[0],W,a[1]));S.q(i==0?pl:kl[i],P(a[0],W,a[1]),P(b[0],W,b[1]),P(b[0],-W,b[1]),P(a[0],-W,a[1]))}
  // przód: atrapa, światła, zderzak
  const f=px([601,240]),B=(q,l,w,dl,dw,za,zg)=>{const p=P(l,w,0);S.pud(q,[p[0],p[1]],dl,dw,z0+za,z0+zg,kat)};B(CZ,f[0]+.02,0,.04,.8,.66,.92);for(let i=0;i<4;i++)B(CHR,f[0]+.045,0,.01,.76,.69+i*.06,.70+i*.06);for(const e of[-1,1]){S.rura(CHR,P(f[0]-.02,e*.60,.80),P(f[0]+.05,e*.60,.80),.105,16);S.rura(mat({color:0xe6eaec}),P(f[0]+.05,e*.60,.80),P(f[0]+.056,e*.60,.80),.09,16,null,1,.001);B(mat({color:0xc8701f}),f[0]+.02,e*.60,.05,.12,.56,.63)}B(CHR,f[0]+.08,0,.07,1.7,.40,.51);B(mat({color:0xeeeeea}),f[0]+.12,0,.012,.5,.52,.62);
  const T0=px([400,60]);B(CZ,-.55,0,3.3,1.2,.46,.72);
  const kz=mat({map:plotno(128,128,(g)=>{const t=(r,k)=>{g.fillStyle=k;g.beginPath();g.arc(64,64,r,0,7);g.fill()};t(64,'#38332c');t(60,'#4a4339');t(42,'#2a2622');t(40,'#7c8a80');t(34,'#6a786e');for(let i=0;i<8;i++){const a=i*.785;g.fillStyle='#262320';g.beginPath();g.arc(64+Math.cos(a)*26,64+Math.sin(a)*26,4.5,0,7);g.fill()}t(14,'#8c978f');t(9,'#565d57')})});
  for(const l of[px([513,0])[0],px([183,0])[0]])for(const e of[1,-1])kolo(S,P,l,e,W-.03,.335,kat,kz);
  kol([x+(-.0)*c,y],4.6,1.85,kat,z0+2.4)}
export function auta(scena){
  const S=new Siatka(),PI=Math.PI,z=PI,A=(...q)=>auto(scena,S,...q);
  // odległości z wysokości aut na zdjęciach; pr() przesuwa po promieniu aparatu STB_5670, żeby w kadrze zostały na miejscu
  const kS=U.kam.STB_5670,pr=(x,y,X)=>{const k=(X-kS.x)/(x-kS.x);return[X,kS.y+(y-kS.y)*k]};
  A('uno',...pr(33.4,.9,37.6),z-.33,'#8e1b22');A('sedan',...pr(34.4,-2.0,41),z-.2,'#23262b');A('uno',...pr(33.6,-4.3,42.4),z-.45,'#b3262a');A('polonez',...pr(33.4,-7.0,42.8),z-.62,'#a81c20');A('golf',...pr(33.5,-9.9,43.4),z-.50,'#27666e');A('bus',...pr(38.6,-6.0,49.6),PI/2,'#2456a8',.5);
  { const [x,y]=pr(37,-13.2,50.5),zz=ziemia(x,y),b=mat({map:plotno(256,192,(g,w,h)=>{g.fillStyle='#d5d6d2';g.fillRect(0,0,w,h);g.strokeStyle='rgba(90,92,90,.5)';g.lineWidth=2;for(let i=0;i<7;i++){g.beginPath();g.moveTo(i*42,0);g.lineTo(i*42,h);g.stroke()}g.strokeRect(1,1,w-2,h-2);g.fillStyle='rgba(120,100,70,.25)';for(let i=0;i<40;i++)g.fillRect(los(w),los(h),los(8),los(26))})});S.pud(b,[x,y],3.6,2.1,zz+.75,zz+2.7,.1);S.pud(CZ,[x,y],3.7,1.2,zz+.45,zz+.75,.1);S.pud(mat({color:0xcfd0cc}),[x+2.7,y+.27],1.6,1.8,zz+.45,zz+2,.1);for(const l of[-1.1,2.6])for(const e of[-1,1])S.rura(GUM,[x+l,y+e*.75,zz+.35],[x+l,y+e*1.0,zz+.35],.35,14);kol([x+.7,y],5.4,2.1,.1,zz+3) }
  A('sedan',...pr(34.6,-14.6,43.6),PI/2+.1,'#1f2430');A('sedan',...pr(34.6,-19.4,43.6),-PI/2,'#6f7681');A('focus',...pr(38.6,-22.5,49.5),PI/2,'#2a50b4',.5);A('passat',...pr(34.7,-24.4,43),PI/2,'#d9d6c6');A('golf',38.2,-26,PI/2,'#2d5f86',.5);A('kadett',...pr(34.8,-29.6,42.6),PI/2,'#a5452f');A('lada',42.4,-42.6,PI/2,'#cfc6a8');A('kadett',37.6,-38,PI/2,'#cdd0d2',.5);
  for(const [q,x,y,k,f] of[['uno',47,-63.6,1.57,'#8e1b22'],['golf',50,-63.4,1.57,'#2d5f86'],['kadett',58,-63.6,-1.57,'#cdd0d2'],['lada',52,-80.3,-1.57,'#cfc6a8'],['sedan',63,-80.4,-1.57,'#6f7681']])A(q,x,y,k,f,.5); // miejsca postojowe przy skręcie ulicy
  A('golf',-3.6,25.6,PI/2+.2,'#a21f28');A('sedan',-6.2,-35.4,.02,'#232f4a');A('sedan',-34.6,-40.6,.12,'#1d2a2c',.5);A('golf',-39.6,-41.2,.1,'#2d5f86',.5);A('passat',-45.6,-43.6,.25,'#2b3036',.5);A('uno',-56.2,-49.5,1.57,'#5d7f9c',.5);A('lada',-56.2,-54.6,1.57,'#7e2a24',.5);
  // modele dodane później: maluch, cinquecento, tico, favorit w wolnych miejscach
  A('maluch',37.7,-32.2,PI/2,'#d8c9a0');A('maluch',46.8,-24.4,-PI/2+.05,'#b5382e');A('cinquecento',47.2,-15.2,PI/2,'#d2b32c');A('tico',53.6,-14.2,PI/2,'#7d8c94',.5);A('favorit',53.8,-23.6,-PI/2,'#3c6a4a',.5);A('cinquecento',38.2,-43.4,PI/2,'#2e6f8e',.5);A('maluch',-49.6,-54.2,0,'#5f7f9a',.5);A('favorit',-49.8,-58.4,0,'#a9a7a0',.5);
  zuk(S,27.05,19.5,-1.34);S.zbuduj(scena)}
