/* A tiny realtime 3D camera and emissive point-sprite field.
   Decorative visuals only: no requests, no dependency downloads. */
(() => {
  "use strict";
  const root = document.documentElement;
  const motion = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 770px)");
  let canvas = document.getElementById("cinematic-particles");
  const stage = document.querySelector(".cinematic-atmosphere");
  const hero=document.querySelector(".hero-scene"),story=document.querySelector(".hero-story");
  if (!canvas || !stage) return;
  let raf=0,last=0,t=0,renderedAt=0,scrollCam=scrollY,target=scrollY,bank=0,px=0,py=0,tx=0,ty=0,lastScroll=-Infinity;
  let w=innerWidth,h=innerHeight,dpr=1,engine=null,pointerX=0,pointerY=0,oldScroll=scrollY;
  const range=(a,b)=>a+Math.random()*(b-a);
  const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
  const depth=42;
  // Real world-space particles distributed in a deep volume. The same data is
  // used by the GPU renderer and by an equivalent 2D perspective fallback.
  const points=[];
  for (let i=0;i<(small.matches?150:240);i++){
    const side=i%2===0?-1:1;
    points.push([side*range(1.4,18),range(-11,11),range(0,depth),range(0,6.283),(i%13===0?range(2.65,4.1):range(.85,2.4)),Math.random()]);
  }
  const vertex=`
    precision highp float;
    attribute vec3 a_position;
    attribute vec3 a_style;
    uniform vec2 u_resolution;
    uniform vec2 u_pointer;
    uniform float u_travel;
    uniform float u_time;
    uniform float u_roll;
    uniform float u_dpr;
    uniform float u_burst;
    varying float v_alpha;
    varying float v_hue;
    varying float v_soft;
    void main(){
      float z=mod(a_position.z-u_travel+84.0,42.0)+1.6;
      float drift=u_time*.22+a_style.x;
      vec2 p=a_position.xy+vec2(sin(drift)*.35,cos(drift*.73)*.36+u_time*.018);
      p.y=mod(p.y+11.0,22.0)-11.0;
      p-=u_pointer*vec2(1.9,1.4);
      p.x+=sin(u_travel*.14959965)*1.35;
      p.y+=cos(u_travel*.14959965)*.55;
      float c=cos(u_roll),s=sin(u_roll);
      p=mat2(c,-s,s,c)*p;
      vec2 aspect=vec2(u_resolution.x/u_resolution.y,1.);
      vec2 ndc=p*2.05/(aspect*z);
      gl_Position=vec4(ndc,0.,1.);
      float nearFade=smoothstep(1.6,4.0,z);
      float farFade=1.-smoothstep(17.,43.6,z);
      float blink=.72+.28*sin(u_time*.85+a_style.x*4.);
      float edge=clamp(abs(ndc.x)*1.3+.32,.42,1.);
      v_alpha=(.30+farFade*.78)*nearFade*blink*edge*(1.+u_burst*.65);
      v_hue=a_style.z;
      v_soft=1.-smoothstep(3.0,12.0,z);
      float size=a_style.y*175./z;
      gl_PointSize=clamp(size,4.0,84.0)*u_dpr;
    }`;
  const fragment=`
    precision mediump float;
    varying float v_alpha;
    varying float v_hue;
    varying float v_soft;
    void main(){
      vec2 p=(gl_PointCoord-.5)*2.;
      float r2=dot(p,p);
      if(r2>1.)discard;
      float halo=exp(-r2*4.5)*.44;
      float core=exp(-r2*(19.+26.*v_soft));
      float bright=exp(-r2*104.);
      float edge=1.-smoothstep(.65,1.,r2);
      vec3 green=vec3(.22,1.,.40);
      vec3 teal=vec3(.20,.95,.76);
      vec3 gold=vec3(1.,.80,.33);
      vec3 col=mix(green,teal,smoothstep(.28,.83,v_hue));
      col=mix(col,gold,smoothstep(.93,1.,v_hue));
      col=mix(col,vec3(.90,1.,.87),bright*.85);
      float a=(halo+core*.63+bright*.34)*v_alpha*edge;
      gl_FragColor=vec4(col,clamp(a,0.,1.));
    }`;
  function gpu(){
    let gl;
    try {gl=canvas.getContext("webgl",{alpha:true,antialias:false,premultipliedAlpha:false,depth:false,stencil:false,powerPreference:"low-power"});}catch{}
    if(!gl)return null;
    const compile=(type,src)=>{
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)){gl.deleteShader(sh);return null;}return sh;
    };
    const vs=compile(gl.VERTEX_SHADER,vertex),fs=compile(gl.FRAGMENT_SHADER,fragment);
    if(!vs||!fs)return null;
    const program=gl.createProgram();gl.attachShader(program,vs);gl.attachShader(program,fs);gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return null;
    gl.useProgram(program);
    const buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(points.flat()),gl.STATIC_DRAW);
    for(const [name,offset] of [["a_position",0],["a_style",12]]){
      const loc=gl.getAttribLocation(program,name);gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,3,gl.FLOAT,false,24,offset);
    }
    const u={};["resolution","pointer","travel","time","roll","dpr","burst"].forEach(k=>u[k]=gl.getUniformLocation(program,"u_"+k));
    gl.enable(gl.BLEND);
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0,0,0,0);
    canvas.dataset.renderer="webgl";
    return {
      resize(){gl.viewport(0,0,canvas.width,canvas.height);},
      render(cam){
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(u.resolution,w,h);
        gl.uniform2f(u.pointer,cam.x,cam.y);
        gl.uniform1f(u.travel,cam.travel);gl.uniform1f(u.time,cam.time);gl.uniform1f(u.roll,cam.roll);gl.uniform1f(u.dpr,dpr);gl.uniform1f(u.burst,cam.burst);
        gl.drawArrays(gl.POINTS,0,small.matches?128:points.length);
      },
      clear(){gl.clear(gl.COLOR_BUFFER_BIT);}
    };
  }
  function cpu(){
    // A software fallback uses the same perspective projection and cached
    // emissive sprites, avoiding per-frame gradients and shadow filters.
    const newCanvas=canvas.cloneNode(false);canvas.replaceWith(newCanvas);canvas=newCanvas;
    const ctx=canvas.getContext("2d",{alpha:true});if(!ctx)return null;
    canvas.dataset.renderer="canvas2d";
    const sprite=(rgb)=>{
      const c=document.createElement("canvas");c.width=c.height=80;
      const x=c.getContext("2d"),g=x.createRadialGradient(40,40,0,40,40,40);
      g.addColorStop(0,"rgba(235,255,228,1)");
      g.addColorStop(.10,"rgba("+rgb+",.98)");g.addColorStop(.25,"rgba("+rgb+",.53)");
      g.addColorStop(.58,"rgba("+rgb+",.20)");g.addColorStop(1,"rgba("+rgb+",0)");
      x.fillStyle=g;x.fillRect(0,0,80,80);return c;
    };
    const sprites=[sprite("73,255,114"),sprite("56,250,194"),sprite("255,206,87")];
    return {
      resize(){ctx.setTransform(dpr,0,0,dpr,0,0);},
      render(cam){
        ctx.clearRect(0,0,w,h);ctx.globalCompositeOperation="lighter";
        const cc=Math.cos(cam.roll),ss=Math.sin(cam.roll);
        for(const [x,y,z,phase,size,hue] of points.slice(0,small.matches?112:300)){
          const zz=((z-cam.travel+8400)%depth)+1.6;
          let xx=x+Math.sin(cam.time*.22+phase)*.35-cam.x*1.9+Math.sin(cam.travel*.14959965)*1.35;
          let yy=((y+Math.cos(cam.time*.16+phase)*.36+cam.time*.018+1100)%22)-11-cam.y*1.4+Math.cos(cam.travel*.14959965)*.55;
          const a=xx*cc+yy*ss,b=-xx*ss+yy*cc;
          const sx=w/2+a*h/zz*1.025,sy=h/2-b*h/zz*1.025;
          const r=clamp(size*175/zz,4,84);
          if(sx<-r||sx>w+r||sy<-r||sy>h+r)continue;
          const near=clamp((zz-1.6)/2.4,0,1),far=1-clamp((zz-17)/26.6,0,1);
          ctx.globalAlpha=clamp((.3+.78*far)*near*(.72+.28*Math.sin(cam.time*.85+phase*4))*(1+cam.burst*.65),0,1);
          const image=sprites[hue>.93?2:hue>.45?1:0];
          // Fast camera movement stretches nearby bokeh radially, like
          // exposure through a moving lens. Settled lights keep round cores.
          if(cam.speed>.08&&r>13){
            const trail=1+cam.speed*.85;
            ctx.save();ctx.translate(sx,sy);ctx.rotate(Math.atan2(sy-h/2,sx-w/2));
            ctx.drawImage(image,-r*trail/2,-r/2,r*trail,r);ctx.restore();
          }else ctx.drawImage(image,sx-r/2,sy-r/2,r,r);
        }
        ctx.globalAlpha=1;ctx.globalCompositeOperation="source-over";
      },
      clear(){ctx.clearRect(0,0,w,h);}
    };
  }
  function resize(){
    w=innerWidth;h=innerHeight;dpr=Math.min(devicePixelRatio||1,1);
    canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);engine?.resize();
  }
  function onScroll(){target=scrollY;lastScroll=performance.now();}
  function render(now){
    raf=0;
    if(document.hidden || motion.matches || root.classList.contains("rain-paused")){last=0;return;}
    const interval=now-lastScroll<160?75:(small.matches?50:33);
    if(renderedAt&&now-renderedAt<interval){raf=requestAnimationFrame(render);return;}
    const dt=last?Math.min((now-last)/1000,.12):.016;last=now;t+=dt;
    const f=1-Math.exp(-dt*5.6),pointerF=1-Math.exp(-dt*3.8);
    scrollCam+=(target-scrollCam)*f;
    tx+=(pointerX-tx)*pointerF;ty+=(pointerY-ty)*pointerF;
    px=tx;py=ty;
    const velocity=(scrollCam-oldScroll)/Math.max(dt,.016);oldScroll=scrollCam;
    bank+=(clamp(velocity/30000,-.047,.047)-bank)*(1-Math.exp(-dt*3.8));
    // A subtle luminous flare accompanies the pinned portrait-to-archive shot.
    const p=hero?.style.getPropertyValue("--story-progress");
    const local=Number(p)||0;
    const visible=story.getBoundingClientRect().bottom>0;
    const burst=visible&&root.classList.contains("motion-3d")?Math.exp(-Math.pow((local-.43)/.14,2))*.66:0;
    // Travel changes with scroll, while dust drifts even at rest.
    const cam={x:px,y:py,time:t,travel:((scrollCam/100)%depth+depth)%depth,roll:bank+Math.sin(t*.15)*.012,speed:clamp(Math.abs(velocity)/2300,0,1),burst};
    {
      engine?.render(cam);renderedAt=now;
      const page=clamp(scrollCam/Math.max(1,document.documentElement.scrollHeight-h),0,1);
      stage.style.setProperty("--lens-x",((50+px*10+15*Math.sin(page*6))).toFixed(2)+"%");
      stage.style.setProperty("--lens-y",((43+py*8+12*Math.cos(page*5))).toFixed(2)+"%");
      stage.style.setProperty("--lens-roll",(bank*60).toFixed(2)+"deg");
      stage.style.setProperty("--lens-burst",burst.toFixed(3));
    }
    raf=requestAnimationFrame(render);
  }
  function configure(){
    if(raf)cancelAnimationFrame(raf);raf=0;last=0;renderedAt=0;
    const stop=document.hidden||motion.matches||root.classList.contains("rain-paused");
    if(stop){stage.classList.add("atmosphere-off");engine?.clear();return;}
    stage.classList.remove("atmosphere-off");
    target=scrollY;oldScroll=scrollCam;raf=requestAnimationFrame(render);
  }
  engine=gpu()||cpu();
  if(!engine){stage.hidden=true;return;}
  resize();
  window.addEventListener("scroll",onScroll,{passive:true});
  window.addEventListener("resize",()=>{resize();onScroll();configure();},{passive:true});
  if(matchMedia("(pointer:fine)").matches){
    window.addEventListener("pointermove",e=>{pointerX=(e.clientX/w-.5)*2;pointerY=(e.clientY/h-.5)*2;},{passive:true});
    document.documentElement.addEventListener("pointerleave",()=>{pointerX=pointerY=0;});
  }
  motion.addEventListener?.("change",configure);
  document.addEventListener("visibilitychange",configure);
  let pausedBefore=root.classList.contains("rain-paused");
  new MutationObserver(()=>{const next=root.classList.contains("rain-paused");if(next!==pausedBefore){pausedBefore=next;configure();}}).observe(root,{attributes:true,attributeFilter:["class"]});
  if(canvas.dataset.renderer==="webgl"){
    canvas.addEventListener("webglcontextlost",e=>{e.preventDefault();if(raf)cancelAnimationFrame(raf);raf=0;engine=cpu();if(engine){resize();configure();}});
  }
  configure();
})();
