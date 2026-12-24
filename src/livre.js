// Movimento livre: corrida, supervelocidade, pulo duplo, deslizar, correr na parede
import * as THREE from 'three';import {G,V,save,clamp,mix,ang,grava,vibra,momento} from './g.js';import {I,ap,barras,dica,aviso,hud} from './ui.js';import {HALF,P,N,bc,TORRE,PRACA} from './city.js';import {som} from './audio.js';
const Y=V(0,1,0);export const MAX=68;
export class Livre{
  constructor(ator,o={}){this.a=ator;this.p=ator.pos;this.v=V();this.yaw=ator.yaw||0;this.f=V(Math.sin(this.yaw),0,Math.cos(this.yaw));this.sup=false;this.sp=0;this.chao=true;this.pulos=0;this.par=null;this.desl=0;this.en=100;this.cd=0;this.cy=this.yaw+Math.PI;this.cp=.22;this.solta=9;this.up=V(0,1,0);this.cpos=null;this.o=o;this.passo=0;this.coy=0}
  tick(dt,real){
    const c=G.cidade,s=save.cfg.sens;let {p,v}=this;
    // câmera por toque
    if(I.cx||I.cy){this.cy-=I.cx*.0052*s;this.cp=clamp(this.cp+I.cy*.0042*s,-.45,1.25);this.solta=0;I.cx=I.cy=0}else this.solta+=real;
    if(save.cfg.segurar)this.sup=!!I.b.vel;else if(ap('vel')){this.sup=!this.sup;if(this.sup){som('dispara');G.tremor=.05;G.ondas.emit(p.clone().add(V(0,.3,0)),{r:4,d:.4})}}document.querySelector('[data-b=vel]').classList.toggle('on',this.sup);
    const mv=Math.hypot(I.x,I.y),fx=-Math.sin(this.cy),fz=-Math.cos(this.cy);const dx=fx*I.y-fz*I.x,dz=fz*I.y+fx*I.x;
    const alvo=mv<.1?0:this.sup?MAX:8.5;this.sp+=clamp(alvo-this.sp,-dt*(this.par?60:75),dt*(this.sup?(this.sp<9?40:21):26));this.sp=Math.max(0,this.sp);
    this.en=Math.min(100,this.en+dt*(6+this.sp*.25));this.cd-=dt;
    if(this.par){this.parede(dt,dx,dz,mv)}
    else{
      if(mv>.1){const al=Math.atan2(dx,dz),d=ang(this.yaw,al),tx=dt*(this.sup?mix(9,4.2,this.sp/MAX):13);this.yaw+=clamp(d,-tx,tx);if(this.sup&&Math.abs(d)>1.9)this.sp*=1-3*dt}
      this.f.set(Math.sin(this.yaw),0,Math.cos(this.yaw));const hs=this.desl>0?Math.max(this.sp,14)*1.12:this.sp;v.x=this.f.x*hs;v.z=this.f.z*hs;v.y-=34*dt;this.desl-=dt;
      if(ap('desl')&&this.chao&&this.desl<=-.15){this.desl=.75;som('deslizar')}
      this.coy=this.chao?.12:this.coy-dt;if(ap('pulo')){if(this.coy>0){v.y=13+this.sp*.09;this.pulos=1;this.coy=0;this.chao=false;this.desl=0;som('pulo');G.fa.emit(p,8,{v:3})}else if(this.pulos<2){v.y=13.5+this.sp*.06;this.pulos=2;this.mort=.38;som('pulo');G.ondas.emit(p,{r:2.4,d:.35})}}
      const passos=Math.max(1,Math.ceil(hs*dt/.45));for(let i=0;i<passos;i++){const nx=p.x+v.x*dt/passos,nz=p.z+v.z*dt/passos,al=this.desl>0?.8:1.7;let b=c.colide(nx,p.y+.35,p.z,.35,al-.35);if(!b)p.x=nx;else if(this.bate(b,1))break;b=c.colide(p.x,p.y+.35,nz,.35,al-.35);if(!b)p.z=nz;else if(this.bate(b,0))break}
      if(!this.par){p.y+=v.y*dt;const h=c.chao(p.x,p.y-v.y*dt,p.z);const cai=!this.chao&&v.y<-14;if(p.y<=h){p.y=h;if(cai){som('pouso');G.tremor=Math.max(G.tremor,Math.min(.16,-v.y*.004));G.ondas.emit(p.clone().add(V(0,.1,0)),{r:3,d:.4})}v.y=0;this.chao=true;this.pulos=0}else if(p.y>h+.35||v.y>0){if(this.chao&&this.pulos===0)this.pulos=1;this.chao=false}else{p.y=h;v.y=0}}
    }
    const L=HALF-2;p.x=clamp(p.x,-L,L);p.z=clamp(p.z,-L,L);
    if(ap('esp')){if(this.en>=35&&this.cd<=0){this.en-=35;this.cd=.8;som('onda');vibra(40);G.tremor=.12;G.ondas.emit(p.clone().add(V(0,.4,0)),{r:15,d:.7});G.ondas.emit(p.clone().add(V(0,.9,0)),{r:10,d:.5,cor:0x2f74ff});G.fa.emit(p.clone().add(V(0,1,0)),50,{v:13,s:1.6});c.empurra(p.x,p.z,15);this.gesto=.35}else dica('Energia insuficiente. Corra para recarregar.',1400)}
    ap('golpe');this.anima(dt);this.camera(dt,real);
    const k=clamp((this.sp-22)/(MAX-22),0,1);G.vel=this.sup?k*k*.9+(k>.95?.1:0):0;G.eletro=this.sup?.25+.6*k:0;G.rk=this.sup?clamp(this.sp/24,0,1):0;G.foco=p;
    const lado=V().crossVectors(this.up,this.dir||this.f);G.rastro.push(p,this.up,lado,dt);if(this.sup&&this.sp>30&&Math.random()<.6)G.fa.emit(p,1,{v:2,d:.5});
    barras(100,this.en,this.vtot()*3.6*1.6);this.passo+=dt*this.sp;if((this.chao||this.par)&&this.passo>(this.sup?9:2.4)&&this.desl<=0){this.passo=0;som('passo')}
  }
  vtot(){return this.par?this.v.length():this.sp}
  bate(b,ex){const {p,v}=this,n=ex?V(-Math.sign(v.x)||1,0,0):V(0,0,-Math.sign(v.z)||1),fr=-(this.f.x*n.x+this.f.z*n.z);
    if(b.y1-p.y<1.9&&this.sp>4&&fr>.3){if(this.sup||b.y1-p.y<1){p.y=b.y1+.05;v.y=Math.max(v.y,this.sup?5:0);return false}}
    if(this.sup&&this.sp>13&&b.y1-p.y>3&&fr>.12){this.par={n,b};this.v.set(0,0,0);if(!this.viu){this.viu=1;dica('Correndo na parede! PULO para se soltar.',2200)}som('pouso');return true}
    if(ex)v.x=0;else v.z=0;if(fr>.7)this.sp*=.86;return false}
  parede(dt,dx,dz,mv){const {p}=this,{n,b}=this.par,c=G.cidade,t=V(-n.z,0,n.x);let para=-(dx*n.x+dz*n.z),lat=dx*t.x+dz*t.z;if(mv<.1||!this.sup){this.sp=Math.max(0,this.sp-40*dt)}const spd=Math.max(this.sp,10)*.82;
    const vy=mv<.1?-7:(Math.abs(lat)>.85&&para<.3?1.5:Math.max(para,.25)*spd),vl=lat*spd;this.v.copy(t).multiplyScalar(vl);this.v.y=vy;p.addScaledVector(this.v,dt);
    if(ap('pulo')){this.par=null;this.yaw=Math.atan2(n.x*.8+t.x*lat,n.z*.8+t.z*lat);this.sp=Math.max(this.sp*.75,16);this.v.y=15;this.pulos=1;this.chao=false;p.addScaledVector(n,.5);som('pulo');return}
    if(!this.sup&&mv<.1&&this.sp<1){this.solt(n);return}
    if(p.y>=b.y1-.1){p.y=b.y1+.1;p.addScaledVector(n,-1.1);this.par=null;this.yaw=Math.atan2(-n.x,-n.z);this.v.set(0,7,0);this.chao=false;this.pulos=1;return}
    if(p.y<=.05){p.y=0;if(para<.2)this.solt(n);else p.y=.06}
    const q=p.clone().addScaledVector(n,-.6),lim=n.x?(q.z<b.z0||q.z>b.z1):(q.x<b.x0||q.x>b.x1);if(lim)this.solt(n)}
  solt(n){this.par=null;this.p.addScaledVector(n,.15);this.v.y=Math.max(this.v.y,2);this.pulos=1;this.chao=false;if(this.sp>5){const w=V(this.v.x,0,this.v.z);if(w.length()>3)this.yaw=Math.atan2(w.x,w.z)}}
  anima(dt){const a=this.a;let d,u;if(this.par){const n=this.par.n;d=this.v.lengthSq()>1?this.v.clone().normalize():V(0,1,0);if(this.v.y<0)d=V(0,1,0);u=n;a.pose='correr';a.vel=11+this.sp*.14;a.passo=1}
    else{d=this.f;u=Y;this.mort=(this.mort||0)-dt;this.gesto=(this.gesto||0)-dt;if(this.gesto>0)a.pose='onda';else if(this.desl>0)a.pose='deslizar';else if(!this.chao){if(this.mort>0){a.pose='mortal'}else a.pose=this.v.y>-3?'pulo':'queda'}else if(this.sp<.5)a.pose=this.sup?'largada':'parado';else{a.pose='correr';a.passo=clamp(this.sp/16,.45,1);a.vel=clamp(5+this.sp*.32,7,20)}}
    this.dir=d;this.up.lerp(u,1-Math.exp(-dt*13)).normalize();a.orient(d,this.up,1-Math.exp(-dt*16));if(this.mort>0&&!this.par)a.obj.rotateX((1-this.mort/.38)*6.283*.999);a.vento=clamp(this.sp/35,0,1)}
  camera(dt,real){const {p}=this,k=clamp(this.sp/MAX,0,1),c=G.cam;let dist=mix(4.6,7.2,k),cp=this.cp,cy=this.cy;
    if(this.par){const n=this.par.n;if(this.solta>.7){this.cy+=ang(this.cy,Math.atan2(n.x,n.z)+.35)*Math.min(1,dt*3);this.cp+=(-.42-this.cp)*Math.min(1,dt*3)}dist=7.5}
    else if(this.solta>1.1&&this.sp>2){this.cy+=ang(this.cy,this.yaw+Math.PI)*Math.min(1,dt*(1.2+2.4*k)*(Math.abs(I.x)>.9&&Math.abs(I.y)<.2?.45:1));this.cp+=((this.chao?.2:.3)-this.cp)*Math.min(1,dt*1.4)}
    const alvo=V(p.x,p.y+1.55,p.z);if(this.par)alvo.addScaledVector(this.par.n,.6);if(!this.ca)this.ca=alvo.clone();const e=1-Math.exp(-real*(18+k*30));this.ca.lerp(alvo,e);{const w=this.par?this.v:V(this.f.x*this.sp,0,this.f.z*this.sp);this.ca.x=mix(this.ca.x,alvo.x-w.x*.012,clamp(k*3,0,1));this.ca.z=mix(this.ca.z,alvo.z-w.z*.012,clamp(k*3,0,1));if(this.par)this.ca.y=mix(this.ca.y,alvo.y-w.y*.012,clamp(k*3,0,1))}
    const d=V(Math.sin(this.cy)*Math.cos(this.cp),Math.sin(this.cp),Math.cos(this.cy)*Math.cos(this.cp));let L=.5;while(L<dist){const q=this.ca.clone().addScaledVector(d,L+.35);if(q.y<.25||G.cidade.colide(q.x,q.y-.1,q.z,.18,.2))break;L+=.35}this.L=this.L===undefined?L:L<this.L?mix(this.L,L,.5):mix(this.L,L,Math.min(1,real*4));
    c.up.set(0,1,0);c.position.copy(this.ca).addScaledVector(d,this.L);c.lookAt(this.ca.x,this.ca.y+.25,this.ca.z);const f=mix(60,84,k*k);if(Math.abs(c.fov-f)>.05){c.fov+=(f-c.fov)*Math.min(1,real*5);c.updateProjectionMatrix()}}
}
// ---- minimapa
let base;const S=.42;export function mapa(p,yaw,alvo,ex=[]){const c=document.querySelector('#mapa canvas'),x=c.getContext('2d');if(!base){base=document.createElement('canvas');base.width=base.height=HALF*2*S;const b=base.getContext('2d');b.fillStyle='#5a6172';b.fillRect(0,0,999,999);for(let i=0;i<N;i++)for(let j=0;j<N;j++){const t=i===9&&j===1,pr=i===7&&j===14;b.fillStyle=t?'#ffd166':pr?'#6fb35c':(i===8||i===6)&&j===12?'#d98a5a':'#1d2742';b.fillRect((bc(i)-17+HALF)*S,(bc(j)-17+HALF)*S,34*S,34*S)}}
  x.fillStyle='#24402e';x.fillRect(0,0,140,140);x.drawImage(base,70-(p.x+HALF)*S,70-(p.z+HALF)*S);
  const pt=(a,cor,r)=>{let dx=(a.x-p.x)*S,dz=(a.z-p.z)*S;const m=Math.hypot(dx,dz),f=m>60;if(f){dx*=60/m;dz*=60/m}x.fillStyle=cor;x.beginPath();if(f){const g=Math.atan2(dz,dx);x.moveTo(70+dx+Math.cos(g)*8,70+dz+Math.sin(g)*8);x.lineTo(70+dx+Math.cos(g+2.4)*8,70+dz+Math.sin(g+2.4)*8);x.lineTo(70+dx+Math.cos(g-2.4)*8,70+dz+Math.sin(g-2.4)*8)}else x.arc(70+dx,70+dz,r,0,7);x.fill()};
  for(const e of ex)if(Math.hypot(e.x-p.x,e.z-p.z)*S<62)pt(e,'#9ff0c8',3.5);if(alvo)pt(alvo,'#ff5d4c',6);x.save();x.translate(70,70);x.rotate(Math.PI-yaw);x.fillStyle='#fff';x.strokeStyle='#1c4fd0';x.lineWidth=2;x.beginPath();x.moveTo(0,-9);x.lineTo(6.5,7);x.lineTo(0,3.5);x.lineTo(-6.5,7);x.closePath();x.fill();x.stroke();x.restore();
  document.querySelector('#mapa b').textContent=alvo?Math.round(Math.hypot(alvo.x-p.x,alvo.z-p.z))+' m':''}
// ---- feixe de luz do objetivo
export function feixe(){const g=new THREE.CylinderGeometry(4,4,500,12,1,true),m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x4fa3ff,transparent:true,opacity:.22,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.position.set(TORRE.x,250,TORRE.z+17);G.scene.add(m);return m}
