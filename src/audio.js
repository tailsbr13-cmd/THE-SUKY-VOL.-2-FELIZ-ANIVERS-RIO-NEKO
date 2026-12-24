// Áudio modular: música e efeitos sintetizados; arquivos externos em conteudo/ têm prioridade.
let cx,mst,mus,sfx,rev,noise;const f=m=>440*2**((m-69)/12);export const vol={geral:.9,musica:.7,efeitos:.9};
export function liga(){if(cx){cx.resume();return}const A=window.AudioContext||window.webkitAudioContext;if(!A)return;cx=new A();mst=cx.createDynamicsCompressor();mst.threshold.value=-14;const o=cx.createGain();o.gain.value=1;mst.connect(o).connect(cx.destination);mst.o=o;mus=cx.createGain();sfx=cx.createGain();mus.connect(mst);sfx.connect(mst);
  rev=cx.createConvolver();const n=cx.sampleRate*1.8,b=cx.createBuffer(2,n,cx.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3)}rev.buffer=b;const rg=cx.createGain();rg.gain.value=.22;rev.connect(rg).connect(mus);
  const nb=cx.createBuffer(1,cx.sampleRate*2,cx.sampleRate),nd=nb.getChannelData(0);for(let i=0;i<nd.length;i++)nd[i]=Math.random()*2-1;noise=nb;vento.init();volumes();setInterval(seq,60)}
export function volumes(){if(!cx)return;mst.o.gain.value=vol.geral;mus.gain.value=vol.musica*.8;sfx.gain.value=vol.efeitos;if(ext.el)ext.el.volume=Math.min(1,vol.geral*vol.musica)}
export const pausa=p=>{if(cx)p?cx.suspend():cx.resume();if(ext.el)p?ext.el.pause():ext.el.play().catch(()=>{})};
function nota(fr,t,d,{tipo='triangle',g=.1,at=.01,cut=0,dst,r=true,det=0}={}){const o=cx.createOscillator(),q=cx.createGain();o.type=tipo;o.frequency.value=fr;o.detune.value=det;q.gain.setValueAtTime(0,t);q.gain.linearRampToValueAtTime(g,t+at);q.gain.exponentialRampToValueAtTime(.0004,t+d);let e=o;if(cut){const l=cx.createBiquadFilter();l.type='lowpass';l.frequency.value=cut;o.connect(l);e=l}e.connect(q).connect(dst||mus);if(r&&!dst)q.connect(rev);o.start(t);o.stop(t+d+.05)}
function ruido(t,d,{g=.2,f0=1000,f1=f0,q=1,tipo='bandpass',dst}={}){const s=cx.createBufferSource(),l=cx.createBiquadFilter(),a=cx.createGain();s.buffer=noise;s.loop=true;l.type=tipo;l.Q.value=q;l.frequency.setValueAtTime(f0,t);l.frequency.exponentialRampToValueAtTime(f1,t+d);a.gain.setValueAtTime(g,t);a.gain.exponentialRampToValueAtTime(.0004,t+d);s.connect(l).connect(a).connect(dst||sfx);s.start(t,Math.random());s.stop(t+d)}
// ---- músicas: acordes, melodia (graus), batida
const M={
 menu:{b:84,ac:[[57,60,64,71],[53,57,60,67],[48,55,60,64],[55,59,62,69]],mel:[76,0,72,0,71,0,69,67,69,0,0,0,64,0,67,0],dr:.5,arp:.05,pad:.035},
 calmo:{b:72,ac:[[48,55,60,64],[45,52,57,60],[53,57,60,64],[43,50,59,62]],mel:[76,0,0,79,0,0,76,0,74,0,72,0,0,0,0,0],dr:0,arp:.07,pad:.02},
 tenso:{b:96,ac:[[45,52,57,60],[45,51,57,60],[44,52,56,59],[45,52,57,58]],mel:[0],dr:.55,arp:.03,pad:.045,grave:1},
 corrida:{b:152,ac:[[45,57,60,64],[41,53,57,60],[48,55,60,64],[43,55,59,62]],mel:[69,0,72,76,0,74,72,0,71,0,72,74,0,71,67,0],dr:1,arp:.045,pad:.02,bx:1},
 chefe:{b:166,ac:[[45,57,60,64],[46,58,62,65],[45,57,60,64],[44,56,59,64]],mel:[69,69,0,72,0,70,69,0,68,0,69,0,64,0,65,68],dr:1.2,arp:.05,pad:.03,bx:1,saw:1},
 emocao:{b:66,ac:[[53,60,65,69],[55,59,62,67],[52,59,64,67],[57,60,64,69]],mel:[77,0,76,72,0,0,74,0,71,0,67,0,72,0,0,0],dr:0,arp:.075,pad:.035},
 festa:{b:104,ac:[[48,55,60,64],[45,57,60,64],[53,57,60,65],[43,55,59,62]],mel:[79,0,76,79,0,81,79,0,77,0,76,74,72,0,74,76],dr:.7,arp:.06,pad:.025,bx:1},
 triste:{b:56,ac:[[45,52,57,60],[41,53,57,60],[45,52,57,60],[40,52,56,59]],mel:[72,0,0,0,71,0,0,0,69,0,0,0,0,0,0,0],dr:0,arp:.05,pad:.04}};
let at=null,pas=0,prox=0;const ext={el:null,cache:{}};export let batida=1;
export function musica(n){if(at===n)return;at=n;pas=0;if(cx)prox=cx.currentTime+.1;if(ext.el){ext.el.pause();ext.el=null}if(!n)return;
  if(ext.cache[n]===false)return;const e=new Audio('conteudo/musicas/'+n+'.mp3');e.loop=true;e.oncanplay=()=>{e.oncanplay=null;ext.cache[n]=true;if(at===n){ext.el=e;volumes();e.play().catch(()=>{ext.el=null})}};e.onerror=()=>{ext.cache[n]=false}}
export const abaixa=k=>{if(cx)mus.gain.setTargetAtTime(vol.musica*.8*k,cx.currentTime,.3);if(ext.el)ext.el.volume=Math.min(1,vol.geral*vol.musica*k)};
function seq(){if(!at||!cx||cx.state!=='running'||ext.el)return;const m=M[at],s=60/m.b/4;if(prox<cx.currentTime)prox=cx.currentTime+.05;while(prox<cx.currentTime+.22){const t=prox,k=pas%16,c=m.ac[Math.floor(pas/16)%m.ac.length];
  if(k===0)for(const n of c){nota(f(n),t,s*17,{tipo:'sawtooth',g:m.pad,at:s*3,cut:700});nota(f(n),t,s*17,{tipo:'sawtooth',g:m.pad*.8,at:s*3,cut:600,det:9})}
  if(m.arp&&(k%2===0||m.bx))nota(f(c[[0,2,1,3,2,1,3,2][k%8]]+12),t,m.b<90?1.4:.35,{g:m.arp});
  if(m.mel[0]!==undefined){const n=m.mel[k%m.mel.length],vol2=Math.floor(pas/64)%2===1||m.b<90;if(n&&vol2){nota(f(n),t,m.b<90?1.6:.5,{tipo:m.saw?'square':'triangle',g:m.saw?.035:.075,cut:m.saw?2200:0})}}
  if(m.bx&&k%2===0)nota(f(c[0]-12+(k%8===6?7:0)),t,.2,{tipo:'sawtooth',g:.12,cut:420,r:false});if(m.grave&&k%8===0)nota(f(c[0]-12),t,.9,{tipo:'sawtooth',g:.16,cut:240,r:false});
  if(m.dr){if(k%(m.dr>=1?4:8)===0||(m.dr>=1&&k===10)){const o=cx.createOscillator(),g=cx.createGain();o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);g.gain.setValueAtTime(.34*m.dr,t);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g).connect(mus);o.start(t);o.stop(t+.26)}
    if(k%8===4&&m.dr>=.7)ruido(t,.16,{g:.13*m.dr,f0:1800,dst:mus});if(k%2===0)ruido(t,.04,{g:.045*m.dr,f0:8000,tipo:'highpass',dst:mus})}
  prox+=s;pas++}}
// ---- vento da velocidade
export const vento={init(){const s=cx.createBufferSource();s.buffer=noise;s.loop=true;this.l=cx.createBiquadFilter();this.l.type='bandpass';this.l.frequency.value=400;this.g=cx.createGain();this.g.gain.value=0;s.connect(this.l).connect(this.g).connect(sfx);s.start();this.o=cx.createOscillator();this.o.type='sawtooth';this.o.frequency.value=70;this.og=cx.createGain();this.og.gain.value=0;const l=cx.createBiquadFilter();l.frequency.value=500;this.o.connect(l).connect(this.og).connect(sfx);this.o.start()},
  set(k){if(!cx)return;const t=cx.currentTime;this.g.gain.setTargetAtTime(k*.24,t,.1);this.l.frequency.setTargetAtTime(300+k*1500,t,.1);this.og.gain.setTargetAtTime(k*.035,t,.1);this.o.frequency.setTargetAtTime(60+k*120,t,.1)}};
const S={
 passo:t=>{ruido(t,.05,{g:.09,f0:420})},pulo:t=>{const o=cx.createOscillator(),g=cx.createGain();o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(620,t+.14);g.gain.setValueAtTime(.12,t);g.gain.exponentialRampToValueAtTime(.001,t+.18);o.connect(g).connect(sfx);o.start(t);o.stop(t+.2)},
 pouso:t=>ruido(t,.14,{g:.2,f0:220}),deslizar:t=>ruido(t,.45,{g:.14,f0:2400,f1:600}),
 dispara:t=>{ruido(t,.7,{g:.4,f0:300,f1:4200});S.graveB(t,.5)},graveB:(t,g=.5)=>{const o=cx.createOscillator(),q=cx.createGain();o.frequency.setValueAtTime(140,t);o.frequency.exponentialRampToValueAtTime(32,t+.5);q.gain.setValueAtTime(g,t);q.gain.exponentialRampToValueAtTime(.001,t+.7);o.connect(q).connect(sfx);o.start(t);o.stop(t+.75)},
 raio:t=>{for(let i=0;i<5;i++)ruido(t+i*.045*Math.random()*2,.07,{g:.3,f0:2500+Math.random()*3500,q:3});S.graveB(t,.35)},onda:t=>{ruido(t,.6,{g:.35,f0:3000,f1:250});S.graveB(t,.6)},
 soco:t=>{ruido(t,.1,{g:.45,f0:700});S.graveB(t,.45)},dano:t=>{ruido(t,.22,{g:.35,f0:300});nota(150,t,.25,{tipo:'square',g:.12,dst:sfx})},esquiva:t=>ruido(t,.22,{g:.25,f0:900,f1:3800}),
 orbe:t=>{nota(f(84),t,.2,{g:.09,dst:sfx});nota(f(91),t+.05,.25,{g:.08,dst:sfx})},segredo:t=>[76,79,83,88,91].forEach((n,i)=>nota(f(n),t+i*.08,.9,{g:.1,dst:sfx})),
 toque:t=>nota(f(80),t,.09,{g:.07,dst:sfx}),volta:t=>nota(f(70),t,.09,{g:.07,dst:sfx}),celular:t=>{for(let r=0;r<2;r++)[88,85,88,85].forEach((n,i)=>nota(f(n),t+r*.75+i*.11,.1,{tipo:'square',g:.06,dst:sfx}))},alerta:t=>{for(let i=0;i<3;i++){nota(880,t+i*.4,.18,{tipo:'square',g:.06,dst:sfx});nota(660,t+i*.4+.2,.18,{tipo:'square',g:.06,dst:sfx})}},
 vidro:t=>{for(let i=0;i<12;i++)nota(2200+Math.random()*4200,t+Math.random()*.28,.18,{g:.05,dst:sfx});ruido(t,.4,{g:.3,f0:5200})},foto:t=>{ruido(t,.05,{g:.3,f0:3200});ruido(t+.09,.06,{g:.22,f0:1800})},papel:t=>{ruido(t,.16,{g:.09,f0:3400,f1:1600});ruido(t+.14,.2,{g:.07,f0:1500,f1:4200})},
 lento:t=>{const o=cx.createOscillator(),q=cx.createGain();o.type='sine';o.frequency.setValueAtTime(240,t);o.frequency.exponentialRampToValueAtTime(40,t+1.4);q.gain.setValueAtTime(.3,t);q.gain.exponentialRampToValueAtTime(.001,t+1.5);o.connect(q).connect(sfx);o.start(t);o.stop(t+1.6)},
 fogos:t=>{ruido(t,.5,{g:.2,f0:900,f1:150});for(let i=0;i<7;i++)ruido(t+.15+Math.random()*.5,.05,{g:.09,f0:5000})},letra:t=>nota(300+Math.random()*80,t,.03,{tipo:'square',g:.012,dst:sfx})};
let ult={};export function som(n){if(!cx||cx.state!=='running')return;const t=cx.currentTime;if(t-(ult[n]||0)<.04)return;ult[n]=t;try{S[n](t)}catch(e){}}
// ---- fala gravada (Jaden): devolve {dur, el} ou null se o arquivo ainda não existe
export function voz_(nomes){return new Promise(ok=>{let i=0;const tenta=()=>{if(i>=nomes.length)return ok(null);const e=new Audio('conteudo/audio/'+nomes[i++]);let fim=false;const to=setTimeout(()=>{if(!fim){fim=true;tenta()}},2500);e.onloadedmetadata=()=>{if(fim)return;fim=true;clearTimeout(to);ok(e)};e.onerror=()=>{if(fim)return;fim=true;clearTimeout(to);tenta()};e.load()};tenta()})}
export const voz=voz_;
