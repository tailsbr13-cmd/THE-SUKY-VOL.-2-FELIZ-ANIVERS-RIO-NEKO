import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const P=48,N=17,HALF=N*P/2,bc=i=>(i-8)*P; // centro do quarteirão i
export const TORRE={x:bc(9),z:bc(1),w:26,h:260},PRACA={x:bc(7),z:bc(14)};
export const CINEMA={x:bc(8),z:bc(12)},PIZZA={x:bc(6),z:bc(12)};
let sd=1;const R=()=>{sd=(sd*16807)%2147483647;return sd/2147483647},rr=(a,b)=>a+R()*(b-a),pick=a=>a[Math.floor(R()*a.length)];
const C=h=>{const c=new THREE.Color(h);return [c.r,c.g,c.b]};
export class Geo{
  constructor(){this.p=[];this.n=[];this.c=[];this.w=[]}
  quad(a,b,c,d,n,col,w){const q=[a,b,c,a,c,d],W=w?[w[0],w[1],w[2],w[0],w[2],w[3]]:null;q.forEach((v,i)=>{this.p.push(v[0],v[1],v[2]);this.n.push(n[0],n[1],n[2]);this.c.push(col[0],col[1],col[2]);if(W)this.w.push(W[i][0],W[i][1]);else this.w.push(-9,-9)})}
  // win: {w,h} tamanho da janela; roof: cor do topo
  box(x,y,z,w,h,d,col,{win,roof,rot=0}={}){const c=Math.cos(rot),s=Math.sin(rot),X=w/2,Z=d/2,q=(a,b,e)=>[x+a*c+e*s,y+b,z-a*s+e*c],nn=(a,e)=>[a*c+e*s,0,-a*s+e*c];
    const F=(a0,z0,a1,z1,n,L)=>{let W=null;if(win){const u0=Math.floor(R()*300)+1,v0=Math.floor(R()*90)+1,nu=Math.max(1,Math.round(L/win.w)),nv=Math.max(1,Math.round(h/win.h));W=[[u0,v0],[u0+nu,v0],[u0+nu,v0+nv],[u0,v0+nv]]}this.quad(q(a0,0,z0),q(a1,0,z1),q(a1,h,z1),q(a0,h,z0),n,col,W)};
    F(-X,Z,X,Z,nn(0,1),w);F(X,-Z,-X,-Z,nn(0,-1),w);F(X,Z,X,-Z,nn(1,0),d);F(-X,-Z,-X,Z,nn(-1,0),d);
    this.quad(q(-X,h,Z),q(X,h,Z),q(X,h,-Z),q(-X,h,-Z),[0,1,0],roof||col);if(y>.3)this.quad(q(-X,0,-Z),q(X,0,-Z),q(X,0,Z),q(-X,0,Z),[0,-1,0],col)}
  flat(x,y,z,w,d,col){this.quad([x-w/2,y,z+d/2],[x+w/2,y,z+d/2],[x+w/2,y,z-d/2],[x-w/2,y,z-d/2],[0,1,0],col)}
  blob(x,y,z,r,col,sy=.85,det=1){const g=new THREE.IcosahedronGeometry(r,det),q=g.attributes.position,a=V(),b=V(),c=V();const j=(v)=>{const k=1+(Math.abs(Math.sin(v.x*12.3+v.y*7.1+v.z*9.7+x))-.5)*.28;v.multiplyScalar(k);v.y*=sy;return v};for(let i=0;i<q.count;i+=3){j(a.fromBufferAttribute(q,i));j(b.fromBufferAttribute(q,i+1));j(c.fromBufferAttribute(q,i+2));const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize(),k=.9+R()*.2;for(const v of[a,b,c]){this.p.push(v.x+x,v.y+y,v.z+z);this.n.push(n.x,n.y,n.z);this.c.push(col[0]*k,col[1]*k,col[2]*k);this.w.push(-9,-9)}}}
  tree(x,z,s=1){this.box(x,0,z,.45*s,2.6*s,.45*s,C(0x5a3f33));const g=C(pick([0x4f8a42,0x6b9c46,0x3f7a50,0x86a84c]));this.blob(x,3.8*s,z,1.9*s,g);this.blob(x+1*s,3.2*s,z+.5*s,1.2*s,g);this.blob(x-.9*s,3.4*s,z-.4*s,1.3*s,g)}
  build(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(this.p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(this.n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(this.c,3));g.setAttribute('aw',new THREE.Float32BufferAttribute(this.w,2));return g}
}
export const UCITY={uNoite:{value:0}};
export function matCidade(){const m=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=s=>{s.uniforms.uNoite=UCITY.uNoite;
  s.vertexShader='attribute vec2 aw;varying vec2 vAW;varying vec3 vPW;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvAW=aw;vPW=(modelMatrix*vec4(position,1.)).xyz;');
  s.fragmentShader='varying vec2 vAW;varying vec3 vPW;uniform float uNoite;float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec3 bl=floor(vPW*2.+.01);float fd=1.-smoothstep(.15,.6,max(fwidth(vPW.x)+fwidth(vPW.z),fwidth(vPW.y)));diffuseColor.rgb*=1.+(h2(bl.xz+bl.y*7.3)-.5)*.13*fd;
   vec3 luz=vec3(0.);if(vAW.x>-1.){vec2 f=fract(vAW),c=floor(vAW);float fw=fwidth(vAW.x)+fwidth(vAW.y);float w=step(.2,f.x)*step(f.x,.8)*step(.24,f.y)*step(f.y,.84);w=mix(w,.38,smoothstep(.35,1.2,fw));float h=h2(c);
    vec3 vid=mix(vec3(.10,.16,.26),vec3(.36,.52,.68),f.y*.7+h*.3);diffuseColor.rgb=mix(diffuseColor.rgb,vid,w);
    float ac=step(.58,h);ac=mix(ac,.42,smoothstep(.6,2.,fw));luz=w*ac*uNoite*mix(vec3(1.,.72,.38),vec3(.62,.82,1.),step(.86,h))*(.65+.5*fract(h*17.));}`)
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=luz;')};return m}
export function buildCity(scene){
  const chunks=new Map(),mat=matCidade(),cols=new Map(),ck=(x,z)=>Math.floor((x+HALF)/(P*2))+','+Math.floor((z+HALF)/(P*2));
  const G=(x,z)=>{const k=ck(x,z);if(!chunks.has(k))chunks.set(k,new Geo());return chunks.get(k)};
  const gk=(i,j)=>i*1000+j;const solid=(x0,x1,z0,z1,y1,y0=0)=>{const b={x0,x1,z0,z1,y1,y0};for(let i=Math.floor((x0+HALF)/24);i<=Math.floor((x1+HALF)/24);i++)for(let j=Math.floor((z0+HALF)/24);j<=Math.floor((z1+HALF)/24);j++){const k=gk(i,j);if(!cols.has(k))cols.set(k,[]);cols.get(k).push(b)}return b};
  const near=(x,z)=>cols.get(gk(Math.floor((x+HALF)/24),Math.floor((z+HALF)/24)))||[];
  const glow=new Geo(); // luminárias, letreiros (material sem luz)
  const wall=[0xb9836a,0xc9b79c,0x8c97a8,0xd8cdbb,0x7d8ea3,0xa8706a,0x9fae9b,0xc7a27c,0x6d7890,0xe0d6c8,0x86756f].map(C),down=[0x4d5e7a,0x5a6d86,0x3f4e68,0x68788c,0x7d8aa0].map(C);
  const casa=(g,x,z,w,d,h,col,o={})=>{const wn={w:rr(2.4,3.6),h:rr(3,3.6)},dk=col.map(v=>v*.62);g.box(x,0,z,w+.3,3.6,d+.3,dk,{roof:dk});g.box(x,3.6,z,w,h-3.6,d,col,{win:wn,roof:col.map(v=>v*.72)});
    for(const [a,b,c,e] of [[0,d/2-.2,w,.4],[0,-d/2+.2,w,.4],[w/2-.2,0,.4,d],[-w/2+.2,0,.4,d]])g.box(x+a,h,z+b,c,.7,e,col.map(v=>v*.85));
    if(w>9){g.box(x+rr(-w/4,w/4),h,z+rr(-d/4,d/4),rr(2,3.4),rr(1.4,2.8),rr(2,3.4),C(0x8d929c));if(R()<.4)g.box(x-w*.28,h,z+d*.2,.18,rr(4,8),.18,C(0x555b66));if(R()<.3){g.box(x+w*.25,h+1.4,z-d*.22,2.2,2.4,2.2,C(0x8a5a40));g.box(x+w*.25,h,z-d*.22,.4,1.4,.4,C(0x444444))}}
    // vitrine e toldo
    glow.box(x,1.0,z+d/2+.2,w*.62,1.7,.06,R()<.5?C(0xffd9a0):C(0xa9d4ff));const tc=C(pick([0xc8473d,0x2f7f6d,0x3e62b0,0xd49a32]));for(const s of [1,-1])g.box(x,3.0,z+s*(d/2+.75),w*.7,.22,1.4,tc);
    solid(x-w/2-.15,x+w/2+.15,z-d/2-.15,z+d/2+.15,h)};
  const carro=(g,x,z,rot,col)=>{g.box(x,.35,z,1.9,.75,4.3,col,{rot});g.box(x,1.1,z,1.65,.62,2.2,C(0x26303c),{rot,roof:col});for(const [a,b] of [[.95,1.35],[-.95,1.35],[.95,-1.35],[-.95,-1.35]]){const c=Math.cos(rot),s=Math.sin(rot);g.box(x+a*c*.9+b*s,0,z-a*s*.9+b*c,.3,.68,.68,C(0x16181c),{rot})}const r=Math.abs(Math.sin(rot))>.5;solid(x-(r?2.1:.95),x+(r?2.1:.95),z-(r?.95:2.1),z+(r?.95:2.1),1.6)};
  const carCol=[0xc4433a,0xe5e2da,0x3b5f9e,0x2d3138,0xd9a43a,0x5f8f86].map(C);
  const rua=C(0x4a4f58),calc=C(0xa9a49a),faixa=C(0xd9d6cc),gram=C(0x79a653);
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){const x=bc(i),z=bc(j),g=G(x,z);sd=1+i*7919+j*104729;for(let q=0;q<5;q++)R();
    g.flat(x,0,z,P,P,rua);g.box(x,0,z,36,.12,36,calc);
    for(let q=-2;q<=2;q++){g.flat(x+24,.015,z+q*7,.22,3,faixa);g.flat(x+q*7,.015,z+24,3,.22,faixa)}
    for(let q=0;q<5;q++){g.flat(x+19.5+q*1.9,.016,z+16.2,1,2.4,faixa);g.flat(x+16.2,.016,z+19.5+q*1.9,2.4,1,faixa)}
    for(const [a,b] of [[-16.6,-8],[-16.6,9],[16.6,-9],[16.6,8]]){g.box(x+a,.12,z+b,.14,5,.14,C(0x3a4048));glow.box(x+a+(a<0?-.5:.5),5,z+b,1.1,.14,.32,C(0xffe2ae))}
    const dist=Math.hypot(x-TORRE.x,z-TORRE.z),praca=i===7&&j===14,torre=i===9&&j===1,cine=i===8&&j===12,pz=i===6&&j===12,parque=!torre&&i!==10&&!cine&&!pz&&!praca&&R()<.085;
    if(praca||parque){g.box(x,.12,z,34,.06,34,gram);g.flat(x,.2,z,3.4,34,C(0xcdbf9f));g.flat(x,.2,z,34,3.4,C(0xcdbf9f));
      if(praca){for(let k=0;k<20;k++){const a=k/20*6.283;g.box(x+Math.sin(a)*4.6,.18,z+Math.cos(a)*4.6,1.6,.55,.5,C(0xb9b2a4),{rot:a})}g.flat(x,.4,z,7.4,7.4,C(0x5fb0cc));g.box(x,.2,z,.9,2.1,.9,C(0xc7c0b2));g.box(x,2.1,z,2.2,.25,2.2,C(0xc7c0b2));solid(x-4.4,x+4.4,z-4.4,z+4.4,.8)}
      for(let k=0;k<(praca?16:12);k++){const a=rr(5,15)*(R()<.5?-1:1),b=rr(5,15)*(R()<.5?-1:1);if(praca&&a>3&&b>3&&a<13&&b<13)continue;g.tree(x+a,z+b,rr(.9,1.35))}
      for(let k=0;k<46;k++){const a=rr(2.4,16)*(R()<.5?-1:1),b=rr(2.4,16)*(R()<.5?-1:1),q=C(pick([0xffffff,0xf4d35e,0xc9b6f2,0xf28cab,0x8fb8ff]));if(praca&&Math.hypot(a,b)<6)continue;g.box(x+a,.18,z+b,.05,.32,.05,C(0x4d7d3a));g.box(x+a,.5,z+b,.2,.09,.2,q);g.box(x+a,.52,z+b,.08,.11,.08,C(0xf6c84c))}
      for(const [a,b,r] of praca?[]:[[6,2.6,0],[-6,-2.6,Math.PI]])banco(g,x+a,z+b,r);continue}
    if(torre){const h=TORRE.h,w=26,cc=C(0x3b4a66);g.box(x,0,z,w+1.4,7,w+1.4,C(0x2c3549));g.box(x,7,z,w,h-7,w,cc,{win:{w:2.6,h:4},roof:C(0x5a606c)});for(const s of [-1,1])for(const q of [-1,1])g.box(x+s*13,0,z+q*13,.9,h,.9,C(0x7f8ba3));solid(x-13,x+13,z-13,z+13,h);
      g.flat(x,h+.02,z,17,17,C(0x474d59));for(let k=0;k<24;k++){const a=k/24*6.283;g.box(x+Math.sin(a)*7,h,z+Math.cos(a)*7,1.9,.05,.4,C(0xe8c34a),{rot:a})}
      for(const [a,b,c,e] of [[0,12.7,26,.5],[0,-12.7,26,.5],[12.7,0,.5,26],[-12.7,0,.5,26]])g.box(x+a,h,z+b,c,.75,e,C(0x7f8ba3));
      g.box(x-9.6,h,z-9.6,4,3.2,4,C(0x6b7488));g.box(x-9.6,h+3.2,z-9.6,.4,17,.4,C(0x99a2b4));glow.box(x-9.6,h+20,z-9.6,.7,.7,.7,C(0xff4a3c));glow.box(x,h-3,z+13.1,18,.35,.1,C(0x6fb4ff));glow.box(x,h-3,z-13.1,18,.35,.1,C(0x6fb4ff));continue}
    if(i===10&&(j===1||j===2)){const h=j===1?170:120,w=24,cc=C(j===1?0x57466a:0x6a4a48);g.box(x,0,z,w+1,6,w+1,cc.map(v=>v*.6));g.box(x,6,z,w,h-6,w,cc,{win:{w:3,h:4},roof:C(0x565b66)});solid(x-12,x+12,z-12,z+12,h);continue}
    if(cine||pz){const h=cine?16:9,c=C(cine?0x7a3040:0xb3563c);g.box(x,.12,z-3,28,h,24,c,{roof:c.map(v=>v*.7)});solid(x-14,x+14,z-15,z+9,h);glow.box(x,h*.62,z+9.1,18,2.4,.2,C(cine?0xffd977:0xffe9b8));for(let k=0;k<9;k++)glow.box(x-8+k*2,h*.62-1.7,z+9.2,.35,.35,.2,C(0xffffff));glow.box(x,1,z+9.05,7,2.4,.1,C(0xffcf8a));g.box(x,3.7,z+10.4,20,.3,3,C(cine?0xd8b04a:0x3d7a4c));
      if(pz){glow.blob(x-9,h+2.6,z+4,1.7,C(0xf2b13e),.35,1);for(let k=0;k<5;k++)glow.blob(x-9+Math.sin(k*1.26)*.9,h+3.05,z+4+Math.cos(k*1.26)*.9,.28,C(0xc93a2c),.5,0)}else for(const s of [-1,1])glow.box(x+s*11,h*.35,z+9.2,1.6,7,.15,C(s<0?0x7fb6ff:0xff9a7f));continue}
    // prédios comuns
    const alto=Math.max(0,1-dist/330),lay=R();const lots=lay<.18?[[0,0,30,30]]:lay<.5?[[-8,0,14,30],[8,0,14,30]]:lay<.7?[[0,-8,30,14],[0,8,30,14]]:[[-8,-8,14,14],[8,-8,14,14],[-8,8,14,14],[8,8,14,14]];
    for(const [a,b,w,d] of lots){const h=(8+R()*20)*(1+alto*alto*3.4)*(R()<.12?1.5:1),q=alto>.45?pick(down):pick(wall),ww=w-rr(0,2.4),dd=d-rr(0,2.4);if(h>46&&w>12){const h1=h*rr(.5,.7);casa(g,x+a,z+b,ww,dd,h1,q);g.box(x+a,h1,z+b,ww*.68,h-h1,dd*.68,q,{win:{w:3,h:3.4},roof:q.map(v=>v*.7)});solid(x+a-ww*.34,x+a+ww*.34,z+b-dd*.34,z+b+dd*.34,h,h1)}else casa(g,x+a,z+b,ww,dd,h,q)}
    for(let k=0;k<3;k++)if(R()<.5)g.tree(x+pick([-16.8,16.8]),z+rr(-13,13),.72);
    if(R()<.75)carro(g,x+18.6,z+rr(-12,12),0,pick(carCol));if(R()<.6)carro(g,x+rr(-12,12),z+18.6,Math.PI/2,pick(carCol));
  }
  function banco(g,x,z,r){const c=Math.cos(r),s=Math.sin(r),m=C(0x9a6a44),f=C(0x3b4048);const b=(a,y,e,w,h,d,k)=>g.box(x+a*c+e*s,y,z-a*s+e*c,w,h,d,k,{rot:r});for(let k=0;k<3;k++)b(0,.44,-.2+k*.2,2.2,.07,.16,m);for(let k=0;k<2;k++)b(0,.72+k*.24,-.38,2.2,.17,.06,m);for(const q of [-.9,.9]){b(q,0,0,.09,.46,.5,f);b(q,.44,-.4,.09,.66,.07,f)}}
  // banco da história, com flores em volta
  const BANCO={x:PRACA.x+8,z:PRACA.z+7,yaw:0};{const g=G(BANCO.x,BANCO.z);banco(g,BANCO.x,BANCO.z,0);sd=77;for(let k=0;k<70;k++){const a=rr(-3.2,3.2),b=rr(-1.6,3.4);if(Math.abs(a)<1.35&&b>-.7&&b<1.25)continue;const q=C(pick([0xffffff,0xf4d35e,0xc9b6f2,0xf28cab,0x8fb8ff,0xff9f7a])),h=rr(.3,.62);g.box(BANCO.x+a,.18,BANCO.z+b,.05,h,.05,C(0x4d7d3a));for(let p=0;p<4;p++)g.box(BANCO.x+a+Math.sin(p*1.57)*.09,.18+h,BANCO.z+b+Math.cos(p*1.57)*.09,.11,.05,.11,q);g.box(BANCO.x+a,.19+h,BANCO.z+b,.09,.07,.09,C(0xf6c84c))}g.tree(BANCO.x-4.2,BANCO.z-3.4,1.4);g.tree(BANCO.x+4.4,BANCO.z-3,1.2);g.tree(BANCO.x+.6,BANCO.z-5,1.3)}
  // entorno: campo e montanhas
  {const g=new Geo();sd=5;for(const [a,b,w,d] of [[0,HALF+400,2400,800],[0,-HALF-400,2400,800],[HALF+400,0,800,HALF*2],[-HALF-400,0,800,HALF*2]])g.flat(a,-.05,b,w,d,C(0x6f9a56));for(let k=0;k<60;k++){const a=k/60*6.283+rr(-.04,.04),r=rr(620,860),h=rr(70,190);g.blob(Math.sin(a)*r,-10,Math.cos(a)*r,h,C(pick([0x5f7f6e,0x6d86a0,0x58758a])),.95,1)}for(let k=0;k<150;k++){const a=rr(0,6.283),r=rr(HALF*1.45,HALF*1.7);g.tree(Math.sin(a)*r,Math.cos(a)*r,rr(1.4,2.6))}const m=new THREE.Mesh(g.build(),mat);m.frustumCulled=false;scene.add(m);chunks.set('fora',null)}
  const meshes=[];for(const [k,g] of chunks){if(!g)continue;const m=new THREE.Mesh(g.build(),mat);m.castShadow=m.receiveShadow=true;m.geometry.computeBoundingSphere();scene.add(m);meshes.push(m)}
  const glm=new THREE.MeshBasicMaterial({vertexColors:true}),gm=new THREE.Mesh(glow.build(),glm);gm.frustumCulled=false;scene.add(gm);
  // letreiros
  const placa=(tx,x,y,z,w,h,cor)=>{const c=document.createElement('canvas');c.width=512;c.height=96;const q=c.getContext('2d');q.fillStyle=cor;q.font='900 74px system-ui,sans-serif';q.textAlign='center';q.textBaseline='middle';q.fillText(tx,256,52);const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:t,transparent:true}));m.position.set(x,y,z);scene.add(m)};
  placa('CINE LUNAR',CINEMA.x,11.2,CINEMA.z+9.25,15,2.6,'#5a1626');placa('PIZZA 2 IRMÃOS',PIZZA.x,6.85,PIZZA.z+9.25,16,2.6,'#8a2a1c');
  // trânsito
  const NC=34,cg=new Geo();cg.box(0,.35,0,1.9,.75,4.3,[1,1,1]);cg.box(0,1.1,-.1,1.65,.6,2.2,[.12,.15,.2],{roof:[1,1,1]});for(const [a,b] of [[.85,1.35],[-.85,1.35],[.85,-1.35],[-.85,-1.35]])cg.box(a,0,b,.3,.68,.68,[.06,.06,.08]);
  const TR=new THREE.InstancedMesh(cg.build(),mat,NC),cars=[],cc=new THREE.Color();sd=99;for(let k=0;k<NC;k++){const v=R()<.5,ln=Math.floor(rr(0,N-1)),d=R()<.5?1:-1;cars.push({v,c:-HALF+P*(ln+1)+d*(v?-2.4:2.4)*1,a:rr(-HALF,HALF),d,s:rr(8,13),y:0,vy:0,sp:0});TR.setColorAt(k,cc.set(pick([0xc4433a,0xe5e2da,0x3b5f9e,0x434a55,0xd9a43a,0x5f8f86])))}TR.frustumCulled=false;TR.castShadow=true;scene.add(TR);
  // pedestres
  const NP=70,pg=new Geo();pg.box(-.13,0,0,.2,.8,.24,[.2,.22,.3]);pg.box(.13,0,0,.2,.8,.24,[.2,.22,.3]);pg.box(0,.8,0,.56,.62,.32,[1,1,1]);pg.box(0,1.42,0,.4,.4,.38,[.86,.62,.5]);pg.box(0,1.72,-.03,.44,.16,.42,[.13,.09,.08]);
  const PE=new THREE.InstancedMesh(pg.build(),mat,NP),peds=[];for(let k=0;k<NP;k++){peds.push({i:Math.floor(rr(3,14)),j:Math.floor(rr(1,16)),u:rr(0,4),s:rr(.022,.04)*(R()<.5?-1:1),h:0,vh:0});PE.setColorAt(k,cc.set(pick([0xd5604c,0x4b7fc2,0xe9e2d0,0x58a070,0xe0a83c,0x8d68b0])))}PE.frustumCulled=false;PE.castShadow=true;scene.add(PE);
  const o=new THREE.Object3D();let tt=0;
  function update(dt,pp,ped=true){tt+=dt;cars.forEach((c,k)=>{const x=c.v?c.c:c.a,z=c.v?c.a:c.c;const dx=x-pp.x,dz=z-pp.z,ad=(c.v?-dz:-dx)*c.d,la=Math.abs(c.v?dx:dz);const stop=pp.y<2.5&&ad>0&&ad<12&&la<2;c.sp+=((stop?0:c.s)-c.sp)*Math.min(1,dt*3);c.a+=c.d*c.sp*dt;if(Math.abs(c.a)>HALF)c.a=-HALF*Math.sign(c.a);c.vy-=20*dt;c.y=Math.max(0,c.y+c.vy*dt);if(!c.y)c.vy=0;o.position.set(x,c.y,z);o.rotation.set(c.y*.25,c.v?(c.d>0?0:Math.PI):(c.d>0?Math.PI/2:-Math.PI/2),c.y*.2);o.scale.setScalar(1);o.updateMatrix();TR.setMatrixAt(k,o.matrix)});TR.instanceMatrix.needsUpdate=true;
    PE.visible=ped;if(ped){peds.forEach((q,k)=>{q.u=(q.u+q.s*dt*1.05+4)%4;const f=Math.floor(q.u),e=(q.u-f)*2-1,L=17.2;const x=bc(q.i)+[e*L,L,-e*L,-L][f],z=bc(q.j)+[-L,e*L,L,-e*L][f];q.vh-=16*dt;q.h=Math.max(0,q.h+q.vh*dt);if(!q.h)q.vh=0;q.x=x;q.z=z;const w=[1.57,0,-1.57,Math.PI][f]+(q.s<0?Math.PI:0);o.position.set(x,.12+q.h+Math.abs(Math.sin(tt*7+k))*.05,z);o.rotation.set(0,w,Math.sin(tt*7+k)*.06);o.scale.setScalar(.95+.15*((k*37%10)/10));o.updateMatrix();PE.setMatrixAt(k,o.matrix)});PE.instanceMatrix.needsUpdate=true}}
  // empurrão da onda elétrica
  const empurra=(x,z,r)=>{let n=0;cars.forEach(c=>{const X=c.v?c.c:c.a,Z=c.v?c.a:c.c;if(Math.hypot(X-x,Z-z)<r){c.vy=9;c.sp=0;n++}});peds.forEach(q=>{if(q.x!==undefined&&Math.hypot(q.x-x,q.z-z)<r)q.vh=3.5});return n};
  // chão sob um ponto
  const chao=(x,y,z,r=.25)=>{let h=0;for(const b of near(x,z))if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r&&b.y1<=y+.6&&b.y1>h)h=b.y1;return h};
  const colide=(x,y,z,r,alt=1.7)=>{for(const b of near(x,z))if(x>b.x0-r&&x<b.x1+r&&z>b.z0-r&&z<b.z1+r&&y<b.y1-.05&&y+alt>b.y0)return b;return null};
  return {update,near,chao,colide,empurra,cars,meshes,mat,BANCO,setGlow:v=>glm.color.setScalar(v),vis:v=>{TR.visible=PE.visible=v}};
}
// ---- céu e clima
const HORAS={tarde:{t:0x4f9bd8,m:0xa9d3ea,h:0xffe6bf,f:0xd9e2dc,s:0xffe3b0,si:2.5,hc:0xe8f2ff,hg:0xb6ac86,hi:1.9,n:0,d:[-.55,.75,.5],e:0},
 por:{t:0x26316e,m:0xb0608e,h:0xffa25e,f:0xc98a86,s:0xffb27a,si:2.2,hc:0xc6b6e8,hg:0x8a6a72,hi:1.7,n:.75,d:[-.7,.35,-.6],e:.25},
 noite:{t:0x070b26,m:0x1b2c66,h:0x5a5fa8,f:0x2c3768,s:0xb9ceff,si:1.7,hc:0xa8bbf6,hg:0x525c7c,hi:1.85,n:1,d:[-.45,.7,-.5],e:1},
 manha:{t:0x5fb2ec,m:0xbfe4f4,h:0xfff1d6,f:0xe4eee9,s:0xfff0cf,si:2.6,hc:0xf2f8ff,hg:0xc0b894,hi:2.05,n:0,d:[.5,.7,.55],e:0}};
export function buildSky(scene){
  const U={t:{value:new THREE.Color()},m:{value:new THREE.Color()},h:{value:new THREE.Color()},d:{value:V(0,1,0)},s:{value:new THREE.Color()},e:{value:0}};
  const sky=new THREE.Mesh(new THREE.SphereGeometry(900,24,16),new THREE.ShaderMaterial({uniforms:U,side:THREE.BackSide,depthWrite:false,fog:false,vertexShader:'varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 v;uniform vec3 t,m,h,d,s;uniform float e;float hs(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5);}void main(){vec3 q=normalize(v);float y=floor(max(q.y,0.)*48.)/48.;vec3 c=y<.28?mix(h,m,y/.28):mix(m,t,min(1.,(y-.28)/.5));
   float a=dot(q,normalize(d));c+=s*(step(.9975,a)*1.2+pow(max(a,0.),40.)*.28+step(.992,a)*.12);vec3 g=floor(q*170.);float st=step(.9985,hs(g))*e*step(.05,q.y);c+=st*vec3(.85,.9,1.);
   vec2 cu=q.xz/(q.y+.18)*2.2;vec2 ci=floor(cu*9.)/9.;float cl=sin(ci.x*1.7+1.)*sin(ci.y*2.3)+.6*sin(ci.x*4.1+ci.y*3.3)+.35*sin(ci.y*8.7-ci.x*6.1);c=mix(c,mix(h,vec3(1.),.45*(1.-e)),smoothstep(.75,.95,cl)*.55*smoothstep(.06,.25,q.y));gl_FragColor=vec4(c,1.);
   #include <colorspace_fragment>
   }`}));sky.renderOrder=-10;sky.frustumCulled=false;scene.add(sky);
  scene.fog=new THREE.Fog(0xffffff,90,430);const hemi=new THREE.HemisphereLight(0xffffff,0x888888,1.8),sun=new THREE.DirectionalLight(0xffffff,2);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:160});sun.shadow.bias=-.0006;sun.shadow.normalBias=.06;sun.shadow.mapSize.set(1024,1024);scene.add(hemi,sun,sun.target);
  const S={hora:'',sky,sun,hemi,far:430,set(n){S.hora=n;const k=HORAS[n];U.t.value.set(k.t);U.m.value.set(k.m);U.h.value.set(k.h);U.s.value.set(k.s);U.e.value=k.e;U.d.value.set(...k.d).normalize();scene.fog.color.set(k.f);sun.color.set(k.s);sun.intensity=k.si;hemi.color.set(k.hc);hemi.groundColor.set(k.hg);hemi.intensity=k.hi;UCITY.uNoite.value=k.n;S.city&&S.city.setGlow(.75+.45*k.n)},
   follow(p,cam){sky.position.copy(cam.position);sun.target.position.copy(p);sun.position.copy(p).addScaledVector(U.d.value,70);const alt=Math.max(0,Math.min(1,cam.position.y/260));scene.fog.near=S.far*(.2+.25*alt);scene.fog.far=S.far*(1+1.0*alt)}};return S}
