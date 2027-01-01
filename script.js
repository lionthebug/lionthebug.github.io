"use strict";
const records=[
  {id:"advent-of-cyber-2026",group:"tryhackme",title:"Advent of Cyber 2026",issuer:"TryHackMe",date:"01 Jan 2027",kind:"Certificate of completion",detail:"Completed hands-on cybersecurity challenges demonstrating practical skills in offensive security and problem-solving.",image:"credentials/advent-of-cyber-2026.webp"},
  {id:"endpoint-security",group:"cisco",title:"Endpoint Security",issuer:"Cisco Networking Academy",date:"25 Dec 2026",kind:"Course completion",detail:"Offered by Networking Academy.",image:"credentials/endpoint-security.svg"},
  {id:"network-defense",group:"cisco",title:"Network Defense",issuer:"Cisco Networking Academy",date:"25 Dec 2026",kind:"Course completion",detail:"Offered by Networking Academy.",image:"credentials/network-defense.svg"},
  {id:"ethical-hacker",group:"cisco",title:"Ethical Hacker",issuer:"Cisco Networking Academy",date:"14 Dec 2026",kind:"Course completion"},
  {id:"ccna-ensa",group:"cisco",title:"CCNA: Enterprise Networking, Security, and Automation",issuer:"Cisco Networking Academy",date:"11 Nov 2026",kind:"Course completion",detail:"Offered by October 6 University-ITPro. Course completion certificate, not the standalone CCNA certification exam credential."},
  {id:"icpc-2025-honorable",group:"icpc",title:"ICPC Asia Dhaka Regional 2025 — Honorable Mention",issuer:"ICPC",date:"20 Dec 2025",kind:"Certificate of Achievement",detail:"Teesta University · Honorable Mention"},
  {id:"learnathon",group:"cisco",title:"Networking Academy Learn-A-Thon 2026",issuer:"Cisco Networking Academy",date:"12 Mar 2026",kind:"Recognition award",detail:"Awarded in recognition of exceptional learning achievement."},
  {id:"azure-vision",group:"coursera",title:"Build a computer vision app with Azure Cognitive Services",issuer:"Microsoft · Coursera",date:"26 Aug 2026",kind:"Project certificate",verify:"https://coursera.org/verify/7H2NH39QHO2U"},
  {id:"ai-ethics",group:"coursera",title:"Global MOOC on the Ethics of AI",issuer:"UNESCO · Coursera",date:"13 Aug 2026",kind:"Course certificate",detail:"Developed in partnership between UNESCO and LG AI Research.",verify:"https://coursera.org/verify/41T80065SMOQ"},
  {id:"bcs-ctf-2026",group:"bcs",title:"BCS CTF 2026 — Global Team Rank #82",issuer:"Bangladesh Computer Society",date:"Oct 2026",kind:"Certificate of participation",detail:"48-hour cybersecurity competition, 25–27 September 2026. Global rank #82 was achieved by the team.",image:"credentials/bcs-ctf-2026.webp"},
  {id:"linux-unhatched",group:"cisco",title:"Linux Unhatched",issuer:"Cisco Networking Academy",date:"08 Oct 2026",kind:"Course completion"},
  {id:"network-security",group:"cisco",title:"Network Support and Security",issuer:"Cisco Networking Academy",date:"22 Apr 2026",kind:"Course completion"},
  {id:"intro-cyber",group:"cisco",title:"Introduction to Cybersecurity",issuer:"Cisco Networking Academy",date:"11 Mar 2026",kind:"Course completion",detail:"Offered by The Professionals."},
  {id:"os-support",group:"cisco",title:"Operating Systems Support",issuer:"Cisco Networking Academy",date:"26 Apr 2026",kind:"Course completion",detail:"Offered by DICT-ITU DTC Initiative."},
  {id:"it-support-dec",group:"cisco",title:"IT Customer Support Basics",issuer:"Cisco Networking Academy",date:"19 Dec 2026",kind:"Course completion",detail:"Offered by Networking Academy."},
  {id:"it-support-apr",group:"cisco",title:"IT Customer Support Basics",issuer:"Cisco Networking Academy",date:"09 Apr 2026",kind:"Course completion",detail:"Separate completion record offered by DICT-ITU DTC Initiative."},
  {id:"aws-s3",group:"coursera",title:"AWS S3 Basics",issuer:"Coursera",date:"18 Sep 2026",kind:"Project certificate",verify:"https://coursera.org/verify/KQMNJJIY3SE5"},
  {id:"azure-iot",group:"coursera",title:"Getting started with Azure IOT Hub",issuer:"Coursera",date:"10 Sep 2026",kind:"Project certificate",verify:"https://coursera.org/verify/185AZCJR5LUN"},
  {id:"icpc-2024-honorable",group:"icpc",title:"ICPC Asia Dhaka Regional 2024 — Honorable Mention",issuer:"ICPC",date:"06–07 Dec 2024",kind:"Certificate of Achievement",detail:"Teesta University · Honorable Mention"},
  {id:"icpc-2024-team",group:"icpc",title:"ICPC Asia Dhaka Regional Onsite Contest 2024",issuer:"ICPC",date:"06–07 Dec 2024",kind:"Team certificate",detail:"Teesta University · Regional onsite contest team certificate."},
  {id:"icpc-2025-place",group:"icpc",title:"ICPC Asia Dhaka Regional 2025 — Rank 253",issuer:"ICPC",date:"20 Dec 2025",kind:"Certificate of Achievement",detail:"Teesta University · TU_BLOODBORNE · Rank 253"}
];
const grid=document.getElementById("credential-grid"),search=document.getElementById("credential-search"),more=document.getElementById("show-more"),count=document.getElementById("results-count");
let filter="all",expanded=false,activeIndex=0,returnFocus=null;
function matching(){
 const term=search.value.trim().toLowerCase();
 return records.filter(r=>(filter==="all"||r.group===filter)&&[r.title,r.issuer,r.date,r.kind,r.detail||""].join(" ").toLowerCase().includes(term));
}
function card(record){
 const button=document.createElement("button");button.className="credential-card";button.type="button";button.setAttribute("aria-label","View "+record.title+", "+record.date);button.dataset.open=record.id;
 const visual=document.createElement("div");visual.className="cert-visual";const img=document.createElement("img");img.src=record.image||"credentials/"+record.id+".jpg";img.alt="";img.loading="lazy";visual.append(img);
 const body=document.createElement("div");body.className="cert-body";
 const line=document.createElement("div");line.className="cert-meta";const issuer=document.createElement("span");issuer.textContent=record.issuer;issuer.className="issuer "+record.group;const kind=document.createElement("span");kind.textContent=record.kind;line.append(issuer,kind);
 const h=document.createElement("h3");h.textContent=record.title;
 const foot=document.createElement("div");foot.className="cert-foot";const date=document.createElement("span");date.textContent=record.date;const view=document.createElement("span");view.className="cert-view";view.textContent="View certificate";foot.append(date,view);body.append(line,h,foot);button.append(visual,body);button.addEventListener("click",()=>openRecord(record.id,button));return button;
}
function render(){
 const all=matching();const limited=expanded||filter!=="all"||search.value.trim()?all:all.slice(0,6);
 grid.replaceChildren(...limited.map(card));
 if(!all.length){const p=document.createElement("p");p.className="empty";p.textContent="No credentials match your search.";grid.append(p);}
 count.textContent="Showing "+limited.length+" of "+all.length+" records";
 more.hidden=filter!=="all"||Boolean(search.value.trim())||all.length<=6;
 more.textContent=expanded?"Show featured records":"View all "+all.length+" records";
}
document.querySelectorAll("[data-filter]").forEach(button=>button.addEventListener("click",()=>{filter=button.dataset.filter;expanded=false;document.querySelectorAll("[data-filter]").forEach(b=>{const yes=b===button;b.classList.toggle("active",yes);b.setAttribute("aria-pressed",String(yes))});render();}));
search.addEventListener("input",render);
more.addEventListener("click",()=>{expanded=!expanded;render();if(!expanded)document.getElementById("credentials").scrollIntoView({block:"start",behavior:"auto"});});
const dialog=document.getElementById("credential-dialog");
function showDialogRecord(){
 const r=records[activeIndex];const img=document.getElementById("dialog-img");img.src=r.image||"credentials/"+r.id+".jpg";img.alt=r.title+" certificate";
 document.getElementById("dialog-issuer").textContent=r.issuer+" / "+r.kind;
 document.getElementById("dialog-title").textContent=r.title;
 document.getElementById("dialog-details").textContent=r.date+(r.detail?" · "+r.detail:"");
 const link=document.getElementById("dialog-verify");link.hidden=!r.verify;if(r.verify)link.href=r.verify;else link.removeAttribute("href");
 document.getElementById("dialog-index").textContent=(activeIndex+1)+" / "+records.length;
 document.getElementById("prev-cert").disabled=activeIndex===0;document.getElementById("next-cert").disabled=activeIndex===records.length-1;
}
function openRecord(id,origin){const index=records.findIndex(r=>r.id===id);if(index<0)return;activeIndex=index;returnFocus=origin;showDialogRecord();dialog.showModal();document.body.classList.add("dialog-open");}
document.querySelectorAll("button[data-open]").forEach(button=>button.addEventListener("click",()=>openRecord(button.dataset.open,button)));
document.querySelector(".dialog-close").addEventListener("click",()=>dialog.close());
dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
dialog.addEventListener("close",()=>{document.body.classList.remove("dialog-open");if(returnFocus)returnFocus.focus();});
document.getElementById("prev-cert").addEventListener("click",()=>{if(activeIndex>0){activeIndex--;showDialogRecord();}});
document.getElementById("next-cert").addEventListener("click",()=>{if(activeIndex<records.length-1){activeIndex++;showDialogRecord();}});
dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"&&activeIndex>0){activeIndex--;showDialogRecord();}else if(e.key==="ArrowRight"&&activeIndex<records.length-1){activeIndex++;showDialogRecord();}});
render();
const form=document.getElementById("terminal-form"),input=document.getElementById("command"),output=document.getElementById("terminal-output");
const responses={help:"Portfolio commands: whoami, about, skills, credentials, achievements, projects, contact, clear",whoami:"MD. Lion Mia / lionthebug\nIT & Network Support Specialist & Cybersecurity Practitioner, CTF enthusiast, competitive programmer · Bangladesh",about:"Passionate about IT support, ethical hacking, networking, cloud, programming and learning by doing.",skills:"IT support · Ethical hacking · Networking & security · Linux & systems · Cloud & AI · CTFs",credentials:"21 credential and award records: 11 Cisco, 4 Coursera, 1 TryHackMe, 4 ICPC, 1 BCS.\nExplore the Credential Vault above.",achievements:"TryHackMe Capability Score — 96\nGold League — 1st place (TryHackMe, 21 Dec 2026)\nICPC Asia Dhaka Regionals 2024 & 2025 — Honorable Mention\nCisco Learn-A-Thon 2026 — Exceptional learning achievement\nBCS CTF 2026 — Global team rank #82",projects:"The Silent Evidence v1.1 · Hospital Management System · Online Quiz Application · Hands-on Cyber Labs",contact:"Email: lionthebug@gmail.com\nTryHackMe: lionthebug · https://tryhackme.com/p/lionthebug"};
function run(raw){const cmd=String(raw).trim();if(!cmd)return;if(cmd.toLowerCase()==="clear"){output.replaceChildren();input.value="";return;}const entry=document.createElement("div"),p=document.createElement("p"),result=document.createElement("p"),label=document.createElement("span");label.className="accent";label.textContent="visitor@lionthebug:~$ ";p.append(label,document.createTextNode(cmd));result.textContent=Object.hasOwn(responses,cmd.toLowerCase())?responses[cmd.toLowerCase()]:"Unknown portfolio command. Type help.";entry.append(p,result);output.append(entry);while(output.children.length>18)output.firstElementChild.remove();output.scrollTop=output.scrollHeight;input.value="";}
form.addEventListener("submit",e=>{e.preventDefault();run(input.value);input.focus();});
document.querySelectorAll("[data-command]").forEach(b=>b.addEventListener("click",()=>{run(b.dataset.command);input.focus();}));
const menu=document.querySelector(".menu-toggle"),nav=document.querySelector("nav");menu.addEventListener("click",()=>{const open=nav.classList.toggle("open");menu.setAttribute("aria-expanded",String(open));});nav.querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>{nav.classList.remove("open");menu.setAttribute("aria-expanded","false");}));
document.getElementById("copy-handle").addEventListener("click",async()=>{const p=document.getElementById("copy-message");try{await navigator.clipboard.writeText("lionthebug");p.textContent="Copied: lionthebug";}catch{p.textContent="Handle: lionthebug";}});


// Scroll-driven scene. The camera and stacked certificate planes are eased in real time.
const motionPref=window.matchMedia("(prefers-reduced-motion: reduce)"),desktopMotion=window.matchMedia("(min-width: 771px) and (min-height: 620px)");
const scene=document.querySelector(".hero-scene"),story=document.querySelector(".hero-story"),proof=document.querySelector(".proof-scene"),root=document.documentElement,header=document.querySelector(".header");
let frameQueued=false,storyTarget=0,storyCurrent=0,pxTarget=0,pyTarget=0,pxCurrent=0,pyCurrent=0,frameTime=0;
const scrollMeter=document.querySelector(".scroll-meter");
const fastScroll=()=>motionPref.matches||root.classList.contains("rain-paused");
const clamp=(n,min=0,max=1)=>Math.max(min,Math.min(max,n));
const smooth=(a,b,p)=>{let x=clamp((p-a)/(b-a));return x*x*(3-2*x);};
function configureMotion(){
 const enabled=!fastScroll(),full=enabled&&desktopMotion.matches;
 root.classList.toggle("motion-3d",full);
 proof.classList.toggle("mobile-proof",enabled&&!desktopMotion.matches&&matchMedia("(max-width: 770px)").matches);
 if(!enabled){storyCurrent=storyTarget=0;pxCurrent=pyCurrent=pxTarget=pyTarget=0;}
 scheduleScene();
}
function captureScroll(){
 const page=document.documentElement,scroll=window.scrollY,total=Math.max(1,page.scrollHeight-window.innerHeight);
 if(scrollMeter)scrollMeter.style.transform=`scaleX(${clamp(scroll/total).toFixed(4)})`;
 if(fastScroll())return;
 if(root.classList.contains("motion-3d")){
   const bounds=story.getBoundingClientRect(),travel=Math.max(1,story.offsetHeight-scene.offsetHeight);
   storyTarget=clamp((header.offsetHeight-bounds.top)/travel);
 }else{
   const bounds=scene.getBoundingClientRect();storyTarget=clamp(-bounds.top/(bounds.height||1));
 }
}
function animateScene(now){
 frameQueued=false;captureScroll();if(fastScroll()){frameTime=0;return;}const d=frameTime?Math.min(48,now-frameTime):16;frameTime=now;
 const lerp=1-Math.exp(-d/65),move=1-Math.exp(-d/100);
 storyCurrent+= (storyTarget-storyCurrent)*lerp;
 pxCurrent+=(pxTarget-pxCurrent)*move;pyCurrent+=(pyTarget-pyCurrent)*move;
 if(Math.abs(storyTarget-storyCurrent)<.0006)storyCurrent=storyTarget;
 if(Math.abs(pxTarget-pxCurrent)<.04)pxCurrent=pxTarget;
 if(Math.abs(pyTarget-pyCurrent)<.04)pyCurrent=pyTarget;
 const full=root.classList.contains("motion-3d"),p=motionPref.matches?0:storyCurrent;
 // First recede the identity, then bring the evidence into focus in perspective space.
 const heroOut=full?smooth(.045,.34,p):0,proofIn=full?smooth(.30,.67,p):0,orbit=full?smooth(.35,.88,p):0,spread=full?smooth(.46,.96,p):0;
 scene.style.setProperty("--scene-progress",p.toFixed(4));
 scene.style.setProperty("--story-progress",p.toFixed(4));
 scene.style.setProperty("--hero-out",heroOut.toFixed(4));
 scene.style.setProperty("--proof-in",proofIn.toFixed(4));
 scene.style.setProperty("--orbit-reveal",orbit.toFixed(4));
 scene.style.setProperty("--card-spread",spread.toFixed(4));
 scene.style.setProperty("--pointer-x",pxCurrent.toFixed(2)+"px");
 scene.style.setProperty("--pointer-y",pyCurrent.toFixed(2)+"px");
 scene.style.setProperty("--orbit-tilt-y",(pxCurrent*.30).toFixed(2)+"deg");
 scene.style.setProperty("--orbit-tilt-x",(pyCurrent*-.24).toFixed(2)+"deg");
 if(proof.classList.contains("mobile-proof")){
   const r=proof.getBoundingClientRect();
   const mp=smooth(0,1,clamp((window.innerHeight-r.top)/(window.innerHeight*.65+r.height*.20)));
   proof.style.setProperty("--mobile-progress",mp.toFixed(4));
 }
 const label=document.querySelector(".scroll-cue-label");
 if(label){const next=full&&p>.85?"Continue to achievements":"Scroll to explore";if(label.textContent!==next)label.textContent=next;}

 if(Math.abs(storyTarget-storyCurrent)>.0006||Math.abs(pxTarget-pxCurrent)>.04||Math.abs(pyTarget-pyCurrent)>.04)scheduleScene();else frameTime=0;
}
function scheduleScene(){if(!frameQueued){frameQueued=true;requestAnimationFrame(animateScene)}}
window.addEventListener("scroll",scheduleScene,{passive:true});window.addEventListener("resize",configureMotion,{passive:true});
motionPref.addEventListener?.("change",configureMotion);desktopMotion.addEventListener?.("change",configureMotion);
let wasFast=fastScroll();new MutationObserver(()=>{const next=fastScroll();if(next!==wasFast){wasFast=next;configureMotion();}}).observe(root,{attributes:true,attributeFilter:["class"]});
configureMotion();
// Cinematic section reveals are managed by cinema.js; this class controls the hero entrance.
root.classList.toggle("motion-enabled", !motionPref.matches);
motionPref.addEventListener?.("change",()=>root.classList.toggle("motion-enabled",!motionPref.matches));
if(scene&&window.matchMedia("(pointer:fine)").matches){
 scene.addEventListener("pointermove",e=>{if(fastScroll())return;const r=scene.getBoundingClientRect();pxTarget=clamp((e.clientX-r.left-r.width/2)/r.width*-18,-9,9);pyTarget=clamp((e.clientY-r.top-r.height/2)/r.height*-18,-9,9);scheduleScene()},{passive:true});
 scene.addEventListener("pointerleave",()=>{pxTarget=pyTarget=0;scheduleScene()},{passive:true});
}

const scrollCue=document.querySelector(".scroll-cue");
scrollCue.addEventListener("click",event=>{
 if(root.classList.contains("motion-3d")&&storyTarget<.85){
   event.preventDefault();const travel=story.offsetHeight-scene.offsetHeight;
   const top=window.scrollY+story.getBoundingClientRect().top-header.offsetHeight+travel*.92;
   window.scrollTo({top:Math.max(0,top),behavior:"auto"});
 }
});
// Gentle perspective tilt on interactive cards, without changing their hit target.
let tiltedCard=null;
function resetTilt(){if(tiltedCard){tiltedCard.style.removeProperty("--tilt-x");tiltedCard.style.removeProperty("--tilt-y");tiltedCard.style.removeProperty("--light-x");tiltedCard.style.removeProperty("--light-y");tiltedCard=null;}}
if(window.matchMedia("(pointer:fine)").matches){
 document.addEventListener("pointermove",e=>{
   if(fastScroll()){resetTilt();return;}
   const card=e.target.closest?.(".credential-card, .project-card, .achievement-card, .gold-card, .focus-grid article, .profile-terminal, .contact-card");
   if(card!==tiltedCard){resetTilt();tiltedCard=card||null;}
   if(tiltedCard){const r=tiltedCard.getBoundingClientRect();const x=clamp((e.clientX-r.left)/r.width-.5,-.5,.5),y=clamp((e.clientY-r.top)/r.height-.5,-.5,.5);tiltedCard.style.setProperty("--tilt-x",(-y*7).toFixed(2)+"deg");tiltedCard.style.setProperty("--tilt-y",(x*7).toFixed(2)+"deg");tiltedCard.style.setProperty("--light-x",((x+.5)*100).toFixed(1)+"%");tiltedCard.style.setProperty("--light-y",((y+.5)*100).toFixed(1)+"%");}
 },{passive:true});
 document.addEventListener("pointerleave",resetTilt);
}
