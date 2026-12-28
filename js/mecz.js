// mecz.js: mecz 4 na 4 albo 3 na 3: zasady, zachowanie zawodników i bramkarzy, wynik, strzałki na ekranie
// Układ boiska: u wzdłuż (od bramki zachodniej do wschodniej, 0 = środek), v w poprzek. Drużyna 0 = nasi (gracz, kolega, bramkarz), 1 = rywale.
import {T,V,los,ziarno,plotno} from './pom.js'; import {ziemia,podloze} from './teren.js'; import {BRAMKI} from './drobne.js';
import {G,P,JOY,TRYB,wejscie,wykop,dzwiek,przeszkody} from './gracz.js'; import {Zawodnik,UBRANIA} from './ludzie.js';
const {sin,cos,hypot,abs,min,max,sign,sqrt,atan2,PI}=Math,ogr=(v,a,b)=>max(a,min(b,v)),kt=a=>atan2(sin(a),cos(a)),el=n=>document.getElementById(n);
export const DRUZYNY=['Kawaleryjska','Rycerska']; // zielona i niebieska; nazwy od ulic, wybór Miłosza. Którą gra gracz, wybiera w menu
// v tempo, re refleks bramkarza (s), nur zasięg rzutu (m), od skuteczność odbioru, bl rozrzut strzału, dec co ile sekund decyzja
const POZIOMY=[{v:4.6,re:.32,nur:1.30,od:.65,bl:1.5,dec:.34},{v:5.2,re:.22,nur:1.60,od:1.1,bl:1,dec:.22},{v:5.8,re:.15,nur:1.90,od:1.7,bl:.7,dec:.15}],NASI={v:5.2,re:.21,nur:1.65,od:1.1,bl:1,dec:.22};
const gauss=()=>(los()+los()+los()+los()-2)*.87;

export function mecz(scena){
  const [BZ,BW]=[...BRAMKI].sort((a,b)=>a.o[0]-b.o[0]),L=hypot(BW.o[0]-BZ.o[0],BW.o[1]-BZ.o[1]),ex=[(BW.o[0]-BZ.o[0])/L,(BW.o[1]-BZ.o[1])/L],ey=[-ex[1],ex[0]],H=L/2,S=15;
  const uv=(x,y)=>{const a=x-BZ.o[0],b=y-BZ.o[1];return[a*ex[0]+b*ex[1]-H,a*ey[0]+b*ey[1]]},xy=(u,v)=>[BZ.o[0]+(u+H)*ex[0]+v*ey[0],BZ.o[1]+(u+H)*ex[1]+v*ey[1]];
  // --- linie: ślad wapna, starty tam, gdzie się biega
  const linie=(()=>{const p=[],t=[],k=.045,tex=plotno(256,16,(g,w,h)=>{for(let i=0;i<1500;i++){g.fillStyle=`rgba(226,220,204,${los(.10,.5)})`;const y=h/2+(los()+los()-1)*h*.5;g.fillRect(los(w),y,los(1,7),los(1,2.4))}g.globalCompositeOperation='destination-out';for(let i=0;i<26;i++){g.fillStyle=`rgba(0,0,0,${los(.2,.8)})`;g.beginPath();g.ellipse(los(w),los(h),los(3,14),los(2,8),0,0,7);g.fill()}},{powt:true});
    const pas=(a,b)=>{const d=hypot(b[0]-a[0],b[1]-a[1]),n=Math.ceil(d/.6),q=[-(b[1]-a[1])/d*k,(b[0]-a[0])/d*k];for(let i=0;i<n;i++){const W=[];for(const j of[i/n,(i+1)/n])for(const s of[1,-1]){const [x,y]=xy(a[0]+(b[0]-a[0])*j+q[0]*s,a[1]+(b[1]-a[1])*j+q[1]*s);W.push([V(x,y,ziemia(x,y)+.012),j*d/1.6,s>0?1:0])}for(const r of[0,1,2,1,3,2]){p.push(...W[r][0].toArray());t.push(W[r][1],W[r][2])}}};
    pas([-H,-S],[H,-S]);pas([-H,S],[H,S]);pas([0,-S],[0,S]);for(const s of[-1,1]){pas([s*H,-S],[s*H,-BZ.w]);pas([s*H,BZ.w],[s*H,S])}
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(t,2));g.computeVertexNormals();const o=new T.Mesh(g,new T.MeshLambertMaterial({map:tex,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));o.visible=false;scena.add(o);return o})();

  // --- zawodnicy
  const bot=(druz,rola,u)=>({druz,rola,x:0,y:0,vx:0,vy:0,az:0,cx:0,cy:0,tempo:1,cd:0,mysl:0,kop:-1,wyrz:-1,plan:null,rzut:null,trzyma:0,wid:0,kier:0,trz:0,wsp:0,potkn:0,Q:NASI,fig:new Zawodnik(scena,u)});
  const ja={ja:true,druz:0,rola:'pole',cd:0,kop:-1,wyrz:-1,stoi:0,az:0,fig:new Zawodnik(scena,UBRANIA.ja),get x(){return G.x},set x(v){G.x=v},get y(){return G.y},set y(v){G.y=v},get vx(){return G.vx},set vx(v){G.vx=v},get vy(){return G.vy},set vy(v){G.vy=v}};
  const kolega=bot(0,'pole',UBRANIA.kolega),brN=bot(0,'gk',UBRANIA.brNasz),r1=bot(1,'pole',UBRANIA.rywal1),r2=bot(1,'pole',UBRANIA.rywal2),brO=bot(1,'gk',UBRANIA.brObcy),kolega2=bot(0,'pole',UBRANIA.kolega2),r3=bot(1,'pole',UBRANIA.rywal3),WSZYSCY=[ja,kolega,brN,r1,r2,brO,kolega2,r3],zast=bot(0,'pole',UBRANIA.ja);kolega2.tyl=r3.tyl=true;[...WSZYSCY,zast].forEach(p=>p.fig0=p.fig); // grają bliżej własnej bramki
  let GR=WSZYSCY,BOTY=GR.slice(1),POLE=[[ja,kolega,kolega2],[r1,r2,r3]];
  const pole=d=>POLE[d],odl=(a,b)=>hypot(a.x-b.x,a.y-b.y);
  const M={trwa:false,faza:'nic',wynik:[0,0],czas:0,dl:300,polowa:1,sila:1,tempo:1,nazwy:DRUZYNY,widok:'plecy',plecy:true,tv:false,wolna:false,fk:{x:0,y:0,z:8,vx:0,vy:0,vz:0},azTV:atan2(-ey[1],-ey[0]),sledzenie:true,realne:true,poziom:1,prosi:0,kier:[-1,1],stat:{strzaly:[0,0],podania:[0,0],obrony:[0,0],auty:0,rogi:0,odbiory:[0,0]},GR,uv,xy,H,S};
  let wl=null,ost=0,podDo=null,podT=0,goni=[null,null],st=null,tF=0,nap=0,odbCd=0,kto=0,bezAut=0;
  const atak=d=>M.kier[d]>0?BW:BZ,wlasna=d=>M.kier[d]>0?BZ:BW,wys=()=>P.z-ziemia(P.x,P.y);
  const napis=(t,s=1.6)=>{el('napis').textContent=t;el('napis').classList.add('widac');nap=s},wynik=()=>{el('w0').textContent=M.wynik[0];el('w1').textContent=M.wynik[1]};
  const daj=(p)=>{if(wl!==p){wl=p;p.trz=0;p.przyj=true;p.kier=p.ja?0:p.az;p.mysl=.12;podDo=null}ost=p.druz},pusc=()=>{wl=null};

  // --- ustawienie do rozpoczęcia ze środka
  function ustaw(d){
    const na=(p,u,v)=>{const s=-M.kier[p.druz];[p.x,p.y]=xy(s*u,v);p.vx=p.vy=0;p.cd=0;p.kop=p.wyrz=-1;p.plan=p.rzut=null;p.trzyma=0;p.wid=0;p.radosc=p.zal=false;p.potkn=0;p.wypad=0;p.az=atan2(ex[1]*-s,ex[0]*-s);p.cx=p.x;p.cy=p.y;p.kier=p.az};
    // przy piłce dwóch z drużyny zaczynającej, reszta na swoich połowach, rywale co najmniej 6 m od piłki
    na(M.obs?zast:ja,d===0?.65:6.6,d===0?.42*M.kier[0]:-1.5);na(kolega,d===0?.5:7.5,d===0?2.8:5);na(brN,H-1,0);na(kolega2,12,-5);na(r3,12,5);na(r1,d===1?.65:6.6,d===1?0:1.5);na(r2,d===1?.5:7.5,d===1?-2.8:-5);na(brO,H-1,0);
    if(!M.obs){G.az=ja.az;G.poch=M.plecy?-.2:-.32;G.z=ziemia(G.x,G.y);G.vz=0}[P.x,P.y]=xy(0,0);P.z=ziemia(P.x,P.y)+P.r;P.vx=P.vy=P.vz=0;P.gol=0;wl=null;ost=d;podDo=null;st=null;M.faza='start';tF=.9;kto=d;tvU=null;
  }
  M.nowy=(o={})=>{ziarno(o.ziarno||1+(Date.now()%2147480000));M.dl=o.czas||300;{const c=(o.sklad||4)>3;M.obs=!!o.obs;const A=M.obs?zast:ja,ryc=o.druzyna===1&&!M.obs;M.nazwy=ryc?[...DRUZYNY].reverse():[...DRUZYNY];/* koszulki idą za nazwą drużyny */for(const [a,b] of[[ja,r1],[kolega,r2],[kolega2,r3],[brN,brO]]){a.fig=ryc?b.fig0:a.fig0;b.fig=ryc?a.fig0:b.fig0}GR=c?WSZYSCY.slice():WSZYSCY.slice(0,6);GR[0]=A;BOTY=GR.filter(p=>!p.ja);M.GR=GR;POLE=c?[[A,kolega,kolega2],[r1,r2,r3]]:[[A,kolega],[r1,r2]];[...WSZYSCY,zast].forEach(p=>p.fig.widac(false));document.body.classList.toggle('obs',M.obs);if(M.obs){[G.x,G.y]=xy(-2,S+3);G.z=ziemia(G.x,G.y);G.vx=G.vy=G.vz=0;G.az=M.azTV}} /* obserwator: gracza zastępuje bot */ M.poziom=o.poziom??1;M.realne=o.realne??true; /* łatwe prowadzenie (piłka przy nodze) ukryte na prośbę Miłosza, zostaje w kodzie: realne:false */BOTY.forEach(p=>p.Q=p.druz||M.obs?POZIOMY[M.poziom]:NASI);M.czas=M.dl;M.polowa=1;M.wynik=[0,0];M.kier=[-1,1];M.sila=1;M.trwa=true;M.koniec=false;TRYB.mecz=M;for(const k of['strzaly','podania','obrony','odbiory'])M.stat[k]=[0,0];M.stat.auty=M.stat.rogi=M.stat.wrzuty=0;M.przej=0;bezAut=0;
    BOTY.forEach(p=>p.fig.widac(true));ja.fig.widac(M.plecy&&!M.obs);linie.visible=true;document.body.classList.add('mecz');el('n0').textContent=M.nazwy[0];el('n1').textContent=M.nazwy[1];wynik();ustaw(0);napis(M.obs?'Zaczynamy!':'Zaczynamy! Gramy na bramkę z siatką',2.4)};
  M.zakoncz=()=>{M.trwa=false;TRYB.mecz=null;[...WSZYSCY,zast].forEach(p=>p.fig.widac(false));linie.visible=false;document.body.classList.remove('mecz','obs');el('mrok').classList.remove('widac');el('napis').classList.remove('widac');P.gole=0;P.gol=0};

  // --- pomocnicze: tor piłki i wolne linie
  const przechwyt=(p,v)=>{let x=P.x,y=P.y,vx=P.vx,vy=P.vy;for(let t=0;t<3;t+=.1){if(hypot(x-p.x,y-p.y)<v*t+.5)return[x,y,t];const s=hypot(vx,vy),k=s>.01?max(0,s-.12-.008*s)/s:0;vx*=k;vy*=k;x+=vx*.1;y+=vy*.1}return[x,y,3+hypot(x-p.x,y-p.y)/v]};
  const doOdc=(q,x0,y0,x1,y1)=>{const a=x1-x0,b=y1-y0,l=a*a+b*b||1,t=ogr(((q.x-x0)*a+(q.y-y0)*b)/l,0,1);return hypot(q.x-x0-a*t,q.y-y0-b*t)};
  const wolna=(x0,y0,x1,y1,d,bezGk)=>{let m=9;for(const q of GR)if(q.druz!==d&&!(bezGk&&q.rola=='gk'))m=min(m,doOdc(q,x0,y0,x1,y1));return m};
  const najblizszy=(x,y,d,f=()=>true)=>{let m=99,b=null;for(const q of GR)if(q.druz===d&&f(q)){const o=hypot(q.x-x,q.y-y);if(o<m){m=o;b=q}}return[b,m]};

  // --- kopnięcia botów: najpierw zamach, piłka rusza po 0,13 s
  const zagraj=(p,x,y,z,v)=>{p.kop=0;p.plan={x,y,z,v}};
  function wybij(p){const c=p.plan;p.plan=null;if(hypot(P.x-p.x,P.y-p.y)>2.1&&wl!==p)return;const d=max(.5,hypot(c.x-P.x,c.y-P.y)),z0=max(.11,wys()),w=c.z>0||z0>.6?Math.atan(((c.z||.2)-z0+4.905*(d/c.v)**2)/d):.03,a=atan2(c.y-P.y,c.x-P.x);P.vx=cos(a)*cos(w)*c.v;P.vy=sin(a)*cos(w)*c.v;P.vz=sin(w)*c.v;P.ost=.3;p.cd=.45;ost=p.druz;p.trzyma=0;pusc();if(c.do){podDo=c.do;podT=2.6;M.stat.podania[p.druz]++}if(c.strzal)M.stat.strzaly[p.druz]++;dzwiek('kop',min(1,c.v/22)*ogr(1.2-odl(p,ja)/40,.2,1));ruszyli();if(M.faza=='stop'){M.faza='gra';st=null}}
  const tarcie=(x,y)=>podloze(x,y)[0]>.5?1.1:2.0;
  function podajDo(p,m){const d=hypot(m.x-P.x,m.y-P.y),t=d/9.5,x=m.x+m.vx*t*.8,y=m.y+m.vy*t*.8,d1=hypot(x-P.x,y-P.y),v=ogr(sqrt(22+2*tarcie((x+P.x)/2,(y+P.y)/2)*1.25*d1),5,17),blok=wolna(P.x,P.y,x,y,p.druz)<.8&&d1>7;zagraj(p,x,y,blok?.3:0,blok?max(11,v):v);p.plan.do=m}
  function strzel(p,g,dg){const gk=p.druz?brN:brO,sg=(gk.x-g.o[0])*g.e[0]+(gk.y-g.o[1])*g.e[1],b=los()<.72?-(sign(sg)||1):sign(los()-.5),s=b*(g.w-.32)+gauss()*(.30+.075*dg)*p.Q.bl,z=max(.12,los(.12,1.45)+gauss()*.05*dg*p.Q.bl);zagraj(p,g.o[0]+g.e[0]*s,g.o[1]+g.e[1]*s,z,los(14.5,20));p.plan.strzal=true}

  // --- bot z piłką przy nodze: strzał, podanie albo drybling
  function zPilka(p,dt){
    const g=atak(p.druz),dg=hypot(g.o[0]-p.x,g.o[1]-p.y),[,nac]=najblizszy(p.x,p.y,1-p.druz);p.trz+=dt;
    if(p.kop>=0)return;p.mysl-=dt;if(p.mysl<=0){p.mysl=p.Q.dec*los(.8,1.3);
      if(p.trz>.3&&M.faza=='gra'){
        const kat=abs(kt(atan2(g.o[1]-p.y,g.o[0]-p.x)-p.az)),front=(P.x-g.o[0])*-g.n[0]+(P.y-g.o[1])*-g.n[1];
        if(dg<15&&front>1.2&&kat<1.7&&wolna(P.x,P.y,g.o[0],g.o[1],p.druz,true)>.5&&los()<(dg<7?.55:dg<11?.25:.08)){strzel(p,g,dg);return}
        let b=null,o=-9,zysk=0;for(const m of GR){if(m.druz!==p.druz||m===p||(m.rola=='gk'&&nac>1.6))continue;const d=odl(p,m);if(d<3.5||d>26)continue;const w=wolna(P.x,P.y,m.x,m.y,p.druz),z=dg-hypot(g.o[0]-m.x,g.o[1]-m.y),[,on]=najblizszy(m.x,m.y,1-p.druz),q=min(w,2.5)+min(on,4)*.5+z*.12-(m.rola=='gk'?2:0);if(w>.75&&q>o){o=q;b=m;zysk=z}}
        const chce=b===ja&&M.prosi>0;if(b&&los()<(chce?.75:nac<2.2?.45:zysk>4&&o>2.4?.35:p.trz>4?.2:.03)){podajDo(p,b);return}
      }
      // drybling: z kilku kierunków wybiera ten, który zbliża do bramki i omija rywali
      const a0=atan2(g.o[1]-p.y,g.o[0]-p.x);let bs=-99;for(let i=-5;i<=5;i++){const a=a0+i*.27,x=p.x+cos(a)*3.2,y=p.y+sin(a)*3.2,[u,v]=uv(x,y);let s=-hypot(g.o[0]-x,g.o[1]-y)-.35*abs(kt(a-p.az));for(const q of GR)if(q.druz!==p.druz&&q.rola!='gk'){const d=doOdc(q,p.x,p.y,x,y);if(d<1.7)s-=(1.7-d)*2.8}if(abs(v)>S-1)s-=6;if(abs(u)>H-1.2)s-=4;if(s>bs){bs=s;p.kier=a}}
    }
    p.tempo=nac<3?.98:.86;if(M.realne&&hypot(P.x-p.x,P.y-p.y)>.55){const x=P.x+P.vx*.25-cos(p.kier)*.25,y=P.y+P.vy*.25-sin(p.kier)*.25,a=x-p.x,b=y-p.y,l=hypot(a,b)||1;p.cx=x+a/l*1.5;p.cy=y+b/l*1.5;return} // dogania piłkę
    p.cx=p.x+cos(p.kier)*3;p.cy=p.y+sin(p.kier)*3;
  }
  // --- bez piłki: wyjście na pozycję albo krycie
  function wspieraj(p,dt){
    p.wsp-=dt;if(p.wsp<=0){p.wsp=.55*los(.8,1.2);const k=M.kier[p.druz],[bu]=uv(P.x,P.y);let bs=-99;for(const du of p.tyl?[-12,-8,-5,-1]:[-3,3,7,11])for(const v of[-11,-5.5,0,5.5,11]){const u=ogr(bu+k*du,-H+5,H-5),[x,y]=xy(u,v),[,on]=najblizszy(x,y,1-p.druz),db=hypot(x-P.x,y-P.y);const s=min(on,5)*.7+min(wolna(P.x,P.y,x,y,p.druz),2.5)*1.1+k*u*(p.tyl?.02:.10)-hypot(x-p.x,y-p.y)*.16-(db<5?3:0)-(db>17?1.5:0)-pole(p.druz).reduce((a,q)=>q===p?a:a+max(0,7-hypot(x-(q.ja?q.x:q.cx),y-(q.ja?q.y:q.cy)))*.35,0);if(s>bs){bs=s;p.cx=x;p.cy=y}}}
    p.tempo=.84}
  function bron(p){
    const g=wlasna(p.druz),b=wl||P,F=pole(p.druz),dp=hypot(P.x-p.x,P.y-p.y),dj=p.druz||M.obs?99:hypot(P.x-ja.x,P.y-ja.y),do_=q=>hypot(P.x-q.x,P.y-q.y)-(q.nac?.7:0)+(q.tyl?.8:0);
    // do piłki idzie najbliższy bot, chyba że gracz już przy niej jest; reszta kryje, od rywala najbliższego bramce
    const naciska=(dj>2.6||dp<dj-1)&&F.every(q=>q===p||q.ja||do_(p)<=do_(q));p.nac=naciska;
    const doB=(x,y,m)=>{const a=g.o[0]-x,c=g.o[1]-y,l=hypot(a,c)||1;return[x+a/l*m,y+c/l*m]};
    if(naciska){[p.cx,p.cy]=doB(P.x+(b.vx||0)*.18,P.y+(b.vy||0)*.18,dp>2.5?.9:.25);p.tempo=1;return}
    const wolni=F.filter(q=>!q.ja&&!q.nac).sort((a,c)=>(c.tyl?1:0)-(a.tyl?1:0)),m=pole(1-p.druz).filter(q=>q!==wl).sort((a,c)=>hypot(a.x-g.o[0],a.y-g.o[1])-hypot(c.x-g.o[0],c.y-g.o[1]))[max(0,wolni.indexOf(p))];
    if(m&&!(p.tyl&&hypot(m.x-g.o[0],m.y-g.o[1])>24)){const [x,y]=doB(m.x,m.y,2);p.cx=x+(P.x-x)*.22;p.cy=y+(P.y-y)*.22}else{p.cx=g.o[0]+(P.x-g.o[0])*.42;p.cy=g.o[1]+(P.y-g.o[1])*.42}p.tempo=.88;
  }
  // --- bramkarz
  const chwyc=(p,dl)=>{daj(p);p.trzyma=dl;p.wid=0;p.plan=null;P.vx=P.vy=P.vz=0};
  function bramkarz(p,dt){
    const g=wlasna(p.druz),n=g.n,e=g.e,Q=p.Q,db=-((P.x-g.o[0])*n[0]+(P.y-g.o[1])*n[1]),sb=(P.x-g.o[0])*e[0]+(P.y-g.o[1])*e[1],dp=-((p.x-g.o[0])*n[0]+(p.y-g.o[1])*n[1]),sp=(p.x-g.o[0])*e[0]+(p.y-g.o[1])*e[1],na=(o,s)=>[g.o[0]-n[0]*o+e[0]*s,g.o[1]-n[1]*o+e[1]*s];
    if(p.rzut){const r=p.rzut;r.t+=dt;const q=min(1,r.t/.30),x=r.s0+r.k*r.D*(1-(1-q)**2);[p.x,p.y]=na(r.o,x);p.vx=p.vy=0;p.cx=p.x;p.cy=p.y;if(r.t>1.25)p.rzut=null;return}
    if(p.trzyma>0){p.trzyma-=dt;[p.cx,p.cy]=na(2.6,ogr(sp,-1,1));p.tempo=.45;if(p.trzyma<=0&&p.kop<0){let b=null,o=-9;for(const m of pole(p.druz)){const w=wolna(p.x,p.y,m.x,m.y,p.druz),[,on]=najblizszy(m.x,m.y,1-p.druz),s=min(w,2)+min(on,5)*.6+(m===ja&&M.prosi>0?3:0);if(s>o){o=s;b=m}}p.trzyma=.2;podajDo(p,b)}return}
    const vn=P.vx*n[0]+P.vy*n[1],vs=P.vx*e[0]+P.vy*e[1];p.tempo=.8;
    if(!wl&&vn>5.5&&db>-.2){const t=(db-dp)/vn;if(t>-.05&&t<1.7){const s=sb+vs*t,z=max(P.r,wys()+P.vz*t-4.905*t*t);if(abs(s)<g.w+.55&&z<g.h+.45){p.wid+=dt;if(p.wid>Q.re){const ds=s-sp;[p.cx,p.cy]=na(dp,s);p.tempo=.85;if(abs(ds)>.5&&t<.36){const pr=e[0]*sin(p.az)-e[1]*cos(p.az);p.rzut={t:0,k:sign(ds),str:sign(ds*pr)||1,D:min(Q.nur,max(0,abs(ds)-.45)),s0:sp,o:dp}}}return}}}else p.wid=0;
    // wyjście do luźnej piłki pod bramką
    if(!wl&&db>0&&hypot(db,sb)<6){const [x,y,t]=przechwyt(p,Q.v*.9),[r]=najblizszy(P.x,P.y,1-p.druz,q=>q.rola!='gk');if(hypot(x-g.o[0],y-g.o[1])<6&&t<przechwyt(r,5.4)[2]-.05){p.cx=x;p.cy=y;p.tempo=1;return}}
    const d=hypot(db,sb)||1,o=ogr(.7+d*.06,.8,2.2);[p.cx,p.cy]=na(max(.5,db/d*o),ogr(sb/d*o*1.15,-g.w+.35,g.w-.35));p.tempo=d<14?.7:.45;
  }
  // czy bramkarz sięga piłki lecącej w tej klatce
  function broni(p,dt){
    const g=wlasna(p.druz),n=g.n,e=g.e,r=(x,y)=>[-((x-p.x)*n[0]+(y-p.y)*n[1]),(x-p.x)*e[0]+(y-p.y)*e[1]],[f1,s1]=r(P.x,P.y),[f0]=r(P.x-P.vx*dt,P.y-P.vy*dt);if(min(abs(f0),abs(f1))>.42&&f0*f1>0)return;const v=hypot(P.vx,P.vy,P.vz),z=wys();
    if(p.rzut){const q=min(1,p.rzut.t/.3),a=s1*p.rzut.k;if(p.rzut.t>.62||a<-.35||a>.35+.80*q||z>2.0-.3*q)return}else if(abs(s1)>.62||z>2.2)return;
    if(v>6)M.stat.obrony[p.druz]++;if(v<12||(v<18&&los()<.6)){dzwiek('odbicie',min(1,v/14));chwyc(p,los(.8,1.4)+(p.rzut?1:0));return}
    const vn=P.vx*n[0]+P.vy*n[1],k=p.rzut?p.rzut.k:sign(s1)||1;P.vx+=-n[0]*vn*1.28+e[0]*k*los(1.5,5);P.vy+=-n[1]*vn*1.28+e[1]*k*los(1.5,5);P.vz=los(.8,3);ost=p.druz;p.cd=.5;dzwiek('odbicie',1)}

  // --- kto ma piłkę: przyjęcie, odbiór, piłka odbita od nóg
  function przejecia(dt){
    const z=wys(),v=hypot(P.vx,P.vy,P.vz);
    if(wl&&!wl.trzyma){for(const q of GR){if(q.druz===wl.druz||q.cd>0||q.rzut)continue;const d=hypot(P.x-q.x,P.y-q.y),dw=hypot(P.x-wl.x,P.y-wl.y);if(d>(q.rola=='gk'?1.15:.95)||z>.8)continue;
        const l=q.ja?1.5:q.rola=='gk'?4:q.Q.od*(wl.ja?.8:1);if(los()<1-Math.exp(-l*(d<dw?1.7:.7)*dt)){zabierz(q);return}}return}
    if(wl)return;const x0=P.x-P.vx*dt,y0=P.y-P.vy*dt;let b=null,m=9;
    for(const q of GR){if(q.cd>0)continue;if(q.rola=='gk'){broni(q,dt);if(wl)return}if(q.rzut)continue;const d=doOdc(q,x0,y0,P.x,P.y),wz=hypot(P.vx-q.vx,P.vy-q.vy),za=(q.ja?M.realne?.95:1.3:.72)*(wz<9?1:wz<14?.6:0);if(z<.85&&d<za&&d<m){m=d;b=q}else if(d<.30&&z<1.7&&wz>=9){const a=atan2(P.y-q.y,P.x-q.x)+los(-.5,.5);P.vx=cos(a)*v*.32;P.vy=sin(a)*v*.32;P.vz=abs(P.vz)*.4+los(.5,2);q.cd=.3;ost=q.druz;dzwiek('odbicie',min(1,v/16));return}}
    if(b){if(b.rola=='gk')chwyc(b,los(.7,1.2));else{if(v>5)dzwiek('odbicie',.35);daj(b)}}
  }
  function zabierz(q){const s=wl;s.cd=.65;s.plan=null;M.stat.odbiory[q.druz]++;dzwiek('odbicie',.6);if(s===ja)G.moc=-1;if(q.rola=='gk')chwyc(q,los(.7,1.2));else daj(q)}
  // tryb realistyczny: piłka toczy się sama, zmienia kierunek tylko przy dotknięciu nogą; skręt bez dotknięcia jej nie rusza
  function toczy(o,dt){
    const dx=P.x-o.x,dy=P.y-o.y,d=hypot(dx,dy),s=hypot(o.vx,o.vy),a=o.ja?atan2(o.vy,o.vx):o.kier;o.dot=(o.dot||0)-dt;if(d>3||wys()>1.2){pusc();return}
    if(o.przyj){o.przyj=false;P.vx=o.vx*.6+(P.vx-o.vx*.6)*.22;P.vy=o.vy*.6+(P.vy-o.vy*.6)*.22;P.vz*=.3;o.dot=.08;return} // przyjęcie gasi piłkę
    if(s<.7){if(d<.75){const f=Math.exp(-dt*7);P.vx*=f;P.vy*=f}return}
    const oczy=o.ja&&!M.plecy; if(o.dot>0||d>(oczy?1.25:.68)||dx*cos(a)+dy*sin(a)<-.12)return;const b=o.ja&&M.plecy&&!M.tv?.28:.1,k=atan2(o.y+sin(a)*2.4-cos(a)*b-P.y,o.x+cos(a)*2.4+sin(a)*b-P.x)+gauss()*(.02+.008*s),v=s*1.12+(oczy?1.3:1);
    P.vx=cos(k)*v;P.vy=sin(k)*v;o.dot=.22;ost=o.druz;dzwiek('krok',2.2*ogr(1.2-odl(o,ja)/30,.2,1))}
  const faza_=p=>p.rzut?{q:min(1,p.rzut.t/.3),str:p.rzut.str,wst:ogr((p.rzut.t-.75)/.5,0,1)}:null;
  // piłka toczy się przed nogą prowadzącego
  function prowadz(dt){
    const o=wl;if(M.realne&&!(o.trzyma>0)){toczy(o,dt);return}if(o.trzyma>0){if(o.zRys>0){o.zRys--;P.vx=P.vy=0;P.vz=9.81*dt/2;return}const [x,y,z]=o.fig.dlonie(o,faza_(o)),k=1-Math.exp(-dt*28);P.x+=(x-P.x)*k;P.y+=(y-P.y)*k;P.z+=(z-P.z)*k;P.vx=P.vy=0;P.vz=9.81*dt/2;return} // piłka w dłoniach, także w locie i na ziemi
    const s=hypot(o.vx,o.vy),a=o.ja?(s>.8?atan2(o.vy,o.vx):G.az):o.az,d=o.ja?(M.plecy?.85+.12*s:1.34+.13*s):.52+.09*s,rytm=1+.12*sin((o.ja?G.krok*2:o.fig.faza*2)),pr=o.ja&&M.plecy?.38:0,x=o.x+cos(a)*d*rytm+sin(a)*pr,y=o.y+sin(a)*d*rytm-cos(a)*pr;
    let ax=(x-P.x)*8,ay=(y-P.y)*8;const l=hypot(ax,ay),m=4.5+s*.6;if(l>m){ax*=m/l;ay*=m/l}P.vx=o.vx+ax;P.vy=o.vy+ay;if(P.vz>1)P.vz*=.5;if(hypot(P.x-o.x,P.y-o.y)>2.9||wys()>1.1)pusc()}

  // --- sterowanie gracza (z gracz.js i dotyk.js)
  const mojaBlisko=()=>!M.obs&&(wl===ja&&!M.realne||(!(wl&&wl.trzyma)&&hypot(P.x-G.x,P.y-G.y)<1.75&&wys()<1.6));
  M.strzal=m=>{if(st&&st.rece){if(st.kto===ja&&!st.lot){const v=7+8*m;st.lot={t:.12,a:G.az,v}}return}
    if(M.faza!='gra'&&M.faza!='stop'&&!mojStart()||!mojaBlisko())return;if(M.faza=='stop'&&st&&(!st.gotowe||st.kto!==ja))return;
    const g=atak(0),q=(s)=>atan2(g.o[1]+g.e[1]*s-P.y,g.o[0]+g.e[0]*s-P.x);let a=G.az,b=9;for(let s=-g.w+.3;s<=g.w-.3;s+=.1){const r=kt(q(s)-G.az);if(abs(r)<abs(b))b=r}if(abs(b)<(M.tv?.6:JOY.wl?.16:.09))a+=b*(M.tv?.9:.65); // lekka pomoc: strzał tuż obok słupka ściąga do światła bramki
    wykop(m,0,a);ruszyli();ja.kop=.10;ja.cd=.4;ost=0;pusc();podDo=null;const d=hypot(g.o[0]-P.x,g.o[1]-P.y);if(abs(b)<.35&&d<26)M.stat.strzaly[0]++;if(M.faza=='stop'){M.faza='gra';st=null}};
  M.podanie=()=>{if(st&&st.rece){if(st.kto===ja&&!st.lot){let b=null,o=1.5;for(const m of GR){if(m.druz||m.ja)continue;const r=abs(kt(atan2(m.y-P.y,m.x-P.x)-G.az))+(m.rola=='gk'?.35:0)+odl(m,ja)*.01;if(r<o){o=r;b=m}}st.lot=b?{t:.12,do:b}:{t:.12,a:G.az,v:9}}return}
    if(mojStart()){podajDo(ja,kolega);wybij(ja);ja.kop=.10;ja.cd=.6;return}
    if(M.faza!='gra'&&M.faza!='stop'||!mojaBlisko())return;if(M.faza=='stop'&&st&&(!st.gotowe||st.kto!==ja))return;
    let b=null,o=1.35;for(const m of GR){if(m.druz||m.ja)continue;const r=abs(kt(atan2(m.y-P.y,m.x-P.x)-G.az))+(m===brN?.35:0);if(r<o){o=r;b=m}}
    if(b){ja.plan=null;podajDo(ja,b);wybij(ja)}else{P.vx=cos(G.az)*10;P.vy=sin(G.az)*10;P.vz=.3;P.ost=.3;ost=0;pusc();dzwiek('kop',.5);if(M.faza=='stop'){M.faza='gra';st=null}}ja.kop=.10;ja.cd=.4};
  M.testOst=d=>{ost=d}; // tylko dla testów: kto ostatni dotknął piłki
  M.wolaj=()=>{if(M.obs)return;M.prosi=2.5;napis('Do mnie!',.9)};
  // odbiór (Strzał, gdy piłkę ma rywal): doskok do piłki z 3,2 m, bark w bark; rywal odepchnięty na chwilę zwalnia
  M.rywalMa=()=>!M.obs&&M.faza=='gra'&&!!wl&&wl.druz===1;
  M.odbierz=()=>{if(M.obs)return true;if(!M.rywalMa())return false;if(odbCd>0||wl.trzyma||hypot(P.x-G.x,P.y-G.y)>3.2||wys()>.9)return true;odbCd=.8;ja.wypad=.45;ja.kop=.02;return true};
  function doskok(dt){if(!(ja.wypad>0))return;ja.wypad-=dt;if(!M.rywalMa()||wl.trzyma){ja.wypad=0;return}const r=wl,x=P.x-G.x,y=P.y-G.y,d=hypot(x,y)||1;G.vx=x/d*9.2;G.vy=y/d*9.2;const a=r.x-G.x,b=r.y-G.y,l=hypot(a,b)||1,zPlecow=d>1.25;if(zPlecow&&(ja.wypad>.10||l>.85||-(a*cos(r.az)+b*sin(r.az))>-.3*l))return; // przepychanie dopiero na końcu doskoku i tylko zza pleców
    ja.wypad=0;
    r.vx=a/l*3.4;r.vy=b/l*3.4;r.potkn=.7;dzwiek('krok',4);if(zPlecow){if(los()<[.65,.5,.4][M.poziom]){pusc();r.cd=.9;P.vx*=.5;P.vy*=.5;ost=0}return} // przepchnięty od tyłu: piłka luźna
    if(los()<[.92,.82,.70][M.poziom]){zabierz(ja);r.cd=1.1;G.vx*=.5;G.vy*=.5}else ja.cd=.25}
  // widoki: zza pleców, z oczu i telewizyjny (z boku i z góry, jak w transmisji); w telewizyjnym gałka działa względem ekranu
  const WIDOKI=['plecy','oczy','tv'];M.ustawWidok=w=>{const k=w=='wolna'?M.kameraTV():null;M.widok=w;M.plecy=w!='oczy';M.tv=w=='tv';M.wolna=w=='wolna';G.poch=w=='oczy'?-.32:-.2;if(k){Object.assign(M.fk,{x:k.x,y:k.y,z:k.z,vx:0,vy:0,vz:0});G.az=k.az;G.poch=k.po}else if(M.obs&&w=='oczy'){G.poch=-.1;G.az=atan2(P.y-G.y,P.x-G.x)}document.body.classList.toggle('tv',M.tv);if(M.trwa)ja.fig.widac(M.plecy&&!M.obs);tvU=null};
  M.zmienWidok=()=>{if(!M.obs){M.ustawWidok(WIDOKI[(WIDOKI.indexOf(M.widok)+1)%3]);return}const W=['tv','wolna','oczy'],w=W[(W.indexOf(M.widok)+1)%3];M.ustawWidok(w);napis({tv:'Kamera telewizyjna',wolna:'Wolna kamera',oczy:'Widok kibica'}[w],1.3)};
  // wolna kamera obserwatora: leci tam, gdzie patrzy; nie śledzi piłki
  function lec(dt){const w=wejscie(),k=M.fk,v=w.szybko?22:9,c=cos(G.az),s=sin(G.az),q=cos(G.poch),e=1-Math.exp(-dt*6),n=max(1,hypot(w.f,w.b,w.g));k.vx+=((c*q*w.f+s*w.b)/n*v-k.vx)*e;k.vy+=((s*q*w.f-c*w.b)/n*v-k.vy)*e;k.vz+=((sin(G.poch)*w.f+w.g)/n*v-k.vz)*e;k.x=ogr(k.x+k.vx*dt,-54,44);k.z+=k.vz*dt;k.y=ogr(k.y+k.vy*dt,-37,k.z>6.5?40:24);k.z=ogr(k.z,ziemia(k.x,k.y)+.5,38);if(k.y>24&&k.z<6.5)k.z=6.5}
  // podpowiedzi klawiszy na dole ekranu (tylko komputer)
  let podp='';const podpowiedzi=()=>{const L=M.obs?M.wolna?[['W A S D','lot'],['mysz','patrzenie'],['E','w górę'],['Q','w dół'],['Shift','szybciej']]:M.tv?[]:[['W A S D','chodzenie'],['mysz','patrzenie'],['Shift','bieg']]:[['W A S D','ruch'],['Shift','sprint'],['lewy',M.etykieta().toLowerCase()],['prawy','podanie'],['Q','do mnie'],['Spacja','zmiana zawodnika']];L.push(['C',M.obs?'inna kamera':'widok'],['Esc','przerwa']);const t=L.map(([a,b])=>`<span><b>${a}</b>${b}</span>`).join('');if(t!==podp){podp=t;el('podp').innerHTML=t}};
  let tvU=null,tvV=0;const suwaj=dt=>{const [u,v]=uv(P.x,P.y),c=ogr(u,-H+7,H-7);if(tvU===null){tvU=c;tvV=v}tvU+=(c-tvU)*(1-Math.exp(-dt*2.6));tvV+=(ogr(v,-S,S)-tvV)*(1-Math.exp(-dt*2))};
  M.kameraTV=()=>{if(tvU===null)suwaj(0);const D=S+12,[x,y]=xy(tvU,D),v=tvV*.4-1;return{x,y,z:ziemia(...xy(tvU,0))+11.5,az:M.azTV,po:-atan2(11,D-v)}};
  M.sprint=(b,dt)=>{if(M.zad&&!b)M.zad=false;const s=b&&!M.zad&&hypot(G.vx,G.vy)>1;M.sila=ogr(M.sila+(s?-dt/7:dt/9),0,1);if(M.sila<=0)M.zad=true;M.tempo=(M.obs&&(M.tv||M.wolna))||(M.faza=='start'&&!M.obs)||(st&&st.rece&&st.kto===ja)?0:wl===ja?.93:1;return b&&!M.zad};
  M.maPilke=()=>mojaBlisko()||!!(st&&st.rece&&st.kto===ja);M.etykieta=()=>st&&st.rece&&st.kto===ja?'Wyrzut':M.rywalMa()?'Odbiór':'Strzał';
  // zmiana zawodnika: gracz zamienia się miejscem i postacią z kolegą, który ma piłkę albo jest najbliżej niej
  M.zmien=()=>{if(M.obs||!(M.faza=='gra'||M.faza=='stop')||(st&&st.rece&&st.kto===ja))return false;const od=q=>wl===q?-1:hypot(q.x-P.x,q.y-P.y),b=pole(0).filter(q=>!q.ja).sort((a,c)=>od(a)-od(c))[0];if(!b||(st&&st.rece&&st.kto===b))return false;
    const t={x:G.x,y:G.y,vx:G.vx,vy:G.vy,az:ja.az,fig:ja.fig,cd:ja.cd};ja.x=b.x;ja.y=b.y;ja.vx=b.vx;ja.vy=b.vy;ja.az=b.az;ja.fig=b.fig;ja.cd=b.cd;b.x=t.x;b.y=t.y;b.vx=t.vx;b.vy=t.vy;b.az=b.kier=t.az;b.fig=t.fig;b.cd=t.cd;b.cx=b.x;b.cy=b.y;b.plan=null;b.kop=ja.kop=-1;b.mysl=.2;b.trz=b.wsp=b.potkn=0;b.nac=false;
    const z=q=>q===b?ja:q===ja?b:q;wl=z(wl);podDo=z(podDo);if(st&&st.kto)st.kto=z(st.kto);G.z=ziemia(G.x,G.y);G.vz=0;G.moc=-1;ja.wypad=0;ja.stoi=0;ja.przyj=false;const g=atak(0);G.az=M.tv?ja.az:wl===ja?atan2(g.o[1]-G.y,g.o[0]-G.x):atan2(P.y-G.y,P.x-G.x);M.przej=1;b.fig.widac(true);ja.fig.widac(M.plecy);return true};
  // kamera sama patrzy za piłką, gdy gracz jej nie ma; ruch myszy albo drugi palec wstrzymuje to na chwilę
  const sledzi=()=>M.sledzenie&&wl!==ja&&!(st&&st.rece&&st.kto===ja)&&(M.faza=='gra'||M.faza=='stop'||M.faza=='wybicie')&&!(G.recz>0),bramka=()=>{const g=atak(0);return kt(atan2(g.o[1]-G.y,g.o[0]-G.x)-G.az)};
  M.skret=()=>M.tv||M.wolna||sledzi()?0:1.4;
  function kameraSama(dt){G.recz=max(0,(G.recz||0)-dt);if(M.wolna){lec(dt);return}const wyrz=st&&st.rece&&st.kto===ja;if(wyrz&&(M.tv?G.wej===null&&st.czeka<.1:st.czeka<.7&&!(G.recz>0)))G.az+=kt(st.az-G.az)*(M.tv?1:1-Math.exp(-dt*7));if(M.tv&&wyrz){suwaj(dt);if(G.wej!==null)G.az+=kt(G.wej-G.az)*(1-Math.exp(-dt*10));return}if(M.tv){suwaj(dt);if(!M.obs&&hypot(G.vx,G.vy)>.8)G.az+=kt(atan2(G.vy,G.vx)-G.az)*(1-Math.exp(-dt*14));return}
    if(sledzi()){const d=hypot(P.x-G.x,P.y-G.y);let a=kt(atan2(P.y-G.y,P.x-G.x)-G.az),k=2.8*ogr((d-.8)/2.5,0,1);if(st&&st.kto===ja&&d<3.5){a=bramka();k=2.2}G.az+=ogr(a*(1-Math.exp(-dt*k)),-3.4*dt,3.4*dt)}
    else if(M.sledzenie&&wl===ja&&JOY.wl&&!JOY.patrzy&&abs(JOY.b)<.3&&!(G.recz>0)){const a=bramka();if(abs(a)<1.3)G.az+=a*(1-Math.exp(-dt*.9))}} // telefon, z piłką: lekko naprowadza na bramkę

  // --- rozpoczęcie: jeden podaje do drugiego i dopiero to kopnięcie rusza grę
  const mojStart=()=>M.faza=='start'&&kto===0&&!M.obs&&tF<=0,ruszyli=()=>{if(M.faza=='start'){M.faza='gra';nap=min(nap,.15)}};
  function rozpocznij(dt){const p0=tF;tF-=dt;[P.x,P.y]=xy(0,0);P.vx=P.vy=0;P.ost=.2;if(tF>0)return;const A=pole(kto);if(kto===0&&!M.obs){if(p0>0)napis('Zaczynasz: podaj do kolegi',6);if(tF<-6)M.podanie()}else if(A[0].kop<0&&!A[0].plan)podajDo(A[0],A[1])}
  M.testGra=()=>{M.faza='gra';tF=0;nap=0;BOTY.forEach(p=>{p.plan=null;p.kop=-1})};M.testStart=d=>ustaw(d); // tylko dla testów
  // --- przerwy w grze: aut, róg, wybicie
  function stop(typ,d,u,v){[P.gol]=[0];M.faza='stop';pusc();const F=pole(d),[x,y]=xy(u,v),k=F.map(q=>hypot(q.x-x,q.y-y));st={typ,d,x,y,t:0,gotowe:false,kto:F[F.map((q,i)=>k[i]-(q.ja?4:0)).reduce((m,v,i,A)=>v<A[m]?i:m,0)],czeka:0};napis(M.obs?`${typ=='aut'?'Aut':'Róg'}: ${M.nazwy[d]}`:typ=='aut'?(d?'Aut dla rywali':'Aut, nasza piłka'):(d?'Róg dla rywali':'Róg dla nas'),1.7);typ=='aut'?M.stat.auty++:M.stat.rogi++}
  // aut: zawodnik bierze piłkę w ręce, staje na linii i wyrzuca zza głowy
  function podnies(p){const [u,v]=uv(st.x,st.y);st.rece=true;st.czeka=0;[p.x,p.y]=xy(u,sign(v)*S);p.vx=p.vy=0;st.az=atan2(-ey[1]*sign(v),-ey[0]*sign(v));if(p.ja){G.z=ziemia(G.x,G.y);G.moc=-1}else p.az=st.az;p.wyrz=0;pusc()}
  function wAucie(dt){const p=st.kto,l=st.lot;p.vx=p.vy=0;st.czeka+=dt;if(!p.ja)p.az+=kt((l&&l.do?atan2(l.do.y-p.y,l.do.x-p.x):st.az)-p.az)*(1-Math.exp(-dt*8));
    if(p.zRys>0)p.zRys--;else{P.x=p.x;P.y=p.y;P.z=ziemia(p.x,p.y)+2.02}P.vx=P.vy=0;P.vz=9.81*dt/2;P.ost=.2;
    if(!l){if(p.ja){if(st.czeka>8)M.podanie()}else if(st.czeka>.95){const oc=q=>min(wolna(p.x,p.y,q.x,q.y,p.druz),2.5)*1.4+min(najblizszy(q.x,q.y,1-p.druz)[1],4)-abs(odl(p,q)-8)*.18+(q===ja&&M.prosi>0?4:0);st.lot={t:.12,do:pole(p.druz).filter(q=>q!==p).sort((a,b)=>oc(b)-oc(a))[0]}}return}
    l.t-=dt;p.wyrz=max(p.wyrz,.001)+dt;if(l.t>0)return;let a=l.a,v=l.v,w=.32;if(l.do){const m=l.do,d0=odl(p,m),t=d0/9,x=m.x+m.vx*t*.7,y=m.y+m.vy*t*.7,d=max(2,hypot(x-P.x,y-P.y));a=atan2(y-P.y,x-P.x);v=ogr(5.5+d*.45,7,14);w=Math.atan((.35-wys()+4.905*(d/v)**2)/d);podDo=m;podT=2.6;M.stat.podania[p.druz]++}
    P.vx=cos(a)*cos(w)*v;P.vy=sin(a)*cos(w)*v;P.vz=sin(w)*v;P.ost=.3;ost=p.druz;p.cd=.8;bezAut=.8;M.stat.wrzuty++;dzwiek('odbicie',.3);M.faza='gra';st=null}
  function wznow(dt){st.t+=dt;if(!st.gotowe){if(st.t<.9)return;P.x=st.x;P.y=st.y;P.z=ziemia(P.x,P.y)+P.r;P.vx=P.vy=P.vz=0;P.ost=.2;st.gotowe=true}
    if(st.rece){wAucie(dt);return}P.x=st.x;P.y=st.y;P.vx=P.vy=0;const p=st.kto,d=hypot(p.x-st.x,p.y-st.y);if(st.typ=='aut'&&d<.9&&st.t>1.1&&p.kop<0){podnies(p);return}if(p.ja){if(d<.9&&st.t>1.1){M.faza='gra';daj(ja);st=null}else if(st.t>9){st.kto=pole(0).slice(1).sort((a,b)=>hypot(a.x-st.x,a.y-st.y)-hypot(b.x-st.x,b.y-st.y))[0]}return}
    if(d<.95&&p.kop<0){st.czeka+=dt;if(st.czeka>.55){const g=atak(p.druz),oc=q=>st.typ=='rog'?-hypot(q.x-g.o[0],q.y-g.o[1]):min(wolna(st.x,st.y,q.x,q.y,p.druz),2.5)*1.5+min(najblizszy(q.x,q.y,1-p.druz)[1],4)-odl(p,q)*.12+(q===ja&&M.prosi>0?4:0),m=pole(p.druz).filter(q=>q!==p).sort((a,b)=>oc(b)-oc(a))[0];podajDo(p,m);if(st.typ=='rog'){const c=p.plan;c.x=m.x*.6+(g.o[0]-g.n[0]*3.5)*.4;c.y=m.y*.6+(g.o[1]-g.n[1]*3.5)*.4;c.z=.9;c.v=14}}}}
  function sprawdz(){
    if(P.gol){P.gol=0;if(M.faza=='gra'||M.faza=='stop'){const d=P.w===atak(0)?0:1;M.wynik[d]++;wynik();M.faza='gol';tF=2.7;kto=1-d;pusc();el('gol').classList.add('widac');napis(M.obs?`${M.nazwy[0]} ${M.wynik[0]} : ${M.wynik[1]} ${M.nazwy[1]}`:`${d?'Gol dla rywali':'Gol dla nas'}: ${M.wynik[0]} : ${M.wynik[1]}`,2.4);for(const q of GR){q.radosc=q.druz===d;q.zal=q.druz!==d;q.plan=null}dzwiek('siatka',.8)}return}
    if(M.faza!='gra'||(wl&&wl.trzyma))return;const [u,v]=uv(P.x,P.y);
    if(abs(u)>H+.55){const wsch=u>0?1:-1,br=M.kier[0]===wsch?1:0;if(ost===br)stop('rog',1-br,wsch*(H-.3),(sign(v)||1)*(S-.3));else{const p=br?brO:brN;napis(M.obs?`Wybicie: ${M.nazwy[br]}`:br?'Wybicie rywali':'Nasze wybicie',1.4);M.faza='wybicie';tF=.8;st={p};pusc()}}
    else if(abs(v)>S+.12&&bezAut<=0)stop('aut',1-ost,ogr(u,-H+1,H-1),sign(v)*(S-.05));
  }

  // --- jedna klatka meczu (przed krokiem gracza i piłki)
  M.krok=dt=>{
    if(!M.trwa)return;kameraSama(dt);doskok(dt);nap-=dt;if(nap<=0)el('napis').classList.remove('widac');odbCd-=dt;bezAut-=dt;M.prosi-=dt;if(M.przej>0)M.przej=max(0,M.przej-dt/.3);podT-=dt;if(podT<=0)podDo=null;ja.az=hypot(G.vx,G.vy)>.8?atan2(G.vy,G.vx):G.az;ja.stoi=hypot(G.vx,G.vy)<.4?ja.stoi+dt:0;P.ost=max(P.ost,.1);
    for(const p of GR){p.cd-=dt;if(p.kop>=0){p.kop+=dt;if(p.plan&&p.kop>.13)wybij(p);if(p.kop>.46)p.kop=-1}if(p.wyrz>0&&!(st&&st.rece&&st.kto===p)){p.wyrz+=dt;if(p.wyrz>.5)p.wyrz=-1}}
    sprawdz();if(M.faza=='gra'||M.faza=='stop')M.czas=max(0,M.czas-dt);
    if(M.faza=='gra'){if(M.czas<=0){M.faza='koniec';tF=1.6;napis('Koniec meczu!',2);pusc()}else if(M.polowa==1&&M.czas<=M.dl/2&&!(wl===null&&hypot(P.vx,P.vy)>8)){M.faza='przerwa';tF=2.2;napis('Połowa! Zmiana stron',2.2);pusc()}}
    if(M.faza=='start')rozpocznij(dt)
    else if(M.faza=='stop')wznow(dt);
    else if(M.faza=='wybicie'){tF-=dt;if(tF<=0){M.faza='gra';chwyc(st.p,1);st=null}}
    else if(M.faza=='gol'||M.faza=='przerwa'){tF-=dt;if(tF<.35)el('mrok').classList.add('widac');if(tF<=0){el('gol').classList.remove('widac');if(M.faza=='przerwa'){M.polowa=2;M.kier=M.kier.map(k=>-k);ustaw(1);napis(M.obs?'Druga połowa':'Druga połowa: gramy na drugą bramkę',2.2)}else ustaw(kto);el('mrok').classList.remove('widac')}}
    else if(M.faza=='koniec'){tF-=dt;if(tF<=0){M.trwa=false;M.koniec=true}}
    const gra=M.faza=='gra';if(gra){przejecia(dt);for(const d of[0,1]){let b=null,m=99;for(const p of pole(d)){let t=przechwyt(p,p.ja?5.2:p.Q.v)[2];if(p.ja&&ja.stoi>1.2)t+=3;if(goni[d]===p)t-=.25;if(p.tyl)t+=.2;if(podDo===p)t-=.6;if(t<m){m=t;b=p}}goni[d]=b}}
    // decyzje
    for(const p of BOTY){
      if(p.rola=='gk'){if(M.faza=='wybicie'&&st.p===p){p.cx=wlasna(p.druz).o[0]-wlasna(p.druz).n[0]*1.6;p.cy=wlasna(p.druz).o[1]-wlasna(p.druz).n[1]*1.6;p.tempo=.7}else bramkarz(p,dt)}
      else if(st&&st.kto===p){const [u,v]=uv(st.x,st.y),[x,y]=xy(u+(st.typ=='rog'?sign(u)*.45:0),v+sign(v)*.45);p.cx=x;p.cy=y;p.tempo=.9}
      else if(!gra&&M.faza!='stop'){p.cx=p.x;p.cy=p.y;if(M.faza=='wybicie'){const [u,v]=uv(p.x,p.y);[p.cx,p.cy]=xy(u*.6,v);p.tempo=.6}}
      else if(wl===p)zPilka(p,dt);
      else if(!wl&&gra&&goni[p.druz]===p){[p.cx,p.cy]=przechwyt(p,p.Q.v);p.tempo=1}
      else if(wl?wl.druz===p.druz:st?st.d===p.druz:ost===p.druz)wspieraj(p,dt);else bron(p);
      if((st&&st.x!==undefined&&st.d!==p.druz)||(wl&&wl.trzyma&&wl.druz!==p.druz&&p.rola!='gk')){const x=st?st.x:wl.x,y=st?st.y:wl.y,a=p.cx-x,b=p.cy-y,l=hypot(a,b)||1,R=st?3.2:6;if(l<R){p.cx=x+a/l*R;p.cy=y+b/l*R}} // odstęp od piłki stojącej i od bramkarza
    }
    // ruch
    for(const p of BOTY){p.potkn-=dt;if(p.rzut||(st&&st.rece&&st.kto===p))continue;const [cu,cv]=uv(p.cx,p.cy);[p.cx,p.cy]=xy(ogr(cu,-H-.8,H+.8),ogr(cv,-S-1.2,S+1.2));const a=p.cx-p.x,b=p.cy-p.y,d=hypot(a,b),v=min(p.Q.v*p.tempo*(wl===p?.92:1)*(p.potkn>0?.3:1),d*3.2),tx=d>.05?a/d*v:0,ty=d>.05?b/d*v:0;let ax=tx-p.vx,ay=ty-p.vy;const l=hypot(ax,ay),m=13*dt;if(l>m){ax*=m/l;ay*=m/l}p.vx+=ax;p.vy+=ay;p.x+=p.vx*dt;p.y+=p.vy*dt;przeszkody(p,ziemia(p.x,p.y));
      const s=hypot(p.vx,p.vy),przodem=p.rola=='gk'?(p.trzyma?atan2(-wlasna(p.druz).n[1],-wlasna(p.druz).n[0]):atan2(P.y-p.y,P.x-p.x)):p.plan?atan2(p.plan.y-p.y,p.plan.x-p.x):s>1.3?atan2(p.vy,p.vx):atan2(P.y-p.y,P.x-p.x);p.az+=kt(przodem-p.az)*(1-Math.exp(-dt*(p.plan?22:9)))}
    for(let i=0;i<GR.length;i++)for(let j=i+1;j<GR.length;j++){const a=GR[i],b=GR[j],x=b.x-a.x,y=b.y-a.y,d=hypot(x,y);if(d<.58&&d>1e-4){const k=(.58-d)/d,w=a.ja?.25:.5;a.x-=x*k*w;a.y-=y*k*w;b.x+=x*k*(1-w);b.y+=y*k*(1-w)}}
    if(wl&&M.trwa)prowadz(dt);
  };
  // --- rysowanie postaci i strzałek
  M.rysuj=dt=>{if(!linie.visible)return;const oko=[P.x,P.y,P.z];for(const p of GR){if(p.ja&&!M.plecy)continue;p.fig.rysuj(dt,{x:p.x,y:p.y,az:p.az,vx:p.vx,vy:p.vy,oko,kop:p.kop,wyrzut:p.wyrz,gotow:p.rola=='gk'&&!p.trzyma&&hypot(P.x-p.x,P.y-p.y)<16,trzyma:p.trzyma>0,radosc:p.radosc,zal:p.zal,rzut:faza_(p)})}
    const tr=st&&st.rece?st.kto:wl&&wl.trzyma>0?wl:null;if(tr&&dt>0&&tr.fig.g.visible){const [x,y,z]=tr.fig.rece(),k=1-Math.exp(-dt*40);P.x+=(x-P.x)*k;P.y+=(y-P.y)*k;P.z+=(Math.max(z,ziemia(x,y)+P.r)-P.z)*k;tr.zRys=2}}; // piłka w dłoniach bramkarza
  const w3=new T.Vector3(),KOL=[[kolega,'kol'],[kolega2,'kol2'],[ja,'kolja']];
  M.hud=(kam,w,h)=>{
    podpowiedzi();
    const c=Math.ceil(M.czas);el('zegar').textContent=`${c/60|0}:${String(c%60).padStart(2,'0')}`;el('sila').firstElementChild.style.width=M.sila*100+'%';el('sila').classList.toggle('pusta',!!M.zad);
    for(const [kolega,nz] of KOL){const zn=el(nz);if(M.obs||!GR.includes(kolega)||(kolega.ja&&!M.tv)){zn.style.display='none';continue}const wi=w3.copy(V(kolega.x,kolega.y,ziemia(kolega.x,kolega.y)+2.15)).project(kam);if(wi.z<1&&abs(wi.x)<1&&abs(wi.y)<1){zn.style.display='block';zn.style.transform=`translate(${(wi.x+1)/2*w}px,${(1-wi.y)/2*h}px)`;zn.classList.toggle('ma',wl===kolega)}else zn.style.display='none'}
    const sz=el('szuk'),a=kt(atan2(P.y-G.y,P.x-G.x)-G.az),d=hypot(P.x-G.x,P.y-G.y),pol=Math.atan(Math.tan(kam.fov*PI/360)*kam.aspect);if(!M.tv&&!M.obs&&wl!==ja&&d>1.5&&abs(a)>pol*.92){sz.style.display='block';sz.style.transform=`rotate(${-a}rad)`}else sz.style.display='none'};
  return M;
}
