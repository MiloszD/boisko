// swiatlo.js: słońce z 27.04.2004 ok. 19:11 (azymut i wysokość policzone), cień od zabudowy na zachodzie, niebo ze zdjęć
import {T,V,TELEFON} from './pom.js';
export const SLONCE=(()=>{const h=5.5*Math.PI/180;return V(-.866*Math.cos(h),.5*Math.cos(h),Math.sin(h)).normalize()})();
// wspólna zmienna: pozycja w świecie + linia cienia od bloków i drzew na zachodzie
const C=T.ShaderChunk;
C.common=C.common+'\nvarying vec3 vSw;\n';
C.project_vertex=C.project_vertex+`
{ vec4 qSw=vec4(transformed,1.0);
#ifdef USE_INSTANCING
 qSw=instanceMatrix*qSw;
#endif
 vSw=(modelMatrix*qSw).xyz; }
`;
export const LINIA={z0:{value:2.6},z1:{value:7.5}};
// łuna nie ma własnego cienia, więc maskę wysokości dostaje osobno
C.lights_fragment_begin=C.lights_fragment_begin.replaceAll('getDirectionalLightInfo( directionalLight, directLight );','getDirectionalLightInfo( directionalLight, directLight );\n\t\t#if UNROLLED_LOOP_INDEX > 0\n\t\tdirectLight.color*=smoothstep(2.0,8.5,vSw.y-4.*smoothstep(12.,36.,vSw.z)+vSw.x*.02);\n\t\t#endif').replaceAll('directLight.color *= ( directLight.visible && receiveShadow )',`{ float hS=vSw.y + (vSw.x)*0.02 - 4.*smoothstep(12.,36.,vSw.z); directLight.color*=smoothstep(1.3,6.4,hS); }
		directLight.color *= ( directLight.visible && receiveShadow )`);
export function swiatlo(scena){
  const s=new T.DirectionalLight(new T.Color(1.0,.60,.17),Math.PI*1.42); s.position.copy(SLONCE).multiplyScalar(220).add(V(0,0,0)); s.target.position.copy(V(0,0,8)); scena.add(s,s.target);
  s.castShadow=true; const c=s.shadow.camera; c.left=-120;c.right=120;c.top=45;c.bottom=-30;c.near=20;c.far=420; TELEFON?s.shadow.mapSize.set(2048,1024):s.shadow.mapSize.set(4096,2048); s.shadow.bias=-.0006; s.shadow.normalBias=.12; s.shadow.radius=3;
  const z=new T.DirectionalLight(new T.Color(1.0,.52,.20),Math.PI*.60); z.position.copy(V(-.30,.93,.12)).multiplyScalar(200); scena.add(z,z.target); // łuna z północnego zachodu: ociepla ściany północne
  const h=new T.HemisphereLight(new T.Color(.665,.70,.80),new T.Color(.47,.44,.39),Math.PI*.92); scena.add(h);
  return {s,h};
}
export function niebo(scena){
  const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{S:{value:SLONCE}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform vec3 S;
  vec3 l(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}
  void main(){vec3 n=normalize(d);float h=max(n.y,0.);float k=dot(normalize(vec3(n.x,0.,n.z)),normalize(vec3(S.x,0.,S.z)));
   // na wschodzie: róż nad horyzontem, mleczna biel, błękit; na południu i północy więcej błękitu
   vec3 hor=l(222.,206.,210.),dol=l(238.,228.,228.),sr=l(243.,245.,250.),gor=l(190.,216.,245.),zen=l(104.,152.,212.);
   float pd=smoothstep(-.3,.6,n.z);float w=smoothstep(mix(.97,.995,pd),mix(.35,.72,pd),-k)*(1.-smoothstep(.3,1.,k)*.5)*mix(.75,1.,pd); // bokiem do słońca
   sr=mix(sr,l(158.,200.,240.),w*.95);gor=mix(gor,l(104.,160.,222.),w*.95);dol=mix(dol,l(196.,214.,234.),w*.8);hor=mix(hor,l(214.,212.,220.),w*.6);
   vec3 c=mix(hor,dol,smoothstep(0.,.07,h));c=mix(c,sr,smoothstep(.05,.2,h));c=mix(c,gor,smoothstep(mix(.30,.16,w),mix(.75,.5,w),h));c=mix(c,zen,smoothstep(.4,1.,h));
   float g=max(dot(n,normalize(S)),0.);c+=l(255.,214.,150.)*(pow(g,6.)*.35+pow(g,60.)*.6);
   gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
  }`});
  const o=new T.Mesh(new T.SphereGeometry(1,48,32),m);o.frustumCulled=false;o.renderOrder=-10;scena.add(o);
  scena.fog=new T.Fog(new T.Color().setRGB(222/255,212/255,216/255,T.SRGBColorSpace),90,900);
}
