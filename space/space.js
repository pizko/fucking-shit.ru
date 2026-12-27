(()=>{
const $=s=>document.querySelector(s),root=document.documentElement
const hq=location.search.includes('hq')
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),lerp=(a,b,t)=>a+(b-a)*t
const ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}

/* ---------- небо: звёзды и туманность из «Сингулярности», Земля из AETHER ---------- */
const FS=`precision highp float;
uniform vec2 R,uM;uniform float T,uS,uV,uFar,uZoom,uGal,uGs,uWarp,uDim,uTilt,uRot,uTex;uniform vec3 uE;uniform sampler2D dayT,nightT;
float hash(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p),u=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),u.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),u.x),u.y);}
float fbm(vec2 p){float v=0.,a=.5;mat2 m=mat2(1.6,1.2,-1.2,1.6);for(int i=0;i<4;i++){v+=a*noise(p);p=m*p;a*=.5;}return v;}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
vec3 stars(vec2 p,float sc,float th,float st){
 vec2 g=p*sc;g.y/=st;vec2 id=floor(g),f=fract(g)-.5;float h=hash(id);if(h<th)return vec3(0.);
 vec2 q=f-(vec2(hash(id+3.1),hash(id+7.7))-.5)*.6;q.y*=st;
 float s=smoothstep(.07*(.4+h),0.,length(q))*(.75+.25*sin(T*(.6+h*1.4)+h*40.));
 return mix(vec3(.65,.78,1.),vec3(1.,.93,.75),hash(id+1.3))*s*(h-th)/(1.-th)*2.6;}
vec3 mini(vec2 uv){vec3 c=vec3(0.);
 for(int i=0;i<16;i++){float k=float(i);vec2 h=vec2(hash(vec2(k,1.7)),hash(vec2(k,9.2)))-.5;if(i==0)h=vec2(0.);
  float sz=(.012+.03*hash(vec2(k,4.4)))*uZoom;vec2 d=(uv-h*vec2(2.1,1.15)*uZoom)*rot(k*1.9);d.y/=.25+.5*hash(vec2(k,6.));
  float r=length(d)/sz,a=atan(d.y,d.x);float arm=.55+.45*cos(2.*a+4.*log(r+.12));
  c+=(mix(vec3(1.,.82,.6),vec3(.5,.7,1.),clamp(r*.6,0.,1.))*exp(-r*1.5)*arm+vec3(1.,.9,.75)*exp(-r*7.))*.9;}
 return c;}
vec3 galaxy(vec2 uv){vec2 d=uv*rot(.45)/uGs;d.y/=.48;float r=length(d),a=atan(d.y,d.x)+T*.05;
 float n=fbm(d*7.*rot(r*3.)+3.),arm=pow(.5+.5*cos(2.*a+7.5*log(r+.06)),1.8);
 float dens=exp(-r*3.1)*(.16+1.5*arm*(.25+n));
 vec3 c=mix(vec3(1.,.74,.48),vec3(.42,.63,1.),smoothstep(.02,.42,r))*dens*1.5;
 c+=vec3(1.,.86,.64)*exp(-r*13.)*1.7;
 c+=vec3(1.,.42,.5)*pow(arm,4.)*smoothstep(.62,.8,noise(d*34.))*exp(-r*3.)*.5;
 vec2 g=d*110.;c+=step(.93,hash(floor(g)))*smoothstep(.4,.0,length(fract(g)-.5))*exp(-r*2.6)*(.3+arm)*1.2;
 return c;}
void main(){
 vec2 uv=(gl_FragCoord.xy-.5*R)/R.y;vec3 col=vec3(0.);float st=1.+clamp(abs(uV),0.,1.)*7.;
 vec2 q=uv*1.3+uM*.03+vec2(0.,uS*1.2);float w=fbm(q+T*.014),n=fbm(q+vec2(w*2.2,w)+vec2(T*.01,0.));
 col+=mix(vec3(.05,.16,.34),vec3(.34,.2,.16),smoothstep(.3,.8,w))*pow(n,2.6)*1.5;
 col+=stars(uv+uM*.008+vec2(0.,uS*.25),70.,.8,st)*.6;
 col+=stars(uv+uM*.02+vec2(0.,uS*.55),34.,.88,st)*.85;
 col+=stars(uv+uM*.045+vec2(0.,uS*1.1),15.,.94,st);
 if(uFar>.01)col+=mini(uv)*uFar;
 if(uGal>.01)col+=galaxy(uv)*uGal;
 if(uWarp>.01){float a=atan(uv.y,uv.x),r=length(uv);for(int i=0;i<3;i++){float k=float(i),c=floor(a*(38.+k*17.)),h=hash(vec2(c,k));
  float z=fract(h*7.+T*(.7+h)-.35*log(r+.02));col+=mix(vec3(.6,.78,1.),vec3(1.,.9,.7),h)*smoothstep(.86,1.,z)*step(.55,h)*smoothstep(.04,.5,r)*uWarp*.8;}}
 vec3 L=normalize(vec3(.4,.76,mix(.35,-.62,smoothstep(.3,.72,uE.z))));vec2 d=(uv-uE.xy)/uE.z;float r=length(d),px=1.5/(R.y*uE.z);
 if(uE.z>.001){
  float lim=smoothstep(-.55,.75,dot(d/max(r,.001),L.xy));
  if(r<1.+px){vec3 N=vec3(d,sqrt(max(0.,1.-r*r)));float c=cos(uTilt),s=sin(uTilt);
   vec3 P=vec3(N.x,N.y*c+N.z*s,-N.y*s+N.z*c);
   vec2 t=vec2(fract((atan(P.x,P.z)+uRot)/6.28318+.5),.5-asin(clamp(P.y,-1.,1.))/3.14159);
   t+=(vec2(noise(t*vec2(520.,260.)),noise(t*vec2(520.,260.)+9.))-.5)*.0022+(vec2(noise(t*vec2(1500.,750.)),noise(t*vec2(1500.,750.)+5.))-.5)*.0011;
   float grit=.82+.36*fbm(t*vec2(900.,450.));
   float df=dot(N,L),lit=smoothstep(-.18,.4,df),rim=1.-N.z;
   vec3 e=mix(vec3(.05,.1,.2),texture2D(dayT,t).rgb*grit,uTex)*(pow(clamp(df*1.2+.08,0.,1.),.8))*1.25;
   vec3 ni=texture2D(nightT,t).rgb*uTex;e+=ni*ni*3.4*(.55+.9*noise(t*vec2(2600.,1300.)))*(1.-smoothstep(-.12,.12,df));
   e+=vec3(.33,.58,1.)*(pow(rim,3.)*.85+pow(rim,9.)*.8)*lit;
   e+=vec3(1.,.42,.16)*exp(-df*df/.012)*pow(rim,3.)*.5;
   col=mix(col,e,smoothstep(1.+px,1.-px,r));}
  if(r>1.-px){float o=max(r-1.,0.);col+=vec3(.36,.62,1.)*(exp(-o*44.)*.75+exp(-o*11.)*.2)*lim*step(1.,r+px);}
  vec2 sp=uE.xy+normalize(L.xy)*uE.z;vec2 z=uv-sp;float sun=smoothstep(.25,.7,uE.z);
  col+=sun*vec3(1.,.86,.66)*(exp(-dot(z,z)*1500.)*1.3+.0035/(dot(z,z)*6.+.012)*exp(-dot(z,z)*5.));
 }
 col*=1.-uDim;col+=(hash(gl_FragCoord.xy+fract(T*.37)*91.)-.5)*.022;
 gl_FragColor=vec4(1.-exp(-col*1.3),1.);}`
const cv=$('#sky'),names='R uM T uS uV uFar uZoom uGal uGs uWarp uDim uTilt uRot uTex uE dayT nightT'.split(' ')
let gl,U={},quality=.85,texK=0,loaded=0
function setup(){
 gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'})
 if(!gl)return
 const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o}
 const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}'));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(p);gl.useProgram(p)
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
 const a=gl.getAttribLocation(p,'p');gl.enableVertexAttribArray(a);gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0)
 names.forEach(n=>U[n]=gl.getUniformLocation(p,n));gl.uniform1i(U.dayT,0);gl.uniform1i(U.nightT,1)
 ;['day','night'].forEach((n,i)=>{
  const tx=gl.createTexture(),put=src=>{gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,tx)
   src?gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src):gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,1,1,0,gl.RGB,gl.UNSIGNED_BYTE,new Uint8Array(3))
   gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)}
  put();const im=new Image();im.onload=()=>{put(im);loaded++;wake()};im.src='earth-'+n+'.webp'})
}
try{setup()}catch(e){console.warn(e.message);gl=null}
cv.addEventListener('webglcontextlost',()=>{gl=null;cv.style.visibility='hidden'})
let W,H
function size(){W=innerWidth;H=innerHeight;const k=quality*Math.min(devicePixelRatio||1,1.5);cv.width=Math.max(2,W*k|0);cv.height=Math.max(2,H*k|0);if(gl)gl.viewport(0,0,cv.width,cv.height);measure();wake()}

/* ---------- камера ---------- */
const tall=()=>H>W
const cams={
 hero:()=>tall()?{x:.1,y:-.93,r:.78,dim:0,tilt:-.42}:{x:.36,y:-1.16,r:1.12,dim:0,tilt:-.42},
 works:()=>tall()?{x:.2,y:.36,r:.05,dim:.45,tilt:.25}:{x:.72,y:.3,r:.075,dim:.4,tilt:.25},
 far:()=>tall()?{x:-.1,y:.62,r:.24,dim:.35,tilt:.25}:{x:-.62,y:.5,r:.34,dim:.3,tilt:.25},
 contact:()=>tall()?{x:.12,y:-.86,r:.74,dim:.1,tilt:-.42}:{x:.5,y:-.74,r:.88,dim:.1,tilt:-.3}}
let marks=[],docks=[]
function measure(){
 const y=scrollY
 marks=[...document.querySelectorAll('[data-cam]')].map(e=>({k:e.dataset.cam,y:e.getBoundingClientRect().top+y}))
 docks=[...document.querySelectorAll('[data-dock]')].map(e=>{const r=e.getBoundingClientRect();return{x:r.left,y:r.top+y}})
}
function camera(){
 const y=scrollY+H*.3;let i=0;while(i<marks.length-1&&marks[i+1].y<y)i++
 const a=cams[marks[i].k](),n=marks[i+1];if(!n)return a
 const b=cams[n.k](),k=ss(n.y-H*.9,n.y,y),o={};for(const p in a)o[p]=lerp(a[p],b[p],k)
 // размер меняем в логарифме, чтобы улетать ровно
 o.r=Math.exp(lerp(Math.log(a.r),Math.log(b.r),k));return o
}

/* ---------- вступление ---------- */
const lines=[...document.querySelectorAll('#intro p')],END=11.4
let introT=root.classList.contains('intro')?0:-1
function finish(){
 if(introT<0)return
 introT=-1;blend=introCam;blendT=0;root.classList.remove('intro');try{sessionStorage.seenIntro=1}catch{}
}
let blend=null,blendT=1,introCam=null
$('#skipIntro').onclick=finish
for(const e of['wheel','touchmove','keydown'])addEventListener(e,ev=>{if(introT>=0&&!(e==='keydown'&&['Tab','Enter',' ','Shift'].includes(ev.key)))finish()},{passive:true})
setTimeout(finish,16000)
function introFrame(t){
 const cut=[0,2.8,5.7,8.4,END];lines.forEach((l,i)=>l.classList.toggle('on',t>cut[i]+.25&&t<cut[i+1]-.45))
 const h=cams.hero(),g=ss(2.2,3.2,t)*(1-ss(5,5.7,t)),e=ss(5.4,8.4,t),f=ss(8.4,END,t)
 const mid=tall()?.17:.25,r=Math.exp(lerp(Math.log(.004),Math.log(mid),e))
 return{far:1-ss(2.3,3,t),zoom:.7*Math.exp(t*t*.36),gal:g,gs:.16*Math.exp(ss(2.2,5.8,t)*3.1),warp:ss(4.7,5.3,t)*(1-ss(5.6,6.3,t)),
  x:lerp(0,h.x,f),y:lerp(.13*e,h.y,f),r:t<5.4?0:Math.exp(lerp(Math.log(r),Math.log(h.r),f)),dim:0,tilt:lerp(.3,h.tilt,f)}
}

/* ---------- корабль ---------- */
const ship=$('#ship'),flame=$('.flame');let sx=null,sy=0,vx=0,vy=0
function flyTo(){
 const f=scrollY+H*.52;let i=0;while(i<docks.length-1&&docks[i+1].y<f)i++
 const a=docks[i],b=docks[i+1]||a,k=b===a?0:ss(.25,.95,(f-a.y)/(b.y-a.y))
 return[lerp(a.x,b.x,k),clamp(lerp(a.y,b.y,k)-scrollY,H*.16,H*.8)]
}
function moveShip(t,dt){
 if(!docks.length)return
 let[tx,ty]=flyTo();const w=ship.offsetWidth
 tx=clamp(tx,w*.55,W-w*.55)
 if(!calm){tx+=Math.sin(t*.5)*w*.09;ty+=Math.sin(t*.8)*9}
 if(sx===null||calm){sx=tx;sy=ty}
 const k=1-Math.exp(-dt*4.2),ox=sx,oy=sy;sx+=(tx-sx)*k;sy+=(ty-sy)*k
 vx=lerp(vx,(sx-ox)/dt,.15);vy=lerp(vy,(sy-oy)/dt,.15)
 ship.style.transform=`translate(${sx-w/2}px,${sy-w*.24}px) rotate(${clamp(vx*.045,-24,24)+Math.sin(t*.6)*(calm?0:3)}deg)`
 flame.style.setProperty('--f',calm?.5:.4+clamp(Math.hypot(vx,vy)/420)*1.5+Math.random()*.16)
}

/* ---------- кадр ---------- */
let last=0,vel=0,ly=scrollY,mx=0,my=0,tmx=0,tmy=0,queued=false,slow=0,frames=0
addEventListener('pointermove',e=>{tmx=e.clientX/W*2-1;tmy=1-e.clientY/H*2},{passive:true})
function wake(){if(!queued&&!document.hidden){queued=true;requestAnimationFrame(frame)}}
function frame(now){
 queued=false
 const raw=(now-last)/1000,dt=clamp(raw,.001,.05),t=now/1000;last=now
 vel=lerp(vel,clamp(Math.abs(scrollY-ly)/dt/3200),.14);ly=scrollY
 mx+=(tmx-mx)*.05;my+=(tmy-my)*.05
 if(loaded===2)texK=Math.min(1,texK+dt*1.6)
 let c
 if(introT>=0){introT+=dt;c=introCam=introFrame(introT);if(introT>END)finish()}
 else{c=camera();if(blend){blendT=Math.min(1,blendT+dt/1.1);const k=ss(0,1,blendT),b=blend;c={...c,x:lerp(b.x,c.x,k),y:lerp(b.y,c.y,k),r:lerp(b.r,c.r,k),dim:lerp(b.dim,c.dim,k),tilt:lerp(b.tilt,c.tilt,k),far:b.far*(1-k),zoom:b.zoom,gal:b.gal*(1-k),gs:b.gs,warp:b.warp*(1-k)};if(blendT===1)blend=null}moveShip(t,dt)}
 if(gl){
  const T=calm?12:t%3000
  gl.uniform2f(U.R,cv.width,cv.height);gl.uniform2f(U.uM,mx,my);gl.uniform1f(U.T,T);gl.uniform1f(U.uS,-scrollY/H*.18);gl.uniform1f(U.uV,calm?0:vel)
  gl.uniform1f(U.uFar,c.far||0);gl.uniform1f(U.uZoom,c.zoom||1);gl.uniform1f(U.uGal,c.gal||0);gl.uniform1f(U.uGs,c.gs||1);gl.uniform1f(U.uWarp,c.warp||0)
  gl.uniform1f(U.uDim,c.dim);gl.uniform1f(U.uTilt,c.tilt);gl.uniform1f(U.uRot,.62-T*.0035);gl.uniform1f(U.uTex,texK);gl.uniform3f(U.uE,c.x,c.y,c.r)
  gl.drawArrays(gl.TRIANGLES,0,3)
 }
 // слабой видеокарте рисуем в меньшем разрешении
 if(raw<.4&&++frames>20){slow=lerp(slow,raw,.06);if(!hq&&frames>70&&slow>.03&&quality>.4){quality*=.72;frames=0;slow=0;size()}}
 if(!calm)wake();else if(texK<1&&loaded===2)wake()
}
addEventListener('resize',size);addEventListener('load',()=>{measure();wake()});document.fonts?.ready.then(measure)
new ResizeObserver(measure).observe(document.body)
document.addEventListener('visibilitychange',()=>{last=performance.now();wake()})
addEventListener('scroll',()=>calm&&wake(),{passive:true})
size()

/* ---------- мелочи ---------- */
$('#copy').onclick=async()=>{
 const d=$('#draft');let ok=true
 try{await navigator.clipboard.writeText(d.value)}catch{d.select();ok=false}
 $('#copied').textContent=ok?'Скопировано. Осталось отправить нам.':'Текст выделен: нажмите Ctrl+C.'
}
$('#style90').onclick=e=>{
 if(calm||e.ctrlKey||e.metaKey||e.shiftKey)return
 e.preventDefault();root.classList.add('glitch');setTimeout(()=>location.href=e.target.href,650)
}
addEventListener('pageshow',()=>root.classList.remove('glitch'))
window.__intro=t=>{introT=t}
})()
