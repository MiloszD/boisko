// odbicia.js: szyby i lakier odbijają otoczenie (sześcian zapisany raz po zbudowaniu sceny)
import {T,V} from './pom.js';
export const ODB={value:null};
const CIALO=`
 { float sz=texture2D(tS,vMapUv).r; if(sz>.01){ vec3 Vw=normalize(vSw-cameraPosition),Nw=inverseTransformDirection(normal,viewMatrix);
   vec2 ce=floor(vMapUv*kom); vec3 ha=fract(sin(vec3(dot(ce,vec2(127.1,311.7)),dot(ce,vec2(269.5,183.3)),dot(ce,vec2(419.2,371.9))))*43758.5453)-.5; Nw=normalize(Nw+ha*rozrzut);
   vec3 R=reflect(Vw,Nw); float F=moc+(1.-moc)*pow(1.-max(dot(-Vw,Nw),0.),5.); vec3 o=textureCube(tE,R).rgb; outgoingLight=mix(outgoingLight,o,clamp(sz*F,0.,1.)); } }
 #include <opaque_fragment>`;
export function odbija(m,maska,{kom=[1,1],rozrzut=0,moc=.2}={}){m.onBeforeCompile=s=>{s.uniforms.tE=ODB;s.uniforms.tS={value:maska};s.uniforms.kom={value:new T.Vector2(...kom)};s.uniforms.rozrzut={value:rozrzut};s.uniforms.moc={value:moc};
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform samplerCube tE;uniform sampler2D tS;uniform vec2 kom;uniform float rozrzut,moc;').replace('#include <opaque_fragment>',CIALO)};m.customProgramCacheKey=()=>'odb';return m}
export function zapiszOtoczenie(r,sc,ukryj=[]){const t=new T.WebGLCubeRenderTarget(256,{type:['EXT_color_buffer_float','EXT_color_buffer_half_float'].some(e=>r.extensions.has(e))?T.HalfFloatType:T.UnsignedByteType,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter}),k=new T.CubeCamera(.5,900,t);k.position.copy(V(6,-2,5));ukryj.forEach(o=>o.visible=false);const c=new T.WebGLCubeRenderTarget(4);ODB.value=c.texture;k.update(r,sc);ukryj.forEach(o=>o.visible=true);ODB.value=t.texture}
