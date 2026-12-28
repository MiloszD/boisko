// ludzie.js: zawodnicy. Siatka, szkielet i ruch (chód, bieg, kopnięcie, rzut bramkarza) liczone w kodzie.
// Twarze są wymyślone, nie ze zdjęć. Układ postaci: x do przodu, y w górę, z w prawo.
import {T,V,hex,plotno,los} from './pom.js'; import {ziemia} from './teren.js';
const {sin,cos,max,min,abs,PI,hypot,exp,acos,atan2}=Math;
const lerp=(a,b,t)=>a+(b-a)*t,ogr=(v,a,b)=>max(a,min(b,v)),gl=(a,b,x)=>{const t=ogr((x-a)/(b-a),0,1);return t*t*(3-2*t)},kat=a=>atan2(sin(a),cos(a));
const KOSCI=[['mie',-1,0,.93,0],['krz',0,0,.13,0],['kla',1,0,.20,0],['glo',2,0,.245,0],
  ['raL',2,0,.18,-.172],['prL',4,0,-.29,0],['raP',2,0,.18,.172],['prP',6,0,-.29,0],
  ['udL',0,0,-.03,-.092],['lyL',8,0,-.42,0],['stL',9,0,-.395,0],['udP',0,0,-.03,.092],['lyP',11,0,-.42,0],['stP',12,0,-.395,0]];
const NR=Object.fromEntries(KOSCI.map((k,i)=>[k[0],i]));

// --- siatka ciała: rury z pierścieni, każdy pierścień wie, za którą kością idzie
const splow=k=>{const j=k[0]*.3+k[1]*.6+k[2]*.1;return k.map(v=>(v*.70+j*.30)*.94+.012)}; // sprana bawełna, nie farba plakatowa
export class Cialo{
  constructor(){this.p=[];this.n=[];this.c=[];this.si=[];this.sw=[];this.i=[]}
  // pierścień: {x,y,z,a,b} środek i półosie (przód-tył, boki), k kolor pasa do następnego, w kość albo [kość,kość,udział drugiej], f fałdy, pt własny kształt
  tuba(R,n=14){
    const PP=R.map(r=>Array.from({length:n},(_,k)=>{const t=k/n*2*PI,m=r.f?r.f(t,r.y):1;return r.pt?r.pt(t):[(r.x||0)+r.a*cos(t)*m,r.y,(r.z||0)+r.b*sin(t)*m]}));
    const S=PP.map(q=>q.reduce((s,v)=>[s[0]+v[0]/n,s[1]+v[1]/n,s[2]+v[2]/n],[0,0,0]));let zn=0;
    const NN=PP.map((q,j)=>q.map((v,k)=>{const a=q[(k+1)%n],b=q[(k+n-1)%n],c=PP[min(j+1,R.length-1)][k],d=PP[max(j-1,0)][k],e=[a[0]-b[0],a[1]-b[1],a[2]-b[2]],f=[c[0]-d[0],c[1]-d[1],c[2]-d[2]];
      const w=[e[1]*f[2]-e[2]*f[1],e[2]*f[0]-e[0]*f[2],e[0]*f[1]-e[1]*f[0]],l=hypot(...w)||1;zn+=(w[0]*(v[0]-S[j][0])+w[1]*(v[1]-S[j][1])+w[2]*(v[2]-S[j][2]))/l;return[w[0]/l,w[1]/l,w[2]/l]}));
    const s=zn<0?-1:1;let kol=[1,1,1];const CF=R.map(r=>Array.from({length:n},(_,k)=>r.f?ogr(1+(r.f(k/n*2*PI,r.y)-1)*5,.62,1.22):1));
    for(let j=0;j<R.length-1;j++){if(R[j].k)kol=splow(hex(R[j].k));const o=this.p.length/3;
      for(const J of[j,j+1]){const w=Array.isArray(R[J].w)?R[J].w:[R[J].w,R[J].w,0];for(let k=0;k<n;k++){const j_=1+los(-.035,.035);this.p.push(...PP[J][k]);this.n.push(...NN[J][k].map(v=>v*s));this.c.push(...kol.map(v=>v*j_*CF[J][k]));this.si.push(NR[w[0]],NR[w[1]],0,0);this.sw.push(1-w[2],w[2],0,0)}}
      for(let k=0;k<n;k++){const a=o+k,b=o+(k+1)%n,c=a+n,d=b+n;s>0?this.i.push(a,b,c,b,d,c):this.i.push(a,c,b,b,c,d)}}
  }
  geometria(){const g=new T.BufferGeometry(),f=(n,t,k)=>g.setAttribute(n,k?new T.Uint16BufferAttribute(t,4):new T.Float32BufferAttribute(t,n=='skinWeight'?4:3));f('position',this.p);f('normal',this.n);f('color',this.c);f('skinIndex',this.si,1);f('skinWeight',this.sw);g.setIndex(this.i);return g}
}
function cialo(o){
  const C=new Cialo(),fal=(s,f=0)=>(t,y)=>1+s*(sin(5*t+y*23+f)*.6+sin(3*t-y*41+1.7+f)*.5),r=(y,a,b,w,q={})=>({y,a,b,w,...q});
  const zg=(a,b,t)=>[a,b,t];
  // koszulka wypuszczona na spodenki, u góry ściągacz
  const bu=o.brzuch||0,kb=o.kob?1:0,tul=q=>{const e=exp(-(((q.y-1.03)/.14)**2))*bu;return{...q,a:q.a*(1+e),x:(q.x||0)+e*.045,b:q.b*(1+.45*e)*(kb?q.y>1.25?.92:q.y<.95?1.05:.93:1)}};
  C.tuba([r(.815,.110,.160,'mie',{k:o.koszulka}),r(.81,.137,.192,'mie',{f:fal(.055)}),r(.87,.133,.187,'mie',{f:fal(.055)}),r(.95,.121,.171,zg('mie','krz',.3),{f:fal(.035)}),r(1.04,.111,.159,zg('mie','krz',.8),{f:fal(.03)}),r(1.13,.113,.163,zg('krz','kla',.2),{f:fal(.022)}),r(1.22,.119,.174,zg('krz','kla',.7),{f:fal(.015)}),r(1.31,.123,.186,'kla',{x:.004}),r(1.38,.117,.184,'kla',{x:.003}),r(1.425,.104,.166,'kla'),r(1.46,.084,.126,'kla'),r(1.49,.069,.092,'kla',{k:o.lamowka}),r(1.512,.060,.064,'kla'),r(1.508,.050,.052,'kla')].map(tul),20);
  if(o.wlosyDl)C.tuba([r(1.70,.040,.060,'glo',{x:-.045,k:o.wlosy}),r(1.66,.055,.082,'glo',{x:-.045,f:fal(.05)}),r(1.58,.045,.084,'glo',{x:-.062,f:fal(.08)}),r(1.50,.034,.088,zg('glo','kla',.4),{x:-.085,f:fal(.10)}),r(1.41,.024,.080,zg('glo','kla',.8),{x:-.105,f:fal(.12)}),r(1.37,.008,.05,'kla',{x:-.108})],14);
  if(o.czapka)C.tuba([r(1.668,.090,.070,'glo',{x:.012,k:o.czapka}),r(1.672,.128,.090,'glo',{x:.030}),r(1.690,.124,.096,'glo',{x:.020}),r(1.722,.116,.094,'glo',{x:.008}),r(1.752,.080,.066,'glo',{x:.004}),r(1.760,.006,.006,'glo',{x:.004})],16);
  C.tuba([r(1.46,.058,.060,'kla',{k:o.skora}),r(1.50,.055,.056,'kla'),r(1.54,.054,.054,zg('kla','glo',.6),{x:.006}),r(1.59,.050,.050,'glo',{x:.010})],12);
  for(const s of[-1,1]){const L=s<0?'L':'P',ra='ra'+L,pr='pr'+L,ud='ud'+L,ly='ly'+L,st='st'+L,z=s*.172,zu=s*.092;
    C.tuba([r(1.586,.004,.003,'glo',{x:-.004,z:s*.076,k:o.skora}),r(1.597,.013,.008,'glo',{x:-.004,z:s*.077}),r(1.620,.018,.010,'glo',{x:-.006,z:s*.079}),r(1.637,.014,.008,'glo',{x:-.008,z:s*.078}),r(1.646,.004,.003,'glo',{x:-.008,z:s*.076})],8);
    // rękaw i ręka
    const g=[r(1.462,.008,.008,zg('kla',ra,.3),{z:s*.138,k:o.koszulka}),r(1.455,.036,.030,zg('kla',ra,.4),{z:s*.146}),r(1.43,.053,.047,zg('kla',ra,.6),{z:s*.158}),r(1.39,.060,.055,zg('kla',ra,.85),{z:s*.168,f:fal(.03,s)}),r(1.32,.061,.058,ra,{z,f:fal(.055,s)})];
    if(o.dres)C.tuba([...g,r(1.24,.060,.057,ra,{z,f:fal(.06,s)}),r(1.18,.055,.053,zg(ra,pr,.25),{z,f:fal(.06,s)}),r(1.12,.054,.051,zg(ra,pr,.8),{z,f:fal(.06,s)}),r(1.02,.048,.045,pr,{z,f:fal(.06,s)}),r(.945,.040,.036,pr,{z,k:o.lamowka}),r(.915,.034,.030,pr,{z}),r(.917,.02,.02,pr,{z})],14);
    else{C.tuba([...g,r(1.26,.068,.065,ra,{z,f:fal(.07,s)}),r(1.205,.071,.067,ra,{z,f:fal(.08,s),k:o.lamowka}),r(1.188,.071,.067,ra,{z,f:fal(.08,s)}),r(1.192,.044,.044,ra,{z})],14);
      C.tuba([r(1.28,.046,.043,ra,{z,k:o.skora}),r(1.20,.044,.041,zg(ra,pr,.12),{z}),r(1.15,.039,.037,zg(ra,pr,.5),{z}),r(1.10,.041,.037,zg(ra,pr,.88),{z}),r(1.04,.040,.035,pr,{z}),r(.97,.032,.028,pr,{z}),r(.90,.026,.021,pr,{z})],12)}
    const dl=o.rekawice||o.skora,q=o.rekawice?1.25:1;C.tuba([r(.918,.025*q,.020*q,pr,{z,k:dl}),r(.885,.034*q,.018*q,pr,{z,x:.002}),r(.84,.041*q,.017*q,pr,{z,x:.004}),r(.80,.037*q,.016*q,pr,{z,x:.004}),r(.765,.028*q,.013*q,pr,{z:z-s*.006,x:.004}),r(.742,.012,.007,pr,{z:z-s*.010,x:.004})],10);
    C.tuba([r(.878,.008,.008,pr,{z,x:.026,k:dl}),r(.855,.012*q,.011*q,pr,{z:z-s*.004,x:.044}),r(.825,.010*q,.009*q,pr,{z:z-s*.007,x:.054}),r(.805,.004,.004,pr,{z:z-s*.008,x:.056})],7);
    // nogawka i noga
    const n=[r(.93,.074,.064,'mie',{z:zu*.8,k:o.spodenki}),r(.88,.094,.080,zg('mie',ud,.45),{z:zu,f:fal(.03,s)}),r(.82,.105,.092,zg('mie',ud,.75),{z:zu,f:fal(.045,s)}),r(.74,.104,.093,ud,{z:zu,f:fal(.06,s)})];
    if(o.dres){C.tuba([...n,r(.64,.092,.084,ud,{z:zu,f:fal(.06,s)}),r(.54,.079,.075,zg(ud,ly,.12),{z:zu,f:fal(.06,s)}),r(.48,.074,.071,zg(ud,ly,.5),{z:zu,f:fal(.06,s)}),r(.42,.073,.070,zg(ud,ly,.88),{z:zu,f:fal(.07,s)}),r(.30,.069,.066,ly,{z:zu,f:fal(.08,s)}),r(.17,.063,.060,ly,{z:zu,f:fal(.10,s)}),r(.085,.062,.056,zg(ly,st,.5),{z:zu,f:fal(.10,s)}),r(.09,.03,.03,ly,{z:zu})],16)}
    else{C.tuba([...n,r(.65,.107,.098,ud,{z:zu,f:fal(.07,s),}),r(.575,.110,.102,ud,{z:zu,f:fal(.08,s),k:o.lampas}),r(.555,.110,.102,ud,{z:zu,f:fal(.08,s)}),r(.56,.066,.064,ud,{z:zu})],16);
      C.tuba([r(.66,.076,.072,ud,{z:zu,k:o.skora}),r(.57,.064,.061,ud,{z:zu}),r(.52,.056,.054,zg(ud,ly,.2),{z:zu,x:.002}),r(.48,.055,.052,zg(ud,ly,.5),{z:zu,x:.004}),r(.44,.051,.049,zg(ud,ly,.8),{z:zu,x:.001}),r(.38,.054,.051,ly,{z:zu,x:-.008}),r(.32,.056,.052,ly,{z:zu,x:-.012}),r(.25,.046,.043,ly,{z:zu,x:-.009}),r(.205,.039,.037,ly,{z:zu,x:-.005})],14)}
    C.tuba([r(.215,.040,.038,ly,{z:zu,x:-.005,k:o.skarpety}),r(.205,.044,.042,ly,{z:zu,x:-.005}),r(.15,.040,.037,ly,{z:zu,x:-.003}),r(.105,.040,.036,zg(ly,st,.5),{z:zu}),r(.06,.044,.036,st,{z:zu,x:.004})],12);
    // but: przekroje wzdłuż stopy; spód osobno, w innym kolorze
    const prz=(x,h,w,d=0)=>({w:st,pt:t=>[x,max(d,d+(h-d)*(.35+.65*sin(t))),zu+s*.006*(x>.05)+w*cos(t)*(sin(t)<0?1:1-.25*sin(t))]});
    C.tuba([{...prz(-.088,.040,.012,.018),k:o.buty},prz(-.080,.076,.030,.018),prz(-.055,.104,.038,.018),prz(-.01,.106,.041,.018),prz(.035,.094,.044,.018),{...prz(.075,.076,.047,.018),k:o.buty2||o.buty},prz(.12,.062,.048,.018),{...prz(.155,.052,.044,.018),k:o.buty},prz(.182,.040,.032,.018),prz(.197,.024,.012,.018)],14);
    C.tuba([{...prz(-.092,.020,.014),k:o.podeszwa},prz(-.082,.024,.034),prz(-.04,.024,.042),prz(.03,.022,.045),prz(.10,.022,.052),prz(.155,.022,.048),prz(.186,.023,.036),prz(.203,.022,.012)],14);
  }
  C.tuba([r(.96,.098,.146,'mie',{k:o.spodenki}),r(.90,.106,.158,'mie'),r(.84,.108,.160,'mie'),r(.80,.098,.140,'mie'),r(.775,.050,.080,'mie'),r(.768,.006,.01,'mie')],16);
  return C.geometria();
}
// --- głowa: kula odkształcona do kształtu czaszki, twarz i włosy na teksturze
const wlosy=(dx,dy,dz,k)=>{const t=abs(atan2(dz,dx)),g=t<.75?.60-.05*cos(t*4):t<1.25?lerp(.60,.12,gl(.75,1.15,t)):t<1.75?lerp(.12,.30,gl(1.3,1.6,t)):lerp(.30,-.46,gl(1.7,2.3,t));return gl(g-.05,g+.05,dy+(k||0))};
function glowa(o){
  const NX=40,NY=30,p=[],u=[],id=[],g=new T.BufferGeometry(),e=(a,b)=>exp(-a*a-b*b);
  for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const f=j/NY*PI,t=(i/NX-.5)*2*PI,dy=cos(f),dx=sin(f)*cos(t),dz=sin(f)*sin(t),az=abs(dz),d=ogr((-dy-.05)/.95,0,1);
    let x=.094*dx,y=.121*dy,z=.0735*dz;z*=1-.30*d*d-.08*d;x*=dx>0?1-.10*d:1-.42*d; // żuchwa i kark
    if(dx>0){const n=dy>-.13?gl(.26,-.13,dy):gl(-.27,-.14,dy);x+=.021*n*exp(-((az/.15)**2));x-=.008*e((az-.37)/.17,(dy-.10)/.12);x+=.004*exp(-(((dy-.25)/.09)**2))*gl(.8,.5,az)+.0045*e(az/.30,(dy+.44)/.09)-.003*e(az/.35,(dy+.56)/.07)+.007*e(az/.28,(dy+.86)/.18)+.003*e((az-.52)/.2,(dy+.12)/.18)}
    const w=wlosy(dx,dy,dz)*(o.lysy?.2:1),s=sin(t*23+dy*31)*sin(t*17-dy*27);const m=1+w*((o.dlugie?.15:.075)+.018*s);x*=m;y*=1+w*((o.dlugie?.09:.05)+.012*s);z*=m;
    p.push(x+.012,y+.114,z);u.push(i/NX,1-j/NY)}
  for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const a=j*(NX+1)+i,b=a+1,c=a+NX+1,d=c+1;id.push(a,b,c,b,d,c)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(id);g.computeVertexNormals();
  {const n=g.attributes.normal,P=g.attributes.position;for(let j=0;j<=NY;j++){const a=j*(NX+1),b=a+NX,m=[n.getX(a)+n.getX(b),n.getY(a)+n.getY(b),n.getZ(a)+n.getZ(b)],l=hypot(...m)||1;for(const k of[a,b])n.setXYZ(k,m[0]/l,m[1]/l,m[2]/l)}if(n.getX(15*(NX+1)+NX/2)*(P.getX(15*(NX+1)+NX/2)-.012)<0){for(let k=0;k<id.length;k+=3){const w=id[k+1];id[k+1]=id[k+2];id[k+2]=w}g.setIndex(id);for(let k=0;k<n.count;k++)n.setXYZ(k,-n.getX(k),-n.getY(k),-n.getZ(k))}}
  const tk=plotno(512,256,(q,W,H)=>{const X=dz=>W/2+Math.asin(dz)/(2*PI)*W,Y=dy=>acos(dy)/PI*H,el=(x,y,a,b,k)=>{q.fillStyle=k;q.beginPath();q.ellipse(x,y,a,b,0,0,7);q.fill()},mgla=(x,y,r,k)=>{const g=q.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(1,k.replace(/[\d.]+\)$/,'0)'));q.fillStyle=g;q.fillRect(x-r,y-r,2*r,2*r)};
    q.fillStyle=o.skora;q.fillRect(0,0,W,H);
    for(const s of[-1,1]){mgla(X(s*.5),Y(-.16),24,'rgba(168,72,54,.20)');mgla(X(s*.36),Y(.09),17,'rgba(70,34,24,.42)');const x=X(s*.36),y=Y(.08);
      el(x,y,8.6,3.1,'#b9aea2');el(x-s*.4,y-.2,3.5,3.2,o.oczy||'#3c2e20');el(x-s*.4,y-.2,1.8,1.8,'#0c0a08');q.strokeStyle='rgba(38,20,14,.85)';q.lineWidth=2;q.beginPath();q.moveTo(x-9.5,y+.8);q.quadraticCurveTo(x,y-5.6,x+9.5,y+.8);q.stroke();
      q.strokeStyle=o.brwi||o.wlosy;q.globalAlpha=.8;q.lineWidth=3.6;q.beginPath();q.moveTo(x-s*11,Y(.215));q.quadraticCurveTo(x+s*2,Y(.29),x+s*13,Y(.20));q.stroke();q.globalAlpha=1;el(X(s*.07),Y(-.185),3,1.7,'rgba(58,22,16,.7)')}
    mgla(W/2,Y(-.24),12,'rgba(80,34,24,.35)');mgla(W/2,Y(-.60),14,'rgba(80,34,24,.30)');
    q.fillStyle='rgba(150,72,62,.75)';q.beginPath();q.moveTo(X(-.27),Y(-.43));q.quadraticCurveTo(W/2,Y(-.36),X(.27),Y(-.43));q.quadraticCurveTo(W/2,Y(-.55),X(-.27),Y(-.43));q.fill();q.strokeStyle='rgba(60,20,18,.8)';q.lineWidth=1.3;q.beginPath();q.moveTo(X(-.27),Y(-.43));q.quadraticCurveTo(W/2,Y(-.45),X(.27),Y(-.43));q.stroke();
    if(o.zarost)for(let i=0;i<2600;i++){const t=los(-1.5,1.5),dy=los(-.95,-.28);if(abs(t)<.45&&dy>-.52&&dy<-.34)continue;q.fillStyle=`rgba(40,28,22,${los(.10,.30)})`;q.fillRect(W/2+t/(2*PI)*W,Y(dy),1.4,1.4)}
    // włosy: krótkie pociągnięcia tam, gdzie maska
    const wk=new T.Color(o.wlosy),rgb=k=>`rgb(${[wk.r,wk.g,wk.b].map(v=>min(255,Math.pow(v,1/2.2)*255*k)|0).join(',')})`;
    q.fillStyle=rgb(.72);for(let y=0;y<H;y+=2)for(let x=0;x<W;x+=2){const a=(x/W-.5)*2*PI,f=y/H*PI,m=wlosy(sin(f)*cos(a),cos(f),sin(f)*sin(a),los(-.06,.06));if(m>.35){q.globalAlpha=min(1,m*1.1);q.fillRect(x,y,2,2)}}q.globalAlpha=1;
    for(let i=0;i<9000;i++){const a=los(-PI,PI),f=los(.0,.72)*PI,dy=cos(f);if(wlosy(sin(f)*cos(a),dy,sin(f)*sin(a),los(-.05,.05))<.5)continue;q.strokeStyle=rgb(los(.62,1.25));q.lineWidth=los(1,2.6);const x=W/2+a/(2*PI)*W,y=f/PI*H,l=los(3,8);q.beginPath();q.moveTo(x,y);q.lineTo(x+los(-2.5,2.5),y+l);q.stroke()}});
  return new T.Mesh(g,new T.MeshLambertMaterial({map:tk}));
}
const PLAMA=()=>PLAMA.t||(PLAMA.t=plotno(64,64,(g,w,h)=>{const q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.70)');q.addColorStop(.4,'rgba(0,0,0,.34)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}));

// foliowa siatka z zakupami, wisi w dłoni
function siatka(k){const C=new Cialo(),r=(y,a,b,q={})=>({y,a,b,w:'mie',f:(t,y)=>1+.10*sin(4*t+y*40),...q});C.tuba([r(.02,.012,.010,{k:'#e3e6e8'}),r(-.05,.020,.014),r(-.12,.070,.030),r(-.17,.105,.050,{k}),r(-.25,.120,.066,{k:'#e3e6e8'}),r(-.32,.112,.062),r(-.355,.085,.045),r(-.36,.01,.01)],12);return new T.Mesh(C.geometria(),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))}

export class Zawodnik{
  constructor(scena,o){
    this.o=o;this.g=new T.Group();this.w=new T.Group();this.g.add(this.w);this.g.scale.setScalar(o.wzrost/1.745);this.faza=los(6.28);this.czas=los(9);this.bieg=0;this.a=0;this.wb=0;this.wt=0;this.wr=0;this.ws=0;this.ww=0;this.obr=0;
    const K=this.k=KOSCI.map(k=>{const b=new T.Bone();b.name=k[0];b.position.set(k[2],k[3],k[4]);return b});KOSCI.forEach((k,i)=>{if(k[1]>=0)K[k[1]].add(K[i])});
    const m=this.m=new T.SkinnedMesh(cialo(o),new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));m.add(K[0]);this.w.add(m);m.updateMatrixWorld(true);m.bind(new T.Skeleton(K));m.boundingSphere=new T.Sphere(new T.Vector3(0,.9,0),1.7);
    this.glowa=glowa(o);K[NR.glo].add(this.glowa);if(o.glowa)K[NR.glo].scale.setScalar(o.glowa);
    this.siatki=[0,0];for(const [i,k] of(o.siatki||[]).entries())if(k){const b=siatka(k);b.position.set(.008,-.335,0);K[NR[i?'prP':'prL']].add(b);this.siatki[i]=1}
    this.cien=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-PI/2),new T.MeshBasicMaterial({map:PLAMA(),transparent:true,depthWrite:false}));scena.add(this.g,this.cien);this.widac(false);
  }
  widac(t){this.g.visible=this.cien.visible=t}
  // s: x,y,az,vx,vy oraz: oko [x,y,z] na co patrzy, kop (czas od zamachu, -1 = nie), gotow, trzyma, radosc, zal (0/1), rzut {q,str,wst}
  rysuj(dt,s){
    const K=this.k,z=ziemia(s.x,s.y),sk=this.g.scale.x;this.czas+=dt;const t=this.czas,v=hypot(s.vx,s.vy),c0=cos(s.az),s0=sin(s.az),vp=s.vx*c0+s.vy*s0,vb=s.vx*s0-s.vy*c0,dz=(w,c,k=9)=>this[w]+=(c-this[w])*(1-exp(-dt*k));
    dz('bieg',ogr((v-1.7)/3.2,0,1));dz('a',ogr(v/1.1,0,1),12);dz('wb',s.gotow?1:0,8);dz('wt',s.trzyma?1:0,14);dz('wr',s.radosc?1:0,7);dz('ws',s.zal?1:0,5);
    const wst=vp<-.35?-1:1;dz('obr',v>.6?ogr(kat(atan2(vb*wst,vp*wst)),-.9,.9):0,8); // miednica obraca się w stronę biegu, tułów zostaje
    const m=this.bieg,a=this.a;this.faza+=wst*v*dt/(lerp(1.30,2.75,m)*sk)*2*PI;const f=this.faza,A=a*lerp(.44,.80,m);
    const noga=f=>{const s=sin(f),q=max(0,cos(f+.30)),u=A*s+.10*m*a,k=.07+.10*a+a*(lerp(.72,1.75,m)*Math.pow(q,1.25)+.18*m*max(0,-cos(f)));return[u,k,cos(f)<0?-(u-k)*lerp(.9,.55,ogr(-s,0,1)):-.22*a-(u-k)*.25]};
    let [uP,kP,sP]=noga(f),[uL,kL,sL]=noga(f+PI),oP=-.03,oL=.03,poch=-(.02+.17*m),ram=.80*A,rP=-ram*sin(f)-.05+.1*m,rL=ram*sin(f)-.05+.1*m,lP=.16+a*lerp(.20,1.42,m),lL=lP,aP=.09+.10*m,aL=.09+.10*m,tul=-.16*a*sin(f)*(1+m),skok=.13*m*a*sin(f)**2;
    {const o=(1-a)*sin(t*1.7)*.02;poch+=o;rP+=o;rL+=o;oP-=(1-a)*.06;oL+=(1-a)*.06;lP+=(1-a)*.06}
    const mie=(w,o)=>{if(w<.001)return;const L=(x,n)=>o[n]===undefined?x:lerp(x,o[n],w);uP=L(uP,'uP');uL=L(uL,'uL');kP=L(kP,'kP');kL=L(kL,'kL');sP=L(sP,'sP');sL=L(sL,'sL');oP=L(oP,'oP');oL=L(oL,'oL');rP=L(rP,'rP');rL=L(rL,'rL');lP=L(lP,'lP');lL=L(lL,'lL');aP=L(aP,'aP');aL=L(aL,'aL');poch=L(poch,'poch');tul=L(tul,'tul');skok=L(skok,'skok')};
    const st=1-a*.75;
    if(this.wb>0)mie(this.wb,{uP:lerp(uP,.42,st),uL:lerp(uL,.42,st),kP:lerp(kP,.82,st),kL:lerp(kL,.82,st),sP:lerp(sP,.40,st),sL:lerp(sL,.40,st),oP:-.17,oL:.17,rP:.45,rL:.45,lP:.75,lL:.75,aP:.42,aL:.42,poch:-.30});
    if(this.ws>0)mie(this.ws*st,{rP:2.35,rL:2.35,lP:2.25,lL:2.25,aP:.42,aL:.42,poch:.06});
    if(this.wr>0)mie(this.wr,{rP:2.75+.2*sin(t*9),rL:2.75-.2*sin(t*9),lP:.25,lL:.25,aP:.35,aL:.35,poch:.08,skok:max(skok,.20*abs(sin(t*6))*st)});
    if(this.wt>0)mie(this.wt,{rP:.62,rL:.62,lP:1.15,lL:1.15,aP:-.10,aL:-.10});
    if(this.siatki[1]){rP=rP*.22+.04;lP=.07;aP=.15}if(this.siatki[0]){rL=rL*.22+.04;lL=.07;aL=.15}if(s.smycz){rL=.28;lL=.55+.05*sin(t*3);aL=.12}
    dz('ww',s.wyrzut>=0?1:0,12);if(this.ww>.01&&s.wyrzut>=0){const q=gl(.02,.16,s.wyrzut),r=lerp(2.75,1.75,q),l=lerp(1.75,.15,q);mie(this.ww*(1-gl(.3,.5,s.wyrzut)),{rP:r,rL:r,lP:l,lL:l,aP:-.06,aL:-.06,poch:lerp(.16,-.22,q),uP:.12,uL:-.18,kP:.15,kL:.25})} // wyrzut z autu zza głowy
    if(s.kop>=0){const k=s.kop,w=gl(0,.05,k)*(1-gl(.25,.46,k));mie(w,{uP:lerp(-.80,1.10,gl(.05,.19,k)),kP:lerp(1.45,.12,gl(.07,.18,k)),sP:-.45,uL:.12,kL:.30,sL:.18,rL:.95,rP:-.85,lL:.5,lP:.6,aL:.55,aP:.5,poch:.10,tul:lerp(.35,-.35,gl(.05,.20,k)),oP:-.12})}
    let przech=0,wys=0;if(s.rzut){const {q,str,wst:u}=s.rzut,w=gl(0,.35,q)*(1-u);przech=str*1.42*gl(0,1,q)*(1-gl(0,.8,u));wys=.20*sin(PI*min(1,q))*(1-u)+.10*gl(.6,1,q)*(1-u);mie(w,{rP:2.95,rL:2.95,lP:.12,lL:.12,aP:.12,aL:.12,uP:str>0?.55:-.05,uL:str>0?-.05:.55,kP:str>0?1.0:.25,kL:str>0?.25:1.0,oP:-.10,oL:.10,poch:.04,tul:0,skok:0});if(u>0)mie(gl(0,.3,u)*(1-gl(.6,1,u)),{uP:1.1,uL:.5,kP:1.7,kL:1.5,sP:.3,sL:.3,poch:-.5})}
    // wysokość bioder z ustawienia nóg: niższa stopa stoi na ziemi
    const dl=(u,k)=>.42*cos(u)+.395*cos(u-k),hy=.085+.03+max(dl(uP,kP),dl(uL,kL));
    const k=n=>K[NR[n]].rotation;K[0].position.y=hy+skok;k('mie').set(0,-this.obr,poch*.35);k('krz').set(0,this.obr*.5+tul*.4,poch*.35);k('kla').set(0,this.obr*.5+tul*.6,poch*.30);
    const o=(n,x,z)=>k(n).set(x,0,z);o('udP',oP,uP-poch*.35);o('udL',oL,uL-poch*.35);o('lyP',0,-kP);o('lyL',0,-kL);o('stP',0,sP);o('stL',0,sL);o('raP',-aP,rP);o('raL',aL,rL);o('prP',0,lP);o('prL',0,lL);
    let gs=0,gp=0;if(s.oko&&!s.rzut){const dx=s.oko[0]-s.x,dy=s.oko[1]-s.y,d=hypot(dx,dy);gs=ogr(kat(atan2(dy,dx)-s.az),-1.15,1.15);gp=ogr(atan2(s.oko[2]-z-1.6*sk,max(.4,d)),-.75,.5);if(abs(kat(atan2(dy,dx)-s.az))>2.2)gs=0}
    this.gs=(this.gs||0)+(gs-(this.gs||0))*(1-exp(-dt*7));this.gp=(this.gp||0)+(gp-(this.gp||0))*(1-exp(-dt*7));k('glo').set(0,this.gs,this.gp-poch*.8,'YZX');
    this.g.position.copy(V(s.x,s.y,z));this.g.rotation.y=s.az;this.w.rotation.x=przech;this.w.position.y=wys;
    const sz=lerp(.85,1.7,abs(przech)/1.42),px=sin(abs(przech))*.8*Math.sign(przech);this.cien.position.copy(V(s.x+s0*px,s.y-c0*px,z+.014));this.cien.scale.set(.85,1,sz);this.cien.rotation.y=s.az;this.cien.material.opacity=ogr(1-skok*2.2-wys,.3,1);
  }
  // prawdziwe miejsce między dłońmi, odczytane ze szkieletu po ustawieniu postaci
  rece(){this.g.updateWorldMatrix(true,true);const p=n=>this.k[NR[n]].localToWorld(new T.Vector3(.02,-.37,0)),a=p('prL').add(p('prP')).multiplyScalar(.5);return[a.x,-a.z,a.y]}
  // to samo ze wzoru, gdy mecz liczy się bez rysowania: punkt między dłońmi, gdy bramkarz trzyma piłkę; w rzucie (r: q, str, wst) idzie za ciałem: ręce nad głową, całość obrócona wokół stóp
  dlonie(s,r){const k=this.g.scale.x,m=r?gl(0,.35,r.q)*(1-r.wst):0,g=r&&r.wst>0?gl(0,.3,r.wst)*(1-gl(.6,1,r.wst)):0,ra=lerp(.62,2.95,m),lo=ra+lerp(1.15,.12,m),up=1.44-.29*cos(ra)-.36*cos(lo)-.33*g,f=.29*sin(ra)+.36*sin(lo)+.22*g-.04,fi=r?r.str*1.42*gl(0,1,r.q)*(1-gl(0,.8,r.wst)):0,bok=sin(fi)*up,w=cos(fi)*up+(r?(.20*sin(PI*min(1,r.q))+.10*gl(.6,1,r.q))*(1-r.wst):0);
    const c=cos(s.az),n=sin(s.az),x=s.x+(c*f+n*bok)*k,y=s.y+(n*f-c*bok)*k;return[x,y,ziemia(x,y)+max(.12,w*k)]}
}
// ubrania w stylu tych ze zdjęć z 2004: zwykłe koszulki, krótkie spodenki, białe skarpety, adidasy
const S1='#c99a7c',S2='#bd8a6a',S3='#d2a589';
export const UBRANIA={
  ja:{wzrost:1.76,skora:S1,wlosy:'#3a2a1c',koszulka:'#2f8f4e',lamowka:'#e8e4d6',spodenki:'#1b1c20',lampas:'#e8e4d6',skarpety:'#e4e1d8',buty:'#20242c',buty2:'#d8d6d0',podeszwa:'#cfcbc0'},
  kolega:{wzrost:1.80,skora:S3,wlosy:'#6b4a2a',dlugie:true,oczy:'#4d6474',koszulka:'#5fae3a',lamowka:'#e6d23c',spodenki:'#d9c02c',lampas:'#1f6b34',skarpety:'#e4e1d8',buty:'#d9d7d2',buty2:'#2b2f38',podeszwa:'#b9b5aa'},
  kolega2:{wzrost:1.74,skora:S1,wlosy:'#1f1914',zarost:true,koszulka:'#27573c',lamowka:'#27573c',spodenki:'#6d7076',lampas:'#6d7076',skarpety:'#e4e1d8',buty:'#2b2d33',buty2:'#c9c6bd',podeszwa:'#cfcbc0'},
  brNasz:{wzrost:1.84,skora:S2,wlosy:'#1d1714',zarost:true,dres:true,koszulka:'#c8bb34',lamowka:'#23262c',spodenki:'#23262c',lampas:'#23262c',skarpety:'#e4e1d8',buty:'#2a2a2c',podeszwa:'#d0ccc2',rekawice:'#d8d8d4'},
  rywal1:{wzrost:1.78,skora:S2,wlosy:'#241a14',zarost:true,koszulka:'#2447a0',lamowka:'#dfe3ea',spodenki:'#dcdcd8',lampas:'#2447a0',skarpety:'#e4e1d8',buty:'#ece9e2',buty2:'#2447a0',podeszwa:'#a9a59a'},
  rywal2:{wzrost:1.73,skora:S1,wlosy:'#8a6a3c',oczy:'#4f6b78',koszulka:'#7f93b8',lamowka:'#33415f',spodenki:'#b3262a',lampas:'#e8e4d6',skarpety:'#e4e1d8',buty:'#26221f',buty2:'#8a8a86',podeszwa:'#cfcbc0'},
  rywal3:{wzrost:1.82,skora:S3,wlosy:'#5a4228',koszulka:'#23305a',lamowka:'#c9ccd6',spodenki:'#23262e',lampas:'#c9ccd6',skarpety:'#e4e1d8',buty:'#dcd9d1',buty2:'#33343a',podeszwa:'#b5b1a6'},
  brObcy:{wzrost:1.86,skora:S3,wlosy:'#4a3524',dres:true,koszulka:'#a8232b',lamowka:'#ece8de',spodenki:'#a8232b',lampas:'#ece8de',skarpety:'#e4e1d8',buty:'#e0ddd6',podeszwa:'#b5b1a6',rekawice:'#2c2e33'}
};
