/* Local, stylized geographic hologram. Coordinates serve only the
   illustrative visualization; no network activity, geolocation, or tracking. */
(() => {
  "use strict";
  const canvas=document.getElementById("cyber-globe"),stage=document.getElementById("globe-stage");
  const autoBtn=document.getElementById("globe-auto"),centerBtn=document.getElementById("globe-center"),plus=document.getElementById("globe-in"),minus=document.getElementById("globe-out");
  const ctx=canvas?.getContext("2d",{alpha:true});
  if(!ctx){stage.querySelector(".globe-stage-fallback").hidden=false;[autoBtn,centerBtn,plus,minus].forEach(b=>b.disabled=true);return;}
  const root=document.documentElement,reduced=matchMedia("(prefers-reduced-motion: reduce)"),mobile=matchMedia("(max-width: 770px)");
  const rad=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),home=[90.4,23.7];
  // Deliberately simplified land silhouettes (longitude, latitude), for
  // cartographic atmosphere rather than navigational accuracy.
  const land=[
    [[-168,70],[-150,72],[-137,60],[-125,51],[-124,40],[-117,32],[-111,23],[-104,19],[-97,20],[-91,18],[-87,15],[-83,10],[-79,8],[-77,10],[-81,20],[-83,25],[-80,26],[-75,35],[-66,43],[-59,47],[-61,55],[-77,62],[-77,72],[-95,78],[-117,72],[-135,70],[-154,72]],
    [[-82,12],[-74,12],[-62,10],[-52,5],[-36,-6],[-35,-13],[-41,-22],[-48,-28],[-52,-34],[-58,-39],[-63,-48],[-68,-55],[-74,-52],[-73,-38],[-71,-27],[-76,-17],[-79,-6],[-81,4]],
    [[-74,60],[-49,59],[-34,68],[-19,77],[-32,84],[-55,83],[-67,76]],
    [[-10,36],[-10,44],[-4,49],[4,54],[10,57],[13,64],[19,72],[28,71],[33,65],[45,69],[58,72],[76,73],[92,75],[111,73],[130,71],[148,72],[161,66],[178,66],[179,58],[163,56],[151,59],[141,51],[137,45],[131,40],[126,36],[122,31],[120,24],[112,20],[108,12],[104,10],[102,2],[99,6],[98,15],[92,21],[90,23],[87,22],[81,8],[76,8],[73,20],[68,23],[61,26],[58,22],[50,12],[45,13],[43,29],[36,36],[29,41],[23,38],[17,41],[13,44],[7,44],[0,42]],
    [[-17,35],[-5,36],[8,37],[18,32],[30,32],[34,28],[39,15],[44,9],[51,11],[46,2],[42,-12],[36,-21],[29,-32],[21,-35],[14,-28],[11,-17],[8,-6],[-2,5],[-13,9],[-18,20]],
    [[112,-12],[126,-13],[136,-12],[143,-16],[151,-23],[153,-30],[146,-39],[136,-35],[126,-33],[116,-35],[112,-24]],
    [[47,-13],[50,-16],[46,-26],[43,-23],[44,-16]],
    [[-10,50],[-6,58],[-1,58],[1,52],[-4,50]],
    [[-24,63],[-14,63],[-13,66],[-24,67]],
    [[129,31],[133,34],[136,37],[140,42],[145,44],[143,38],[139,33],[134,31]],
    [[121,14],[125,19],[127,13],[125,7],[122,8]],
    [[95,5],[103,2],[106,-3],[110,-7],[104,-6],[99,-2]],
    [[108,-7],[116,-5],[120,-3],[123,4],[118,7],[113,4],[109,-2]],
    [[129,-3],[141,-3],[151,-7],[145,-9],[137,-7]],
    [[166,-34],[173,-39],[179,-38],[176,-44],[171,-48],[166,-46]],
    [[-180,-67],[-135,-71],[-90,-70],[-55,-65],[-10,-72],[40,-68],[90,-72],[140,-69],[180,-68],[180,-89],[-180,-89]]
  ];
  function inPoly(x,y,p){
    let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){
      const [a,b]=p[i],[c,d]=p[j];
      if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)yes=!yes;
    }return yes;
  }
  function vec(lon,lat){
    const a=lon*rad,b=lat*rad,c=Math.cos(b);
    return [c*Math.sin(a),Math.sin(b),c*Math.cos(a)];
  }
  const landDots=[];
  for(let lat=-84;lat<=83;lat+=2.5){
    const step=2.5/Math.max(.30,Math.cos(lat*rad));
    for(let lon=-180;lon<180;lon+=step){
      if(land.some(p=>inPoly(lon,lat,p)))landDots.push(vec(lon,lat));
    }
  }
  const grid=[];
  for(let lat=-75;lat<=75;lat+=15){const l=[];for(let lon=-180;lon<=180;lon+=4)l.push(vec(lon,lat));grid.push(l);}
  for(let lon=-180;lon<180;lon+=20){const l=[];for(let lat=-90;lat<=90;lat+=3)l.push(vec(lon,lat));grid.push(l);}
  const coast=land.map(poly=>{
    const list=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/3));for(let j=0;j<n;j++)list.push(vec(a[0]+(b[0]-a[0])*j/n,a[1]+(b[1]-a[1])*j/n));}list.push(list[0]);return list;
  });
  const origin=vec(...home),destinations=[[103.8,1.35],[139.7,35.7],[151.2,-33.9],[0,51.5],[-74,40.7]];
  function arc(to){
    const finish=vec(...to),theta=Math.acos(clamp(origin.reduce((v,s,i)=>v+s*finish[i],0),-1,1)),sin=Math.sin(theta),list=[];
    for(let i=0;i<=50;i++){
      const t=i/50,a=Math.sin((1-t)*theta)/sin,b=Math.sin(t*theta)/sin,alt=1+.19*Math.sin(Math.PI*t);
      list.push(origin.map((x,j)=>(a*x+b*finish[j])*alt));
    }
    return list;
  }
  const arcs=destinations.map(arc),nodes=destinations.map(a=>vec(...a));
  let width=0,height=0,dpr=1,cx=0,cy=0,r=0;
  let lon=home[0],lat=home[1],targetLon=lon,targetLat=lat,zoom=1,targetZoom=1;
  let auto=!reduced.matches,active=false,raf=0,last=0,drawAt=0,clock=0,drag=null;
  let cosLon=1,sinLon=0,cosLat=1,sinLat=0;
  const autoAllowed=()=>auto&&!reduced.matches&&!root.classList.contains("rain-paused");
  function updateControls(){
    const blocked=reduced.matches||root.classList.contains("rain-paused");
    autoBtn.disabled=blocked;
    autoBtn.textContent=blocked?"Rotation paused":auto?"Pause rotation":"Resume rotation";
    autoBtn.setAttribute("aria-pressed",String(autoAllowed()));
    plus.disabled=targetZoom>=1.17;minus.disabled=targetZoom<=.79;
  }
  function project(p){
    const x=p[0]*cosLon-p[2]*sinLon,z=p[0]*sinLon+p[2]*cosLon;
    return [cx+r*x,cy-r*(p[1]*cosLat-z*sinLat),p[1]*sinLat+z*cosLat];
  }
  function line(points,color,lw,arcLine=false){
    ctx.beginPath();let pen=false;
    for(const pt of points){
      const [x,y,z]=project(pt);
      if(z>(arcLine?-.025:.01)){if(!pen)ctx.moveTo(x,y);else ctx.lineTo(x,y);pen=true;}else pen=false;
    }
    ctx.strokeStyle=color;ctx.lineWidth=lw;ctx.stroke();
  }
  function draw(){
    ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,width,height);
    cx=width/2;cy=height*.49;r=Math.min(width*.365,height*.387)*zoom;
    cosLon=Math.cos(lon*rad);sinLon=Math.sin(lon*rad);cosLat=Math.cos(lat*rad);sinLat=Math.sin(lat*rad);
    const g=ctx.createRadialGradient(cx,cy-r*.06,r*.75,cx,cy,r*1.32);
    g.addColorStop(0,"rgba(25,251,175,0)");g.addColorStop(.57,"rgba(78,255,207,.08)");g.addColorStop(.77,"rgba(42,238,178,.035)");g.addColorStop(1,"rgba(16,185,130,0)");
    ctx.fillStyle=g;ctx.fillRect(cx-r*1.45,cy-r*1.45,r*2.9,r*2.9);
    // The projected Earth disk is lit from upper-left with limb illumination.
    const body=ctx.createRadialGradient(cx-r*.32,cy-r*.42,r*.08,cx,cy,r*1.10);
    body.addColorStop(0,"#123d32");body.addColorStop(.63,"#08261e");body.addColorStop(.91,"#061813");body.addColorStop(1,"#2bbd91");
    ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fillStyle=body;ctx.fill();
    ctx.save();ctx.clip();
    for(const l of grid)line(l,"rgba(83,242,182,.25)",.65);
    for(const p of coast)line(p,"rgba(105,255,199,.23)",.75);
    const bins=[[],[],[],[]];
    for(const p of landDots){const pt=project(p);if(pt[2]>.018)bins[Math.min(3,Math.floor(pt[2]*4))].push(pt);}
    const colors=["#297e64","#319d7b","#53d8a3","#9cfed0"];
    bins.forEach((bin,i)=>{
      ctx.beginPath();for(const [x,y,z] of bin){const size=.8+z*1.05;ctx.moveTo(x+size,y);ctx.arc(x,y,size,0,Math.PI*2);}
      ctx.fillStyle=colors[i];ctx.fill();
    });
    ctx.restore();
    ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.lineWidth=1.5;ctx.strokeStyle="#7cfbdca8";ctx.shadowColor="#4affce";ctx.shadowBlur=11;ctx.stroke();ctx.shadowBlur=0;
    // Orbit traces float on a projected plane, with perspective-tilted rings.
    ctx.save();ctx.translate(cx,cy+r*.17);ctx.rotate(-.18);
    ctx.beginPath();ctx.ellipse(0,0,r*1.27,r*.28,0,0,Math.PI*2);ctx.setLineDash([3,7]);ctx.lineWidth=1;ctx.strokeStyle="#85ffe24a";ctx.stroke();ctx.setLineDash([]);
    ctx.beginPath();ctx.ellipse(0,0,r*1.34,r*.34,0,.18,Math.PI*.94);ctx.strokeStyle="#8dffd48a";ctx.stroke();ctx.restore();
    ctx.shadowColor="#61ffca";ctx.shadowBlur=8;
    arcs.forEach((a,i)=>{
      line(a,"rgba(100,255,199,.50)",1.2,true);
      const pulse=a[Math.floor(((clock*.17+i*.19)%1)*(a.length-1))],p=project(pulse);
      if(p[2]>0){ctx.beginPath();ctx.arc(p[0],p[1],2.1,0,Math.PI*2);ctx.fillStyle="#d5ffe9";ctx.fill();}
    });
    for(const n of nodes){const p=project(n);if(p[2]>.02){ctx.beginPath();ctx.arc(p[0],p[1],2.7,0,Math.PI*2);ctx.fillStyle="#74ffd0";ctx.fill();}}
    const [hx,hy,hz]=project(origin);
    if(hz>.04){
      const pulse=4+3*(.5+.5*Math.sin(clock*2.3));
      ctx.beginPath();ctx.arc(hx,hy,pulse+3,0,Math.PI*2);ctx.strokeStyle="#b2ffd4b5";ctx.stroke();
      ctx.beginPath();ctx.arc(hx,hy,3.8,0,Math.PI*2);ctx.fillStyle="#d6ff8a";ctx.fill();ctx.shadowBlur=0;
      const right=hx<width*.61,tx=clamp(hx+(right?31:-31),86,width-86),ty=clamp(hy-27,36,height-35);
      ctx.beginPath();ctx.moveTo(hx,hy);ctx.lineTo(hx+(right?16:-16),ty);ctx.lineTo(tx,ty);ctx.strokeStyle="#a0ffcfb4";ctx.lineWidth=1;ctx.stroke();
      ctx.font="600 11px ui-monospace,monospace";const text="BANGLADESH",tw=ctx.measureText(text).width+18,xx=right?tx:tx-tw;
      ctx.fillStyle="#061b15ed";ctx.fillRect(xx,ty-11,tw,22);ctx.strokeStyle="#7bf4c88a";ctx.strokeRect(xx,ty-11,tw,22);ctx.fillStyle="#cbffdd";ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillText(text,xx+tw/2,ty+.5);
    }
    ctx.shadowBlur=0;
  }
  function resize(){
    width=Math.max(1,stage.clientWidth);height=Math.max(1,stage.clientHeight);dpr=Math.min(devicePixelRatio||1,mobile.matches?1.3:1.7);
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);draw();
  }
  function schedule(){if(active&&!raf&&!document.hidden)raf=requestAnimationFrame(tick);}
  function tick(t){
    raf=0;if(!active||document.hidden){last=0;return;}
    const dt=last?Math.min(.06,(t-last)/1000):.016;last=t;
    if(autoAllowed()&&!drag)targetLon+=dt*3.1;
    const allowMotion=!reduced.matches&&!root.classList.contains("rain-paused");
    if(allowMotion)clock+=dt;
    const ease=reduced.matches?1:1-Math.exp(-dt*12);
    lon+=(targetLon-lon)*ease;lat+=(targetLat-lat)*ease;zoom+=(targetZoom-zoom)*ease;
    if(Math.abs(lon-targetLon)<.006)lon=targetLon;if(Math.abs(lat-targetLat)<.006)lat=targetLat;if(Math.abs(zoom-targetZoom)<.001)zoom=targetZoom;
    if(t-drawAt>(mobile.matches?37:27)){draw();drawAt=t;}
    if(autoAllowed()||allowMotion||drag||lon!==targetLon||lat!==targetLat||zoom!==targetZoom)schedule();else last=0;
  }
  function manual(){auto=false;updateControls();}
  function center(){manual();targetLon=home[0]+Math.round((lon-home[0])/360)*360;targetLat=home[1];targetZoom=1;updateControls();schedule();if(!active){lon=targetLon;lat=targetLat;zoom=targetZoom;draw();}}
  function setZoom(delta){targetZoom=clamp(targetZoom+delta,.78,1.18);updateControls();schedule();}
  centerBtn.addEventListener("click",center);
  plus.addEventListener("click",()=>setZoom(.10));minus.addEventListener("click",()=>setZoom(-.10));
  autoBtn.addEventListener("click",()=>{auto=!auto;updateControls();schedule();});
  stage.addEventListener("pointerdown",e=>{
    if(e.button!==0&&e.pointerType==="mouse")return;
    manual();drag={id:e.pointerId,x:e.clientX,y:e.clientY};stage.setPointerCapture(e.pointerId);stage.classList.add("globe-dragging");
    if(e.pointerType==="mouse")stage.focus({preventScroll:true});schedule();
  });
  stage.addEventListener("pointermove",e=>{
    if(!drag||drag.id!==e.pointerId)return;
    const factor=85/Math.max(80,r);
    targetLon-=(e.clientX-drag.x)*factor;
    targetLat=clamp(targetLat+(e.clientY-drag.y)*factor,-79,79);
    drag.x=e.clientX;drag.y=e.clientY;
    schedule();
  });
  const release=e=>{if(drag&&drag.id===e.pointerId){drag=null;stage.classList.remove("globe-dragging");schedule();}};
  stage.addEventListener("pointerup",release);stage.addEventListener("pointercancel",release);stage.addEventListener("lostpointercapture",release);
  stage.addEventListener("keydown",e=>{
    if(!["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","+","=","-","Home"].includes(e.key))return;
    e.preventDefault();manual();
    if(e.key==="ArrowLeft")targetLon-=12;if(e.key==="ArrowRight")targetLon+=12;
    if(e.key==="ArrowUp")targetLat=clamp(targetLat+9,-79,79);if(e.key==="ArrowDown")targetLat=clamp(targetLat-9,-79,79);
    if(e.key==="+"||e.key==="=")setZoom(.1);if(e.key==="-")setZoom(-.1);if(e.key==="Home")center();schedule();
  });
  new ResizeObserver(()=>resize()).observe(stage);
  if("IntersectionObserver" in window)new IntersectionObserver(entries=>{active=entries[0].isIntersecting;if(active){last=0;schedule();}else if(raf){cancelAnimationFrame(raf);raf=0;}},{rootMargin:"100px"}).observe(stage);else{active=true;schedule();}
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule();else if(raf){cancelAnimationFrame(raf);raf=0;}});
  let lastPause=root.classList.contains("rain-paused");
  new MutationObserver(()=>{const paused=root.classList.contains("rain-paused");if(paused!==lastPause){lastPause=paused;updateControls();schedule();}}).observe(root,{attributes:true,attributeFilter:["class"]});
  reduced.addEventListener?.("change",()=>{updateControls();schedule();});
  resize();updateControls();schedule();
})();
