// dzwieki.js: tło osiedla: szum miasta i wiatru, ptaki, silnik auta, pies. Wszystko liczone w przeglądarce, bez nagrań.
import {G,kontekst} from './gracz.js';
const R=(a,b)=>a+Math.random()*(b-a),{sin,min,max}=Math;
// głośność: 1 = pierwsza wersja; ściszone na prośbę Miłosza 28.12.2026
const GL={szum:.55,ptaki:.55,auta:.55};
// jeden dźwięk ptaka: lista [czas, częstotliwość od, do, długość, głośność]
function nuty(a,cel,t0,N,harm=.06){for(const [t,f0,f1,d,v,fm] of N){const o=a.createOscillator(),g=a.createGain(),s=t0+t;o.frequency.setValueAtTime(f0,s);if(fm){const n=Math.max(2,d*fm|0);for(let i=1;i<=n;i++)o.frequency.linearRampToValueAtTime((f0+(f1-f0)*i/n)*(i%2?1.06:.94),s+d*i/n)}else o.frequency.linearRampToValueAtTime(f1,s+d);
  g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+min(.018,d*.3));g.gain.setValueAtTime(v,s+d*.6);g.gain.linearRampToValueAtTime(0,s+d);o.connect(g);g.connect(cel);o.start(s);o.stop(s+d+.02);
  if(harm){const h=a.createOscillator(),q=a.createGain();h.frequency.setValueAtTime(f0*2,s);h.frequency.linearRampToValueAtTime(f1*2,s+d);q.gain.setValueAtTime(0,s);q.gain.linearRampToValueAtTime(v*harm,s+d*.3);q.gain.linearRampToValueAtTime(0,s+d);h.connect(q);q.connect(cel);h.start(s);h.stop(s+d+.02)}}}
export const PTAKI={
  // kos: fletowa, powolna fraza, na końcu cichy świergot
  kos(){const N=[];let t=0,f=R(1900,2500);for(let i=0,n=R(4,7)|0;i<n;i++){const d=R(.09,.30),g=f*R(.82,1.2);N.push([t,f,g,d,R(.55,1),Math.random()<.2?70:0]);t+=d+R(.01,.08);f=min(3000,max(1600,g*R(.75,1.3)))}for(let i=0,n=R(3,8)|0;i<n;i++){const d=R(.025,.05);N.push([t,R(4200,5600),R(4600,6400),d,R(.10,.22)]);t+=d+.012}return N},
  // wróble: ostre, krótkie ćwierknięcia
  wrobel(){const N=[],n=R(3,9)|0,k=R(.15,.3);for(let i=0,t=0;i<n;i++){const f=R(3000,3700);N.push([t,f,f*1.28,.028,R(.4,.8)],[t+.028,f*1.28,f*.86,.045,R(.4,.8)]);t+=k*R(.8,1.3)}return N},
  // sierpówka: hu-huuu-hu, kilka razy
  sierpowka(){const N=[],n=R(3,6)|0,f=R(470,520);for(let i=0,t=0;i<n;i++){N.push([t,f*.95,f,.24,.55],[t+.30,f*1.02,f*1.10,.52,1],[t+.90,f*.97,f*.93,.26,.6]);t+=1.55}return N},
  bogatka(){const N=[],n=R(4,9)|0,f=R(3900,4500);for(let i=0,t=0;i<n;i++){N.push([t,f,f*.99,.10,.6],[t+.13,f*.74,f*.73,.13,.55]);t+=.31}return N}
};
function szumB(a,sek){const n=a.sampleRate*sek|0,b=a.createBuffer(1,n,a.sampleRate),q=b.getChannelData(0),z=a.sampleRate*.5|0,w=new Float32Array(n+z);let v=0;for(let i=0;i<n+z;i++){v=(v+.02*(Math.random()*2-1))/1.02;w[i]=v*3.5}for(let i=0;i<n;i++)q[i]=i<z?w[i]*i/z+w[n+i]*(1-i/z):w[i];return b}
// buduje całe tło w podanym kontekście (także w OfflineAudioContext, do sprawdzania poziomów)
export function zbuduj(a,wyj){
  const W=a.createGain();W.gain.value=1;W.connect(wyj);
  // pogłos od bloków: dwa ciche odbicia
  const E=a.createGain();E.gain.value=.30;const dl=a.createDelay(1),fb=a.createGain(),lp=a.createBiquadFilter();dl.delayTime.value=.23;fb.gain.value=.30;lp.type='lowpass';lp.frequency.value=2600;E.connect(dl);dl.connect(lp);lp.connect(fb);fb.connect(dl);lp.connect(W);
  const B=szumB(a,7),zr=(rate,typ,f,q,g)=>{const s=a.createBufferSource(),l=a.createBiquadFilter(),k=a.createGain();s.buffer=B;s.loop=true;s.playbackRate.value=rate;l.type=typ;l.frequency.value=f;l.Q.value=q;k.gain.value=g*GL.szum;s.connect(l);l.connect(k);k.connect(W);s.start();return k};
  const miasto=zr(1,'lowpass',260,.4,.085),wiatr=zr(1.7,'bandpass',520,.6,.045),liscie=zr(2.6,'bandpass',3200,.4,.05);
  const fala=(k,cz,ile)=>{const o=a.createOscillator(),g=a.createGain();o.frequency.value=cz;g.gain.value=ile*GL.szum;o.connect(g);g.connect(k.gain);o.start()};fala(miasto,.043,.03);fala(wiatr,.071,.03);fala(liscie,.11,.035);
  // silnik najbliższego auta
  const s1=a.createOscillator(),s2=a.createOscillator(),sl=a.createBiquadFilter(),sg=a.createGain(),sp=a.createStereoPanner?a.createStereoPanner():a.createGain();s1.type=s2.type='sawtooth';s1.frequency.value=40;s2.frequency.value=80.7;sl.type='lowpass';sl.frequency.value=230;sg.gain.value=0;s1.connect(sl);s2.connect(sl);const sz=a.createBufferSource();sz.buffer=B;sz.loop=true;sz.connect(sl);sz.start();sl.connect(sg);sg.connect(sp);sp.connect(W);s1.start();s2.start();
  const ptak=(nz,t,pan,v)=>{const g=a.createGain(),p=a.createStereoPanner?a.createStereoPanner():a.createGain();g.gain.value=v*GL.ptaki;if(p.pan)p.pan.value=pan;g.connect(p);p.connect(W);p.connect(E);nuty(a,g,t,PTAKI[nz]())};
  const hau=(t,pan,v)=>{const n=1+R(0,2.9)|0,p=a.createStereoPanner?a.createStereoPanner():a.createGain();if(p.pan)p.pan.value=pan;p.connect(W);p.connect(E);for(let i=0;i<n;i++){const s=t+i*R(.28,.4),o=a.createOscillator(),f=a.createBiquadFilter(),g=a.createGain(),z=a.createBufferSource(),zg=a.createGain();o.type='sawtooth';o.frequency.setValueAtTime(310,s);o.frequency.exponentialRampToValueAtTime(520,s+.03);o.frequency.exponentialRampToValueAtTime(210,s+.15);f.type='bandpass';f.frequency.value=900;f.Q.value=1.1;z.buffer=B;zg.gain.value=1.4;g.gain.setValueAtTime(0,s);g.gain.linearRampToValueAtTime(v,s+.012);g.gain.exponentialRampToValueAtTime(.001,s+.17);o.connect(f);z.connect(zg);zg.connect(f);f.connect(g);g.connect(p);o.start(s);o.stop(s+.2);z.start(s,R(0,5));z.stop(s+.2)}};
  return{W,ptak,hau,silnik(d,kat,v){const t=a.currentTime,g=d===null?0:GL.auta*.55*Math.pow(max(1,d/7),-1.35)*(.45+min(1,v/6)*.55);sg.gain.setTargetAtTime(g,t,.25);s1.frequency.setTargetAtTime(36+v*6.5,t,.2);s2.frequency.setTargetAtTime(73+v*13,t,.2);sl.frequency.setTargetAtTime(190+v*45,t,.2);if(sp.pan)sp.pan.setTargetAtTime(-.8*sin(kat||0),t,.15)}}}
// drzewa, z których śpiewają ptaki (kierunek zależy od tego, gdzie stoi i patrzy gracz)
const MIEJSCA={kos:[[-24,30],[14,-38],[-52,8]],wrobel:[[8,27],[-30,-36],[40,4]],sierpowka:[[-10,-44],[50,8]],bogatka:[[24,-40],[-40,20]]},CO={kos:[5,12,.075],wrobel:[4,11,.042],sierpowka:[22,45,.060],bogatka:[14,30,.036]};
export const tlo={wl:true,s:null,pies:null,_a:null,t:{kos:1.2,wrobel:3,sierpowka:9,bogatka:6,hau:20},
  silnik(o){if(this.s)this.s.silnik(o?o.d:null,o?o.kat:0,o?o.v:0)},
  przelacz(){this.wl=!this.wl;return this.wl},
  krok(dt,gra){const a=kontekst();if(!a)return;if(!this.s){this.s=zbuduj(a,a.destination);this.s.W.gain.value=0}this.s.W.gain.setTargetAtTime(this.wl?(gra?1:.35):0,a.currentTime,.4);if(!this.wl)return;
    const gdzie=(x,y)=>{const k=Math.atan2(y-G.y,x-G.x)-G.az;return[-.85*sin(k),Math.hypot(x-G.x,y-G.y)]};
    for(const n in CO){if((this.t[n]-=dt)>0)continue;this.t[n]=R(CO[n][0],CO[n][1]);const m=MIEJSCA[n],[x,y]=m[Math.random()*m.length|0],[p,d]=gdzie(x,y);this.s.ptak(n,a.currentTime+.05,p,CO[n][2]*min(1.3,Math.pow(28/max(12,d),.8)))}
    if((this.t.hau-=dt)<=0){this.t.hau=R(35,90);if(this.pies)this.s.hau(a.currentTime+.05,-.8*sin(this.pies.kat),.30*min(1,9/max(5,this.pies.d)))}}
};
