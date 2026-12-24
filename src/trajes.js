// ===== TRAJES =====
// Para criar um traje novo, adicione um item nesta lista. 'cor' troca as cores (r,g,b de 0 a 255).
const lum=c=>c[0]*.3+c[1]*.59+c[2]*.11;
const azul=c=>c[2]>c[0]*1.7&&c[2]>70;
const pele=n=>/Pescoco|Orelha|Indicador|Medio|Anelar|Minimo|Polegar/.test(n),cabelo=n=>/Mecha|CabeloBase/.test(n);
const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const troca=(esc,cla)=>c=>azul(c)?mix(esc,cla,Math.min(1,lum(c)/175)):null;
export const TRAJES=[
  {id:'suky',nome:'Suky',desc:'O traje da lua e da estrela cadente.',op:{suit:'b'}},
  {id:'neko',nome:'Neko',desc:'A jaqueta das chamas. Sem máscara, sem segredo.',op:{suit:false},req:'fim'},
  {id:'guardiao',nome:'Guardião Lunar',desc:'Casaco longo com chamas de energia.',op:{suit:true},req:'fim'},
  {id:'aniversario',nome:'Aniversário Dourado',desc:'Edição especial. Encontre todos os segredos da cidade.',op:{suit:'b',tint:troca([120,70,8],[255,226,120]),face:c=>azul(c)&&lum(c)<200?mix([110,66,10],[250,200,80],Math.min(1,lum(c)/110)):null},req:'segredos',rastro:[0xffc23a,0xfff0b0,0xff9a2a]},
  {id:'aurora',nome:'Aurora',desc:'Verde como o céu do norte. Fotografe a cidade 5 vezes.',op:{suit:'b',tint:troca([8,80,66],[150,255,214]),face:c=>azul(c)&&lum(c)<200?mix([10,70,62],[90,220,180],Math.min(1,lum(c)/110)):null},req:'fotos',rastro:[0x2affb0,0xc8ffe8,0x2ab0ff]},
];
// Visual do Jaden (ajuste as cores aqui para ficar mais parecido com ele)
export const JADEN={suit:false,tint:(c,n)=>{
  if(cabelo(n))return mix([44,24,16],[128,80,46],Math.min(1,lum(c)/48));if(pele(n))return null;
  if(/Jaqueta|Manga|Gola/.test(n)){const l=lum(c);return l>120?[196,82,38]:mix([112,38,20],[206,88,40],Math.min(1,l/46))}
  if(/Camiseta/.test(n))return lum(c)>150?[226,150,40]:mix([200,190,172],[244,238,224],Math.min(1,lum(c)/80));
  if(/Calca|Quadril/.test(n))return mix([26,34,54],[62,80,116],Math.min(1,lum(c)/52));return null},
  face:(c,x,y)=>y>8.4&&y<8.8&&lum(c)<30?[70,42,26]:null};
export const VILAO={suit:true,tint:(c,n)=>{
  if(cabelo(n))return mix([120,116,130],[232,228,240],Math.min(1,lum(c)/48));if(/Pescoco|Orelha/.test(n))return [24,16,22];if(pele(n))return [34,20,26];
  if(/Camiseta/.test(n)&&c.g){const o=[20,10,14];o.g=0;return o}
  if(c.g||azul(c))return mix([120,4,22],[255,120,70],Math.min(1,lum(c)/190));const l=lum(c);if(l>95)return mix([60,50,60],[120,104,112],l/200);return mix([12,7,10],[44,24,32],Math.min(1,l/46))},
  face:(c,x,y,e)=>{const ax=Math.abs(x),q=y-8.2-ax*.32+.1;if(ax>.1&&ax<.6&&Math.abs(q)<.075*(1-Math.abs(ax-.34)/.3)*(e.open+.35))return [255,90,60];
    if(e.mouth>0&&Math.abs(y-7.93)<.02+.012*e.mouth&&ax<.2&&(Math.floor(x*18)&1))return [255,70,50];
    if(Math.abs(ax-.62-(y-8.2)*.2)<.018&&y<8.6)return [190,24,34];const v=16+((Math.floor(x*14)*7+Math.floor(y*14)*13)%5)*3;return [v+6,v-2,v+2]}};
