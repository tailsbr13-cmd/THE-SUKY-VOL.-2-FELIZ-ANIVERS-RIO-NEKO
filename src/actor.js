import * as THREE from 'three';import {buildCharacter} from './char.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export const ESC=.18; // personagem tem ~10 unidades: vira ~1,85 m
const sin=Math.sin,cos=Math.cos,lerp=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
const R=[1.4,4.85,.12],BL=[.3,0,-1],BR=[-.3,0,-1];
export const mixP=(a,b,k)=>{for(const q in b){if(Array.isArray(b[q]))a[q]=a[q]?lerp(a[q],b[q],k):[...b[q]];else a[q]=a[q]===undefined?b[q]:a[q]+(b[q]-a[q])*k}return a};
const BASE=()=>({hy:5,hz:0,lean:0,roll:0,tw:0,hp:.04,hyaw:0,hr:0,fL:[1.05,.8,0,0],fR:[-1.05,.8,0,0],hL:[...R],hR:[-R[0],R[1],R[2]],pL:BL,pR:BR,cL:1,cR:1,qL:[0,0,0],qR:[0,0,0]});
const p=o=>Object.assign(BASE(),o);
function run(a,k=1){const leg=(a,m)=>{const c=cos(a),q=sin(a),up=Math.max(0,c);return [.42*m,.8+up*(1.55-.75*q)*k,(1.85*q+.1)*k,.1-.75*Math.min(0,q)+(c>0?.25:0)]},arm=(q,m)=>{const h=(q+1)/2;return [lerp([1.5*m,5.65,-1.25*k],[.6*m,6.75,1.8*k],h),lerp([.35*m,.5,-1],[.45*m,-1,-.25],h)]};
  const [hL,pL]=arm(-sin(a),1),[hR,pR]=arm(sin(a),-1);return p({hy:4.62+.16*Math.abs(cos(a)),lean:.28+.34*k,tw:.26*sin(a)*k,hp:-.1,fL:leg(a,1),fR:leg(a+Math.PI,-1),hL,hR,pL,pR})}
export const POSES={
  parado:(t)=>p({hy:5+.02*sin(t*1.8),lean:.01*sin(t*1.8),hyaw:.12*sin(t*.5)}),
  heroi:(t)=>p({hy:4.92+.02*sin(t*2),lean:.06,fL:[1.3,.8,.35,0],fR:[-1.2,.8,-.35,0],hL:[1.75,5.1,.3],hR:[-1.75,5.1,.3],hp:.02,hyaw:.1*sin(t*.6)}),
  menu:(t)=>{const k=(sin(t*.7)+1)/2;return p({hy:4.9+.03*sin(t*2),lean:.05,fL:[1.3,.8,.4,0],fR:[-1.2,.8,-.4,0],hR:lerp([-1.75,5.1,.3],[-1.2,6.6,1.5],k*k),pR:lerp(BR,[-1,-.9,-.3],k),cR:1-.8*k*k,qR:[-.4*k,0,0],hL:[1.75,5.1,.3],hp:.06+.12*k,hyaw:-.22*k})},
  andar:(t,a)=>{const o=run(a.fase,.42);o.lean=.06;o.hp=.03;o.hL=lerp(o.hL,[1.4,5,.2],.6);o.hR=lerp(o.hR,[-1.4,5,.2],.6);return o},
  correr:(t,a)=>run(a.fase,a.passo||1),
  pulo:(t,a)=>p({hy:5.1,lean:.35,hp:-.15,fL:[.6,2.4,1.1,.2],fR:[-.5,1.0,-1.5,.9],hL:[1.9,6.6,.6],hR:[-1.8,5.6,-1.1],pL:[.5,-1,-.4],pR:[-.4,.3,-1]}),
  mortal:(t,a)=>p({hy:5,lean:.9,fL:[.5,3.2,1.2,.5],fR:[-.5,3.0,1.3,.5],hL:[.7,5.2,1.7],hR:[-.7,5.2,1.7],pL:[1,-.3,-.3],pR:[-1,-.3,-.3]}),
  queda:(t)=>p({hy:5,lean:.15,hp:.25,fL:[.9,1.3+.2*sin(t*7),.5,.4],fR:[-.9,1.7,-.6,.6],hL:[2.2,7.6+.2*sin(t*9),.2],hR:[-2.2,7.5,.1],pL:[.4,-1,-.4],pR:[-.4,-1,-.4],cL:.2,cR:.2}),
  mergulho:(t)=>p({hy:5,lean:-.1,hp:-.5,fL:[.4,.9,-.3,1.1],fR:[-.4,.9,-.5,1.1],hL:[1.3,4.7,-.7],hR:[-1.3,4.7,-.7]}),
  alcancar:(t)=>p({hy:5,lean:.1,hp:-.5,fL:[.4,.9,-.3,1.1],fR:[-.4,.9,-.7,1.1],hL:[.6,8.6,1.4],hR:[-.6,8.6,1.4],pL:[1,-.4,-.4],pR:[-1,-.4,-.4],cL:0,cR:0}),
  deslizar:(t)=>p({hy:2.0,lean:-.55,hp:.5,fL:[.7,.7,3.0,-.6],fR:[-.6,.9,1.2,-.2],hL:[1.8,4.8,-1.5],hR:[-1.4,6.2,1.0],pL:[.5,.2,-1],pR:[-1,-.5,-.3],cL:.2}),
  largada:()=>p({hy:3.85,lean:.95,tw:.3,hp:-.45,fL:[.75,.8,1.25,0],fR:[-.75,1,-1.5,.65],hL:[1.35,5.6,-1.2],hR:[-.7,6.1,1.7],pL:[.4,.3,-1],pR:[-.5,-1,-.2]}),
  sentado:(t)=>p({hy:2.95,hz:-.3,lean:.12+.02*sin(t*1.6),hp:.3+.05*sin(t*1.1),hyaw:.35+.08*sin(t*.7),hr:.1*sin(t*.9),fL:[.75,.8,1.75,0],fR:[-.7,.8,1.6,0],hL:[1.3,5.2+.15*sin(t*1.3),1.8],hR:[-.6,4.4,1.3],pL:[1,-.5,-.3],pR:[-1,-.3,-.5],cL:.25,cR:.7}),
  celular:(t)=>p({hy:2.95,hz:-.3,lean:.15,hp:.42,fL:[.75,.8,1.75,0],fR:[-.7,.8,1.6,0],hL:[1.0,4.6,1.4],hR:[-.35,6.1,1.9],pR:[-1,-.8,-.2],cR:.5,qR:[-.7,0,0]}),
  celularPe:(t)=>p({hp:.38,hR:[-.35,6.3,1.8],pR:[-1,-.8,-.2],cR:.5,qR:[-.7,0,0]}),
  olharMao:(t)=>p({hp:.32,hyaw:-.25,hR:[-1.0,6.6,1.7],pR:[-1,-.9,-.3],cR:.15,cL:1,qR:[-.5,0,0]}),
  mascara:(t)=>p({hp:.18,hR:[-.75,7.3,1.75],hL:[.75,7.3,1.75],pL:[1,-.8,-.1],pR:[-1,-.8,-.1],cL:.3,cR:.3,qL:[-.9,0,0],qR:[-.9,0,0]}),
  bracos:(t)=>p({hy:5+.015*sin(t*1.4),hp:.02,hr:.1,hyaw:.05,hL:[-.45,6.05,1.4],hR:[.5,6.3,1.25],pL:[1,-.5,.1],pR:[-1,-.5,.1],cL:.8,cR:.8}),
  tedio:(t)=>p({hy:4.95,hp:.05,hr:.16,hyaw:-.1,roll:.03,hL:[-.4,5.7,1.35],hR:[-.62,7.05,1.5],pL:[1,-.5,.1],pR:[-.7,-1,0],cR:.6,qR:[-.9,0,0]}),
  discurso:(t)=>{const a=sin(t*1.7),b=sin(t*1.1+1);return p({lean:-.03,hp:-.08,hyaw:.2*b,hL:[1.9,6.6+.8*a,1.3],hR:[-1.8,6.2-.7*b,1.2],pL:[.7,-1,-.3],pR:[-.7,-1,-.3],cL:.15,cR:.15,qL:[-.6,0,0],qR:[-.6,0,0],fL:[1.3,.8,.2,0],fR:[-1.3,.8,-.2,0]})},
  apontar:(t)=>p({lean:.1,hp:-.05,hR:[-1.0,7.0,2.3],pR:[-1,-.5,-.3],cR:.6,qR:[-1.2,0,0],hL:[1.6,5,-.3],fL:[1.2,.8,.5,0]}),
  guarda:(t)=>p({hy:4.55+.05*sin(t*6),lean:.25,fL:[.9,.8,.9,0],fR:[-.9,.8,-.8,.2],hL:[.7,6.7,1.7],hR:[-.6,6.4,1.3],pL:[1,-1,-.2],pR:[-1,-1,-.2],tw:.2}),
  soco1:()=>p({hy:4.4,lean:.4,tw:.75,fL:[.7,.8,-.9,.3],fR:[-.7,.8,1.5,0],hR:[-.2,6.9,2.7],hL:[1.1,6.3,.2],pR:[-1,-.4,-.2],pL:[.6,-.6,-1]}),
  soco2:()=>p({hy:4.4,lean:.4,tw:-.75,fL:[.7,.8,1.5,0],fR:[-.7,.8,-.9,.3],hL:[.2,6.9,2.7],hR:[-1.1,6.3,.2],pL:[1,-.4,-.2],pR:[-.6,-.6,-1]}),
  chute:()=>p({hy:4.9,lean:-.3,tw:.3,fL:[.6,.8,-.3,.1],fR:[-.3,5.3,3.0,-.6],hL:[1.6,6.6,.8],hR:[-1.5,5.6,-.8]}),
  golpeado:(t)=>p({hy:4.4,lean:-.55,hp:.4,fL:[.9,.8,1.1,-.2],fR:[-.9,.9,-.9,.4],hL:[1.9,6.2,1.1],hR:[-1.9,6.1,1.0],pL:[.4,-1,-.4],pR:[-.4,-1,-.4],cL:.3,cR:.3}),
  onda:()=>p({hy:4.5,lean:.3,fL:[1,.8,1,0],fR:[-1,.8,-.8,.2],hL:[.5,6.6,2.3],hR:[-.5,6.6,2.3],pL:[1,-.6,-.2],pR:[-1,-.6,-.2],cL:0,cR:0,qL:[-1.2,0,0],qR:[-1.2,0,0]}),
  exausto:(t)=>p({hy:2.75,lean:.55+.05*sin(t*3),hp:.35,fL:[.8,.8,1.1,0],fR:[-.8,.95,-1.7,1.1],hL:[1.0,4.3,1.4],hR:[-1.4,3.6,.9],pL:[1,-.3,-.3],pR:[-1,.2,-.5]}),
  refem:(t)=>p({hy:2.2,lean:.12,hp:.2+.05*sin(t),hyaw:.3*sin(t*.8),fL:[.7,1.0,-1.9,1.2],fR:[-.7,1.0,-1.9,1.2],hL:[.35,4.6,-1.1],hR:[-.35,4.6,-1.1],pL:[1,0,-.5],pR:[-1,0,-.5]}),
  agarrar:()=>p({lean:.1,hR:[-.3,7.2,2.2],pR:[-1,-.4,-.3],cR:.4,hL:[1.7,5.4,.4]}),
  colo:()=>p({hy:4.8,lean:-.08,hp:.3,hL:[.7,5.2,2.0],hR:[-.7,5.6,2.0],pL:[1,-.7,-.3],pR:[-1,-.7,-.3],cL:.2,cR:.2,qL:[-1,0,0],qR:[-1,0,0]}),
  noColo:(t)=>p({hy:5,lean:.45,hp:.3,fL:[.4,3.4,2.9,-.4],fR:[-.4,3.2,2.8,-.4],hL:[.5,5.4,1.2],hR:[-1.2,5.0,.8],pL:[1,-.3,-.3]}),
  sentadoChao:(t)=>p({hy:1.35,lean:-.05+.02*sin(t*1.5),hp:-.12,fL:[.8,.75,3.0,-.5],fR:[-.7,.85,2.4,-.2],hL:[1.6,2.2,-1.0],hR:[-1.3,3.6,1.1],pL:[.6,.4,-1],pR:[-1,0,-.5],cL:.1,cR:.5}),
  ajoelhado:(t)=>p({hy:2.75,lean:.2,hp:.2,fL:[.8,.8,1.1,0],fR:[-.8,.95,-1.7,1.1],hL:[1.0,4.6,1.4],hR:[-1.2,4.6,.9]}),
  deitado:(t)=>p({hy:5,lean:.34+.012*sin(t*1.5),hp:.1,hr:.05*sin(t*.4),fL:[.5,1.0,-.1,.5],fR:[-.6,2.5,.05,.1],hL:[.3,5.5,1.05],hR:[-.35,5.9,1.05],pL:[1,-.2,-.3],pR:[-1,-.2,-.3],cL:.5,cR:.5}),
  cafune:(t)=>{const a=sin(t*1.5),b=Math.cos(t*1.5);return p({hy:1.35,lean:.2+.012*sin(t*1.4),hp:.3+.03*a,hr:.06,hyaw:.35,fL:[.55,.72,3.85,-.6],fR:[-.75,.72,3.7,-.55],hL:[.5+.08*b,6.6+.1*b,1.95+.28*a],pL:[1,-.3,-.2],cL:.25+.12*b,qL:[-.5,0,0],hR:[-1.75,4.7,-.7],pR:[-.6,.4,-1],cR:.1})},
  rir:(t)=>p({lean:.12+.05*sin(t*13),hp:-.12+.05*sin(t*13),hL:[.3,5.6,1.4],pL:[1,-.4,-.2],cL:.3,hR:[-1.5,5,.2]}),
  acenar:(t)=>p({hR:[-1.8+.3*sin(t*9),8.0,1.0],pR:[-.7,-1,-.2],cR:0,qR:[-.35,0,0]}),
  entregar:()=>p({lean:.1,hL:[.55,6.0,2.1],hR:[-.55,6.0,2.1],pL:[1,-.8,-.3],pR:[-1,-.8,-.3],cL:.4,cR:.4,qL:[-1.1,0,0],qR:[-1.1,0,0]}),
  selfie:()=>p({hr:-.12,hR:[-1.4,7.8,2.1],pR:[-1,-.6,-.2],cR:.5,qR:[-1,0,0],hL:[2.0,7.2,-.3],pL:[.5,-1,-.4]}),
  comer:(t)=>p({hy:2.95,hz:-.3,lean:.18,hp:.12,fL:[.75,.8,1.75,0],fR:[-.7,.8,1.6,0],hR:[-.35,6.9+.35*sin(t*2),1.75],pR:[-1,-.7,-.2],cR:.5,qR:[-1,0,0],hL:[1.1,5.3,1.8],pL:[1,-.5,-.3]}),
};
const qa=new THREE.Quaternion(),qb=new THREE.Quaternion(),X=V(1,0,0),Z1=V(0,0,1),m4=new THREE.Matrix4(),vx=V(),vy=V(),vz=V();
export class Actor{
  constructor(op){this.ch=buildCharacter({...op,scale:ESC});this.obj=new THREE.Group();this.obj.add(this.ch.group);this.pose='parado';this.P=BASE();this.fase=0;this.passo=1;this.vel=0;this.t=Math.random()*9;this.k=14;this.rosto={open:.74,smile:0,mouth:0,brow:0,browT:0,gx:0,gy:0,off:0};this.fk='';this.vento=0;this.pisca=2;this.fala=0;this.yaw=0;this.obj.visible=false;this.up=V(0,1,0);this.snap=true}
  get pos(){return this.obj.position}
  set(pose,o={}){this.pose=pose;if(o.pos)this.pos.set(...o.pos);if(o.yaw!==undefined){this.yaw=o.yaw;this.obj.rotation.set(0,o.yaw,0)}if(o.rosto)Object.assign(this.rosto,{smile:0,brow:0,browT:0,gx:0,gy:0,open:.74,mouth:0},o.rosto);if(o.ja)this.snap=true;this.obj.visible=o.vis!==false;this.k=o.k||14;return this}
  // orienta pelo rumo e pelo "chão" (para correr em paredes)
  orient(f,u,k=1){vz.copy(f).normalize();vy.copy(u).addScaledVector(vz,-u.dot(vz)).normalize();vx.crossVectors(vy,vz);qa.setFromRotationMatrix(m4.makeBasis(vx,vy,vz));if(k>=1)this.obj.quaternion.copy(qa);else this.obj.quaternion.slerp(qa,k)}
  olhar(x,z){this.yaw=Math.atan2(x-this.pos.x,z-this.pos.z);this.obj.rotation.set(0,this.yaw,0)}
  mao(s='R',v=V()){this.ch.bones['r1'+s].getWorldPosition(v);return v}
  update(dt){
    if(!this.obj.visible)return;this.t+=dt;this.fase+=dt*this.vel;
    const T=POSES[this.pose](this.t,this);mixP(this.P,T,this.snap?1:1-Math.exp(-dt*(this.pose==='correr'||this.pose==='andar'?26:this.k)));this.snap=false;
    const P=this.P,B=this.ch.bones,g=this.ch.group,t=this.t;
    B.hips.position.set(0,P.hy-.03,P.hz-P.lean*.2);B.hips.rotation.set(P.lean*.35,-P.tw*.5,P.roll);B.spine.rotation.set(P.lean*.4,P.tw*.6,0);B.chest.rotation.set(P.lean*.25,P.tw*.9,0);
    B.neck.rotation.set(P.hp*.4-P.lean*.4,-P.tw*.5+P.hyaw*.35,P.hr*.4);B.head.rotation.set(P.hp*.6-P.lean*.4,-P.tw*.5+P.hyaw*.65,P.hr*.6);
    const f=this.vento;B.hair.rotation.set(-.16*f+(.02+.05*f)*sin(t*(3+18*f)),.03*sin(t*5)*f,(.02+.04*f)*sin(t*(2.4+15*f)));
    B.coat.rotation.set(.03+.35*f+.05*f*sin(t*11),0,.03*sin(t*2.6));const cs=1+.12*f;B.coat.scale.set(cs,1,cs);
    for(const [q,m] of [['A',1],['B',-1]])for(let i=0;i<4;i++)B['sc'+q+i].rotation.set(.06+.22*f+(.05+.13*f)*sin(t*(2+9*f)-i*1.05+m),.05*m,.06*m);
    g.updateWorldMatrix(true,true);g.getWorldQuaternion(qb);const c=this.ch;
    for(const [s,q] of [['L',P.fL],['R',P.fR]]){const Lw=c.ik('th'+s,'sh'+s,'ft'+s,V(q[0],q[1],q[2]).applyMatrix4(g.matrixWorld),V(0,0,1).applyQuaternion(qb),Z1);B['ft'+s].quaternion.copy(Lw.invert().multiply(qb).multiply(qa.setFromAxisAngle(X,q[3])))}
    c.arm('L',P.hL,P.pL,P.qL,P.cL,P.cL);c.arm('R',P.hR,P.pR,P.qR,P.cR,P.cR);
    // rosto: só redesenha quando muda
    this.pisca-=dt;if(this.pisca<-.13)this.pisca=1.8+Math.random()*3;const r=this.rosto,bk=this.pisca<0?.05:1;let mo=r.mouth;
    if(this.fala>0){this.fala-=dt;mo=[1,2,1,3,2,4,1,0][Math.floor(t*11+sin(t*5)*1.5)&7]}
    const e={open:Math.round(Math.min(1.12,r.open*bk)*14)/14,smile:Math.round(r.smile*5)/5,mouth:mo,brow:Math.round(r.brow*40)/40,browT:Math.round(r.browT*20)/20,gx:Math.round(r.gx*30)/30,gy:Math.round(r.gy*30)/30,off:Math.round(r.off*20)/20};
    const k=Object.values(e).join();if(k!==this.fk){this.fk=k;c.face(e)}
  }
}
