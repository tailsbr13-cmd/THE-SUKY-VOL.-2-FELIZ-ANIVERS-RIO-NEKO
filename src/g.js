// Núcleo: renderização, laço principal, linha do tempo das cenas, salvamento
import * as THREE from 'three';import {Pos,Rastro,Faiscas,Arcos,Ondas} from './fx.js';import {buildCity,buildSky} from './city.js';import * as A from './audio.js';
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),$=q=>document.querySelector(q);
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),ez=k=>k*k*(3-2*k),mix=(a,b,k)=>a+(b-a)*k,ang=(a,b)=>{let d=(b-a)%(2*Math.PI);if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;return d};
const PAD={v:1,cap:0,fim:false,final:null,explorar:false,trajes:['suky'],traje:'suky',segredos:[],fotos:[],momentos:[],vistos:{},cfg:{geral:.9,musica:.7,efeitos:.9,sens:1,quali:'auto',botoes:1,inverter:false,segurar:false,vibrar:true}};
export const save=(()=>{let d={};try{d=JSON.parse(localStorage.getItem('suky2')||'{}')}catch(e){}return {...PAD,...d,cfg:{...PAD.cfg,...(d.cfg||{})}}})();
// versões de teste guardavam uma foto de cenas que foram removidas
for(const k of['m_abraco','m_soquinho'])if(save.vistos[k]){save.momentos.pop();delete save.vistos[k];try{localStorage.setItem('suky2',JSON.stringify(save))}catch(e){}}
export function grava(){for(;;){try{localStorage.setItem('suky2',JSON.stringify(save));return true}catch(e){if(save.momentos.length>3)save.momentos.shift();else if(save.fotos.length>3)save.fotos.shift();else return false}}}
export const G={modo:'boot',t:0,cam:null,scene:null,A:{},tremor:0,vel:0,lento:0,esc:1,dano:0,pular:false,pausado:false,fila:[],tick:null,cenaCam:null};
const Q={baixa:{pr:.62,sh:0,pos:false,far:260},media:{pr:.85,sh:1024,pos:true,far:360},alta:{pr:1.25,sh:2048,pos:true,far:470}};
export function qualidade(){const q=save.cfg.quali,n=q==='auto'?G.auto||'media':q,k=Q[n];G.q=k;const w=innerWidth,h=innerHeight,pr=Math.min(devicePixelRatio||1,2)*k.pr*(G.prk||1);G.r.setPixelRatio(pr);G.r.setSize(w,h,false);G.cam.aspect=w/h;G.cam.updateProjectionMatrix();G.pos.on=k.pos;const am=n==='alta'?4:2;if(G.pos.rt.samples!==am){G.pos.rt.dispose();G.pos.rt.samples=am}G.pos.size(Math.round(w*pr),Math.round(h*pr));G.r.shadowMap.enabled=!!k.sh;G.ceu.sun.castShadow=!!k.sh;if(k.sh&&G.ceu.sun.shadow.mapSize.x!==k.sh){G.ceu.sun.shadow.mapSize.set(k.sh,k.sh);if(G.ceu.sun.shadow.map){G.ceu.sun.shadow.map.dispose();G.ceu.sun.shadow.map=null}}G.ceu.far=k.far;G.scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
export function init(){
  const r=G.r=new THREE.WebGLRenderer({canvas:$('#c'),antialias:true,powerPreference:'high-performance'});r.shadowMap.type=THREE.PCFShadowMap;const s=G.scene=new THREE.Scene();G.cam=new THREE.PerspectiveCamera(60,2,.1,1200);
  G.cidade=buildCity(s);G.ceu=buildSky(s);G.ceu.city=G.cidade;G.ceu.set('noite');G.pos=new Pos(r);G.rastro=new Rastro(s);G.rastroV=new Rastro(s,[0xff2f3d,0xff8a4c,0xffc0a0]);G.fa=new Faiscas(s);G.arcos=new Arcos(s);G.arcosV=new Arcos(s,0xff6a5a);G.ondas=new Ondas(s);
  Object.assign(A.vol,save.cfg);qualidade();addEventListener('resize',qualidade);
  document.addEventListener('visibilitychange',()=>{A.pausa(document.hidden);if(document.hidden&&G.podePausar&&G.podePausar())G.abrePausa()});
  let u=performance.now(),ac=0,n=0;const loop=now=>{const dt=Math.min(.05,(now-u)/1000);if(!G.manual){ac+=now-u;n++;if(ac>3000){const f=n/ac*1000;if(save.cfg.quali==='auto'&&!document.hidden&&G.modo!=='boot'){if(f<26){if((G.prk||1)>.72){G.prk=(G.prk||1)*.86;qualidade()}else if(G.auto!=='baixa'){G.auto='baixa';G.prk=1;qualidade()}}}ac=n=0;G.fps=f}passo(dt)}u=now;requestAnimationFrame(loop)};requestAnimationFrame(loop)}
G.passoT=dt=>passo(dt);
export function passo(dt){
  if(G.pausado){desenha();return}const real=dt;dt*=G.esc;G.t+=dt;
  // linha do tempo
  for(const q of [...G.fila]){if(!G.fila.includes(q))continue;q.t+=q.real?real:dt;if(G.pular&&q.pula)q.t=q.d;const k=q.d<=0?1:Math.min(1,q.t/q.d);try{q.f&&q.f(k,q.t,dt)}catch(e){console.error(e)}if(k>=1){G.fila.splice(G.fila.indexOf(q),1);q.ok()}}
  if(G.tick)G.tick(dt,real);
  for(const k in G.A)G.A[k].update(dt);
  G.fa.update(dt);G.ondas.update(dt);G.cidade.update(dt,G.foco||G.cam.position,G.q.sh>0);G.dano=Math.max(0,G.dano-real*2.2);G.tremor*=Math.exp(-real*6);$('#cor').style.opacity=G.dano;
  const su=G.A.suky,vi=G.A.vilao;if(su){G.arcos.update(dt,su,G.eletro||0);G.rastro.draw(G.cam,G.rk||0,G.t)}if(vi){G.arcosV.update(dt,vi,G.eletroV||0);G.rastroV.draw(G.cam,G.rkV||0,G.t)}
  G.pos.U.v.value+=((G.vel||0)-G.pos.U.v.value)*Math.min(1,real*5);G.pos.U.l.value+=((G.lento||0)-G.pos.U.l.value)*Math.min(1,real*6);G.pos.U.d.value=G.dano;A.vento.set(G.modo==='menu'?0:G.pos.U.v.value);desenha()}
export function desenha(){if(G.semDesenho)return;const c=G.cam,t=performance.now()/1000,x=G.tremor;const p=c.position.clone();if(x>.002){c.position.x+=Math.sin(t*61)*x;c.position.y+=Math.sin(t*73+1)*x;c.updateMatrixWorld()}G.ceu.follow(G.foco||c.position,c);G.pos.render(G.scene,c,G.t);c.position.copy(p)}
// play(duração, fn(k,t)) => promessa; cenas puladas terminam na hora
export const play=(d,f,o={})=>new Promise(ok=>G.fila.push({d,f,ok,t:0,pula:o.pula!==false,real:o.real}));
export const cam=(p,l,f=50,up)=>{const c=G.cam;c.up.set(0,1,0);if(up)c.up.copy(up);c.position.set(p[0],p[1],p[2]);c.lookAt(l[0],l[1],l[2]);if(Math.abs(c.fov-f)>.01){c.fov=f;c.updateProjectionMatrix()}};
export const l3=(a,b,k)=>a.map((v,i)=>v+(b[i]-v)*k);
export function foto(w=480,h=360,q=.72){const sd=G.semDesenho;G.semDesenho=false;desenha();G.semDesenho=sd;const c=document.createElement('canvas');c.width=w;c.height=h;const s=G.r.domElement,a=s.width/s.height,b=w/h;let sw=s.width,sh=s.height;if(a>b)sw=sh*b;else sh=sw/b;c.getContext('2d').drawImage(s,(s.width-sw)/2,(s.height-sh)/2,sw,sh,0,0,w,h);return c.toDataURL('image/jpeg',q)}
export function momento(n){if(save.vistos['m_'+n]||G.pular)return;try{save.momentos.push(foto(400,300,.6));save.vistos['m_'+n]=1;if(save.momentos.length>10)save.momentos.shift();grava()}catch(e){}}
export const vibra=n=>{if(save.cfg.vibrar&&navigator.vibrate)try{navigator.vibrate(n)}catch(e){}};
