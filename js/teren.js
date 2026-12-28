// teren.js: wysokości z pomiarów, podłoże (trawa, klepisko, droga) i źdźbła trawy wokół gracza
import {T,V,tex,plotno,los,ziarno} from './pom.js'; import {U} from '../uklad.js';
const P=U.teren;
function surowa(x,y){let s=0,w=0;for(const [a,b,z] of P){const q=(a-x)**2+(b-y)**2+60,k=1/(q*Math.sqrt(q));s+=k*z;w+=k}let z=s/w;
  // nasyp przed przedszkolem i łagodne ścieżki
  const gl=(a,b,q)=>{q=Math.max(0,Math.min(1,(q-a)/(b-a)));return q*q*(3-2*q)};z+=gl(-40,-52,x)*.75*gl(-33,-19,y); // nasyp przedszkola, tylko na północ od wału
  // wał między boiskiem a podwórkiem (IMG_0753): grzbiet wzdłuż y = -27,5, rośnie ku zachodowi do pagórka; parking i pawilon zostają na poziomie boiska
  z+=(gl(-36,-46,x)*.95+1.1*Math.exp(-(((x+66)/9)**2)))*Math.exp(-(((y+27.5)/5.2)**2));
  for(const q of[['GWx','GWy',1],['G4x','G4y',-1]]){const gx=U.b[q[0]]+q[2]*.9,gy=U.b[q[1]];z-=.085*Math.exp(-(((x-gx)/1.3)**2+((y-gy)/1.7)**2))}return z}
export const R0=128; const N=2*R0+1, H=new Float32Array(N*N);
for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=surowa(i-R0,j-R0);
export function ziemia(x,y){const a=Math.min(N-1.001,Math.max(0,x+R0)),b=Math.min(N-1.001,Math.max(0,y+R0)),i=a|0,j=b|0,u=a-i,v=b-j,k=j*N+i;return (H[k]*(1-u)+H[k+1]*u)*(1-v)+(H[k+N]*(1-u)+H[k+N+1]*u)*v}
// --- mapa podłoża: R klepisko, G droga szutrowa, B asfalt/chodnik ; ±64 m
const M=1024, Z=64, px=(x,y)=>[(x+Z)/(2*Z)*M,(Z-y)/(2*Z)*M];
export const KLEPISKO=[[-31,1.2],[-28,2.5],[-24,3.6],[-19,4.6],[-13,4.8],[-8,4.2],[-2,2.4],[3,.8],[9,-.8],[14,-2.2],[18.6,-3.2],[19.2,-8.6],[13,-9.2],[7,-8.2],[0,-7.4],[-7,-8.2],[-15,-8.8],[-23,-7.2],[-29,-4.6],[-31.5,-1.5]];
export const SCIEZKA=[[-34,-31],[-24,-24],[-18,-16.5],[-11,-11.4],[-3,-8.6],[5,-7.2],[9.6,-5.4],[12.2,-1.8],[15,1.8],[20.6,3.2],[29,2.4]];
export const DROGA=[[-64,24],[-30,22.6],[-8,22.4],[2,20.6],[9,19.7],[17,18.9],[25,18],[31,17]];
let daneMapy=null;
export function mapa(){
  const c=document.createElement('canvas');c.width=c.height=M;const g=c.getContext('2d',{willReadFrequently:true});g.fillStyle='#000';g.fillRect(0,0,M,M);g.globalCompositeOperation='lighter';g.lineJoin=g.lineCap='round';
  const wiel=(p,k,b)=>{g.filter=`blur(${b}px)`;g.fillStyle=k;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...px(...q)):g.moveTo(...px(...q)));g.closePath();g.fill()};
  const lin=(p,w,k,b)=>{g.filter=`blur(${b}px)`;g.strokeStyle=k;g.lineWidth=w/(2*Z)*M;g.beginPath();p.forEach((q,i)=>i?g.lineTo(...px(...q)):g.moveTo(...px(...q)));g.stroke()};
  const plam=(x,y,r,a)=>{g.filter='none';const [u,v]=px(x,y),w=r/(2*Z)*M,q=g.createRadialGradient(u,v,0,u,v,w);q.addColorStop(0,`rgba(${a},0,0,1)`);q.addColorStop(1,'rgba(0,0,0,1)');g.fillStyle=q;g.beginPath();g.arc(u,v,w,0,7);g.fill()};
  // tło: rzadkie placki ziemi w trawie
  g.filter='none';g.fillStyle='rgb(40,0,0)';g.fillRect(0,0,M,M);
  { const a=px(-14,0)[0],b=px(9,0)[0],q=g.createLinearGradient(a,0,b,0);q.addColorStop(0,'rgb(205,0,0)');q.addColorStop(1,'rgb(138,0,0)');wiel(KLEPISKO,q,9) } // na wschodzie bardziej zarośnięte
  // strefa przejściowa na północ od klepiska (na panoramie dziurawa trawa)
  plam(-22,6.5,6,44);plam(-14,8,6,34);plam(-28,6,4,40);plam(1,4.5,8,36);plam(-7,9.5,8,26);plam(-2,13,6,20);plam(7,2.5,7,46);plam(20,-8,6,60);plam(-20,-12,8,30);
  // skarpa przed przedszkolem: starte, nierówne miejsca
  for(const [x,y,r,a] of[[-46,-6,4,58],[-49,1,5,52],[-47,8,4,60],[-51,13,5,48],[-44,3,3,46],[-52,-10,4,56],[-55,4,4,50],[-43,-12,4,44]])plam(x,y,r,a);
  // bramki: wydeptane do gołej ziemi
  plam(-26,0,5,120);plam(16.5,-5.6,4.5,120);
  lin([[-42,-22.4],[-52,-21.6],[-62,-21.8]],2.6,'rgb(66,0,0)',7); // wydeptany stok wału
  lin(SCIEZKA,1.0,'rgb(170,0,0)',4);lin([[20,3.2],[26,9],[31,15]],.9,'rgb(120,0,0)',4);
  lin(DROGA,4.6,'rgb(0,235,0)',6);lin([[31,17],[34,18.5]],6,'rgb(0,235,0)',7);
  // chodnik i parking na wschodzie, uliczka przed punktowcami, podjazd bloku 8
  g.globalCompositeOperation='source-over';
  // Kawaleryjska: prosto wzdłuż x = 31,3 (z trzech pozycji Street View), na północy dochodzi do szutrowej drogi; parking po wschodniej stronie
  lin([[31.3,-64],[31.3,15]],5.8,'rgb(0,0,255)',1.5);wiel([[33.6,-46],[45,-46],[44.6,-32],[46.4,-29.6],[56.5,-27.5],[56.5,-9],[45.6,-5],[42,1.6],[33.6,1.6]],'rgb(0,0,255)',1.5);
  lin([[-64,-37.6],[-20,-37.2],[12,-36.6],[29,-36.4]],1.6,'rgb(0,0,230)',1.2);
  wiel([[-34,-38.2],[-57,-38.4],[-58.6,-62],[-34,-62]],'rgb(0,60,170)',3);lin([[-34,-39],[-46,-38.6]],4,'rgb(0,0,215)',2); // podwórko za blokiem 8
  lin([[34,3.2],[44,3.2],[52.6,3]],2,'rgb(0,0,235)',1.2); wiel([[31.8,17.4],[45.5,17],[45.5,5],[36,5.6],[34.6,6.6],[32,17]],'rgb(0,120,130)',3);
  lin([[-19.8,-37],[-19.8,-41]],2,'rgb(0,0,230)',1);lin([[4,-37],[4,-40]],2,'rgb(0,0,230)',1);
  g.filter='none';daneMapy=g.getImageData(0,0,M,M).data;const t=new T.CanvasTexture(c);t.generateMipmaps=true;t.anisotropy=8;return t}
// cienie styku: pod autami, budkami, ścianami i pniami
export function styk(kol,slupki=[]){const nowe=()=>{const c=document.createElement('canvas');c.width=c.height=M;return[c,c.getContext('2d')]},[c,g]=nowe(),s=M/(2*Z);g.fillStyle='#000';g.fillRect(0,0,M,M);g.globalCompositeOperation='lighten';if(!kol.length&&!slupki.length)return new T.CanvasTexture(c);
  for(const [duzy,b,r,a] of [[1,12,1.2,.42],[1,4,.2,.5],[0,7,.35,.5],[0,2.5,-.12,.82]]){const [w,q]=nowe();q.fillStyle=`rgb(${a*255|0},0,0)`;for(const k of kol){if((k.z1>5)!=!!duzy)continue;const [u,v]=px(k.x,k.y);q.setTransform(1,0,0,1,u,v);q.rotate(-Math.atan2(k.s,k.c));q.fillRect(-(k.dl/2+r)*s,-(k.gl/2+r)*s,(k.dl+2*r)*s,(k.gl+2*r)*s)}g.filter=`blur(${b}px)`;g.drawImage(w,0,0)}
  {const [w,q]=nowe();q.fillStyle='rgb(150,0,0)';for(const [a,,r] of slupki){const [u,v]=px(a[0],a[1]);q.beginPath();q.arc(u,v,(r+.12)*s,0,7);q.fill()}g.filter='blur(1.5px)';g.drawImage(w,0,0)}g.filter='none';const t=new T.CanvasTexture(c);t.anisotropy=4;return t}
export function podloze(x,y){if(!daneMapy)return[0,0,0];const [u,v]=px(x,y);if(u<0||v<0||u>=M||v>=M)return[.18,0,0];const k=((v|0)*M+(u|0))*4;return[daneMapy[k]/255,daneMapy[k+1]/255,daneMapy[k+2]/255]}
export const SZUM=plotno(256,256,(g,w,h)=>{ziarno(11);const d=g.createImageData(w,h),s=[];
  for(let ch=0;ch<4;ch++){const o=new Float32Array(w*h);let am=1,su=0;for(const f of [8,16,32,64,128]){const t=Array.from({length:f*f},()=>los());for(let y=0;y<h;y++)for(let x=0;x<w;x++){const X=x/w*f,Y=y/h*f,i=X|0,j=Y|0,u=X-i,v=Y-j,a=u*u*(3-2*u),b=v*v*(3-2*v),q=(I,J)=>t[(J%f)*f+I%f];o[y*w+x]+=am*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b)}su+=am;am*=.62}s.push(o.map(z=>z/su))}
  for(let i=0;i<w*h;i++){for(let c=0;c<3;c++)d.data[i*4+c]=Math.max(0,Math.min(255,((s[c][i]-.5)*2.1+.5)*255));d.data[i*4+3]=255}g.putImageData(d,0,0)},{dane:true,powt:true});
SZUM.generateMipmaps=true;SZUM.anisotropy=1;SZUM.minFilter=T.LinearMipmapLinearFilter;
const WSP=`uniform sampler2D tT,tP,tD,tM,tN,tA,tTB,tZB,tG;
 vec4 maska(vec2 w){return texture2D(tM,vec2((w.x+64.)/128.,(w.y+64.)/128.));}
 float udzial(vec2 w,float m){float n=texture2D(tN,w*.041).r*.30+texture2D(tN,w*.21+.3).g*.42+texture2D(tN,w*.83).b*.28;return smoothstep(-.05,.07,m*1.05+n-.93);}`;
// drobny szczegół pod nogami: trawa malowana źdźbło po źdźble i ziemia z kamykami (jasność ok. 0,5 = bez zmiany)
const TRAWA_B=plotno(1024,1024,(g,w,h)=>{ziarno(61);g.fillStyle='#3c4a22';g.fillRect(0,0,w,h);g.lineCap='round';for(let i=0;i<15000;i++){const x=los(w),y=los(h),a=los(6.283),l=los(10,38),f=i/15000,k=los(.75,1.25)*(.55+.55*f),s=los()<.07;g.strokeStyle=s?`rgb(${168*k|0},${152*k|0},${92*k|0})`:`rgb(${74*k|0},${112*k|0},${38*k|0})`;g.lineWidth=los(1.2,3);const X=x+Math.cos(a)*l,Y=y+Math.sin(a)*l,c=[x+Math.cos(a+.5)*l*.55,y+Math.sin(a+.5)*l*.55];for(const dx of X>w||x>w-40?[0,-w]:x<40?[0,w]:[0])for(const dy of Y>h||y>h-40?[0,-h]:y<40?[0,h]:[0]){g.beginPath();g.moveTo(x+dx,y+dy);g.quadraticCurveTo(c[0]+dx,c[1]+dy,X+dx,Y+dy);g.stroke()}}},{powt:true});
const ZIEMIA_B=plotno(1024,1024,(g,w,h)=>{ziarno(62);g.fillStyle='rgb(128,128,128)';g.fillRect(0,0,w,h);for(let i=0;i<9000;i++){const v=los(84,172)|0;g.fillStyle=`rgba(${v},${v-2},${v-6},.5)`;g.beginPath();g.ellipse(los(w),los(h),los(.8,4.5),los(.8,3),los(3),0,7);g.fill()}for(let i=0;i<420;i++){const x=los(12,w-12),y=los(12,h-12),r=los(1.6,7.5)*los(.5,1),v=los(120,205)|0,a=los(3);g.fillStyle='rgba(40,34,28,.55)';g.beginPath();g.ellipse(x+r*.35,y+r*.45,r*1.1,r*.8,a,0,7);g.fill();g.fillStyle=`rgb(${v},${v-5},${v-14})`;g.beginPath();g.ellipse(x,y,r,r*.72,a,0,7);g.fill()}g.strokeStyle='rgba(58,48,38,.30)';for(let i=0;i<34;i++){let x=los(w),y=los(h),a=los(6.28);g.lineWidth=los(.8,2);g.beginPath();g.moveTo(x,y);for(let k=0;k<9;k++){a+=los(-.7,.7);x+=Math.cos(a)*13;y+=Math.sin(a)*13;g.lineTo(x,y)}g.stroke()}},{powt:true});
export function teren(scena){
  const mM=mapa(),g=new T.PlaneGeometry(2*R0,2*R0,N-1,N-1);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,ziemia(p.getX(i),-p.getZ(i)));g.computeVertexNormals();
  const un={tT:{value:(q=>{q.anisotropy=8;return q})(tex('trawa',1))},tP:{value:(q=>{q.anisotropy=16;return q})(tex('piach',1))},tD:{value:tex('droga',1)},tM:{value:mM},tN:{value:SZUM},tA:{value:styk([])},tTB:{value:TRAWA_B},tZB:{value:ZIEMIA_B},tG:{value:(q=>{q.colorSpace=T.NoColorSpace;q.anisotropy=16;return q})(tex('grunt',1))}};TRAWA_B.anisotropy=ZIEMIA_B.anisotropy=4;
  const m=new T.MeshLambertMaterial({color:0xffffff});
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,un);s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+WSP).replace('#include <map_fragment>',`
   vec2 w=vec2(vSw.x,-vSw.z);vec4 mk=maska(w);if(abs(w.x)>63.||abs(w.y)>63.)mk=vec4(.17,0.,0.,1.);
   vec2 zn=(texture2D(tN,w*.11).rg-.5)*.5; mk=max(mk*step(63.,63.),0.);vec4 mk2=(abs(w.x)>62.||abs(w.y)>62.)?mk:maska(w+zn);
   float n1=texture2D(tN,w*.023).b;mat2 ro=mat2(.8,-.6,.6,.8);
   vec3 t1=texture2D(tT,w/2.2).rgb,t2=texture2D(tT,ro*w/2.9+.37).rgb;vec3 tr=mix(t1,t2,smoothstep(.35,.65,n1));
   float od=length(vSw-cameraPosition);tr=mix(tr,texture2D(tT,w/19.).rgb*1.0,smoothstep(12.,55.,od)*.45);
   vec3 g1=texture2D(tG,w/8.).rgb,g2=texture2D(tG,ro*w/11.3+.31).rgb;float gm=smoothstep(.38,.62,texture2D(tN,w*.05+.2).r);vec3 gs=mix(g1,g2,gm);float sg=smoothstep(2.,9.,od)*(1.-.45*smoothstep(60.,170.,od));
   float bl=1.-smoothstep(3.,13.,od);vec3 tb=mix(texture2D(tTB,w/1.15).rgb,texture2D(tTB,ro*w/1.4+.2).rgb,smoothstep(.4,.6,texture2D(tN,w*.21).r));tr=mix(tr,tb*1.12*(.55+.9*dot(tr,vec3(1.8))),bl*.82);
   tr*=1.13;tr*=mix(1.,.30+1.42*gs.g,sg*.95);tr=mix(tr,tr*vec3(1.75,1.26,.70),smoothstep(.46,.78,gs.b)*sg*.80);tr=mix(tr,vec3(dot(tr,vec3(.35,.5,.15))),sg*.13);tr*=.86+.34*texture2D(tN,w*.045+.6).g;tr=mix(tr,tr*vec3(1.22,1.06,.72),smoothstep(.55,.8,texture2D(tN,w*.017).r)*.5);
   vec3 p1=texture2D(tP,w/2.3).rgb,p2=texture2D(tP,ro*w.yx/3.1).rgb;vec3 pi=mix(p1,p2,smoothstep(.35,.65,n1));pi=mix(vec3(.40,.31,.19),pi,.55);pi*=.88+.24*texture2D(tN,w*.06).r;pi*=.90+.2*texture2D(tN,w*3.1).g;pi=mix(vec3(dot(pi,vec3(.33))),pi,.55)*vec3(1.09,1.07,1.02);pi=mix(pi,vec3(.330,.268,.186)*(.85+.3*texture2D(tN,w*.06).r),smoothstep(6.,26.,od)*.62);
   vec3 dr=vec3(.282,.262,.208)*(.62+.38*dot(p1+p2,vec3(1.45)))*mix(vec3(1.),texture2D(tD,w/4.4).rgb*2.6,.45)*(.82+.36*texture2D(tN,w*.05).g)*(.92+.16*texture2D(tN,w*2.3).b);
   vec3 zb=mix(texture2D(tZB,w/1.5).rgb,texture2D(tZB,ro*w/1.9).rgb,smoothstep(.4,.6,texture2D(tN,w*.17).g));float zz_=mix(1.,dot(zb,vec3(1.52)),1.-smoothstep(5.,20.,od));pi*=zz_;dr*=mix(1.,zz_,.9);pi*=mix(vec3(1.),vec3(1.55,1.38,1.20),smoothstep(-9.,8.,w.x));
   pi*=mix(1.,.40+1.26*gs.r,sg*.92);dr*=mix(1.,.50+1.02*gs.r,sg*.9);
   float a=udzial(w,mk2.r);pi*=mix(vec3(1.16,1.08,.90),vec3(1.),smoothstep(.3,.72,mk2.r));float lum=dot(tr,vec3(.33));
   vec3 k=mix(tr,pi,a);k=mix(k,k*.72,(1.-abs(a*2.-1.))*.5);
   float gd=smoothstep(.35,.62,mk2.g+(texture2D(tN,w*.3).r-.5)*.5);k=mix(k,dr,gd);
   vec3 as=vec3(.215,.21,.215)*(.8+.4*texture2D(tN,w*.4).r)*(.9+.2*texture2D(tN,w*1.9).g);k=mix(k,as,smoothstep(.45,.55,mk.b));
   if(abs(w.x)<63.&&abs(w.y)<63.)k*=1.-texture2D(tA,vec2((w.x+64.)/128.,(w.y+64.)/128.)).r;
   diffuseColor.rgb*=k;`)};
  const o=new T.Mesh(g,m);o.receiveShadow=false;scena.add(o); // ziemia jest w całości poniżej linii cienia
  const dal=new T.Mesh(new T.RingGeometry(R0-2,900,48).rotateX(-Math.PI/2),new T.MeshLambertMaterial({color:0x4a5a2c}));dal.position.y=.05;scena.add(dal);
  return un}
// --- źdźbła: kępki zawijane wokół gracza
export function zdzbla(scena,un,ile=36000,S=21,da=0){
  const g=new T.InstancedBufferGeometry(),p=[],t=[];ziarno(5);
  for(let k=0;k<(da?5:6);k++){const a=los(6.28),r=los(.05),x=Math.cos(a)*r,z=Math.sin(a)*r,h=los(.5,1),b=los(6.28),dx=Math.cos(b),dz=Math.sin(b),w=da?.011:.0045,g1=los(.25,.8);
    p.push(x-dx*w,0,z-dz*w, x+dx*w,0,z+dz*w, x+dz*g1*.05,h,z-dx*g1*.05);t.push(0,0,1)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('wy',new T.Float32BufferAttribute(t,1));
  const q=new Float32Array(ile*4);for(let i=0;i<ile;i++){q[i*4]=los(S);q[i*4+1]=los(S);q[i*4+2]=los();q[i*4+3]=los()}g.setAttribute('inst',new T.InstancedBufferAttribute(q,4));g.instanceCount=ile;
  const hT=new T.DataTexture(H,N,N,T.RedFormat,T.FloatType);hT.needsUpdate=true;
  const m=new T.ShaderMaterial({side:T.DoubleSide,fog:false,uniforms:{...un,tH:{value:hT},kam:{value:new T.Vector3()},t:{value:0},amb:{value:new T.Color(1,1,1)}},
   vertexShader:`attribute vec4 inst;attribute float wy;uniform sampler2D tH;uniform vec3 kam;uniform float t;varying float v;varying vec3 k;varying float o;${WSP}
   float hh(vec2 w){vec2 a=clamp(w+${R0}.,0.,${2*R0-1}.),i=floor(a),f=a-i;ivec2 j=ivec2(i);return mix(mix(texelFetch(tH,j,0).r,texelFetch(tH,j+ivec2(1,0),0).r,f.x),mix(texelFetch(tH,j+ivec2(0,1),0).r,texelFetch(tH,j+ivec2(1,1),0).r,f.x),f.y);}
   void main(){float S=${S}.;vec2 c=vec2(kam.x,-kam.z);vec2 w=mod(inst.xy-c,S)-S*.5+c;vec4 mk=maska(w);float a=udzial(w,maska(w+(texture2D(tN,w*.11).rg-.5)*.5).r);
    float d=length(w-c);float g=texture2D(tN,w*.045+.6).g;float s=(1.-smoothstep(.25,.6,a))*(1.-smoothstep(.2,.4,mk.g+mk.b))*(1.-smoothstep(S*.3,S*.49,d))*smoothstep(.0,.5,inst.w+.35);
    float kr_=smoothstep(.02,.30,mk.r-.16)*(1.-smoothstep(.45,.7,mk.r));float st=texture2D(tA,vec2((w.x+64.)/128.,(w.y+64.)/128.)).r;${da?'float kp=smoothstep(.44,.66,texture2D(tG,w/8.).g*.6+texture2D(tN,w*.045+.6).g*.45+.16*smoothstep(-34.,-48.,w.x));s*=kp*smoothstep(5.,11.,d);':''}float h=(${da?'.07+.17*inst.z*inst.z':'.032+.07*inst.z*inst.z'})*(.6+.9*g)*(1.+1.4*smoothstep(.08,.35,st)*(1.-smoothstep(.55,.8,st)))*s;float A=inst.w*6.283;vec3 q=position;q.xz=${da?'2.6*':''}mat2(cos(A),-sin(A),sin(A),cos(A))*q.xz*step(.02,s);q.y*=h;q.x+=wy*h*.25*sin(t*1.3+w.x*.7+w.y);
    vec3 P=vec3(w.x+q.x,hh(w)+q.y-.004,-w.y+q.z);v=wy;o=inst.z;k=vec3(g);gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
   fragmentShader:`varying float v;varying vec3 k;varying float o;uniform vec3 amb;void main(){${da?'vec3 a=mix(vec3(.030,.056,.012),vec3(.105,.165,.036),v);a=mix(a,vec3(.21,.185,.075),step(.80,o)*v*.8);':'vec3 a=mix(vec3(.022,.05,.008),vec3(.095,.17,.028),v);a=mix(a,vec3(.20,.19,.07),step(.93,o)*v);'}gl_FragColor=vec4(a*amb,1.);
   #include <colorspace_fragment>
   }`});
  m.userData.g=g;const o=new T.Mesh(g,m);o.frustumCulled=false;scena.add(o);return m}

// --- grudki i kamyki na klepisku i drodze: drobna geometria, która w perspektywie wystaje z ziemi
export function grudki(scena,un,ile=20000,S=66){
  const g=new T.InstancedBufferGeometry(),p=[],w=[],n=5;ziarno(77);const o=[];for(let i=0;i<n;i++){const a=i/n*6.283,r=los(.7,1.15);o.push([Math.cos(a)*r,Math.sin(a)*r])}const s=o.map(q=>[q[0]*.62+los(-.12,.12),q[1]*.62+los(-.12,.12),los(.65,1)]);
  for(let i=0;i<n;i++){const j=(i+1)%n;p.push(o[i][0],0,o[i][1],.12,1.05,-.08,o[j][0],0,o[j][1]);w.push(0,1.15,0)}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('wy',new T.Float32BufferAttribute(w,1));const q=new Float32Array(ile*4);for(let i=0;i<ile;i++){q[i*4]=los(S);q[i*4+1]=los(S);q[i*4+2]=los();q[i*4+3]=los()}g.setAttribute('inst',new T.InstancedBufferAttribute(q,4));g.instanceCount=ile;
  const hT=new T.DataTexture(H,N,N,T.RedFormat,T.FloatType);hT.needsUpdate=true;
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...un,tH:{value:hT},kam:{value:new T.Vector3()},amb:{value:new T.Color(.98,.98,.98)}},
   vertexShader:`attribute vec4 inst;attribute float wy;uniform sampler2D tH;uniform vec3 kam;varying float v;varying vec3 k;${WSP}
   float hh(vec2 w){vec2 a=clamp(w+${R0}.,0.,${2*R0-1}.),i=floor(a),f=a-i;ivec2 j=ivec2(i);return mix(mix(texelFetch(tH,j,0).r,texelFetch(tH,j+ivec2(1,0),0).r,f.x),mix(texelFetch(tH,j+ivec2(0,1),0).r,texelFetch(tH,j+ivec2(1,1),0).r,f.x),f.y);}
   void main(){float S=${S}.;vec2 c=vec2(kam.x,-kam.z);vec2 w=mod(inst.xy-c,S)-S*.5+c;vec4 mk=maska(w);float a=max(udzial(w,mk.r),smoothstep(.4,.6,mk.g))*(1.-smoothstep(.2,.4,mk.b));float d=length(w-c);
    float r=mix(.006,.017,inst.z)+.016*pow(inst.z,12.);r*=step(.6,a)*(1.-smoothstep(S*.36,S*.49,d))*(.75+.5*smoothstep(8.,30.,d));float A=inst.w*6.283,e=.65+.5*fract(inst.w*7.);vec3 q=position;q.xz=mat2(cos(A),-sin(A),sin(A),cos(A))*(q.xz*vec2(1.,e));q.xz*=r;q.y*=r*(.55+.5*fract(inst.w*13.));
    v=wy;float j=.72+.5*fract(inst.w*31.);k=mix(vec3(.225,.190,.142),vec3(.27,.262,.245),step(.86,fract(inst.w*17.)))*j;gl_Position=projectionMatrix*viewMatrix*vec4(w.x+q.x,hh(w)+q.y-.001,-w.y+q.z,1.);}`,
   fragmentShader:`varying float v;varying vec3 k;uniform vec3 amb;void main(){gl_FragColor=vec4(k*mix(.42,1.12,v)*amb,1.);
   #include <colorspace_fragment>
   }`});
  m.userData.g=g;const o3=new T.Mesh(g,m);o3.frustumCulled=false;scena.add(o3);return m}
