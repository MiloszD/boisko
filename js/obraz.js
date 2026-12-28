// obraz.js: końcowy obraz: cienie w zakamarkach (SSAO), wygląd zdjęcia z 2004 r. (klawisz F)
import {T,OSZCZ} from './pom.js';
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export function obraz(r){
  const g=new T.PlaneGeometry(2,2),k=new T.OrthographicCamera(-1,1,1,-1,0,1),mk=f=>{const m=new T.ShaderMaterial({vertexShader:VS,fragmentShader:f.f,uniforms:f.u,depthTest:false,depthWrite:false}),s=new T.Scene();s.add(new T.Mesh(g,m));return{m,s}};
  let W=0,H=0,A,B,C;const cel=(w,h)=>{if(w===W&&h===H)return;W=w;H=h;[A,B,C].forEach(q=>q&&(q.depthTexture&&q.depthTexture.dispose(),q.dispose()));A=new T.WebGLRenderTarget(w,h,{type:T.UnsignedByteType,colorSpace:T.SRGBColorSpace,samples:OSZCZ?0:4,depthTexture:new T.DepthTexture(w,h,T.UnsignedIntType)});B=new T.WebGLRenderTarget(w>>1,h>>1,{minFilter:T.LinearFilter,magFilter:T.LinearFilter,depthBuffer:false});C=B.clone()};
  const LZ='uniform vec2 zz;float lz(float d){float n=d*2.-1.;return 2.*zz.x*zz.y/(zz.y+zz.x-n*(zz.y-zz.x));}';
  const ao=mk({u:{tZ:{value:null},zz:{value:new T.Vector2()},tn:{value:new T.Vector2()},px:{value:new T.Vector2()}},f:`varying vec2 u;uniform sampler2D tZ;uniform vec2 tn,px;${LZ}
   vec3 poz(vec2 q){float z=lz(texture2D(tZ,q).r);return vec3((q*2.-1.)*tn*z,-z);}
   void main(){vec3 p=poz(u);float z=-p.z;if(z>140.){gl_FragColor=vec4(1.);return;}vec2 e=px;vec3 a=poz(u+vec2(e.x,0.))-p,b=p-poz(u-vec2(e.x,0.)),c=poz(u+vec2(0.,e.y))-p,d=p-poz(u-vec2(0.,e.y));vec3 n=normalize(cross(abs(a.z)<abs(b.z)?a:b,abs(c.z)<abs(d.z)?c:d));
    float R=clamp(z*.035,.30,1.1),rs=min(R/(z*tn.y)*.5,.12),h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*6.283,s=0.;
    for(int i=0;i<9;i++){float t=(float(i)+.5)/9.,f=h+float(i)*2.39996;vec2 o=vec2(cos(f)*tn.y/tn.x,sin(f))*rs*sqrt(t);vec3 q=poz(u+o)-p;float l=length(q);s+=max(0.,dot(q,n)/(l+1e-4)-.10-.0012*z)*smoothstep(R*1.6,R*.5,l);}
    float zp=clamp(z/160.,0.,1.);gl_FragColor=vec4(1.-clamp(s/9.*2.3,0.,.75),floor(zp*255.)/255.,fract(zp*255.),1.);}`});
  const roz=mk({u:{tA:{value:null},px:{value:new T.Vector2()}},f:`varying vec2 u;uniform sampler2D tA;uniform vec2 px;float zz(vec4 c){return (c.g+c.b/255.)*160.;}void main(){vec4 c=texture2D(tA,u);float z=zz(c),s=c.r,w=1.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec4 q=texture2D(tA,u+vec2(float(i),float(j))*px*1.5);float g=exp(-abs(zz(q)-z)/(.05*z+.05));s+=q.r*g;w+=g;}gl_FragColor=vec4(vec3(s/w),1.);}`});
  const kon=mk({u:{tK:{value:null},tA:{value:null},tZ:{value:null},zz:{value:new T.Vector2()},px:{value:new T.Vector2()},film:{value:1},t:{value:0},si:{value:1}},f:`varying vec2 u;uniform sampler2D tK,tA,tZ;uniform vec2 px;uniform float film,t,si;${LZ}
   void main(){vec3 k=texture2D(tK,u).rgb;float z0=lz(texture2D(tZ,u).r),cs=mix(1.,texture2D(tA,u).r,si*smoothstep(150.,60.,z0));k*=cs;
    if(film>0.){vec2 c=u-.5;vec3 m=(texture2D(tK,u+px*vec2(1.3,.4)).rgb+texture2D(tK,u-px*vec2(1.3,.4)).rgb+texture2D(tK,u+px*vec2(-.4,1.3)).rgb+texture2D(tK,u-px*vec2(-.4,1.3)).rgb)*.25*cs;k=mix(k,m,.42*film);k*=1.-film*.20*pow(length(c*vec2(1.15,1.))*1.25,2.6);k=mix(vec3(dot(k,vec3(.2126,.7152,.0722))),k,1.+.07*film);}
    gl_FragColor=vec4(k,1.);
    #include <colorspace_fragment>
    float n=fract(sin(dot(gl_FragCoord.xy+t,vec2(12.9898,78.233)))*43758.5453)-.5;gl_FragColor.rgb+=n*(1./255.+film*.017*(1.-gl_FragColor.g*.6));}`});
  const v=new T.Vector2();
  return{ust:kon.m.uniforms,rysuj(sc,kam,t){r.getDrawingBufferSize(v);cel(v.x,v.y);r.setRenderTarget(A);r.clear();r.render(sc,kam);const info={calls:r.info.render.calls,triangles:r.info.render.triangles};const f=Math.tan(kam.fov*Math.PI/360),p=new T.Vector2(1/W,1/H);
    const q=ao.m.uniforms;q.tZ.value=A.depthTexture;q.zz.value.set(kam.near,kam.far);q.tn.value.set(f*kam.aspect,f);q.px.value.copy(p);if(kon.m.uniforms.si.value>0){r.setRenderTarget(B);r.render(ao.s,k);roz.m.uniforms.tA.value=B.texture;roz.m.uniforms.px.value.set(2/W,2/H);r.setRenderTarget(C);r.render(roz.s,k)}
    const o=kon.m.uniforms;o.tK.value=A.texture;o.tA.value=C.texture;o.tZ.value=A.depthTexture;o.zz.value.set(kam.near,kam.far);o.px.value.copy(p);o.t.value=(t*13.7)%97;r.setRenderTarget(null);r.render(kon.s,k);return info}}}
