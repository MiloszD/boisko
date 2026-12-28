// otoczenie.js: życie osiedla wokół boiska: auta na parkingu i ulicy, piesi z siatkami i psami, dzieciaki, kibice
import {T,V,los,plotno} from './pom.js'; import {ziemia} from './teren.js'; import {KOLIZJE} from './budynki.js'; import {auto} from './auta.js'; import {Siatka} from './pom.js';
import {Zawodnik,Cialo} from './ludzie.js'; import {G,P} from './gracz.js'; import {tlo} from './dzwieki.js';
const {sin,cos,hypot,atan2,min,max,abs,PI,exp,sqrt}=Math,kt=a=>atan2(sin(a),cos(a)),R=(a,b)=>a+Math.random()*(b-a),z1=(o,c,k,dt)=>o+(c-o)*(1-exp(-dt*k));

// --- auta: trasa jako gładka krzywa, prędkość ograniczona przez zakręty i postoje
function trasa(pkt){
  const p=pkt.map(q=>new T.Vector3(q[0],q[1],0)),k=new T.CatmullRomCurve3(p,false,'centripetal'),L=k.getLength(),n=Math.ceil(L/.4),S=[];k.arcLengthDivisions=n*2;k.updateArcLengths();
  for(let i=0;i<=n;i++){const q=k.getPointAt(i/n);S.push({x:q.x,y:q.y,v:8,stop:0})}
  for(const q of pkt)if(q[2]){let b=0,m=99;S.forEach((s,i)=>{const d=hypot(s.x-q[0],s.y-q[1]);if(d<m){m=d;b=i}});S[b].stop=q[2];S[b].v=.25}
  for(let i=3;i<S.length-3;i++){const a=S[i-3],b=S[i],c=S[i+3],w=abs(kt(atan2(c.y-b.y,c.x-b.x)-atan2(b.y-a.y,b.x-a.x))),r=2.4/max(w,.01);S[i].v=min(S[i].v,max(1.6,sqrt(1.5*r)))}
  const d=L/n;for(let i=S.length-2;i>=0;i--)S[i].v=min(S[i].v,sqrt(S[i+1].v**2+2*1.6*d));return{S,d,L}}
class Auto{
  constructor(sc,typ,kolor,pkt,zwloka){const g=this.g=new T.Group(),S=new Siatka();auto(g,S,typ,0,0,0,kolor,.5);S.zbuduj(g);this.kol=KOLIZJE[KOLIZJE.length-1];this.z0=ziemia(0,0);this.zs=this.kol.z1-this.z0;g.traverse(o=>{o.castShadow=false});
    const c=new T.Mesh(new T.PlaneGeometry(this.kol.dl+.7,this.kol.gl+.7).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:plotno(128,64,(q,w,h)=>{q.filter='blur(7px)';q.fillStyle='rgba(0,0,0,.72)';q.fillRect(14,14,w-28,h-28)})}));c.position.y=this.z0+.02;g.add(c);sc.add(g);
    this.t=trasa(pkt);this.czek=zwloka;this.s=0;this.v=0;this.jedzie=false;this.schowaj()}
  schowaj(){this.g.visible=false;this.kol.x=9999;this.x=9999;this.y=9999;this.v=0}
  krok(dt,przeszk){
    if(this.czek>0){this.czek-=dt;this.v=0;if(this.czek>0)return;if(!this.jedzie){this.jedzie=true;this.s=0;this.v=6;this.g.visible=true}}
    const {S,d}=this.t,i=min(S.length-2,this.s/d|0),f=this.s/d-i,a=S[i],b=S[i+1];let cel=a.v;const x=a.x+(b.x-a.x)*f,y=a.y+(b.y-a.y)*f,j=min(S.length-1,i+4),k0=max(0,i-3),kat=atan2(S[j].y-S[k0].y,S[j].x-S[k0].x),c=cos(kat),s=sin(kat);
    for(const o of przeszk){if(o===this)continue;const u=(o.x-x)*c+(o.y-y)*s,w=-(o.x-x)*s+(o.y-y)*c;if(u>0&&u<7.5+this.v&&abs(w)<1.5)cel=min(cel,max(0,(u-4.6)*.9))}
    this.v+=max(-5*dt,min(1.7*dt,cel-this.v));this.v=max(0,this.v);this.s+=this.v*dt;const n=min(S.length-1,this.s/d|0);for(let q=i+1;q<=n;q++)if(S[q].stop){this.czek=S[q].stop*R(.7,1.4);this.s=q*d+.01;break}
    this.x=x;this.y=y;this.kat=kat;this.g.position.copy(V(x,y,ziemia(x,y)-this.z0));this.g.rotation.y=kat;Object.assign(this.kol,{x,y,c,s,z1:ziemia(x,y)+this.zs});
    if(this.s>=this.t.L-.5){this.jedzie=false;this.czek=R(12,45);this.schowaj()}}
}
// --- pies: tułów, łeb, cztery łapy i ogon jako osobne części
class Pies{
  constructor(sc,o){
    const m=new T.MeshLambertMaterial({vertexColors:true}),g=this.g=new T.Group(),cz=(f,x,y,z)=>{const C=new Cialo();f(C);const q=new T.Mesh(C.geometria(),m);q.position.set(x,y,z);g.add(q);return q};
    const wz=(x,y,h,b,k)=>({w:'mie',k,pt:t=>[x,y+h*sin(t)*(1+.03*sin(7*t+x*40)),b*cos(t)]}),pi=(y,a,b,k,x=0)=>({y,a,b,x,k,w:'mie'});
    cz(C=>C.tuba([wz(-.30,.40,.02,.02,o.k),wz(-.285,.40,.075,.065),wz(-.20,.395,.095,.080),wz(-.05,.385,.092,.078),wz(.10,.375,.110,.085),wz(.20,.395,.105,.080),wz(.27,.43,.080,.060),wz(.33,.48,.062,.050),wz(.36,.51,.02,.02)],14),0,0,0);
    this.leb=cz(C=>{C.tuba([wz(-.07,.01,.02,.02,o.k),wz(-.05,.015,.058,.052),wz(.0,.02,.066,.060),wz(.05,.008,.050,.046,o.k2),wz(.09,-.010,.034,.030),wz(.145,-.018,.028,.024,'#161412'),wz(.16,-.012,.012,.012)],12);for(const s of[-1,1])C.tuba([{...pi(.055,.024,.010,o.k3||o.k,-.015),z:s*.045},{...pi(.085,.020,.008,0,-.02),z:s*.055},{...pi(o.ucho||.12,.004,.003,0,-.02),z:s*.060}],8)},.37,.53,0);
    this.lapy=[[.17,.055],[.17,-.055],[-.22,.052],[-.22,-.052]].map(([x,z],i)=>cz(C=>C.tuba([pi(.02,.045,.030,o.k),pi(-.08,.036,.026),pi(-.17,.022,.019,o.k2,i>1?-.02:0),pi(-.28,.018,.016,0,i>1?-.012:0),pi(-.325,.022,.018),pi(-.34,.026,.019,0,.012),pi(-.345,.01,.008)],9),x,.345,z));
    this.ogon=cz(C=>C.tuba([wz(.0,0,.018,.018,o.k),wz(-.10,.05,.018,.018),wz(-.20,.13,.015,.015),wz(-.26,.20,.004,.004)],8),-.285,.43,0);
    g.scale.setScalar(o.w||1);sc.add(g);this.smycz=new T.Line(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(new Float32Array(24),3)),new T.LineBasicMaterial({color:o.sm||0x7a1f1c}));this.smycz.frustumCulled=false;sc.add(this.smycz);
    this.c=new T.Mesh(new T.PlaneGeometry(.75,.38).rotateX(-PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:plotno(64,64,(q)=>{const r=q.createRadialGradient(32,32,2,32,32,31);r.addColorStop(0,'rgba(0,0,0,.6)');r.addColorStop(1,'rgba(0,0,0,0)');q.fillStyle=r;q.fillRect(0,0,64,64)})}));sc.add(this.c);this.x=0;this.y=0;this.az=0;this.v=0;this.f=0;this.wech=0;this.t=R(0,9);this.gl=0}
  widac(t){this.g.visible=this.smycz.visible=this.c.visible=t}
  krok(dt,w){this.t+=dt;if(w.nowy){this.x=w.x-.8;this.y=w.y;w.nowy=false}
    if(this.wech>0)this.wech-=dt;else if(Math.random()<dt*.10)this.wech=R(1.5,4);const a=w.az+.55*sin(this.t*.37)+.35,l=1.5,tx=w.x+cos(a)*l,ty=w.y+sin(a)*l,d=hypot(tx-this.x,ty-this.y),dw=hypot(w.x-this.x,w.y-this.y),cel=this.wech>0&&dw<2.1?0:min(3,d*1.7);
    this.v=z1(this.v,d<.15?0:cel,6,dt);if(d>.1)this.az+=kt(atan2(ty-this.y,tx-this.x)-this.az)*(1-exp(-dt*5));this.x+=cos(this.az)*this.v*dt;this.y+=sin(this.az)*this.v*dt;this.f+=this.v*dt*11;
    const z=ziemia(this.x,this.y),A=min(.65,this.v*.38);this.lapy.forEach((q,i)=>q.rotation.z=A*sin(this.f+[0,PI,PI*.9,-.1][i]));this.ogon.rotation.y=.5*sin(this.t*9)*(this.wech>0?.4:1);this.gl=z1(this.gl,this.wech>0?1:0,5,dt);this.leb.rotation.z=-1.0*this.gl;this.leb.position.y=.53-.22*this.gl;this.leb.position.x=.37+.05*this.gl;
    this.g.position.copy(V(this.x,this.y,z+.012*abs(sin(this.f))));this.g.rotation.y=this.az;this.c.position.copy(V(this.x,this.y,z+.013));this.c.rotation.y=this.az;
    const s=this.g.scale.x,p=this.smycz.geometry.attributes.position,rk=V(w.x+sin(w.az)*-.20+cos(w.az)*.30,w.y+cos(w.az)*.20+sin(w.az)*.30,ziemia(w.x,w.y)+.97*w.sk),sz=V(this.x+cos(this.az)*.30*s,this.y+sin(this.az)*.30*s,z+(.56-.14*this.gl)*s),lu=max(0,2.3-rk.distanceTo(sz))*.10;for(let i=0;i<8;i++){const u=i/7;p.setXYZ(i,rk.x+(sz.x-rk.x)*u,rk.y+(sz.y-rk.y)*u-lu*sin(PI*u),rk.z+(sz.z-rk.z)*u)}p.needsUpdate=true}
}
// --- ubrania przechodniów: wiosna 2004
const S1='#c99a7c',S2='#bd8a6a',S3='#d2a589',DZ='#3d4f6e',DC='#23262c',bu={skarpety:'#33343a',podeszwa:'#3a3632'};
const LUDZIE={
  pani:{...bu,wzrost:1.64,kob:1,dres:1,skora:S3,wlosy:'#5a3620',wlosyDl:1,koszulka:'#8c3b46',lamowka:'#7d333e',spodenki:'#2c2d36',buty:'#241f1d',siatki:['#c23a34','#2f5fae']},
  starsza:{...bu,wzrost:1.58,kob:1,dres:1,brzuch:.35,skora:S1,wlosy:'#8d857c',koszulka:'#6d6f8c',lamowka:'#5d5f7b',spodenki:'#4a4038',buty:'#3a2a22',siatki:[0,'#3c8a4c']},
  pan:{...bu,wzrost:1.75,dres:1,brzuch:.45,skora:S2,wlosy:'#5b5650',zarost:1,czapka:'#4b463c',koszulka:'#6b5f4a',lamowka:'#5c523f',spodenki:'#3d3f45',buty:'#2a211c'},
  facet:{...bu,wzrost:1.80,dres:1,skora:S1,wlosy:'#2b211a',zarost:1,koszulka:'#2f3b4f',lamowka:'#c9ccd2',spodenki:DZ,buty:'#d8d6d0',podeszwa:'#c0bcb2',siatki:['#d9a92f',0]},
  dziewczyna:{...bu,wzrost:1.67,kob:1,dres:1,skora:S3,wlosy:'#b08a4e',wlosyDl:1,koszulka:'#b98aa0',lamowka:'#e6dfe2',spodenki:DZ,buty:'#e4e1da'},
  chlopak:{...bu,wzrost:1.77,dres:1,skora:S2,wlosy:'#3a2a1c',koszulka:'#3f4a3c',lamowka:'#2d362b',spodenki:'#4a4d55',buty:'#26282c'}};
const dziecko=(w,o)=>({wzrost:w,glowa:1.6/w,skarpety:'#e4e1d8',podeszwa:'#cfcbc0',skora:S3,wlosy:'#6b4a2a',lamowka:'#e8e4d6',spodenki:DC,buty:'#30343c',...o});
// trasy: [x,y] kolejne punkty; początek i koniec to drzwi klatki, sklep albo miejsce poza widokiem
const SKLEP=[4,24],DO_P1=[[34.5,3.3],[44,3.2],[53.2,3.1]],TR={
  zakupyDoPunktowca:[SKLEP,[9,20],[17,18.7],[23.4,16.4],[27.2,14.6],[29.2,11.5],[29.2,4.2],...DO_P1],
  zakupyNaZachod:[[-14,24],[-18,22.4],[-40,23],[-62,24],[-74,28]],
  osemkaDoSklepu:[[4,-39.8],[4,-37],[16,-36.8],[27.6,-36.4],[28.6,-30],[28.7,4],[28.6,12.6],[24,16.2],[12,19.8],SKLEP],
  osemkaNaZachod:[[-19.8,-41.6],[-19.8,-37.2],[-40,-37.6],[-62,-37.8],[-74,-36.5]],
  piesTrawnik:[[-9,-39.6],[-9,-37],[-2,-32.6],[8,-28.4],[17,-25],[22,-27.5],[14,-32.5],[0,-34.6],[-9,-37],[-9,-39.6]],
  piesWokol:[[53.2,3.1],[36,3.3],[29,4],[26,9],[18,14.6],[8,17.2],[-9,19.4],[-26,18.6],[-40.5,16],[-41,-5],[-36,-15],[-24,-22],[-8,-28.5],[8,-31],[22,-34],[28.4,-30],[28.8,2],...DO_P1]};

export function otoczenie(scena){
  const PC=[],psy=[],LD=[],nowy=(u,o)=>{const f=new Zawodnik(scena,u);f.widac(true);const p={f,x:0,y:0,az:0,vx:0,vy:0,kop:-1,sk:f.g.scale.x,oko:null,...o};LD.push(p);return p};
  const pieszy=(u,tr,v,start,pies)=>{const p=nowy(u,{tr:TR[tr],v,i:0,czek:0,wid:true,postoj:0});if(pies){p.pies=new Pies(scena,pies);psy.push(p.pies)}PC.push(p);
    // na początku są już w drodze, w różnych miejscach trasy
    let L=0;const O=p.tr.map((q,i)=>i?hypot(q[0]-p.tr[i-1][0],q[1]-p.tr[i-1][1]):0);let c=O.reduce((a,b)=>a+b,0)*start;for(let i=1;i<O.length;i++){if(c<=O[i]){const a=p.tr[i-1],b=p.tr[i];p.i=i;p.x=a[0]+(b[0]-a[0])*c/O[i];p.y=a[1]+(b[1]-a[1])*c/O[i];p.az=atan2(b[1]-a[1],b[0]-a[0]);break}c-=O[i]}p.nowy=true;return p};
  pieszy(LUDZIE.pani,'zakupyDoPunktowca',1.25,.15);pieszy(LUDZIE.starsza,'zakupyNaZachod',.95,.3);pieszy(LUDZIE.facet,'osemkaDoSklepu',1.45,.45);pieszy(LUDZIE.chlopak,'osemkaNaZachod',1.5,.2);
  pieszy(LUDZIE.pan,'piesWokol',1.05,.36,{k:'#2a2220',k2:'#8a5a34',w:1.05,ucho:.13});pieszy(LUDZIE.dziewczyna,'piesTrawnik',1.15,.42,{k:'#b98a52',k2:'#d8c3a0',k3:'#7a5432',w:.78,ucho:.02,sm:0x2b4f86});
  function idz(p,dt){
    if(p.czek>0){p.czek-=dt;if(p.czek<=0){if(Math.random()<.5||p.tr===TR.piesWokol)p.i=0;else{p.tr=[...p.tr].reverse();p.i=0}[p.x,p.y]=p.tr[0];p.i=1;p.wid=true;p.nowy=true;p.f.widac(true);if(p.pies)p.pies.widac(true)}return}
    const [x,y]=p.tr[p.i],d=hypot(x-p.x,y-p.y),wst=p.pies&&(p.postoj>0||(Math.random()<dt*.03&&(p.postoj=R(3,8))));p.postoj-=dt;const blok=hypot(G.x-p.x,G.y-p.y)<.9;
    if(d<.6){p.i++;if(p.i>=p.tr.length){p.czek=R(6,30);p.f.widac(false);if(p.pies)p.pies.widac(false);p.x=p.y=9999}return}
    const v=wst||blok?0:p.v;p.az+=kt(atan2(y-p.y,x-p.x)-p.az)*(1-exp(-dt*3));p.vx=z1(p.vx,cos(p.az)*v,5,dt);p.vy=z1(p.vy,sin(p.az)*v,5,dt);p.x+=p.vx*dt;p.y+=p.vy*dt}

  // --- berek przy oponach
  const BX=-35,BY=12,ber=[nowy(dziecko(1.34,{koszulka:'#c8452f',spodenki:'#33456b'}),{x:-33,y:12}),nowy(dziecko(1.26,{koszulka:'#d9c23a',spodenki:'#5a4a3a',wlosy:'#caa668',kob:1,wlosyDl:1}),{x:-38,y:11}),nowy(dziecko(1.42,{koszulka:'#3d7fae',wlosy:'#2b1f16',spodenki:'#6a6d72'}),{x:-36,y:14})];let goni=0,pauza=0,odp=18;
  function berek(dt){pauza-=dt;odp-=dt;if(odp<-6)odp=R(16,30);const g=ber[goni];let cel=null,m=99;for(const q of ber)if(q!==g){const d=hypot(q.x-g.x,q.y-g.y);if(d<m){m=d;cel=q}}
    ber.forEach((p,i)=>{p.radosc=pauza>.5&&p!==g;let a,v;const sr=[BX-p.x,(BY-p.y)*1.7],ds=hypot(...sr);if(odp<0){v=0;a=p.az;p.oko=[g.x,g.y,ziemia(g.x,g.y)+1.2]}else if(i===goni){v=pauza>0?0:3.7;a=atan2(cel.y+cel.vy*.3-p.y,cel.x+cel.vx*.3-p.x);p.oko=[cel.x,cel.y,1.2]}else{const x=p.x-g.x,y=p.y-g.y,d=hypot(x,y)||1,w=d<6?3.4:1.4,k=max(0,ds-5.2)*.55;const o=((i*7+(performance.now()/2600|0))%2?1:-1)*.7;a=atan2(y/d+x/d*o+sr[1]/ds*k,x/d-y/d*o+sr[0]/ds*k);v=w;p.oko=[g.x,g.y,1.2]}
      p.az+=kt(a-p.az)*(1-exp(-dt*5));p.vx=z1(p.vx,cos(p.az)*v,6,dt);p.vy=z1(p.vy,sin(p.az)*v,6,dt);p.x+=p.vx*dt;p.y+=p.vy*dt});
    if(odp>=0&&pauza<=0&&m<.75){goni=ber.indexOf(cel);pauza=1.6}}
  // --- dwóch chłopaków podaje sobie piłkę na trawie pod ósemką
  const pod=[nowy(dziecko(1.48,{koszulka:'#4c8a58',wlosy:'#1f1813'}),{x:-15,y:-22}),nowy(dziecko(1.40,{koszulka:'#d6d2c6',lamowka:'#b03a34',spodenki:'#8a2f2c',wlosy:'#8a5a32'}),{x:-6,y:-25.5})],pil=new T.Mesh(new T.SphereGeometry(.10,16,12),new T.MeshLambertMaterial({color:0xc9622e}));scena.add(pil);const pk={x:-14.4,y:-22.2,cx:-14.4,cy:-22.2,v:0,kto:0,t:1,h:0};
  function podania(dt){const p=pod[pk.kto],i=pod[1-pk.kto],bazy=[[-15,-22],[-6,-25.5]];
    if(pk.v>0){const d=hypot(pk.cx-pk.x,pk.cy-pk.y),s=min(d,pk.v*dt);pk.x+=(pk.cx-pk.x)/(d||1)*s;pk.y+=(pk.cy-pk.y)/(d||1)*s;pk.v=max(1.6,pk.v-2.1*dt);pil.rotation.z-=s/.1;if(d<.12){pk.v=0;pk.t=R(.5,1.3)}}
    else{pk.t-=dt;if(pk.t<=0&&p.kop<0&&hypot(p.x-pk.x,p.y-pk.y)<.75)p.kop=0;if(p.kop>.13&&!p.dal){p.dal=true;const b=bazy[1-pk.kto];pk.cx=b[0]+R(-1.6,1.6);pk.cy=b[1]+R(-1.6,1.6);pk.v=R(6,8);pk.kto=1-pk.kto}}
    for(const [k,q] of pod.entries()){if(q.kop>=0){q.kop+=dt;if(q.kop>.46){q.kop=-1;q.dal=false}}const ma=k===pk.kto,b=ma?[pk.cx+(bazy[k][0]-bazy[1-k][0])*.05,pk.cy+(bazy[k][1]-bazy[1-k][1])*.05]:bazy[k],d=hypot(b[0]-q.x,b[1]-q.y),v=q.kop>=0?0:min(3,d*2.2)*(d>.12),a=atan2(b[1]-q.y,b[0]-q.x);q.vx=z1(q.vx,cos(a)*v,7,dt);q.vy=z1(q.vy,sin(a)*v,7,dt);q.x+=q.vx*dt;q.y+=q.vy*dt;q.az+=kt((v>1.2?a:atan2(pk.y-q.y,pk.x-q.x))-q.az)*(1-exp(-dt*7));q.oko=[pk.x,pk.y,ziemia(pk.x,pk.y)]}
    pil.position.copy(V(pk.x,pk.y,ziemia(pk.x,pk.y)+.10))}
  // --- kibice przy oponie: patrzą za piłką, cieszą się z goli
  const kib=[nowy(dziecko(1.30,{koszulka:'#7a4f8c',spodenki:'#3b3f4a',wlosy:'#4a3020'}),{x:-1.6,y:15.4,az:-1.7}),nowy(dziecko(1.52,{koszulka:'#b9b4a6',lamowka:'#4a5f86',spodenki:'#4a5f86',wlosy:'#2a1e16'}),{x:-.7,y:15.9,az:-1.8})];

  // --- ruch na ulicy i parkingu (jazda prawą stroną)
  const WJAZD=[[78,-70],[44,-70],[35.5,-69.4],[32.8,-65]],WYJAZD=[[29.9,-64],[30.6,-70.5],[36,-74],[78,-74.4]],WOZY=[
    new Auto(scena,'favorit','#8a2f2a',[...WJAZD,[32.7,-40],[32.7,-25],[34.4,-19.6],[36.7,-15],[36.9,-9.6,24],[36.2,-4.4],[33.6,-1.6],[30.9,-3.8],[29.9,-10],[29.9,-40],...WYJAZD],2),
    new Auto(scena,'maluch','#d9cfae',[...WJAZD,[32.7,-30],[32.7,-6],[32.4,3.5],[31.2,6.4],[30.1,3.6],[29.9,-4],[29.9,-40],...WYJAZD],22),
    new Auto(scena,'passat','#4a5f52',[...WJAZD,[32.8,-46],[34.4,-39.6],[35.5,-35,20],[34.6,-30],[32.9,-25],[32.7,-14],[32.4,1.5],[31.2,4.6],[30.1,1.8],[29.9,-6],[29.9,-40],...WYJAZD],48)];

  let nr=0;const OT={ludzie:LD,auta:WOZY,psy,
    widac(t){for(const p of LD)p.f.widac(t&&p.czek<=0||t&&p.czek===undefined);for(const q of psy)q.widac(t);pil.visible=t},
    krok(dt,mecz){nr++;
      for(const p of PC)idz(p,dt);berek(dt);podania(dt);const gol=mecz&&mecz.faza=='gol';for(const p of kib){p.oko=[P.x,P.y,P.z];p.radosc=gol;const a=atan2(P.y-p.y,P.x-p.x);if(abs(kt(a-p.az))>.7)p.az+=kt(a-p.az)*(1-exp(-dt*3))}
      const prz=[G,...PC.filter(p=>p.czek<=0),...WOZY];for(const w of WOZY)w.krok(dt,prz);
      for(const p of LD){if(p.czek>0)continue;const x=G.x-p.x,y=G.y-p.y,d=hypot(x,y);if(d<.55&&d>1e-3){G.x+=x/d*(.55-d);G.y+=y/d*(.55-d)}p.zal_=(p.zal_||0)+dt;if(d<32||(nr+LD.indexOf(p))%3==0){p.f.rysuj(p.zal_,{...p,smycz:!!p.pies});p.zal_=0}if(p.pies)p.pies.krok(dt,p)}
      let b=null,m=70;for(const w of WOZY)if(w.g.visible){const d=hypot(w.x-G.x,w.y-G.y);if(d<m){m=d;b=w}}tlo.silnik(b?{d:m,kat:atan2(b.y-G.y,b.x-G.x)-G.az,v:b.v}:null);const p=PC[4];tlo.pies=p.czek>0?null:{d:hypot(p.x-G.x,p.y-G.y),kat:atan2(p.y-G.y,p.x-G.x)-G.az}}};
  return OT}
