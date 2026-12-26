(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,3181,a=>{"use strict";var b=a.i(1398),c=a.i(8678),d=a.i(1788),e=a.i(1158),f=a.i(814),g=a.i(3233),h=a.i(8270),i=a.i(5603);let j=[{slug:"edge-acoustic-monitoring",kicker:"MASc thesis · Edge ML",factLabels:["Onboard compute","Onboard model","Testing so far"],sensor:"hydrophone",position:[8,26]},{slug:"bio-inspired-surface-vehicle",kicker:"Designed & built end to end",factLabels:["Controller","Sensing","Best results"],sensor:"camera",position:[-18,46]},{slug:"underwater-rov",kicker:"Field deployment",factLabels:["Platform","Partner","Field certs"],sensor:"hydrophone",position:[-4,74]},{slug:"davinci-pick-and-place",kicker:"Manipulation · Vision",factLabels:["Robot","Perception","Result"],sensor:"camera",position:[24,88]},{slug:"mda-microprep",kicker:"Space hardware · Industry",factLabels:["Hardware","Customer","Partners"],result:"High-reliability control software and operator GUI for a centrifuge built for the International Space Station.",sensor:"hydrophone",position:[44,62]}].map((a,b)=>{let c=(a=>{let b=i.w.find(b=>b.slug===a);if(!b)throw Error(`playground: no project with slug "${a}"`);return b})(a.slug),d=a.factLabels.map(a=>c.atAGlance.find(b=>b.label===a)).filter(a=>!!a),e=12+6*b;return{slug:c.slug,title:c.title,shortTitle:c.shortTitle??c.title,kicker:a.kicker,result:a.result??c.result??c.teaser,facts:d,media:"placeholder"===c.media.type?null:c.media,sensor:a.sensor,position:a.position,pingKHz:e,pingBin:Math.round(e/48*64)}}),k={w:1e3,h:570,title:16,subtitle:12,label:11},l={w:480,h:850,title:17,subtitle:12.5,label:13},m=[{id:"battery",title:"Battery",subtitle:"4S LiPo · 14.8 V",x:30,y:30,w:190,h:90,portrait:{x:46,y:16,w:180,h:84}},{id:"power",title:"Power module",subtitle:"PDB + regulator",x:30,y:220,w:190,h:150,portrait:{x:46,y:170,w:180,h:130}},{id:"mcu",title:"Microcontroller",subtitle:"Real-time autopilot",x:400,y:30,w:210,h:170,portrait:{x:46,y:380,w:180,h:150}},{id:"computer",title:"Onboard computer",subtitle:"Edge GPU · Linux",x:400,y:330,w:210,h:190,portrait:{x:46,y:620,w:180,h:160}},{id:"thrusters",title:"Thrusters ×2",subtitle:"Brushless + ESCs",x:780,y:30,w:190,h:110,portrait:{x:300,y:160,w:160,h:110}},{id:"gps",title:"GPS + IMU",subtitle:"Pos. + attitude",x:780,y:190,w:190,h:80,portrait:{x:300,y:440,w:160,h:90}},{id:"camera",title:"Camera",subtitle:"1080p · bow",x:780,y:320,w:190,h:80,portrait:{x:300,y:630,w:160,h:80}},{id:"hydrophone",title:"Hydrophone",subtitle:"+ ADC · 96 kHz",x:780,y:440,w:190,h:100,portrait:{x:300,y:740,w:160,h:90}}],n=[{id:"bat.out",node:"battery",label:"OUT",kind:"power",side:"bottom",x:125,y:120,portrait:{side:"bottom",x:136,y:100}},{id:"pm.in",node:"power",label:"BATT IN",kind:"power",side:"top",x:125,y:220,portrait:{side:"top",x:136,y:170}},{id:"pm.reg",node:"power",label:"5V REG",kind:"power",side:"right",x:220,y:275,portrait:{side:"left",x:46,y:255,label:"REG"}},{id:"pm.vbat",node:"power",label:"VBAT",kind:"power",side:"right",x:220,y:335,portrait:{side:"right",x:226,y:255}},{id:"mcu.pwr",node:"mcu",label:"PWR",kind:"power",side:"left",x:400,y:85,portrait:{side:"left",x:46,y:430}},{id:"mcu.pwm",node:"mcu",label:"PWM OUT",kind:"signal",side:"right",x:610,y:70,portrait:{side:"right",x:226,y:410,label:"PWM"}},{id:"mcu.gps",node:"mcu",label:"GPS",kind:"signal",side:"right",x:610,y:150,portrait:{side:"right",x:226,y:490}},{id:"mcu.ser",node:"mcu",label:"SERIAL",kind:"signal",side:"bottom",x:505,y:200,portrait:{side:"bottom",x:136,y:530}},{id:"sbc.ser",node:"computer",label:"SERIAL",kind:"signal",side:"top",x:505,y:330,portrait:{side:"top",x:136,y:620}},{id:"sbc.pwr",node:"computer",label:"PWR",kind:"power",side:"left",x:400,y:395,portrait:{side:"left",x:46,y:690}},{id:"sbc.cam",node:"computer",label:"USB",kind:"signal",side:"right",x:610,y:380,portrait:{side:"right",x:226,y:680}},{id:"sbc.aud",node:"computer",label:"I²S AUDIO",kind:"signal",side:"right",x:610,y:470,portrait:{side:"right",x:226,y:750,label:"I²S"}},{id:"thr.sig",node:"thrusters",label:"PWM IN",kind:"signal",side:"left",x:780,y:68,portrait:{side:"bottom",x:380,y:270,label:"PWM"}},{id:"thr.pwr",node:"thrusters",label:"VBAT IN",kind:"power",side:"left",x:780,y:112,portrait:{side:"top",x:345,y:160,label:"VBAT"}},{id:"gps.dat",node:"gps",label:"UART",kind:"signal",side:"left",x:780,y:230,portrait:{side:"left",x:300,y:490}},{id:"cam.dat",node:"camera",label:"USB",kind:"signal",side:"left",x:780,y:360,portrait:{side:"left",x:300,y:680}},{id:"hyd.dat",node:"hydrophone",label:"I²S",kind:"signal",side:"left",x:780,y:480,portrait:{side:"left",x:300,y:775}}],o=Object.fromEntries(n.map(a=>[a.id,a])),p=[{id:"power",label:"Get power out of the battery"},{id:"logic",label:"Power the brains (regulated)"},{id:"propulsion",label:"Make the thrusters spin"},{id:"brain",label:"Let the computer talk to the autopilot"},{id:"nav",label:"Tell the autopilot where it is"},{id:"perception",label:"Give it eyes and ears"}],q=[{a:"bat.out",b:"pm.in",kind:"power",goal:"power",log:"Battery → power module. Main bus live at 14.8 V."},{a:"pm.reg",b:"mcu.pwr",kind:"power",goal:"logic",log:"Regulated 5 V → microcontroller. Autopilot booting."},{a:"pm.reg",b:"sbc.pwr",kind:"power",goal:"logic",log:"Regulated rail → onboard computer. Linux is up."},{a:"pm.vbat",b:"thr.pwr",kind:"power",goal:"propulsion",log:"Battery rail → ESCs. Thrusters armed, mind your fingers."},{a:"mcu.pwm",b:"thr.sig",kind:"signal",goal:"propulsion",log:"PWM → ESCs. 1500 µs is neutral."},{a:"mcu.ser",b:"sbc.ser",kind:"signal",goal:"brain",log:"MAVLink link up: computer ⇄ autopilot."},{a:"gps.dat",b:"mcu.gps",kind:"signal",goal:"nav",log:"GPS + IMU → state estimator. 11 satellites, fix acquired."},{a:"cam.dat",b:"sbc.cam",kind:"signal",goal:"perception",log:"Camera → computer. 1080p at 30 fps."},{a:"hyd.dat",b:"sbc.aud",kind:"signal",goal:"perception",log:"Hydrophone → computer. Streaming 96 kHz audio."}],r=(a,b)=>[a,b].sort().join("|"),s=Object.fromEntries(q.map(a=>[r(a.a,a.b),a])),t=[{id:"teleop",name:"Manual (teleop)",tag:"Default · you drive",blurb:"WASD, arrow keys or the on-screen pad. Visit the buoys in any order."},{id:"pid",name:"PID heading",tag:"Classic",blurb:"Points the bow at the next buoy. Tune the gains; the current pushes it off the line."},{id:"pursuit",name:"Pure pursuit",tag:"Path tracking",blurb:"Chases a point just ahead on the planned line, steering in smooth arcs."},{id:"bangbang",name:"Bang-bang",tag:"Not recommended",blurb:"Full left or full right, nothing in between. Zig-zags. Fun to watch."}],u="/home",v="https://www.linkedin.com/in/griffinstaples",w="You found Big Griff",x={title:"You died!",kraken:{text:"The kraken that roams these jagged rocks guards his treasure well.",retry:"Face the Kraken again as the sentient, feeling robot that you are"},cthulhu:{text:"You tried to leave the map. Great Cthulhu, who waits at the edge of the world, rose from the deep and ate you.",retry:"Try again as the sentient, feeling robot that you are"},revive:"Revive as an invincible ghost",skip:"Cut the crap and show me the static website"};var y=a.i(1627),z=a.i(1316);let A=(0,y.f)(z.f.style.fontFamily),B="#FF6B4A",C="#7DFFB0",D=f.q`
  from { opacity: 0; transform: translateY(12px); }
  to { opacity: 1; transform: translateY(0); }
`,E=f.U.div.withConfig({displayName:"ui__Panel",componentId:"sc-e7c5106-0"})`
  background: rgba(10, 16, 18, 0.82);
  border: 1px solid rgba(0, 239, 255, 0.18);
  border-radius: 10px;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.45);
`,F=f.U.div.withConfig({displayName:"ui__Kicker",componentId:"sc-e7c5106-1"})`
  font-family: ${A};
  font-size: 11px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${g.f.NeonBlue};
`;f.U.span.withConfig({displayName:"ui__Dim",componentId:"sc-e7c5106-2"})`
  color: ${g.f.TextDim};
`;let G=f.m`
  font-family: ${A};
  font-size: 13px;
  letter-spacing: 0.03em;
  padding: 12px 20px;
  border-radius: 3px;
  cursor: pointer;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  transition: transform 0.12s ease, background 0.15s ease, border-color 0.15s ease, color 0.15s ease, opacity 0.15s;

  &:disabled {
    opacity: 0.35;
    cursor: not-allowed;
  }

  &:focus-visible {
    outline: 2px solid ${g.f.NeonBlue};
    outline-offset: 3px;
  }
`,H=f.U.button.withConfig({displayName:"ui__PrimaryButton",componentId:"sc-e7c5106-3"})`
  ${G}
  border: none;
  background: ${g.f.NeonBlue};
  color: #06292d;
  font-weight: 700;

  &:not(:disabled):hover {
    transform: translateY(-1px);
    box-shadow: 0 0 24px rgba(0, 239, 255, 0.35);
  }
`,I=f.U.button.withConfig({displayName:"ui__GhostButton",componentId:"sc-e7c5106-4"})`
  ${G}
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;

  &:not(:disabled):hover {
    border-color: ${g.f.NeonBlue};
    color: ${g.f.NeonBlue};
  }
`,J=f.U.a.withConfig({displayName:"ui__GhostLink",componentId:"sc-e7c5106-5"})`
  ${G}
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;

  &:hover {
    border-color: ${g.f.NeonBlue};
    color: ${g.f.NeonBlue};
  }
`,K=f.U.button.withConfig({displayName:"ui__SmallButton",componentId:"sc-e7c5106-6"})`
  ${G}
  padding: 7px 11px;
  font-size: 11px;
  background: ${a=>a.$active?"rgba(0, 239, 255, 0.16)":"rgba(255,255,255,0.03)"};
  border: 1px solid ${a=>a.$active?g.f.NeonBlue:"rgba(255, 255, 255, 0.2)"};
  color: ${a=>a.$active?g.f.NeonBlue:g.f.TextMuted};

  &:not(:disabled):hover {
    border-color: ${g.f.NeonBlue};
    color: ${g.f.NeonBlue};
  }
`;f.U.a.withConfig({displayName:"ui__SmallLink",componentId:"sc-e7c5106-7"})`
  ${G}
  padding: 7px 11px;
  font-size: 11px;
  background: rgba(255, 255, 255, 0.03);
  border: 1px solid rgba(255, 255, 255, 0.2);
  color: ${g.f.TextMuted};

  &:hover {
    border-color: ${g.f.NeonBlue};
    color: ${g.f.NeonBlue};
  }
`;let L=f.q`
  to { stroke-dashoffset: -32; }
`,M=f.q`
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.7); opacity: 0.45; }
`,N=f.q`
  0% { opacity: 1; }
  100% { opacity: 0; }
`,O=f.U.div.withConfig({displayName:"WiringBoard__Scroller",componentId:"sc-70cc6315-0"})`
  overflow-x: auto;
  overflow-y: hidden;
  -webkit-overflow-scrolling: touch;
  margin: 0 -4px;
  padding: 0 4px;
`,P=f.U.svg.withConfig({displayName:"WiringBoard__Svg",componentId:"sc-70cc6315-1"})`
  display: block;
  width: 100%;
  height: auto;
  min-width: ${a=>a.$portrait?"0":"600px"};

  @media (min-width: ${h.f.medium}) {
    /* Leave room for the rest of the panel on short screens. */
    max-height: max(300px, calc(100dvh - 430px));
  }
  user-select: none;
  -webkit-user-select: none;

  @media (max-width: ${h.f.medium}) {
    /* Touch: browsers ignore touch-action on SVG children, so without this
       a drag from a port turns into a page scroll and the wire is cancelled.
       The board fits the screen on phones, so nothing needs to pan here. */
    touch-action: none;
  }

  .port {
    cursor: crosshair;
    touch-action: none;
  }
  .wire-flow {
    animation: ${L} 1.1s linear infinite;
  }
  .port-pulse {
    transform-box: fill-box;
    transform-origin: center;
    animation: ${M} 1s ease-in-out infinite;
  }
  .bad-wire {
    animation: ${N} 0.9s ease-out forwards;
  }
  @media (prefers-reduced-motion: reduce) {
    .wire-flow,
    .port-pulse {
      animation: none;
    }
  }
`,Q={left:[-1,0],right:[1,0],top:[0,-1],bottom:[0,1]},R=(a,b)=>{let c=Math.max(50,.42*Math.hypot(b.x-a.x,b.y-a.y));b.side===a.side&&(c=Math.min(c,42));let[d,e]=Q[a.side],f=a.x+d*c,g=a.y+e*c,h=b.x,i=b.y;if(b.side){let[a,d]=Q[b.side];h=b.x+a*c,i=b.y+d*c}return`M ${a.x} ${a.y} C ${f} ${g}, ${h} ${i}, ${b.x} ${b.y}`},S=a=>"power"===a?B:g.f.NeonBlue,T=({connected:a,hint:c,onConnect:e,onMistake:f,onHover:h})=>{let i=(0,d.useRef)(null),[j,p]=(0,d.useState)(null),[q,t]=(0,d.useState)(null),[u,v]=(0,d.useState)(null),[w,x]=(0,d.useState)(!1);(0,d.useEffect)(()=>{let a=window.matchMedia("(max-width: 600px)"),b=()=>x(a.matches);return b(),a.addEventListener("change",b),()=>a.removeEventListener("change",b)},[]);let y=w?l:k,z=a=>{let b=o[a];return w?{x:b.portrait.x,y:b.portrait.y,side:b.portrait.side,label:b.portrait.label??b.label}:{x:b.x,y:b.y,side:b.side,label:b.label}},B=(0,d.useCallback)((a,b)=>{let c=i.current,d=c?.getScreenCTM();if(!c||!d)return{x:0,y:0};let e=new DOMPoint(a,b).matrixTransform(d.inverse());return{x:e.x,y:e.y}},[]),C=(0,d.useCallback)((b,c)=>{let d=r(b,c);if(a.has(d))return;let g=s[d];if(g)return void e(g);let h=((a,b)=>{let c=c=>a.id===c||b.id===c,d=c=>a.node===c||b.node===c;if(a.node===b.node)return{text:"Connecting a part to itself? Bold, but try wiring it to something else.",smoke:!1};if(c("bat.out"))return{text:"Magic smoke! That's raw 14.8 V straight from the battery. Everything goes through the power module first.",smoke:!0};if(c("pm.in"))return{text:"The power module's input comes straight from the battery, nowhere else.",smoke:!1};if(c("pm.vbat")&&(c("mcu.pwr")||c("sbc.pwr")))return{text:"Magic smoke! The battery rail is unregulated and noisy. Logic boards want the regulated 5 V output.",smoke:!0};if(c("pm.reg")&&c("thr.pwr"))return{text:"A small regulator can't feed two thrusters pulling tens of amps. It'd brown out the moment they spin up. Motors run off VBAT.",smoke:!1};if(a.kind!==b.kind){let c="power"===a.kind?a:b,d="pm.reg"===c.id||"pm.vbat"===c.id;return{text:d?"Magic smoke! That's a power rail going into a data pin.":"That's a power input. It wants a supply rail, not a data line.",smoke:d}}if("power"===a.kind)return{text:"Two power inputs connected together: no source, so no current. Feed them from the power module.",smoke:!1};if(c("cam.dat")&&d("mcu"))return{text:"A microcontroller can't digest a 1080p video stream. Cameras belong on the onboard computer.",smoke:!1};if(c("hyd.dat")&&d("mcu"))return{text:"96 kHz audio feeding a neural-net classifier is a job for the onboard computer, not the microcontroller.",smoke:!1};if(c("gps.dat")&&d("computer"))return{text:"In this design the autopilot owns the state estimate, so GPS + IMU plug into the microcontroller.",smoke:!1};if(c("thr.sig")&&d("computer"))return{text:"Leave hard real-time PWM to the microcontroller. The computer sends it commands over serial.",smoke:!1};if(c("mcu.ser")||c("sbc.ser")){let d,e=(d=c("mcu.ser")?"mcu.ser":"sbc.ser",a.id===d?b:a);if("camera"===e.node||"hydrophone"===e.node||"gps"===e.node)return{text:"Close, but that sensor has its own port. Serial is the computer ⇄ autopilot link.",smoke:!1}}let e=["camera","hydrophone","gps"];return e.includes(a.node)&&e.includes(b.node)?{text:"Two sensors talking to each other, and nobody's listening.",smoke:!1}:{text:"Those two ports don't speak the same protocol.",smoke:!1}})(o[b],o[c]);f(h.text,h.smoke);let i=Date.now();v({a:b,b:c,id:i}),window.setTimeout(()=>v(a=>a&&a.id===i?null:a),900)},[a,e,f]),D=new Set;a.forEach(a=>a.split("|").forEach(a=>D.add(a)));let E=new Set;D.forEach(a=>E.add(o[a].node));let F=c?new Set([c.a,c.b]):new Set,G=j?o[j.from]:null,H=j?z(j.from):null;return(0,b.jsx)(O,{children:(0,b.jsxs)(P,{ref:i,$portrait:w,viewBox:`0 0 ${y.w} ${y.h}`,onPointerMove:a=>{if(!j)return;let b=B(a.clientX,a.clientY),c=j.moved||Math.hypot(b.x-j.startX,b.y-j.startY)>8;p({...j,x:b.x,y:b.y,moved:c})},onPointerUp:a=>{var b,c;let d;if(!j)return;let e=(b=a.clientX,c=a.clientY,d=document.elementFromPoint(b,c),d?.closest("[data-port]")?.getAttribute("data-port")??null);e&&e!==j.from?(C(j.from,e),t(null)):j.moved||t(a=>a===j.from?null:j.from),p(null)},onPointerCancel:()=>p(null),onPointerDown:()=>t(null),role:"img","aria-label":"Wiring diagram of the robot's components",children:[(0,b.jsx)("defs",{children:(0,b.jsx)("pattern",{id:"dots",width:"20",height:"20",patternUnits:"userSpaceOnUse",children:(0,b.jsx)("circle",{cx:"1",cy:"1",r:"1",fill:"rgba(255,255,255,0.07)"})})}),(0,b.jsx)("rect",{x:"0",y:"0",width:y.w,height:y.h,fill:"url(#dots)"}),m.map(a=>{let c=w?{...a,...a.portrait}:a,d=E.has(c.id),e=n.some(a=>a.node===c.id&&(w?a.portrait.side:a.side)==="top");return(0,b.jsxs)("g",{onPointerEnter:()=>h(c.id),onPointerLeave:()=>h(null),children:[(0,b.jsx)("rect",{x:c.x,y:c.y,width:c.w,height:c.h,rx:"8",fill:"rgba(14, 22, 25, 0.95)",stroke:d?"rgba(0,239,255,0.55)":"rgba(255,255,255,0.16)",strokeWidth:"1.5"}),(0,b.jsx)("circle",{cx:c.x+c.w-12,cy:c.y+12,r:"3.5",fill:d?"#7DFFB0":"rgba(255,255,255,0.15)"}),(0,b.jsx)("text",{x:c.x+14,y:c.y+(e?42:32),fill:"#fff",fontSize:y.title,fontWeight:"700",children:c.title}),(0,b.jsx)("text",{x:c.x+14,y:c.y+(e?42:32)+y.subtitle+8,fill:g.f.TextDim,fontSize:y.subtitle,fontFamily:A,children:c.subtitle})]},c.id)}),Array.from(a).map(a=>{let c=s[a],d=R(z(c.a),z(c.b)),e=S(c.kind);return(0,b.jsxs)("g",{pointerEvents:"none",children:[(0,b.jsx)("path",{d:d,stroke:e,strokeOpacity:"0.25",strokeWidth:"7",fill:"none"}),(0,b.jsx)("path",{d:d,stroke:e,strokeWidth:"2.5",fill:"none"}),(0,b.jsx)("path",{className:"wire-flow",d:d,stroke:"#fff",strokeOpacity:"0.8",strokeWidth:"2",strokeDasharray:"3 13",strokeLinecap:"round",fill:"none"})]},a)}),u&&(0,b.jsx)("path",{className:"bad-wire",d:R(z(u.a),z(u.b)),stroke:"#ff3b3b",strokeWidth:"3",strokeDasharray:"6 6",fill:"none",pointerEvents:"none"},u.id),j&&G&&H&&(0,b.jsx)("path",{d:R(H,{x:j.x,y:j.y}),stroke:S(G.kind),strokeWidth:"2.5",strokeDasharray:"7 6",fill:"none",pointerEvents:"none"}),n.map(a=>{let c=z(a.id),d={...a,x:c.x,y:c.y,side:c.side,label:c.label},e=S(d.kind),f=D.has(d.id),k=q===d.id||j?.from===d.id,l=F.has(d.id)||k,m=((a,b)=>{if(b)switch(a.side){case"left":return{x:a.x-10,y:a.y+20,anchor:"end"};case"bottom":return{x:a.x+11,y:a.y+20,anchor:"start"};default:return{x:a.x+10,y:a.y-9,anchor:"start"}}switch(a.side){case"left":return{x:a.x-13,y:a.y-9,anchor:"end"};case"right":case"top":return{x:a.x+13,y:a.y-9,anchor:"start"};default:return{x:a.x+13,y:a.y+19,anchor:"start"}}})(d,w);return(0,b.jsxs)("g",{className:"port","data-port":d.id,onPointerDown:a=>((a,b)=>{if(a.preventDefault(),a.stopPropagation(),q&&q!==b){C(q,b),t(null);return}let c=B(a.clientX,a.clientY);i.current?.setPointerCapture(a.pointerId),p({from:b,x:c.x,y:c.y,startX:c.x,startY:c.y,moved:!1})})(a,d.id),onPointerEnter:()=>h(d.node),onPointerLeave:()=>h(null),children:[(0,b.jsx)("circle",{cx:d.x,cy:d.y,r:"22",fill:"transparent"}),l&&(0,b.jsx)("circle",{className:"port-pulse",cx:d.x,cy:d.y,r:"8",fill:"none",stroke:k?"#fff":e,strokeWidth:"2"}),(0,b.jsx)("circle",{cx:d.x,cy:d.y,r:"7",fill:f?e:"#0b1214",stroke:e,strokeWidth:"2.5"}),(0,b.jsx)("text",{x:m.x,y:m.y,textAnchor:m.anchor,fontSize:y.label,fontFamily:A,letterSpacing:"0.06em",fill:f?e:g.f.TextMuted,pointerEvents:"none",children:d.label})]},d.id)})]})})},U=(0,f.U)(E).withConfig({displayName:"Steps__StepPanel",componentId:"sc-bc2fcbe8-0"})`
  position: absolute;
  z-index: 5;
  left: 8px;
  right: 8px;
  bottom: 8px;
  max-height: 64dvh;
  overflow-y: auto;
  padding: 18px 16px 16px;
  animation: ${D} 0.45s ease both;

  ${a=>a.$fullOnNarrow&&f.m`
      @media (max-width: ${h.f.medium}) {
        /* Phones: the wiring board needs the whole screen (and sits over
           the top bar; Back returns to the start). */
        z-index: 8;
        inset: 0;
        max-height: none;
        border-radius: 0;
        border: none;
        padding-top: 14px;
        display: flex;
        flex-direction: column;
      }
    `}

  @media (min-width: ${h.f.medium}) {
    left: 24px;
    right: auto;
    top: 76px;
    bottom: 24px;
    max-height: none;
    width: ${a=>a.$wide?"min(820px, 64vw)":"min(640px, 56vw)"};
    padding: 24px 26px 22px;
  }
`,V=f.U.h2.withConfig({displayName:"Steps__Title",componentId:"sc-bc2fcbe8-1"})`
  font-size: 22px;
  line-height: 1.2;
  margin: 8px 0 8px;
  color: #fff;

  @media (min-width: ${h.f.medium}) {
    font-size: 26px;
  }
`,W=f.U.p.withConfig({displayName:"Steps__Lede",componentId:"sc-bc2fcbe8-2"})`
  margin: 0 0 16px;
  font-size: 14px;
  line-height: 1.6;
  color: ${g.f.TextMuted};
  max-width: 64ch;
`,X=f.U.div.withConfig({displayName:"Steps__Footer",componentId:"sc-bc2fcbe8-3"})`
  position: sticky;
  bottom: -16px;
  z-index: 2;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin: 18px -16px -16px;
  padding: 14px 16px 16px;
  background: rgb(10, 16, 18);
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 0 0 10px 10px;

  @media (min-width: ${h.f.medium}) {
    bottom: -22px;
    margin: 18px -26px -22px;
    padding: 14px 26px 22px;
  }
`,Y=f.U.div.withConfig({displayName:"Steps__Row",componentId:"sc-bc2fcbe8-4"})`
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
  align-items: center;
`,Z=f.U.div.withConfig({displayName:"Steps__Legend",componentId:"sc-bc2fcbe8-5"})`
  display: flex;
  gap: 16px;
  font-family: ${A};
  font-size: 11px;
  color: ${g.f.TextDim};
  margin: 0 0 10px;

  span::before {
    content: "";
    display: inline-block;
    width: 14px;
    height: 3px;
    border-radius: 2px;
    margin-right: 6px;
    vertical-align: middle;
    background: var(--c);
  }
`,$=f.U.div.withConfig({displayName:"Steps__Columns",componentId:"sc-bc2fcbe8-6"})`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;
  margin-top: 14px;

  @media (min-width: ${h.f.large}) {
    grid-template-columns: 1fr 1.2fr;
  }
`,_=f.U.div.withConfig({displayName:"Steps__SubLabel",componentId:"sc-bc2fcbe8-7"})`
  font-family: ${A};
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${g.f.TextDim};
  margin-bottom: 8px;
`,aa=f.U.ul.withConfig({displayName:"Steps__GoalList",componentId:"sc-bc2fcbe8-8"})`
  list-style: none;
  margin: 0;
  padding: 0;
  font-size: 13px;
`,ab=f.U.li.withConfig({displayName:"Steps__Goal",componentId:"sc-bc2fcbe8-9"})`
  display: flex;
  gap: 10px;
  align-items: baseline;
  padding: 4px 0;
  color: ${a=>a.$done?g.f.TextRegular:g.f.TextMuted};

  &::before {
    content: "${a=>a.$done?"✓":"○"}";
    font-family: ${A};
    color: ${a=>a.$done?C:g.f.TextDim};
    width: 12px;
  }
`,ac=f.U.div.withConfig({displayName:"Steps__Console",componentId:"sc-bc2fcbe8-10"})`
  font-family: ${A};
  font-size: 11.5px;
  line-height: 1.55;
  background: rgba(0, 0, 0, 0.35);
  border: 1px solid rgba(255, 255, 255, 0.06);
  border-radius: 6px;
  padding: 10px 12px;
  height: 128px;
  overflow-y: auto;
`,ad=f.U.div.withConfig({displayName:"Steps__ConsoleLine",componentId:"sc-bc2fcbe8-11"})`
  color: ${a=>{let b;return b=a.$level,({info:g.f.TextMuted,ok:C,warn:"#FFB547",err:"#FF6B6B"})[b]}};

  &::before {
    content: "> ";
    color: ${g.f.TextDim};
  }
`,ae=({lines:a,className:c,style:e})=>{let f=(0,d.useRef)(null);return(0,d.useEffect)(()=>{f.current&&(f.current.scrollTop=f.current.scrollHeight)},[a]),(0,b.jsx)(ac,{ref:f,className:c,style:e,"aria-live":"polite",children:a.map(a=>(0,b.jsx)(ad,{$level:a.level,children:a.text},a.id))})},af=f.U.div.withConfig({displayName:"Steps__Progress",componentId:"sc-bc2fcbe8-12"})`
  font-family: ${A};
  font-size: 12px;
  color: ${g.f.TextMuted};

  b {
    color: ${g.f.NeonBlue};
  }
`,ag=f.U.div.withConfig({displayName:"Steps__BoardArea",componentId:"sc-bc2fcbe8-13"})`
  @media (max-width: ${h.f.medium}) {
    flex: 1 1 0;
    min-height: 360px;

    & > div {
      height: 100%;
    }
    & svg {
      height: 100%;
      max-height: none;
    }
  }
`,ah=f.U.span.withConfig({displayName:"Steps__WideOnly",componentId:"sc-bc2fcbe8-14"})`
  @media (max-width: ${h.f.medium}) {
    display: none;
  }
`,ai=f.U.span.withConfig({displayName:"Steps__NarrowOnly",componentId:"sc-bc2fcbe8-15"})`
  display: none;

  @media (max-width: ${h.f.medium}) {
    display: inline;
  }
`,aj=f.U.div.withConfig({displayName:"Steps__HideOnPhone",componentId:"sc-bc2fcbe8-16"})`
  @media (max-width: ${h.f.medium}) {
    display: none;
  }
`,ak=(0,f.U)($).withConfig({displayName:"Steps__BuildColumns",componentId:"sc-bc2fcbe8-17"})`
  @media (max-width: ${h.f.medium}) {
    margin-top: 8px;

    ${_} {
      display: none;
    }
    ${ac} {
      height: 52px;
      padding: 7px 10px;
      font-size: 11px;
    }
  }
`,al=(0,f.U)(W).withConfig({displayName:"Steps__BuildLede",componentId:"sc-bc2fcbe8-18"})`
  @media (max-width: ${h.f.medium}) {
    margin-top: 8px;
    margin-bottom: 8px;
    font-size: 13px;
  }
`,am=(0,f.U)(X).withConfig({displayName:"Steps__BuildFooter",componentId:"sc-bc2fcbe8-19"})`
  @media (max-width: ${h.f.medium}) {
    margin-top: 10px;
    padding-top: 10px;
    gap: 6px;
    flex-wrap: nowrap;

    ${Y} {
      gap: 6px;
      flex-wrap: nowrap;
    }
    button {
      padding: 9px 10px;
      font-size: 11.5px;
      white-space: nowrap;
    }
  }
`,an=f.U.div.withConfig({displayName:"Steps__PhoneHidden",componentId:"sc-bc2fcbe8-20"})`
  @media (max-width: ${h.f.medium}) {
    display: none;
  }
`,ao=({connected:a,log:c,onConnect:e,onMistake:f,onHover:h,onAutoWire:i,onReset:j,onBack:k,onNext:l})=>{let[m,n]=(0,d.useState)(null),o=q.filter(b=>!a.has(r(b.a,b.b))),s=0===o.length,t=m&&!a.has(r(m.a,m.b))?m:null;return(0,b.jsxs)(U,{$wide:!0,$fullOnNarrow:!0,children:[(0,b.jsx)(F,{children:"Step 01 / 03 · Wire it up"}),(0,b.jsx)(an,{children:(0,b.jsx)(V,{children:"Build the robot"})}),(0,b.jsxs)(al,{children:[(0,b.jsx)(ah,{children:"A small autonomous survey boat, close to the ones I build. Drag (or tap) from port to port to run a wire. Get one wrong and you'll find out why."}),(0,b.jsx)(ai,{children:"Tap one port, then another, to run a wire. Orange is power, blue is signal."})]}),(0,b.jsx)(an,{children:(0,b.jsxs)(Z,{children:[(0,b.jsx)("span",{style:{"--c":B},children:"power"}),(0,b.jsx)("span",{style:{"--c":g.f.NeonBlue},children:"signal / data"})]})}),(0,b.jsx)(ag,{children:(0,b.jsx)(T,{connected:a,hint:t,onConnect:e,onMistake:f,onHover:h})}),(0,b.jsxs)(ak,{children:[(0,b.jsxs)(aj,{children:[(0,b.jsx)(_,{children:"Objectives"}),(0,b.jsx)(aa,{children:p.map(c=>{let d=q.filter(a=>a.goal===c.id).every(b=>a.has(r(b.a,b.b)));return(0,b.jsx)(ab,{$done:d,children:c.label},c.id)})})]}),(0,b.jsxs)("div",{children:[(0,b.jsx)(_,{children:"System log"}),(0,b.jsx)(ae,{lines:c})]})]}),(0,b.jsxs)(am,{children:[(0,b.jsxs)(Y,{children:[(0,b.jsxs)(I,{type:"button",onClick:k,"aria-label":"Back",children:["←",(0,b.jsx)(ah,{children:" Back"})]}),(0,b.jsx)(K,{type:"button",disabled:s,onClick:()=>n(o[0]??null),children:"Hint"}),(0,b.jsxs)(K,{type:"button",disabled:s,onClick:i,children:["Auto-wire",(0,b.jsx)(ah,{children:" it for me"})]}),(0,b.jsxs)(K,{type:"button",disabled:0===a.size,onClick:j,"aria-label":"Reset",children:[(0,b.jsx)(ah,{children:"Reset"}),(0,b.jsx)(ai,{children:"↺"})]})]}),(0,b.jsxs)(Y,{children:[(0,b.jsxs)(af,{children:[(0,b.jsx)("b",{children:q.length-o.length}),"/",q.length,(0,b.jsx)(ah,{children:" wires"})]}),(0,b.jsxs)(H,{type:"button",disabled:!s,onClick:l,children:["Next",(0,b.jsx)(ah,{children:": pick a controller"})," →"]})]})]})]})},ap=f.U.div.withConfig({displayName:"Steps__CardGrid",componentId:"sc-bc2fcbe8-21"})`
  display: grid;
  grid-template-columns: 1fr;
  gap: 10px;

  @media (min-width: ${h.f.small}) {
    grid-template-columns: 1fr 1fr;
  }
`,aq=f.U.button.withConfig({displayName:"Steps__Card",componentId:"sc-bc2fcbe8-22"})`
  text-align: left;
  font: inherit;
  color: inherit;
  cursor: pointer;
  padding: 14px 14px 12px;
  border-radius: 8px;
  background: ${a=>a.$selected?"rgba(0, 239, 255, 0.08)":"rgba(255,255,255,0.02)"};
  border: 1px solid ${a=>a.$selected?g.f.NeonBlue:"rgba(255, 255, 255, 0.14)"};
  transition: border-color 0.15s, background 0.15s;

  &:hover {
    border-color: ${g.f.NeonBlue};
  }
  &:focus-visible {
    outline: 2px solid ${g.f.NeonBlue};
    outline-offset: 2px;
  }

  h3 {
    margin: 4px 0 6px;
    font-size: 16px;
    color: #fff;
  }
  p {
    margin: 0 0 8px;
    font-size: 13px;
    line-height: 1.5;
    color: ${g.f.TextMuted};
  }
`,ar=f.U.span.withConfig({displayName:"Steps__Tag",componentId:"sc-bc2fcbe8-23"})`
  font-family: ${A};
  font-size: 10px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${a=>a.$warn?"#FFB547":g.f.NeonBlue};
`,as=f.U.div.withConfig({displayName:"Steps__Tuning",componentId:"sc-bc2fcbe8-24"})`
  margin-top: 14px;
  padding: 14px;
  border-radius: 8px;
  border: 1px dashed rgba(0, 239, 255, 0.3);
  display: grid;
  gap: 12px;
`,at=f.U.label.withConfig({displayName:"Steps__SliderRow",componentId:"sc-bc2fcbe8-25"})`
  display: grid;
  grid-template-columns: 34px 1fr 44px;
  align-items: center;
  gap: 12px;
  font-family: ${A};
  font-size: 12px;
  color: ${g.f.TextMuted};

  output {
    color: ${g.f.NeonBlue};
    text-align: right;
  }

  input[type="range"] {
    width: 100%;
    accent-color: ${g.f.NeonBlue};
  }
`,au=f.U.div.withConfig({displayName:"Steps__Presets",componentId:"sc-bc2fcbe8-26"})`
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  align-items: center;
  font-family: ${A};
  font-size: 11px;
  color: ${g.f.TextDim};
`,av=f.U.div.withConfig({displayName:"Steps__MissionBrief",componentId:"sc-bc2fcbe8-27"})`
  margin: 0 0 16px;
  font-family: ${A};
  font-size: 12px;
  line-height: 1.6;
  color: ${g.f.TextMuted};
  ${f.m`
    b {
      color: #fff;
      font-weight: 600;
    }
  `}
`,aw=[{name:"Tuned",kp:2.4,kd:.8},{name:"Twitchy",kp:4.5,kd:0},{name:"Sluggish",kp:.5,kd:1.4}],ax=({config:a,onChange:c,onBack:d,onDeploy:e})=>(0,b.jsxs)(U,{children:[(0,b.jsx)(F,{children:"Step 02 / 03 · Autonomy"}),(0,b.jsx)(V,{children:"Pick a controller"}),(0,b.jsx)(W,{children:"Decide how the boat steers. Each of the five buoys is a project of mine."}),(0,b.jsxs)(av,{children:[(0,b.jsx)("b",{children:"Mission:"})," 5 buoys · ≈150 m · cross-current"]}),(0,b.jsx)(ap,{role:"radiogroup","aria-label":"Controller",children:t.map(d=>(0,b.jsxs)(aq,{type:"button",role:"radio","aria-checked":a.id===d.id,$selected:a.id===d.id,onClick:()=>c({...a,id:d.id}),children:[(0,b.jsx)(ar,{$warn:"bangbang"===d.id,children:d.tag}),(0,b.jsx)("h3",{children:d.name}),(0,b.jsx)("p",{children:d.blurb})]},d.id))}),"pid"===a.id&&(0,b.jsxs)(as,{children:[(0,b.jsxs)(at,{children:["Kp",(0,b.jsx)("input",{type:"range",min:.2,max:5,step:.1,value:a.kp,onChange:b=>c({...a,kp:Number(b.target.value)})}),(0,b.jsx)("output",{children:a.kp.toFixed(1)})]}),(0,b.jsxs)(at,{children:["Kd",(0,b.jsx)("input",{type:"range",min:0,max:2,step:.05,value:a.kd,onChange:b=>c({...a,kd:Number(b.target.value)})}),(0,b.jsx)("output",{children:a.kd.toFixed(2)})]}),(0,b.jsxs)(au,{children:["presets:",aw.map(d=>(0,b.jsx)(K,{type:"button",$active:a.kp===d.kp&&a.kd===d.kd,onClick:()=>c({...a,kp:d.kp,kd:d.kd}),children:d.name},d.name))]})]}),(0,b.jsxs)(X,{children:[(0,b.jsx)(I,{type:"button",onClick:d,children:"← Rewire"}),(0,b.jsx)(H,{type:"button",onClick:e,children:"Deploy ▶"})]})]});var ay=a.i(9510),az=a.i(8066);let aA=f.U.div.withConfig({displayName:"RunHud__Hud",componentId:"sc-272e3ed8-0"})`
  position: absolute;
  inset: 0;
  z-index: 4;
  pointer-events: none;

  & > * {
    pointer-events: auto;
  }
`,aB=(0,f.U)(E).withConfig({displayName:"RunHud__HudPanel",componentId:"sc-272e3ed8-1"})`
  padding: 12px 14px;
  border-radius: 8px;
  font-family: ${A};
  font-size: 11.5px;
  color: ${g.f.TextMuted};
`,aC=f.U.div.withConfig({displayName:"RunHud__LeftColumn",componentId:"sc-272e3ed8-2"})`
  position: absolute;
  top: 68px;
  left: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 238px;

  @media (max-width: ${h.f.medium}) {
    display: none;
  }
`,aD=f.U.div.withConfig({displayName:"RunHud__RightColumn",componentId:"sc-272e3ed8-3"})`
  position: absolute;
  top: 68px;
  right: 12px;

  @media (max-width: ${h.f.medium}) {
    display: none;
  }
`,aE=f.U.div.withConfig({displayName:"RunHud__BottomRight",componentId:"sc-272e3ed8-4"})`
  position: absolute;
  right: 12px;
  bottom: 12px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 260px;

  @media (max-width: ${h.f.medium}) {
    display: none;
  }
`,aF=f.U.div.withConfig({displayName:"RunHud__BottomLeft",componentId:"sc-272e3ed8-5"})`
  position: absolute;
  left: 12px;
  bottom: 12px;
  width: min(420px, 34vw);

  @media (max-width: ${h.f.large}) {
    display: none;
  }
`,aG=f.U.div.withConfig({displayName:"RunHud__BottomCenter",componentId:"sc-272e3ed8-6"})`
  position: absolute;
  left: 50%;
  bottom: 14px;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
`,aH=f.U.div.withConfig({displayName:"RunHud__HideOnNarrow",componentId:"sc-272e3ed8-7"})`
  @media (max-width: ${h.f.medium}) {
    display: none;
  }
`,aI=f.U.div.withConfig({displayName:"RunHud__PanelTitle",componentId:"sc-272e3ed8-8"})`
  font-size: 10px;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: ${g.f.TextDim};
  margin-bottom: 8px;
  display: flex;
  justify-content: space-between;
`,aJ=f.U.div.withConfig({displayName:"RunHud__Metric",componentId:"sc-272e3ed8-9"})`
  display: flex;
  justify-content: space-between;
  padding: 2px 0;

  b {
    color: #fff;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
`,aK=f.U.div.withConfig({displayName:"RunHud__BarTrack",componentId:"sc-272e3ed8-10"})`
  position: relative;
  height: 5px;
  background: rgba(255, 255, 255, 0.08);
  border-radius: 3px;
  margin: 3px 0 6px;
  overflow: hidden;
`,aL=f.U.div.withConfig({displayName:"RunHud__BarFill",componentId:"sc-272e3ed8-11"})`
  position: absolute;
  top: 0;
  bottom: 0;
  background: ${a=>a.$c};
  border-radius: 3px;
`,aM=({value:a})=>{let c=50*Math.min(Math.abs(a),1);return(0,b.jsx)(aK,{children:(0,b.jsx)(aL,{$c:a>=0?g.f.NeonBlue:B,style:{left:a>=0?"50%":`${50-c}%`,width:`${c}%`}})})},aN=f.U.ol.withConfig({displayName:"RunHud__StationList",componentId:"sc-272e3ed8-12"})`
  list-style: none;
  margin: 0;
  padding: 0;
`,aO=f.U.li.withConfig({displayName:"RunHud__StationItem",componentId:"sc-272e3ed8-13"})`
  display: flex;
  gap: 8px;
  padding: 2px 0;
  color: ${a=>"done"===a.$state?C:"active"===a.$state?"#fff":g.f.TextDim};
  white-space: nowrap;

  span:first-child {
    width: 14px;
    flex: none;
  }
  span:last-child {
    overflow: hidden;
    text-overflow: ellipsis;
  }
`,aP=f.U.div.withConfig({displayName:"RunHud__Segmented",componentId:"sc-272e3ed8-14"})`
  display: flex;
  flex-wrap: wrap;
  gap: 4px;
`,aQ={xMin:-32,xMax:62,zMin:-10,zMax:104},aR={xMin:-60,xMax:62,zMin:-10,zMax:150},aS=(a,b)=>a/Math.max(b.xMax-b.xMin,b.zMax-b.zMin),aT=(a,b,c,d)=>{let e=aS(c,d);return[(d.xMax-a)*e+(c-(d.xMax-d.xMin)*e)/2,(d.zMax-b)*e]},aU=f.q`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.35; }
`,aV=f.U.circle.withConfig({displayName:"RunHud__KrakenBlip",componentId:"sc-272e3ed8-15"})`
  animation: ${aU} ${a=>a.$chasing?"0.5s":"1.6s"} ease-in-out infinite;
`,aW=f.U.svg.withConfig({displayName:"RunHud__MapSvg",componentId:"sc-272e3ed8-16"})`
  display: block;
  width: 190px;
  height: 190px;

  @media (max-width: ${h.f.medium}) {
    width: 116px;
    height: 116px;
  }
`,aX=a=>a.x<aQ.xMin+3||a.x>aQ.xMax-3||a.z<aQ.zMin+3||a.z>aQ.zMax-3||70>Math.hypot(a.x-ay.E.x,a.z-ay.E.z),aY=({t:a,stations:c,showPath:d,wide:e})=>{let f=a.secret,h=e?aR:aQ,i=aS(190,h),j=[[0,0],...c.map(a=>a.position)].map(([a,b])=>aT(a,b,190,h).join(",")).join(" "),k=a.trail.map(([a,b])=>aT(a,b,190,h).join(",")).join(" "),[l,m]=aT(a.x,a.z,190,h),n=-(180*a.psi)/Math.PI;return(0,b.jsx)(aB,{style:{padding:8},children:(0,b.jsxs)(aW,{viewBox:"0 0 190 190","aria-label":"Mission map",children:[(0,b.jsx)("rect",{width:190,height:190,fill:"rgba(0,0,0,0.25)",rx:"4"}),[...Array(10)].map((a,c)=>(0,b.jsxs)("g",{stroke:"rgba(0,239,255,0.07)",children:[(0,b.jsx)("line",{x1:190*c/10,y1:"0",x2:190*c/10,y2:190}),(0,b.jsx)("line",{x1:"0",y1:190*c/10,x2:190,y2:190*c/10})]},c)),d&&(0,b.jsx)("polyline",{points:j,fill:"none",stroke:"rgba(122,217,224,0.35)",strokeDasharray:"3 3"}),k&&(0,b.jsx)("polyline",{points:k,fill:"none",stroke:g.f.NeonBlue,strokeWidth:"1.5",strokeOpacity:"0.8"}),e&&(0,b.jsx)(aZ,{size:190,m:h}),f&&(0,b.jsx)(a_,{t:a,ex:f,size:190,m:h,scale:i,bx:l,by:m}),a.cthulhu&&(0,b.jsx)(a$,{t:a,size:190,m:h}),c.map((c,d)=>{let[e,f]=aT(c.position[0],c.position[1],190,h),i=a.visited[d];return(0,b.jsxs)("g",{children:[(0,b.jsx)("circle",{cx:e,cy:f,r:"5",fill:i?C:"none",stroke:i?C:"#fff",strokeWidth:"1.2"}),(0,b.jsx)("text",{x:e+8,y:f+3.5,fontSize:"9",fill:i?C:g.f.TextMuted,fontFamily:A,children:d+1})]},c.slug)}),(0,b.jsx)("g",{transform:`translate(${l} ${m}) rotate(${n})`,children:(0,b.jsx)("path",{d:"M 0 -7 L 5 6 L 0 3 L -5 6 Z",fill:"#fff"})}),(0,b.jsx)("text",{x:182,y:"14",fontSize:"9",textAnchor:"end",fill:g.f.TextDim,fontFamily:A,children:"N ↑"})]})})},aZ=({size:a,m:c})=>{let[d,e]=aT(az.H.xMax,az.H.zMax,a,c),[f,g]=aT(az.H.xMin,az.H.zMin,a,c);return(0,b.jsx)("rect",{x:Math.min(d,f),y:Math.min(e,g),width:Math.abs(f-d),height:Math.abs(g-e),fill:"none",stroke:B,strokeOpacity:"0.55",strokeDasharray:"4 3"})},a$=({t:a,size:c,m:d})=>{if(!a.cthulhu)return null;let[e,f]=aT(a.cthulhu.x,a.cthulhu.z,c,d);return(0,b.jsx)(aV,{$chasing:!0,cx:e,cy:f,r:6,fill:B})},a_=({t:a,ex:c,size:d,m:e,scale:f,bx:g,by:h})=>{let i=ay.u.filter(b=>36>Math.hypot(b.x-a.x,b.z-a.z)),j=c.kraken,k="chase"===j.mode||"alert"===j.mode,l="dive"!==j.mode&&(k||j.dist<36),[m,n]=aT(j.x,j.z,d,e),[o,p]=aT(ay.E.x,ay.E.z,d,e);return(0,b.jsxs)("g",{children:[(0,b.jsx)("circle",{cx:g,cy:h,r:36*f,fill:"rgba(0,239,255,0.03)",stroke:"rgba(0,239,255,0.18)",strokeDasharray:"2 3"}),i.map(c=>{let[g,h]=aT(c.x,c.z,d,e),i=1-Math.hypot(c.x-a.x,c.z-a.z)/36;return(0,b.jsx)("circle",{cx:g,cy:h,r:Math.max(1.2,c.r*f),fill:"#8fa3a8",fillOpacity:.25+.55*i},c.seed)}),c.found&&(0,b.jsx)("text",{x:o,y:p+4,fontSize:"11",textAnchor:"middle",fill:"#ffc35a",children:"★"}),l&&(0,b.jsx)(aV,{$chasing:k,cx:m,cy:n,r:k?4.5:3.5,fill:B})]})},a0=f.U.canvas.withConfig({displayName:"RunHud__SpecCanvas",componentId:"sc-272e3ed8-17"})`
  display: block;
  width: 100%;
  height: 88px;
  border-radius: 4px;
  background: #02080a;
`,a1=Array.from({length:64},(a,b)=>{let c;return c=Math.max(0,Math.min(1,b/63)),`rgb(${Math.round(255*(c<.7?0:(c-.7)/.3))},${Math.round(239*(c<.35?c/.35*.35:.35+(c-.35)/.65*.65))},${Math.round(255*Math.min(c<.5?.12+1.2*c:.72+(c-.5)*.56,1))})`}),a2=({world:a})=>{let c=(0,d.useRef)(null);return(0,d.useEffect)(()=>{let b=c.current;if(!b)return;let d=b.getContext("2d");if(!d)return;let e=b.width=240,f=b.height=88,g=f/64;d.fillStyle="#02080a",d.fillRect(0,0,e,f);let h=0,i=()=>{h=requestAnimationFrame(i);let c=a.getTelemetry();d.drawImage(b,-1,0);let j=(Math.abs(c.tl)+Math.abs(c.tr))/2,k=3+9*j,l=c.elapsed%1.3/.4,m=l<1,n=c.pingChirp?c.pingBin-5+9*l:c.pingBin;for(let a=0;a<64;a++){let b=.1+.16*Math.random();b+=.45*j*Math.exp(-a/9)+.6*j*Math.exp(-((a-k)**2)/.8)+.35*j*Math.exp(-((a-2*k)**2)/1.2),m&&c.secretPing>0&&(b+=.95*c.secretPing*Math.exp(-((a-(ay.$-5+9*l))**2)/.6)),m&&c.pingStrength>0&&(b+=.95*c.pingStrength*Math.exp(-((a-n)**2)/.6)),d.fillStyle=a1[Math.min(63,Math.max(0,Math.round(63*b)))],d.fillRect(e-1,f-(a+1)*g,1,g+.5)}};return h=requestAnimationFrame(i),()=>cancelAnimationFrame(h)},[a]),(0,b.jsx)(a0,{ref:c,"aria-label":"Live hydrophone spectrogram"})},a3=f.U.div.withConfig({displayName:"RunHud__Pip",componentId:"sc-272e3ed8-18"})`
  position: relative;
  height: 150px;
  border-radius: 4px;
  overflow: hidden;
  outline: 1px solid rgba(0, 239, 255, 0.25);
`,a4=(0,f.U)(aB).withConfig({displayName:"RunHud__PipPanel",componentId:"sc-272e3ed8-19"})`
  background: transparent;
  backdrop-filter: none;
  -webkit-backdrop-filter: none;
  box-shadow: none;
  padding: 0;
  border: none;

  ${aI} {
    background: rgba(10, 16, 18, 0.85);
    padding: 5px 8px;
    border-radius: 4px 4px 0 0;
    margin: 0;
  }
`,a5=f.U.div.withConfig({displayName:"RunHud__Box",componentId:"sc-272e3ed8-20"})`
  position: absolute;
  border: 1.5px solid ${C};
  transition: all 0.1s linear;

  span {
    position: absolute;
    left: -1.5px;
    bottom: 100%;
    background: ${C};
    color: #04210f;
    font-size: 9px;
    padding: 1px 4px;
    white-space: nowrap;
  }
`,a6=f.U.div.withConfig({displayName:"RunHud__Crosshair",componentId:"sc-272e3ed8-21"})`
  position: absolute;
  left: 50%;
  top: 50%;
  width: 18px;
  height: 18px;
  transform: translate(-50%, -50%);
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: 50%;
`,a7=(0,f.U)(E).withConfig({displayName:"RunHud__CardWrap",componentId:"sc-272e3ed8-22"})`
  position: absolute;
  z-index: 6;
  left: 8px;
  right: 8px;
  bottom: 8px;
  max-height: 72dvh;
  overflow-y: auto;
  padding: 18px;
  animation: ${D} 0.4s ease both;
  border-color: rgba(125, 255, 176, 0.35);

  @media (min-width: ${h.f.medium}) {
    left: auto;
    right: 290px;
    bottom: auto;
    top: 50%;
    transform: translateY(-50%);
    width: 430px;
    max-height: 84dvh;
    animation: none;
  }
  @media (min-width: ${h.f.medium}) and (max-width: ${h.f.large}) {
    right: 12px;
  }
`,a8=f.U.div.withConfig({displayName:"RunHud__CardMedia",componentId:"sc-272e3ed8-23"})`
  margin: 0 0 14px;
  border-radius: 6px;
  overflow: hidden;
  aspect-ratio: 16 / 9;
  background: #0a1214;

  img,
  video {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
`,a9=f.U.div.withConfig({displayName:"RunHud__MediaFallback",componentId:"sc-272e3ed8-24"})`
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${A};
  font-size: 12px;
  color: ${g.f.TextDim};
  background: repeating-linear-gradient(
    45deg,
    rgba(0, 239, 255, 0.04) 0 10px,
    transparent 10px 20px
  );
`,ba=f.U.h3.withConfig({displayName:"RunHud__CardTitle",componentId:"sc-272e3ed8-25"})`
  font-size: 20px;
  line-height: 1.25;
  margin: 6px 0 8px;
  color: #fff;
`,bb=f.U.p.withConfig({displayName:"RunHud__CardText",componentId:"sc-272e3ed8-26"})`
  margin: 0 0 12px;
  font-size: 14px;
  line-height: 1.6;
  color: ${g.f.TextMuted};
`,bc=f.U.dl.withConfig({displayName:"RunHud__Facts",componentId:"sc-272e3ed8-27"})`
  margin: 0 0 16px;
  font-size: 12.5px;

  div {
    display: grid;
    grid-template-columns: 112px 1fr;
    gap: 10px;
    padding: 6px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.08);
  }
  dt {
    font-family: ${A};
    font-size: 10.5px;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    color: ${g.f.TextDim};
    padding-top: 2px;
  }
  dd {
    margin: 0;
    color: ${g.f.TextRegular};
    line-height: 1.45;
  }
`,bd=f.U.div.withConfig({displayName:"RunHud__CardActions",componentId:"sc-272e3ed8-28"})`
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  justify-content: space-between;
`,be=(0,f.U)(e.default).withConfig({displayName:"RunHud__ReadLink",componentId:"sc-272e3ed8-29"})`
  font-family: ${A};
  font-size: 12px;
  color: ${g.f.NeonBlue};
  text-decoration: none;
  align-self: center;

  &:hover {
    text-decoration: underline;
  }
`,bf=({station:a,index:c,total:e,isLast:f,onContinue:g})=>{let h=(0,d.useRef)(null);(0,d.useEffect)(()=>{h.current?.focus({preventScroll:!0})},[a.slug]);let i=a.media;return(0,b.jsxs)(a7,{role:"dialog","aria-label":a.title,children:[(0,b.jsx)(a8,{children:i?.type==="video"?(0,b.jsx)("video",{src:i.src,poster:i.poster,autoPlay:!0,muted:!0,loop:!0,playsInline:!0,"aria-label":i.alt}):i?.src?(0,b.jsx)("img",{src:i.src,alt:i.alt??""}):(0,b.jsx)(a9,{children:"[ no photos yet · ISS flight hardware ]"})}),(0,b.jsxs)(F,{children:["Station ",c+1,"/",e," · ",a.kicker]}),(0,b.jsx)(ba,{children:a.title}),(0,b.jsx)(bb,{children:a.result}),a.facts.length>0&&(0,b.jsx)(bc,{children:a.facts.map(a=>(0,b.jsxs)("div",{children:[(0,b.jsx)("dt",{children:a.label}),(0,b.jsx)("dd",{children:a.value})]},a.label))}),(0,b.jsxs)(bd,{children:[(0,b.jsx)(be,{href:`/projects/${a.slug}`,target:"_blank",children:"Read the full write-up ↗"}),(0,b.jsx)(H,{ref:h,type:"button",onClick:g,children:f?"Finish mission ✓":"Continue mission →"})]})]})},bg="#ffc35a",bh=(0,f.U)(a7).withConfig({displayName:"RunHud__TreasureWrap",componentId:"sc-272e3ed8-30"})`
  border-color: rgba(255, 195, 90, 0.5);
  box-shadow: 0 0 60px rgba(255, 195, 90, 0.12), 0 20px 60px rgba(0, 0, 0, 0.45);

  ${F} {
    color: ${bg};
  }
`,bi=f.U.div.withConfig({displayName:"RunHud__TagStage",componentId:"sc-272e3ed8-31"})`
  margin: 0 0 16px;
  border-radius: 6px;
  aspect-ratio: 16 / 7;
  display: flex;
  align-items: center;
  justify-content: center;
  background: radial-gradient(ellipse at 50% 60%, rgba(255, 195, 90, 0.22), rgba(10, 18, 20, 0.9) 70%);
`,bj=f.U.div.withConfig({displayName:"RunHud__EarTag",componentId:"sc-272e3ed8-32"})`
  position: relative;
  margin-top: 26px;
  width: 150px;
  height: 104px;
  background: #f5c518;
  border-radius: 18px 18px 44px 44px;
  transform: rotate(-7deg);
  box-shadow: inset 0 -6px 0 rgba(0, 0, 0, 0.12), 0 10px 30px rgba(0, 0, 0, 0.45);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-family: ${A};
  font-weight: 800;
  font-size: 22px;
  line-height: 1.05;
  letter-spacing: 0.04em;
  color: #1b1b1b;

  /* The neck the tag hangs from, with its hole. */
  &::before {
    content: "";
    position: absolute;
    left: 50%;
    top: -30px;
    width: 48px;
    height: 40px;
    transform: translateX(-50%);
    background: #f5c518;
    border-radius: 14px 14px 4px 4px;
  }
  &::after {
    content: "";
    position: absolute;
    left: 50%;
    top: -20px;
    width: 14px;
    height: 14px;
    transform: translateX(-50%);
    border-radius: 50%;
    background: #0a1214;
  }
`,bk=({onClose:a,closeLabel:c,onDebrief:e})=>{let f=(0,d.useRef)(null);return(0,d.useEffect)(()=>{f.current?.focus({preventScroll:!0})},[]),(0,b.jsxs)(bh,{role:"dialog","aria-label":w,children:[(0,b.jsx)(bi,{"aria-hidden":"true",children:(0,b.jsx)(bj,{children:"BIG GRIFF".split(" ").map(a=>(0,b.jsxs)(d.default.Fragment,{children:[a,(0,b.jsx)("br",{})]},a))})}),(0,b.jsx)(F,{children:"Easter egg"}),(0,b.jsx)(ba,{children:w}),(0,b.jsxs)(bb,{children:["I once helped birth a calf. The calf was named Big Griff."," ","Mention Big Griff when you get in touch."]}),(0,b.jsxs)(bd,{style:{justifyContent:"flex-start"},children:[(0,b.jsx)(H,{as:"a",ref:f,href:"/home#contact-title",target:"_blank",children:"Get in touch ↗"}),(0,b.jsx)(J,{href:v,target:"_blank",rel:"noopener noreferrer",children:"LinkedIn"})]}),(0,b.jsxs)(bd,{style:{marginTop:14,justifyContent:"flex-start"},children:[(0,b.jsx)(K,{type:"button",onClick:a,children:c}),e&&(0,b.jsx)(K,{type:"button",onClick:e,children:"Back to debrief"})]})]})},bl=f.U.div.withConfig({displayName:"RunHud__Pad",componentId:"sc-272e3ed8-33"})`
  display: grid;
  grid-template-columns: repeat(3, 54px);
  grid-template-rows: repeat(2, 54px);
  gap: 6px;
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
`,bm=f.U.button.withConfig({displayName:"RunHud__PadKey",componentId:"sc-272e3ed8-34"})`
  font-size: 18px;
  border-radius: 8px;
  border: 1px solid ${a=>a.$on?g.f.NeonBlue:"rgba(255,255,255,0.25)"};
  background: ${a=>a.$on?"rgba(0,239,255,0.2)":"rgba(10,16,18,0.75)"};
  color: #fff;
  cursor: pointer;
  touch-action: none;
`,bn=`(max-width: ${h.f.medium}), (pointer: coarse)`,bo=f.U.div.withConfig({displayName:"RunHud__PadOnly",componentId:"sc-272e3ed8-35"})`
  @media ${bn} {
    display: none;
  }
`,bp=f.U.div.withConfig({displayName:"RunHud__StickZone",componentId:"sc-272e3ed8-36"})`
  display: none;

  @media ${bn} {
    display: block;
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    height: 46%;
    touch-action: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-touch-callout: none;
  }
`,bq=f.U.div.withConfig({displayName:"RunHud__StickHint",componentId:"sc-272e3ed8-37"})`
  position: absolute;
  left: 50%;
  bottom: ${202}px;
  transform: translateX(-50%);
  font-family: ${A};
  font-size: 10.5px;
  letter-spacing: 0.08em;
  color: ${g.f.TextDim};
  white-space: nowrap;
  pointer-events: none;
`,br=f.U.div.withConfig({displayName:"RunHud__StickBase",componentId:"sc-272e3ed8-38"})`
  position: absolute;
  pointer-events: none;
  width: ${124}px;
  height: ${124}px;
  border-radius: 50%;
  border: 1px solid ${a=>a.$on?g.f.NeonBlue:"rgba(255,255,255,0.25)"};
  background: radial-gradient(circle, rgba(0, 239, 255, 0.08) 0%, rgba(10, 16, 18, 0.7) 70%);
  opacity: ${a=>a.$on?1:.7};

  &::before,
  &::after {
    content: "";
    position: absolute;
    background: rgba(255, 255, 255, 0.12);
  }
  &::before {
    left: 50%;
    top: 14px;
    bottom: 14px;
    width: 1px;
  }
  &::after {
    top: 50%;
    left: 14px;
    right: 14px;
    height: 1px;
  }
`,bs=f.U.div.withConfig({displayName:"RunHud__StickKnob",componentId:"sc-272e3ed8-39"})`
  position: absolute;
  z-index: 1;
  left: ${36}px;
  top: ${36}px;
  width: ${52}px;
  height: ${52}px;
  border-radius: 50%;
  border: 1px solid ${g.f.NeonBlue};
  background: ${a=>a.$on?"rgba(0, 239, 255, 0.45)":"rgba(0, 239, 255, 0.2)"};
  box-shadow: 0 0 14px rgba(0, 239, 255, 0.35);
  pointer-events: none;
`,bt={up:!1,down:!1,left:!1,right:!1,brake:!0},bu=({onChange:a})=>{let c=(0,d.useRef)(null),e=(0,d.useRef)(null),f=(0,d.useRef)({x:0,y:0}),[g,h]=(0,d.useState)(null),i=(0,d.useRef)(a);(0,d.useEffect)(()=>{i.current=a},[a]),(0,d.useEffect)(()=>()=>i.current(bt),[]);let j=a=>{let b=c.current?.getBoundingClientRect();return{x:a.clientX-(b?.left??0),y:a.clientY-(b?.top??0)}},k=b=>{var c,d;let e,g=b.x-f.current.x,i=b.y-f.current.y,j=Math.hypot(g,i);if(j>49){let a=1-49/j;f.current={x:f.current.x+g*a,y:f.current.y+i*a},g*=1-a,i*=1-a}h({ox:f.current.x,oy:f.current.y,kx:g,ky:i}),c=g,d=i,a({up:!1,down:!1,left:!1,right:!1,stickX:(e=a=>Math.sign(a)*Math.max(0,(Math.abs(a)-.1)/.9))(c/49),stickY:e(-d/49)})},l=b=>{b.pointerId===e.current&&(e.current=null,h(null),a(bt))};return(0,b.jsxs)(bp,{ref:c,role:"application","aria-label":"Drive joystick: touch and drag up to go forward, sideways to turn, let go to stop",onPointerDown:a=>{null===e.current&&(a.preventDefault(),e.current=a.pointerId,a.currentTarget.setPointerCapture(a.pointerId),f.current=j(a),k(f.current))},onPointerMove:a=>{a.pointerId===e.current&&k(j(a))},onPointerUp:l,onPointerCancel:l,onLostPointerCapture:l,onContextMenu:a=>a.preventDefault(),children:[!g&&(0,b.jsx)(bq,{children:"DRAG TO DRIVE · LET GO TO STOP"}),(0,b.jsx)(br,{$on:!!g,style:g?{left:g.ox-62,top:g.oy-62}:{left:"calc(50% - 62px)",bottom:70},children:(0,b.jsx)(bs,{$on:!!g,style:g?{transform:`translate(${g.kx}px, ${g.ky}px)`}:void 0})})]})},bv=f.U.div.withConfig({displayName:"RunHud__Hint",componentId:"sc-272e3ed8-40"})`
  font-family: ${A};
  font-size: 11px;
  color: ${g.f.TextMuted};
  background: rgba(10, 16, 18, 0.7);
  padding: 5px 10px;
  border-radius: 4px;
`,bw=({input:a,onChange:c})=>{let d=b=>({onPointerDown:d=>{d.target.setPointerCapture(d.pointerId),c({...a,[b]:!0})},onPointerUp:()=>c({...a,[b]:!1}),onPointerCancel:()=>c({...a,[b]:!1}),onContextMenu:a=>a.preventDefault()});return(0,b.jsxs)(bl,{"aria-label":"Drive controls",children:[(0,b.jsx)("span",{}),(0,b.jsx)(bm,{type:"button","aria-label":"Forward",$on:a.up,...d("up"),children:"▲"}),(0,b.jsx)("span",{}),(0,b.jsx)(bm,{type:"button","aria-label":"Turn left",$on:a.left,...d("left"),children:"◀"}),(0,b.jsx)(bm,{type:"button","aria-label":"Reverse",$on:a.down,...d("down"),children:"▼"}),(0,b.jsx)(bm,{type:"button","aria-label":"Turn right",$on:a.right,...d("right"),children:"▶"})]})},bx=f.U.div.withConfig({displayName:"RunHud__Alarm",componentId:"sc-272e3ed8-41"})`
  position: absolute;
  top: 64px;
  left: 50%;
  transform: translateX(-50%);
  padding: 6px 14px;
  border-radius: 4px;
  border: 1px solid ${B};
  background: rgba(40, 10, 6, 0.8);
  color: ${B};
  font-family: ${A};
  font-size: 12px;
  letter-spacing: 0.1em;
  white-space: nowrap;
  animation: ${aU} 0.7s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
  @media (max-width: ${h.f.medium}) {
    top: 58px;
    font-size: 11px;
    padding: 5px 10px;
  }
`,by=a=>`${Math.floor(a/60)}:${String(Math.floor(a%60)).padStart(2,"0")}`,bz=(0,f.U)(E).withConfig({displayName:"RunHud__Debrief",componentId:"sc-272e3ed8-42"})`
  position: absolute;
  z-index: 6;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: min(560px, calc(100vw - 16px));
  max-height: calc(100dvh - 90px);
  overflow-y: auto;
  padding: 26px 24px 22px;
  margin-top: 24px;
`,bA=f.U.div.withConfig({displayName:"RunHud__StatGrid",componentId:"sc-272e3ed8-43"})`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.08);
  border-radius: 6px;
  overflow: hidden;
  margin: 16px 0 18px;

  @media (min-width: ${h.f.small}) {
    grid-template-columns: repeat(4, 1fr);
  }

  div {
    background: rgba(10, 16, 18, 0.9);
    padding: 12px;
  }
  b {
    display: block;
    font-size: 18px;
    color: #fff;
    font-variant-numeric: tabular-nums;
  }
  span {
    font-family: ${A};
    font-size: 10.5px;
    color: ${g.f.TextDim};
  }
`,bB=f.U.ol.withConfig({displayName:"RunHud__DebriefList",componentId:"sc-272e3ed8-44"})`
  margin: 0 0 20px;
  padding: 0;
  list-style: none;
  font-size: 14px;

  li {
    padding: 7px 0;
    border-top: 1px solid rgba(255, 255, 255, 0.07);
    display: flex;
    gap: 12px;
  }
  li span {
    font-family: ${A};
    color: ${C};
  }
  a {
    color: #fff;
    text-decoration: none;
  }
  a:hover {
    color: ${g.f.NeonBlue};
  }
`,bC=f.U.div.withConfig({displayName:"RunHud__DebriefActions",componentId:"sc-272e3ed8-45"})`
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
`,bD=f.U.div.withConfig({displayName:"RunHud__Mystery",componentId:"sc-272e3ed8-46"})`
  display: flex;
  gap: 14px;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  margin: 0 0 18px;
  padding: 12px 14px;
  border-radius: 6px;
  border: 1px dashed ${a=>a.$found?"rgba(255, 195, 90, 0.5)":"rgba(0, 239, 255, 0.45)"};
  background: ${a=>a.$found?"rgba(255, 195, 90, 0.06)":"rgba(0, 239, 255, 0.05)"};
  font-size: 13px;
  line-height: 1.55;
  color: ${g.f.TextMuted};

  & > div {
    flex: 1 1 260px;
  }
`,bE=f.U.div.withConfig({displayName:"RunHud__MysteryLabel",componentId:"sc-272e3ed8-47"})`
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 4px;
  font-family: ${A};
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${g.f.NeonBlue};
`,bF=f.U.span.withConfig({displayName:"RunHud__Blip",componentId:"sc-272e3ed8-48"})`
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: ${g.f.NeonBlue};
  box-shadow: 0 0 8px ${g.f.NeonBlue};
  animation: ${aU} 1.1s ease-in-out infinite;
`,bG=({stations:a,stats:c,smoke:d,onReplay:f,onInvestigate:g,treasureFound:h})=>{let i;return(0,b.jsxs)(bz,{role:"dialog","aria-label":"Mission complete",children:[(0,b.jsxs)(F,{children:["Mission complete · ",(i=c.controller,t.find(a=>a.id===i)?.name??i)]}),(0,b.jsx)("h2",{style:{margin:"8px 0 0",fontSize:26,color:"#fff"},children:"That's the tour."}),(0,b.jsxs)(bA,{children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("b",{children:by(c.elapsed)}),(0,b.jsx)("span",{children:"mission time"})]}),(0,b.jsxs)("div",{children:[(0,b.jsxs)("b",{children:[c.distance.toFixed(0)," m"]}),(0,b.jsx)("span",{children:"distance"})]}),(0,b.jsxs)("div",{children:[(0,b.jsxs)("b",{children:[c.battery.toFixed(0),"%"]}),(0,b.jsx)("span",{children:"battery left"})]}),(0,b.jsxs)("div",{children:[(0,b.jsx)("b",{children:d}),(0,b.jsx)("span",{children:"magic smoke events"})]})]}),(0,b.jsxs)(bD,{$found:h,children:[h?(0,b.jsxs)("div",{children:[(0,b.jsx)(bE,{style:{color:bg},children:"★ Easter egg found"}),"Mention Big Griff when you get in touch."]}):(0,b.jsxs)("div",{children:[(0,b.jsxs)(bE,{children:[(0,b.jsx)(bF,{})," Unlisted pinger · ",ay.W," kHz"]}),"Something off the chart is chirping."]}),(0,b.jsx)(K,{type:"button",onClick:g,children:h?"Back out":"Investigate →"})]}),(0,b.jsx)(bB,{children:a.map(a=>(0,b.jsxs)("li",{children:[(0,b.jsx)("span",{children:"✓"}),(0,b.jsx)(e.default,{href:`/projects/${a.slug}`,children:a.title})]},a.slug))}),(0,b.jsxs)(bC,{children:[(0,b.jsx)(H,{as:"a",href:u,children:"See everything →"}),(0,b.jsx)(J,{href:"/GriffinStaples_Resume.pdf",target:"_blank",children:"Résumé"}),(0,b.jsx)(J,{href:v,target:"_blank",rel:"noopener noreferrer",children:"LinkedIn"}),(0,b.jsx)(J,{as:"button",type:"button",onClick:f,children:"↻ Try another controller"})]})]})},bH=({world:a,stations:c,config:e,onConfigChange:f,camMode:h,onCamMode:i,log:j,teleop:k,onTeleop:l,activeStation:m,onContinue:n,explore:o,treasureOpen:p,onCloseTreasure:q,onDebrief:r})=>{let[s,u]=(0,d.useState)(()=>a.getTelemetry()),v=(a=>{let[b,c]=(0,d.useState)(!1);return(0,d.useEffect)(()=>{let b=window.matchMedia(a),d=()=>c(b.matches);return d(),b.addEventListener("change",d),()=>b.removeEventListener("change",d)},[a]),b})(bn),[w,x]=(0,d.useState)(()=>o||aX(a.getTelemetry())),y=(0,d.useRef)(null);(0,d.useEffect)(()=>{let b=window.setInterval(()=>{let b=a.getTelemetry();u(b),aX(b)&&x(!0)},100);return()=>window.clearInterval(b)},[a]),(0,d.useEffect)(()=>(a.setPipElement(y.current),()=>a.setPipElement(null)),[a]);let z=c.length,A=s.visited.filter(Boolean).length,D="teleop"===e.id,E=(-(180*s.psi)/Math.PI%360+360)%360,F=D?-1:Math.min(s.targetIndex,z-1),G=Math.round(24*s.pingStrength),H=s.secret,I=H?.kraken,J=I?.mode==="chase"||I?.mode==="alert",L=s.cthulhu?`⚠ SOMETHING HUGE \xb7 ${s.cthulhu.dist.toFixed(0)} m`:s.edge<0?"⚠ OUTSIDE SURVEY AREA":J&&I?`⚠ LARGE CONTACT \xb7 ${I.dist.toFixed(0)} m`:s.edge<az.R?"⚠ LEAVING SURVEY AREA":null,M=!!I&&"dive"!==I.mode&&I.dist<36;return(0,b.jsxs)(aA,{children:[L&&(0,b.jsx)(bx,{role:"status",children:L}),(0,b.jsxs)(aC,{children:[(0,b.jsx)(aH,{children:o?(0,b.jsxs)(aB,{children:[(0,b.jsxs)(aI,{children:[(0,b.jsxs)("span",{children:["Uncharted · ",ay.W," kHz"]}),(0,b.jsx)("span",{style:{color:H?.found?bg:g.f.NeonBlue},children:H?.found?"FOUND":"?"})]}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"signal"}),(0,b.jsxs)("b",{children:[G," dB"]})]}),(0,b.jsx)(aK,{children:(0,b.jsx)(aL,{$c:g.f.NeonBlue,style:{left:0,width:`${100*s.pingStrength}%`}})}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"sonar"}),(0,b.jsx)("b",{style:{color:M?B:void 0},children:M&&I?`contact ${I.dist.toFixed(0)} m`:"clear"})]})]}):(0,b.jsxs)(aB,{children:[(0,b.jsxs)(aI,{children:[(0,b.jsx)("span",{children:"Mission"}),(0,b.jsxs)("span",{style:{color:g.f.NeonBlue},children:[A,"/",z]})]}),(0,b.jsx)(aH,{children:(0,b.jsx)(aN,{children:c.map((a,c)=>{let d=s.visited[c]?"done":D||c===s.targetIndex?"active":"todo";return(0,b.jsxs)(aO,{$state:d,children:[(0,b.jsx)("span",{children:s.visited[c]?"✓":"active"===d?"›":"·"}),(0,b.jsx)("span",{children:a.shortTitle})]},a.slug)})})}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:D?"nearest":"next wp"}),(0,b.jsxs)("b",{children:[s.distToTarget.toFixed(1)," m"]})]}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"time"}),(0,b.jsx)("b",{children:by(s.elapsed)})]})]})}),(0,b.jsxs)(aB,{children:[(0,b.jsxs)(aI,{children:[(0,b.jsx)("span",{children:"Telemetry"}),(0,b.jsx)("span",{style:{color:s.ghost?g.f.NeonBlue:void 0},children:s.ghost?"GHOST":s.holding?"HOLD":D?"MANUAL":"AUTO"})]}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"speed"}),(0,b.jsxs)("b",{children:[s.u.toFixed(2)," m/s"]})]}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"heading"}),(0,b.jsxs)("b",{children:[E.toFixed(0).padStart(3,"0"),"°"]})]}),(0,b.jsxs)(aH,{children:[!D&&(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"cross-track"}),(0,b.jsxs)("b",{children:[s.xte.toFixed(2)," m"]})]}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"thrust L"}),(0,b.jsxs)("b",{children:[Math.round(100*s.tl),"%"]})]}),(0,b.jsx)(aM,{value:s.tl}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"thrust R"}),(0,b.jsxs)("b",{children:[Math.round(100*s.tr),"%"]})]}),(0,b.jsx)(aM,{value:s.tr})]}),(0,b.jsxs)(aJ,{children:[(0,b.jsx)("span",{children:"battery"}),(0,b.jsxs)("b",{children:[s.battery.toFixed(0),"%"]})]}),(0,b.jsx)(aK,{children:(0,b.jsx)(aL,{$c:s.battery>25?C:B,style:{left:0,width:`${s.battery}%`}})})]}),!o&&(0,b.jsx)(aH,{children:(0,b.jsxs)(aB,{children:[(0,b.jsx)(aI,{children:(0,b.jsx)("span",{children:"Controller · live swap"})}),(0,b.jsx)(aP,{children:t.map(a=>(0,b.jsx)(K,{type:"button",$active:e.id===a.id,onClick:()=>{var b;let c;b=a.id,c=aw[0],f("pid"===b&&"pid"!==e.id?{id:b,kp:c.kp,kd:c.kd}:{...e,id:b})},children:"bangbang"===a.id?"bang-bang":"pursuit"===a.id?"pursuit":"pid"===a.id?"PID":"manual"},a.id))})]})})]}),(0,b.jsx)(aD,{children:(0,b.jsx)(aY,{t:s,stations:c,showPath:!D,wide:w||o})}),(0,b.jsxs)(aE,{children:[(0,b.jsxs)(a4,{children:[(0,b.jsxs)(aI,{children:[(0,b.jsx)("span",{children:"CAM0 · bow"}),(0,b.jsx)("span",{children:s.detections.length?`${s.detections.length} det`:"no det"})]}),(0,b.jsxs)(a3,{ref:y,children:[(0,b.jsx)(a6,{}),s.detections.map(a=>(0,b.jsx)(a5,{style:{left:`${100*a.x}%`,top:`${100*a.y}%`,width:`${100*a.w}%`,height:`${100*a.h}%`},children:(0,b.jsxs)("span",{children:[a.label," ",a.conf.toFixed(2)]})},a.label))]})]}),(0,b.jsxs)(aB,{children:[(0,b.jsxs)(aI,{children:[(0,b.jsx)("span",{children:"Hydrophone · 0–48 kHz"}),(0,b.jsx)("span",{style:{color:s.pingStrength>.05?g.f.NeonBlue:void 0},children:s.pingStrength>.05?`${G} dB SNR`:"listening"})]}),(0,b.jsx)(a2,{world:a}),(0,b.jsxs)(aJ,{style:{marginTop:6},children:[(0,b.jsx)("span",{children:"pinger brg"}),(0,b.jsx)("b",{children:s.pingStrength>.05?`${s.pingBearing>=0?"+":""}${s.pingBearing.toFixed(0)}\xb0 rel`:"—"})]})]})]}),(0,b.jsx)(aF,{children:(0,b.jsx)(ae,{lines:j.slice(-30),style:{height:104}})}),null===m&&!p&&D&&v&&(0,b.jsx)(bu,{onChange:l}),null===m&&!p&&(0,b.jsxs)(aG,{children:[D&&(0,b.jsx)(bo,{children:(0,b.jsx)(bw,{input:k,onChange:l})}),D&&(0,b.jsx)(aH,{children:(0,b.jsx)(bv,{children:"WASD / arrows · C camera"})}),(0,b.jsxs)(aP,{style:{flexWrap:"nowrap"},children:[(0,b.jsxs)(K,{type:"button",onClick:()=>i("chase"===h?"overview":"chase"),children:["cam: ",h]}),o&&(0,b.jsx)(K,{type:"button",onClick:r,children:"← debrief"})]}),!D&&F>=0&&(0,b.jsx)(aH,{children:(0,b.jsxs)(bv,{children:["→ ",c[F].shortTitle]})})]}),null!==m&&(0,b.jsx)(bf,{station:c[m],index:m,total:z,isLast:s.visited.filter((a,b)=>a||b===m).length===z,onContinue:n}),p&&(0,b.jsx)(bk,{onClose:q,closeLabel:o?"Keep exploring":"Back to the mission",onDebrief:o?r:void 0})]})},bI=(0,f.U)(bz).withConfig({displayName:"RunHud__LostPanel",componentId:"sc-272e3ed8-49"})`
  width: min(440px, calc(100vw - 16px));
  border-color: rgba(255, 107, 74, 0.45);
  text-align: center;
`,bJ=f.U.div.withConfig({displayName:"RunHud__LostActions",componentId:"sc-272e3ed8-50"})`
  display: flex;
  flex-direction: column;
  gap: 10px;

  & > * {
    width: 100%;
    box-sizing: border-box;
    white-space: normal;
    line-height: 1.4;
    text-align: center;
  }
`,bK=({cause:a,onRevive:c,onRetry:e})=>{let f=(0,d.useRef)(null);return(0,d.useEffect)(()=>{f.current?.focus({preventScroll:!0})},[]),(0,b.jsxs)(bI,{role:"alertdialog","aria-label":x.title,children:[(0,b.jsx)("h2",{style:{margin:"0 0 8px",fontSize:28,color:"#fff"},children:x.title}),(0,b.jsx)("p",{style:{margin:"0 0 20px",color:g.f.TextMuted,fontSize:15,lineHeight:1.55},children:x[a].text}),(0,b.jsxs)(bJ,{children:[(0,b.jsxs)(H,{ref:f,type:"button",onClick:c,children:["👻 ",x.revive]}),(0,b.jsx)(I,{type:"button",onClick:e,children:x[a].retry}),(0,b.jsx)(J,{href:u,children:x.skip})]})]})},bL=f.U.div.withConfig({displayName:"Playground__Stage",componentId:"sc-b1f5e4e6-0"})`
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #071114;
  color: ${g.f.TextRegular};

  & > canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    display: block;
  }
`,bM=f.U.div.withConfig({displayName:"Playground__LabelLayer",componentId:"sc-b1f5e4e6-1"})`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
  overflow: hidden;

  .station-label {
    position: absolute;
    left: 0;
    top: 0;
    display: flex;
    gap: 6px;
    align-items: center;
    padding: 4px 8px;
    border-radius: 3px;
    background: rgba(7, 17, 20, 0.72);
    border: 1px solid rgba(255, 255, 255, 0.15);
    font-family: ${A};
    font-size: 11px;
    color: ${g.f.TextMuted};
    white-space: nowrap;
    transition: opacity 0.2s;
    will-change: transform;
  }
  .station-label.active {
    border-color: ${g.f.NeonBlue};
    color: #fff;
  }
  .station-label.visited {
    border-color: rgba(125, 255, 176, 0.5);
    color: ${C};
  }
  .station-num {
    color: ${g.f.NeonBlue};
  }
  .station-label.visited .station-num {
    color: ${C};
  }
  .station-dist {
    color: ${g.f.TextDim};
  }
  .station-label.compact .station-name {
    display: none;
  }
`,bN=f.U.div.withConfig({displayName:"Playground__Vignette",componentId:"sc-b1f5e4e6-2"})`
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 1;
  background: radial-gradient(ellipse at 60% 50%, transparent 40%, rgba(3, 8, 10, 0.65) 100%);
`,bO=f.U.div.withConfig({displayName:"Playground__TopBar",componentId:"sc-b1f5e4e6-3"})`
  position: absolute;
  z-index: 7;
  top: 0;
  left: 0;
  right: 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  font-family: ${A};
  font-size: 12px;
  letter-spacing: 0.06em;
  pointer-events: none;

  & > * {
    pointer-events: auto;
  }

  @media (min-width: ${h.f.medium}) {
    padding: 18px 24px;
  }
`,bP=f.U.button.withConfig({displayName:"Playground__Brand",componentId:"sc-b1f5e4e6-4"})`
  all: unset;
  cursor: pointer;
  color: #fff;
  letter-spacing: 0.08em;

  span {
    color: ${g.f.TextDim};
  }
`,bQ=f.U.ol.withConfig({displayName:"Playground__Stepper",componentId:"sc-b1f5e4e6-5"})`
  display: none;
  list-style: none;
  margin: 0;
  padding: 0;
  gap: 18px;
  color: ${g.f.TextDim};

  @media (min-width: ${h.f.medium}) {
    display: flex;
  }
`,bR=f.U.li.withConfig({displayName:"Playground__StepItem",componentId:"sc-b1f5e4e6-6"})`
  color: ${a=>"now"===a.$state?g.f.NeonBlue:"done"===a.$state?C:g.f.TextDim};
`,bS=(0,f.U)(e.default).withConfig({displayName:"Playground__ExitLink",componentId:"sc-b1f5e4e6-7"})`
  color: ${g.f.TextMuted};
  text-decoration: none;
  border: 1px solid rgba(255, 255, 255, 0.2);
  padding: 7px 12px;
  border-radius: 3px;
  background: rgba(7, 17, 20, 0.6);

  &:hover {
    color: ${g.f.NeonBlue};
    border-color: ${g.f.NeonBlue};
  }
`,bT=f.U.div.withConfig({displayName:"Playground__LandingWrap",componentId:"sc-b1f5e4e6-8"})`
  position: absolute;
  z-index: 5;
  inset: 0;
  display: flex;
  align-items: flex-end;
  padding: 0 18px 28px;
  pointer-events: none;
  background: linear-gradient(to top, rgba(4, 10, 12, 0.92) 0%, rgba(4, 10, 12, 0.6) 45%, transparent 75%);

  @media (min-width: ${h.f.medium}) {
    align-items: center;
    padding: 0 6vw;
    background: linear-gradient(90deg, rgba(4, 10, 12, 0.9) 0%, rgba(4, 10, 12, 0.55) 40%, transparent 70%);
  }
`,bU=f.U.div.withConfig({displayName:"Playground__LandingInner",componentId:"sc-b1f5e4e6-9"})`
  max-width: 560px;
  pointer-events: auto;
  animation: ${D} 0.8s ease both;
`,bV=f.U.h1.withConfig({displayName:"Playground__Name",componentId:"sc-b1f5e4e6-10"})`
  font-size: clamp(38px, 6.2vw, 68px);
  line-height: 1;
  letter-spacing: -0.02em;
  margin: 14px 0 14px;
  color: #fff;
`,bW=f.U.p.withConfig({displayName:"Playground__Role",componentId:"sc-b1f5e4e6-11"})`
  margin: 0 0 14px;
  font-size: clamp(18px, 2.2vw, 23px);
  line-height: 1.35;
  color: #fff;

  em {
    font-style: normal;
    color: ${g.f.NeonBlue};
  }
`,bX=f.U.p.withConfig({displayName:"Playground__Pitch",componentId:"sc-b1f5e4e6-12"})`
  margin: 0 0 26px;
  font-size: 15px;
  line-height: 1.65;
  color: ${g.f.TextMuted};
  max-width: 50ch;
`,bY=f.U.div.withConfig({displayName:"Playground__CtaRow",componentId:"sc-b1f5e4e6-13"})`
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
`,bZ=f.q`
  0%, 100% { box-shadow: 0 0 0 0 rgba(0, 239, 255, 0.45); }
  50% { box-shadow: 0 0 0 10px rgba(0, 239, 255, 0); }
`,b$=(0,f.U)(H).withConfig({displayName:"Playground__PlayButton",componentId:"sc-b1f5e4e6-14"})`
  font-size: 14px;
  padding: 15px 24px;
  animation: ${bZ} 2.4s ease-in-out infinite;

  @media (prefers-reduced-motion: reduce) {
    animation: none;
  }
`,b_=(0,f.U)(e.default).withConfig({displayName:"Playground__StraightLink",componentId:"sc-b1f5e4e6-15"})`
  font-family: ${A};
  font-size: 14px;
  letter-spacing: 0.03em;
  padding: 14px 22px;
  border-radius: 3px;
  border: 1px solid rgba(255, 255, 255, 0.35);
  color: #fff;
  text-decoration: none;
  transition: border-color 0.15s, color 0.15s;

  &:hover {
    border-color: ${g.f.NeonBlue};
    color: ${g.f.NeonBlue};
  }
  &:focus-visible {
    outline: 2px solid ${g.f.NeonBlue};
    outline-offset: 3px;
  }
`,b0=f.U.div.withConfig({displayName:"Playground__Fineprint",componentId:"sc-b1f5e4e6-16"})`
  margin-top: 18px;
  font-family: ${A};
  font-size: 11px;
  color: ${g.f.TextDim};
  line-height: 1.6;
`,b1=f.U.div.withConfig({displayName:"Playground__Specs",componentId:"sc-b1f5e4e6-17"})`
  display: none;
  position: absolute;
  z-index: 5;
  right: 24px;
  bottom: 24px;
  font-family: ${A};
  font-size: 11px;
  line-height: 1.8;
  color: ${g.f.TextDim};
  text-align: right;
  pointer-events: none;

  b {
    color: ${g.f.TextMuted};
    font-weight: 400;
  }

  @media (min-width: ${h.f.large}) {
    display: block;
  }
`,b2={id:"teleop",kp:2.4,kd:.8},b3={up:!1,down:!1,left:!1,right:!1},b4={...b3,brake:!0},b5={KeyW:"up",ArrowUp:"up",KeyS:"down",ArrowDown:"down",KeyA:"left",ArrowLeft:"left",KeyD:"right",ArrowRight:"right"},b6=0,b7=(a,b="info")=>({id:++b6,text:a,level:b}),b8=()=>{let c=(0,d.useRef)(null),e=(0,d.useRef)(null),[f,g]=(0,d.useState)(null),[i,k]=(0,d.useState)(!1),[l,m]=(0,d.useState)("landing"),[n,p]=(0,d.useState)(new Set),[t,v]=(0,d.useState)([]),[w,x]=(0,d.useState)([]),[y,z]=(0,d.useState)(0),[A,B]=(0,d.useState)(b2),[C,D]=(0,d.useState)(null),[E,G]=(0,d.useState)(null),[H,I]=(0,d.useState)("chase"),[J,K]=(0,d.useState)(b3),[L,M]=(0,d.useState)(!1),[N,O]=(0,d.useState)(!1),[P,Q]=(0,d.useState)("kraken"),R=(0,d.useRef)([]),S=(0,d.useRef)(l),T=(0,d.useRef)("run"),U=(0,d.useRef)(n);(0,d.useEffect)(()=>{let b=!1,d=null;return a.A(7838).then(({World:a})=>{if(!b&&c.current&&e.current)try{d=new a(c.current,e.current,j),g(d)}catch(a){console.error(a),k(!0)}}).catch(()=>k(!0)),()=>{b=!0,d?.dispose(),R.current.forEach(a=>window.clearTimeout(a))}},[]);let V=(0,d.useCallback)(a=>{"log"===a.type?x(b=>[...b.slice(-60),b7(a.text,a.level??"info")]):"station"===a.type?(K(b3),D(a.index)):"complete"===a.type?(D(null),G(a.stats),m("complete")):"treasure"===a.type?(K(b3),M(!0),O(!0)):"destroyed"===a.type&&(T.current=S.current,Q(a.cause),D(null),M(!1),K(b3),m("lost"))},[]);(0,d.useEffect)(()=>{if(!f)return;let a=f.on(V);return()=>{a()}},[f,V]),(0,d.useEffect)(()=>{S.current=l,f?.setPhase(l)},[f,l]);let W=(0,d.useMemo)(()=>{let a=new Set,b=[];return n.forEach(c=>{let d=s[c],e=o[d.a].node,f=o[d.b].node;a.add(e),a.add(f),b.push({from:e,to:f,kind:d.kind})}),{ids:a,cables:b}},[n]);(0,d.useEffect)(()=>{f&&"landing"!==l&&f.setWired(W.ids,W.cables)},[f,l,W]),(0,d.useEffect)(()=>{if(!f)return;let a=()=>{let a=window.matchMedia(`(max-width: ${h.f.medium})`).matches;"landing"===l?f.setFraming(.2*!a,a?-.2:0):"build"===l||"control"===l?f.setFraming(.3*!a,a?-.27:0):f.setFraming(0,0)};return a(),window.addEventListener("resize",a),()=>window.removeEventListener("resize",a)},[f,l]),(0,d.useEffect)(()=>{f?.setController(A)},[f,A]),(0,d.useEffect)(()=>{f?.setCamMode(H)},[f,H]);let X=null!==C||L;(0,d.useEffect)(()=>{f?.setTeleop(X?b4:J)},[f,J,X]),(0,d.useEffect)(()=>{f?.setKrakenFrozen(null!==C||L)},[f,C,L]);let Y=(0,d.useCallback)(()=>{D(null),f?.resume()},[f]);(0,d.useEffect)(()=>{if("run"!==l&&"explore"!==l)return;let a=a=>{let b=a.target;if(b&&("INPUT"===b.tagName||"TEXTAREA"===b.tagName))return;let c=b5[a.code];c&&"teleop"===A.id?(a.preventDefault(),K(a=>a[c]?a:{...a,[c]:!0})):"KeyC"===a.code?I(a=>"chase"===a?"overview":"chase"):"Escape"===a.code&&null!==C?Y():"Escape"===a.code&&L&&M(!1)},b=a=>{let b=b5[a.code];b&&K(a=>({...a,[b]:!1}))},c=()=>K(b3);return window.addEventListener("keydown",a),window.addEventListener("keyup",b),window.addEventListener("blur",c),()=>{window.removeEventListener("keydown",a),window.removeEventListener("keyup",b),window.removeEventListener("blur",c)}},[l,A.id,C,Y,L]);let Z=()=>{R.current.forEach(a=>window.clearTimeout(a)),D(null),m("landing")},$=(0,d.useCallback)(a=>{let b=r(a.a,a.b);if(U.current.has(b))return;let c=new Set(U.current);c.add(b),U.current=c,p(c);let d=[b7(a.log,"ok")];c.size===q.length&&d.push(b7("System check passed. All rails nominal, all links up.","ok")),v(a=>[...a.slice(-40),...d])},[]),_=(0,d.useCallback)((a,b)=>{b&&z(a=>a+1),v(c=>[...c.slice(-40),b7(a,b?"err":"warn")])},[]),aa=(0,d.useCallback)(a=>f?.setHighlight(a),[f]),ab=()=>{f&&(x([]),G(null),D(null),M(!1),K(b3),I("chase"),f.startRun(A),m("run"))},ac=()=>{f&&(M(!1),K(b3),I("chase"),B(a=>({...a,id:"teleop"})),f.startExplore(),m("explore"))},ad=a=>{let b=["build","control","run"],c=b.indexOf("complete"===l?"run":l),d=b.indexOf(a);return"lost"===l?"run"===a?"now":"done":"complete"===l||"explore"===l||d<c?"done":d===c?"now":"todo"},ae=!!f&&!i;return(0,b.jsxs)(bL,{children:[(0,b.jsx)("canvas",{ref:c,"aria-hidden":"true"}),(0,b.jsx)(bN,{}),(0,b.jsx)(bM,{ref:e}),(0,b.jsxs)(bO,{children:[(0,b.jsxs)(bP,{type:"button",onClick:Z,"aria-label":"Back to the start",children:["GRIFFIN STAPLES ",(0,b.jsx)("span",{children:"/ USV-01"})]}),"landing"!==l&&(0,b.jsxs)(bQ,{children:[(0,b.jsx)(bR,{$state:ad("build"),children:"01 Wire"}),(0,b.jsx)(bR,{$state:ad("control"),children:"02 Control"}),(0,b.jsx)(bR,{$state:ad("run"),children:"03 Deploy"})]}),(0,b.jsx)(bS,{href:u,children:"landing"===l?"Skip to site →":"Exit to site →"})]}),"landing"===l&&(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(bT,{children:(0,b.jsxs)(bU,{children:[(0,b.jsx)(F,{children:"Generalist roboticist · Vancouver, BC"}),(0,b.jsx)(bV,{children:"Griffin Staples"}),(0,b.jsxs)(bW,{children:["I build robots end to end: ",(0,b.jsx)("em",{children:"CAD, power, firmware, autonomy and edge ML"}),", then take them out on the water."]}),(0,b.jsx)(bX,{children:"Want the hands-on version? Wire up this survey boat, pick its controller and send it out to five buoys. Each buoy is a project of mine. It takes about two minutes."}),(0,b.jsxs)(bY,{children:[(0,b.jsx)(b$,{type:"button",onClick:()=>{U.current=new Set,p(U.current),v([b7("USV-01 bench session started."),b7("Nothing is connected. Start with power: where does the energy come from?","warn")]),z(0),m("build")},disabled:!ae,children:"▶ Play the interactive build"}),(0,b.jsx)(b_,{href:u,children:"Give it to me straight →"})]}),(0,b.jsx)(b0,{children:i?"Your browser can't run the 3D view (WebGL is unavailable), but the straight version has everything.":f?"Best on a laptop or desktop · works with touch too":"Loading the simulator…"})]})}),(0,b.jsxs)(b1,{children:[(0,b.jsxs)("div",{children:[(0,b.jsx)("b",{children:"USV-01"})," · twin-hull survey vehicle"]}),(0,b.jsx)("div",{children:"2× brushless thrusters · differential thrust"}),(0,b.jsx)("div",{children:"GPS + IMU · bow camera · hydrophone"}),(0,b.jsx)("div",{children:"edge computer + real-time autopilot"})]})]}),"build"===l&&(0,b.jsx)(ao,{connected:n,log:t,onConnect:$,onMistake:_,onHover:aa,onAutoWire:()=>{R.current.forEach(a=>window.clearTimeout(a));let a=q.filter(a=>!U.current.has(r(a.a,a.b)));v(a=>[...a,b7("Auto-wire: the intern is on it…")]),R.current=a.map((a,b)=>window.setTimeout(()=>$(a),260*(b+1)))},onReset:()=>{R.current.forEach(a=>window.clearTimeout(a)),U.current=new Set,p(U.current),v(a=>[...a,b7("All wires pulled. Fresh start.","warn")])},onBack:Z,onNext:()=>{f?.setHighlight(null),m("control")}}),"control"===l&&(0,b.jsx)(ax,{config:A,onChange:B,onBack:()=>m("build"),onDeploy:ab}),("run"===l||"explore"===l)&&f&&(0,b.jsx)(bH,{world:f,stations:j,config:A,onConfigChange:B,camMode:H,onCamMode:I,log:w,teleop:J,onTeleop:K,activeStation:C,onContinue:Y,explore:"explore"===l,treasureOpen:L,onCloseTreasure:()=>M(!1),onDebrief:()=>{M(!1),K(b3),m("complete")}}),"lost"===l&&(0,b.jsx)(bK,{cause:P,onRevive:()=>{f?.revive(),m(T.current)},onRetry:()=>{"explore"===T.current&&f?(f.respawnAtDock(),ac()):ab()}}),"complete"===l&&E&&(0,b.jsx)(bG,{stations:j,stats:E,smoke:y,onReplay:()=>{G(null),m("control")},onInvestigate:ac,treasureFound:N})]})};a.s(["default",0,function(){return(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)(c.default,{children:[(0,b.jsx)("title",{children:"Griffin Staples · Generalist Roboticist"}),(0,b.jsx)("meta",{name:"description",content:"Griffin Staples builds robots end to end: CAD, power, firmware, autonomy and edge ML, deployed in the field. Wire up a survey boat and send it to explore his projects, or skip straight to the site."}),(0,b.jsx)("meta",{name:"viewport",content:"width=device-width, initial-scale=1, viewport-fit=cover"}),(0,b.jsx)("link",{rel:"icon",href:"/website_favicon.svg"})]}),(0,b.jsx)("main",{children:(0,b.jsx)(b8,{})})]})}],3181)},9675,(a,b,c)=>{(window.__NEXT_P=window.__NEXT_P||[]).push(["/",()=>a.r(3181)]),b.hot&&b.hot.dispose(function(){window.__NEXT_P.push(["/"])})}]);