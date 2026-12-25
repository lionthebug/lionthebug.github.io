/* Atmosphere and perspective: local, decorative animations only. */
(() => {
  "use strict";
  const root = document.documentElement;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const small = matchMedia("(max-width: 770px)");
  const canvas = document.getElementById("matrix-rain");
  const foreground = document.getElementById("matrix-foreground");
  const toggle = document.getElementById("rain-toggle");
  const label = document.getElementById("rain-label");
  const ctx = canvas.getContext("2d", {alpha:true});
  const fctx = foreground.getContext("2d", {alpha:true});
  const glyphs = "01ABCDEF<>[]{}#$%&+=:;アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワン";
  const random = (a,b)=>a+Math.random()*(b-a);
  const clamp = (x)=>Math.max(0,Math.min(1,x));
  const easing = x=>x*x*(3-2*x);
  let paused = true;
  try { const saved=localStorage.getItem("lion-rain-paused"); if(saved!==null)paused=saved==="true"; } catch {}
  let cols=[],w=0,h=0,ratio=1,rainFrame=0,last=0,heroAlpha=0,lastScroll=0;
  function resetRain(){
    w=innerWidth; h=innerHeight; ratio=Math.min(devicePixelRatio||1,1);
    for (const c of [canvas,foreground]) { c.width=Math.ceil(w*ratio); c.height=Math.ceil(h*ratio); }
    cols=[];
    if(!ctx)return;
    for(let layer=0;layer<(small.matches?1:2);layer++){
      const size=layer===0?12:18, step=layer===0?22:40;
      for(let x=random(0,step);x<w;x+=step){
        cols.push({x:x+random(-4,4), y:random(-h,h), size, len:Math.floor(random(layer===0?12:14,layer===0?23:29)), speed:random(layer===0?42:65,layer===0?102:165), layer, phase:Math.floor(random(0,1000)), strength:random(.62,1)});
      }
    }
    if(!paused&&!reduced.matches)drawRain(0,true);
  }
  function drawRain(dt,staticFrame=false){
    if(!ctx)return;
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.textAlign="center";ctx.textBaseline="middle";
    const time=Math.floor(performance.now()/155);
    for (const c of cols){
      if(!staticFrame)c.y+=c.speed*dt;
      if(c.y-c.len*c.size>h+40){c.y=random(-h*.45,-25);c.speed=random(45,150);c.phase+=19;}
      ctx.font=(c.layer?"500 ":"400 ")+c.size+"px ui-monospace, monospace";
      for(let i=c.len-1;i>=0;i--){
        const y=c.y-i*c.size;
        if(y < -20||y>h+20)continue;
        const tail=1-i/c.len;
        ctx.globalAlpha=c.strength*(i===0?(c.layer?.95:.57):(c.layer?.56:.33)*tail**1.5);
        ctx.fillStyle=i===0?"#caffbd":i<3?"#70ff93":"#2dec60";
        const ix=Math.abs((c.phase+i*23+Math.floor(c.y/c.size)*7+(i<2?time:Math.floor(time/9)))%glyphs.length);
        ctx.fillText(glyphs[ix],c.x,y);
      }
    }
    ctx.globalAlpha=1;
    // Foreground canvas is hidden by design; avoid copying full-screen frames.
  }
  function rainLoop(now){
    rainFrame=0;
    if(paused||reduced.matches||document.hidden)return;
    if(!last||now-last>=(now-lastScroll<160?100:50)){
      drawRain(last?Math.min(.12,(now-last)/1000):.04);
      last=now;
    }
    rainFrame=requestAnimationFrame(rainLoop);
  }
  function updateRain(){
    if(rainFrame)cancelAnimationFrame(rainFrame);
    rainFrame=0;last=0;
    root.classList.toggle("rain-paused",paused||reduced.matches);
    root.classList.toggle("cinema-motion",!paused&&!reduced.matches);
    toggle.setAttribute("aria-pressed",String(paused||reduced.matches));
    label.textContent=paused||reduced.matches?"Resume effects":"Pause effects";
    toggle.title=paused||reduced.matches?"Resume ambient effects":"Pause ambient effects";
    toggle.setAttribute("aria-label",toggle.title);
    toggle.disabled=reduced.matches;
    if(reduced.matches){label.textContent="Effects paused";toggle.title="Effects paused by reduced-motion preference";toggle.setAttribute("aria-label",toggle.title);}
    else if(!paused&&!document.hidden)rainFrame=requestAnimationFrame(rainLoop);
    if(paused||reduced.matches)ctx?.clearRect(0,0,w,h);
  }
  toggle.addEventListener("click",()=>{
    paused=!paused;try{localStorage.setItem("lion-rain-paused",String(paused));}catch{}configure();
  });
  document.addEventListener("visibilitychange",updateRain);
  if(ctx)resetRain();
  updateRain();

  // The distance from the viewport is the camera progress. Elements settle
  // at their natural layout positions, so text and controls remain stable.
  const selectors=[
    ".hero-stats .stat",".section-heading",".gold-card",".achievement-card",
    ".vault-controls",".vault-meta",".credential-card",".vault-bottom",
    ".about-copy",".profile-terminal",".globe-panel",".skill-panel",".skill-row",".project-card",
    ".shell-left",".shell-window",".contact-card",".footer-inner"
  ].join(",");
  const sections=[...document.querySelectorAll("main > section.section")];
  const navLinks=[...document.querySelectorAll('nav a[href^="#"]')];
  const items=new Map();
  let queued=false,prev=0,dirty=true;
  const measureTop=el=>{
    let y=0;for(let n=el;n;n=n.offsetParent)y+=n.offsetTop;return y;
  };
  function scan(){
    for(const el of items.keys())if(!el.isConnected)items.delete(el);
    document.querySelectorAll(selectors).forEach(el=>{
      if(items.has(el))return;
      const parent=el.parentElement,index=Array.from(parent.children).indexOf(el);
      const side=el.matches(".section-heading,.vault-controls,.vault-meta,.vault-bottom,.contact-card,.footer-inner")?0:index%3-1;
      el.classList.add("cine-depth","revealed");
      el.style.setProperty("--cine-side",String(side));
      items.set(el,{p:0,target:0,top:0,height:0,side,settled:false});
    });
    document.querySelectorAll("[data-reveal]").forEach(el=>el.classList.add("revealed"));
    dirty=true;schedule();
  }
  function measure(){
    for(const [el,state] of items){state.top=measureTop(el);state.height=el.offsetHeight;}
    dirty=false;
  }
  function updateAmbient(){
    const vh=innerHeight,scroll=scrollY,focusLine=vh*.38;
    const hero=document.querySelector(".hero-story").getBoundingClientRect();
    heroAlpha=clamp(hero.bottom/(vh*.75));
    // Batch reads before writes to avoid repeated layout during scroll.
    const bounds=sections.map(sec=>({sec,b:sec.getBoundingClientRect()}));
    let nearest=null,nearestDist=Infinity;
    for(const {sec,b} of bounds){
      if(!paused&&!reduced.matches&&b.bottom>=-vh&&b.top<=vh*2){
        const progress=clamp((vh-b.top)/(vh+b.height));
        const entrance=easing(clamp((vh-b.top)/(vh*.58)));
        const exit=easing(clamp((b.bottom-vh*.05)/(vh*.52)));
        sec.style.setProperty("--chapter-progress",progress.toFixed(3));
        sec.style.setProperty("--chapter-focus",Math.min(entrance,exit).toFixed(3));
        sec.style.setProperty("--chapter-entry",entrance.toFixed(3));
      }
      const distance=b.top<=focusLine&&b.bottom>=focusLine?0:Math.min(Math.abs(b.top-focusLine),Math.abs(b.bottom-focusLine));
      if(distance<nearestDist){nearest=sec;nearestDist=distance;}
    }
    for(const a of navLinks){
      const active=heroAlpha<.4&&nearest&&a.hash==="#"+nearest.id;
      if(active&&!a.hasAttribute("aria-current"))a.setAttribute("aria-current","location");
      else if(!active&&a.hasAttribute("aria-current"))a.removeAttribute("aria-current");
    }
  }
  function frame(now){
    queued=false;
    if(paused||reduced.matches){updateAmbient();prev=0;return;}
    if(dirty)measure();
    updateAmbient();
    const scroll=scrollY,vh=innerHeight,atBottom=scroll+vh>=document.documentElement.scrollHeight-12,dt=prev?Math.min(50,now-prev):16;
    prev=now;
    let active=false;
    for(const [el,s] of items){
      const rel=s.top-scroll;
      if(rel>vh+180&&!s.settled&&s.p===0)continue;
      if(s.settled){
        // Re-entering from below the fold replays the camera reveal.
        if(rel>vh+180){s.settled=false;s.p=0;el.classList.remove("cine-settled");el.style.setProperty("--cine-progress","0");}
        else continue;
      }
      const distance=Math.min(vh*.42,Math.max(150,180+s.height*.30));
      s.target=clamp((vh-rel-8-Math.abs(s.side)*13)/distance);
      // If scrolling directly to an anchor or tabbing, never hide its content.
      if(rel<110||el.matches(":focus-within")||(atBottom&&rel<vh))s.target=1;
      s.p+=(s.target-s.p)*(1-Math.exp(-dt/90));
      if(Math.abs(s.target-s.p)<.006)s.p=s.target;
      const eased=easing(s.p);
      el.style.setProperty("--cine-progress",eased.toFixed(4));
      if(s.p>=.999&&s.target===1){s.settled=true;el.classList.add("cine-settled");}
      else if(Math.abs(s.target-s.p)>.006)active=true;
    }
    if(active)schedule();else prev=0;
  }
  function schedule(){if(!queued){queued=true;requestAnimationFrame(frame);}}
  function configure(){
    root.classList.toggle("cinema-motion",!paused&&!reduced.matches);
    if(reduced.matches)document.querySelectorAll(".cine-depth").forEach(el=>el.classList.add("cine-settled"));
    else {
      for(const [el,s] of items){
        if(s.settled)continue;
        el.classList.remove("cine-settled");
      }
    }
    dirty=true;schedule();updateRain();
  }
  window.addEventListener("scroll",()=>{lastScroll=performance.now();schedule();},{passive:true});
  window.addEventListener("resize",()=>{resetRain();dirty=true;schedule();},{passive:true});
  reduced.addEventListener?.("change",configure);
  document.addEventListener("focusin",schedule);
  if("ResizeObserver" in window){
    const resize=new ResizeObserver(()=>{dirty=true;schedule();});
    resize.observe(document.querySelector("main"));
    resize.observe(document.getElementById("credential-grid"));
  }
  const mutation=new MutationObserver(scan);
  mutation.observe(document.getElementById("credential-grid"),{childList:true});
  document.fonts?.ready.then(()=>{dirty=true;schedule();});
  scan();configure();
})();
