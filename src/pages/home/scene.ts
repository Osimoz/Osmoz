// Animations de l'accueil, pilotées par le défilement.
// Le haut de page du téléphone est dans phoneScene.ts ; la suite est commune.
import { FRAME } from './mosaic';
import { phoneScene } from './phoneScene';

type Vis={el:HTMLElement;on?:boolean};
type Placed={box:HTMLElement;y:number;h:number};
type Keys=[number,number][];

const clamp=(v:number,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a:number,b:number,t:number)=>a+(b-a)*t,smooth=(x:number)=>{x=clamp(x);return x*x*(3-2*x)};
// Interpolation entre des points [temps, valeur]
const kf=(t:number,P:Keys)=>{if(t<=P[0][0])return P[0][1];for(let i=1;i<P.length;i++)if(t<=P[i][0]){const a=P[i-1],b=P[i];return mix(a[1],b[1],(t-a[0])/(b[0]-a[0]))}return P[P.length-1][1]};

// Temps de la vidéo ↔ défilement : 1 seconde de vidéo = une demi-hauteur d'écran
const UNIT=.5;
const GW:Keys=[[1.25,.35],[1.5,.6],[1.75,.71],[2,.75],[2.25,.87],[2.5,1]];   // largeur de la photo qui grandit
const GT:Keys=[[1,.35],[1.25,.265],[1.5,.162],[1.75,.116],[2,.1],[2.25,.054],[2.5,0]]; // son bord haut
const GH:Keys=[[1.25,.9],[1.5,1.05],[2.5,1.3]];                                        // sa hauteur (dépasse en bas)
const SPEED={L:57,M:46,S:39,G:57};                                                // vh par seconde de vidéo
// « Pour quels moments » : quatre moments, chacun exactement MD de défilement, à partir de M0 (photo en plein écran)
const M0=2.5,MD=1.8,TR=.55;                                                       // TR : part du défilement où les titres glissent

// Ruban des marques : courbe en 3D que suivent les cartes.
const K=[ // [x en largeur, y en hauteur de la section, profondeur en px] : quand la section entre, quand elle sort
 [[-.64,.34,-160],[-.32,.08,40],[0,-.06,130],[.32,-.04,30],[.64,.12,-130],[.98,.3,-280]],
 [[-.64,-.26,-220],[-.32,-.02,-40],[0,.1,110],[.32,.08,150],[.64,-.08,10],[.98,-.3,-200]]];
const NS=100,SX=new Float32Array(NS+1),SY=new Float32Array(NS+1),SZ=new Float32Array(NS+1),LN=new Float32Array(NS+1),PT=K[0].map(()=>[0,0,0]);
const crv=(a:number,b:number,c:number,d:number,t:number)=>.5*(2*b+(c-a)*t+(2*a-5*b+4*c-d)*t*t+(3*b-a-3*c+d)*t*t*t);

/** Lance les animations de la page ; renvoie la fonction qui les arrête. */
export function startScene(page:HTMLElement,phone:boolean):()=>void{
const DOC=document.documentElement;
const $=(id:string)=>document.getElementById(id)!;
const hd=$('hd'),HERO=$('hero'),stage=$('stage'),title=$('title'),win=$('win'),gi=$('gi') as HTMLImageElement,gf=$('gf') as HTMLImageElement,veil=$('veil'),bgw=$('bgw'),lines=$('lines'),row=$('row'),num=$('num'),hcta=$('hcta');
const one=(s:string)=>page.querySelector<HTMLElement>(s)!,qa=(s:string)=>[...page.querySelectorAll<HTMLElement>(s)];
const cta=one('.cta');
const kids=(el:Element)=>[...el.children] as HTMLElement[];
const rule=one('.dk .rule'),vert=one('.dk .vert'),word=one('.dk .w');
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const vis=(o:Vis,on:boolean)=>{if(o.on!==on){o.on=on;o.el.style.visibility=on?'':'hidden'}};   // n'écrit que si ça change

/* Défilement natif du navigateur. Une seule boucle, qui ne lit que scrollY.
      Toutes les mesures sont prises dans measure() (chargement, redimensionnement) et gardées en mémoire.
      On n'anime que transform et opacity, sans transition CSS par-dessus. */
const tiles=qa('.m').map(el=>({el,s:el.dataset.s as keyof typeof SPEED,o:+el.dataset.o!,x:0,w:0}));
const tel=phone?phoneScene(HERO):null;
const ts=tel?[]:kids(row).map(el=>({el,x:0})),tx=tel?[]:kids($('txt')).map(el=>({el})),bg=qa('.bgm').map(el=>({el}));
const pars=(tel?[]:qa('[data-par]'))   // téléphone : voir flo
  .filter(e=>+e.dataset.par!&&!e.closest('.fn')).map(el=>({el,k:+el.dataset.par!,box:el.parentElement!,y:0,h:0}));
const flo=tel&&!reduce?[...qa('.vr .fr').map(el=>({el,k:.05,box:el,y:0,h:0})),...qa('.vr .sm').map(el=>({el,k:-.09,box:el,y:0,h:0}))]:[];   // téléphone : les deux photos de chaque lieu glissent en sens inverse
const mxs=qa('[data-mx]').map(el=>({el,k:+el.dataset.mx!*(tel?1.5:1),box:el,y:0,h:0}));
const fnf=one('.fn .fr'),fni=one('.fn .fr img');
const dsecs=qa('.dsec').map(box=>({box,y:0,h:0}));
const rbs=one('.rb'),cds=qa('.rb .cd').map(el=>({el}));
const hwo=one('.hw ol'),hwl=one('.hw .line i'),hwi=qa('.hw li');
let hwt:number[]=[];
const G={W:0,V:0,H:0,mob:false,hd:0,cw:0,gr:2/3,gw:0,w0:0,l:0,r:0},L={w:0};
const rib={box:rbs,y:0,h:0},how={box:hwo,y:0,h:0},fin={box:fnf,y:0,h:0},herB={box:HERO,y:0,h:0};
const place=(o:Placed)=>{let y=0,e:HTMLElement|null=o.box;while(e){y+=e.offsetTop;e=e.offsetParent as HTMLElement|null}o.y=y;o.h=o.box.offsetHeight};   // position hors transform
let dirty=true,last=-1;
function measure(){
  G.W=DOC.clientWidth;G.V=innerHeight;G.H=stage.offsetHeight;G.mob=G.W<=760;G.hd=hd.offsetHeight/2;
  [...pars,...flo,...mxs,...dsecs,rib,how,fin,herB].forEach(place);
  G.cw=cds[0].el.offsetWidth;hwt=hwi.map(li=>li.offsetTop);if(tel){tel.measure(herB.y,G.H);texts();dirty=true;return}
  tiles.forEach(o=>{o.x=o.el.offsetLeft;o.w=o.el.offsetWidth});
  // de chaque côté, les photos encore visibles pendant l'ouverture s'écartent d'un même pas : leurs distances restent les mêmes
  G.l=G.r=0;for(const o of tiles){const c=o.x+o.w/2-G.W/2;if(Math.abs(c)<.04*G.W||o.el.offsetTop+o.el.offsetHeight<1.25*SPEED[o.s]*G.H/100)continue;if(c<0)G.l=Math.max(G.l,o.x+o.w);else G.r=Math.max(G.r,G.W-o.x)}
  G.w0=Math.min(...tiles.filter(o=>o.o===1).map(o=>o.w));   // la photo qui grandit part de la taille moyenne
  ts.forEach(o=>o.x=o.el.offsetLeft);L.w=rule.offsetWidth;
  G.gr=gi.naturalWidth/gi.naturalHeight||2/3;
  G.gw=Math.max(G.W,1.3*G.H*G.gr);for(const e of [gi,gf]){e.style.width=G.gw+'px';e.style.height=G.gw/G.gr+'px'}
  dirty=true}

// Téléphone : hauteurs de page où un texte ou un lien passe dans la colonne du bouton « Réserver ».
let zones:[number,number][]=[],gap=0;
function texts(){
  const w=cta.offsetWidth/2+20,mid=G.W/2,found:[number,number][]=[],range=document.createRange();gap=parseFloat(getComputedStyle(cta).bottom);
  for(const el of document.querySelectorAll('.ho :is(h2,h3,p,a,form,.badge,.ln,.n,.pills):not(#hero *,.nlp *,.cta,.full *,#hd *,.fr),.ho-pied :is(p,a,button)')){
    range.selectNodeContents(el);const all=el.tagName==='FORM'?[el.getBoundingClientRect()]:[...range.getClientRects()];
    const late=el.closest('.rv:not(.on)')&&!el.closest('.va')?28:0;   // pas encore apparu : 28 px plus bas que sa place (home.css)
    for(const r of all)if(r.height&&r.right>mid-w&&r.left<mid+w)found.push([r.top+scrollY-late,r.bottom+scrollY])}
  zones=[];for(const z of found.sort((a,b)=>a[0]-b[0])){const l=zones[zones.length-1];if(l&&z[0]-l[1]<96)l[1]=Math.max(l[1],z[1]);else zones.push(z)}}

let act=-1;
function hero(Y:number){
  const H=G.H,W=G.W,t=Math.max(0,(Y-herB.y)/(UNIT*H));
  if(t>M0+4*MD+2.2)return;
  // 1. Mosaïque : chaque photo monte à sa vitesse ; elles pâlissent quand la photo du centre grandit
  // 2. Titre : s'efface avant que les photos n'arrivent dans sa zone
  const to=1-smooth((t-.12)/.3);title.style.opacity=`${to}`;
  const bo=1-smooth((t-.08)/.3);vis(hb,bo>0);hcta.style.opacity=`${bo}`;   // les boutons s'effacent avec le titre
  // 3. La photo du centre grandit : une fenêtre mise à l'échelle, et la photo compensée à l'intérieur (jamais déformée)
  const r=1/FRAME;let w:number,y:number,h:number;
  if(t<1){w=G.w0;y=(.92-t*SPEED.G/100)*H;h=w*r}
  else{w=t<1.25?mix(G.w0,GW[0][1]*W,(t-1)/.25):kf(t,GW)*W;y=kf(t,GT)*H;h=t<1.25?mix(G.w0*r,.9*H,(t-1)/.25):kf(t,GH)*H}
  const x=W/2-w/2,sx=w/W,sy=h/(1.3*H);
  win.style.transform=`matrix(${sx},0,0,${sy},${x},${y})`;
  // Les autres photos s'écartent vers les côtés à mesure qu'elle s'ouvre, juste assez pour lui laisser la place
  const fade=kf(t,[[1.2,1],[1.75,.45]]),on=t<2.6,soft=.03*W,push=(v:number)=>soft*Math.log(1+Math.exp((v+.02*W)/soft)),away=(i:number)=>push(i-x)-push(i-(W-G.w0)/2),dl=-away(G.l),dr=away(G.r);
  for(const m of tiles){vis(m,on);if(on){const c=m.x+m.w/2-W/2,dx=Math.abs(c)<.04*W?0:c<0?dl:dr;
    m.el.style.transform=`translate3d(${dx}px,${-t*SPEED[m.s]*H/100}px,0)`;m.el.style.opacity=`${m.o*fade}`}}
  const s=Math.max(w,h*G.gr)/G.gw,iw=G.gw*s,ih=iw/G.gr;
  // deux exemplaires : le petit pour la mosaïque, et un déjà dessiné en pleine taille pour l'agrandissement (rien à redécoder en route)
  const m=`matrix(${s/sx},0,0,${s/sy},${(w-iw)*.5/sx},${(h-ih)*.62/sy})`;
  vis(giv,t<1.03);if(t<1.03)gi.style.transform=m;
  const pre=warm&&t<.99;gf.style.opacity=`${t<.99?.002:t<2.6?1:0}`;   // .002 : invisible, mais la carte graphique la garde prête
  if(t<2.6)gf.style.transform=pre?`matrix(${1/sx},0,0,${1/sy},${-x/sx},${-y/sy})`:m;
  veil.style.opacity=`${kf(t,[[1.1,0],[1.5,.46],[2,.66]])}`;
  // 4. Lignes fines : suivent les bords de la photo
  lines.style.opacity=`${kf(t,[[1.35,0],[1.6,1]])}`;
  const de=x+w-W,lw=w-(W-L.w);
  num.style.transform=`translate3d(${x}px,-50%,0)`;word.style.transform=`translate3d(${de}px,-50%,0)`;vert.style.transform=`translate3d(${de}px,0,0)`;
  rule.style.transform=`translate3d(${x}px,0,0) scaleX(${Math.max(0,lw/L.w)})`;
  // 5. Les quatre moments : titre, texte et photo partagent le même poids, calculé sur le défilement
  const pan=-.27*H*clamp((t-M0)/(4*MD));
  bgw.style.transform=`matrix(${1/sx},0,0,${1/sy},${-x/sx},${(pan-y)/sy})`;
  const first=smooth((t-2.2)/.3),trv=(k:number)=>k<1?1:k>3?0:smooth((t-M0-k*MD)/(TR*MD)+.5);   // trajet du titre k vers la gauche, centré sur le changement de moment
  bgw.style.opacity=`${warm?Math.max(first,.002):first}`;row.style.opacity=`${first}`;
  for(let k=0;k<4;k++){const c=trv(k),n=trv(k+1);
    const q=clamp((c-.6)/.35)*(1-clamp((n-.08)/.32));            // s'allume en arrivant à gauche, s'éteint en partant
    bg[k].el.style.opacity=`${warm&&t<2.2?1:trv(k+1)<.9?smooth((c-.2)/.7):0}`;
    ts[k].el.style.opacity=`${.35+.65*q}`;
    vis(tx[k],q>0);tx[k].el.style.opacity=`${q*first}`}
  // la rangée suit le défilement en continu : elle dérive lentement quand un titre est en place, et glisse entre deux
  const v=(t-M0)/MD-.5,S=trv(1)+trv(2)+trv(3),P=S*.92+clamp(v,-.8,3.5)*.08,k=clamp(Math.floor(P),0,2);
  row.style.transform=`translate3d(${.18*W-mix(ts[k].x,ts[k+1].x,P-k)}px,0,0)`;
  const i=clamp(Math.floor((t-M0)/MD),0,3);if(i!==act){act=i;num.textContent='0'+(i+1)}
}
const giv:Vis={el:gi},hb:Vis={el:hcta};let warm=false;

// Ruban : cartes posées bout à bout sur une courbe en 3D. Il glisse en continu et suit le défilement.
let tt=0,cf=-1;
function curve(f:number){const k=[G.W,rib.h,G.W/1600];for(let i=0;i<6;i++)for(let n=0;n<3;n++)PT[i][n]=mix(K[0][i][n],K[1][i][n],f)*k[n];
  for(let i=0;i<=NS;i++){const g=Math.min(4,i/20|0),t=i/20-g,a=PT[Math.max(0,g-1)],b=PT[g],c=PT[g+1],d=PT[Math.min(5,g+2)];
    SX[i]=crv(a[0],b[0],c[0],d[0],t);SY[i]=crv(a[1],b[1],c[1],d[1],t);SZ[i]=crv(a[2],b[2],c[2],d[2],t);
    LN[i]=i?LN[i-1]+Math.hypot(SX[i]-SX[i-1],SY[i]-SY[i-1],SZ[i]-SZ[i-1]):0}}
function ribbon(Y:number,d:number){
  if(!reduce)tt+=d;
  const f=smooth((Y+G.V-rib.y)/(G.V+rib.h));if(Math.abs(f-cf)>1e-5||dirty){cf=f;curve(f)}
  const tot=LN[NS],cw=G.cw,sp=cw*1.08,loop=Math.max(tot+cw*2,cds.length*sp),off=(tt*26+Y*.35)%loop;
  for(let k=0;k<cds.length;k++){const c=cds[k],s=(k*sp+off)%loop-cw,on=s>=0&&s<=tot;vis(c,on);if(!on)continue;
    let i=0,j=NS;while(j-i>1){const m=(i+j)>>1;if(LN[m]<=s)i=m;else j=m}
    const t=(s-LN[i])/Math.max(1e-6,LN[j]-LN[i]),X=SX[j]-SX[i],Yy=SY[j]-SY[i],Z=SZ[j]-SZ[i],len=Math.hypot(X,Yy,Z)||1;
    c.el.style.transform=`translate3d(${(SX[i]+X*t).toFixed(2)}px,${(SY[i]+Yy*t).toFixed(2)}px,${(SZ[i]+Z*t).toFixed(2)}px) rotateY(${(Math.atan2(-Z,X)*57.2958).toFixed(3)}deg) rotateZ(${(Math.asin(clamp(Yy/len,-1,1))*57.2958).toFixed(3)}deg)`}
}
function fx(Y:number){const H=G.V,near=(o:Placed)=>o.y+o.h>Y-H&&o.y<Y+2*H;
  for(const o of pars)if(near(o))o.el.style.transform=`translate3d(0,${-clamp((o.y-Y+o.h/2-H/2)/H,-1.2,1.2)*o.k*H}px,0)`;
  for(const o of flo)if(near(o))o.el.style.translate=`0 ${(clamp((o.y-Y+o.h/2-H/2)/H,-1,1)*o.k*H).toFixed(1)}px`;
  for(const o of mxs)if(near(o))o.el.style.transform=`translate3d(${(o.y-Y+o.h/2-H/2)/H*o.k*G.W/100}px,0,0)`;
  // La photo finale s'ouvre : une fenêtre qui s'élargit, la photo compensée ne change pas de taille
  if(near(fin)){const q=mix(G.mob?.72:.44,1,smooth((H-fin.y+Y)/(H*1.05))),p=clamp((fin.y-Y+fin.h/2-H/2)/H,-1.2,1.2);
    const dy=tel?-p*.06*H:-Math.min(.025*Math.max(G.W/1.5,fin.h),.03*fin.h)*(1-clamp(p));   // ordinateur : glisse au plus de 2,5 % de la photo, la tour Eiffel (à 3,5 % du haut) reste dans le cadre
    fnf.style.transform=`scaleX(${q})`;fni.style.transform=`translate3d(0,${dy}px,0) scaleX(${1/q})`}
  // Comment ça marche : la ligne se trace, chaque étape s'éclaire quand elle l'atteint
  if(near(how)&&!G.mob){const p=clamp((H*.85-how.y+Y)/(H*.6));hwl.style.transform=`scaleX(${p})`;for(let k=0;k<hwi.length;k++)hwi[k].style.opacity=`${.28+.72*clamp((p-k/3)/.14)}`}
  // Téléphone : la même, à la verticale ; chaque étape glisse en place quand la ligne l'atteint
  if(near(how)&&G.mob){const p=clamp((H*.74-how.y+Y)/how.h);hwl.style.transform=`scaleY(${p})`;
    hwi.forEach((li,k)=>{const q=smooth((p*how.h-hwt[k])/(H*.14));li.style.opacity=`${.22+.78*q}`;li.style.transform=`translate3d(0,${((1-q)*18).toFixed(1)}px,0)`})}
}
let aw0=false,bar=0,dk0:boolean|null=null,cd0:boolean|null=null,lt=0,raf=0;
function header(Y:number){const y=Y+G.hd,h=tel?tel.covers(Y,G.hd):(Y-herB.y)/(UNIT*G.H)>2.4&&herB.y+herB.h>y,on=(h||dsecs.some(s=>s.y<y&&s.y+s.h>y));if(on!==dk0){dk0=on;hd.classList.toggle('dark',on)}
  // le bouton « Réserver » prend un contour blanc sur les fonds sombres, pour rester bien visible partout
  const b=Y+G.V-50,hc=tel?tel.covers(Y,G.V-50):(Y-herB.y)/(UNIT*G.H)>1.5&&herB.y+herB.h>b,c=(hc||dsecs.some(s=>s.y<b&&s.y+s.h>b));if(c!==cd0){cd0=c;cta.classList.toggle('inv',c)}
  // Téléphone : le bouton s'efface tant qu'un texte ou un lien passe dessous ; il se pose au-dessus du bandeau newsletter
  if(tel){const e=Y+G.V-gap-bar,s=e-cta.offsetHeight,a=zones.some(z=>z[0]<e+12&&z[1]>s-12);if(a!==aw0){aw0=a;cta.classList.toggle('away',a)}}}
function frame(n:number){raf=requestAnimationFrame(frame);
  const Y=scrollY,d=Math.min(.05,(n-lt)/1000);lt=n;
  const rb=rib.y<Y+G.V+60&&rib.y+rib.h>Y-60;
  if(rb)ribbon(Y,d);
  if(tel){const b=parseFloat(DOC.style.getPropertyValue('--nlp'))||0;if(b!==bar){bar=b;dirty=true}}
  if(Y!==last||dirty){if(tel)tel.draw(Y);else hero(Y);fx(Y);header(Y);last=Y;dirty=false}
}
measure();raf=requestAnimationFrame(frame);

// Tout ce qui suit s'arrête quand on quitte la page.
const stop=new AbortController(),{signal}=stop,watchers:{disconnect():void}[]=[];
let timer=0,warmTimer=0;
const again=()=>{clearTimeout(timer);timer=window.setTimeout(measure,80)};
// téléphone : la barre d'adresse qui se replie change la hauteur, pas la mise en page ; on ne remesure pas en plein défilement
addEventListener('resize',()=>{if(!tel||DOC.clientWidth!==G.W)again();else{G.V=innerHeight;dirty=true}},{signal});document.fonts.ready.then(again);gi?.addEventListener('load',measure,{signal});
{const o=new ResizeObserver(again);o.observe(document.body);watchers.push(o)}   // une image ou un texte change la hauteur de la page : on remesure une fois

// Téléphone : un swipe ouvre la photo (elle suit le doigt, puis finit de s'ouvrir), puis un swipe par moment, jamais deux.
// Pour sortir de la scène, et partout ailleurs, le défilement reste celui du téléphone.
if(tel){let x0=0,y0=0,from=0,dy=0,goal:number|undefined,to=0,anim=0,mode:''|'step'|'follow'|'free'='';
  const done=()=>{cancelAnimationFrame(anim);goal=undefined;DOC.style.scrollSnapType=''};
  const hold=()=>{cancelAnimationFrame(anim);DOC.style.scrollSnapType='none'};
  const go=(y:number,ms:number)=>{hold();goal=y;const s=scrollY,t0=performance.now();
    const run=(t:number)=>{const k=reduce?1:Math.min(1,Math.max(0,(t-t0)/ms));scrollTo(0,s+(y-s)*(1-(1-k)**3));if(k<1)anim=requestAnimationFrame(run);else done()};anim=requestAnimationFrame(run)};
  const drop=()=>{if(mode==='follow')go(dy>10?to:from,650);mode=''};
  addEventListener('touchstart',e=>{if(e.touches.length>1){drop();mode='free';return}mode='';x0=e.touches[0].clientX;y0=e.touches[0].clientY},{signal,passive:true});
  HERO.addEventListener('touchmove',e=>{const dx=e.touches[0].clientX-x0;dy=y0-e.touches[0].clientY;
    if(!mode){if(!dx&&!dy)return;
      const next=e.cancelable&&Math.abs(dy)>=Math.abs(dx)?tel.step(goal??scrollY,Math.sign(dy)):undefined;
      if(!next){mode='free';if(goal!==undefined)done()}
      else if(next.enter){mode='follow';from=scrollY;to=next.to;goal=undefined;hold()}
      else{mode='step';go(next.to,480)}}
    if(mode==='follow')scrollTo(0,Math.min(to,Math.max(from,from+dy)));
    if(mode!=='free'&&e.cancelable)e.preventDefault()},{signal,passive:false});
  for(const n of ['touchend','touchcancel'])addEventListener(n,drop,{signal,passive:true});
  signal.addEventListener('abort',done)}
// Images : celles du ruban et des moments arrivent après le premier affichage, et sont décodées à l'avance
const wake=(list:HTMLImageElement[])=>Promise.all(list.map(i=>{const {srcset,src}=i.dataset;if(srcset)i.srcset=srcset;if(src)i.src=src;return i.decode().catch(()=>{})}));
// (photos des moments : dessinées une première fois de façon invisible, pour que la carte graphique les ait prêtes avant le défilement)
const onLoad=async()=>{measure();await wake(qa('#gf,.bg0,.bgm') as HTMLImageElement[]);if(signal.aborted||tel)return;warm=true;dirty=true;warmTimer=window.setTimeout(()=>{warm=false;dirty=true},900)};
if(document.readyState==='complete')onLoad();else addEventListener('load',onLoad,{signal,once:true});
// Photos plus bas : chargées en différé, décodées avant d'entrer à l'écran
{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){const i=e.target as HTMLImageElement;o.unobserve(i);i.loading='eager';i.decode().catch(()=>{})}}),{rootMargin:'1600px'});qa('img[loading=lazy]').forEach(i=>o.observe(i));watchers.push(o)}
{const o=new IntersectionObserver(e=>{if(e[0].isIntersecting){wake(qa('.rb img') as HTMLImageElement[]);o.disconnect()}},{rootMargin:'1800px'});o.observe(rbs);watchers.push(o)}
// Apparition douce des sections
{const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('on');o.unobserve(e.target)}}),{threshold:.08});qa('.rv,.clipin').forEach(el=>o.observe(el));watchers.push(o)}

return()=>{cancelAnimationFrame(raf);stop.abort();clearTimeout(timer);clearTimeout(warmTimer);watchers.forEach(o=>o.disconnect())};
}
