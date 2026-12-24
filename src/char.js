import * as THREE from 'three';
import decals from './decals.json';
const V=(x,y,z)=>new THREE.Vector3(x,y,z);
export const hash=(a,b=0,c=0)=>{let h=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return h-Math.floor(h)};
const mixc=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const T=.03;
const dec=(m,x,y)=>{const r=m[Math.floor(y)];return !!r&&r[Math.floor(x)]==='#'};
// ---------- textura de tecido em blocos
const star=(x,y,R)=>{x=(Math.floor(x/.025)+.5)*.025;y=(Math.floor(y/.025)+.5)*.025;const a=Math.atan2(x,y),k=Math.PI*2/5,m=Math.abs(((a%k)+k*1.5)%k-k/2);return Math.hypot(x,y)*Math.cos(m*.0+Math.PI/5-0)/Math.cos(0)<R*Math.max(.32,1-m/.63*.72)};
function fab(x,y,lo,hi,s=0,tw=.2,th=.24){ // x,y em unidades
  const col=Math.floor(x/tw), off=hash(col,3,s)*th*.6, row=Math.floor((y+off)/th);
  let t=hash(col,row,s); const big=hash(Math.floor(x/(tw*2.3)),Math.floor(y/(th*2)),s+9);
  t=.4*t+.6*big;t=t<.33?t*.6:t; const px=(hash(Math.floor(x/T),Math.floor(y/T),s+5)-.5)*.16;
  const cross=((Math.floor(x/T)+Math.floor(y/T))&1)?.03:-.03;
  return mixc(lo,hi,Math.max(0,Math.min(1,t+px+cross)));
}
const JL=[17,15,23],JH=[35,31,45],PL=[17,14,21],PH=[50,46,60],GREY=[176,168,180],SK=[246,206,186],DK=[10,8,13];
// ---------- esqueleto
const BP={hips:[null,0,5,0],spine:['hips',0,5.4,0],chest:['spine',0,6.2,0],neck:['chest',0,7.35,0],head:['neck',0,7.75,0],hair:['head',0,8.8,0]};
for(const [s,m] of [['L',1],['R',-1]]){
  BP['up'+s]=['chest',.95*m,6.95,0];BP['fo'+s]=['up'+s,1.2*m,5.9,0];BP['ha'+s]=['fo'+s,1.33*m,4.8,.03];
  BP['i1'+s]=['ha'+s,1.35*m,4.42,.2];BP['i2'+s]=['i1'+s,1.35*m,4.2,.2];
  BP['r1'+s]=['ha'+s,1.35*m,4.42,-.02];BP['r2'+s]=['r1'+s,1.35*m,4.2,-.02];
  BP['th'+s]=['hips',.45*m,4.8,0];BP['sh'+s]=['th'+s,.78*m,2.75,.06];BP['ft'+s]=['sh'+s,1.08*m,.8,0];
}
BP.coat=['hips',0,4.9,0];
for(const [s,m] of [['A',1],['B',-1]])for(let k=0;k<4;k++)BP['sc'+s+k]=[k?'sc'+s+(k-1):'chest',.22*m,7.45-.5*k,-.62-.22*k];
const NAMES=Object.keys(BP),BI=Object.fromEntries(NAMES.map((n,i)=>[n,i]));
const sm=(a,b,x)=>{x=Math.max(0,Math.min(1,(x-a)/(b-a)));return x*x*(3-2*x)};

const GB=(c=[64,142,255])=>{const a=[...c];a.g=1;return a},SV=[168,178,200];
export function buildCharacter({suit=false,tint=null,face:faceFn=null,mask=suit==='b',scale=1,semEstrelas=false}={}){
  const group=new THREE.Group();group.name='Personagem';
  const b2=suit==='b',BK=[17,17,25],BKH=[34,34,48],B1=[18,48,150],B2=[36,84,214];
  const blk=(x,y,s)=>fab(x,y,BK,BKH,s),blu=(x,y,s)=>fab(x,y,B1,B2,s,.26,.3);
  const bones={},list=[];
  for(const n of NAMES){const b=new THREE.Bone();b.name=n;const [p,x,y,z]=BP[n];bones[n]=b;list.push(b);
    if(p){const q=BP[p];b.position.set(x-q[1],y-q[2],z-q[3]);bones[p].add(b)}else b.position.set(x,y,z)}
  group.add(bones.hips);group.updateMatrixWorld(true);
  const skel=new THREE.Skeleton(list);
  const glows=[];const OUT={p:[],n:[],si:[],sw:[]};
  // tris: lista de {p:[V3,V3,V3], uv:[[u,v]..]}
  function finish(tris,mat,wf,{flip=false,outline=.042,name='',ow}={}){
    const p=[],uv=[],si=[],sw=[],nn=[],key=v=>`${v.x.toFixed(3)},${v.y.toFixed(3)},${v.z.toFixed(3)}`,acc=new Map();
    const A=V(),B=V();
    for(const t of tris){
      let o=[0,1,2];if(flip)o=[0,2,1];const q=o.map(i=>t.p[i]);
      A.subVectors(q[1],q[0]);B.subVectors(q[2],q[0]);const N=A.clone().cross(B);if(N.length()<1e-7)continue;
      const nu=N.clone().normalize();
      o.forEach((i,k)=>{const v=t.p[i];p.push(v.x,v.y,v.z);uv.push(...(t.uv?t.uv[i]:[0,0]));nn.push(nu.x,nu.y,nu.z);
        const w=wf(v).filter(a=>a[1]>.001);for(let j=0;j<4;j++){si.push(w[j]?BI[w[j][0]]:0);sw.push(w[j]?w[j][1]:0)}
        const kk=key(v);if(!acc.has(kk))acc.set(kk,V());acc.get(kk).add(nu)});
    }
    const g=new THREE.BufferGeometry();
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nn,3));
    g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(sw,4));
    const m=new THREE.SkinnedMesh(g,mat);m.name=name;m.bind(skel,new THREE.Matrix4());m.frustumCulled=false;m.castShadow=true;m.receiveShadow=!/Cabe|Orelha|Mecha|Pescoco/.test(name);group.add(m);
    if(outline){for(let i=0;i<p.length/3;i+=3)for(const k of [i,i+2,i+1]){const v=V(p[k*3],p[k*3+1],p[k*3+2]),n=acc.get(key(v)).clone().normalize();
      v.addScaledVector(n,typeof outline==='function'?outline(v):outline);OUT.p.push(v.x,v.y,v.z);for(let j=0;j<4;j++){OUT.si.push(si[k*4+j]);OUT.sw.push(sw[k*4+j])}}}
    return m;
  }
  function bake(P,vs,W,H,paint,edge){
    const c=document.createElement('canvas');c.width=W;c.height=H+2;const x=c.getContext('2d'),im=x.createImageData(W,H+2),nu=P[0].length-1;const ge=x.createImageData(W,H+2);let any=0;
    for(let r=0;r<H+2;r++)for(let i=0;i<W;i++){let col=edge;
      if(r<H){const u=(i+.5)/W,v=(r+.5)/H;let j=0;while(j<vs.length-2&&vs[j+1]<v)j++;const fj=(v-vs[j])/(vs[j+1]-vs[j]||1),a=Math.min(nu-1,Math.floor(u*nu)),fa=u*nu-a;
        const p=P[j][a].clone().lerp(P[j][a+1],fa).lerp(P[j+1][a].clone().lerp(P[j+1][a+1],fa),fj);col=paint(p,u,v)||edge}
      const k=(r*W+i)*4;im.data[k]=col[0];im.data[k+1]=col[1];im.data[k+2]=col[2];im.data[k+3]=255;ge.data[k+3]=255;if(col.g){any=1;for(let q=0;q<3;q++)ge.data[k+q]=col[q]}}
    x.putImageData(im,0,0);const T0=tex(c);if(any){const c2=document.createElement('canvas');c2.width=W;c2.height=H+2;c2.getContext('2d').putImageData(ge,0,0);T0.userData.glow=tex(c2)}return T0;
  }
  function tex(c){const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.magFilter=THREE.NearestFilter;t.minFilter=THREE.LinearMipmapLinearFilter;t.anisotropy=4;t.flipY=false;return t}
  const lam=map=>new THREE.MeshLambertMaterial({map});
  // P[j][i], i fecha em volta. thick>0 = casca aberta
  function part(name,P,wf,paint0,{mirror=false,capA=true,capB=true,edge=DK,thick=0,res=T,outline}={}){
    if(semEstrelas&&/Estrela|Cauda/.test(name))return;
    const tn=c=>{if(!c||!tint)return c;const o=tint(c,name)||c;if(c.g&&o!==c&&o.g!==0)o.g=1;return o};const paint=(p,u,v)=>tn(paint0(p,u,v));edge=tn([...edge]);
    const nv=P.length-1,nu=P[0].length-1;let vs=[0];for(let j=0;j<nv;j++){let d=0;for(let i=0;i<=nu;i++)d+=P[j][i].distanceTo(P[j+1][i]);vs.push(vs[j]+d/(nu+1))}
    const H0=vs[nv];vs=vs.map(v=>v/H0);let per=0;for(const row of P){let s=0;for(let i=0;i<nu;i++)s+=row[i].distanceTo(row[i+1]);per=Math.max(per,s)}
    const W=Math.max(4,Math.round(per/res)),H=Math.max(4,Math.round(H0/res)),map=bake(P,vs,W,H,paint,edge);
    const M=v=>mirror?V(-v.x,v.y,v.z):v,PP=P.map(r=>r.map(M)),vv=v=>v*H/(H+2)*.998+.0005,E=[.5,(H+1.2)/(H+2)],tr=[];
    const quad=(a,b,c,d,ua,ub,uc,ud)=>{tr.push({p:[a,b,c],uv:[ua,ub,uc]},{p:[a,c,d],uv:[ua,uc,ud]})};
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++)quad(PP[j][i],PP[j][i+1],PP[j+1][i+1],PP[j+1][i],[i/nu,vv(vs[j])],[(i+1)/nu,vv(vs[j])],[(i+1)/nu,vv(vs[j+1])],[i/nu,vv(vs[j+1])]);
    if(thick){
      const Q=PP.map((r,j)=>r.map((v,i)=>{const du=PP[j][Math.min(nu,i+1)].clone().sub(PP[j][Math.max(0,i-1)]),dv=PP[Math.min(nv,j+1)][i].clone().sub(PP[Math.max(0,j-1)][i]);
        return v.clone().addScaledVector(du.cross(dv).normalize(),mirror?thick:-thick)}));
      for(let j=0;j<nv;j++){for(let i=0;i<nu;i++)quad(Q[j][i+1],Q[j][i],Q[j+1][i],Q[j+1][i+1],E,E,E,E);
        quad(Q[j][0],PP[j][0],PP[j+1][0],Q[j+1][0],E,E,E,E);quad(PP[j][nu],Q[j][nu],Q[j+1][nu],PP[j+1][nu],E,E,E,E)}
      for(let i=0;i<nu;i++){quad(Q[0][i],Q[0][i+1],PP[0][i+1],PP[0][i],E,E,E,E);quad(PP[nv][i],PP[nv][i+1],Q[nv][i+1],Q[nv][i],E,E,E,E)}
    }else for(const [on,j,s] of [[capA,0,1],[capB,nv,0]])if(on){const c=V();for(let i=0;i<nu;i++)c.add(PP[j][i]);c.divideScalar(nu);
      for(let i=0;i<nu;i++)tr.push({p:s?[c,PP[j][i+1],PP[j][i]]:[c,PP[j][i],PP[j][i+1]],uv:[E,E,E]})}
    const mt=lam(map);if(map.userData.glow){mt.emissive=new THREE.Color(0xffffff);mt.emissiveMap=map.userData.glow;glows.push(mt)}if(/Orelha|Pescoco|dicador|Medio|Anelar|Minimo|Polegar/.test(name)){mt.emissive=new THREE.Color(0x5c5658);mt.emissiveMap=map}return finish(tr,mt,wf,{flip:mirror,name,outline});
  }
  const pw=(v,e)=>Math.sign(v)*Math.pow(Math.abs(v),e);
  // anel: y,cx,cz,rx,rz
  const loft=(R,n,{e=.85,jit=0,seed=1,a0=0}={})=>R.map(([y,cx,cz,rx,rz],j)=>Array.from({length:n+1},(_,i)=>{const k=i%n,a=a0+k/n*Math.PI*2,q=1+(hash(k,j,seed)-.5)*jit;
    return V(cx+pw(Math.sin(a),e)*rx*q,y+(jit?(hash(k,j,seed+3)-.5)*jit*.5:0),cz+pw(Math.cos(a),e)*rz*q)}));
  const wTorso=v=>{const a=sm(4.9,5.7,v.y),b=sm(5.6,6.6,v.y);return [['hips',1-a],['spine',a*(1-b)],['chest',a*b]]};
  // ---- camiseta
  part('Camiseta',loft(b2?[[4.6,0,0,.86,.56],[4.95,0,0,.84,.54],[5.5,0,0,.77,.5],[6.2,0,0,.9,.56],[6.8,0,0,1.02,.58],[7.12,0,0,.96,.52],[7.34,0,.02,.42,.4]]:[[4.72,0,0,.97,.64],[5.15,0,0,.9,.58],[6.1,0,0,.84,.53],[6.9,0,0,.84,.5],[7.2,0,.03,.5,.42],[7.32,0,.05,.32,.34]],14),wTorso,(p)=>{
    if(b2){const ax=Math.abs(p.x),k=.026,c=(p.x+.27)/k,rw=(7.42-p.y)/k;
      if(p.z>0&&((rw>18&&!(c>11.5&&rw<30)&&dec(decals.shirt,c,rw))||star(p.x-.17,p.y-6.77,.1)))return GB([130,200,255]);
      {const c3=(-p.x+.27)/k,r3=(7.3-p.y)/k;if(p.z<0&&((r3>18&&!(c3>11.5&&r3<30)&&dec(decals.shirt,c3,r3))||star(-p.x-.17,p.y-6.65,.1)))return GB([130,200,255])}
      const ed=.42+Math.max(0,6.75-p.y)*.95;if(p.y>6.3&&ax>ed-.05)return ax<ed+.045?GB([44,104,240]):ax<ed+.075?DK:p.y>6.55&&ax>.8?blu(p.x+4,p.y,72):blk(p.x+4,p.y,72);
      const sx=p.y>5.9?.52+(p.y-5.9)*.55:.52;if(p.y<6.45&&Math.abs(ax-sx)<.045)return GB([44,104,240]);
      if(Math.abs(p.x)<.014&&p.y<6.1)return DK;return blk(p.x+3,p.y,71)}
    if(suit){if(p.z>0&&p.y<6.9&&dec(decals.shirt,(p.x+.34)/T,(7.24-p.y)/T)&&!(p.x>-.02&&p.y>6.2))return GB([150,205,255]);if(p.z>0&&star(p.x-.215,p.y-6.47,.1))return GB([150,205,255]);
      if(p.y<5.12&&p.y>4.84)return (p.z>0&&star(p.x,p.y-4.98,.12))?GB():mixc(SV,[120,128,150],hash(Math.floor(p.x/.16),2));if(p.y>7.12)return GB([40,96,220]);
      return Math.abs(((p.y*2.6+Math.abs(p.x)*.9)%1+1)%1-.5)<.05?DK:fab(p.x+3,p.y,[18,18,30],[36,38,60],71)}
    const f=(p.x*.35+p.y);let t=.62+.1*(hash(Math.floor(p.x/.23),Math.floor(p.y/.3))-.5);
    const tri=(cx,cy,w,h,s)=>{const a=(p.x-cx)*s,b=p.y-cy;return a>0&&a<w&&b<h*(1-a/w)*1&&b>-h*.35*(1-a/w)};
    if(tri(-.55,5.45,.7,.3,1)||tri(.6,5.7,.55,.28,-1)||tri(-.2,5.1,.7,.18,1)||f<4.78)t=.18;
    if(Math.abs(p.y-7.17)<.018)t=0;t+=(hash(Math.floor(p.x/T),Math.floor(p.y/T))-.5)*.12;
    if(p.z>0&&(star(p.x-.06,p.y-7.0,.1)||star(p.x-.215,p.y-6.47,.1)||(p.x<.0+.3&&p.y<6.75&&!(p.x>.02&&p.y>6.2)&&dec(decals.shirt,(p.x+.34)/T,(7.24-p.y)/T))))return [186,186,206];
    return mixc([36,48,98],[72,92,158],Math.max(0,Math.min(1,t)))},{edge:[40,52,100]});
  // ---- jaqueta
  if(!b2){const R=[[4.98,.93,.62,.43],[5.2,.93,.62,.42],[5.24,.97,.67,.42],[5.75,.95,.64,.4],[6.3,.95,.62,.37],[6.85,1.04,.6,.34],[7.14,.98,.54,.3],[7.32,.5,.46,.24]],n=17;if(suit)R.unshift([1.75,2.0,1.6,1.62],[2.6,1.74,1.34,1.3],[3.6,1.42,1.02,.92],[4.45,1.12,.76,.6]);
  const P=R.map(([y,rx,rz,g],j)=>{const ga=Math.asin(Math.pow(g/rx,1/.85));return Array.from({length:n+1},(_,i)=>{const a=ga+(Math.PI*2-2*ga)*i/n;return V(pw(Math.sin(a),.85)*rx,y,pw(Math.cos(a),.85)*rz)})});
  part('Jaqueta',P,suit?v=>{const k=1-sm(4.3,5.0,v.y);return [...wTorso(v).map(a=>[a[0],a[1]*(1-k)]),['coat',k]].sort((a,b)=>b[1]-a[1])}:wTorso,(p,u)=>{const ax=Math.abs(p.x),fr=p.z>.2&&(u<.25||u>.75);
    if(suit){const e=Math.min(u,1-u);if(e<.012)return GB();if(e<.028)return DK;
      const w=u*9,q=w-Math.floor(w),h=2.05+(1-Math.abs(q-.35-.25*sm(1.7,3.6,p.y))*2.4)*(1.0+.55*hash(Math.floor(w),4));if(p.y<h)return p.y<h-.55?GB([120,190,255]):GB([44,108,240]);
      if(p.z<0&&dec(decals.back,(-p.x+.5)/T,(7.12-p.y)/T))return GB();
      if(Math.abs(p.y-5.22)<.02)return SV;if(p.z>.2&&(Math.floor((p.y-5.5)/.4)>=0)&&p.y<6.8&&Math.hypot(Math.abs(p.x)-.62,((p.y-5.5)%.4)-.2)<.06)return SV;return fab(u*7,p.y,[16,17,30],[36,40,66],1)}
    if(p.z<0&&dec(decals.back,(-p.x+.5)/T,(7.12-p.y)/T))return mixc(GREY,[158,150,162],hash(Math.floor(p.x/.15),Math.floor(p.y/.2)));
    const e=Math.min(u,1-u);if(e<.024&&e>.004)return hash(Math.floor(p.y/.03))>.5?[84,79,88]:[70,65,74];if(e<=.004)return DK;
    if(fr){const pl=(ax-.52)/.32,py=5.62+pl*.13;if(pl>0&&pl<1&&Math.abs(p.y-py)<.038)return pl<.2?[122,117,124]:[92,87,94];
      const q=(ax-.5)/.26;if(q>0&&q<1&&Math.abs(p.y-(6.97-q*.03))<.036)return q<.35?[120,118,120]:[62,58,66]}
    if(Math.abs(p.y-5.22)<.016||(!fr&&p.z<0&&Math.abs(p.y-5.08)<.012))return DK;
    return fab(u*4.6,p.y,JL,JH,1)},{thick:.07});
  }
  {// gola
  const top=[[.2,7.8,.5],[.92,7.76,.42],[.84,7.72,-.02],[.55,7.8,-.52],[0,7.84,-.64]],bot=[[.27,6.98,.62],[.42,7.12,.56],[.62,7.24,.05],[.42,7.3,-.38],[0,7.3,-.46]];
  if(b2){top.splice(0,5,[.15,7.68,.53],[.5,7.74,.38],[.58,7.74,0],[.43,7.8,-.38],[0,7.82,-.5]);bot.splice(0,5,[.2,7.05,.6],[.44,7.12,.52],[.58,7.2,.05],[.43,7.28,-.38],[0,7.28,-.46])}const mk=a=>[...a.map(v=>V(...v)),...a.slice(0,-1).reverse().map(([x,y,z])=>V(-x,y,z))];const b=mk(bot),t=mk(top);
  part('Gola',[b,b.map((v,i)=>v.clone().lerp(t[i],.5)),t],()=>[['chest',1]],(p,u,v)=>b2?(v>.86||Math.min(u,1-u)<.03?GB([52,114,245]):blk(u*3.4,p.y,75)):suit&&v>.93?GB():fab(u*3.4,p.y,suit?[16,17,30]:JL,suit?[36,40,66]:JH,4),{thick:.055,edge:[20,18,27]});}
  const bv0=n=>V(BP[n][1],BP[n][2],BP[n][3]);
  if(b2)part('Cinto',loft([[4.78,0,0,.9,.6],[4.84,0,0,.95,.65],[5.16,0,0,.93,.63],[5.2,0,0,.86,.57]],16).map(R=>R.map(v=>(v.y-=.16*Math.max(0,1-Math.abs(v.x)/.5)*(v.z>0?1:1.3),v))),v=>[['hips',1]],(p)=>Math.abs(p.x)<.24&&p.z>0?(Math.abs(p.x)>.205?DK:blk(p.x+2,p.y,74)):blu(p.x+3,p.y,73));
  // ---- pescoço
  part('Pescoco',loft([[7.0,0,.02,.27,.25],[7.4,0,.04,.21,.21],[7.95,0,.06,.21,.21]],8),v=>{const a=sm(7.2,7.8,v.y);return [['chest',1-a],['head',a]]},p=>p.y>7.45?[196,150,136]:SK,{edge:SK});
  // ---- quadril
  part('Quadril',loft([[4.42,0,0,.35,.3],[4.6,0,0,.8,.5],[4.85,0,0,.86,.54],[5.1,0,0,.7,.4]],12),()=>[['hips',1]],(p,u)=>fab(u*4.4,p.y,PL,PH,7));
  for(const [s,mi] of [['L',false],['R',true]]){
    const o={mirror:mi},B=n=>n+s;
    // manga
    const wArm=v=>{const a=sm(6.2,5.6,v.y)||0,k=1-sm(5.6,6.2,v.y),c=sm(6.9,7.2,v.y)*.5;return [[B('up'),(1-k)*(1-c)],[B('fo'),k*(1-c)],['chest',c]]};
    part('Manga'+s,loft(b2?[[4.82,1.33,.03,.26,.27],[5.03,1.33,.03,.27,.28],[5.05,1.32,.02,.24,.25],[5.24,1.31,.02,.25,.26],[5.27,1.31,.02,.33,.34],[5.62,1.26,.02,.34,.35],[5.66,1.25,.01,.27,.29],[6.2,1.14,0,.3,.33],[6.8,1.01,0,.33,.39],[7.08,.94,0,.27,.35],[7.2,.8,0,.1,.18]]:[[4.82,1.33,.03,.34,.36],[5.08,1.32,.02,.35,.37],[5.1,1.31,.02,.31,.32],[5.29,1.33,.02,.45,.45],[5.7,1.25,0,.4,.42],[6.2,1.14,0,.36,.4],[6.8,1.01,0,.32,.39],[7.08,.94,0,.25,.34],[7.2,.8,0,.1,.18]],10,{a0:.2}),wArm,(p,u)=>{
      if(b2){const o=Math.abs(u-.22);if(p.y<5.04)return p.y>5.0?DK:blu(u*2,p.y,76);if(p.y>5.25&&p.y<5.64)return Math.abs(p.y-5.44-(o-.12)*.9)<.035?DK:blu(u*2,p.y,77);
        if(p.y>6.5+o*.9&&p.y>6.5)return p.y<6.54+o*.9?DK:blu(u*2,p.y,78);if(p.y>5.68&&p.y<6.45&&o<.075)return GB([44,104,240]);return blk(u*2.4,p.y,79)}
      if(suit){if(p.y<5.09)return p.y>5.0||p.y<4.89?SV:GB();const W=2.45,yy=(6.96-p.y)/T;if(p.y>5.26&&(dec(decals.sleeve,((u>.7?u-1:u)*W+.27)/T,yy)||dec(decals.sleeve,29-(u*W-.5)/T,yy)))return GB();return fab(u*2.4,p.y,[16,17,30],[36,40,66],12)}
      if(p.y<5.09)return fab(u*2.4,p.y,JL,JH,11,.17,.4);
      if(p.y>5.26){const W=2.45,yy=(6.96-p.y)/T;if(dec(decals.sleeve,((u>.7?u-1:u)*W+.27)/T,yy)||dec(decals.sleeve,29-(u*W-.5)/T,yy))return mixc(GREY,[160,152,166],hash(Math.floor(u*16),Math.floor(p.y/.2)))}
      return fab(u*2.4,p.y,JL,JH,12)},{...o,edge:DK});
    // luva
    part('Luva'+s,loft([[4.36,1.35,.04,.13,.27],[4.46,1.35,.04,.17,.29],[4.62,1.34,.03,.18,.27],[4.88,1.33,.03,.2,.22]],8,{e:.7}),()=>[[B('ha'),1]],(p,u)=>suit&&!b2&&p.y<4.46?SV:fab(u*1.6,p.y,[14,12,19],[27,24,35],13),o);
    // dedos
    const skin=(p)=>mixc(SK,[236,190,170],hash(Math.floor(p.y/.09),Math.floor(p.z/.1))*.6);
    const fing=(nm,z,w,a,b)=>part(nm+s,loft([[4.0,1.35,z,.045,w*.7],[4.06,1.35,z,.075,w],[4.2,1.35,z,.085,w],[4.44,1.35,z,.09,w]],6,{e:.6}),v=>{const k=sm(4.16,4.24,v.y);return [[B(a),k],[B(b),1-k]]},skin,{...o,edge:SK,outline:.022});
    fing('Indicador',.2,.068,'i1','i2');fing('Medio',.065,.066,'r1','r2');fing('Anelar',-.065,.064,'r1','r2');fing('Minimo',-.185,.058,'r1','r2');
    part('Polegar'+s,loft([[4.2,1.16,.3,.04,.05],[4.3,1.18,.32,.075,.075],[4.45,1.23,.29,.08,.08],[4.62,1.27,.2,.07,.07]],6),()=>[[B('ha'),1]],skin,{...o,edge:SK,outline:.022});
    // calça
    const wLeg=v=>{const h=sm(4.6,5.0,v.y),k=1-sm(2.4,3.1,v.y);return [['hips',h],[B('th'),(1-h)*(1-k)],[B('sh'),(1-h)*k]]};
    part('Calca'+s,loft([[.86,1.08,-.06,.66,.7],[1.12,1.08,.0,.78,.82],[1.36,1.02,.0,.7,.74],[1.62,1.02,.0,.8,.8],[2.1,.93,.02,.68,.7],[2.62,.82,.04,.6,.63],[2.76,.77,.04,.51,.55],[3.5,.64,.02,.5,.54],[4.3,.49,0,.48,.53],[4.97,.42,0,.4,.44]],11,{jit:.13,seed:mi?21:33}).map((R,j)=>j<4?R.map(v=>(v.y+=.16*v.z*(1-j*.2)+(b2?.34-j*.085:0),v)):R),wLeg,(p,u)=>{
      if(b2){const f=Math.min(Math.abs(u-.0),1-u),q=u<.5?u:u-1,out=u*4.2;// faixa frontal/externa com dobras retas
        const c1=p.y>3.3?.10:p.y>2.7?.10-(3.3-p.y)*.13:p.y>1.9?.022:.022-(1.9-p.y)*.1,c2=.40+(p.y<2.9&&p.y>2.1?(2.9-p.y)*.12:p.y<=2.1?.096:0);
        const kn=Math.abs(q-.02)/.075+Math.abs(p.y-2.78)/.42;if(kn<1)return kn>.86?DK:blu(out,p.y,88);const sh=Math.abs(u-.27)/.05+Math.abs(p.y-1.95)/.4;if(sh<1)return blu(out,p.y,89);if(p.y>1.45&&Math.abs(q-c1)<.016)return GB([40,96,232]);if(p.y>1.9&&Math.abs(u-c2)<.02+(p.y<2.9?.02:0))return blu(out,p.y,80)}
      else if(suit){for(const o of [.02,.27,.52,.77])if(dec(decals.sleeve,(((u-o+1)%1)*4.2)/.036,(2.75-p.y)/.036))return GB([44,108,240])}
      let c=fab(u*4.2,p.y,PL,PH,mi?15:17,.21,.27);
      for(const [cu,cy,w,h,d,lt] of [[.12,2.55,.3,.42,1,1],[.88,2.35,.26,.5,-1,1],[.2,1.9,.34,.3,-1,0],[.8,1.75,.3,.3,1,0],[.45,2.4,.3,.5,1,1],[.6,1.7,.3,.35,-1,0],[.0,1.45,.3,.16,1,0],[.5,1.4,.3,.16,-1,0],[.1,1.25,.2,.16,-1,1]]){const q=((u-cu+1.5)%1-.5)*d/w+.5,z=(p.y-cy)/h;if(q>0&&q<1&&z>-q*.7&&z<(1-q)*.75-.12)c=mixc(c,lt?[58,53,70]:DK,.6)}
      return c},o);
    // tênis
    const shp=(sc,zb,zf,cx=1.1)=>{const w=.6*sc;return [[0,zf],[.55*w,zf],[.95*w,zf-.32],[w,.1],[.92*w,zb+.2],[.6*w,zb],[0,zb],[-.6*w,zb],[-.92*w,zb+.2],[-w,.1],[-.95*w,zf-.32],[-.55*w,zf],[0,zf]].map(([x,z])=>{const c=Math.cos(.24),q=Math.sin(.24);return [cx+x*c+z*q,z*c-x*q,x,z]})};
    const ring=(y,...a)=>shp(...a).map(([x,z,lx,lz])=>Object.assign(V(x,y,z),{lx,lz}));
    const loc=p=>{const c=Math.cos(.24),q=Math.sin(.24),x=p.x-1.1,z=p.z;return [x*c-z*q,x*q+z*c]};
    part('Sola'+s,[ring(0,1.05,-.72,1.42),ring(.1,1.07,-.74,1.44),ring(.42,1.05,-.72,1.42)],()=>[[B('ft'),1]],(p,u)=>p.y<.09?DK:suit?GB([52,124,250]):mixc([190,181,190],[158,150,163],hash(Math.floor(u*22),mi?1:2)),{...o,edge:DK});
    part('Tenis'+s,[ring(.42,.97,-.66,1.34),ring(.68,.95,-.64,1.27),ring(.92,.84,-.62,.9),ring(1.2,.68,-.58,.36),ring(1.45,.55,-.54,.1),...(b2?[ring(1.75,.56,-.54,.06)]:[])],()=>[[B('ft'),1]],(p,u)=>{const [x,z]=loc(p),ax=Math.abs(x);
      if(b2){if(p.y>1.42)return blu(x+2,p.y,81);if(z>.86)return p.y>.69&&ax>.3&&ax<.42?DK:p.y>.72&&z<1.02?blu(x+2,z,82):blk(x+2,p.y,83);if(p.y>.9&&ax<.13)return GB([40,96,232]);if(z<-.1&&p.y<.86&&ax>.3)return blu(z+3,p.y,84);return blk(u*4,p.y,85)}
      const L=mixc(suit?SV:[222,214,216],suit?[126,136,162]:[186,178,188],hash(Math.floor(x/.3),Math.floor(z/.3)));
      if(z>.86&&p.y>.69&&ax<.34+(1.27-z)*.14)return L;if(z>.8&&ax>.33&&ax<.42&&p.y>.45)return [166,158,170];
      if(p.y>.9&&z>0&&ax<.36){if(p.y>.99&&p.y<1.07)return L;if(p.y>1.15&&p.y<1.22)return L;if(p.y>1.3&&p.y<1.36)return L}
      return fab(u*4,p.y,[14,12,19],[30,27,38],19)},{...o,edge:DK});
  }
  // ---- cachecol e ombreira do traje
  if(suit){
    const gs=(p,u)=>mixc([34,84,206],[84,156,255],Math.min(1,hash(Math.floor(u*18),Math.floor(p.y/.12),3)*.8+.1));const gp=(p,u)=>{const a=gs(p,u);const b=a.map(v=>v*.8);b.g=1;return b};
    if(!b2)part('Cachecol',loft([[7.2,0,-.02,.4,.38],[7.3,0,0,.56,.54],[7.48,0,0,.58,.56],[7.62,0,0,.42,.4]],12,{jit:.1}),()=>[['chest',1]],gp,{edge:[34,84,206]});
    if(!b2)for(const [s,m] of [['A',1],['B',-1]]){const b=[0,1,2,3].map(k=>bv0('sc'+s+k));b.push(b[3].clone().add(V(0,-.55,-.24)));
      const P=b.slice().reverse().map((c,j)=>{const w=j===0?.12:.26+.03*(4-j),d=j===0?.02:.05;return [[0,d],[w,d],[w,-d],[-w,-d],[-w,d],[0,d]].map(([x,z])=>V(c.x+x,c.y+z*.4,c.z+z))});
      part('Fita'+s,P,v=>{let k=(7.45-v.y)/.5;k=Math.max(0,Math.min(3,k));const i=Math.floor(k),f=k-i;return f>.01&&i<3?[['sc'+s+i,1-f],['sc'+s+(i+1),f]]:[['sc'+s+i,1]]},gp,{edge:[34,84,206]})}
    if(!b2)for(const mi of [false,true])part('Ombreira'+(mi?'R':'L'),loft([[6.62,1.12,0,.5,.52],[6.72,1.1,0,.52,.54],[7.02,1.02,0,.42,.46],[7.27,.88,0,.2,.26]],9),()=>[[mi?'upR':'upL',.6],['chest',.4]],(p,u)=>p.y<6.74?GB():mixc(SV,[112,122,150],hash(Math.floor(u*9),Math.floor(p.y/.16),5)),{mirror:mi});
  }
  // ---- cabeça
  const HR=[[7.68,0,.34,.1,.16],[7.74,0,.28,.3,.36],[7.9,0,.17,.58,.6],[8.12,0,.08,.75,.74],[8.45,0,.04,.82,.81],[8.9,0,.02,.83,.82],[9.3,0,0,.7,.7],[9.6,0,0,.36,.36]];
  const HP=loft(HR,16,{e:.86});const FW=110,FH=110,fc=document.createElement('canvas');fc.width=FW;fc.height=FH;const fx=fc.getContext('2d');const ftex=tex(fc);
  {const tr=[],uv=v=>[(v.x+1.1)/2.2,(9.8-v.y)/2.2];const q=(a,b,c)=>tr.push({p:[a,b,c],uv:[uv(a),uv(b),uv(c)]});
   for(let j=0;j<HP.length-1;j++)for(let i=0;i<16;i++){q(HP[j][i],HP[j][i+1],HP[j+1][i+1]);q(HP[j][i],HP[j+1][i+1],HP[j+1][i])}
   for(let i=0;i<16;i++){q(V(0,7.67,.34),HP[0][i+1],HP[0][i]);q(V(0,9.65,0),HP[7][i],HP[7][i+1])}
   finish(tr,new THREE.MeshLambertMaterial({map:ftex,emissive:0x5c5658,emissiveMap:ftex}),()=>[['head',1]],{name:'Cabeca'});}
  for(const mi of [false,true])part('Orelha'+(mi?'R':'L'),loft([[7.98,.84,-.05,.05,.07],[8.08,.9,-.04,.1,.14],[8.3,.97,-.06,.1,.19],[8.45,.95,-.08,.05,.12]],7),()=>[['head',1]],p=>(p.z>-.02&&p.y>8.1&&p.y<8.36&&p.x>.93)?[214,158,142]:SK,{mirror:mi,edge:SK});
  if(b2)for(const mi of [false,true]){const q=mi?'R':'L',hd=()=>[['head',1]];// estrela cadente na orelha
    const C=V(1.13,8.24,.12),nD=V(.74,0,.67),sD=V(-.67,0,.74),sr=(x,k,R)=>Array.from({length:11},(_,i)=>{const a=(i%10)/10*Math.PI*2-.25,rr=(i%2?.46:1)*R;return C.clone().addScaledVector(nD,k).addScaledVector(sD,Math.sin(a)*rr).add(V(0,Math.cos(a)*rr,0))});
    part('Estrela'+q,[sr(0,-.05,.37),sr(0,.07,.37),sr(0,.17,.12)],hd,(p,u,v)=>v>.4?GB([176,222,255]):GB([64,136,250]),{mirror:mi,edge:[214,236,255],outline:.035});
    for(const [n,b0,c,t,w] of [[0,[1.12,8.26,.02],[1.4,8.32,-.75],[1.72,8.36,-1.65],.17],[1,[1.16,8.5,-.12],[1.42,8.55,-.6],[1.62,8.58,-1.1],.05],[2,[1.14,8.02,-.12],[1.4,8.07,-.6],[1.6,8.1,-1.15],.05]]){
      const b=V(...b0),cc=V(...c),tt=V(...t),bz=k=>b.clone().multiplyScalar((1-k)*(1-k)).addScaledVector(cc,2*k*(1-k)).addScaledVector(tt,k*k),N=6;
      const P=Array.from({length:N+1},(_,j)=>{const k=1-j/N,d=bz(Math.max(0,k-.04)).sub(bz(Math.min(1,k+.04))).normalize(),e1=V(0,1,0).addScaledVector(d,-d.y).normalize(),e2=d.clone().cross(e1),W=w*(1-k*.97);return Array.from({length:5},(_,i)=>{const a=(i%4)*Math.PI/2;return bz(k).addScaledVector(e1,Math.cos(a)*W).addScaledVector(e2,Math.sin(a)*W*.45)})});
      part('Cauda'+q+n,P,hd,(p,u,v)=>{const g=Math.min(1,v*1.1);return GB([30+110*g,84+116*g,220+35*g])},{mirror:mi,edge:[40,96,230],outline:v=>.006+.022*Math.min(1,v.distanceTo(mi?V(-tt.x,tt.y,tt.z):tt)/.4)});}
  }
  // ---- cabelo
  const HL=[13,11,18],HH=[46,41,60];
  const wHair=(k)=>()=>[['head',1-k],['hair',k]];
  {const C=loft([[7.85,0,-.3,.55,.5],[8.1,0,-.24,.8,.68],[8.5,0,-.16,.93,.8],[8.95,0,-.08,.98,.93],[9.35,0,-.04,.96,.96],[9.72,0,-.02,.68,.7],[9.93,0,0,.2,.24]],12,{jit:.06});
   part('CabeloBase',C,()=>[['head',1]],(p,u)=>fab(u*5,p.y,HL,[26,23,34],23,.3,.35),{edge:HL});}
  const F0=V(0,.5,.8);let ln=0;const O=V(0,8.75,-.05);
  function lock(b,c,t,w,nh){ln++;const seg=5,P=[],bz=k=>b.clone().multiplyScalar((1-k)*(1-k)).addScaledVector(c,2*k*(1-k)).addScaledVector(t,k*k);
    const prof=[.7,1,.98,.72,.38,0.02];
    for(let j=0;j<=seg;j++){const k=j/seg,p=bz(k),tan=bz(Math.min(1,k+.05)).sub(bz(Math.max(0,k-.05))).normalize();let n=p.clone().sub(O).normalize();n.addScaledVector(tan,-n.dot(tan)).normalize();if(nh)n.lerp(nh,.3).normalize();
      const s=tan.clone().cross(n).normalize(),W=w*.5*prof[j],D=w*.3*prof[j];
      const pts=[[0,1.15],[.85,.35],[.75,-.6],[-.75,-.6],[-.85,.35]].map(([a,d])=>p.clone().addScaledVector(s,a*W).addScaledVector(n,d*D));pts.push(pts[0]);P.push(pts)}
    const sd=ln;const lens=[];
    const P0=P[0][0],PT=t;part('Mecha'+ln,P,v=>{const k=Math.max(0,Math.min(1,1-v.distanceTo(PT)/PT.distanceTo(P0)));return [['head',1-k*.7],['hair',k*.7]]},(p,u,v)=>{const pick=[.75,.25,0,.1,.5][Math.floor(u*5)%5];let q=pick*.8+(hash(Math.floor(v*4),sd,Math.floor(u*5))-.4)*.35;q+=(hash(Math.floor(u*30),Math.floor(v*26),sd)-.5)*.13;return mixc(HL,HH,Math.max(0,Math.min(1,q)))},{edge:HL,outline:v=>.008+.032*Math.min(1,v.distanceTo(PT)/.35)});}
  const auto=(x,y,z,w,up=.6,flick=.0)=>{const t=V(x,y,z),d=t.clone().sub(O),L=d.length();d.normalize();const b=O.clone().addScaledVector(d.clone().add(V(0,up,0)).normalize(),.78),c=O.clone().addScaledVector(d,L*.74);c.y+=flick>.12?-.06:.12;lock(b,c,t,w)};
  // silhueta lateral
  auto(-1.5,9.2,.12,.74,.6,.34);auto(-1.5,8.5,.1,.7,.7,.2);auto(-1.24,8.02,.12,.56,.9,.05);auto(-1.0,7.85,-.25,.56,1);
  auto(1.5,9.34,.05,.76,.6,.34);auto(1.52,8.6,.0,.7,.7,.2);auto(1.28,8.08,.05,.56,.9,.05);auto(1.0,7.82,-.25,.56,1);
  auto(-1.18,8.72,.72,.6,.7,.1);auto(1.18,8.8,.7,.6,.7,.1);
  auto(-1.12,8.4,-.95,.72,.7,.1);auto(1.12,8.35,-.95,.72,.7,.1);auto(-.64,7.82,-.86,.6,1);auto(.62,7.8,-.86,.6,1);auto(0,7.72,-.92,.6,1);auto(-.32,7.95,-1.06,.56,1);auto(.34,8.0,-1.06,.56,1);
  auto(-1.05,9.2,-1.0,.8,.6,.15);auto(1.05,9.25,-.95,.8,.6,.15);auto(-.44,8.5,-1.36,.76,.7,.1);auto(.44,8.45,-1.36,.76,.7,.1);auto(0,9.1,-1.4,.8,.6,.1);
  // topo
  lock(V(.4,9.45,.15),V(.2,9.95,.2),V(-.1,10.32,.1),.74);lock(V(0,9.6,.3),V(-.6,9.72,.35),V(-1.12,10.0,.25),.7);lock(V(.2,9.6,.1),V(.75,9.75,.05),V(1.22,10.0,-.02),.76);
  lock(V(.1,9.6,-.2),V(-.4,9.95,-.4),V(-.75,10.1,-.55),.84);lock(V(.1,9.6,-.1),V(.5,10.0,-.3),V(.78,10.18,-.45),.95);lock(V(0,9.7,-.1),V(.05,9.85,-.7),V(.1,9.85,-1.15),.9);
  lock(V(-.1,9.6,.4),V(-.95,9.5,.62),V(-1.42,9.62,.5),.62,F0);lock(V(.1,9.6,.4),V(.95,9.55,.62),V(1.45,9.72,.42),.62,F0);
  // franja
  const F=V(0,0,1);
  lock(V(.12,9.5,.5),V(.75,9.62,1.05),V(1.25,8.75,.8),.62,F);lock(V(-.12,9.5,.5),V(-.75,9.62,1.05),V(-1.27,8.7,.8),.62,F);
  lock(V(.3,9.4,.6),V(.8,9.1,.92),V(.98,8.2,.72),.54,F);lock(V(-.3,9.4,.6),V(-.85,9.1,.9),V(-.88,8.18,.8),.54,F);
  lock(V(.08,9.42,.66),V(.42,9.25,1.08),V(.68,8.44,.96),.52,F);lock(V(-.22,9.42,.66),V(-.62,9.1,1.06),V(-.42,8.3,1.0),.5,F);
  lock(V(-.06,9.4,.68),V(-.32,9.15,1.12),V(-.02,8.4,1.03),.42,F);
  // ---- contorno
  {const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(OUT.p,3));g.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(OUT.si,4));g.setAttribute('skinWeight',new THREE.Float32BufferAttribute(OUT.sw,4));
   const m=new THREE.SkinnedMesh(g,new THREE.MeshBasicMaterial({color:0x050407}));m.name='Contorno';m.bind(skel,new THREE.Matrix4());m.frustumCulled=false;group.add(m);}

  // ---- rosto: e = {open, gx, gy, brow, mouth, smile}
  function face(e){
    const im=fx.createImageData(FW,FH),D=im.data,s=2.2/FW;
    for(let r=0;r<FH;r++)for(let c=0;c<FW;c++){const x=-1.1+(c+.5)*s,y=9.8-(r+.5)*s;let col=SK;
      const nz=(hash(c,r)-.5)*5;col=[SK[0]+nz,SK[1]+nz,SK[2]+nz];
      const ax=Math.abs(x),sg=Math.sign(x);
      if(y>8.78)col=mixc(col,[196,150,140],.6);
      if(mask){const bt=ax<.12?8.05-ax*.3:ax<.42?8.014-(ax-.12)*.16:7.966+(ax-.42)*.5,tp=ax<.45?8.6+ax*.3:8.735-(ax-.45)*.25;
        if(y>bt&&y<tp&&x>-1.1+2.2*(e.off||0)){const e=Math.min(y-bt,tp-y);col=e<.028?[84,160,255]:mixc([20,40,112],[34,72,184],.25+.5*hash(Math.floor(x/.16),Math.floor(y/.11),6)+(y>8.5?.25:0))}}
      // olho
      const ex=ax-.37,ey=y-8.23,top=.17-(1-e.open)*.27,lid=top+ex*.16;
      const w=.235,bot=-.135-0.02+Math.pow(Math.abs(ex)/w,3)*.14;
      if(Math.abs(ex)<w){ if(ey<lid&&ey>bot&&e.open>.14){const ix=(x-sg*.37-e.gx),iy=(ey-e.gy);
            const inI=(ix/.142)**2+(iy/.21)**2<1;col=inI?(suit&&!b2?((ix/.142)**2+(iy/.21)**2<.3?[10,14,40]:iy<-.02?[110,190,255]:[40,104,236]):[9,8,12]):[246,243,250];if(!inI&&ey>lid-.055)col=[188,184,204]}
        else if(ey<=bot&&ey>bot-.02&&e.open>.14)col=mixc(col,[190,130,120],.6)}
      if(Math.abs(ex)<w+.03&&ey>=Math.min(lid,99)-(e.open<=.14?.02:0)&&ey<lid+.05)col=[9,8,12];
      // sobrancelha
      const bx=ax-.36,by=y-(8.565+e.brow+bx*(.2+e.browT));if(Math.abs(bx)<.21&&Math.abs(by)<.028-(bx>.1?.008:0))col=[12,10,15];
      // boca
      const my=y-7.95,m=e.mouth,dk=[70,26,34];
      if(m<=0){const cv=e.smile*(Math.pow(Math.max(0,x+.02),1.6)*.9);const X=x-e.smile*.02;if(Math.abs(X)<.065+e.smile*.05&&Math.abs(my-cv*1.6)<.0125)col=[40,22,26]}
      else{const W=[0,.075,.1,.125,.065][m],Hh=[0,.03,.055,.085,.07][m];const q=(x/W)**2+((my+.01)/Hh)**2;if(q<1)col=(m>=2&&my>Hh*.45&&m!=4)?[236,230,232]:(my<-Hh*.35&&m>=2?[176,84,86]:dk);else if(q<1+.02/Hh)col=[40,22,26]}
      if(faceFn)col=faceFn(col,x,y,e)||col;
      const k=(r*FW+c)*4;D[k]=col[0];D[k+1]=col[1];D[k+2]=col[2];D[k+3]=255}
    fx.putImageData(im,0,0);ftex.needsUpdate=true;
  }
  
  // ---- IK
  const bv=n=>V(BP[n][1],BP[n][2],BP[n][3]);
  const basis=(d,h)=>{const x=d.clone().normalize(),z=h.clone().addScaledVector(x,-h.dot(x)).normalize(),y=z.clone().cross(x);return new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x,y,z))};
  function ik(u,l,e,target,pole,restPole){
    const A=bv(u),B=bv(l),C=bv(e),a=B.clone().sub(A),b=C.clone().sub(B),la=a.length()*scale,lb=b.length()*scale;
    bones[u].parent.updateWorldMatrix(true,false);const S=bones[u].position.clone().applyMatrix4(bones[u].parent.matrixWorld);
    const pq=bones[u].parent.getWorldQuaternion(new THREE.Quaternion());
    const d=target.clone().sub(S);let L=Math.min(d.length(),(la+lb)*.9995);d.normalize();
    const pl=pole.clone().addScaledVector(d,-pole.dot(d)).normalize(),ca=(la*la+L*L-lb*lb)/(2*la*L),sa=Math.sqrt(Math.max(0,1-ca*ca));
    const E=S.clone().addScaledVector(d,la*ca).addScaledVector(pl,la*sa),T2=S.clone().addScaledVector(d,L);
    const Uw=basis(E.clone().sub(S),pole).multiply(basis(a,restPole).invert()),Lw=basis(T2.sub(E),pole).multiply(basis(b,restPole).invert());
    bones[u].quaternion.copy(pq.invert().multiply(Uw));bones[l].quaternion.copy(Uw.clone().invert().multiply(Lw));
    return Lw;
  }
  function legs(fx=1,fz=0){const gq=group.getWorldQuaternion(new THREE.Quaternion());for(const s of ['L','R']){const T3=bv('ft'+s);T3.x*=fx;T3.z+=(s==='L'?1:-1)*fz;const Lw=ik('th'+s,'sh'+s,'ft'+s,T3.applyMatrix4(group.matrixWorld),V(0,0,1).applyQuaternion(gq),V(0,0,1));bones['ft'+s].quaternion.copy(Lw.invert().multiply(gq))}}
  // braço: alvo do pulso no espaço do peito em repouso
  function arm(s,t,pole,hq,curlI,curlR){const w=V(...t).sub(bv('chest')).applyMatrix4(bones.chest.matrixWorld);const cq=bones.chest.getWorldQuaternion(new THREE.Quaternion());
    ik('up'+s,'fo'+s,'ha'+s,w,V(...pole).applyQuaternion(cq),V(0,0,-1));bones['ha'+s].rotation.set(...hq);
    const m=s==='L'?-1:1;bones['i1'+s].rotation.z=m*curlI*1.45;bones['i2'+s].rotation.z=m*curlI*1.75;bones['r1'+s].rotation.z=m*curlR*1.45;bones['r2'+s].rotation.z=m*curlR*1.75}
  merge();group.scale.setScalar(scale);
  // junta todas as peças em uma malha só (3 chamadas de desenho por personagem)
  function merge(){
    const ms=[];group.traverse(o=>{if(o.isSkinnedMesh&&o.name!=='Contorno'&&o.name!=='Cabeca')ms.push(o)});
    const im=ms.map(m=>m.material.map.image),ord=ms.map((_,i)=>i).sort((a,b)=>im[b].height-im[a].height);let A=512,pos;
    for(;;){let x=1,y=1,h=0,ok=true;pos=[];for(const i of ord){const w=im[i].width+2,H=im[i].height+2;if(x+w>A){x=1;y+=h;h=0}if(y+H>A||w>A){ok=false;break}pos[i]=[x,y];x+=w;h=Math.max(h,H)}if(ok)break;A*=2}
    const c=document.createElement('canvas'),g=document.createElement('canvas');c.width=c.height=g.width=g.height=A;const cx=c.getContext('2d'),gx=g.getContext('2d');gx.fillStyle='#000';gx.fillRect(0,0,A,A);
    const pa=[],na=[],ua=[],ia=[],wa=[];
    ms.forEach((m,i)=>{const [x,y]=pos[i],w=im[i].width,h=im[i].height;cx.drawImage(im[i],x-1,y-1,w+2,h+2);cx.drawImage(im[i],x,y);
      const mt=m.material;if(mt.emissiveMap){if(mt.emissiveMap!==mt.map){gx.globalAlpha=1;gx.drawImage(mt.emissiveMap.image,x-1,y-1,w+2,h+2);gx.drawImage(mt.emissiveMap.image,x,y)}else{gx.globalAlpha=.34;gx.drawImage(im[i],x,y);gx.globalAlpha=1}}
      const q=m.geometry.attributes;for(let k=0;k<q.position.count;k++){pa.push(q.position.getX(k),q.position.getY(k),q.position.getZ(k));na.push(q.normal.getX(k),q.normal.getY(k),q.normal.getZ(k));ua.push((x+q.uv.getX(k)*w)/A,(y+q.uv.getY(k)*h)/A);
        for(let j=0;j<4;j++){ia.push(q.skinIndex.array[k*4+j]);wa.push(q.skinWeight.array[k*4+j])}}
      group.remove(m);m.geometry.dispose();mt.map.dispose();if(mt.emissiveMap)mt.emissiveMap.dispose();mt.dispose()});
    const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.Float32BufferAttribute(pa,3));G.setAttribute('normal',new THREE.Float32BufferAttribute(na,3));G.setAttribute('uv',new THREE.Float32BufferAttribute(ua,2));G.setAttribute('skinIndex',new THREE.Uint16BufferAttribute(ia,4));G.setAttribute('skinWeight',new THREE.Float32BufferAttribute(wa,4));
    const T1=tex(c),T2=tex(g);T1.minFilter=T2.minFilter=THREE.LinearFilter;T1.generateMipmaps=T2.generateMipmaps=false;
    const M=new THREE.SkinnedMesh(G,new THREE.MeshLambertMaterial({map:T1,emissive:0xffffff,emissiveMap:T2}));M.name='Corpo';M.bind(skel,new THREE.Matrix4());M.frustumCulled=false;M.castShadow=true;group.add(M);glows.length=0;glows.push(M.material);
  }
  return {glows,group,bones,face,ik,legs,arm,rest:bv};
}
// massa genérica para o cenário: contorno invertido
export function hull(geo,w){let g=geo.index?geo.toNonIndexed():geo;const p=g.attributes.position,acc=new Map(),k=i=>`${p.getX(i).toFixed(3)},${p.getY(i).toFixed(3)},${p.getZ(i).toFixed(3)}`,a=V(),b=V(),c=V(),o=[];
  for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1);c.fromBufferAttribute(p,i+2);const n=b.clone().sub(a).cross(c.clone().sub(a)).normalize();for(let j=0;j<3;j++){const q=k(i+j);if(!acc.has(q))acc.set(q,V());acc.get(q).add(n)}}
  for(let i=0;i<p.count;i+=3)for(const j of [i,i+2,i+1]){a.fromBufferAttribute(p,j).addScaledVector(acc.get(k(j)).clone().normalize(),w);o.push(a.x,a.y,a.z)}
  const h=new THREE.BufferGeometry();h.setAttribute('position',new THREE.Float32BufferAttribute(o,3));return h}
