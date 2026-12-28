// budynki.js: bloki, punktowce, przedszkole, tło
import {T,V,Siatka,mat,tex,plotno,los,ziarno,hex} from './pom.js'; import {U} from '../uklad.js'; import {ziemia} from './teren.js'; import {odbija} from './odbicia.js';
const b=U.b; export const KOLIZJE=[]; // {o:[x,y],dl,gl,kat,z1}
export const kol=(o,dl,gl,kat,z1)=>KOLIZJE.push({x:o[0],y:o[1],dl,gl,c:Math.cos(kat),s:Math.sin(kat),z1});
const ram=(o,kat)=>{const c=Math.cos(kat),s=Math.sin(kat);return (u,n)=>[o[0]+u*c-n*s,o[1]+u*s+n*c]};
const M={};
export function materialy(){
  M.bet=mat({color:0xa9a49a});M.betc=mat({color:0x8f8a80});M.papa=mat({color:0x55524e});M.bial=mat({color:0xd9d8d4});M.sciana=mat({color:0xc1bbb2});M.czer=mat({color:0xb5403c});M.bram=mat({color:0x2d2f33});M.kom=mat({color:0xb09a86});M.met=mat({color:0x4c4a47});M.plyta=mat({color:0x9a7d62});
  const ms=(n,p)=>{const t=tex(n+'_s.png',p);t.colorSpace=T.NoColorSpace;return t};M.b8e=odbija(mat({map:tex('b8e',1)}),ms('b8e',1),{kom:[16,5.5],rozrzut:.07,moc:.2});M.b8w=odbija(mat({map:tex('b8w',1)}),ms('b8w',1),{kom:[13,5.5],rozrzut:.07,moc:.2});M.p1t=odbija(mat({map:tex('p1_tyl')}),ms('p1_tyl'),{kom:[13,5.6],rozrzut:.07,moc:.17});M.p1p=mat({map:tex('p1_przod')});M.p2t=odbija(mat({map:tex('p2_tyl')}),ms('p2_tyl'),{kom:[13,5.6],rozrzut:.07,moc:.2});M.p2p=mat({map:tex('p2_przod')});M.bok=mat({map:tex('p_bok',1)});
  M.pn=mat({map:tex('przed_n')});M.ps=mat({map:tex('przed_s')});M.pl=mat({map:tex('przed_l')});M.tynk=mat({color:0xa9a7a2});
  M.bar=mat({map:plotno(256,96,(g,w,h)=>{g.clearRect(0,0,w,h);g.fillStyle='#4a4b4d';g.fillRect(0,2,w,7);g.fillRect(0,h-12,w,6);for(let x=2;x<w;x+=12.8)g.fillRect(x,4,3,h-10)}),transparent:false,alphaTest:.35,side:T.DoubleSide});
  M.piw=mat({map:plotno(256,64,(g,w,h)=>{g.fillStyle='#8d887e';g.fillRect(0,0,w,h);g.fillStyle='#6f6a62';g.fillRect(0,0,w,3);for(const x of[60,180]){g.fillStyle='#2b2926';g.fillRect(x,18,34,20);g.strokeStyle='#59544c';for(let i=0;i<5;i++){g.beginPath();g.moveTo(x+3+i*7,18);g.lineTo(x+3+i*7,38);g.stroke()}}},{powt:true})});
  return M}
// punktowiec W-70: fasada zachodnia ze zdjęcia, balkony jako bryły
function punktowiec(S,q,t,sz={}){
  const r=b[q+'r'],e=[-Math.sin(r),-Math.cos(r)],n=[-Math.cos(r),Math.sin(r)],O=[b[q+'x'],b[q+'y']],J=b[q+'z']; // n: na zewnątrz (zachód)
  const p=(u,d=0)=>[O[0]+u*e[0]+d*n[0],O[1]+u*e[1]+d*n[1]],z=v=>J-v,uv=(u0,u1,v0,v1)=>[(u0+3.9)/17.85,1-(v1+1.6)/15.6,(u1+3.9)/17.85,1-(v0+1.6)/15.6];
  const Mt=M[t+'t'],Mp=M[t+'p'],G=17.3,dn=15.4;
  S.sciana(Mt,p(-3.79),p(13.86),z(13.98),z(-1.55),uv(-3.79,13.86,-1.55,13.98)); S.sciana(M.piw,p(-3.79),p(13.86),z(dn),z(13.98),[0,0,3,1]);
  // ściana północna: płasko do 12,5 m, dalej ryzalit klatki
  const B=(u0,u1)=>[1-u1/17.2,0,1-u0/17.2,1],zb0=z(14.18),zb1=z(-1.79);
  S.sciana(M.bok,p(-3.79,-12.5),p(-3.79,0),zb0,zb1,B(0,12.5));S.sciana(M.sciana,p(-5.4,-12.5),p(-3.79,-12.5),z(dn),zb1-.35);S.sciana(M.bok,p(-5.4,-G),p(-5.4,-12.5),zb0,zb1-.35,B(12.5,17.2));
  S.sciana(M.piw,p(-3.79,-12.5),p(-3.79,0),z(dn),zb0,[0,0,2,1]);S.sciana(M.piw,p(-5.4,-G),p(-5.4,-12.5),z(dn),zb0,[0,0,1,1]);
  // południe (odbicie) i wschód
  S.sciana(M.bok,p(13.86,0),p(13.86,-G),zb0,zb1,[1,0,1-G/17.2,1]);S.sciana(M.piw,p(13.86,0),p(13.86,-G),z(dn),zb0,[0,0,3,1]);
  S.sciana(Mt,p(13.86,-G),p(-5.4,-G),z(13.98),z(-1.55),uv(-3.79,13.86,-1.55,13.98));
  // attyka i dach
  const D=z(-1.2);S.q(M.papa,[...p(-3.79,-G),D],[...p(-3.79,0),D],[...p(13.86,0),D],[...p(13.86,-G),D]);S.q(M.papa,[...p(-5.4,-G),D-.35],[...p(-5.4,-12.5),D-.35],[...p(-3.79,-12.5),D-.35],[...p(-3.79,-G),D-.35]);
  const kr=-Math.PI/2-r; for(const [u,d,a,c,h] of sz.dach||[[2.7,-3,2.6,2,.75],[8,-3.4,.9,.7,.75],[5,-9,4,3,.9],[11,-10,1,.7,.6]]){const [x,y]=p(u,d);S.pud(M.kom,[x,y],a,c,D,D+h+.35,kr);S.pud(M.betc,[x,y],a+.25,c+.25,D+h+.35,D+h+.45,kr)}
  for(const [u,h] of [[6.2,2.6],[7.1,1.7],[11.8,1.2]]){const [x,y]=p(u,-3.4);S.rura(M.met,[x,y,D],[x,y,D+h],.025,5)}
  // balkony
  const PR=1.3,gr=.16,k5=t=='p1';
  for(const [u0,u1,lewy] of [[-3.62,-.08,true],[9.95,13.6,false]]){
    const wN=(lewy?(k5?M.bial:M.czer):M.czer),wS=(lewy?M.czer:M.bial);
    const bok=(ua,ub,zew,wew)=>{ // ścianka boczna: ua<ub
      S.sciana(zew[0],p(ua,0),p(ua,PR),z(dn-.4),z(-.32));S.sciana(zew[1],p(ub,PR),p(ub,0),z(dn-.4),z(-.32));S.sciana(M.bial,p(ua,PR),p(ub,PR),z(dn-.4),z(-.32))};
    bok(u0,u0+gr,[wN,M.bial]);bok(u1-gr,u1,[M.bial,wS]);
    S.pud(M.betc,p((u0+u1)/2,PR/2+.08),u1-u0+.3,PR+.2,z(-.3),z(-.48),kr);
    for(let k=0;k<5;k++){const zp=2.8*(k+1)-.12;S.pud(M.kom,p((u0+u1)/2,PR/2+.03),u1-u0-.02,PR+.06,z(zp+.17),z(zp),kr);
      const a=u0+gr,c=u1-gr,pl=lewy?[a,a+1.52]:[c-1.55,c],bb=lewy?[a+1.52,c]:[a,c-1.55],zt=lewy?[pl[0]+.12,pl[1]+.12]:[Math.min(12.02,99),13.62],vt=[2.8*k+1.27,2.8*k+2.6];
      S.sciana(Mp,p(pl[0],PR),p(pl[1],PR),z(2.8*k+2.76),z(2.8*k+1.5),uv(...zt,...vt));S.sciana(M.czer,p(pl[1],PR-.03),p(pl[0],PR-.03),z(2.8*k+2.76),z(2.8*k+1.5));
      const spec=sz.bal&&sz.bal[(lewy?'L':'P')+k]; if(spec){S.sciana(spec===1?Mp:spec,p(bb[0],PR),p(bb[1],PR),z(2.8*k+2.7),z(2.8*k+1.55),uv(bb[0]+.1,bb[1]+.14,2.8*k+1.32,2.8*k+2.55));}
      else S.sciana(M.bar,p(bb[0],PR),p(bb[1],PR),z(2.8*k+2.76),z(2.8*k+1.6),[0,0,(bb[1]-bb[0])/2,1])}}
  const [cx,cy]=p(5.03,-G/2+.6);kol([cx,cy],17.8,G+1.4,kr,99);
}
const plyty=()=>M.plyty||(M.plyty=mat({map:tex('szczyt')})); // ściana szczytowa bez okien z IMG_0753
// blok W-70 (blok 8 i bliźniak): dwa człony ze zdjęć + skrzydło za rogiem
function blokDlugi(S,q,opc={}){
  const X=b[q+'x'],yE=b[q+'yE'],yW=yE-(opc.uskok??3.1),J=(b[q+'zE']+b[q+'zW'])/2,z=v=>J-v,dn=15.6,GL=11.8,t=.22,SZC=opc.surowy?plyty():M.bial;
  S.sciana(M.b8e,[X+21.62,yE],[X,yE],z(13.98),z(-1.32),[0,.0,1,1]);S.sciana(M.b8w,[X,yW],[X-16.31,yW],z(13.98),z(-1.32),[0,0,1,1]);
  S.sciana(M.piw,[X+21.62,yE],[X,yE],z(dn),z(13.98),[0,0,5,1]);S.sciana(M.piw,[X,yW],[X-16.31,yW],z(dn),z(13.98),[0,0,4,1]);
  // ocieplone szczyty: białe, wystają 0,2 m przed fasadę
  S.pud(opc.surowy?M.sciana:M.bial,[X-.12,(yE+yW)/2+.05],.24,yE-yW+.3,z(dn),z(-1.42));S.pud(SZC,[X-16.31-.3,yW-GL/2+.12],.6,GL+.24,z(dn),z(-1.42));S.pud(opc.surowy?M.sciana:M.bial,[X+21.62+.1,yE-1.9],.2,4,z(dn),z(-1.42));
  S.sciana(M.b8w,[X-16.31,yW-GL],[X,yW-GL],z(13.98),z(-1.32));S.sciana(M.b8e,[X,yW-GL],[X+21.62,yW-GL],z(13.98),z(-1.32));
  S.q(M.papa,[X-16.31,yW-GL,z(-1.1)],[X,yW-GL,z(-1.1)],[X,yW,z(-1.1)],[X-16.31,yW,z(-1.1)]);S.q(M.papa,[X,yW-GL,z(-1.1)],[X+21.6,yW-GL,z(-1.1)],[X+21.6,yE,z(-1.1)],[X,yE,z(-1.1)]);
  kol([X+10.8,yE-7],22.2,14,0,99);kol([X-8.2,yW-6],17,12,0,99);
  // skrzydło północ-południe: biały szczyt od północy cofnięty o 4 m
  const W0=X+21.62,W1=W0+11.6,yN=yE-3.9,yS=yN-48; S.sciana(opc.surowy?SZC:(M.bialz=M.bialz||mat({color:0xa9b2be})),[W1,yN],[W0+5,yN],z(dn),z(-1.3));S.sciana(M.b8w,[W0+5,yN],[W0,yN],z(13.98),z(-1.3),[0,0,.31,1]);S.sciana(M.betc,[W0+5,yN],[W0,yN],z(dn),z(13.98));if(q=='B8'){S.pud(M.bial,[X-15.6,yN-9.3],5.2,8,z(dn),z(-1.35))}
  const yb=yN-10.3,W2=W1+1.8,ye=yb-21.62; // dane: Street View 2025 i szczyt na IMG_0775/0733 z 2004
  S.sciana(M.b8w,[W1,yb],[W1,yN-3.6],z(13.98),z(-1.32),[.50,0,.962,1]);S.sciana(M.p2t,[W1,yN-3.6],[W1,yN],z(13.98),z(-1.32),[.779,.001,.98,.982]);
  S.sciana(M.b8e,[W2,ye],[W2,yb],z(13.98),z(-1.32));S.sciana(M.b8w,[W2,yS],[W2,ye],z(13.98),z(-1.32));S.sciana(M.sciana,[W2,yb],[W1,yb],z(dn),z(-1.42));S.sciana(M.betc,[W2,yS],[W2,yb],z(dn),z(13.98));S.q(M.papa,[W1,yS,z(-1.1)],[W2,yS,z(-1.1)],[W2,yb,z(-1.1)],[W1,yb,z(-1.1)]);
  for(let i=0;i<3;i++)S.sciana(M.b8w,[W0,yN-i*16],[W0,yN-(i+1)*16],z(13.98),z(-1.32));
  {const c=M.ciem||(M.ciem=mat({color:0x2f2a30})),y1=yN-.12,y0=yN-3.5,ym=(y0+y1)/2,PR=1.3; // białe ścianki, ciemne płyty, daszek
   for(const y of[y0+.08,y1-.08])S.pud(M.bial,[W1+PR/2,y],PR,.16,z(14.6),z(-.15));for(let k=0;k<5;k++){S.pud(M.kom,[W1+PR/2,ym],PR+.04,y1-y0-.3,z(2.8*(k+1)+.05),z(2.8*(k+1)-.12));if(k!=1)S.pud(c,[W1+PR,ym+(k%2?.85:-.85)],.05,1.55,z(2.8*k+2.76),z(2.8*k+1.5));S.sciana(M.bar,[W1+PR,y0+.16],[W1+PR,y1-.16],z(2.8*k+2.76),z(2.8*k+1.6),[0,0,1.6,1])}
   S.pud(M.papa,[W1+PR/2+.05,ym],PR+.3,y1-y0+.2,z(-.12),z(-.26));S.q(c,[W1+PR+.15,y0,z(.22)],[W1+PR+.15,y1,z(.22)],[W1+PR-.05,y1,z(-.16)],[W1+PR-.05,y0,z(-.16)]);S.q(c,[W1+PR-.05,y0,z(-.16)],[W1+PR-.05,y1,z(-.16)],[W1+PR+.15,y1,z(.22)],[W1+PR+.15,y0,z(.22)])}
  for(const y of[yb-4.2,ye-7]){const zz=z(dn-.35);S.pud(M.met,[W2+.95,y],2.1,3.2,zz+2.4,zz+2.6);for(const e of[-1.12,1.12])S.pud(M.betc,[W2+.8,y+e],1.6,.14,zz-.6,zz+2.4);S.sciana(M.bram,[W2+.05,y-1],[W2+.05,y+1],zz-.3,zz+2.3)}
  kol([W1+.9,(yb+yS)/2],1.8,yb-yS,0,99);
  S.sciana(SZC,[W0,yS],[W1,yS],z(dn),z(-1.3));S.sciana(M.betc,[W1,yb],[W1,yN],z(dn),z(13.98));S.sciana(M.betc,[W0,yN],[W0,yS],z(dn),z(13.98));S.q(M.papa,[W0,yS,z(-1.1)],[W1,yS,z(-1.1)],[W1,yN,z(-1.1)],[W0,yN,z(-1.1)]);kol([W0+5.8,yN-24],11.6,48,0,99);
  // klatki: daszek i ścianki portalu (drzwi, schodki i poręcze w detale.js)
  for(const [u,y] of [[4.2,yE],[17.4,yE],[21.62+9.24,yW]]){const x=X+21.62-u,zz=z(dn-.35);S.pud(M.met,[x,y+.95],3.2,2.1,zz+2.52,zz+2.72);S.pud(M.betc,[x+1.12,y+.8],.14,1.6,zz-.6,zz+2.52);S.pud(M.betc,[x-1.12,y+.8],.14,1.6,zz-.6,zz+2.52);S.sciana(M.bram,[x+1.05,y+.05],[x-1.05,y+.05],zz-.3,zz+2.52)}
  if(opc.nr){const m=mat({map:plotno(64,96,(g,w,h)=>{g.fillStyle='#1d4f9c';g.fillRect(0,0,w,h);g.strokeStyle='#fff';g.lineWidth=3;g.strokeRect(3,3,w-6,h-6);g.fillStyle='#fff';g.font='bold 56px sans-serif';g.textAlign='center';g.fillText(opc.nr,w/2,h-22);g.fillRect(12,9,w-24,2.5);g.fillRect(16,14,w-32,2)})});S.sciana(m,[X-15.85,yW+.03],[X-16.45,yW+.03],z(12.75),z(11.9))}
}
function przedszkole(S){
  const xs=b.PSx,ys=b.PSy,xn=b.PNx,yn=b.PNy,w=b.PNw,z0=b.PNb,z1=b.PNt; const xl=xn-7.4;
  S.sciana(M.pn,[xn,yn],[xn,yn+w],z0-.25,z1);S.sciana(M.ps,[xs,ys-7.7],[xs,ys],b.PSb-.35,b.PSt);S.sciana(M.betc,[xn,yn],[xn,yn+w],z0-1.6,z0-.25);S.sciana(M.betc,[xs,ys-7.7],[xs,ys],z0-1.6,b.PSb-.35);
  // łącznik w głębi (dwa odcinki tej samej tekstury)
  S.sciana(M.pl,[xl,ys],[xl,yn],z0-.3,z1-1.7,[0,0,1,1]);S.sciana(M.betc,[xl,ys],[xl,yn],z0-1.6,z0-.3);S.pud(M.papa,[xl-4,(ys+yn)/2],8.6,yn-ys,z1-1.7,z1-1.5);
  // boki
  S.sciana(M.tynk,[xl,yn],[xn,yn],z0-1.6,z1);S.sciana(M.tynk,[xn,yn+w],[xn-30,yn+w],z0-1.6,z1);S.sciana(M.tynk,[xs,ys],[xl,ys],z0-1.6,b.PSt);S.sciana(M.tynk,[xs-38,ys-7.7],[xs,ys-7.7],z0-1.6,b.PSt);
  S.q(M.papa,[xn-30,yn,z1-.05],[xn,yn,z1-.05],[xn,yn+w,z1-.05],[xn-30,yn+w,z1-.05]);S.q(M.papa,[xs-38,ys-7.7,z1-.2],[xs,ys-7.7,z1-.2],[xs,ys,z1-.2],[xs-38,ys,z1-.2]);
  S.pud(M.papa,[xn+.03,yn+w/2],.12,w+.1,z1-.05,z1+.06);S.pud(M.papa,[xs+.03,ys-3.85],.12,7.8,b.PSt-.05,b.PSt+.06);
  // schodki i podest z daszkiem
  S.pud(M.betc,[xs+.9,ys-1.65],1.8,3.4,z0-1.4,z0+.85);S.pud(M.papa,[xs+.9,ys-1.65],2,3.6,z0+3.75,z0+3.87);for(const y of[ys-3.2,ys-.1])S.rura(M.bram,[xs+1.7,y,z0+.8],[xs+1.7,y,z0+3.8],.06,6);
  for(let i=0;i<5;i++)S.pud(M.betc,[xs+.9,ys-3.5-i*.32],1.6,.32,z0-1.4,z0+.7-i*.17);
  kol([xs-19,ys-3.85],38.2,7.9,0,99);kol([xn-15,yn+w/2],30.2,w+.2,0,99);kol([xs+.9,ys-2.3],1.9,5,0,3);kol([xl-4,(ys+yn)/2],8,yn-ys,0,99);
}
// bloki tła z obrysów na rzucie z góry
const sat=(x,y)=>[b.sa*(x-600)+b.sb*(y-395)+b.s0,b.sc*(x-600)+b.sd*(y-395)+b.s1];
function skrzydlo(S,A,B,gl,o={}){ // A->B: oś fasady patrząc od przodu (lewa->prawa), gl w głąb
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]),e=[(B[0]-A[0])/L,(B[1]-A[1])/L],n=[-e[1],e[0]],z0=-1.2,z1=(o.h||15.4),q=(u,d)=>[A[0]+e[0]*u+n[0]*d,A[1]+e[1]*u+n[1]*d],r=(o.m&&o.m.map&&o.m.map.source===(M.W||{}).source)?L/44.3:Math.max(1,Math.round(L/16.3)),rg=Math.max(1,Math.round(gl/16.3)),m=o.m||M.b8w,s=o.s||plyty();
  S.sciana(m,q(0,0),q(L,0),z0,z1,[0,0,r,o.pv||1]);S.sciana(o.t||M.b8w,q(L,gl),q(0,gl),z0,z1,[0,0,r,o.pv||1]);S.sciana(o.sp||s,q(L,0),q(L,gl),z0,z1);S.sciana(o.sl||s,q(0,gl),q(0,0),z0,z1);S.q(M.papa,[...q(0,0),z1-.2],[...q(L,0),z1-.2],[...q(L,gl),z1-.2],[...q(0,gl),z1-.2])}
export function budynki(scena){
  const m=materialy(),S=new Siatka();
  const ziel=1;
  punktowiec(S,'P1','p1',{bal:{L0:1,L2:ziel,L3:ziel}});
  punktowiec(S,'P2','p2',{bal:{L2:0}});
  blokDlugi(S,'B8',{nr:'8'});
  scena.add(S.zbuduj(new T.Group()));const Z=new Siatka();blokDlugi(Z,'BX',{uskok:b.BXyE-b.BXyW}); // uskok z IMG_0753
  // Kawaleryjska 6 i 4: ten sam typ co 8 (Street View i IMG_0766), w 2004 jeszcze bez ociepleń; położenie ze Street View, rzutu i zdjęcia
  Object.assign(b,{K6x:44.5+16.31,K6yE:-91,K6zE:14.7,K6zW:14.7,K4x:-3.6+16.31,K4yE:-118,K4zE:14.7,K4zW:14.7,K2x:-37,K2yE:-149.5,K2zE:14.7,K2zW:14.7});blokDlugi(Z,'K6',{nr:'6',surowy:1});blokDlugi(Z,'K4',{nr:'4',surowy:1});blokDlugi(Z,'K2',{surowy:1});przedszkole(Z);Z.zbuduj(scena,false); // zachód bez rzucania cienia: światło gaśnie miękko w swiatlo.js
  // --- tło (bez cieni własnych)
  const D=new Siatka(),W=mat({map:tex('pn_a',1)}),WL=44.3;M.W=W.map; // blok północny: fasada z IMG_0728
  const SZ=mat({map:plotno(512,512,(g,w,h)=>{ // szczyt bloku północnego: jasny tynk, okna klatki jak na IMG_0728
    ziarno(52);g.fillStyle='#d3d6d9';g.fillRect(0,0,w,h);for(let i=0;i<420;i++){g.fillStyle=los()<.5?'rgba(120,124,130,.035)':'rgba(255,255,255,.05)';g.fillRect(los(w),los(h),los(6,60),los(6,90))}g.fillStyle='rgba(96,100,108,.30)';g.fillRect(w*.735,0,2.5,h);g.fillStyle='rgba(60,64,70,.5)';g.fillRect(0,0,w,3);
    for(let k=0;k<5;k++){const y=(1.1+2.8*k+.42)/15.1*h,x=w*.555,W_=w*.122,H_=1.42/15.1*h;g.fillStyle='rgba(70,74,80,.45)';g.fillRect(x-1,y-3,W_+2,3);g.fillStyle='#f1f1ef';g.fillRect(x,y,W_,H_);for(const [u,s] of[[.08,.36],[.56,.36]]){const q=g.createLinearGradient(0,y,0,y+H_);q.addColorStop(0,'#5d6b78');q.addColorStop(1,'#39434c');g.fillStyle=q;g.fillRect(x+W_*u,y+H_*.09,W_*s,H_*.80)}g.fillStyle='rgba(235,235,232,.35)';g.fillRect(x+W_*.08,y+H_*.09,W_*.36,H_*.8);g.fillStyle='#8d9196';g.fillRect(x-3,y+H_,W_+6,3)}})});
  { // blok północny z IMG_0728: elewacja zachodnia z uskokami dachu, biały uskok ściany, odcinek przy narożniku i skrzydło na zachód
    const P0=[37.6,46],P1=[45.5,89],E0=[49.5,47],z0=-.6,zs=z0+14,B=mat({map:tex('pn_b')}),pt=s=>[P0[0]+(P1[0]-P0[0])*s/WL,P0[1]+(P1[1]-P0[1])*s/WL],vt=h=>(14+h)/15.1,wsch=s=>[E0[0]+6*s/WL,E0[1]+50*s/WL];
    for(const [s0,s1,h] of[[0,7.4,1.1],[7.4,17.8,.78],[17.8,WL,.4]]){D.sciana(W,pt(s1),pt(s0),z0,zs+h,[1-s1/WL,0,1-s0/WL,vt(h)]);D.q(M.papa,[...pt(s1),zs+h-.03],[...pt(s0),zs+h-.03],[...wsch(s0),zs+h-.03],[...wsch(s1),zs+h-.03]);if(s0)D.sciana(M.bet,pt(s0),wsch(s0),zs,zs+h+.35)}
    const J=[42.9,88.8],K=[43.6,95];D.sciana(M.bial,J,P1,z0,zs+.75);D.sciana(B,K,J,z0,zs+.6,[0,0,1,vt(.6)]);D.sciana(W,[3,95],K,z0,zs+.5,[1-40.6/WL,0,1,vt(.5)]);
    D.sciana(SZ,P0,E0,z0,zs+1.1);D.sciana(M.b8w,E0,[55.5,97.5],z0,zs+1,[0,0,3,1]);D.sciana(M.b8w,[55.5,104],[3,107],z0,zs+.5,[0,0,3,1]);D.sciana(M.b8w,[55.5,97.5],[55.5,104],z0,zs+.5,[0,0,.4,1]);D.sciana(plyty(),[3,107],[3,95],z0,zs+.5);
    D.q(M.papa,[3,95,zs+.45],[...K,zs+.45],[55.5,104,zs+.45],[3,107,zs+.45]);D.q(M.papa,[...J,zs+.4],[...P1,zs+.4],[55.5,97.5,zs+.4],[...K,zs+.4]);
    for(const [x,y] of[[44,58],[47,74]])D.pud(M.bet,[x,y],1.6,1.1,zs+.6,zs+1.7);for(const [x,y,h] of[[43,64,4.6],[41.5,55,3.6],[49,84,2.4]])D.rura(M.met,[x,y,zs+.6],[x,y,zs+.6+h],.03,4) }
  // bloki na północ od budek: ten sam kształt L, balkony od południa i zachodu (układ z szerokiego zrzutu satelitarnego, narzedzia/sat3.py)
  const blokPn=(xw,yN,yS)=>{const x1=xw+38,x2=xw+49.6,z0=-1,z1=15.4,gl=12;D.sciana(W,[xw,yN-gl],[x1,yN-gl],z0,z1,[0,0,38/WL,1]);D.sciana(M.b8w,[x1,yN],[xw,yN],z0,z1,[0,0,2.3,1]);D.sciana(plyty(),[xw,yN],[xw,yN-gl],z0,z1);
    D.sciana(W,[x1,yN-gl],[x1,yS],z0,z1,[0,0,(yN-gl-yS)/WL,1]);D.sciana(M.b8w,[x2,yS],[x2,yN-4],z0,z1,[0,0,3,1]);D.sciana(SZ,[x1,yS],[x2,yS],z0,z1);D.sciana(plyty(),[x2,yN-4],[x1,yN-4],z0,z1);
    D.q(M.papa,[xw,yN-gl,z1-.1],[x1,yN-gl,z1-.1],[x1,yN,z1-.1],[xw,yN,z1-.1]);D.q(M.papa,[x1,yS,z1-.1],[x2,yS,z1-.1],[x2,yN-4,z1-.1],[x1,yN-4,z1-.1]);for(const [u,v] of[[8,6],[24,6],[43,20],[43,42]])D.pud(M.kom,[xw+u,yN-v],2,1.2,z1-.1,z1+.9)};
  blokPn(-66.9,155.2,97.2);blokPn(-141,205,146.4);blokPn(-16.9,182,124.6);blokPn(-90.2,231.5,173.9);
  // proste bloki przy Rycerskiej (na IMG_0753 widać szczyt drugiego); trzeci i czwarty są na wycinku ze zdjęcia
  skrzydlo(D,[-145.5,-35.5],[-208,-28.4],11,{});skrzydlo(D,[-135.3,-73.6],[-210,-65.5],12,{h:15.9});
  // punktowiec trzeci (między P1 a P2, dalej na wschodzie) i kolejne bloki
  {const c=[92.6,-5.2];const r=b.P2r,e=[-Math.sin(r),-Math.cos(r)],n=[Math.cos(r),-Math.sin(r)];const p=(u,d)=>[c[0]+e[0]*u+n[0]*d,c[1]+e[1]*u+n[1]*d];D.sciana(M.p2p,p(0,0),p(17.65,0),-1,15.6);D.sciana(M.bok,p(0,17),p(0,0),-1,15.6);D.sciana(M.bok,p(17.65,0),p(17.65,17),-1,15.6);D.q(M.papa,[...p(0,0),15.5],[...p(17.65,0),15.5],[...p(17.65,17),15.5],[...p(0,17),15.5]);D.pud(M.kom,p(4,3),3,2,15.5,16.6);D.pud(M.kom,p(12,3),2,1.5,15.5,16.4)}
  // Kawaleryjska: blok na wschód od ulicy (widać go na IMG_0766 i 0733) i blok nr 4 za skrzydłem ósemki
  { // ulice poza mapą podłoża (zrzut satelitarny): skręt Kawaleryjskiej na wschód, odnoga na północ, Armii Krajowej
    const as=mat({map:plotno(256,256,(g,w,h)=>{ziarno(23);g.fillStyle='#8b8a8c';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=los()<.5?'rgba(60,60,64,.07)':'rgba(190,190,190,.07)';g.beginPath();g.ellipse(los(w),los(h),los(3,26),los(2,14),los(3),0,7);g.fill()}},{powt:true})}),pas=(x0,y0,x1,y1,d=4)=>{for(let x=x0;x<x1;x+=d)for(let y=y0;y<y1;y+=d){const X=Math.min(x1,x+d),Y=Math.min(y1,y+d),z=(u,v)=>ziemia(u,v)+.05;D.q(as,[x,y,z(x,y)],[X,y,z(X,y)],[X,Y,z(X,Y)],[x,Y,z(x,Y)])}};
    pas(28.4,-74,34.2,-63.2);pas(34.2,-78,104,-66);pas(110,-108,116,4,8);for(const x of[136,153])D.q(as,[x,-190,.14],[x+9,-190,.14],[x+9,120,.14],[x,120,.14]);
    // biały pawilon handlowy za punktowcem 18 (jego dach widać na STA_5669)
    const x0=81,x1=105,y0=15,y1=33;D.sciana(M.bial,[x0,y1],[x0,y0],-.6,5.4);D.sciana(M.bial,[x0,y0],[x1,y0],-.6,5.4);D.sciana(M.bial,[x1,y1],[x0,y1],-.6,5.4);D.sciana(M.bram,[x0+2,y0-.03],[x1-2,y0-.03],.4,2.9);D.q(M.papa,[x0,y0,5.3],[x1,y0,5.3],[x1,y1,5.3],[x0,y1,5.3]);for(const [a,b_] of[[84,29],[87.5,24],[92,28],[97,20]])D.pud(M.kom,[a,b_],1.6,1.4,5.3,6.2) }
  { const k=U.kam.IMG_0766,R=230,Q=(px,py)=>{const u=(px-k.W/2)/k.f,a=k.az-Math.atan(u),h=Math.tan(k.pi+Math.atan((k.H/2-py)/k.f)+k.ro*u);return[k.x+Math.cos(a)*R,k.y+Math.sin(a)*R,k.z+h*R]};D.q(new T.MeshBasicMaterial({map:tex('rozowy.png'),color:0xf2e4d6,transparent:true,fog:false}),Q(1356,369),Q(1554,369),Q(1554,290),Q(1356,290)) }
  // pawilon handlowy za budkami (dziś Żabka): zachodnia ściana biała, od południa witryny i brązowy pas dachu, jak na IMG_0728
  {const wi=mat({map:plotno(512,96,(g,w,h)=>{g.fillStyle='#d6d5d0';g.fillRect(0,0,w,h);g.fillStyle='#5b3a34';g.fillRect(0,0,w,16);g.fillStyle='#e6e5e1';g.fillRect(0,16,w,10);for(let i=0;i<9;i++){g.fillStyle='#2f3338';g.fillRect(6+i*57,40,46,44);g.fillStyle='#8a8d90';g.fillRect(28+i*57,40,2,44)}})}),bw=mat({map:plotno(256,96,(g,w,h)=>{g.fillStyle='#b4b3ae';g.fillRect(0,0,w,h);g.fillStyle='#5f3b36';g.fillRect(44,58,150,30);g.fillStyle='#2f3338';for(let i=0;i<5;i++)g.fillRect(50+i*29,62,22,22)})});
   const P=[[66.6,39.1],[108.2,35.9],[113,65.6],[99.3,66.4],[96.1,55.3],[68.9,58]],h=6.8;D.sciana(wi,P[0],P[1],-.6,h);D.sciana(M.kom,P[1],P[2],-.6,h);D.sciana(M.kom,P[2],P[3],-.6,h);D.sciana(M.kom,P[3],P[4],-.6,h);D.sciana(M.bial,P[4],P[5],-.6,h);D.sciana(bw,P[5],P[0],-.6,h);
   D.q(M.papa,[...P[0],h-.05],[...P[1],h-.05],[...P[4],h-.05],[...P[5],h-.05]);D.q(M.papa,[...P[1],h-.05],[...P[2],h-.05],[...P[3],h-.05],[...P[4],h-.05]);for(const [x,y] of[[74,50],[80,44],[88,46]])D.pud(M.met,[x,y],1.2,1.2,h,h+.9)}
  for(const [x,y] of[[104.8,50.5],[104.2,47.3]])D.rura(M.met,[x,y,6],[x,y,11.2],.09,5);{const r=mat({map:plotno(128,100,(g,w,h)=>{g.clearRect(0,0,w,h);g.strokeStyle='#46484c';g.lineWidth=7;g.strokeRect(4,4,w-8,h-8);g.lineWidth=4;for(let i=1;i<4;i++){g.beginPath();g.moveTo(i*w/4,0);g.lineTo(i*w/4,h);g.stroke()}g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.moveTo(0,0);g.lineTo(w,h);g.moveTo(w,0);g.lineTo(0,h);g.stroke()}),alphaTest:.4,side:T.DoubleSide});D.sciana(r,[104.8,50.6],[104.2,47.2],8.8,11.2)}
  // biały pawilon na skarpie (południowy zachód): fasady z IMG_0753, obrys z rzutu
  {const E=mat({map:tex('paw_e')}),Np=mat({map:tex('paw_n')}),x0=-72.7,x1=-59.6,y0=-60.4,y1=-38.9,zd=.7,z1=5.25,z2=4.0,zp=x=>z2+(z1-z2)*(x-x0)/(x1-x0);
   D.sciana(E,[x1,y0],[x1,y1],zd,5.3);D.sciana(M.bet,[x1,y0],[x1,y1],-.4,zd);D.sciana(M.bet,[x1,y1],[x0,y1],-.4,zd);
   D.troj(Np,[x1,y1,zd],[x0,y1,zd],[x0,y1,z2],[0,0],[1,0],[1,(z2-zd)/4.6]);D.troj(Np,[x1,y1,zd],[x0,y1,z2],[x1,y1,z1],[0,0],[1,(z2-zd)/4.6],[0,(z1-zd)/4.6]);
   D.troj(M.bial,[x0,y0,zd],[x1,y0,zd],[x1,y0,z1]);D.troj(M.bial,[x0,y0,zd],[x1,y0,z1],[x0,y0,z2]);D.sciana(M.bial,[x0,y1],[x0,y0],zd,z2);D.q(M.papa,[x0-.2,y0-.2,z2],[x1+.25,y0-.2,z1],[x1+.25,y1+.2,z1],[x0-.2,y1+.2,z2]);
   for(const q of[[[x1+.25,y0,z1],[x1+.25,y1,z1]],[[x1,y1+.2,z1],[x0,y1+.2,z2]]])D.rura(M.met,q[0],q[1],.05,5);D.pud(M.bial,[-66.5,-46],1.2,1.2,4.5,5.6);D.rura(M.met,[-62,-44,5],[-62,-44,9.4],.04,5);kol([(x0+x1)/2,(y0+y1)/2],x1-x0,y1-y0,0,6)}
  // zielona blaszana wiata na podwórku za blokiem 8
  {const g=mat({map:plotno(256,128,(g,w,h)=>{ziarno(14);for(let x=0;x<w;x++){const f=.5+.5*Math.cos(x/w*18*6.283);g.fillStyle=`rgb(${28+22*f|0},${62+34*f|0},${46+26*f|0})`;g.fillRect(x,0,1,h)}for(let i=0;i<30;i++){g.fillStyle=`rgba(90,60,36,${los(.1,.4)})`;g.fillRect(los(w),los(h),los(2,7),los(6,40))}},{powt:true})}),x=-41.5,y=-51,z=ziemia(x,y),q=[[x-3,y-2],[x+3,y-2],[x+3,y+2],[x-3,y+2]];D.sciana(g,q[0],q[1],z-.2,z+2.2,[0,0,2,1]);D.sciana(g,q[1],q[2],z-.2,z+2.2);D.sciana(g,q[3],q[0],z-.2,z+2.2);D.sciana(g,q[1],q[0],z-.2,z+2.2,[0,0,2,1]);D.sciana(M.bram,[x+2.9,y+.4],[x-2.9,y+.4],z-.2,z+2.1);D.q(M.papa,[x-3.4,y-2.3,z+2.15],[x+3.4,y-2.3,z+2.15],[x+3.4,y+2.7,z+2.42],[x-3.4,y+2.7,z+2.42]);for(const e of[-2.9,0,2.9])D.rura(M.met,[x+e,y+2,z],[x+e,y+2,z+2.35],.05,6);kol([x,y],6,4,0,z+2.4)}
  // dalekie bloki na południowym zachodzie: wycinek z IMG_0753, ustawiony tak, by z tamtego miejsca pokrywał się ze zdjęciem
  { const k=U.kam.IMG_0753,Q=(px,py,R=200)=>{const f=k.f,u=(px-k.W/2)/f,a=k.az-Math.atan(u),h=Math.tan(k.pi+Math.atan((k.H/2-py)/f)+k.ro*u);return[k.x+Math.cos(a)*R,k.y+Math.sin(a)*R,k.z+h*R]};D.q(new T.MeshBasicMaterial({map:tex('bloki_sw.png'),color:0xe6dcd2,transparent:true,fog:false}),Q(549,413),Q(1366,413),Q(1366,187),Q(549,187)) ;
    // drzewa i zarośla pod wycinkiem (na zdjęciu zasłaniają dół bloków)
    const za=new T.MeshBasicMaterial({map:plotno(1024,192,(g,w,h)=>{ziarno(33);g.clearRect(0,0,w,h);g.fillStyle='#565d45';g.fillRect(0,h*.34,w,h);for(let i=0;i<2600;i++){const x=los(w),y=h*(.10+.9*Math.pow(los(),.8))+18*Math.sin(x*.021)+10*Math.sin(x*.057),v=los(.62,1.2),r=los(3,12);g.fillStyle=`rgba(${88*v|0},${96*v|0},${68*v|0},${los(.35,.85)})`;g.beginPath();g.ellipse(x,y,r,r*los(.6,1),los(3),0,7);g.fill()}}),transparent:true,fog:false});D.q(za,Q(540,548,204),Q(1440,548,204),Q(1440,338,204),Q(540,338,204)) }
  // wieżowce za przedszkolem: elewacja, blaszane boki i nadbudówki z IMG_0778; miejsce i wysokość policzone z tego zdjęcia
  { const we=tex('wiez',1);we.wrapS=T.MirroredRepeatWrapping;const E=mat({map:we,color:0xf4f1ec,fog:false}),bla=mat({map:plotno(128,64,(g,w,h)=>{for(let x=0;x<w;x++){const f=.5+.5*Math.cos(x/w*20*6.283);g.fillStyle=`rgb(${98+18*f|0},${106+18*f|0},${114+18*f|0})`;g.fillRect(x,0,1,h)}g.fillStyle='rgba(40,44,50,.35)';g.fillRect(0,0,w,1)},{powt:true}),color:0xd6d9dd,fog:false}),bia=mat({color:0xd8dadc,fog:false}),be=mat({color:0xa39d93,fog:false}),da=mat({color:0x4b5058,fog:false});
    const blk=(x,y0,dl,gl,n)=>{const h=2.8*n,z0=-1.6,z1=z0+h,za=z1+1.25,y1=y0+dl;D.sciana(E,[x,y0],[x,y1],z0,z1,[1,0,3,n/4]);D.sciana(E,[x-gl,y1],[x-gl,y0],z0,z1,[1,0,3,n/4]);D.sciana(bla,[x-gl,y0],[x,y0],z0,za,[0,0,4,1]);D.sciana(bla,[x,y1],[x-gl,y1],z0,za,[0,0,4,1]);
      D.sciana(be,[x,y0],[x,y1],z1,za);D.sciana(be,[x-gl,y1],[x-gl,y0],z1,za);D.q(M.papa,[x-gl,y0,za-.05],[x,y0,za-.05],[x,y1,za-.05],[x-gl,y1,za-.05]);D.pud(da,[x-gl/2,(y0+y1)/2],gl+.3,dl+.3,za,za+.12);
      for(const s of[0,1]){const u=s?y1-1.9:y0+1.9;D.pud(da,[x+.55,u],1.1,3.6,z1-.25,z1);for(let k=0;k<n;k+=1)D.pud(M.kom,[x+.5,u],1.0,3.5,z0+k*2.8-.09,z0+k*2.8+.09)} // daszek i płyty balkonów
      return za};
    const wiez=(x,y)=>{const n=11,z=blk(x-5,y,17.2,12,n);blk(x,y+20,17.2,13,n);D.sciana(bla,[x-3.4,y+17.2],[x-3.4,y+20],-1.6,z+.2,[0,0,1,1]);D.q(M.papa,[x-14,y+17.2,z],[x-3.4,y+17.2,z],[x-3.4,y+20,z],[x-14,y+20,z]);
      D.pud(bia,[x-9,y+14],6.5,2.7,z,z+1.75);D.pud(bla,[x-8.8,y+16.7],7,2.6,z,z+1.85);D.pud(bia,[x-9,y+21],6.5,5.9,z,z+1.75);D.pud(da,[x-9,y+18.3],6.8,11.3,z+1.85,z+1.95);
      for(const [u,d] of[[5.2,3.6],[28,4],[31.6,3]]){D.pud(bia,[x-7,y+u],2,d,z,z+.95);D.pud(da,[x-7,y+u],2.2,d+.2,z+.95,z+1.05);for(let i=0;i<5;i++)D.pud(da,[x-5.95,y+u-d/2+.5+i*(d-1)/4],.03,.28,z+.45,z+.75)}for(const [u,h] of[[4,2.2],[10,1.6],[16.5,3],[34,1.7]])D.rura(M.met,[x-7,y+u,z],[x-7,y+u,z+h],.04,4)};
    wiez(-263,40);wiez(-331,92); // z IMG_0778; na satelicie to te same dwa budynki przy Dragonów
    // dalsze z tego samego rzędu (Dragonów, Herbowa): zrzut północno-zachodni, narzedzia/sat4.py, obrócone zgodnie z pozycjami ze zdjęcia
    wiez(-245,123);wiez(-173,192);wiez(-132,247);
    blokPn(-444,125,65);blokPn(-457,207,150);D.pud(M.bial,[-251,206],19,34,-1.6,4.2);D.pud(M.papa,[-251,206],19.6,34.6,4.2,4.5);D.pud(M.bial,[-236,246],34,14,-1.6,5);D.pud(M.papa,[-236,246],34.6,14.6,5,5.3) }
  // wieżowiec na północnym wschodzie: wycinek z panoramy STA_5669, ustawiony tak, by z tamtego miejsca pokrywał się ze zdjęciem
  { const k=U.kam.STA_5669,R=215,Q=(px,py)=>{const f=k.f,a=k.az-Math.atan((px-k.W/2)/f),h=Math.tan(k.pi+Math.atan((k.H/2-py)/f)+k.ro*(px-k.W/2)/f);return[k.x+Math.cos(a)*R,k.y+Math.sin(a)*R,k.z+h*R]},m=new T.MeshBasicMaterial({map:tex('wiezowiec.png'),transparent:true,fog:false});D.q(m,Q(1124,751),Q(1425,751),Q(1425,613),Q(1124,613)) }
  D.zbuduj(scena,false);
  return M}
