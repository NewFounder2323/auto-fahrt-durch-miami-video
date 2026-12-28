import * as T from 'three';
import {EffectComposer} from 'three/addons/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/addons/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/addons/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/addons/postprocessing/OutputPass.js';
import {ShaderPass} from 'three/addons/postprocessing/ShaderPass.js';
import {Reflector} from 'three/addons/objects/Reflector.js';
import {mergeGeometries,toCreasedNormals} from 'three/addons/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {CITIES} from './cities.js';import {landmark} from './landmarks.js';
const CT=CITIES.find(c=>c.key===(new URLSearchParams(location.search).get('city')||'miami'));if(!CT)throw new Error('Stadt fehlt in cities.js');
const LT='AÇÉĞİŞıÖÜőŁ';await Promise.all(['Pac','Ant'].map(f=>document.fonts.load('40px '+f,'A'+LT)));
const W=1080,H=1920;const ORT=CT.ort||'allee',NASS=['hafen','fluss','strand'].includes(ORT),KANTE={hafen:-9.6,fluss:-9.4,strand:-17}[ORT];
let seed=7+[...CT.key].reduce((a,b)=>a*31+b.charCodeAt(0)|0,0)%9973*(CT.key==='miami'?0:1);if(seed<1)seed=1-seed;const R=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
const rr=(a,b)=>a+(b-a)*R(), pick=a=>a[Math.floor(R()*a.length)];
const lerp=(a,b,t)=>a+(b-a)*t, sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const r=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});
r.setSize(W,H);r.toneMapping=T.ACESFilmicToneMapping;r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;
const scene=new T.Scene(),cam=new T.PerspectiveCamera(60,W/H,.4,4000);
scene.fog=new T.Fog(0xffaa88,60,700);
const V=(x,y,z)=>new T.Vector3(x,y,z);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.8,...o});
const mesh=(g,m,p,parent,sh=true)=>{const a=new T.Mesh(g,m);if(p)a.position.set(...p);a.castShadow=sh;a.receiveShadow=true;parent&&parent.add(a);return a};
const box=(w,h,d,m,p,parent,sh)=>mesh(new T.BoxGeometry(w,h,d),m,p,parent,sh);
function cv(w,h,f,rep){const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep){t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...rep)}return t}
const data=(t)=>{t.colorSpace=T.NoColorSpace;return t};
function nrm(w,h,draw,str,noise,rep){return data(cv(w,h,(c)=>{draw(c,w,h);const I=c.getImageData(0,0,w,h),d=I.data,H=new Float32Array(w*h);for(let i=0;i<w*h;i++)H[i]=d[i*4]/255+(Math.random()-.5)*noise;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,dx=(H[y*w+(x+1)%w]-H[y*w+(x+w-1)%w])*str,dy=(H[((y+1)%h)*w+x]-H[((y+h-1)%h)*w+x])*str,l=1/Math.hypot(dx,dy,1);d[i*4]=(-dx*l*.5+.5)*255;d[i*4+1]=(dy*l*.5+.5)*255;d[i*4+2]=(l*.5+.5)*255;d[i*4+3]=255}c.putImageData(I,0,0)},rep))}
{let q=11;const m=Math.random;Math.random=()=>{q=(q*48271)%2147483647;return q/2147483647}}
const blobs=(c,w,h,n,r0,r1,f)=>{for(let i=0;i<n;i++){const x=Math.random()*w,y=Math.random()*h,q=r0+Math.random()*(r1-r0);for(const ox of[-w,0,w])for(const oy of[-h,0,h]){if(x+ox<-q||x+ox>w+q||y+oy<-q||y+oy>h+q)continue;const g=c.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,q);const k=f(i);g.addColorStop(0,k[0]);g.addColorStop(1,k[1]);c.fillStyle=g;c.fillRect(x+ox-q,y+oy-q,q*2,q*2)}}};
const cracks=(c,w,h,col,lw)=>{let q=5;const R2=()=>{q=(q*16807)%2147483647;return q/2147483647};c.strokeStyle=col;for(let i=0;i<9;i++){let x=R2()*w,y=R2()*h,a=R2()*7;c.lineWidth=lw*(1+R2());c.beginPath();c.moveTo(x,y);for(let k=0;k<26;k++){a+=(R2()-.5)*1.1;x+=Math.cos(a)*22;y+=Math.sin(a)*22;c.lineTo(x,y)}c.stroke()}};
const stucco=nrm(512,512,(c,w,h)=>{c.fillStyle='#808080';c.fillRect(0,0,w,h);blobs(c,w,h,900,4,16,i=>i%2?['rgba(255,255,255,.16)','rgba(255,255,255,0)']:['rgba(0,0,0,.16)','rgba(0,0,0,0)'])},2.2,.1,[5,4]);
// night-controlled materials
const glow=[];const G=(m,day,night)=>{glow.push([m,day,night]);return m};
const neon=(c,d=.7,n=3.2)=>G(new T.MeshStandardMaterial({color:0x222222,emissive:c,roughness:.5}),d,n);
// ---------- sky
const skyU={top:{value:new T.Color()},mid:{value:new T.Color()},low:{value:new T.Color()},sunC:{value:new T.Color()},sun:{value:V(0,.1,-1)},stars:{value:0},sunK:{value:1},cl:{value:new T.Color()}};
const sky=new T.Mesh(new T.SphereGeometry(3000,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:skyU,
vertexShader:`varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
fragmentShader:`varying vec3 d;uniform vec3 top,mid,low,sunC,sun,cl;uniform float stars,sunK;
float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*n(p);p=p*2.1+3.;a*=.5;}return s;}
void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(low,mid,smoothstep(0.,.2,y));c=mix(c,top,smoothstep(.16,.62,y));
float s=dot(v,normalize(sun));c+=sunC*sunK*(pow(max(s,0.),14.)*.35+pow(max(s,0.),120.)*.6);
vec2 q=vec2(atan(v.x,-v.z)*3.,v.y*13.);float k=fb(q*vec2(1.1,1.)+vec2(2.,0.));float m=smoothstep(.5,.78,k)*smoothstep(.03,.12,y)*(1.-smoothstep(.45,.75,y));
c=mix(c,cl*(1.+.6*pow(max(s,0.),6.)),m*.75);
c+=sunC*sunK*5.*smoothstep(.9982,.9987,s)*(1.-m*.6);
vec2 g=floor(v.xy/max(.2,abs(v.z))*260.);float st=step(.9975,h(g))*h(g+7.);c+=stars*st*smoothstep(.12,.4,y)*(1.-m);
gl_FragColor=vec4(c,1.);}`}));
scene.add(sky);
const hemi=new T.HemisphereLight(0xffffff,0x887766,1),sun=new T.DirectionalLight(0xffffff,3);
sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-38,right:38,top:38,bottom:-38,near:1,far:260});sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;
scene.add(hemi,sun,sun.target);
// ---------- car
function carGeo(){
 const s=new T.Shape();s.moveTo(-2.2,.3);s.lineTo(-1.83,.27);s.absarc(-1.38,.36,.45,Math.PI*1.06,-Math.PI*.06,true);s.lineTo(.93,.24);s.absarc(1.38,.36,.45,Math.PI*1.06,-Math.PI*.06,true);
 s.lineTo(2.15,.25);s.quadraticCurveTo(2.34,.3,2.34,.5);s.quadraticCurveTo(2.32,.68,2.0,.76);s.quadraticCurveTo(1.4,.92,.72,.95);
 s.lineTo(.6,.9);s.lineTo(.55,.5);s.lineTo(-1.0,.5);s.lineTo(-1.08,.93);s.quadraticCurveTo(-1.3,1.02,-1.7,1.0);s.quadraticCurveTo(-2.2,.98,-2.3,.9);s.quadraticCurveTo(-2.24,.7,-2.32,.55);s.quadraticCurveTo(-2.32,.35,-2.2,.3);
 const g=new T.ExtrudeGeometry(s,{depth:1.64,bevelEnabled:true,bevelSize:.12,bevelOffset:-.12,bevelThickness:.12,bevelSegments:5,curveSegments:18});g.translate(0,0,-.82);
 const d=new T.Shape();d.moveTo(-1.12,.42);d.lineTo(.82,.42);d.lineTo(.8,.9);d.quadraticCurveTo(-.2,.86,-1.14,.98);d.lineTo(-1.12,.42);
 const mk=z=>{const q=new T.ExtrudeGeometry(d,{depth:.09,bevelEnabled:true,bevelSize:.03,bevelOffset:-.03,bevelThickness:.03,bevelSegments:4,curveSegments:10});q.translate(0,0,z);return q};
 return [g,mk(.825),mk(-.915)].map(g=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i);let k=1-.13*sm(.5,1.02,y)-.05*sm(.45,.2,y);const e=Math.max(0,Math.abs(x)-1.5)/.84;k*=1-.17*e*e;p.setZ(i,p.getZ(i)*k)}return toCreasedNormals(g,.55)});
}
const CG=carGeo(),dark=M(0x0b0b0d,{roughness:.6}),chrome=M(0xdddddd,{metalness:1,roughness:.15}),leather=M(0xe9d3b4,{roughness:.55}),skin=M(0xc98d66,{roughness:.6});
const tailM=new T.MeshStandardMaterial({color:0x440000,emissive:0xff0006,emissiveIntensity:1.25}),headM=new T.MeshStandardMaterial({color:0xffffff,emissive:0xfff0d0,emissiveIntensity:1.9});
const tyre=new T.CylinderGeometry(.35,.35,.24,36).rotateX(Math.PI/2);
const plate=cv(256,128,(c)=>{c.fillStyle='#f7f7ee';c.fillRect(0,0,256,128);c.fillStyle='#0a7d5a';c.font='70px Ant,"WenQuanYi Zen Hei","DejaVu Sans",sans-serif';c.textAlign='center';c.fillText(CT.plate,128,92,232)});
function mkCar(color,hero){
 const g=new T.Group(),b=new T.Group();g.add(b);b.rotation.y=Math.PI/2; // front -> -z
 const paint=new T.MeshPhysicalMaterial({color:0xb80a1e,metalness:.55,roughness:.38,clearcoat:1,clearcoatRoughness:.06,envMapIntensity:1.25,normalMap:nrm(256,256,(c)=>{c.fillStyle='#808080';c.fillRect(0,0,256,256)},1,.5,[5,5]),normalScale:new T.Vector2(.16,.16)});
 CG.forEach(q=>mesh(q,paint,null,b));
 box(3.9,.3,1.5,dark,[0,.4,0],b,false);
 // lights
 [-1,1].forEach(s=>{
  const h=mesh(new RoundedBoxGeometry(.12,.12,.4,3,.05),headM,[2.25,.6,s*.5],b,false);h.rotation.y=-s*.28;h.rotation.z=.3;
  const m=mesh(new RoundedBoxGeometry(.16,.12,.2,3,.05),paint,[.62,1.0,s*.94],b);
  box(.02,.1,.1,dark,[-2.34,.33,s*.5],b,false);const ex=mesh(new T.CylinderGeometry(.05,.05,.12,16).rotateZ(Math.PI/2),chrome,[-2.38,.33,s*.56],b,false);
  box(.2,.022,.025,chrome,[-.6,.78,s*.905],b,false);
 });
 mesh(new RoundedBoxGeometry(.05,.2,1.42,4,.02),new T.MeshPhysicalMaterial({color:0x08080a,roughness:.12,clearcoat:1}),[-2.285,.79,0],b,false);
 [-1,1].forEach(q=>{for(let k=0;k<3;k++){const z=q*(.36+k*.135);[-.055,.055].forEach(y=>box(.03,.016,.105,tailM,[-2.312,.79+y,z],b,false));[-.045,.045].forEach(o=>box(.03,.11,.014,tailM,[-2.312,.79,z+o],b,false))}});
 {const gt=cv(256,128,(c)=>{c.fillStyle='#000';c.fillRect(0,0,256,128);c.scale(2,1);const g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'rgba(255,16,24,1)');g.addColorStop(.35,'rgba(150,4,12,1)');g.addColorStop(1,'rgba(0,0,0,1)');c.fillStyle=g;c.fillRect(0,0,128,128)});
 [-1,1].forEach(q=>{const m=new T.Mesh(new T.PlaneGeometry(1.25,.85),new T.MeshBasicMaterial({map:gt,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.5,fog:false}));m.rotation.y=-Math.PI/2;m.position.set(-2.42,.79,q*.5);m.renderOrder=6;b.add(m)})}
 box(.02,.012,.52,tailM,[-2.312,.79,0],b,false);
 const sp0=mesh(new RoundedBoxGeometry(.2,.035,1.3,4,.016),paint,[-2.12,1.035,0],b);sp0.rotation.z=-.16;box(.03,.012,.3,tailM,[-2.215,1.05,0],b,false);
 box(.16,.17,1.36,dark,[-2.26,.33,0],b,false);for(let k=-3;k<=3;k++)box(.2,.13,.02,M(0x1a1a1e,{roughness:.4}),[-2.3,.31,k*.15],b,false);
 box(.012,.008,1.36,dark,[-2.31,.655,0],b,false);
 box(.05,.17,1.0,dark,[2.31,.42,0],b,false);
 box(.05,.03,1.0,chrome,[2.325,.52,0],b,false);
 const pl=mesh(new T.PlaneGeometry(.44,.2),M(0xffffff,{map:plate}),[-2.345,.53,0],b,false);pl.rotation.y=-Math.PI/2;
 // interior
 const ws=new T.Group();b.add(ws);ws.position.set(.74,.92,0);ws.rotation.z=.62;
 const glass=new T.MeshPhysicalMaterial({color:0xbfe0ee,transparent:true,opacity:.14,roughness:.02,metalness:0,envMapIntensity:1.5,side:2,depthWrite:false});
 const gl=mesh(new T.PlaneGeometry(1.42,.56),glass,[0,.29,0],ws,false);gl.rotation.y=Math.PI/2;
 box(.045,.045,1.5,dark,[0,.58,0],ws);[-1,1].forEach(s=>box(.045,.58,.045,dark,[0,.29,s*.735],ws));
 [-1,1].forEach(s=>{ // seats
  const st=mesh(new RoundedBoxGeometry(.55,.16,.56,4,.07),leather,[-.38,.56,s*.37],b);
  const bk=mesh(new RoundedBoxGeometry(.17,.62,.54,4,.07),leather,[-.72,.82,s*.37],b);bk.rotation.z=.2;
  const hr=mesh(new RoundedBoxGeometry(.11,.2,.28,4,.05),leather,[-.82,1.18,s*.37],b);
  const rh=mesh(new T.TorusGeometry(.17,.022,10,24,Math.PI),chrome,[-1.08,.98,s*.37],b);rh.rotation.y=Math.PI/2;
 });
 mesh(new RoundedBoxGeometry(.34,.2,1.5,4,.07),dark,[.55,.86,0],b);box(.3,.5,1.62,dark,[.5,.62,0],b,false);box(1.5,.04,1.6,dark,[-.2,.53,0],b,false);
 {const scr=cv(512,128,(c)=>{c.fillStyle='#07101c';c.fillRect(0,0,512,128);c.lineWidth=7;[[70,'#20e6ff','65'],[210,'#ff2fa0','3']].forEach(([X,k,t])=>{c.strokeStyle=k;c.beginPath();c.arc(X,68,48,2.4,6.2);c.stroke();c.fillStyle='#fff';c.font='40px Ant,"WenQuanYi Zen Hei","DejaVu Sans",sans-serif';c.textAlign='center';c.fillText(t,X,84)});c.fillStyle='#ff9a4a';c.font='34px Ant,"WenQuanYi Zen Hei","DejaVu Sans",sans-serif';c.fillText('♪ '+CT.radio+'',385,56);for(let i=0;i<14;i++){c.fillStyle='#20e6ff';const h=8+((i*37)%30);c.fillRect(300+i*13,112-h,8,h)}});
 const q=mesh(new T.PlaneGeometry(.62,.14),new T.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:scr,emissiveIntensity:.9}),[.372,.885,-.12],b,false);q.rotation.y=-Math.PI/2}
 // driver on left: car heading -z, left = -x ; in b-space left is -z
 const sw=new T.Group();b.add(sw);sw.position.set(.27,.9,-.37);sw.rotation.order='YZX';sw.rotation.y=-Math.PI/2;
 const swi=new T.Group();sw.add(swi);sw.rotation.z=0;sw.rotation.set(0,-Math.PI/2,0);const tilt=new T.Group();sw.add(tilt);tilt.rotation.x=.35;tilt.add(swi);
 mesh(new T.TorusGeometry(.17,.017,12,40),dark,[0,0,0],swi);mesh(new T.CylinderGeometry(.05,.05,.03,20).rotateX(Math.PI/2),chrome,[0,0,0],swi);
 [0,2.1,-2.1].forEach(a=>{const q=box(.16,.025,.012,chrome,[Math.cos(a-1.57)*.085,Math.sin(a-1.57)*.085,0],swi);q.rotation.z=a-1.57});
 const people=new T.Group();b.add(people);
 [[-1,0x1d2a55,0x23160f],[1,0xf4f4f0,0x8a5328]].forEach(([s,sh,hair])=>{
  const tr=mesh(new T.CapsuleGeometry(.17,.3,6,16),M(sh),[-.52,.86,s*.37],people);tr.scale.set(.75,1,1.15);
  mesh(new T.CylinderGeometry(.05,.06,.12,12),skin,[-.52,1.16,s*.37],people);
  const hd=mesh(new T.SphereGeometry(.115,24,18),skin,[-.5,1.3,s*.37],people);hd.scale.set(1,1.15,.88);
  const hm=mesh(new T.SphereGeometry(.128,24,18,0,7,0,1.75),M(hair,{roughness:.9}),[-.52,1.32,s*.37],people);hm.rotation.z=.45;hm.scale.set(1,1.1,.92);
  if(s>0){for(let i=0;i<5;i++){const q=mesh(new T.CapsuleGeometry(.03,.2,4,8),M(hair),[-.66-i*.012,1.2,s*.37-.07+i*.035],people);q.rotation.z=-.7}}
  const gs=box(.03,.045,.2,dark,[-.385,1.315,s*.37],people);
 });
 const arms=new T.Group();b.add(arms);
 [[-.14],[.14]].forEach(([o])=>{const a=V(-.45,.98,-.37+o*1.5),e=V(.24,.95,-.37+o*1.12),m=a.clone().lerp(e,.5);
  const q=mesh(new T.CylinderGeometry(.028,.045,a.distanceTo(e),16),skin,m.toArray(),arms);q.quaternion.setFromUnitVectors(V(0,1,0),e.clone().sub(a).normalize());
  const pm=mesh(new T.SphereGeometry(.042,16,12),skin,[.235,.955,-.37+o*1.13],arms);pm.scale.set(1.1,.75,.95);
  for(let k=0;k<4;k++){const an=(o>0?.05:Math.PI-.05)+(o>0?1:-1)*(k*.12-.02),fz=-.37+Math.cos(an)*.17,fy=.905+Math.sin(an)*.17*.94;const fg=mesh(new T.TorusGeometry(.024,.0115,8,14,4.4),skin,[.262+Math.sin(an)*.05,fy,fz],arms);fg.rotation.x=o>0?.3:-.3;fg.rotation.y=.2;fg.rotation.z=1.2}});
 const wheels=[];[[1.38,1],[1.38,-1],[-1.38,1],[-1.38,-1]].forEach(([x,s])=>{const w=new T.Group();w.position.set(x,.35,s*.8);b.add(w);
  mesh(tyre,dark,null,w);const rim=mesh(new T.CylinderGeometry(.25,.25,.03,32).rotateX(Math.PI/2),M(0x26262a,{metalness:.8,roughness:.4}),[0,0,s*.11],w,false);
  for(let i=0;i<5;i++){const sp=box(.055,.25,.03,chrome,[Math.sin(i*1.2566)*.12,Math.cos(i*1.2566)*.12,s*.125],w,false);sp.rotation.z=-i*1.2566}
  const rg=mesh(new T.TorusGeometry(.25,.018,8,36),chrome,[0,0,s*.12],w,false);wheels.push(w)});
 return {g,b,wheels,people,arms,swi,ws};
}
const hero=mkCar(0xe3122f,true);scene.add(hero.g);
const spot=new T.SpotLight(0xffe6bb,0,60,.42,.7,1.3);spot.position.set(0,.7,-2.4);spot.target.position.set(0,-.3,-14);hero.g.add(spot,spot.target);
const parkedCols=[0x37c6c0,0xf5f3ec,0xf2b632,0x2c3e70,0xff7fa8,0x222226,0xb9d8ea];
// ---------- palms
function palmGeos(){
 const cur=new T.CatmullRomCurve3([V(0,0,0),V(.12,2.6,0),V(.45,5.2,.05),V(1.05,8,.1)]);
 const tg=new T.TubeGeometry(cur,28,.16,9);const p=tg.attributes.position;
 for(let i=0;i<=28;i++){const c=cur.getPointAt(i/28);const k=(1.35-.55*i/28)*(i%2?.93:1.05)*(i<2?1.35:1);for(let j=0;j<=9;j++){const q=i*10+j;p.setXYZ(q,c.x+(p.getX(q)-c.x)*k,p.getY(q),c.z+(p.getZ(q)-c.z)*k)}}tg.computeVertexNormals();
 const pos=[],nor=[],top=V(1.05,8,.1);
 for(let f=0;f<17;f++){const a=f/17*Math.PI*2*2.0+R()*.3,up=lerp(1.15,-.35,f/17)+rr(-.1,.1),L=rr(2.7,3.4),dir=V(Math.cos(a),0,Math.sin(a)),side=V(-dir.z,0,dir.x);
  const pt=t=>top.clone().addScaledVector(dir,L*t*Math.cos(up*.75)).add(V(0,L*(Math.sin(up)*t-.85*t*t),0));
  for(let i=1;i<26;i++){const t=i/26,A=pt(t-.018),B=pt(t+.018),l=.72*Math.pow(Math.sin(Math.PI*Math.min(1,t*.86+.12)),.6);
   for(const s of[-1,1]){const C=pt(Math.min(1.08,t+.13)).addScaledVector(side,s*l).add(V(0,-.3*l-.08*R(),0));
    const N=B.clone().sub(A).cross(C.clone().sub(A)).normalize();if(N.y<0)N.negate();pos.push(...A,...B,...C);for(let k=0;k<3;k++)nor.push(N.x,N.y,N.z)}}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));
 return [tg,g];
}
function treeGeos(){const cur=new T.CatmullRomCurve3([V(0,0,0),V(.05,1.6,.03),V(-.05,3.2,0),V(.05,4.8,.05)]),tubes=[new T.TubeGeometry(cur,12,.17,9)];for(let i=0;i<5;i++){const a=i*1.257;tubes.push(new T.TubeGeometry(new T.CatmullRomCurve3([V(0,2.9+i*.2,0),V(Math.cos(a)*.7,4.2+i*.15,Math.sin(a)*.7),V(Math.cos(a)*1.5,5.3,Math.sin(a)*1.5)]),8,.07,6))}
 const pos=[],nor=[],bl=[[0,6.3,0,1.7]];for(let i=0;i<6;i++){const a=i*1.047;bl.push([Math.cos(a)*1.5,5.4+R()*.7,Math.sin(a)*1.5,1.25])}
 for(let i=0;i<1300;i++){const b=bl[i%bl.length],n=V(R()-.5,R()-.5,R()-.5).normalize(),q=V(b[0],b[1],b[2]).addScaledVector(n,b[3]*(.72+.3*R())),u=V(R()-.5,R()-.5,R()-.5).normalize(),w=n.clone().cross(u).normalize(),e=u.multiplyScalar(.27);const nn=n.clone().add(V(0,.4,0)).normalize();
  for(const v of[q.clone().sub(e),q.clone().add(e),q.clone().addScaledVector(w,.42)]){pos.push(v.x,v.y,v.z);nor.push(nn.x,nn.y,nn.z)}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));return [mergeGeometries(tubes),g]}
const [pT,pL]=CT.trees==='palm'?palmGeos():treeGeos();
const trunkM=M(0x7a6350,{roughness:.95,normalMap:nrm(128,512,(c,w,h)=>{for(let i=0;i<16;i++){const g=c.createLinearGradient(0,i*32,0,i*32+32);g.addColorStop(0,'#fff');g.addColorStop(.8,'#555');g.addColorStop(1,'#111');c.fillStyle=g;c.fillRect(0,i*32,w,32)}},3,.12,[1,1])}),leafM=M(CT.trees==='cherry'?0xf59ac0:CT.trees==='tree'?0x3d6e33:0x3f7f35,{roughness:.6,side:2});
function palms(list,parent){[[pT,trunkM],[pL,leafM]].forEach(([g,m])=>{for(let c=0;c<list.length;c+=14){const L=list.slice(c,c+14),im=new T.InstancedMesh(g,m,L.length),o=new T.Object3D();L.forEach(([x,z,s,ro,y=0],i)=>{o.position.set(x,y,z);o.scale.setScalar(s);o.rotation.y=ro;o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.castShadow=im.receiveShadow=true;im.computeBoundingSphere();parent.add(im)}})}
// ---------- reflector overlay
function refl(w,l,y,z,parent,water){
 const f=new Reflector(new T.PlaneGeometry(w,l,4,Math.round(l/8)),{textureWidth:720,textureHeight:1280,clipBias:.002,multisample:0,shader:{name:'R',uniforms:{color:{value:null},tDiffuse:{value:null},textureMatrix:{value:null},K:{value:.3},time:{value:0}},
 vertexShader:`uniform mat4 textureMatrix;varying vec4 u;varying vec3 w;void main(){u=textureMatrix*vec4(position,1.);w=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform sampler2D tDiffuse;uniform float K,time;varying vec4 u;varying vec3 w;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){vec2 p=u.xy/u.w;vec3 vd=normalize(cameraPosition-w);float dist=length(cameraPosition-w);float fr=.12+.88*pow(1.-max(vd.y,0.),4.);vec3 c=vec3(0.);
 ${water?`float a=min(1.,60./dist);vec2 o=vec2(n(w.xz*vec2(.5,1.2)+time*1.2)-.5,n(w.xz*vec2(.35,.9)-time)-.5);p+=o*vec2(.02,.06)*mix(.35,1.,a);for(int i=-4;i<=4;i++)c+=texture2D(tDiffuse,p+vec2(0.,float(i)*.006)).rgb;c/=9.;fr=max(fr,.25);`
 :`float pud=smoothstep(.5,.66,n(w.xz*vec2(.42,.3)+3.)*.7+n(w.xz*1.7)*.3);float grit=n(w.xz*vec2(26.,17.))-.5;float sp=mix(.013,.0022,pud);p.x+=grit*mix(.016,.0015,pud);p.y+=(n(w.xz*vec2(5.,9.)+time*.6)-.5)*.006;
 float ws=0.;for(int i=-7;i<=7;i++){float fi=float(i);float wt=exp(-fi*fi*.05);c+=min(texture2D(tDiffuse,p+vec2(grit*fi*.0012,fi*sp)).rgb,vec3(4.))*wt;ws+=wt;}c/=ws;fr=mix(fr*.55,.22+fr*1.05,pud);`}
 gl_FragColor=vec4(c*fr*K,1.);}`}});
 f.rotation.x=-Math.PI/2;f.position.set(0,y,z);f.material.transparent=true;f.material.blending=T.AdditiveBlending;f.material.depthWrite=false;f.material.toneMapped=false;f.renderOrder=2;f.material.polygonOffset=true;f.material.polygonOffsetFactor=-2;f.material.polygonOffsetUnits=-40;parent.add(f);return f}
// ---------- city
const city=new T.Group();scene.add(city);const L=1560,Z0=60;
const asph=(rep)=>cv(512,512,(c)=>{c.fillStyle='#3b3a40';c.fillRect(0,0,512,512);for(let i=0;i<26000;i++){const v=40+R()*50|0;c.fillStyle=`rgba(${v},${v},${v+4},.5)`;c.fillRect(R()*512,R()*512,2,2)}},rep);
const flat=(w,l,m,x,y,z,p)=>{const a=mesh(new T.PlaneGeometry(w,l,w>8&&w<50?4:1,l>100?Math.round(l/8):1),m,[x,y,z],p,false);a.rotation.x=-Math.PI/2;return a};
const zc=Z0-L/2;
flat(13,L,M(0xffffff,{map:cv(2048,2048,(c,w,h)=>{c.fillStyle='#2c2c31';c.fillRect(0,0,w,h);blobs(c,w,h,60,120,420,i=>i%2?['rgba(70,68,72,.3)','rgba(70,68,72,0)']:['rgba(10,10,14,.34)','rgba(10,10,14,0)']);for(const X of[.24,.4,.6,.76]){const g=c.createLinearGradient(w*(X-.06),0,w*(X+.06),0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.5,'rgba(8,8,10,.4)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(w*(X-.06),0,w*.12,h)}
 for(let i=0;i<170000;i++){const v=30+Math.random()*85|0;c.fillStyle=`rgba(${v},${v},${v+5},.5)`;c.fillRect(Math.random()*w,Math.random()*h,2.4,2.4)}c.fillStyle='rgba(14,14,17,.7)';c.fillRect(w*.56,h*.3,w*.2,h*.16);c.fillRect(w*.2,h*.7,w*.15,h*.1);cracks(c,w,h,'rgba(6,6,8,.9)',3)},[1,L/13]),
 normalMap:nrm(1024,1024,(c,w,h)=>{c.fillStyle='#808080';c.fillRect(0,0,w,h);for(let i=0;i<60000;i++){c.fillStyle=i%2?'rgba(255,255,255,.35)':'rgba(0,0,0,.35)';c.fillRect(Math.random()*w,Math.random()*h,2,2)}cracks(c,w,h,'#5a5a5a',2)},1.5,.1,[1,L/13]),normalScale:new T.Vector2(.6,.6),
 roughnessMap:data(cv(1024,1024,(c,w,h)=>{c.fillStyle='rgb(0,165,0)';c.fillRect(0,0,w,h);blobs(c,w,h,46,70,230,i=>i%3?['rgba(0,50,0,.75)','rgba(0,50,0,0)']:['rgba(0,235,0,.6)','rgba(0,235,0,0)'])},[1,L/13])),roughness:1}),0,0,zc,city);
const lineY=M(0xf2b21c),lineW=M(0xf0f0f0);
[-.12,.12].forEach(x=>flat(.1,L,lineY,x,.012,zc,city));[-3.9,3.9].forEach(x=>flat(.09,L,lineW,x,.012,zc,city));
const dash=[];for(let z=0;z>-L;z-=6){[-5.1,5.1].forEach(x=>{const g=new T.PlaneGeometry(2.4,.09).rotateX(-Math.PI/2);g.translate(x,.013,z);dash.push(g)})}mesh(mergeGeometries(dash),lineW,null,city,false);
for(const z of[-95,-215,-335,-455,-575,-695,-815,-935,-1055,-1175])for(let i=0;i<9;i++)flat(.55,3.2,lineW,-5+i*1.25,.014,z,city);
const pave=cv(512,512,(c,w,h)=>{for(let a=0;a<4;a++)for(let b=0;b<4;b++){const v=.9+Math.random()*.14;c.fillStyle=`rgb(${196*v|0},${150*v|0},${138*v|0})`;c.fillRect(a*128,b*128,128,128)}blobs(c,w,h,50,20,90,i=>['rgba(50,30,30,.2)','rgba(50,30,30,0)']);for(let i=0;i<22000;i++){c.fillStyle=i%2?'rgba(255,240,230,.18)':'rgba(40,20,20,.18)';c.fillRect(Math.random()*w,Math.random()*h,2,2)}c.strokeStyle='rgba(60,35,32,.8)';c.lineWidth=5;for(let i=0;i<=4;i++){c.strokeRect(i*128,-9,128,600);c.strokeRect(-9,i*128,600,128)}},[2,L/3.3]);
const paveN=nrm(512,512,(c,w,h)=>{c.fillStyle='#b0b0b0';c.fillRect(0,0,w,h);c.strokeStyle='#202020';c.lineWidth=7;for(let i=0;i<=4;i++){c.strokeRect(i*128,-9,128,600);c.strokeRect(-9,i*128,600,128)}},2.5,.12,[2,L/3.3]);
const pm=M(0xffffff,{map:pave,normalMap:paveN,roughness:.55});box(6.6,.16,L,pm,[9.8,.08,zc],city,false);box(3,.16,L,pm,[-8,.08,zc],city,false);
const grassT=cv(256,256,(c)=>{c.fillStyle='#4f8a3a';c.fillRect(0,0,256,256);for(let i=0;i<9000;i++){c.fillStyle=pick(['#5c9a42','#3f7630','#6aa84b']);c.fillRect(R()*256,R()*256,1.5,4)}},[4,L/4]);
if(ORT==='allee')flat(13,L,M(0xffffff,{map:grassT}),-16,.12,zc,city);else if(ORT==='stadt')box(4,.16,L,pm,[-11.4,.08,zc],city,false);
const sandT=cv(256,256,(c)=>{c.fillStyle='#ecd6ab';c.fillRect(0,0,256,256);for(let i=0;i<9000;i++){c.fillStyle=pick(['#f6e4bf','#dcc293','#e6cd9d']);c.fillRect(R()*256,R()*256,2,2)}},[10,L/6]);
if(ORT==='strand')flat(8,L+600,M(0xffffff,{map:sandT}),-13.4,.1,zc,city);else if(ORT!=='allee');else if(CT.left==='beach')flat(45,L+600,M(0xffffff,{map:sandT}),-44,.1,zc,city);else if(CT.left==='park')flat(420,L+600,M(CT.trees==='palm'?0xffffff:0x6c8f58,{map:CT.trees==='palm'?sandT:grassT}),-231,.1,zc,city);
if(ORT==='allee')box(.5,.45,L,M(0xf3e4cd),[-22,.25,zc],city);
if(NASS)flat(2400,3600,M(ORT==='strand'?0x06566e:0x0a2440,{roughness:.9,metalness:0,envMapIntensity:.3}),KANTE-1200,.008,-900,city);else if(ORT==='allee'&&CT.left!=='park'){const EX=CT.left==='beach'?0:20;const seaM=M(CT.left==='beach'?0x0aa0bd:0x1d4a6e,{roughness:.8,metalness:.1,fog:false});flat(2400,3600,seaM,-1242+EX,.11,-900,city);if(!EX)flat(1.8,L+600,M(0xffffff,{transparent:true,opacity:.8}),-42.4,.15,zc,city);if(!EX)flat(1.2,L+600,M(0xffffff,{transparent:true,opacity:.5}),-47,.15,zc,city);}
flat(3000,3600,M(0x8c7f7a),1511,-.02,-900,city);
// hotels
const pastel=CT.pal,neonC=CT.neon;
const names=CT.names;
function facade(col,nc,fl,bays){let lit=[];for(let i=0;i<fl*bays;i++)lit.push(R()<.55?pick(['#ffd28a','#ffc06a','#ffe6b8','#9be8ff','#ffb0d8']):null);
 const draw=e=>cv(1024,1024,(c)=>{const fh=1024/(fl+.35);c.fillStyle=e?'#000':col;c.fillRect(0,0,1024,1024);
  for(let f=0;f<fl;f++){const y=1024-(f+1)*fh,ground=f==0;
   if(e){const g=c.createLinearGradient(0,y-10,0,y+fh*.55);g.addColorStop(0,nc);g.addColorStop(1,'#000');c.globalAlpha=.42;c.fillStyle=g;c.fillRect(0,y-10,1024,fh*.55);c.globalAlpha=1}
   else{if(f==0){blobs(c,1024,1024,40,40,200,i=>i%2?['rgba(70,45,40,.13)','rgba(70,45,40,0)']:['rgba(255,255,255,.12)','rgba(255,255,255,0)']);for(let i=0;i<60;i++){const X=Math.random()*1024,Y=Math.random()*800,g=c.createLinearGradient(0,Y,0,Y+180);g.addColorStop(0,'rgba(60,40,40,.16)');g.addColorStop(1,'rgba(60,40,40,0)');c.fillStyle=g;c.fillRect(X,Y,4+Math.random()*12,180)}}c.fillStyle='rgba(255,255,255,.55)';c.fillRect(0,y-8,1024,14);c.fillStyle='rgba(120,60,80,.13)';c.fillRect(0,y+6,1024,16)}
   for(let b=0;b<bays;b++){const bw=1024/bays,x=b*bw+bw*.14,w=bw*.72,l=lit[f*bays+b],yy=y+fh*(ground?.2:.28),hh=fh*(ground?.8:.5);
    if(ground){c.fillStyle=e?'#ffb45c':'#5b4a44';c.globalAlpha=e?.75:1;c.fillRect(x-8,yy,w+16,hh);c.globalAlpha=1;c.fillStyle=e?'#3a1c08':'#fff6e8';for(let k=1;k<4;k++)c.fillRect(x-8+k*(w+16)/4,yy,6,hh);if(e){c.fillStyle='#fff0c8';for(let k=0;k<4;k++){c.beginPath();c.arc(x+w*(k+.5)/4,yy+24,8,0,7);c.fill()}}}
    else{if(!e){c.fillStyle='#fff';c.fillRect(x-7,yy-7,w+14,hh+14)}c.fillStyle=e?(l||'#05070c'):(l?'#8b7f86':'#4c6a80');c.fillRect(x,yy,w,hh);c.fillStyle=e?'#000':'#fff';c.fillRect(x+w/2-3,yy,6,hh);c.fillRect(x,yy+hh*.35,w,5);if(e&&l){c.globalAlpha=.4;c.fillStyle='#000';c.fillRect(x,yy,w*.22,hh);c.fillRect(x+w*.78,yy,w*.22,hh);c.globalAlpha=1}}
   }}});
 const lay=(c,wall,ledge,frame,glass)=>{const fh=1024/(fl+.35);c.fillStyle=wall;c.fillRect(0,0,1024,1024);for(let f=0;f<fl;f++){const y=1024-(f+1)*fh,gr=f==0;c.fillStyle=ledge;c.fillRect(0,y-8,1024,14);for(let b=0;b<bays;b++){const bw=1024/bays,x=b*bw+bw*.14,w=bw*.72,yy=y+fh*(gr?.2:.28),hh=fh*(gr?.8:.5);c.fillStyle=frame;c.fillRect(x-7,yy-7,w+14,hh+14);c.fillStyle=glass;c.fillRect(x,yy,w,hh);c.fillStyle=frame;if(gr)for(let k=1;k<4;k++)c.fillRect(x-8+k*(w+16)/4,yy,6,hh);else{c.fillRect(x+w/2-3,yy,6,hh);c.fillRect(x,yy+hh*.35,w,5)}}}};
 return [draw(false),draw(true),nrm(1024,1024,c=>{lay(c,'#909090','#f0f0f0','#c8c8c8','#202020');},2.0,.05),data(cv(1024,1024,c=>lay(c,'rgb(0,205,0)','rgb(0,170,0)','rgb(0,120,0)','rgb(0,22,190)')))]}
const sgc={};const signTex=(t,vert,col)=>sgc[t+vert+col]??=cv(vert?256:1024,vert?1024:256,(c,w,h)=>{c.fillStyle='#000';c.fillRect(0,0,w,h);c.textAlign='center';c.textBaseline='middle';c.shadowColor=col;c.shadowBlur=26;c.strokeStyle=col;c.fillStyle='#fff';c.lineWidth=9;
 if(vert){const n=t.length,s=Math.min(190,900/n);c.font=s+'px Ant,"WenQuanYi Zen Hei","DejaVu Sans",sans-serif';[...t].forEach((q,i)=>{const y=(i+.5)*h/n;c.strokeText(q,w/2,y);c.fillText(q,w/2,y)})}else{c.font='150px Pac';c.strokeText(t,w/2,h/2);c.fillText(t,w/2,h/2)}});
const SIGN=[],C0=x=>new T.Color(x);const pool={};const fpool=(k,...a)=>pool[k]??=facade(...a);const BAN=CT.banners;
const bnc={};const banTex=(t,v,a,b)=>bnc[t+v]??=cv(v?320:1024,v?1024:556,(c,w,h)=>{const g=c.createLinearGradient(0,0,v?0:w,h);g.addColorStop(0,a);g.addColorStop(1,'#0a0614');c.fillStyle=g;c.fillRect(0,0,w,h);c.globalAlpha=.25;c.fillStyle=b;for(let i=0;i<7;i++)c.fillRect(0,h*(.86+i*.022),w,h*.006+i*1.2);c.globalAlpha=1;c.strokeStyle=b;c.lineWidth=7;c.strokeRect(18,18,w-36,h-36);
 c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';const put=(q,x,y,s,f)=>{c.font=s+'px '+f+',"WenQuanYi Zen Hei","DejaVu Sans",sans-serif';c.shadowColor=b;c.shadowBlur=24;c.lineWidth=q.length>1?16:12;c.strokeStyle=b;c.strokeText(q,x,y);c.shadowBlur=0;c.fillStyle='#fff';c.fillText(q,x,y)};
 if(v){const n=t.length,st=(h-110)/n;[...t].forEach((q,i)=>put(q,w/2,55+st*(i+.5)+6,Math.min(230,st*.86),'Ant'))}
 else{const p=t.includes(' ')?[t.slice(0,t.indexOf(' ')),t.slice(t.indexOf(' ')+1)]:[t];const f=['Pac','Ant'];p.forEach((q,i)=>{const F=f[(i+t.length)%2];let z=230;c.font=z+'px '+F+',"WenQuanYi Zen Hei","DejaVu Sans",sans-serif';z=Math.min(z,z*(w-150)/c.measureText(q).width);put(q,w/2,h*(p.length<2?.5:i?.7:.29),z,F)})}});
let hz=30,hi=0;const deckChair=M(0xffffff);
while(hz>-1420){const w=rr(14,20),fl=[3,4,3,5,4,3,4,5,3,4,5,4][hi%12]+CT.tall-(CT.key==='miami'),h=fl*3.4+1.2,col=pastel[((hi%12)*3)%8],nc=neonC[((hi%12)*2+1)%7],g=new T.Group();g.position.set(13.2,0,hz-w/2);city.add(g);
 const [ma,em,nn,rm]=fpool(hi%12,col,nc,fl,4+hi%3);const side=M(new T.Color(col).multiplyScalar(.92),{normalMap:stucco}),fm=G(M(0xffffff,{normalMap:nn,roughnessMap:rm,metalnessMap:rm,roughness:1,metalness:1,map:ma,emissiveMap:em,emissive:0xffffff}),.12,1.5);
 const b=mesh(new T.BoxGeometry(14,h,w),[side,fm,side,side,side,side],[7,h/2,0],g);
 const wh=M(0xfff8ee),nm=neon(nc);
 for(let f=1;f<fl;f++){box(.55,.12,w*.96,wh,[-.2,f*3.4+2.75,0],g)}
 for(const yy of[h-.25,3.75])box(.1,.1,w*.98,nm,[-.32,yy,0],g,false);
 box(.5,.5,w+.2,wh,[0,h+.1,0],g);
 // central fin + stepped parapet
 const fin=box(1.1,h*.62+2,2.6,M(col),[-.3,h*.55+1.6,0],g);box(1.0,1.1,6,M(col),[0,h+.8,0],g);box(1,.8,9.5,M(col),[.1,h+.5,0],g);
 [-1.36,1.36].forEach(s=>box(.1,h*.62+1.8,.1,nm,[-.86,h*.55+1.6,s],g,false));
 const nmz=names[hi%names.length],nc2=neonC[(hi*2+3)%7];
 const sv=signTex(hi%2?CT.hotel:nmz.replace(' ',''),true,nc2);const q=mesh(new T.PlaneGeometry(1.9,h*.55),G(M(0,{emissiveMap:sv,emissive:0xffffff,transparent:true,blending:T.AdditiveBlending,depthWrite:false}),.95,1.5),[-.88,h*.55+1.9,0],g,false);q.rotation.y=-Math.PI/2;
 // banners facing traffic
 const [bt,bv,b1,b2]=BAN[hi%BAN.length];const tx=banTex(bt,bv,b1,b2);
 const bs=new T.Group(),bw=bv?2.3:4.6,bh=bv?7.4:2.5;bs.position.set(-bw/2-.35,bv?Math.min(h*.6+.6,8.4):6.6,w*.5-1.2);g.add(bs);SIGN.push([13.2-bw/2-1.6,bs.position.y-1.2,hz+2.4,C0(b2)]);
 box(bw+.25,bh+.25,.28,M(0x111118),[0,0,0],bs);mesh(new T.PlaneGeometry(bw,bh),G(M(0,{emissiveMap:tx,emissive:0xffffff,roughness:1,envMapIntensity:0}),.68,.85),[0,0,.15],bs,false);
 const bn=neon(b2,.7,1.5);[-1,1].forEach(q=>{box(.08,bh+.3,.1,bn,[q*(bw/2+.1),0,.16],bs,false);box(bw+.3,.08,.1,bn,[0,q*(bh/2+.1),.16],bs,false)});
 [-.3,.3].forEach(q=>box(.7,.1,.1,M(0x222228),[bw/2+.2,q*bh,0],bs,false));
 // second, smaller cloth banner in the middle of the house
 {const TB=BAN.filter(b=>!/[\u0600-\u06FF]/.test(b[0])),[ct,,c1,c2]=TB[(hi*5+3)%TB.length];const cl=new T.Group();cl.position.set(-1.25,5.6,-w*.12);g.add(cl);mesh(new T.PlaneGeometry(1.5,3.9),G(M(0,{emissiveMap:banTex(ct,true,c1,c2),emissive:0xffffff,roughness:.9}),.55,.65),[0,0,.03],cl,false);box(1.7,.07,.07,chrome,[0,2,0],cl,false);box(1.7,.07,.07,chrome,[0,-2,0],cl,false)}
 // awning, terrace
 const aw=box(3.2,.12,w*.8,M(pick([0xffffff,0x1fb7ad,0xff6f91,0xf9c440,0x3b6fd1])),[-1.7,3.1,0],g);aw.rotation.z=.12;
 for(let i=0;i<Math.floor(w/3.4);i++){const z=-w/2+2+i*3.3;const u=mesh(new T.ConeGeometry(1.25,.5,8),M(pick([0xff5d73,0xffffff,0x25bfb2,0xffc23c])),[-3.7,2.45,z],g);mesh(new T.CylinderGeometry(.03,.03,2.3,6),wh,[-3.7,1.2,z],g);mesh(new T.CylinderGeometry(.5,.5,.05,14),wh,[-3.7,.9,z],g);
  mesh(new T.SphereGeometry(.07,8,8),neon(0xffb050,.8,4),[-3.7,1.0,z],g,false);
  // guests
  if(R()<.75){const px=-3.7+pick([-.75,.75]);mesh(new T.CapsuleGeometry(.17,.42,4,10),M(pick([0xffffff,0xff6b6b,0x2a9d8f,0x264653,0xf4a261])),[px,.85,z+.1],g);mesh(new T.SphereGeometry(.12,12,10),skin,[px,1.36,z+.1],g)}}
 hz-=w+rr(.3,1.4);hi++}
// palms, lamps, parked cars, people
const pl=[],DICHT={stadt:3,hafen:99,fluss:7,strand:4}[ORT];if(DICHT)for(let i=0,z=40;z>-1420;z-=11,i++){if(i%4===0)pl.push([7.3,z,rr(.7,.8),rr(2.6,3.6)]);if(i%DICHT===1)pl.push([-7.9,z-4,rr(.8,.95),rr(-1,1)])}else for(let z=40;z>-1420;z-=11){if(Math.round((40-z)/11)%4===0)pl.push([7.3,z,rr(.7,.8),rr(2.6,3.6)]);const ix=Math.round((40-z)/11);if(!CT.open||ix%5===0)pl.push([-7.6,z-4+rr(-1,1),rr(.95,1.2),rr(-1,1)]);if(!CT.open||ix%7===0)pl.push([rr(-20,-12),z+rr(-4,4),rr(.75,1.15),rr(0,6)]);if(!CT.open&&CT.left==='park'&&CT.trees!=='palm')pl.push([rr(-60,-26),z+rr(-5,5),rr(.8,1.3),rr(0,6)])}palms(pl,city);
const lampG=neon(0xffd9a0,.5,5),pole=M(0x2b2f36);for(let z=34;z>-1420;z-=22)for(const s of[-1,1]){mesh(new T.CylinderGeometry(.05,.08,4.4,8),pole,[s*6.95,2.2,z-5],city);mesh(new T.SphereGeometry(.22,14,12),lampG,[s*6.95,4.5,z-5],city,false)}
let pi=0;const nd=[],leftPark=new T.Group();city.add(leftPark);for(let z=26;z>-1420;z-=6){if(R()<.52){const c=mkCarLite(parkedCols[pi++%7]);c.position.set(5.15,0,z-3);city.add(c)}if(R()<(NASS?.1:.45)){const c=mkCarLite(parkedCols[(pi++*3)%7]);c.position.set(-5.15,0,z-3);c.rotation.y=Math.PI;leftPark.add(c)}}
function mkCarLite(col,on){const g=new T.Group(),b=new T.Group();b.rotation.y=Math.PI/2;g.add(b);const p=M(col,{roughness:.25,metalness:.3}),gm=M(0x10161c,{roughness:.08,metalness:.6});
 mesh(CG[0],p,null,b);const c=new T.Shape();c.moveTo(-1.75,.9);c.lineTo(1.05,.88);c.quadraticCurveTo(.5,1.36,.1,1.42);c.quadraticCurveTo(-.7,1.46,-1.75,.9);
 mkCarLite.g??=(()=>{const q=new T.ExtrudeGeometry(c,{depth:1.2,bevelEnabled:true,bevelSize:.1,bevelOffset:-.1,bevelThickness:.16,bevelSegments:3});q.translate(0,0,-.6);return toCreasedNormals(q,.6)})();
 mesh(mkCarLite.g,gm,null,b);box(1.0,.05,1.12,p,[-.35,1.415,0],b);box(1.75,.48,1.7,p,[-.2,.7,0],b);
 [[1.38,1],[1.38,-1],[-1.38,1],[-1.38,-1]].forEach(([x,s])=>{mesh(tyre,dark,[x,.35,s*.8],b);mesh(new T.CylinderGeometry(.22,.22,.02,20).rotateX(Math.PI/2),chrome,[x,.35,s*.925],b,false)});
 box(.05,.09,1.3,on?tailM:M(0x7a0a12),[-2.27,.78,0],b,false);[-1,1].forEach(s=>box(.08,.1,.36,on?headM:M(0xe8eef2,{roughness:.1}),[2.24,.6,s*.52],b,false));return g}
const traffic=[];for(let i=0;i<9;i++){const c=mkCarLite(parkedCols[(i*2+1)%7],true);const opp=i<6;c.rotation.y=opp?Math.PI:0;scene.add(c);traffic.push({c,opp,i})}
for(let i=0;i<150;i++){const s=R()<.6?1:-1,g=new T.Group();g.position.set(s>0?rr(7.9,9):rr(-9,-8.2),.16,rr(20,-1300));mesh(new T.CapsuleGeometry(.17,.45,4,10),M(pick([0xffffff,0xff6b6b,0x2a9d8f,0x264653,0xf4a261,0xffd166])),[0,1.12,0],g);mesh(new T.SphereGeometry(.12,12,10),skin,[0,1.65,0],g);[-.08,.08].forEach((x,k)=>{const l=mesh(new T.CapsuleGeometry(.065,.6,4,8),R()<.5?skin:M(0x33415c),[x,.42,0],g);l.rotation.x=k?.35:-.35});g.userData.v=rr(-1.2,1.2);city.add(g);nd.push(g)}
// lifeguard towers
if(ORT==='strand'||ORT==='allee'&&CT.left==='beach')for(let i=0;i<16;i++){const g=new T.Group();g.position.set(ORT==='strand'?-14.6:-33,0,-10-i*85);city.add(g);const c=[[0xff5fa2,0xffe14a],[0x23c4c4,0xff7a3c],[0xffd23c,0x4a7bff]][i%3];box(4,.25,4,M(c[1]),[0,2,0],g);box(3,2.3,3,M(c[0]),[0,3.2,0],g);const rf=mesh(new T.ConeGeometry(3,1.2,4),M(c[1]),[0,5,0],g);rf.rotation.y=Math.PI/4;[-1.6,1.6].forEach(x=>[-1.6,1.6].forEach(z=>box(.2,2,.2,M(0xffffff),[x,1,z],g)));box(.05,1,1.2,M(0x1d2a35),[1.53,3.3,0],g);const rp=box(1.2,.1,5,M(0xffffff),[0,1,4],g);rp.rotation.x=.4;
 for(let k=0;k<5;k++){const x=ORT==='strand'?rr(-1.5,3.5):rr(-6,8),z=rr(8,50);mesh(new T.ConeGeometry(1.6,.6,10),M(pick([0xff4d6d,0xffffff,0x1fb7ad,0xffc23c])),[x,2.3,z],g);mesh(new T.CylinderGeometry(.03,.03,2.2,6),deckChair,[x,1.1,z],g);box(.7,.2,1.9,deckChair,[x+1,.4,z],g)}}
const roadR=refl(13,L,.02,zc,city,false);let wasser=null;const reflect=roadR.onBeforeRender;roadR.onBeforeRender=()=>{};
// towers
const winT=[0,1,2,3].map(k=>{const cells=[];for(let i=0;i<16*48;i++)cells.push(R()<.5?pick(['#ffdca0','#ffe9c8','#ffca7a','#bfe6ff','#ffffff']):null);const f=e=>cv(256,1024,(c)=>{c.fillStyle=e?'#000':['#7f97ad','#c9c3bd','#5c7a94','#a7b7c6'][k];c.fillRect(0,0,256,1024);for(let y=0;y<48;y++)for(let x=0;x<16;x++){const l=cells[y*16+x];if(e){if(l){c.globalAlpha=.4+.6*R();c.fillStyle=l;c.fillRect(x*16+3,y*21.33+5,10,11);c.globalAlpha=1}}else{c.fillStyle=k%2?'#4d6478':'#9fc0d6';c.fillRect(x*16+2,y*21.33+4,12,14)}}});return [f(false),f(true)]});
const towM=winT.map(([a,b])=>G(M(0xffffff,{map:a,emissiveMap:b,emissive:0xffffff,roughness:.25,metalness:.35}),.15,1.7));
function tower(x,z,w,d,h,p,y=0){const k=Math.floor(R()*4);const t=mesh(new T.BoxGeometry(w,h,d),[towM[k],towM[k],M(0x777777),M(0x777777),towM[k],towM[k]],[x,h/2+y,z],p,false);
 if(R()<.6)mesh(new T.BoxGeometry(w*.6,h*.12,d*.6),towM[k],[x,h*1.06+y,z],p,false);if(R()<.6)box(w*1.02,1.2,d*1.02,neon(new T.Color(pick(neonC)),.2,3.5),[x,h+y,z],p,false);if(R()<.35)mesh(new T.CylinderGeometry(.2,.5,h*.2,6),pole,[x,h*1.2+y,z],p,false)}
const far=new T.Group();city.add(far);for(let i=0;i<30;i++)tower(rr(-60,170),rr(-560,-700),rr(16,28),20,CT.key==='miami'?rr(40,130):CT.tall?rr(35,85):rr(14,42),far);for(let i=0;i<60;i++)tower(rr(45,150),20-i*24,rr(14,22),18,CT.tall?rr(28,70):rr(16,26),city);
// ---------- Streckentypen: links Stadt, Hafen, Fluss oder Strand
if(NASS){roadR.updateMatrixWorld(true);const q=roadR.material.uniforms;
 wasser=new T.Mesh(new T.PlaneGeometry(900,L+300,60,200).rotateX(-Math.PI/2),new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,toneMapped:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-40,
  uniforms:{tDiffuse:q.tDiffuse,textureMatrix:q.textureMatrix,time:q.time,inv:{value:roadR.matrixWorld.clone().invert()}},
  vertexShader:`uniform mat4 textureMatrix,inv;varying vec4 u;varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;u=textureMatrix*inv*q;gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`uniform sampler2D tDiffuse;uniform float time;varying vec4 u;varying vec3 w;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 p=u.xy/u.w;vec3 vd=normalize(cameraPosition-w);float d=length(cameraPosition-w),a=min(1.,45./d);float fr=max(.25,.12+.6*pow(1.-max(vd.y,0.),4.));
  vec2 o=vec2(n(w.xz*vec2(.9,.5)+time*.7)-.5,n(w.xz*vec2(.6,.35)-time*.5)-.5);p+=o*vec2(.018,.05)*mix(.12,1.,a);vec3 c=vec3(0.);for(int i=-4;i<=4;i++)c+=min(texture2D(tDiffuse,p+vec2(0.,float(i)*.005)).rgb,vec3(4.));
  c/=9.;c=mix(vec3(dot(c,vec3(.3,.6,.1))),c,1.35)*(.75+.5*n(w.xz*vec2(.25,1.1)+time*.4));gl_FragColor=vec4(max(c,0.)*fr*.6*exp(-d*.0022),1.);}`}));
 wasser.position.set(KANTE-450,.02,zc);wasser.renderOrder=2;city.add(wasser)}
const warm=neon(0xffc890,.7,3.5),rotL=neon(0xff3020,.6,4),fenster=neon(0xffc880,.3,1.15),weiss=M(0xf4f2ec,{roughness:.4}),holz=M(0x7a5638);
const rumpfG=(l,b,h)=>rumpfG[[l,b,h]]??=(()=>{const s=new T.Shape();s.moveTo(-b*.42,-l/2);s.lineTo(b*.42,-l/2);s.quadraticCurveTo(b*.62,l*.1,0,l/2);s.quadraticCurveTo(-b*.62,l*.1,-b*.42,-l/2);const g=new T.ExtrudeGeometry(s,{depth:h,bevelEnabled:false,curveSegments:8});g.rotateX(-Math.PI/2);return g})();
// Boote liegen längs der z-Achse, Bug nach -z
function boot(art,col){const g=new T.Group(),B=M(col,{roughness:.35});
 if(art===0){mesh(rumpfG(8,2.6,.9),B,[0,0,0],g);box(1.5,.55,3,weiss,[0,1.15,.6],g);box(1.54,.2,2.2,fenster,[0,1.2,.6],g,false);mesh(new T.CylinderGeometry(.05,.07,10.5,6),weiss,[0,6,-.9],g);box(.1,.1,3.8,weiss,[0,2.3,1],g);mesh(new T.CylinderGeometry(.14,.14,3.5,8).rotateX(Math.PI/2),M(0x2c4a7a),[0,2.45,1],g);mesh(new T.SphereGeometry(.12,8,8),warm,[0,11.3,-.9],g,false);
  for(let i=1;i<9;i++)mesh(new T.SphereGeometry(.055,6,6),warm,[0,1+i*1.15,-3.8+i*.33],g,false)}
 else if(art===1){mesh(rumpfG(13,4,1.6),weiss,[0,0,0],g);box(3,1.2,6.5,weiss,[0,2.2,1.2],g);box(3.05,.55,6,fenster,[0,2.3,1.2],g,false);box(2.4,1,3.6,weiss,[0,3.3,1.6],g);box(2.45,.45,3.2,fenster,[0,3.35,1.6],g,false);box(4,.07,.07,neon(col,.7,3),[0,.9,6.52],g,false);mesh(new T.CylinderGeometry(.04,.04,2.4,6),weiss,[0,5,2],g);mesh(new T.SphereGeometry(.12,8,8),rotL,[0,6.2,2],g,false)}
 else if(art===2){mesh(rumpfG(9,3.2,1.2),B,[0,0,0],g);box(1.9,2,2.2,weiss,[0,2.2,1.6],g);box(1.95,.6,1.8,fenster,[0,2.6,1.6],g,false);box(2.3,.14,2.7,B,[0,3.3,1.6],g);mesh(new T.CylinderGeometry(.06,.08,5,6),holz,[0,3.6,-1],g);mesh(new T.SphereGeometry(.13,8,8),warm,[0,6.2,-1],g,false)}
 else{mesh(rumpfG(26,6.5,1.7),B,[0,0,0],g);[[5.4,19,2.7],[4.8,14,5]].forEach(([w,l,y])=>{box(w,2,l,weiss,[0,y,1.5],g);box(w+.06,.85,l-1,fenster,[0,y+.1,1.5],g,false);box(w+.3,.1,l+.4,warm,[0,y+1.05,1.5],g,false)});box(1.6,2.4,2.2,B,[0,7.2,4],g);mesh(new T.CylinderGeometry(.06,.06,4,6),weiss,[0,8,-3],g);mesh(new T.SphereGeometry(.16,8,8),rotL,[0,10,-3],g,false)}
 return g}
const BF=[0x1f4e8a,0xb8322a,0xf4f2ec,0x1f7a6c,0xe0a030,0x26304a];
const fahrt=(x,z,v,col)=>{const g=boot(3,col);g.position.set(x,0,z);g.userData.v=v;city.add(g);nd.push(g)};
if(ORT==='hafen'){box(.5,.5,L,M(0xb9ae9e),[KANTE+.15,.25,zc],city,false);
 for(let i=0,z=20;z>-1400;i++){const steg=i%5===4;if(steg){box(26,.3,2,holz,[KANTE-13,.35,z-2],city);for(let k=0;k<5;k++){mesh(new T.CylinderGeometry(.04,.05,1.6,6),pole,[KANTE-3-k*5.5,1.2,z-1.2],city);mesh(new T.SphereGeometry(.14,8,8),lampG,[KANTE-3-k*5.5,2.05,z-1.2],city,false)}z-=6;continue}
  const a=[0,2,0,1,0,0,2,1][i%8],b=boot(a,BF[(i*5+1)%6]);b.rotation.y=rr(-.04,.04)+(R()<.3?Math.PI:0);b.position.set(KANTE-[2.1,2.9,2.4][a],0,z-6);city.add(b);
  if(i%3!==1){const c=boot(i%4===2?1:0,BF[(i+2)%6]);c.rotation.y=rr(-.5,.5);c.position.set(rr(-60,-24),0,z);city.add(c)}
  mesh(new T.CylinderGeometry(.16,.2,.5,10),M(0x22242a),[KANTE+.15,.7,z],city);z-=a===1?21:rr(13,17)}
 // Containerkai mit Kränen auf der anderen Seite
 box(60,2,L,M(0x4a4650),[-125,1,zc],city,false);
 for(let i=0;i<13;i++){const z=-20-i*108,g=new T.Group(),K=M(i%2?0xd8452e:0x2f6fb0);g.position.set(-103,2,z);city.add(g);for(const x of[-7,7])for(const q of[-6,6])box(1,26,1,K,[x,13,q],g);box(16,1.4,1.4,K,[0,26,-6],g);box(16,1.4,1.4,K,[0,26,6],g);box(46,1.6,2.4,K,[8,28,0],g);box(1,12,1,K,[-3,34,0],g);box(3,2.4,3,weiss,[4,26,0],g);[[31,29],[-15,29],[-3,40.5]].forEach(([x,y])=>mesh(new T.SphereGeometry(.45,8,8),rotL,[x,y,0],g,false));for(let k=0;k<6;k++)mesh(new T.SphereGeometry(.28,6,6),warm,[-10+k*8,27,1.4],g,false);
  for(let k=0;k<14;k++)box(2.6,2.6,rr(6,12),M(pick([0xc8402e,0x2f6fb0,0x2f8a5a,0xd8a030,0x8a8f98])),[rr(-34,-14),1.3+2.6*(k%3),18+(k/3|0)*14],g)}
 fahrt(-66,-120,-2.5,0x1f4e8a);fahrt(-78,-420,3,0xb8322a);fahrt(-62,-700,2.5,0x1f7a6c)}
if(ORT==='fluss'){const st=M(0xd8ccb8);box(.45,.16,L,st,[KANTE+.2,1.08,zc],city);box(.5,.3,L,st,[KANTE+.2,.2,zc],city);
 for(let z=40;z>-1420;z-=1.1)box(.16,.75,.22,st,[KANTE+.2,.65,z],city,false);
 for(let z=35;z>-1420;z-=11){box(.6,1.2,.6,st,[KANTE+.2,.7,z],city);if(Math.round((35-z)/11)%2)mesh(new T.SphereGeometry(.2,10,10),warm,[KANTE+.2,1.55,z],city,false)}
 // gegenüberliegendes Ufer
 box(70,2.4,L,M(0x6a6258),[-112,1.2,zc],city,false);for(let z=30;z>-1420;z-=9)mesh(new T.SphereGeometry(.4,8,8),warm,[-77.5,4.6,z],city,false);
 for(let z=30;z>-1400;){const w=rr(13,22);tower(rr(-98,-92),z-w/2,16,w,CT.tall>1?rr(26,62):rr(13,22),city,2.4);if(R()<.6)tower(-122,z-w/2,16,w,CT.tall>1?rr(50,95):rr(20,32),city,2.4);z-=w+rr(1,5)}
 fahrt(-30,-70,-4,0x1f4e8a);fahrt(-48,-230,3,0xf4f2ec);fahrt(-28,-420,2.5,0xb8322a);fahrt(-50,-560,-3,0x1f7a6c);fahrt(-34,-850,2,0x26304a)}
if(ORT==='strand'){const sch=o=>M(0xffffff,{transparent:true,opacity:o});flat(1.4,L+600,sch(.8),KANTE-.4,.12,zc,city);flat(.8,L+600,sch(.5),KANTE-4,.12,zc,city);flat(.5,L+600,sch(.35),KANTE-9,.12,zc,city);
 for(let z=30;z>-1420;z-=9){mesh(new T.CylinderGeometry(.04,.05,3.2,6),holz,[-10.6,1.6,z],city);for(let k=0;k<9;k++){const u=k/9;mesh(new T.SphereGeometry(.07,6,6),warm,[-10.6,3.2-1.1*4*u*(1-u)*.6,z-u*9],city,false)}}
 for(let i=0;i<9;i++){const g=new T.Group();g.position.set(-13.6,.1,-45-i*150);city.add(g);box(5,.2,7,holz,[0,.2,0],g);box(3,2.4,4,M(pick([0x1fb7ad,0xff6f91,0xf9c440])),[-.4,1.4,0],g);box(3.1,.9,3,fenster,[-.36,1.7,0],g,false);const d=mesh(new T.ConeGeometry(4,1.8,8),M(0xb58a4a),[0,3.6,0],g);d.rotation.y=.4;for(let k=0;k<8;k++)mesh(new T.SphereGeometry(.09,6,6),warm,[Math.cos(k*.785)*3.6,2.75,Math.sin(k*.785)*3.6],g,false)}
 for(let i=0;i<18;i++){const b=boot(i%3?0:1,BF[i%6]);b.rotation.y=rr(-1,1);b.position.set(rr(-85,-46),0,-10-i*75);city.add(b)}
 fahrt(-100,-250,-3,0xf4f2ec);fahrt(-120,-600,3,0x1f4e8a)}
if(ORT==='stadt')for(let z=34,i=0;z>-1420;i++){const w=rr(14,20),k=(i*5+3)%12,fl=[3,4,3,5,4,3,4,5,3,4,5,4][k]+(CT.tall>1?1:0),h=fl*3.4+1.2,col=pastel[(k*3)%8],nc=neonC[(k*2+1)%7],g=new T.Group();g.position.set(-13.4,0,z-w/2);city.add(g);
 const [ma,em,nn,rm]=fpool(k,col,nc,fl,4+k%3),side=M(new T.Color(col).multiplyScalar(.92),{normalMap:stucco}),fm=G(M(0xffffff,{normalMap:nn,roughnessMap:rm,metalnessMap:rm,roughness:1,metalness:1,map:ma,emissiveMap:em,emissive:0xffffff}),.12,1.5);
 mesh(new T.BoxGeometry(14,h,w),[fm,side,side,side,side,side],[-7,h/2,0],g);for(let f=1;f<fl;f++)box(.55,.12,w*.96,weiss,[.2,f*3.4+2.75,0],g);const nm=neon(nc);for(const yy of[h-.25,3.75])box(.1,.1,w*.98,nm,[.32,yy,0],g,false);box(.5,.5,w+.2,weiss,[0,h+.1,0],g);
 const aw=box(2.6,.12,w*.8,M(pick([0xffffff,0x1fb7ad,0xff6f91,0xf9c440,0x3b6fd1])),[1.4,3.1,0],g);aw.rotation.z=-.12;
 {const [bt,bv,b1,b2]=BAN[(i*7+4)%BAN.length],bw=bv?2:3.4,bh=bv?6.4:1.85,bs=new T.Group();bs.position.set(bw/2+.35,bv?Math.min(h*.6+.6,8.6):6.4,w*.5-1.4);g.add(bs);box(bw+.25,bh+.25,.28,M(0x111118),[0,0,0],bs);mesh(new T.PlaneGeometry(bw,bh),G(M(0,{emissiveMap:banTex(bt,bv,b1,b2),emissive:0xffffff,roughness:1,envMapIntensity:0}),.68,.85),[0,0,.15],bs,false);const bn=neon(b2,.7,1.5);[-1,1].forEach(q=>{box(.08,bh+.3,.1,bn,[q*(bw/2+.1),0,.16],bs,false);box(bw+.3,.08,.1,bn,[0,q*(bh/2+.1),.16],bs,false)})}
 z-=w+rr(.3,1.4)}
if(NASS){const uf=M(0x3a3440);box(170,3,240,uf,[-100,.5,-560],far,false);for(const [ty,x,z] of CT.landmarks)if(ty!=='bridge'&&z>-440)box(x+80,2.4,60,uf,[(x-108)/2,.2,z],far,false);for(let i=0;i<22;i++)tower(rr(-180,-60),rr(-580,-670),rr(12,24),16,CT.tall?rr(25,70):rr(10,26),far);for(let i=0;i<40;i++)mesh(new T.SphereGeometry(.7,6,6),warm,[-183+i*4.2,3.2,-439],far,false)}
// ---------- causeway
const br=new T.Group();scene.add(br);const BL=900,bz=-350;
flat(17,BL,M(0xffffff,{map:asph([5,BL/3.4]),roughness:.8}),0,0,bz,br);box(18.4,1.4,BL,M(0xb8b0a8),[0,-.75,bz],br,false);
[-8.8,8.8].forEach(x=>{box(.4,1,BL,M(0xe6ded2),[x,.5,bz],br);box(.12,.08,BL,neon(0x20e6ff,.3,3),[x*.975,.75,bz],br,false)});box(.5,.9,BL,M(0xe6ded2),[0,.45,bz],br);
const bd=[];for(let z=90;z>-780;z-=9)[-4.2,4.2].forEach(x=>{const g=new T.PlaneGeometry(.13,3.4).rotateX(-Math.PI/2);g.translate(x,.013,z);bd.push(g)});mesh(mergeGeometries(bd),lineW,null,br,false);[-.7,.7].forEach(x=>flat(.1,BL,lineY,x,.013,bz,br));[-8,8].forEach(x=>flat(.1,BL,lineW,x,.013,bz,br));
for(let z=80;z>-780;z-=34){[-1,1].forEach(s=>{mesh(new T.CylinderGeometry(.07,.13,8.5,8),pole,[s*8.8,4.6,z],br);const a=box(2.2,.09,.09,pole,[s*7.8,8.8,z],br);box(.9,.1,.3,lampG,[s*7,8.72,z],br,false);mesh(new T.CylinderGeometry(1,1,9,14),M(0xb8b0a8),[s*6,-5.5,z],br,false)})}
flat(5000,5000,G(M(0x0c3344,{roughness:.75,metalness:0,envMapIntensity:.5}),0,0),0,-7,-900,br);
const watR=refl(3000,1500,-6.95,-640,br,true);
seed=99;for(let i=0;i<70;i++)tower(rr(-330,330)*(1),rr(-840,-980),rr(20,36),24,(rr(40,110)+110*Math.exp(-Math.pow(rr(-1.4,1.4),2)*2)*R()),br,-6);
for(let i=0;i<9;i++)tower([-150,-105,-70,-38,34,66,98,140,190][i],-815,24,22,[120,165,140,205,235,175,215,130,150][i],br,-6);
box(900,3,60,M(0x4b6b42),[0,-6,-815],br,false);
const bp=[];for(let i=0;i<60;i++)bp.push([rr(-330,330),rr(-770,-782),rr(1,1.6),rr(0,6),-5]);palms(bp,br);
{const g=new T.Group();g.position.set(-95,-7,-330);g.rotation.y=.12;br.add(g);const wt=M(0xffffff);const hs=new T.Shape();hs.moveTo(-70,0);hs.lineTo(66,0);hs.lineTo(82,13);hs.lineTo(-72,13);const hg=new T.ExtrudeGeometry(hs,{depth:20,bevelEnabled:false});hg.translate(0,0,-10);hg.rotateY(-Math.PI/2);mesh(hg,M(0x16305c),null,g,false);
 const sT=e=>cv(1024,64,(c)=>{c.fillStyle=e?'#000':'#fff';c.fillRect(0,0,1024,64);for(let i=0;i<64;i++){c.fillStyle=e?(R()<.75?'#ffd79a':'#111'):'#5c7d96';c.fillRect(i*16+2,18,11,28)}});
 for(let d=0;d<8;d++){const l=132-d*6;const m=G(M(0xffffff,{map:sT(0),emissiveMap:sT(1),emissive:0xffffff}),.2,1.6);box(20-d*.5,3,l,m,[0,14.5+d*3,-l/2+66-d*2+(-0)],g,false).position.z=d*1.5}
 const fu=box(6,10,9,M(0xe3122f),[0,43,22],g,false);fu.rotation.x=.2}
// ---------- automatic instancing
let INST=0,MESHES=0;
function instanceAll(root,skip){root.updateMatrixWorld(true);const B=new Map(),rm=[],unit=new T.BoxGeometry(1,1,1),S=new T.Matrix4();
 const visit=o=>{if(skip.has(o))return;if(o.isMesh&&!o.isInstancedMesh&&!o.isReflector&&!Array.isArray(o.material)&&o.material.isMeshStandardMaterial){const g=o.geometry,P=g.parameters,p=g.attributes.position;const m=o.material,bx=g.type==='BoxGeometry';g.computeBoundingSphere();
   if(g.boundingSphere.radius<60){const e=o.matrixWorld.elements,z=e[14];const gk=bx?'box':[p.count,...[0,1,2,p.count>>1,p.count-1].flatMap(i=>[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)))].join();
    const mk=[m.type,m.roughness,m.metalness,m.map?.uuid,m.normalMap?.uuid,m.emissive.getHex(),m.emissiveMap?.uuid,m.emissiveIntensity,m.transparent,m.opacity,m.side,m.blending,o.castShadow,glow.some(q=>q[0]===m)?JSON.stringify(glow.find(q=>q[0]===m).slice(1)):''].join();
    const k=gk+'|'+mk+'|'+Math.floor(z/90);let b=B.get(k);if(!b)B.set(k,b={g:bx?unit:g,m,c:o.castShadow,l:[]});const M4=o.matrixWorld.clone();if(bx)M4.multiply(S.makeScale(P.width,P.height,P.depth));b.l.push([M4,m.color.clone()]);rm.push(o)}}
  for(const c of o.children)visit(c)};visit(root);rm.forEach(o=>o.parent.remove(o));MESHES+=rm.length;
 for(const b of B.values()){const col=b.l.every(q=>q[1].equals(b.l[0][1]));let m=b.m;if(!col){m=b.m.clone();m.color.set(0xffffff);const q=glow.find(q=>q[0]===b.m);q&&glow.push([m,q[1],q[2]])}const im=new T.InstancedMesh(b.g,m,b.l.length);b.l.forEach(([M4,c],i)=>{im.setMatrixAt(i,M4);if(!col)im.setColorAt(i,c)});im.castShadow=b.c;im.receiveShadow=true;im.computeBoundingSphere();root.add(im);INST++}}
instanceAll(city,new Set([far,...nd]));instanceAll(far,new Set());
for(const [ty,x,z,h,c] of CT.landmarks){const g=landmark(ty,c);const inner=new T.Group();inner.add(...g.children);const by=new Map();inner.updateMatrixWorld(true);inner.children.slice().forEach(o=>{const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();q.applyMatrix4(o.matrixWorld);for(const k of Object.keys(q.attributes))if(!['position','normal','uv'].includes(k))q.deleteAttribute(k);const key=o.material;if(!by.has(key))by.set(key,[]);by.get(key).push(q)});
 const lm=new T.Group();for(const [m,q] of by){lm.add(new T.Mesh(mergeGeometries(q),m))}lm.scale.setScalar(h/100);lm.position.set(ORT==='stadt'?x*.6:x,-1,z);far.add(lm)}
// ---------- volumetric shafts
const shaft=(k,c)=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:2,fog:false,uniforms:{K:{value:k},c:{value:new T.Color(c)}},
 vertexShader:`varying vec3 n,v;varying float h;varying float dz;void main(){vec4 q=vec4(position,1.);vec3 nn=normal;
 #ifdef USE_INSTANCING
 q=instanceMatrix*q;nn=mat3(instanceMatrix)*nn;
 #endif
 h=uv.y;vec4 mv=modelViewMatrix*q;v=-normalize(mv.xyz);dz=-mv.z;n=normalize(normalMatrix*nn);gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 n,v;varying float h;varying float dz;uniform float K;uniform vec3 c;void main(){float a=pow(abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(c*K*a*h*h*smoothstep(.5,4.,dz)*exp(-dz*.012),1.);}`});
const lampShaft=shaft(.12,'#ffc98a'),headShaft=shaft(.12,'#ffe9c4'),LAMP=[];for(let z=34;z>-1420;z-=22)for(const q of[-1,1])LAMP.push([q*6.95,4.45,z-5]);
{const g=new T.ConeGeometry(2.3,4.4,40,1,true),im=new T.InstancedMesh(g,lampShaft,LAMP.length),o=new T.Object3D();LAMP.forEach((p,i)=>{o.position.set(p[0]-Math.sign(p[0])*.3,2.3,p[2]);o.updateMatrix();im.setMatrixAt(i,o.matrix)});im.frustumCulled=false;im.renderOrder=5;scene.add(im);
 [-1,1].forEach(q=>{const h=new T.Mesh(new T.ConeGeometry(1.7,15,40,1,true),headShaft);h.rotation.x=Math.PI/2-.03;h.position.set(q*.62,.55,-2.2-7.4);h.renderOrder=5;hero.g.add(h)})}
// moving real lights
const PL=[...Array(7)].map(()=>{const p=new T.PointLight(0xffffff,0,17,1.7);scene.add(p);return p});
const NV=18,vU={tDiffuse:{value:null},tDepth:{value:null},iv:{value:new T.Matrix4()},ro:{value:V(0,0,0)},L:{value:[...Array(NV)].map(()=>new T.Vector4())},C:{value:[...Array(NV)].map(()=>new T.Color())},sp:{value:new T.Vector3()},sc:{value:new T.Color()},time:{value:0}};
const lampC=new T.Color('#ffb870');
function lights(cz,n){const w=(z,a,b,c,d)=>sm(a,b,z)*(1-sm(c,d,z));const pickN=(arr,N,a,b,c,d)=>arr.map(q=>[q,w(q[2]-cz,a,b,c,d)]).filter(q=>q[1]>0).sort((A,B)=>B[1]-A[1]).slice(0,N);
 const A=pickN(LAMP,4,-30,-16,2,12),B=pickN(SIGN,3,-34,-18,0,10);PL.forEach((p,i)=>{const q=i<4?A[i]:B[i-4];if(!q){p.intensity=0;return}p.position.set(q[0][0]*(i<4?.8:.85),q[0][1],q[0][2]);p.color.copy(i<4?lampC:q[0][3]);p.intensity=q[1]*n*(i<4?20:42)});
 const E=pickN(LAMP,10,-105,-70,3,9),F=pickN(SIGN,NV-10,-120,-80,2,7);for(let i=0;i<NV;i++){const q=i<10?E[i]:F[i-10];const l=vU.L.value[i];if(!q){l.w=0;continue}l.set(q[0][0],q[0][1],q[0][2],q[1]*n*(i<10?.085:.075)/(1+Math.max(0,cz-q[0][2])/(i<10?22:30)));vU.C.value[i].copy(i<10?lampC:q[0][3])}}
// ---------- looks
const C=x=>new T.Color(x);
const looks={
 gold:{top:'#3f7fc4',mid:'#ff9a6b',low:'#ffd08a',cl:'#ff9fa0',sunC:'#ffb560',sun:[-.05,.13,-1],sunK:1,stars:0,fog:'#f7b48c',f:[110,1300],hemi:['#ffd9c8','#b98a70',1.5],sl:['#ffb673',3.6],sd:[-.42,.62,-1],n:.12,K:.16,exp:.92,bloom:.28,spot:0,env:.9},
 pink:{top:'#3a4a9c',mid:'#e0609a',low:'#ffa265',cl:'#ff7f9d',sunC:'#ff7a50',sun:[-.05,.055,-1],sunK:1,stars:.15,fog:'#dc7f92',f:[60,850],hemi:['#e6b0dc','#80506a',1.5],sl:['#ff8a62',2.6],sd:[-.5,.34,-1],n:.5,K:.4,exp:.95,bloom:.38,spot:12,env:.85},
 dusk:{top:'#141c55',mid:'#7d3a95',low:'#ff7a5c',cl:'#b0508f',sunC:'#ff5a3c',sun:[.04,.012,-1],sunK:.85,stars:.6,fog:'#8a4a86',f:[250,1900],hemi:['#a58ae0','#403058',1.5],sl:['#ff8a70',1.3],sd:[-.4,.4,-1],n:.85,K:.95,exp:1.02,bloom:.42,spot:40,env:.8},
 night:{top:'#05071c',mid:'#1b1448',low:'#5c2168',cl:'#3a2258',sunC:'#000000',sun:[0,-.3,-1],sunK:0,stars:1,fog:'#2c1546',f:[50,620],hemi:['#8f7ae0','#5c2a50',1.15],sl:['#8fa0ff',.5],sd:[-.5,.8,.4],n:1,K:1.15,exp:1.08,bloom:.5,spot:70,env:.75}};
const SKY={gold:['#ff8f5a','#ffd07a','#ffb08a','#f0a07a','#ff9a4a'],red:['#d8485a','#ff8a4a','#ff6a5a','#c8607a','#ff6030'],violet:['#a04ac8','#ff80a0','#d070d8','#a860b0','#ff7090'],teal:['#4a90b8','#ffb890','#90b8d8','#8a90b0','#ffa070']}[CT.sky];
if(SKY){const mx=(a,b,k)=>'#'+new T.Color(a).lerp(new T.Color(b),k).getHexString();for(const [n,k] of[['pink',.9],['dusk',.55],['night',.12]]){const l=looks[n];l.mid=mx(l.mid,SKY[0],k);l.low=mx(l.low,SKY[1],k);l.cl=mx(l.cl,SKY[2],k);l.fog=mx(l.fog,SKY[3],k);if(n!=='night')l.sunC=mx(l.sunC,SKY[4],k)}}
const pg=new T.PMREMGenerator(r);let curLook='';
function look(n){if(n===curLook)return;curLook=n;const l=looks[n];for(const k of['top','mid','low','cl','sunC'])skyU[k].value.copy(C(l[k]));skyU.sun.value.set(...l.sun);skyU.sunK.value=l.sunK;skyU.stars.value=l.stars;
 scene.fog.color.copy(C(l.fog));scene.fog.near=l.f[0];scene.fog.far=l.f[1];hemi.color.set(l.hemi[0]);hemi.groundColor.set(l.hemi[1]);hemi.intensity=l.hemi[2];sun.color.set(l.sl[0]);sun.intensity=l.sl[1];sun.userData.d=V(...l.sd).normalize();
 glow.forEach(([m,d,ni])=>m.emissiveIntensity=lerp(d,ni,l.n));roadR.material.uniforms.K.value=l.K*.75;watR.material.uniforms.K.value=.95;r.toneMappingExposure=l.exp;bloom.strength=l.bloom;spot.intensity=l.spot;
 const s2=look.s2??=new T.Scene();s2.add(sky);sky.position.set(0,0,0);const k=skyU.sunK.value;skyU.sunK.value=k*.5;const ert=pg.fromScene(s2,0,.1,5000);scene.environment=ert.texture;scene.environment.dispose=()=>ert.dispose();skyU.sunK.value=k;scene.add(sky);scene.environmentIntensity=l.env}
const rt=new T.WebGLRenderTarget(W,H,{type:T.HalfFloatType,samples:4}),comp=new EffectComposer(r,rt);rt.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);comp.renderTarget1.depthTexture=rt.depthTexture;comp.renderTarget2.depthTexture=new T.DepthTexture(W,H,T.UnsignedIntType);comp.addPass(new RenderPass(scene,cam));
const vol=new ShaderPass(new T.ShaderMaterial({uniforms:vU,vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse,tDepth;uniform mat4 iv;uniform vec3 ro,sp,sc;uniform vec4 L[${NV}];uniform vec3 C[${NV}];uniform float time;
 float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}
 float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
 void main(){vec3 col=texture2D(tDiffuse,u).rgb;float z=texture2D(tDepth,u).r;vec4 w=iv*vec4(vec3(u,z)*2.-1.,1.);vec3 q=w.xyz/w.w-ro;float d=min(length(q),220.);vec3 rd=normalize(q),a=vec3(0.);
 for(int i=0;i<${NV};i++){if(L[i].w<=0.)continue;vec3 o=ro-L[i].xyz;float b=dot(rd,o),c=dot(o,o),s=1./sqrt(c-b*b+(i<10?.05:2.2));float l=s*(atan((d+b)*s)-atan(b*s));a+=C[i]*L[i].w*max(l-.16,0.);}
 float m=n((ro+rd*min(d,16.))*vec3(.35,.7,.35)+vec3(time*.2,0.,0.));a*=.65+.7*m;col+=a;
 if(sc.r>.001){vec3 g=vec3(0.);vec2 st=(sp.xy-u)/30.;vec2 p=u;float k=1.;float j=h(vec3(u*900.,1.));p+=st*j;for(int i=0;i<30;i++){p+=st;float sk=step(.99999,texture2D(tDepth,p).r);vec3 t=texture2D(tDiffuse,p).rgb;g+=min(max(t-.55,0.),vec3(3.))*sk*k;k*=.965;}col+=g/30.*sc*exp(-length((sp.xy-u)*vec2(.56,1.))*1.7);}
 gl_FragColor=vec4(col,1.);}`}),'tDiffuse');vol.uniforms=vU;comp.addPass(vol);
const bloom=new UnrealBloomPass(new T.Vector2(W/2,H/2),.4,.45,1.05);{const m=bloom.materialHighPassFilter,f=m.fragmentShader,k='vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 );';if(!f.includes(k))console.error('bloom patch miss');m.fragmentShader=f.replace(k,k+' texel.rgb=min(texel.rgb,vec3(4.))*smoothstep(0.,.10,vUv.x)*smoothstep(0.,.24,1.-vUv.x)*smoothstep(0.,.08,1.-vUv.y);');m.needsUpdate=true}
comp.addPass(bloom);comp.addPass(new OutputPass());
const grade=new ShaderPass({uniforms:{tDiffuse:{value:null},time:{value:0},night:{value:0}},vertexShader:`varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 u;uniform sampler2D tDiffuse;uniform float time,night;
 float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
 void main(){vec2 c=u-.5;vec2 ca=c*dot(c,c)*.006;vec3 k=vec3(texture2D(tDiffuse,u+ca).r,texture2D(tDiffuse,u).g,texture2D(tDiffuse,u-ca).b);
 float l=dot(k,vec3(.2126,.7152,.0722));k=mix(k,k*k*(3.-2.*k),.42);
 k+=mix(vec3(-.012,.012,.03),vec3(0.),smoothstep(0.,.45,l))*1.1;k*=mix(vec3(1.),vec3(1.06,1.0,.93),smoothstep(.45,1.,l));
 float l2=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l2),k,mix(.98,1.08,night));k*=1.-dot(c*vec2(.85,.8),c)*.95;
 k+=(h(u*vec2(1080.,1920.)+fract(time)*91.7)-.5)*.022;gl_FragColor=vec4(clamp(k,0.,1.),1.);}`});comp.addPass(grade);
// ---------- shots
const chase=(u)=>[V(lerp(1.0,-.9,u),lerp(.8,2.1,sm(0,1,u)),lerp(5.2,6.8,u)),V(-.1,lerp(1.25,1.7,u),-6),62];
const side=(u)=>[V(-8.2,lerp(1.0,1.5,u),lerp(-2.6,2.0,u)),V(0,1.75,lerp(-.4,.1,u)),64];
const pov=(u,t)=>[V(-.37+.012*Math.sin(t*3),1.33+.008*Math.sin(t*9),.62),V(-.1+.35*Math.sin(u*3.1),1.17,-6),74];
const front=(u)=>[V(lerp(-3.0,-1.7,u),lerp(.5,.95,u),lerp(-5.4,-4.8,u)),V(.1,.95,0),58];
const SEK=+(new URLSearchParams(location.search).get('sek')||62);
const SH=[{a:0,b:SEK,z0:-20,v:14,c(u,t){return [V((NASS?.35:-.55)+.35*Math.sin(t*.21),(NASS?3.15:2.35)+.2*Math.sin(t*.17+1),(NASS?7.9:7.0)-.5*Math.sin(t*.13)),V((NASS?-1.0:ORT==='stadt'?1.1:1.75)+.15*Math.sin(t*.21),2.75,-9),62]}}];
const LAST=SH[SH.length-1];
const out=document.createElement('canvas');out.width=W;out.height=H;const x=out.getContext('2d');
const kids=[...city.children,...leftPark.children].filter(o=>o!==far&&o!==leftPark&&!nd.includes(o)).map(o=>{city.updateMatrixWorld();const b=new T.Box3().setFromObject(o);return [o,b.min.z,b.max.z]});
function cull(z){for(const [o,a,b] of kids)o.visible=b>z-430&&a<z+34}
const mixc=(a,b,k)=>'#'+C(a).lerp(C(b),k).getHexString(),mix=(a,b,k)=>Array.isArray(a)?a.map((v,i)=>mix(v,b[i],k)):typeof a==='string'?mixc(a,b,k):lerp(a,b,k);
function sunsetLook(t){t=Math.floor(t*6)/6;const D={...looks.dusk,f:[60,760],K:.9},P=looks.pink,N=looks.night;const [A,B,k]=t<26?[P,D,sm(4,26,t)]:[D,N,sm(26,46,t)];const o={};for(const q in A)o[q]=mix(A[q],B[q],k);looks.cur=o;if(curLook!==t){const old=scene.environment;curLook='';look('cur');curLook=t;old&&old.dispose()}}
function world(t){const s=SH.find(s=>t<s.b)||LAST,u=(t-s.a)/(s.b-s.a),q=t-s.a;sunsetLook(t);city.visible=!s.bridge;leftPark.visible=!s.noL;br.visible=!!s.bridge;
 const cx=(s.x||2.0)+.12*Math.sin(t*.9),cz=s.z0-s.v*q;hero.g.position.set(cx,0,cz);hero.g.rotation.y=-.012*Math.cos(t*.9);hero.b.position.y=.008*Math.sin(t*17)+.006*Math.sin(t*11);hero.wheels.forEach(w=>w.rotation.z=-t*s.v/.35);hero.wheels.forEach(w=>w.position.y=.35-hero.b.position.y);hero.swi.rotation.z=.12*Math.sin(t*1.8);
 hero.people.visible=!s.pov;
 const [p,l,f]=s.c(u,t);cam.position.copy(p).add(V(cx,0,cz));cam.position.x+=.012*Math.sin(t*7.3);cam.position.y+=.01*Math.sin(t*8.9);cam.fov=f;cam.updateProjectionMatrix();cam.lookAt(l.x+cx,l.y,l.z+cz);
 sky.position.copy(cam.position);const d=sun.userData.d;sun.target.position.set(cx,0,cz-14);sun.position.copy(sun.target.position).addScaledVector(d,120);
 far.position.z=cz;cull(cz);traffic.forEach(({c,opp,i})=>{const v=s.bridge?22:12;c.rotation.y=Math.PI;const m=(i*42+17*((i*7)%3)+(14+12)*q)%378;c.position.set(-2.05,0,cz-345+m);});
 nd.forEach(g=>{g.position.z+=0;g.userData.z??=g.position.z;g.position.z=g.userData.z+g.userData.v*t;g.rotation.y=g.userData.v>0?0:Math.PI});
 roadR.material.uniforms.time.value=t;
 const nn=looks.cur.n;lights(cz,.3+.7*nn);lampShaft.uniforms.K.value=.03+.13*nn;headShaft.uniforms.K.value=.02+.06*nn;
 cam.updateMatrixWorld();vU.iv.value.copy(cam.projectionMatrix).multiply(cam.matrixWorldInverse).invert();vU.ro.value.copy(cam.position);const sv=skyU.sun.value.clone().normalize().multiplyScalar(900).add(cam.position).project(cam);vU.sp.value.set(sv.x*.5+.5,sv.y*.5+.5,0);vU.sc.value.set('#ff9a6a').multiplyScalar(1.1*skyU.sunK.value*Math.max(.25,1-nn));vU.time.value=t;grade.uniforms.time.value=t;grade.uniforms.night.value=nn}
// ---------- text
function txt(s,y,size,font,fill,a,o={}){x.save();x.globalAlpha=a;x.translate(W/2,y);x.scale(o.s||1,o.s||1);x.rotate(o.r||0);x.font=`${size}px ${font}`;x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';x.shadowColor=o.glow||'rgba(0,0,0,.55)';x.shadowBlur=o.blur||26;if(o.st){x.strokeStyle=o.st;x.lineWidth=o.lw||14;x.strokeText(s,0,0)}x.fillStyle=fill;x.fillText(s,0,0);x.restore()}
const pop=(t,a)=>{const k=Math.min(1,Math.max(0,(t-a)/.28));return 1+(1-k)*.35*Math.cos(k*4)};
function tag(s,t,a,b){if(t<a||t>b)return;const al=sm(a,a+.25,t)*sm(b,b-.25,t);x.save();x.globalAlpha=al;x.font='54px Ant,"WenQuanYi Zen Hei","DejaVu Sans",sans-serif';const w=x.measureText(s).width+130,X=(W-w)/2,y=330-(1-sm(a,a+.3,t))*30;x.fillStyle='rgba(12,8,28,.62)';x.beginPath();x.roundRect(X,y,w,96,48);x.fill();x.fillStyle='#ff3d8b';x.beginPath();x.arc(X+56,y+40,17,Math.PI*.85,Math.PI*.15);x.lineTo(X+56,y+72);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(X+56,y+40,7,0,7);x.fill();x.textBaseline='middle';x.fillText(s,X+90,y+52);x.restore()}
function overlay(t){
 const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'rgba(10,0,30,.32)');g.addColorStop(.25,'rgba(0,0,0,0)');g.addColorStop(.8,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(10,0,30,.35)');x.fillStyle=g;x.fillRect(0,0,W,H);
if(t<.4){x.fillStyle=`rgba(0,0,0,${1-t/.4})`;x.fillRect(0,0,W,H)}if(t>SEK-.7){x.fillStyle=`rgba(0,0,0,${(t-SEK+.7)/.7})`;x.fillRect(0,0,W,H)}}
window.frame=(t,n=1)=>{const s=SH.find(s=>t<s.b)||LAST;for(let i=0;i<n;i++){world(Math.min(t+i/n*.5/30,s.b-1e-4));r.shadowMap.autoUpdate=i===0;scene.updateMatrixWorld();if(wasser)wasser.visible=false;reflect.call(roadR,r,scene,cam);if(wasser)wasser.visible=true;vU.tDepth.value=comp.readBuffer.depthTexture;comp.render();x.globalAlpha=1/(i+1);x.drawImage(r.domElement,0,0)}x.globalAlpha=1;overlay(t);return out.toDataURL('image/jpeg',.95)};
window.D={r,roadR,scene,cam,bloom,comp,PL,T,city};window.dbg=()=>{const t=roadR.getRenderTarget(),o=[];for(const [x,y] of[[100,200],[360,640],[600,300],[600,900],[300,1100]]){const b=new Uint16Array(4);r.readRenderTargetPixels(t,x,y,1,1,b);o.push([...b].map(v=>+T.DataUtils.fromHalfFloat(v).toFixed(3)))}return {o,m:roadR.material.uniforms.textureMatrix.value.elements.map(v=>+v.toFixed(3)),v:roadR.visible,cam:cam.position.toArray(),q:cam.quaternion.toArray(),pr:roadR.camera?.projectionMatrix.elements.map(v=>+v.toFixed(3))}};window.info=()=>({instanced:MESHES,batches:INST,calls:r.info.render.calls});window.ready=true;
