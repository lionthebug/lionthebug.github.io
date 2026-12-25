/* Local cinematic intro and accessible, mouse-only holographic pointer. */
(() => {
  "use strict";
  const root=document.documentElement;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const fine=matchMedia("(hover: hover) and (pointer: fine)");
  const boot=document.getElementById("boot-screen");
  const skip=document.getElementById("boot-skip");
  const replay=document.getElementById("replay-intro");
  const cursor=document.getElementById("holo-cursor");
  const ring=cursor.querySelector(".holo-cursor-ring");
  const dot=cursor.querySelector(".holo-cursor-dot");
  const regions=[...document.querySelectorAll("header,main,footer")];
  let bootFrame=0,bootTimer=0,bootStart=0,bootActive=false,bootClosing=false,focusedBefore=null;
  const introKey="lion-cinematic-welcome-v2";
  function hasSeenIntro(){
    try{if(localStorage.getItem(introKey)==="1")return true;}catch{}
    try{return sessionStorage.getItem(introKey)==="1";}catch{return false;}
  }
  function recordIntro(){
    try{localStorage.setItem(introKey,"1");}catch{}
    try{sessionStorage.setItem(introKey,"1");}catch{}
  }
  function endBoot(immediate=false){
    if(!bootActive)return;
    if(bootFrame)cancelAnimationFrame(bootFrame);bootFrame=0;
    if(bootTimer)clearTimeout(bootTimer);
    boot.style.setProperty("--boot-progress","1");
    recordIntro();bootClosing=true;
    const finalize=()=>{
      root.classList.remove("booting","boot-exiting");
      boot.setAttribute("aria-hidden","true");
      regions.forEach(el=>{el.inert=false;});
      bootActive=false;bootClosing=false;
      if(focusedBefore?.isConnected&&focusedBefore!==document.body&&focusedBefore!==document.documentElement)focusedBefore.focus({preventScroll:true});
      else if(document.activeElement===skip)document.querySelector(".brand")?.focus({preventScroll:true});
    };
    if(immediate||reduced.matches){finalize();return;}
    root.classList.add("boot-exiting");
    bootTimer=setTimeout(finalize,480);
  }
  function bootTick(time){
    if(!bootActive||bootClosing)return;
    const passed=time-bootStart;
    const loaded=document.readyState==="complete";
    const progress=Math.min(loaded?1:.90,passed/1300);
    boot.style.setProperty("--boot-progress",progress.toFixed(3));
    if((loaded&&passed>=1250)||passed>2250){endBoot();return;}
    bootFrame=requestAnimationFrame(bootTick);
  }
  function beginBoot(isReplay=false){
    if(bootActive||reduced.matches)return;
    if(!isReplay&&root.classList.contains("rain-paused")){root.classList.remove("booting");return;}
    focusedBefore=document.activeElement;
    bootActive=true;bootClosing=false;
    boot.setAttribute("aria-hidden","false");
    regions.forEach(el=>{el.inert=true;});
    root.classList.remove("boot-exiting");
    root.classList.add("booting");
    boot.style.setProperty("--boot-progress","0");
    bootStart=performance.now();
    if(isReplay){skip.focus({preventScroll:true});}
    bootFrame=requestAnimationFrame(bootTick);
  }
  skip.addEventListener("click",()=>endBoot(true));
  document.addEventListener("keydown",e=>{
    if(bootActive&&e.key==="Escape"){e.preventDefault();endBoot(true);}
    else if(bootActive&&e.key==="Tab"){e.preventDefault();skip.focus();}
  });
  replay.addEventListener("click",()=>beginBoot(true));
  function updateReplay(){replay.hidden=reduced.matches; if(reduced.matches&&bootActive)endBoot(true);}
  reduced.addEventListener?.("change",updateReplay);
  updateReplay();
  if(!reduced.matches&&!root.classList.contains("rain-paused")&&!hasSeenIntro())beginBoot();

  // The dot marks the actual pointer; the outer crosshair is spring-damped.
  // Native pointer stays available in text fields and the modal certificate viewer.
  let x=innerWidth/2,y=innerHeight/2,rx=x,ry=y,raf=0,last=0,visible=false;
  const clamp=(a,b,c)=>Math.min(c,Math.max(b,a));
  const controls="a[href],button,input[type=button],input[type=submit],[role=button],[data-open],summary";
  function allowed(){
    return fine.matches&&!reduced.matches&&!root.classList.contains("rain-paused")&&!document.body.classList.contains("dialog-open")&&!document.hidden;
  }
  function hideCursor(){
    visible=false;if(root.classList.contains("holo-pointer-active"))root.classList.remove("holo-pointer-active");
    cursor.classList.remove("cursor-visible","cursor-target","cursor-pressed");
    if(raf)cancelAnimationFrame(raf);raf=0;last=0;
  }
  function draw(now){
    raf=0;
    if(!visible||!allowed()){hideCursor();return;}
    const dt=last?Math.min(48,now-last):16;last=now;
    const damp=1-Math.exp(-dt/57);
    rx+=(x-rx)*damp;ry+=(y-ry)*damp;
    if(Math.abs(x-rx)<.06)rx=x;if(Math.abs(y-ry)<.06)ry=y;
    ring.style.transform="translate3d("+rx.toFixed(2)+"px,"+ry.toFixed(2)+"px,0)";
    // Tilt the hologram in true perspective without rotating the surrounding layout.
    root.style.setProperty("--holo-tilt-y",clamp((rx/innerWidth-.5)*23,-12,12).toFixed(2)+"deg");
    root.style.setProperty("--holo-tilt-x",clamp((ry/innerHeight-.5)*-17,-9,9).toFixed(2)+"deg");
    if(rx!==x||ry!==y)raf=requestAnimationFrame(draw);else last=0;
  }
  window.addEventListener("pointermove",e=>{
    if(e.pointerType!=="mouse"||!allowed()){hideCursor();return;}
    const target=e.target;
    if(target.closest?.("input:not([type=button]):not([type=submit]),textarea,select,[contenteditable=true],dialog")){hideCursor();return;}
    x=e.clientX;y=e.clientY;
    if(!visible){rx=x;ry=y;visible=true;}
    cursor.classList.add("cursor-visible");root.classList.add("holo-pointer-active");
    cursor.classList.toggle("cursor-target",Boolean(target.closest?.(controls)));
    dot.style.transform="translate3d("+x+"px,"+y+"px,0)";
    if(!raf)raf=requestAnimationFrame(draw);
  },{passive:true});
  window.addEventListener("pointerdown",()=>{if(visible)cursor.classList.add("cursor-pressed");},{passive:true});
  window.addEventListener("pointerup",()=>cursor.classList.remove("cursor-pressed"),{passive:true});
  window.addEventListener("pointercancel",hideCursor,{passive:true});
  document.documentElement.addEventListener("pointerleave",hideCursor);
  window.addEventListener("blur",hideCursor);
  document.addEventListener("visibilitychange",()=>{if(document.hidden)hideCursor();});
  document.addEventListener("keydown",e=>{if(e.key==="Tab"||e.key==="Escape")hideCursor();});
  new MutationObserver(()=>{if(!allowed())hideCursor();}).observe(root,{attributes:true,attributeFilter:["class"]});
  new MutationObserver(()=>{if(!allowed())hideCursor();}).observe(document.body,{attributes:true,attributeFilter:["class"]});
  fine.addEventListener?.("change",()=>{if(!allowed())hideCursor();});
  reduced.addEventListener?.("change",()=>{if(!allowed())hideCursor();});
})();
