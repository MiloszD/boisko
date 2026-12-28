// dotyk.js: sterowanie z telefonu. Lewy kciuk: gałka (pojawia się pod palcem), prawy: rozglądanie, do tego przyciski do piłki.
// Same wychylenia trafiają do JOY, a chodzenie, skręcanie jednym kciukiem i samo opuszczanie wzroku na piłkę liczy gracz.js.
import {G,P,JOY,TRYB,kop,podaj,zasieg} from './gracz.js';
const R=58,CZULOSC=.0055,id=n=>document.getElementById(n);
export function dotyk(pauza){
  const D=id('dotyk'),gal=id('galka'),kul=gal.firstElementChild,strz=id('bStrzal'),palce=new Map();
  const galka=(x,y)=>{const l=Math.hypot(x,y),k=l>R?R/l:1;x*=k;y*=k;kul.style.transform=`translate(${x}px,${y}px)`;const m=Math.min(1,l/R),s=m<.12?0:(m-.12)/.88/(m||1);JOY.b=x/R*s;JOY.f=-y/R*s};
  const spocznij=()=>{gal.style.left=gal.style.top='';gal.classList.remove('trzyma');galka(0,0)};
  const patrzy=()=>{JOY.patrzy=[...palce.values()].some(p=>p.rola!='galka')};
  const koniec=(e,anuluj)=>{const p=palce.get(e.pointerId);if(!p)return;palce.delete(e.pointerId);patrzy();if(p.rola=='galka')spocznij();if(p.rola=='strzal'){if(!anuluj&&G.moc>=0)kop(Math.max(.25,G.moc));G.moc=-1;strz.classList.remove('trzyma')}};
  D.addEventListener('touchstart',e=>e.preventDefault(),{passive:false}); // bez lupy, zaznaczania i powiększania
  D.addEventListener('pointerdown',e=>{const b=e.target.closest('button'),n=b&&b.id;
    const M=TRYB.mecz;if(n=='bPauza')return;if(n=='bWidok'){M&&M.zmienWidok();return}if(n=='bZmien'){M&&M.zmien();return}if(n=='bPilka'){M?M.wolaj():podaj(1.5);return}if(n=='bLob'){M?M.podanie():kop(.38,.75);return}if(n=='bStrzal'&&M&&M.odbierz())return;
    let rola='wzrok';if(n=='bStrzal'){rola='strzal';G.moc=0;strz.classList.add('trzyma')}
    else if(e.clientX<innerWidth*.45&&![...palce.values()].some(p=>p.rola=='galka')){rola='galka';gal.style.left=e.clientX+'px';gal.style.top=e.clientY+'px';gal.classList.add('trzyma')}
    palce.set(e.pointerId,{rola,x0:e.clientX,y0:e.clientY,x:e.clientX,y:e.clientY});patrzy()});
  D.addEventListener('pointermove',e=>{const p=palce.get(e.pointerId);if(!p)return;if(p.rola=='galka'){galka(e.clientX-p.x0,e.clientY-p.y0);return}
    if(TRYB.mecz&&TRYB.mecz.tv)return;G.recz=.8;G.az-=(e.clientX-p.x)*CZULOSC;G.poch=Math.max(-1.45,Math.min(1.45,G.poch-(e.clientY-p.y)*CZULOSC*.8));p.x=e.clientX;p.y=e.clientY});
  D.addEventListener('pointerup',e=>{if(e.target.closest('#bPauza')){pauza();return}koniec(e)});D.addEventListener('pointercancel',e=>koniec(e,true));
  return{ // wlacz przy wejściu, wylacz przy przerwie, klatka: wygląd przycisków
    wlacz(){JOY.wl=true;id('bLob').textContent=TRYB.mecz?'Podaj':'Podcinka';id('bPilka').textContent=TRYB.mecz?'Do mnie':'Piłka'},wylacz(){palce.clear();spocznij();JOY.patrzy=false;JOY.wl=false;G.moc=-1;strz.classList.remove('trzyma')},
    klatka(){D.classList.toggle('daleko',TRYB.mecz?!TRYB.mecz.maPilke():Math.hypot(P.x-G.x,P.y-G.y)>zasieg());const n=TRYB.mecz?TRYB.mecz.etykieta():'Strzał';if(strz.textContent!==n)strz.textContent=n;strz.style.setProperty('--m',G.moc>0?G.moc:0)}}
}
