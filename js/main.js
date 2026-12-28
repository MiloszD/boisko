import {T,V,postep} from './pom.js'; import {U} from '../uklad.js'; import {swiatlo,niebo} from './swiatlo.js'; import {teren,zdzbla,grudki,ziemia,styk} from './teren.js'; import {budynki,KOLIZJE} from './budynki.js'; import {drobne,SLUPKI} from './drobne.js'; import {auta} from './auta.js'; import {detale} from './detale.js'; import {obraz} from './obraz.js'; import {zapiszOtoczenie} from './odbicia.js'; import {rosliny} from './rosliny.js'; import {G,P,JOY,krok,sterowanie,glos,modelPilki,podaj,kop,TEREN} from './gracz.js'; import {dotyk} from './dotyk.js';
const par=new URLSearchParams(location.search),TEST=par.get('ujecie');if(location.search){addEventListener('error',e=>fetch('/log',{method:'POST',body:'BLAD JS '+e.message+' '+e.filename+':'+e.lineno}))}
const el=document.getElementById('gra'),r=new T.WebGLRenderer({canvas:el,antialias:false,alpha:false,powerPreference:'high-performance',preserveDrawingBuffer:!!TEST});
r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.NoToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false;
const sc=new T.Scene(),kam=new T.PerspectiveCamera(58,1,.06,1500);
const CZ=[['start',performance.now()]],et=(n,f)=>{const w=f();CZ.push([n,performance.now()]);return w};
niebo(sc);const sw=swiatlo(sc);const un=et('teren',()=>teren(sc));const zd=et('trawa',()=>zdzbla(sc,un));const zd2=zdzbla(sc,un,26000,110,1);zd2.uniforms.amb.value.setRGB(.98,.98,.98);const gr=grudki(sc,un);const M=et('budynki',()=>budynki(sc));et('drobne',()=>drobne(sc,M));et('auta',()=>auta(sc));et('detale',()=>detale(sc,M));et('rosliny',()=>rosliny(sc));const pil=modelPilki(sc);et('styk',()=>{un.tA.value=styk(KOLIZJE,SLUPKI)});
zd.uniforms.amb.value.setRGB(.98,.98,.98);
const otocz=()=>{zd.uniforms.kam.value.set(0,-50,0);zd2.uniforms.kam.value.set(0,-500,0);gr.uniforms.kam.value.set(500,-500,500);r.shadowMap.needsUpdate=true;zapiszOtoczenie(r,sc)};
// jakość: 2 pełna, 1 mniej źdźbeł, 0 bez SSAO i w 75% rozdzielczości; zmienia się sama, gdy gra zwalnia
let POZ=2,AUTO=true,TEL=false,sufit=false,proba=false;const PIX=[.55e6,1e6,1.6e6];const PEL=zd.userData.g.instanceCount;
function jakosc(p){POZ=p;zd.userData.g.instanceCount=PEL*[.35,.6,1][p]|0;zd2.userData.g.instanceCount=26000*[.25,.6,1][p]|0;gr.userData.g.instanceCount=20000*[.2,.6,1][p]|0;OB.ust.si.value=p>0?1:0}
// telefon ma gęsty, mały ekran: tam liczy się budżet pikseli, nie mnożnik. Pionowo kąt widzenia rośnie, żeby na boki nie było ciasno
const roz=()=>{if(par.has('pomiar'))return;const w=el.clientWidth||innerWidth,h=el.clientHeight||innerHeight;r.setPixelRatio(Math.min(devicePixelRatio,TEL?Math.sqrt(PIX[POZ]/(w*h)):[.75,1,1.25][POZ]));r.setSize(w,h,false);kam.aspect=w/h;kam.fov=Math.max(58,Math.min(80,2*Math.atan(Math.tan(25*Math.PI/180)/kam.aspect)*180/Math.PI));kam.updateProjectionMatrix()};
// co 2,5 s gry. Równe 30 kl/s może narzucać system (oszczędzanie baterii): jeśli niższy poziom nic nie daje, wraca poprzedni
function ocen(f){const kapa=f>28&&f<31.5,poziom=p=>{jakosc(p);roz()};if(proba){proba=false;if(kapa){AUTO=false;poziom(POZ+1);return}}
  if(f<42&&POZ>0){proba=kapa;sufit=true;poziom(POZ-1)}else if(TEL&&!sufit&&f>56&&POZ<2)poziom(POZ+1)}
const OB=obraz(r);let INFO={};r.info.autoReset=true;
if(par.get('film')==='0')OB.ust.film.value=0;
function rysuj(t){zd.uniforms.kam.value.copy(kam.position);zd2.uniforms.kam.value.copy(kam.position);gr.uniforms.kam.value.copy(kam.position);zd2.uniforms.t.value=t;zd.uniforms.t.value=t;pil();INFO=OB.rysuj(sc,kam,t)}
const log=t=>fetch('/log',{method:'POST',body:t}).catch(()=>{});
const czekaj=async()=>{while(postep.gotowe<postep.n)await new Promise(q=>setTimeout(q,30))};
if(TEST){addEventListener('error',e=>log('BLAD '+e.message+' '+e.filename+':'+e.lineno));(async()=>{
  const ce=console.error;console.error=(...a)=>{log('ERR '+a.join(' ').slice(0,1500));ce(...a)};
  P.z=ziemia(P.x,P.y)+P.r;await czekaj();otocz();document.getElementById('start').style.display='none';const W=+(par.get('w')||1200);
  for(const n of TEST.split(',')){let k=U.kam[n],a=k?k.W/k.H:4/3;
    if(!k){const [x,y,az,po,z]=n.split('_').map(Number);k={x,y,z:ziemia(x,y)+(z||1.62),az:az*Math.PI/180,pi:(po||0)*Math.PI/180,ro:0,f:1/(2*Math.tan(29*Math.PI/180)),H:1}}
    const H=Math.round(W/a);r.setPixelRatio(1);r.setSize(W,H,false);kam.aspect=a;kam.fov=2*Math.atan(k.H/2/k.f)*180/Math.PI;kam.near=+((par.get('blisko')||'').split(',').find(q=>q.startsWith(n+':'))||':0.06').split(':')[1];kam.updateProjectionMatrix();
    const f=[Math.cos(k.az)*Math.cos(k.pi),Math.sin(k.az)*Math.cos(k.pi),Math.sin(k.pi)],q=[Math.sin(k.az),-Math.cos(k.az),0],u=[q[1]*f[2]-q[2]*f[1],q[2]*f[0]-q[0]*f[2],q[0]*f[1]-q[1]*f[0]],c=Math.cos(k.ro),s=Math.sin(k.ro),r2=q.map((v,i)=>v*c+u[i]*s),u2=u.map((v,i)=>v*c-q[i]*s);
    kam.position.copy(V(k.x,k.y,k.z));kam.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(V(...r2),V(...u2),V(...f).negate()));kam.updateMatrixWorld();
    r.shadowMap.needsUpdate=true;rysuj(1);const t0=performance.now();for(let i=0;i<8;i++)rysuj(1);r.getContext().finish();const px=new Uint8Array(4);r.getContext().readPixels(0,0,1,1,r.getContext().RGBA,r.getContext().UNSIGNED_BYTE,px);const ms=(performance.now()-t0)/8;
    const b=await new Promise(z=>el.toBlob(z,'image/jpeg',.92));await fetch('/shot/'+n+'.jpg',{method:'POST',body:b});await log(`${n} ${ms.toFixed(1)} ms, wywołań ${INFO.calls}, trójkątów ${INFO.triangles}`)}
  await log('KONIEC');document.title='KONIEC'})()}
else{
  const cialo=document.body.classList,telefon=t=>{if(t===TEL)return;TEL=t;cialo.toggle('dotyk',t);jakosc(t?1:2);sufit=false;roz()};telefon(par.has('dotyk')||matchMedia('(pointer:coarse)').matches);
  roz();addEventListener('resize',roz);const st=document.getElementById('start'),hud=document.getElementById('hud'),moc=document.querySelector('#moc i'),gol=document.getElementById('gol'),wyn=document.getElementById('gole');let gra=false;
  addEventListener('keydown',e=>{if(e.code=='KeyF'){const o=OB.ust.film;o.value=o.value>0?0:1}});const ekran=g=>{gra=g;st.classList.toggle('ukryj',g);hud.classList.toggle('ukryj',!g)},wejdz=sterowanie(el,()=>{}),graj=document.getElementById('graj');document.addEventListener('pointerlockchange',()=>ekran(document.pointerLockElement===el));
  // telefon: o trybie decyduje to, czym naciśnięto przycisk, więc laptop z ekranem dotykowym też działa w obie strony
  const przerwa=()=>{if(gra&&JOY.wl){DOT.wylacz();ekran(false)}},DOT=dotyk(przerwa);let czym='';graj.addEventListener('pointerdown',e=>czym=e.pointerType);
  const wejdzTel=()=>{telefon(true);glos();DOT.wlacz();ekran(true);const d=document.documentElement;if(d.requestFullscreen)d.requestFullscreen({navigationUI:'hide'}).then(()=>screen.orientation&&screen.orientation.lock&&screen.orientation.lock('landscape')).catch(()=>{})};
  graj.onclick=()=>{if(czym=='touch'||czym=='pen'||(czym!='mouse'&&TEL))wejdzTel();else{telefon(false);wejdz()}};
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)przerwa()});document.addEventListener('visibilitychange',()=>{if(document.hidden)przerwa()});
  el.addEventListener('webglcontextlost',()=>{przerwa();gotowa=false;graj.textContent='Wczytaj od nowa';graj.onclick=()=>location.reload()});if(par.get('dotyk')=='gra')czekaj().then(wejdzTel);
  let gotowa=false;czekaj().then(()=>{otocz();r.shadowMap.needsUpdate=true;gotowa=true;graj.textContent='Wejdź na boisko';st.classList.add('gotowe')});
  let t0=performance.now(),tg=0,okno=0,kl_=0,nr=0;P.z=ziemia(P.x,P.y)+P.r;(function petla(t){requestAnimationFrame(petla);if(!gotowa||(TEL&&!gra&&nr++%4))return;const dt=Math.min(.05,(t-t0)/1000||.016);t0=t;krok(dt,gra);
    if(gra&&AUTO&&!document.hidden){okno+=Math.min(.25,dt);kl_++;if(okno>2.5){const f=kl_/okno;okno=kl_=0;ocen(f)}}
    if(P.gol){P.gol=0;wyn.textContent=P.gole;gol.classList.add('widac');tg=t+1900}if(tg&&t>tg){gol.classList.remove('widac');tg=0}
    const v=Math.hypot(G.vx,G.vy),b=Math.sin(G.krok*2)*.022*Math.min(1,v/3);if(!gra){G.az+=0}
    kam.position.copy(V(G.x,G.y,G.z+G.oko+b));kam.quaternion.setFromEuler(new T.Euler(G.poch,G.az-Math.PI/2,0,'YXZ'));moc.style.width=(G.moc>0?G.moc*100:0)+'%';if(JOY.wl)DOT.klatka();rysuj(t/1000)})(t0)
}
// ?pomiar: prawdziwa płynność; ?test: automatyczna rozgrywka
if(par.has('pomiar')){(async()=>{await czekaj();while(!INFO.calls)await new Promise(q=>setTimeout(q,20));await log(CZ.map((c,i)=>i?`${c[0]} ${(c[1]-CZ[i-1][1]|0)} ms`:`moduły ${c[1]|0} ms`).join(', '));await log(`gotowe po ${(performance.now()/1000).toFixed(1)} s`);r.setPixelRatio(1);r.setSize(1920,1080,false);kam.aspect=16/9;kam.updateProjectionMatrix();r.shadowMap.needsUpdate=true;AUTO=false;const mierz=(nz)=>new Promise(ok=>{let n=0,t0=0;const f=t=>{if(!t0&&n++>8){t0=t;n=0}else if(t0){n++;G.az=6.2832*(t-t0)/1500;if(t-t0>1500){log(`${nz}: ${(n/(t-t0)*1000).toFixed(1)} kl/s`).then(ok);return}}requestAnimationFrame(f)};requestAnimationFrame(f)});const o=OB.ust;await mierz('rozgrzewka');await mierz('1080p pełna jakość');o.si.value=0;await mierz('bez SSAO');for(const p of [1,0]){jakosc(p);r.setPixelRatio(p<1?.75:1);r.setSize(1920,1080,false);await mierz('poziom '+p)}jakosc(2);r.setPixelRatio(1);r.setSize(1920,1080,false);await mierz('1080p pełna jakość, drugi raz');await log('KONIEC')})()}
if(par.has('test')){(async()=>{await czekaj();const w=[],ok=(n,c,i='')=>w.push((c?'OK   ':'BLAD ')+n+' '+i),k=(c,v)=>dispatchEvent(new KeyboardEvent(v?'keydown':'keyup',{code:c})),sym=s=>{for(let i=0;i<s*60;i++)krok(1/60,true)},ust=(x,y,az,po=0)=>{G.x=x;G.y=y;G.z=ziemia(x,y);G.vx=G.vy=G.vz=0;G.az=az*Math.PI/180;G.poch=po};
  const daleko=()=>{P.x=30;P.y=-34;P.vx=P.vy=P.vz=0;P.z=ziemia(30,-34)+P.r};
  daleko();ust(0,8,0);k('KeyW',1);sym(2);k('KeyW',0);ok('chód do przodu ~6 m',Math.abs(G.x-5.8)<1&&Math.abs(G.y-8)<.1,G.x.toFixed(2));
  ust(4,21,90);k('KeyW',1);k('ShiftLeft',1);sym(4);k('KeyW',0);k('ShiftLeft',0);ok('ściana budki zatrzymuje',G.y<25.1,G.y.toFixed(2));
  const strzal=(x,y,cel,m,po)=>{ust(x,y,Math.atan2(cel[1]-y,cel[0]-x)*180/Math.PI,po);podaj();P.z=ziemia(P.x,P.y)+P.r;P.gole0=P.gole;kop(m);sym(3)};
  strzal(-17,0,[-26,.3],.45,0);ok('gol na zachodnią, siatka łapie',P.gole===P.gole0+1&&P.x<-26&&P.x>-28.2,`x=${P.x.toFixed(2)} y=${P.y.toFixed(2)}`);
  strzal(8,-4.5,[16.8,-5.1],.45,0);ok('gol na wschodnią',P.gole===P.gole0+1,`x=${P.x.toFixed(2)}`);
  strzal(-17,0,[-26,4.5],.5,0);ok('strzał obok to nie gol',P.gole===P.gole0,`y=${P.y.toFixed(2)}`);
  {const B=U.b,a=[B.GWx-Math.sin(B.GWr)*B.GWw/2,B.GWy+Math.cos(B.GWr)*B.GWw/2];strzal(-17,a[1],a,.45,0);ok('słupek odbija',P.gole===P.gole0&&P.x>-26,`x=${P.x.toFixed(2)} y=${P.y.toFixed(2)}`)}
  strzal(-20,6,[20,4],.22,0);sym(9);ok('piłka staje na ziemi',Math.hypot(P.vx,P.vy)<.3&&Math.abs(P.z-ziemia(P.x,P.y)-P.r)<.02,`x=${P.x.toFixed(1)} y=${P.y.toFixed(1)} v=${Math.hypot(P.vx,P.vy).toFixed(2)}`);
  ust(-10,2,0);P.x=-8.5;P.y=2;P.z=ziemia(-8.5,2)+P.r;P.vx=P.vy=P.vz=0;k('KeyW',1);sym(3);k('KeyW',0);ok('prowadzenie piłki',Math.hypot(P.x-G.x,P.y-G.y)<4&&P.x>-4,`odstęp ${Math.hypot(P.x-G.x,P.y-G.y).toFixed(2)}`);
  strzal(20,11,[40,11],.7,0);ok('piłka nie przelatuje przez kiosk',P.x<34.7,`x=${P.x.toFixed(1)}`);
  const wT=(o,m)=>o.x>=TEREN.x0-m&&o.x<=TEREN.x1+m&&o.y>=TEREN.y0-m&&o.y<=TEREN.y1+m;
  for(const [n,az] of[['wschód',0],['północ',90],['zachód',180],['południe',-90]]){daleko();P.x=0;P.y=-20;ust(-9.4,-3,az);k('KeyW',1);k('ShiftLeft',1);sym(16);k('KeyW',0);k('ShiftLeft',0);ok('granica: '+n,wT(G,.01),`x=${G.x.toFixed(1)} y=${G.y.toFixed(1)}`)}
  for(const [n,x,y,c] of[['wschód',18,-15,[60,-15]],['południe',-5,-28,[-5,-60]],['zachód',-34,8,[-70,8]],['północ',-3,20,[-3,60]]]){strzal(x,y,c,1,.35);sym(9);ok('piłka wraca: '+n,wT(P,.3),`x=${P.x.toFixed(1)} y=${P.y.toFixed(1)}`)}
  // telefon: prawdziwe zdarzenia palców na elementach strony
  const D=document.getElementById('dotyk'),pal=(co,nr,x,y,cel=D)=>cel.dispatchEvent(new PointerEvent('pointer'+co,{pointerId:nr,pointerType:'touch',clientX:x,clientY:y,bubbles:true})),gz=n=>document.getElementById(n),kat=()=>G.az*180/Math.PI;
  gz('graj').dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch'}));gz('graj').click();ok('telefon: dotknięcie przycisku włącza tryb dotykowy',JOY.wl&&document.body.classList.contains('dotyk')&&gz('start').classList.contains('ukryj'));
  daleko();ust(0,8,0);pal('down',1,150,300);pal('move',1,150,266);sym(2);const wolno=G.x;pal('move',1,150,200);sym(2);const szybko=G.x-wolno;ok('telefon: gałka, im dalej, tym szybciej',wolno>3&&wolno<7&&szybko>10&&Math.abs(G.y-8)<.1,`${wolno.toFixed(1)} m, potem ${szybko.toFixed(1)} m`);pal('up',1,150,200);sym(1);const xs=G.x;sym(1);ok('telefon: puszczenie gałki zatrzymuje',Math.abs(G.x-xs)<.02);
  ust(0,8,0);pal('down',1,150,300);pal('move',1,230,300);sym(1);pal('up',1,230,300);ok('telefon: jednym kciukiem w bok = skręt w prawo',kat()<-60&&kat()>-130,kat().toFixed(0)+'°');
  ust(0,8,0);pal('down',1,150,300);pal('down',2,innerWidth*.7,200);pal('move',1,230,300);sym(1);ok('telefon: dwa kciuki, w bok = krok w bok',Math.abs(kat())<1&&G.y<5,`y=${G.y.toFixed(1)}`);pal('move',2,innerWidth*.7-100,200);ok('telefon: prawy kciuk obraca widok',Math.abs(kat()-31.5)<1,kat().toFixed(0)+'°');pal('up',1,0,0);pal('up',2,0,0);
  const doBramki=(sek)=>{ust(-17,0,Math.atan2(.3,-9)*180/Math.PI);pal('down',3,0,0,gz('bPilka'));sym(.6);const g=P.gole;pal('down',4,700,300,gz('bStrzal'));sym(sek);pal('up',4,700,300,gz('bStrzal'));sym(3);return P.gole-g};
  ok('telefon: krótkie stuknięcie w Strzał trafia z 9 m',doBramki(.05)===1,`x=${P.x.toFixed(2)}`);ok('telefon: mocny strzał nie leci nad bramką',doBramki(1)===1,`x=${P.x.toFixed(2)}`);
  ust(-10,2,0);pal('down',3,0,0,gz('bPilka'));sym(2.5);ok('telefon: wzrok sam opada na piłkę',Math.abs(G.poch+.34)<.03,G.poch.toFixed(2));
  pal('up',5,0,0,gz('bPauza'));ok('telefon: przerwa wraca do ekranu startowego',!JOY.wl&&!gz('start').classList.contains('ukryj'));
  for(const l of w)await log(l);await log('KONIEC')})()}
window.GRA={G,P,U,sc,kam,r};
