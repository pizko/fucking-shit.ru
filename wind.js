// Аниме-уровень: ветер в волосах, галстуке и рубашке, дыхание и блик. Рисунок оживает в WebGL.
(()=>{
 const art=document.querySelector('.ani-idle')
 if(off||!art)return
 const canvas=document.createElement('canvas')
 canvas.className='ani-art ani-live';canvas.width=1672;canvas.height=941;canvas.setAttribute('aria-hidden','true')
 const gl=canvas.getContext('webgl',{alpha:false,antialias:false,powerPreference:'low-power'})
 if(!gl)return
 const vs='attribute vec2 p;varying vec2 u;void main(){u=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}'
 const fs=`precision highp float;varying vec2 u;uniform sampler2D s;uniform float t;
 float box(float a,float b,float w,float x){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
 void main(){
  vec2 q=u,d=vec2(0.);
  float gust=.62+.25*sin(t*.9)+.2*sin(t*2.3+1.);
  // небо медленно плывёт
  float sky=(1.-smoothstep(.38,.55,q.y))*(1.-box(.27,.73,.03,q.x));
  d.x+=sky*.0045*sin(t*.45+q.y*9.);
  // дыхание всего корпуса
  float body=exp(-pow((q.x-.49)/.17,2.))*box(.05,.72,.1,q.y);
  d.y+=body*.0032*sin(t*1.7);
  // волосы: корни стоят, концы летят, лицо не трогаем
  vec2 h=(q-vec2(.489,.262))/vec2(.083,.125);float r=length(h);
  float face=smoothstep(.31,.35,q.y)*box(.452,.552,.01,q.x);
  float hair=smoothstep(.3,1.,r)*(1.-smoothstep(1.2,1.65,r))*(1.-face)*(1.-smoothstep(.335,.385,q.y));
  d+=hair*gust*vec2(.0085*sin(t*5.2-q.x*46.+q.y*30.),.0075*sin(t*4.3+q.x*62.));
  d.x-=hair*gust*.004;
  float bang=box(.455,.535,.015,q.x)*box(.25,.325,.02,q.y);
  d.x+=bang*gust*.0026*sin(t*4.6+q.x*70.);
  // галстук: волна бежит от узла к концу
  float mid=.53-smoothstep(.55,.72,q.x)*.135+smoothstep(.73,.8,q.x)*.04;
  float tie=smoothstep(.575,.78,q.x)*(1.-smoothstep(.81,.87,q.x))*(1.-smoothstep(.07,.14,abs(q.y-mid)));
  d.y+=tie*gust*.034*sin(t*6.2-q.x*30.);
  d.x+=tie*gust*.010*sin(t*4.1-q.x*18.);
  // ткань рубашки
  float cloth=box(.35,.46,.02,q.x)*box(.42,.7,.05,q.y)+box(.57,.615,.015,q.x)*box(.52,.6,.03,q.y);
  d+=cloth*gust*vec2(.0024*sin(t*5.6+q.y*48.),.0016*sin(t*4.4+q.x*50.));
  vec3 c=texture2D(s,q+d).rgb;
  // блик в глазу
  vec2 g=(q-vec2(.5285,.355)-vec2(0.,-.0032*sin(t*1.7)*.8))*vec2(1.777,1.);
  float k=pow(max(0.,sin(t*1.15)),6.);
  float ray=exp(-abs(g.x)*220.)*exp(-abs(g.y)*16.)+exp(-abs(g.y)*220.)*exp(-abs(g.x)*13.);
  c+=vec3(1.,.93,.75)*k*(exp(-dot(g,g)*2600.)*.9+ray*.9);
  gl_FragColor=vec4(c,1.);
 }`
 const make=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s}
 let at
 function init(){
  const pr=gl.createProgram();gl.attachShader(pr,make(gl.VERTEX_SHADER,vs));gl.attachShader(pr,make(gl.FRAGMENT_SHADER,fs));gl.linkProgram(pr);gl.useProgram(pr)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW)
  const p=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(p);gl.vertexAttribPointer(p,2,gl.FLOAT,false,0,0)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,art)
  for(const k of[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE)
  for(const k of[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR)
  at=gl.getUniformLocation(pr,'t')
 }
 let frame=-1
 function draw(now){
  requestAnimationFrame(draw)
  if(levels[level].theme!=='anime')return
  const f=Math.floor(now/1000*12)   // 12 кадров в секунду, как в рисованном аниме
  if(f===frame)return
  frame=f;gl.uniform1f(at,f/12%600);gl.drawArrays(gl.TRIANGLES,0,3)
 }
 art.decode().then(()=>{init();art.after(canvas);canvas.addEventListener('webglcontextlost',()=>canvas.remove());requestAnimationFrame(draw)}).catch(e=>console.warn('ветер выключен:',e.message))
})()
