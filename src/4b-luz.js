// La luz: ilumina los panoramas como una maqueta de papel recortado. El dibujo no cambia; de su orden de capas sale la profundidad y de ahí el relieve, las sombras, la atmósfera y el agua.
// Si el equipo no puede con esto, queda la imagen quieta de siempre.
const SOL = [[560, 330, 150], [1500, 330, 210], [1900, 270, 105], [1700, 300, 130], [470, 320, 120], [1180, 360, 170], [1840, 360, 115], [1240, 300, 125], [1750, 260, 92], [620, 330, 135]];
const NCIELO = [31, 74, 2, 1, 1, 81, 1, 2, 1, 1], ORILLA = [0, 962, 600, 800, 690, 0, 700, 0, 760, 700], NUBES = [0.42, 0, 0.42, 0.42, 0.3, 0.26, 0.5, 0.34, 0.5, 0.3], NIEBLA = [0.3, 0.5, 0.25, 0.35, 0.25, 0.4, 0.4, 0.25, 0.6, 0.45];
// Lo que vuela en cada ciudad: 0 cae, 1 sube y brilla, 2 pasa volando. Y sus dos colores.
const VUELA = [[0, '#ffc93c', '#ffe07a'], [1, '#e0691a', '#f2b134'], [2, '#ffffff', '#1d56ad'], [0, '#fff0e6', '#a3214b'], [2, '#fff8da', '#d9321f'], [0, '#fbf7ec', '#c91f17'], [0, '#ffffff', '#d5f1f1'], [2, '#ffe08a', '#c22a5e'], [0, '#4d6b57', '#7b827c'], [0, '#ffffff', '#ffe9a0']];
const _num = (s, k) => +(new RegExp(`\\b${k}="([-\\d.]+)"`).exec(s)?.[1] ?? NaN);
/** Qué ventanas y faroles dan luz, qué es agua y qué deja pasar el sol (hojas, telas, papel, nieve). */
const BRILLA = [
  (s, f, w, h) => w < 50 && h < 50 && w > 8, (s, f) => /v-80q/.test(s) && f !== PALETA[1].n || (f === PALETA[1].x && /l10 -56h32/.test(s)), (s, f, w, h) => (w < 40 && h < 50) || (w === 46 && f === '#f2c230'), (s, f, w, h) => f === PALETA[3].n && w < 40, (s, f, w, h) => f === PALETA[4].t && w < 60 && h > 20,
  (s, f) => /l-2 [\d.]+l-22 3Z/.test(s) || /h48v80|q24 -50|h72v26/.test(s) || (/cx="2060"/.test(s) && f === PALETA[5].p), (s, f) => f === '#ffe9a8', (s, f) => f === PALETA[7].n && /Q/.test(s), (s, f) => f === PALETA[8].x && /q-26 -20/.test(s), (s, f) => f === '#ffd76a' || /stroke="#(ffe9a0|e7b94a)"/.test(s),
];
const AGUA = [() => false, (s) => /y="962"/.test(s), (s) => /y="600" width="2400"/.test(s) || /q12 -13 24/.test(s), (s) => /y="800" width="2400"/.test(s) || /d="M[\d.]+ [\d.]+h[\d.]+"/.test(s), (s) => /y="690" width="2400"/.test(s) || /q16 -11 32/.test(s), () => false, (s) => /d="M-20 (700|760|860)/.test(s), () => false, (s) => /y="760" width="2400"/.test(s), (s) => /y="700" width="2400"/.test(s) || /q20 -18 40/.test(s)];
const TRASLUZ = [(s, f) => /circle/.test(s) && _num(s, 'r') < 50, (s, f) => false, (s) => /stroke-width="5"/.test(s) && /v-1/.test(s), (s) => /stroke-width="7"/.test(s) || /^<rect.*rx="6"/.test(s), (s) => /stroke-width="4"\/?>/.test(s) && /fill="#/.test(s) || /ellipse/.test(s) || /q50 -40/.test(s), (s, f) => f === PALETA[5].p && /Q46/.test(s), (s, f) => f === '#fff', (s) => /M0 -64L50/.test(s), (s) => /stroke="#4d6b57"/.test(s) || /ellipse/.test(s), (s, f) => /ellipse/.test(s) || f === '#fff'];
/** El mismo panorama en datos: rojo, la altura de cada capa; verde, lo que brilla; azul, agua o trasluz. */
function relieve(c) {
  const s = ESCENA[c](PALETA[c], azar('ciudad' + c)), R = /<(rect|path|circle|ellipse)\b[^>]*>/g; const total = s.match(R).length, n0 = NCIELO[c]; let i = 0;
  const m = s.replace(R, (e) => {
    const k = i++, op = _num(e, 'opacity'); if (op < 0.7 || /url\(/.test(e)) return ''; const f = /fill="([^"]+)"/.exec(e)?.[1], w = _num(e, 'width'), h = _num(e, 'height');
    const alt = k < n0 ? 0.03 + (0.025 * (k + 1)) / n0 : 0.12 + 0.86 * Math.pow((k - n0) / Math.max(1, total - n0), 0.6), agua = AGUA[c](e, f);
    const col = `rgb(${Math.round(alt * 255)},${k >= n0 && BRILLA[c](e, f, w, h) && (c === 9 || (k * 0.618) % 1 < 0.68) ? 200 + ((k * 7) % 56) : 0},${agua ? 255 : k >= n0 && TRASLUZ[c](e, f) ? 120 : 0})`; return e.replace(/ opacity="[^"]+"/, '').replace(/(fill|stroke)="(?!none)[^"]+"/g, `$1="${col}"`);
  }).replace(/(<g[^>]*?) opacity="[^"]+"/g, '$1');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${AN} ${AL}" width="${AN}" height="${AL}">${DEFS(c)}<rect width="${AN}" height="${AL}" fill="#000"/><g filter="url(#r)" color-interpolation-filters="sRGB">${m}</g></svg>`;
}

// ---- Los programas de la tarjeta gráfica ----
const GL_CAB = `#version 300 es
precision highp float;precision highp int;in vec2 v;out vec4 o;
uniform sampler2D uA,uM,uG,uN,uE,uH,uB;uniform vec4 uV;uniform vec3 uS;uniform vec2 uR;uniform float uT,uDia,uOca,uOrilla,uNub,uNie,uNoc;uniform vec3 uLuz,uAmb,uCa,uCb,uTi,uPa;uniform int uPasos;
const vec2 K=vec2(2.4,1.);
vec3 enc(vec3 c){c=max(c,0.);return c/(1.+c);}vec3 dec(vec3 c){c=min(c,vec3(.992));return c/(1.-c);}
float luma(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
float azar1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float trama(vec2 p){return fract(52.9829189*fract(dot(p,vec2(.06711056,.00583715))));}
vec3 lin(vec3 c){return pow(c,vec3(2.2));}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
vec3 acesInv(vec3 y){y=min(y,vec3(.93));vec3 a=2.43*y-2.51,b=.59*y-.03,c=.14*y;return (-b-sqrt(max(b*b-4.*a*c,0.)))/(2.*a);}
vec3 tinta(vec2 p){return acesInv(lin(texture(uA,p).rgb)*.92);}
float ruido3(vec3 q){float z=floor(q.z),f=fract(q.z);f=f*f*(3.-2.*f);vec2 a=q.xy*.0625;return mix(textureLod(uN,a+z*vec2(.37,.173),0.).r,textureLod(uN,a+(z+1.)*vec2(.37,.173),0.).r,f);}
float fbm3(vec3 q){return ruido3(q)*.55+ruido3(q*2.1+7.)*.3+ruido3(q*4.3+19.)*.15;}
float ex(float x){return clamp(x,0.,1.);}
`;
const GLSL = {
  // Ruido procedural que se repite sin costura
  ruido: `float h(vec2 p,float m){return azar1(mod(p,m)+m*3.7);}float vn(vec2 p,float m){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h(i,m),h(i+vec2(1,0),m),f.x),mix(h(i+vec2(0,1),m),h(i+1.,m),f.x),f.y);}
void main(){float a=0.,b=0.,w=.5,m=16.;for(int i=0;i<4;i++){a+=w*vn(v*m,m);b+=w*vn(v*m+m*.5,m*2.);w*=.5;m*=2.;}float c=1.;vec2 p=v*12.,i=floor(p);for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=i+vec2(x,y);vec2 q=g+vec2(h(g,12.),h(g+40.,12.));c=min(c,length(p-q));}
float fib=vn(v*vec2(32.,128.),32.*4.)*.5+vn(v*vec2(128.,32.)+9.,128.)*.5;o=vec4(a,b,c,fib);}`,
  // Mapas de normales, oclusión ambiental y rugosidad, sacados de las capas y de la tinta
  mapas: `float H(vec2 p){return texture(uM,p).r;}float L(vec2 p){return luma(texture(uA,p).rgb);}
void main(){vec2 p=v,x=vec2(uR.x,0.),y=vec2(0.,uR.y);vec2 g=vec2(0.);for(float r=1.;r<4.;r++){g+=clamp(vec2(H(p+x*r)-H(p-x*r),H(p+y*r)-H(p-y*r))*4.,-.5,.5)/r;}
vec2 t=vec2(L(p+x)-L(p-x),L(p+y)-L(p-y))*.35;vec2 q=p*K*5.;float e=.004;vec2 fi=vec2(texture(uN,q+vec2(e,0.)).a-texture(uN,q-vec2(e,0.)).a,texture(uN,q+vec2(0.,e)).a-texture(uN,q-vec2(0.,e)).a)*.55;
vec4 m=texture(uM,p);float ag=smoothstep(.75,.95,m.b);vec2 n=-(g*.75+(t+fi)*(1.-ag));float oc=0.,h=m.r;for(int i=0;i<20;i++){float a=float(i)*2.399,r=sqrt((float(i)+.5)/20.);vec2 d=vec2(cos(a),sin(a))*r*.034/K;oc+=smoothstep(.012,.14,H(p+d)-h)*(1.25-r);}
float ru=mix(.92,.5,smoothstep(.75,.05,L(p)))+(texture(uN,q*.6).r-.5)*.22;ru=mix(ru,.06,ag);o=vec4(clamp(n,-1.,1.)*.5+.5,1.-clamp(oc/20.*1.35,0.,.85),clamp(ru,.05,1.));}`,
  // Cielo panorámico de alto rango: alimenta los reflejos y la luz ambiente
  cielo: `void main(){float az=(v.x-.5)*6.2832,el=(v.y-.5)*3.1416;vec3 d=vec3(cos(el)*sin(az),sin(el),cos(el)*cos(az));float u=ex(d.y);vec3 c=mix(uCb,uCa,pow(u,.55));c*=mix(vec3(.05,.08,.2),vec3(1.),uDia);c=mix(c,vec3(1.7,.62,.22),uOca*pow(1.-u,5.)*.75);
vec3 s=normalize(vec3(-.5,mix(.18,.75,uDia*(1.-uOca)),.6));float k=max(dot(d,s),0.);c+=uLuz*(pow(k,700.)*42.+pow(k,24.)*.9);vec2 q=d.xz/(abs(d.y)+.25);float n=texture(uN,q*.12+uT*.0006).r;c=mix(c,uPa*mix(.18,1.3,uDia),smoothstep(.52,.72,n)*step(0.,d.y)*.7);c=mix(c,uTi*.35*mix(.25,1.,uDia),smoothstep(.02,-.12,d.y));o=vec4(enc(c),1.);}`,
  // Nubes con volumen, niebla y rayos de luz, a un cuarto del tamaño
  aire: `float dn(vec3 q){return smoothstep(.66-uNub*.3,.82-uNub*.2,fbm3(q));}
void main(){vec2 p=uV.xy+vec2(v.x,1.-v.y)*uV.zw;float j=trama(gl_FragCoord.xy);vec2 s=uS.xy/vec2(2400.,1000.);vec2 al=(s-p)*K;float di=length(al);
float ra=0.;for(int i=0;i<16;i++){float t=(float(i)+j)/16.*.9;ra+=(1.-smoothstep(.06,.1,textureLod(uM,p+(s-p)*t,1.).r))*(1.-t*.5);}ra=ra/11.*exp(-di*1.5);
float T=1.,li=0.;float cielo=1.-smoothstep(.3,.62,p.y);if(cielo>.01){vec3 q=vec3(p*K*vec2(3.1,6.2)+vec2(uT*.018,0.),uT*.006),r=normalize(vec3((p-.5)*vec2(.5,-.4),1.));vec3 l=normalize(vec3(al*vec2(1.,2.),-.5));for(int i=0;i<uPasos;i++){vec3 w=q+r*(float(i)+j)*(1.6/float(uPasos));float d=dn(w)*cielo;if(d>.01){float so=dn(w+l*.22)+dn(w+l*.5)*.6;float a=exp(-d*7./float(uPasos)*1.6);li+=T*(1.-a)*(exp(-so*1.5)*.85+.15);T*=a;}}}
float co=1.-T;li=co>.01?li/co:0.;float ni=0.;for(int i=0;i<3;i++)ni+=fbm3(vec3(p*K*vec2(2.2,5.)+vec2(uT*(.02+.012*float(i)),float(i)*3.),uT*.03+float(i)*2.))/3.;ni=smoothstep(.34,.68,ni)*smoothstep(.34,.72,p.y)*(1.-smoothstep(.86,1.1,p.y)*.5);o=vec4(ex(ra),co,li,ni);}`,
  // La escena: materiales, sombras suaves, trasluz, agua, atmósfera
  escena: `uniform vec2 uInc;
void main(){vec2 s=vec2(v.x,1.-v.y),p=uV.xy+s*uV.zw;vec2 px=gl_FragCoord.xy;float ti=trama(px);
if(uPasos>6){vec2 inc=uInc;float h0=0.;for(int i=5;i>0;i--){float a=float(i)/5.;if(texture(uM,p-inc*(a-.35)).r>=a){h0=a;break;}}p-=inc*(max(h0,.0)-.35);}
p=clamp(p,vec2(.001),vec2(.999));vec4 m=texture(uM,p),g=texture(uG,p),ai=texture(uB,v);vec3 al=tinta(p);float h=m.r;vec2 so=uS.xy/vec2(2400.,1000.),d2=(so-p)*K;float di=length(d2);vec2 d=d2/max(di,.02);
float cielo=1.-smoothstep(.062,.1,h),disco=(1.-smoothstep(uS.z*.001*.985,uS.z*.001*1.015,di))*cielo,agua=smoothstep(.75,.95,m.b)*step(uOrilla,p.y)*step(.001,uOrilla),tras=smoothstep(.25,.45,m.b)*(1.-smoothstep(.5,.7,m.b));
vec3 N=normalize(vec3(g.xy*2.-1.,.55));float lz=mix(.42,.86,uDia*(1.-uOca));vec3 Li=normalize(vec3(d*sqrt(1.-lz*lz),lz)),V=vec3(0.,0.,1.);
if(agua>.01){float q=1./(p.y-uOrilla+.09);vec2 w=vec2(p.x*K.x*q*.55,q*1.4);vec2 a=texture(uN,w*.22+vec2(uT*.006,uT*.012)).rg-.5,b=texture(uN,w*.41-vec2(uT*.009,-uT*.007)).rg-.5;N=normalize(mix(N,vec3((a+b)*vec2(.9,1.5),1.),agua));}
float NL=max(dot(N,Li),0.),lar=mix(.03,.085,uOca);lar=mix(lar,.055,1.-uDia);float oc=0.;if(h>.08){int n=uPasos+2;for(int i=0;i<n;i++){float t=(float(i)+ti)/float(n);float hs=textureLod(uM,p+d*lar*t/K,t*1.5).r;oc=max(oc,smoothstep(.012,.075,hs-h-t*.05)*(1.-t*t*.85));}}
float som=1.-oc*.8*(1.-agua*.6);som*=1.-.25*texture(uN,p*K*.35+vec2(uT*.0012,0.)).r*uDia*step(.08,h);
float dif=min(NL/lz,1.9);vec3 rgbA=uAmb*g.z*mix(vec3(1.),vec3(.9,.96,1.1),.5);vec3 luz=rgbA+uLuz*dif*som;
vec3 c=al*luz;
float env=pow(max(dot(d,vec2(0.,-1.)),0.),1.)*.4+.6,sss=tras*(exp(-di*1.1)*1.2+.25)*(1.-oc*.6)*env;c+=pow(al,vec3(.8))*mix(vec3(1.),vec3(1.25,.85,.5),.6)*uLuz*sss*.62;
vec3 Hh=normalize(Li+V);float ro=g.a*g.a,nh=max(dot(N,Hh),0.),dd=nh*nh*(ro*ro-1.)+1.;float D=min(ro*ro/(3.1416*dd*dd),24.),F=.04+.96*pow(1.-max(dot(Hh,V),0.),5.);float oro=m.g*uNoc;
vec3 rf=reflect(-V,N);vec2 eu=vec2(atan(rf.x,rf.z)/6.2832+.5,asin(clamp(-rf.y,-1.,1.))/3.1416+.5);vec3 am=dec(textureLod(uE,eu,g.a*6.).rgb);c+=uLuz*D*F*som*step(.08,h)*.5+am*(.035*(1.-g.a)*g.z);c=mix(c,al*(am*.9+uLuz*pow(nh,24.)*2.2+.35),oro*.75);
float bor=pow(1.-N.z,2.6)*max(dot(N.xy,-d),0.);c+=vec3(.42,.66,1.)*bor*mix(.55,.3,uDia)*step(.08,h)*(1.-agua);
float noc=1.-uDia;float ti2=.9+.1*sin(uT*1.7+m.g*160.);vec3 fue=vec3(1.9,.98,.36);float br=smoothstep(.3,.7,m.g)*(1.-uNoc)*(1.-cielo)*ti2*max(smoothstep(.25,.85,noc),uOca*.6);c=mix(c,fue*(.75+.5*luma(al)),br*.88);c+=fue*al*m.g*uNoc*noc*.5;
if(agua>.01){float ds=p.y-uOrilla;vec2 q=vec2(p.x+N.x*(.004+ds*.06),uOrilla-ds*1.25+N.y*(.01+ds*.1));vec3 re=vec3(0.);if(q.y>0.){vec4 mq=texture(uM,q);vec3 aq=acesInv(lin(textureLod(uA,q,1.2+ds*4.).rgb)*.92);re=aq*(uAmb+uLuz*.75);float bq=textureLod(uM,q,1.5).g*(1.-uNoc)*max(smoothstep(.25,.85,noc),uOca*.6);re=mix(re,fue*1.2,bq*.9);float dq=1.-smoothstep(uS.z*.001*.8,uS.z*.001*1.1,length((so-q)*K));re+=uLuz*dq*step(mq.r,.08)*1.5;}
float fr=mix(.62,.2,smoothstep(0.,.32,ds));c=mix(c,re,agua*fr);c+=am*agua*.08;
vec2 w=vec2(p.x*K.x,p.y*2.2)*(5.5-ds*6.);float a1=texture(uN,w*.21+vec2(uT*.011,uT*.004)).b,b1=texture(uN,w*.27-vec2(uT*.008,uT*.01)).b;float ca=pow(ex(min(a1,b1)*1.55),4.);c+=uLuz*al*ca*agua*(1.-fr)*som*1.5;float gl=pow(max(dot(N,normalize(vec3(d*.55,1.))),0.),220.);c+=uLuz*gl*agua*exp(-abs(so.x-p.x)*K.x*2.6)*3.;}
float cer=smoothstep(.1,.6,h),bajo=smoothstep(.1,.75,p.y);vec3 hor=mix(uCb*mix(vec3(.09,.14,.34),vec3(1.),uDia),vec3(1.5,.55,.22),uOca*.6);
if(cielo>.001){vec3 t=mix(vec3(.13,.19,.44),vec3(1.),uDia);t=mix(t,vec3(1.12,.78,.62),uOca*.6);float ob=smoothstep(.012,.026,h)*(uOrilla==.76?0.:1.);vec3 k=al*t;vec3 nk=mix(vec3(.022,.04,.17),vec3(.07,.1,.27),smoothstep(0.,.6,p.y))*(.65+.5*luma(al));k=mix(k,mix(nk,uPa*vec3(.34,.38,.6),ob),uDia<.5&&uDia>.49?0.:1.-uDia);k=mix(k,hor,uOca*.55*bajo);float mie=exp(-di*3.2);k+=uLuz*mix(vec3(1.),vec3(1.4,.6,.3),uOca)*mie*mix(.16,.42,uOca);
vec2 es=p*vec2(190.,80.),ei=floor(es);float e1=azar1(ei+.5);vec2 ed=fract(es)-.5-(vec2(azar1(ei+7.),azar1(ei+13.))-.5)*.6;k+=uPa*step(.93,e1)*smoothstep(.15,.02,length(ed*vec2(1.,.95)))*noc*(1.-uOca)*(.6+.4*sin(uT*1.4+e1*90.))*1.2;
float co=smoothstep(.16,.42,ai.g+(texture(uN,p*K*3.).r-.5)*.22)*(1.-ob*.92);float n=ai.b+(texture(uN,p*K*4.).a-.5)*.12;float pl=.42+.2*smoothstep(.2,.26,n)+.2*smoothstep(.38,.44,n)+.26*smoothstep(.58,.64,n);vec3 nb=uPa*mix(pl,1.,.15)*mix(vec3(.075,.1,.25),vec3(1.),uDia);nb=mix(nb,nb*vec3(1.35,.72,.55),uOca*(1.-n*.5));k=mix(k,nb,co*.86);
vec3 astro=al*mix(vec3(1.5,1.65,2.1)*.5,vec3(1.25),uDia)+mix(vec3(.55,.62,.8),al*uLuz*.9,max(uDia,uOca));k=mix(k,astro,disco);c=mix(c,k,cielo);}
float lej=(1.-cer)*(1.-cielo);c=mix(c,hor*.8,lej*mix(.05,.16,uOca)*(1.-agua)*uDia);
c+=uLuz*mix(vec3(1.,.93,.78),vec3(1.3,.72,.38),uOca)*ai.r*mix(.1,.42,max(uOca,noc*.4))*(1.-disco);
float nb=ai.a*uNie*(1.-cer*.55)*(1.-cielo*.7);c=mix(c,mix(hor,uPa,.35)*mix(.28,.85,uDia)+uLuz*ai.r*.8,nb*.62);
o=vec4(enc(c),1.);}`,
  // Resplandor: lo más claro, desenfocado
  claro: `void main(){vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 d=(vec2(i&1,i>>1)-.5)*uR*2.;c+=dec(texture(uH,v+d).rgb);}c/=4.;float l=luma(c);o=vec4(enc(c*smoothstep(1.05,2.1,l)),1.);}`,
  borroso: `uniform vec2 uDir;void main(){vec3 c=texture(uH,v).rgb*.2;float w[4]=float[](.17,.12,.075,.035);for(int i=0;i<4;i++){vec2 d=uDir*(float(i)*1.7+1.4);c+=(texture(uH,v+d).rgb+texture(uH,v-d).rgb)*w[i];}o=vec4(c,1.);}`,
  // Etalonaje: desenfoque de movimiento, resplandor, ACES y el tono de tinta y papel de cada ciudad
  final: `uniform vec2 uVel;void main(){vec3 c=vec3(0.);float j=trama(gl_FragCoord.xy);if(abs(uVel.x)>.0008){for(int i=0;i<9;i++)c+=dec(texture(uH,v+uVel*((float(i)+j)/9.-.5)).rgb);c/=9.;}else c=dec(texture(uH,v).rgb);
c+=dec(texture(uB,v).rgb)*mix(.85,.5,uDia);vec2 z=v-.5;c*=1.-dot(z,z)*.38;c=aces(c)/.92;c=pow(clamp(c,0.,1.),vec3(1./2.2));float l=luma(c);vec3 os=pow(uTi,vec3(1./2.2)),cl=pow(uPa,vec3(1./2.2));c=mix(c,os+c*(1.-os),(1.-smoothstep(0.,.35,l))*.3);c=mix(c,c*cl*1.03,smoothstep(.6,1.,l)*.35);c=mix(vec3(luma(c)),c,1.07);c=mix(c,c*c*(3.-2.*c),.12);c+=(azar1(gl_FragCoord.xy)-.5)/90.;o=vec4(c,1.);}`,
};
// Geometría procedural: papelitos doblados en dos alas que giran y reciben la misma luz
const GL_PAPEL_V = `#version 300 es
precision highp float;uniform float uT,uCo,uMod,uAsp,uX,uVx;out vec3 q;out float id;float r(float a){return fract(sin(a*127.1)*43758.5453);}
void main(){float i=float(gl_InstanceID);id=i;float a=r(i+1.),b=r(i+2.7),c=r(i+5.3),z=.35+.65*c;float ve=mix(.018,.05,b);vec2 p;float t=uT*ve+a;
if(uMod<.5)p=vec2(b*1.3+sin(uT*.5*b+a*20.)*.05+uT*.006,1.15-fract(t)*1.3);else if(uMod<1.5)p=vec2(b*1.2+sin(uT*.7*b+a*20.)*.03,fract(t)*1.3-.15);else p=vec2(fract(t+b)*1.3-.15,.5+a*.45+sin(uT*.6+a*30.)*.03);
p.x=fract((p.x-uX*z*2.4)/1.2+3.)*1.2-.1;int k=gl_VertexID;float al=(k>2)?1.:-1.;int e=k%3;vec3 u=e==0?vec3(0.,-1.,0.):e==1?vec3(0.,1.,0.):vec3(al*.95,uMod>1.5?.45:-.1,0.);
float fl=uMod>1.5?sin(uT*(5.+3.*b)+a*9.)*.75+.25:.55+.3*sin(uT+a*9.);if(e==2){u.z=abs(u.x)*sin(fl);u.x*=cos(fl);}
float g=uMod>1.5?-1.35+.2*sin(uT+a):uT*(.5+b)+a*6.3,h=uMod>1.5?.9:uT*(.7+c)+b*6.3;u.xy=mat2(cos(g),sin(g),-sin(g),cos(g))*u.xy;u.yz=mat2(cos(h),sin(h),-sin(h),cos(h))*u.yz;float ta=(uMod>.5&&uMod<1.5?.005:.0125)*z*mix(.7,1.3,a);q=u;vec2 w=u.xy*ta;w.x+=w.x*min(abs(uVx)*30.*z,3.);gl_Position=vec4((p+w*vec2(1./uAsp,1.))*2.-1.,0.,1.);}`;
const GL_PAPEL_F = `#version 300 es
precision highp float;in vec3 q;in float id;out vec4 o;uniform vec3 uP1,uP2,uLuz,uAmb;uniform float uMod,uDia;void main(){vec3 n=normalize(cross(dFdx(q),dFdy(q)));float d=abs(dot(n,normalize(vec3(-.4,.6,.7))));vec3 a=fract(id*.37)<.62?uP1:uP2;vec3 c=a*(uAmb+uLuz*d*1.2)+a*uLuz*pow(1.-abs(n.z),2.)*.5;if(uMod>.5&&uMod<1.5)c=a*vec3(3.,2.2,1.5);o=vec4(c/(1.+c),.94);}`;
const GL_V = `#version 300 es
out vec2 v;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;

const Luz = (() => {
  let gl = null, lz = null, P = {}, T = {}, F = {}, fmt, ciudad = -1, pide = 0, lista = false, ax = 0.5, x = 0.5, riel = null, hora = -1, cuadro0 = 0, ult = 0, lento = 0, malos = 0, nivel = 2, raf = 0, sucio = true, muerto = false, horaE = -9, tocado = 0, vel = 0, inc = [0, 0], tam = '', uniforme = null, t0 = 0;
  const lin3 = (h) => [1, 3, 5].map((i) => (parseInt(h.length === 4 ? h[(i + 1) / 2] + h[(i + 1) / 2] : h.slice(i, i + 2), 16) / 255) ** 2.2);
  const quiere = () => !muerto && S.aj.efectos !== 3 && !S.aj.contraste;
  const prog = (vs, fs) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getAttachedShaders(p).map((h) => gl.getShaderInfoLog(h)).join('') + gl.getProgramInfoLog(p)); const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; } return { p, u }; };
  const tex = (img, w, h, o = {}) => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); const f = o.f || gl.RGBA8; if (img) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, img); else gl.texStorage2D(gl.TEXTURE_2D, o.mip ? Math.floor(Math.log2(Math.max(w, h))) + 1 : 1, f, w, h); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); const r = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, r); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, r); if (img && o.mip) gl.generateMipmap(gl.TEXTURE_2D); return t; };
  const lienzo = (w, h, o) => { const t = tex(null, w, h, o), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, w, h, o: o || {} }; };
  const borrar = (l) => { if (l) { gl.deleteTexture(l.t); gl.deleteFramebuffer(l.f); } };
  const ORD = { uA: 0, uM: 1, uG: 2, uN: 3, uE: 4, uH: 5, uB: 6 };
  const usar = (q, u) => { gl.useProgram(q.p); for (const [k, x] of Object.entries(u)) { const a = q.u[k]; if (!a || x === undefined || x === null) continue; if (k in ORD) { gl.activeTexture(gl.TEXTURE0 + ORD[k]); gl.bindTexture(gl.TEXTURE_2D, x); gl.uniform1i(a[0], ORD[k]); } else if (a[1] === gl.INT) gl.uniform1i(a[0], x); else if (typeof x === 'number') gl.uniform1f(a[0], x); else gl[`uniform${x.length}fv`](a[0], x); } };
  const pasar = (q, u, d) => { for (let i = 0; i < 7; i++) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, null); } gl.bindFramebuffer(gl.FRAMEBUFFER, d ? d.f : null); gl.viewport(0, 0, d ? d.w : lz.width, d ? d.h : lz.height); usar(q, u); gl.drawArrays(gl.TRIANGLES, 0, 3); if (d?.o.mip) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, d.t); gl.generateMipmap(gl.TEXTURE_2D); } };
  function abrir() {
    if (gl) return true; lz = document.createElement('canvas'); lz.setAttribute('aria-hidden', 'true');
    try {
      gl = lz.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', failIfMajorPerformanceCaveat: S.aj.efectos !== 2 }); if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE) < 4096) throw 0;
      fmt = gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float') ? gl.RGBA16F : gl.RGBA8; for (const [k, s] of Object.entries(GLSL)) P[k] = prog(GL_V, GL_CAB + s); P.papel = prog(GL_PAPEL_V, GL_PAPEL_F); gl.bindVertexArray(gl.createVertexArray()); T.N = lienzo(256, 256, { rep: true, mip: true }); pasar(P.ruido, {}, T.N); T.E = lienzo(256, 128, { f: fmt, mip: true });
    } catch (e) { if (e) console.warn('Luz:', e.message); gl = null; muerto = true; return false; }
    lz.addEventListener('webglcontextlost', (e) => { e.preventDefault(); gl = null; muerto = true; apagar(); }); $('#fondo').append(lz); return true;
  }
  const apagar = () => { cancelAnimationFrame(raf); raf = 0; lista = false; ciudad = -1; if (lz) lz.className = ''; document.documentElement.classList.remove('luz'); };
  const imagen = (u) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u; });
  async function preparar(c) {
    const yo = ++pide; lista = false; lz.className = ''; try {
      const ur = URL.createObjectURL(new Blob([relieve(c)], { type: 'image/svg+xml' })); const [a, b] = await Promise.all([foto(c).then(imagen), imagen(ur)]); URL.revokeObjectURL(ur); if (yo !== pide || !gl) return; const w = a.naturalWidth, h = a.naturalHeight; const k = document.createElement('canvas'); k.width = w; k.height = h; k.getContext('2d').drawImage(b, 0, 0, w, h);
      for (const q of ['A', 'M']) if (T[q]) gl.deleteTexture(T[q]); borrar(T.G); T.A = tex(a, w, h, { mip: true }); T.M = tex(k, w, h, { mip: true }); T.G = lienzo(w, h); pasar(P.mapas, { uA: T.A, uM: T.M, uN: T.N.t, uR: [1 / w, 1 / h] }, T.G);
      const q = PALETA[c]; uniforme = { uS: SOL[c], uOrilla: ORILLA[c] / 1000, uNub: NUBES[c], uNie: NIEBLA[c], uNoc: c === 9 ? 1 : 0, uCa: lin3(q.a), uCb: lin3(q.b), uTi: lin3(q.t), uPa: lin3(q.p) }; ciudad = c; horaE = -9; x = ax; xv = null; vel = 0; lista = true; sucio = true; document.documentElement.classList.add('luz'); mover();
    } catch (e) { if (yo === pide) { muerto = true; apagar(); } }
  }
  /** La hora: con el viaje (cada ciudad va de la mañana al alba siguiente), con el reloj del equipo o pasando sola. */
  const VIAJE = [7.6, 9.4, 12, 14.5, 16.4, 17.7, 18.7, 20.5, 23.5, 5.9];
  const metaHora = (t) => { if (S.aj.cielo === 1) { const d = new Date(); return d.getHours() + d.getMinutes() / 60; } if (S.aj.cielo === 2) return (8 + t / 15) % 24; return VIAJE[(S.nivel > 100 ? lengua().t : S.nivel - 1) % 10]; };
  function sol(h) {
    const e = Math.sin(((h - 6) / 12) * Math.PI), s = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); }; let dia = s(-0.16, 0.2, e), oca = Math.exp(-((e - 0.06) ** 2) * 26); if (ciudad === 1) { dia = 0.5 + dia * 0.35; oca *= 0.35; } if (ciudad === 2) oca *= 0.4;
    const m = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k); const so = m([1.02, 0.52, 0.27], [0.62, 0.6, 0.56], s(0.08, 0.55, e)); return { uDia: dia, uOca: oca, uLuz: m([0.17, 0.23, 0.42], ciudad === 1 ? [0.55, 0.52, 0.62] : so, dia), uAmb: m([0.12, 0.16, 0.34], m([0.42, 0.43, 0.46], [0.46, 0.36, 0.42], oca), dia) };
  }
  function medir() {
    const W = Math.max(1, innerWidth), H = Math.max(1, innerHeight); const e = [0, 0.5, 0.75, 1][nivel] * Math.min(devicePixelRatio || 1, 1.5), k = Math.min(1, 1500 / (Math.max(W, H) * e)); const w = Math.max(2, Math.round(W * e * k)), h = Math.max(2, Math.round(H * e * k)), id = w + 'x' + h; if (id === tam) return; tam = id; lz.width = w; lz.height = h;
    for (const q of ['H', 'V', 'B1', 'B2']) borrar(F[q]); const q = (d, f) => lienzo(Math.max(1, w >> d), Math.max(1, h >> d), { f }); F.H = q(0, fmt); F.V = q(2); F.B1 = q(2, fmt); F.B2 = q(2, fmt);
  }
  function vista() {
    const W = innerWidth, H = innerHeight; if (riel?.isConnected) { const r = riel.getBoundingClientRect(); return [-r.left / r.width, -r.top / r.height, W / r.width, H / r.height]; } riel = null; const s = Math.max(W / AN, H / AL), w = W / s / AN, h = H / s / AL; return [x * (1 - w), 1 - h, w, h];
  }
  let xv = null;
  function dibujar(ahora) {
    const quieto = S.aj.quieto || nivel === 0, dt = Math.min(0.1, (ahora - ult) / 1000 || 0.016), n0 = nivel; if (!nivel) nivel = 1; medir(); nivel = n0; const t = quieto ? 40 : 40 + (ahora - t0) / 1000;
    x = quieto ? ax : x + (ax - x) * (1 - Math.exp(-dt * 4)); const mh = metaHora(t); if (hora < 0 || quieto) hora = mh; else { let d = ((mh - hora + 36) % 24) - 12; hora = (hora + d * (1 - Math.exp(-dt * 0.9)) + 24) % 24; }
    const v = vista(), an = xv ?? v[0]; xv = v[0]; const ve = quieto ? 0 : Math.max(-0.12, Math.min(0.12, (v[0] - an) / v[2])); vel += (ve - vel) * 0.6; inc = quieto ? [0, 0] : [Math.sin(t * 0.21) * 0.0022 + vel * 0.03, Math.sin(t * 0.17) * 0.003];
    const L = sol(hora), u = { ...uniforme, ...L, uT: t, uV: v, uA: T.A, uM: T.M, uG: T.G.t, uN: T.N.t, uE: T.E.t, uPasos: nivel >= 2 ? 10 : 6, uInc: inc }; gl.disable(gl.BLEND);
    if (Math.abs(hora - horaE) > 0.08) { horaE = hora; pasar(P.cielo, { ...u, uE: null }, T.E); }
    pasar(P.aire, u, F.V); pasar(P.escena, { ...u, uB: F.V.t }, F.H);
    if (!quieto) { const [m, a, b] = VUELA[ciudad]; gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); usar(P.papel, { ...L, uT: t, uMod: m, uAsp: lz.width / lz.height, uX: v[0], uVx: vel, uP1: lin3(a), uP2: lin3(b) }); gl.drawArraysInstanced(gl.TRIANGLES, 0, 6, nivel >= 2 ? 34 : 16); gl.disable(gl.BLEND); }
    const r = [1 / F.B1.w, 1 / F.B1.h]; pasar(P.claro, { uH: F.H.t, uR: [1 / F.H.w, 1 / F.H.h] }, F.B1); for (const k of [1, 2.2]) { pasar(P.borroso, { uH: F.B1.t, uDir: [r[0] * k, 0] }, F.B2); pasar(P.borroso, { uH: F.B2.t, uDir: [0, r[1] * k] }, F.B1); }
    pasar(P.final, { ...u, uH: F.H.t, uB: F.B1.t, uVel: [vel * 0.8, 0] }, null); lz.className = 've'; const so = SOL[ciudad]; document.documentElement.style.setProperty('--sx', (((v[0] + v[2] / 2) * AN - so[0]) / 260).toFixed(1) + 'px'); ult = ahora;
  }
  function bucle(ahora) {
    raf = 0; if (!lista || !gl || document.hidden) return; const quieto = S.aj.quieto || nivel === 0; const calma = ahora - tocado > 25000 ? 66 : 32;
    if (sucio || (!quieto && ahora - ult >= calma - 4)) { const d = ahora - cuadro0; if (S.aj.efectos === 0 && cuadro0 && d < 2000 && !quieto) { lento = lento * 0.9 + d * 0.1; malos = d > 160 ? malos + 1 : 0; if (malos > 3) bajar(0); else if (lento > 58 && calma === 32) bajar(nivel - 1); } cuadro0 = ahora; sucio = false; dibujar(ahora); if (gl.isContextLost()) return; }
    if (!quieto) raf = requestAnimationFrame(bucle);
  }
  const bajar = (n) => { nivel = Math.max(0, n); lento = 0; malos = 0; sucio = true; };
  const mover = () => { sucio = true; if (lista && !raf) { cuadro0 = 0; raf = requestAnimationFrame(bucle); } };
  addEventListener('resize', mover); addEventListener('pointerdown', () => { tocado = performance.now(); }, true); document.addEventListener('visibilitychange', () => { if (!document.hidden) mover(); }); setInterval(() => { if (lista && S.aj.cielo === 1) mover(); }, 60000);
  return {
    /** Cambia de ciudad o de lugar dentro del panorama. */
    ir(c, px) { ax = px; if (!quiere()) return apagar(); tocado = performance.now(); if (!abrir()) return; if (c !== ciudad) { ciudad = c; preparar(c); } else mover(); },
    /** En la ruta, el panorama se mueve con el dedo. */
    seguir(e, r) { riel = e; xv = null; r.addEventListener('scroll', () => { tocado = performance.now(); mover(); }, { passive: true }); mover(); },
    /** Relee los ajustes. */
    ajustar() { const e = S.aj.efectos; nivel = e === 2 ? 3 : e === 1 ? 1 : Math.max(nivel, 2); if (e !== 0 && muerto && !gl) muerto = false; lento = malos = 0; if (!quiere()) apagar(); else if (_temaC >= 0) this.ir(_temaC, ax); }, get estado() { return { lista, nivel, muerto, hora, ciudad, tam }; },
  };
})();
