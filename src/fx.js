import * as THREE from 'three';const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const add=c=>new THREE.MeshBasicMaterial({color:c,transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,fog:false});
export class Rastro{ // rastro luminoso
  constructor(scene,cores=[0x2f74ff,0x9fd0ff,0x6fb4ff]){this.H=[];this.on=0;this.R=[[.35,.16,.09],[.75,-.2,.12],[1.05,.2,.13],[1.4,-.14,.11],[1.62,.08,.08]].map(([h,o,w],q)=>{const n=26,g=new THREE.BufferGeometry(),p=new Float32Array((n+1)*6),i=[];for(let k=0;k<n;k++)i.push(k*2,k*2+1,k*2+3,k*2,k*2+3,k*2+2);g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setIndex(i);const m=new THREE.Mesh(g,add(cores[q%cores.length]));m.frustumCulled=false;scene.add(m);return {m,p,n,h,o,w}})}
  cores(c){this.R.forEach((r,q)=>r.m.material.color.set(c[q%c.length]))}
  limpa(){this.H.length=0}
  push(p,up,lado,dt){this.H.unshift({p:p.clone(),u:up.clone(),l:lado.clone(),t:0});for(const h of this.H)h.t+=dt;while(this.H.length>2&&this.H[this.H.length-1].t>.6)this.H.pop()}
  draw(cam,k,t){const H=this.H;this.R.forEach((r,q)=>{const vis=k>.02&&H.length>3;r.m.visible=vis;if(!vis)return;r.m.material.opacity=.85*k;const L=H.length-1,a=V(),b=V(),d=V(),v=V();for(let i=0;i<=r.n;i++){const u=i/r.n,f=u*L,j=Math.min(L-1,Math.floor(f)),e=f-j,A=H[j],B=H[j+1],w=Math.sin((A.t*14)+q*2)*.05*Math.min(1,u*5);a.copy(A.p).addScaledVector(A.u,r.h+w).addScaledVector(A.l,r.o*(1+3*u));b.copy(B.p).addScaledVector(B.u,r.h+w).addScaledVector(B.l,r.o*(1+3*u));d.copy(b).sub(a);a.addScaledVector(d,e);v.copy(cam.position).sub(a);d.cross(v);const n=d.length()||1;d.multiplyScalar(Math.min(1,Math.max(.12,(v.length()-1.5)/11))*r.w*(1-u)*Math.min(1,u*9)*(.6+.9*k)/n);r.p.set([a.x-d.x,a.y-d.y,a.z-d.z,a.x+d.x,a.y+d.y,a.z+d.z],i*6)}r.m.geometry.attributes.position.needsUpdate=true})}
}
export class Faiscas{
  constructor(scene,n=260){this.n=n;this.a=[];this.i=0;this.m=new THREE.InstancedMesh(new THREE.OctahedronGeometry(.05,0),new THREE.MeshBasicMaterial({color:0xffffff,fog:false}),n);this.m.frustumCulled=false;for(let i=0;i<n;i++){this.a.push({p:V(),v:V(),t:0,d:1,s:1,g:0});this.m.setColorAt(i,new THREE.Color(1,1,1))}scene.add(this.m);this.o=new THREE.Object3D();this.c=new THREE.Color()}
  emit(p,n,{cor=0x6fb4ff,v=4,s=1,d=.6,g=6,r=.2,dir}={}){for(let k=0;k<n;k++){const q=this.a[this.i=(this.i+1)%this.n];q.p.set(p.x+(Math.random()-.5)*r*2,p.y+(Math.random()-.5)*r*2,p.z+(Math.random()-.5)*r*2);q.v.set(Math.random()-.5,Math.random()-.2,Math.random()-.5).normalize().multiplyScalar(v*(.4+Math.random()));if(dir)q.v.addScaledVector(dir,v);q.t=q.d=d*(.5+Math.random());q.s=s*(.6+Math.random()*.8);q.g=g;this.m.setColorAt(this.i,this.c.set(Math.random()<.3?0xffffff:cor))}this.m.instanceColor.needsUpdate=true}
  update(dt){for(let i=0;i<this.n;i++){const q=this.a[i];if(q.t>0){q.t-=dt;q.v.y-=q.g*dt;q.p.addScaledVector(q.v,dt)}const s=q.t>0?q.s*q.t/q.d:0;this.o.position.copy(q.p);this.o.scale.set(s,s*1.5,s);this.o.rotation.set(q.t*9,q.t*7,0);this.o.updateMatrix();this.m.setMatrixAt(i,this.o.matrix)}this.m.instanceMatrix.needsUpdate=true}
}
// eletricidade: arcos quebrados em volta do corpo
export class Arcos{
  constructor(scene,cor=0x9fd0ff,n=6){this.L=[];for(let i=0;i<n;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(8*3*2),3));const m=new THREE.LineSegments(g,new THREE.LineBasicMaterial({color:cor,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,fog:false}));m.frustumCulled=false;scene.add(m);this.L.push({m,t:0})}this.k=0}
  update(dt,actor,k){this.L.forEach(l=>{l.t-=dt;l.m.visible=k>.02&&actor.obj.visible;if(!l.m.visible)return;if(l.t<=0){l.t=.04+Math.random()*.09;const p=l.m.geometry.attributes.position,a=V((Math.random()-.5)*1.3,Math.random()*1.8,(Math.random()-.5)*1.1),b=V((Math.random()-.5)*1.3,Math.random()*1.8,(Math.random()-.5)*1.1);actor.obj.localToWorld(a);actor.obj.localToWorld(b);let q=a.clone();for(let i=0;i<8;i++){const e=(i+1)/8,n=a.clone().lerp(b,e);if(i<7){n.x+=(Math.random()-.5)*.3;n.y+=(Math.random()-.5)*.3;n.z+=(Math.random()-.5)*.3}p.setXYZ(i*2,q.x,q.y,q.z);p.setXYZ(i*2+1,n.x,n.y,n.z);q=n}p.needsUpdate=true;l.m.material.opacity=Math.random()<k?1:0}})}
}
export class Ondas{
  constructor(scene,n=8){this.a=[];for(let i=0;i<n;i++){const m=new THREE.Mesh(new THREE.RingGeometry(.78,1,30),add(0x9fd0ff));m.visible=false;scene.add(m);this.a.push({m,t:0})}this.i=0}
  emit(p,{cor=0x9fd0ff,r=8,d=.7,up=V(0,1,0)}={}){const q=this.a[this.i=(this.i+1)%this.a.length];q.m.position.copy(p);q.m.quaternion.setFromUnitVectors(V(0,0,1),up.clone().normalize());q.m.material.color.set(cor);q.t=q.d=d;q.r=r}
  update(dt){for(const q of this.a){q.m.visible=q.t>0;if(q.t<=0)continue;q.t-=dt;const k=1-Math.max(0,q.t)/q.d;q.m.scale.setScalar(.3+q.r*(1-Math.pow(1-k,2.6)));q.m.material.opacity=1-k}}
}
// pós-efeito: distorção de velocidade, linhas, câmera lenta
export class Pos{
  constructor(r){this.r=r;this.on=true;this.U={T:{value:null},v:{value:0},l:{value:0},t:{value:0},d:{value:0},a:{value:1}};this.rt=new THREE.WebGLRenderTarget(4,4,{samples:4,type:THREE.HalfFloatType});this.s=new THREE.Scene();this.c=new THREE.OrthographicCamera(-1,1,1,-1,0,1);
    this.s.add(new THREE.Mesh(new THREE.PlaneGeometry(2,2),new THREE.ShaderMaterial({uniforms:this.U,depthTest:false,vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 u;uniform sampler2D T;uniform float v,l,t,d,a;float h(float x){return fract(sin(x*91.7)*4375.5);}
    void main(){vec2 p=u-.5;float r=length(p*vec2(a,1.));vec2 q=p;q*=1.-v*.10*r*r;q+=normalize(p+1e-4)*sin(r*42.-t*22.)*.0035*(v*smoothstep(.25,.7,r)+l*.8);vec2 s=p*r*(v*.05+l*.02+d*.05);vec3 c;c.r=texture2D(T,q+.5+s).r;c.g=texture2D(T,q+.5).g;c.b=texture2D(T,q+.5-s).b;
    if(v>.01){vec3 b=c;for(int i=1;i<5;i++)b+=texture2D(T,.5+q*(1.-float(i)*.011*v*smoothstep(.15,.8,r))).rgb;c=b/5.;float an=atan(p.y,p.x*a);float k=floor(an*26.);float st=step(.86,h(k+floor(t*18.)))*smoothstep(.42,.85,r)*v;c+=st*vec3(.35,.55,.9)*.5;}
    c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*vec3(.62,.8,1.25),l*.55);c*=1.-smoothstep(.45,1.05,r)*(.22+.35*l);c.r+=d*.18*smoothstep(.2,.8,r);gl_FragColor=vec4(c,1.);
    #include <colorspace_fragment>
    }`})))}
  size(w,h){this.rt.setSize(w,h);this.U.a.value=w/h}
  render(s,c,t){if(!this.on){this.r.setRenderTarget(null);this.r.render(s,c);return}this.U.t.value=t;this.r.setRenderTarget(this.rt);this.r.render(s,c);this.r.setRenderTarget(null);this.U.T.value=this.rt.texture;this.r.render(this.s,this.c)}
}
