(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,4733,a=>{"use strict";var b=a.i(1398),c=a.i(8678),d=a.i(814),e=a.i(3233),f=a.i(1158),g=a.i(8270),h=a.i(1627),i=a.i(1316),j=a.i(1788);let k=()=>(0,j.useCallback)(a=>{document?.getElementById(a)?.scrollIntoView({behavior:"smooth"})},[]),l=({size:a,stroke:c,fill:d,className:e})=>(0,b.jsxs)("svg",{className:e,xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 512 512",children:[(0,b.jsx)("line",{x1:"26.7",x2:"486.25",y1:"105.643",y2:"105.643",fill:d||"none",stroke:c||"#FFF",strokeLinecap:"round",strokeLinejoin:"round",strokeMiterlimit:"2.613",strokeWidth:"13.417"}),(0,b.jsx)("line",{x1:"26.7",x2:"486.25",y1:"256.511",y2:"256.511",fill:d||"none",stroke:c||"#FFF",strokeLinecap:"round",strokeLinejoin:"round",strokeMiterlimit:"2.613",strokeWidth:"13.417"}),(0,b.jsx)("line",{x1:"26.7",x2:"486.25",y1:"407.312",y2:"407.312",fill:d||"none",stroke:c||"#FFF",strokeLinecap:"round",strokeLinejoin:"round",strokeMiterlimit:"2.613",strokeWidth:"13.417"})]});var m=a.i(3828);let n=d.U.div.withConfig({displayName:"MenuOptions__MenuOptionContainer",componentId:"sc-74cb2b96-0"})`
  position: relative;
`,o=d.U.div.withConfig({displayName:"MenuOptions__IconContainer",componentId:"sc-74cb2b96-1"})``,p=d.U.ul.withConfig({displayName:"MenuOptions__DropDownContainer",componentId:"sc-74cb2b96-2"})`
  margin: 0px;
  padding: 6px 0;
  display: flex;
  position: absolute;
  z-index: 20;
  top: calc(100% + 10px);
  right: 0;
  min-width: 150px;
  color: white;
  font-family: ${(0,h.f)(i.f.style.fontFamily)};
  flex-direction: column;
  font-size: 14px;
  align-items: stretch;
  background: rgba(10, 16, 18, 0.97);
  border: 1px solid rgba(0, 239, 255, 0.25);
  border-radius: 8px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.55);
  opacity: ${a=>+!!a.$isOpen};
  visibility: ${a=>a.$isOpen?"visible":"hidden"};
  transform: translateY(${a=>a.$isOpen?"0":"-6px"});
  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s;
`,q=d.U.li.withConfig({displayName:"MenuOptions__DropDownOption",componentId:"sc-74cb2b96-3"})`
  list-style-type: none;
  text-align: right;
  color: ${e.f.TextRegular};
  padding: 11px 18px;
  cursor: pointer;
  &:hover,
  &:active {
    color: ${e.f.NeonBlue};
    background: rgba(0, 239, 255, 0.08);
  }
`,r="header-menu",s=({options:a,position:c})=>{let[d,f]=(0,j.useState)(!1),g=k(),h=(0,m.useRouter)(),i=(0,j.useCallback)(a=>{let b=document?.getElementById(r);a?.target&&!b?.contains(a?.target)&&f(!1)},[f]);(0,j.useEffect)(()=>(document?.addEventListener("click",i),()=>{document?.removeEventListener("click",i)}),[i]);let s=(0,j.useCallback)(()=>{f(!d)},[f,d]),t=(0,j.useCallback)(()=>{f(!1)},[f]);return(0,b.jsxs)(n,{role:"button",id:r,children:[(0,b.jsx)(o,{onClick:s,children:(0,b.jsx)(l,{size:24,stroke:e.f.NeonBlue})}),(0,b.jsx)(p,{$isOpen:d,children:a.map((a,c)=>(0,b.jsx)(q,{onClick:()=>{t(),a.href?h.push(a.href):g(a.link)},children:a.name},`option-${c}`))})]})},t=[{id:"about",name:"about",link:"about-title"},{id:"projects",name:"projects",link:"project-title"},{id:"contact",name:"contact",link:"contact-title"},{id:"play",name:"play ▶",link:"",href:"/"}],u=d.U.div.withConfig({displayName:"Header__HeaderWrapper",componentId:"sc-cfc38b7e-0"})`
  display: flex;
  padding: 16px;
  justify-content: space-between;
`,v=d.U.div.withConfig({displayName:"Header__MainTextContainer",componentId:"sc-cfc38b7e-1"})``,w=d.U.div.withConfig({displayName:"Header__MainText",componentId:"sc-cfc38b7e-2"})`
  font-family: ${(0,h.f)(i.f.style.fontFamily)};
  font-size: 13px;
  letter-spacing: 0.08em;
`,x=d.U.div.withConfig({displayName:"Header__MenuOptionsContainer",componentId:"sc-cfc38b7e-3"})`
  display: block;

  @media (min-width: ${g.f.small}) {
    display: none;
  }
`,y=d.U.ul.withConfig({displayName:"Header__NavOptionList",componentId:"sc-cfc38b7e-4"})`
  display: none;
  margin: 0px;

  @media (min-width: ${g.f.small}) {
    display: block;
  }
`,z=d.U.li.attrs({className:"hoverMouse"}).withConfig({displayName:"Header__NavOption",componentId:"sc-cfc38b7e-5"})`
  list-style-type: none;
  justify-content: center;
  align-items: center;
  display: inline-flex;
  padding: 0 8px;
`,A=d.U.div.withConfig({displayName:"Header__OptionText",componentId:"sc-cfc38b7e-6"})`
  align-items: center;
  font-family: ${(0,h.f)(i.f.style.fontFamily)};
  font-size: 12px;
  letter-spacing: 0.04em;
  &:hover {
    color: ${e.f.NeonBlue};
  }
`,B=(0,d.U)(f.default).withConfig({displayName:"Header__PlayLink",componentId:"sc-cfc38b7e-7"})`
  color: inherit;
  text-decoration: none;
`,C=()=>{let a=k();return(0,b.jsxs)(u,{children:[(0,b.jsx)(v,{children:(0,b.jsx)(w,{children:"Griffin Staples"})}),(0,b.jsxs)(y,{children:[(0,b.jsx)(z,{onClick:()=>a("about-title"),children:(0,b.jsx)(A,{children:"about"})}),(0,b.jsx)(z,{onClick:()=>a("project-title"),children:(0,b.jsx)(A,{children:"projects"})}),(0,b.jsx)(z,{onClick:()=>a("contact-title"),children:(0,b.jsx)(A,{children:"contact"})}),(0,b.jsx)(z,{children:(0,b.jsx)(B,{href:"/",children:(0,b.jsx)(A,{children:"play ▶"})})})]}),(0,b.jsx)(x,{children:(0,b.jsx)(s,{options:t})})]})};var D=a.i(5603);let E=["bio-inspired-surface-vehicle","water-quality-usv","davinci-pick-and-place","monocopter"],F=a=>{let b=D.w.find(b=>b.slug===a);if(!b)throw Error(`Unknown project slug: ${a}`);return b},G=d.U.div.withConfig({displayName:"ProjectSection__ProjectsContainer",componentId:"sc-e01d0c78-0"})`
  padding: 0 16px 16px;
`,H=d.U.div.withConfig({displayName:"ProjectSection__SectionLabel",componentId:"sc-e01d0c78-1"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 14px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
  margin-bottom: 18px;
`,I=d.U.div.withConfig({displayName:"ProjectSection__Grid",componentId:"sc-e01d0c78-2"})`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  @media (min-width: ${g.f.medium}) {
    grid-template-columns: 1fr 1fr;
    gap: 20px;
  }
`,J=(0,d.U)(f.default).withConfig({displayName:"ProjectSection__Card",componentId:"sc-e01d0c78-3"})`
  display: flex;
  flex-direction: column;
  border: 1px solid ${e.f.GunMetalBlue};
  border-radius: 10px;
  overflow: hidden;
  background-color: ${e.f.BackgroundColorDark};
  text-decoration: none;
  color: inherit;
  transition: border-color 0.2s ease, transform 0.2s ease,
    box-shadow 0.2s ease;

  ${a=>a.$lead&&d.m`
      @media (min-width: ${g.f.medium}) {
        grid-column: 1 / -1;
      }
    `}

  &:hover,
  &:focus-visible {
    border-color: ${e.f.NeonBlue};
    box-shadow: 0 8px 28px rgba(0, 239, 255, 0.12);
    transform: translateY(-2px);
  }

  &:hover .card-media > img,
  &:hover .card-media > video,
  &:focus-visible .card-media > img,
  &:focus-visible .card-media > video {
    transform: scale(1.04);
  }

  &:hover .card-arrow,
  &:focus-visible .card-arrow {
    color: ${e.f.NeonBlue};
    transform: translateX(3px);
  }

  @media (prefers-reduced-motion: reduce) {
    &,
    & .card-media > img,
    & .card-media > video,
    & .card-arrow {
      transition: none;
      transform: none !important;
    }
  }
`,K=d.U.div.attrs({className:"card-media"}).withConfig({displayName:"ProjectSection__MediaBox",componentId:"sc-e01d0c78-4"})`
  position: relative;
  aspect-ratio: ${a=>a.$lead?"16 / 9":"4 / 3"};
  overflow: hidden;
  background-color: ${e.f.BackgroundColorDark};

  & > img,
  & > video {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
    transition: transform 0.4s ease;
  }
`,L=d.U.span.withConfig({displayName:"ProjectSection__VideoBadge",componentId:"sc-e01d0c78-5"})`
  position: absolute;
  right: 10px;
  bottom: 10px;
  padding: 3px 7px;
  border-radius: 4px;
  background: rgba(0, 0, 0, 0.6);
  font-family: ${i.f.style.fontFamily};
  font-size: 10px;
  letter-spacing: 0.08em;
  color: ${e.f.TextMuted};
  pointer-events: none;
`,M=d.q`
  0% {
    box-shadow: 0 0 0 0 rgba(0, 239, 255, 0.7);
  }
  70% {
    box-shadow: 0 0 0 8px rgba(0, 239, 255, 0);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(0, 239, 255, 0);
  }
`,N=d.U.span.withConfig({displayName:"ProjectSection__InProgressBadge",componentId:"sc-e01d0c78-6"})`
  position: absolute;
  top: 12px;
  left: 12px;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 11px;
  border: 1px solid ${e.f.NeonBlue};
  border-radius: 999px;
  background: rgba(10, 14, 16, 0.78);
  backdrop-filter: blur(4px);
  font-family: ${i.f.style.fontFamily};
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${e.f.NeonBlue};
  box-shadow: 0 0 14px rgba(0, 239, 255, 0.35);
  pointer-events: none;

  &::before {
    content: "";
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background-color: ${e.f.NeonBlue};
    animation: ${M} 1.8s ease-out infinite;
  }

  @media (prefers-reduced-motion: reduce) {
    &::before {
      animation: none;
    }
  }
`,O=d.U.div.withConfig({displayName:"ProjectSection__Body",componentId:"sc-e01d0c78-7"})`
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: ${a=>a.$lead?"20px 22px 22px":"16px 18px 18px"};
  flex: 1;
`,P=d.U.span.withConfig({displayName:"ProjectSection__Status",componentId:"sc-e01d0c78-8"})`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${e.f.NeonBlue};

  &::before {
    content: "";
    width: 6px;
    height: 6px;
    border-radius: 50%;
    background-color: ${e.f.NeonBlue};
    box-shadow: 0 0 8px ${e.f.NeonBlue};
    flex-shrink: 0;
  }
`,Q=d.U.div.withConfig({displayName:"ProjectSection__TitleRow",componentId:"sc-e01d0c78-9"})`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 12px;
`,R=d.U.h3.withConfig({displayName:"ProjectSection__Title",componentId:"sc-e01d0c78-10"})`
  margin: 0;
  font-size: ${a=>a.$lead?"22px":"18px"};
  font-weight: 600;
  line-height: 1.25;
  color: ${e.f.TextRegular};
`,S=d.U.span.attrs({className:"card-arrow"}).withConfig({displayName:"ProjectSection__Arrow",componentId:"sc-e01d0c78-11"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 14px;
  color: ${e.f.TextDim};
  flex-shrink: 0;
  transition: color 0.2s ease, transform 0.2s ease;
`,T=d.U.p.withConfig({displayName:"ProjectSection__Result",componentId:"sc-e01d0c78-12"})`
  margin: 0;
  font-size: ${a=>a.$lead?"15px":"14px"};
  line-height: 1.5;
  color: ${e.f.TextMuted};
`,U=d.U.div.withConfig({displayName:"ProjectSection__SeeAllRow",componentId:"sc-e01d0c78-13"})`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 12px 16px;
  padding-top: 40px;
`,V=(0,d.U)(f.default).withConfig({displayName:"ProjectSection__SeeAllLink",componentId:"sc-e01d0c78-14"})`
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  border-radius: 2px;
  border: 1px solid
    ${a=>a.$primary?e.f.NeonBlue:"rgba(255, 255, 255, 0.4)"};
  background-color: ${a=>a.$primary?"rgba(0, 239, 255, 0.08)":"transparent"};
  color: ${a=>a.$primary?e.f.NeonBlue:e.f.TextRegular};
  font-family: ${i.f.style.fontFamily};
  font-size: 13px;
  font-weight: ${a=>a.$primary?700:400};
  letter-spacing: 0.03em;
  text-decoration: none;
  transition: background-color 0.15s ease, border-color 0.15s ease,
    color 0.15s ease;

  &:hover,
  &:focus-visible {
    border-color: ${e.f.NeonBlue};
    color: ${a=>a.$primary?"#06292d":e.f.NeonBlue};
    background-color: ${a=>a.$primary?e.f.NeonBlue:"transparent"};
  }
`,W=({project:a,lead:c})=>{let d=(0,j.useRef)(null),e=a.cardMedia??a.media,f="video"===e.type&&!!e.src,g=a.status.split(" · "),h=g.some(a=>/in progress/i.test(a)),i=g.filter(a=>!/in progress/i.test(a)).join(" · "),k=()=>{let a=d.current;!a||window.matchMedia("(prefers-reduced-motion: reduce)").matches||a.play().catch(()=>void 0)},l=()=>{let a=d.current;a&&(a.pause(),a.currentTime=0)};return(0,b.jsxs)(J,{href:`/projects/${a.slug}`,$lead:c,onMouseEnter:f?k:void 0,onMouseLeave:f?l:void 0,onFocus:f?k:void 0,onBlur:f?l:void 0,children:[(0,b.jsxs)(K,{$lead:c,children:[f?(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)("video",{ref:d,src:e.src,poster:e.poster,muted:!0,loop:!0,playsInline:!0,preload:"none","aria-hidden":"true"}),(0,b.jsx)(L,{"aria-hidden":"true",children:"▶ VIDEO"})]}):e.src?(0,b.jsx)("img",{src:e.src,alt:e.alt??"",loading:c?"eager":"lazy"}):null,h&&(0,b.jsx)(N,{children:"In progress"})]}),(0,b.jsxs)(O,{$lead:c,children:[i&&(0,b.jsx)(P,{children:i}),(0,b.jsxs)(Q,{children:[(0,b.jsx)(R,{$lead:c,children:a.shortTitle??a.title}),(0,b.jsx)(S,{"aria-hidden":"true",children:"→"})]}),(0,b.jsx)(T,{$lead:c,children:a.result??a.teaser})]})]})},X=()=>{let a=F("edge-acoustic-monitoring"),c=E.map(F),d=D.w.filter(a=>!a.featured).length;return(0,b.jsxs)(G,{children:[(0,b.jsx)(H,{id:"project-title",children:"Selected work"}),(0,b.jsxs)(I,{children:[(0,b.jsx)(W,{project:a,lead:!0}),c.map(a=>(0,b.jsx)(W,{project:a},a.slug))]}),(0,b.jsxs)(U,{children:[(0,b.jsx)(V,{href:"/projects",$primary:!0,children:"View all projects →"}),(0,b.jsxs)(V,{href:"/projects#archive",children:["Archive · ",d," more →"]})]})]})},Y=d.U.div.withConfig({displayName:"SectionLabel__Label",componentId:"sc-c8a9222a-0"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
  margin-bottom: 18px;
`,Z=({id:a,className:c,children:d})=>(0,b.jsx)(Y,{id:a,className:c,children:d}),$="https://formspree.io/f/xqkgloga",_=d.U.div.withConfig({displayName:"ContactSection__ContactsContainer",componentId:"sc-bb3e5829-0"})`
  padding: 0 16px;
`,aa=d.U.div.withConfig({displayName:"ContactSection__Layout",componentId:"sc-bb3e5829-1"})`
  display: grid;
  grid-template-columns: 1fr;
  gap: 24px;

  @media (min-width: ${g.f.medium}) {
    grid-template-columns: 5fr 7fr;
    gap: 36px;
    align-items: start;
  }
`,ab=d.U.div.withConfig({displayName:"ContactSection__Pitch",componentId:"sc-bb3e5829-2"})`
  display: flex;
  flex-direction: column;
  gap: 12px;
`,ac=d.U.h2.withConfig({displayName:"ContactSection__PitchHeading",componentId:"sc-bb3e5829-3"})`
  margin: 0;
  font-size: 22px;
  font-weight: 600;
  line-height: 1.3;
  color: ${e.f.TextRegular};
`,ad=d.U.p.withConfig({displayName:"ContactSection__PitchText",componentId:"sc-bb3e5829-4"})`
  margin: 0;
  font-size: 15px;
  line-height: 1.6;
  color: ${e.f.TextMuted};
`,ae=d.U.form.withConfig({displayName:"ContactSection__Form",componentId:"sc-bb3e5829-5"})`
  display: flex;
  flex-direction: column;
  gap: 16px;
`,af=d.U.div.withConfig({displayName:"ContactSection__Row",componentId:"sc-bb3e5829-6"})`
  display: grid;
  grid-template-columns: 1fr;
  gap: 16px;

  @media (min-width: ${g.f.small}) {
    grid-template-columns: 1fr 1fr;
  }
`,ag=d.U.label.withConfig({displayName:"ContactSection__Field",componentId:"sc-bb3e5829-7"})`
  display: flex;
  flex-direction: column;
  gap: 8px;
`,ah=d.U.span.withConfig({displayName:"ContactSection__FieldLabel",componentId:"sc-bb3e5829-8"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
`,ai=`
  width: 100%;
  box-sizing: border-box;
  border-radius: 4px;
  border: 1px solid ${e.f.GunMetalBlue};
  background-color: ${e.f.BackgroundColorDark};
  color: ${e.f.TextRegular};
  font-family: ${i.f.style.fontFamily};
  font-size: 13px;

  &::placeholder {
    color: ${e.f.TextDim};
  }

  &:focus {
    outline: none;
    border-color: ${e.f.NeonBlue};
  }
`,aj=d.U.input.withConfig({displayName:"ContactSection__Input",componentId:"sc-bb3e5829-9"})`
  ${ai}
  height: 40px;
  padding: 0 12px;
`,ak=d.U.textarea.withConfig({displayName:"ContactSection__TextArea",componentId:"sc-bb3e5829-10"})`
  ${ai}
  min-height: 120px;
  padding: 10px 12px;
  line-height: 1.5;
  resize: vertical;
`,al=d.U.input.withConfig({displayName:"ContactSection__Honeypot",componentId:"sc-bb3e5829-11"})`
  position: absolute;
  left: -9999px;
  width: 1px;
  height: 1px;
  opacity: 0;
`,am=d.U.div.withConfig({displayName:"ContactSection__Footer",componentId:"sc-bb3e5829-12"})`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 14px;
`,an=d.U.button.withConfig({displayName:"ContactSection__Submit",componentId:"sc-bb3e5829-13"})`
  padding: 11px 24px;
  border: none;
  border-radius: 4px;
  background-color: ${e.f.NeonBlue};
  color: #06292d;
  font-family: ${i.f.style.fontFamily};
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;

  &:hover:not(:disabled) {
    opacity: 0.9;
  }

  &:disabled {
    cursor: progress;
    opacity: 0.7;
  }
`,ao=d.U.p.withConfig({displayName:"ContactSection__Note",componentId:"sc-bb3e5829-14"})`
  margin: 0;
  font-size: 13px;
  color: ${e.f.TextMuted};
`,ap=d.U.div.withConfig({displayName:"ContactSection__Sent",componentId:"sc-bb3e5829-15"})`
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 10px;
`,aq=d.U.button.withConfig({displayName:"ContactSection__TextButton",componentId:"sc-bb3e5829-16"})`
  padding: 0;
  border: none;
  background: none;
  font-family: ${i.f.style.fontFamily};
  font-size: 12px;
  color: ${e.f.TextDim};
  cursor: pointer;

  &:hover {
    color: ${e.f.NeonBlue};
  }
`,ar=()=>{let[a,c]=(0,j.useState)("idle");return(0,b.jsxs)(_,{children:[(0,b.jsx)(Z,{id:"contact-title",children:"Contact"}),(0,b.jsxs)(aa,{children:[(0,b.jsxs)(ab,{children:[(0,b.jsx)(ac,{children:"Let's talk."}),(0,b.jsx)(ad,{children:"I'm looking for roles in robotics and systems engineering, field work included. Send a note about a role, a project or a collaboration."})]}),"sent"===a?(0,b.jsxs)(ap,{role:"status",children:[(0,b.jsx)(ad,{children:"Thanks! Your message was sent. I'll get back to you by email."}),(0,b.jsx)(aq,{type:"button",onClick:()=>c("idle"),children:"Send another →"})]}):(0,b.jsxs)(ae,{action:$,method:"POST",onSubmit:async a=>{a.preventDefault();let b=a.currentTarget;c("sending");try{let a=await fetch($,{method:"POST",body:new FormData(b),headers:{Accept:"application/json"}});if(!a.ok)throw Error(`Formspree ${a.status}`);b.reset(),c("sent")}catch{c("error")}},children:[(0,b.jsxs)(af,{children:[(0,b.jsxs)(ag,{children:[(0,b.jsx)(ah,{children:"Name"}),(0,b.jsx)(aj,{type:"text",name:"fullname",placeholder:"Full name",autoComplete:"name",required:!0})]}),(0,b.jsxs)(ag,{children:[(0,b.jsx)(ah,{children:"Email"}),(0,b.jsx)(aj,{type:"email",name:"email",placeholder:"you@company.com",autoComplete:"email",required:!0})]})]}),(0,b.jsxs)(ag,{children:[(0,b.jsx)(ah,{children:"Message"}),(0,b.jsx)(ak,{name:"message",placeholder:"What are you working on?",maxLength:2e3,required:!0})]}),(0,b.jsx)(al,{type:"text",name:"_gotcha",tabIndex:-1,autoComplete:"off","aria-hidden":"true"}),(0,b.jsxs)(am,{children:[(0,b.jsx)(an,{type:"submit",disabled:"sending"===a,children:"sending"===a?"Sending…":"Send message"}),"error"===a&&(0,b.jsx)(ao,{role:"alert",children:"That didn't go through. Please try again, or reach me on LinkedIn."})]})]})]})]})};var as=a.i(9249);let at=d.U.div.withConfig({displayName:"Divider",componentId:"sc-c5a3755e-0"})`
  border-top: 1px solid ${e.f.GunMetalBlue};
  margin: 48px 16px;
`;var au=a.i(535);let av=[{name:"Résumé",href:"/GriffinStaples_Resume.pdf",icon:"resume",primary:!0},{name:"GitHub",href:"https://github.com/griffstaples",icon:"github"},{name:"LinkedIn",href:"https://www.linkedin.com/in/griffinstaples",icon:"linkedin"}],aw=({icon:a})=>"resume"===a?(0,b.jsxs)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"none",stroke:"currentColor",strokeWidth:"1.8",strokeLinecap:"round",strokeLinejoin:"round","aria-hidden":"true",children:[(0,b.jsx)("path",{d:"M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z"}),(0,b.jsx)("path",{d:"M14 2v6h6M8 13h8M8 17h5"})]}):"github"===a?(0,b.jsx)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"currentColor","aria-hidden":"true",children:(0,b.jsx)("path",{d:"M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.18 1.76 1.18 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.04 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.58.23 2.75.11 3.04.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.25 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.68.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"})}):(0,b.jsx)("svg",{viewBox:"0 0 24 24",width:"22",height:"22",fill:"currentColor","aria-hidden":"true",children:(0,b.jsx)("path",{d:"M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.13 2.06 2.06 0 0 1 0 4.13ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z"})}),ax=d.U.div.withConfig({displayName:"ProfileLinks__LinkGrid",componentId:"sc-90559003-0"})`
  display: grid;
  grid-template-columns: 1fr;
  gap: 12px;

  @media (min-width: ${g.f.small}) {
    grid-template-columns: repeat(3, 1fr);
  }
`,ay=d.U.a.withConfig({displayName:"ProfileLinks__LinkButton",componentId:"sc-90559003-1"})`
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border-radius: 8px;
  border: 1px solid
    ${a=>a.$primary?e.f.NeonBlue:"rgba(255, 255, 255, 0.4)"};
  background-color: ${a=>a.$primary?e.f.NeonBlue:"rgba(255, 255, 255, 0.03)"};
  color: ${a=>a.$primary?"#06292d":e.f.TextRegular};
  text-decoration: none;
  cursor: pointer;
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;

  &:hover,
  &:focus-visible {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(0, 239, 255, 0.18);
    ${a=>a.$primary?"background-color: #5cf5ff;":`border-color: ${e.f.NeonBlue}; color: ${e.f.NeonBlue};`}
  }

  &:active {
    transform: translateY(0);
  }

  @media (prefers-reduced-motion: reduce) {
    transition: none;

    &:hover,
    &:focus-visible {
      transform: none;
    }
  }
`,az=d.U.span.withConfig({displayName:"ProfileLinks__LinkName",componentId:"sc-90559003-2"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 14px;
  font-weight: 700;
  letter-spacing: 0.03em;
`,aA=d.U.span.withConfig({displayName:"ProfileLinks__LinkArrow",componentId:"sc-90559003-3"})`
  margin-left: auto;
  font-family: ${i.f.style.fontFamily};
  font-size: 13px;
  opacity: 0.8;
`,aB=d.U.section.withConfig({displayName:"IntroSection__Wrapper",componentId:"sc-f2c9edcb-0"})`
  padding: 8px 16px 56px;
`,aC=d.U.img.withConfig({displayName:"IntroSection__Photo",componentId:"sc-f2c9edcb-1"})`
  display: block;
  width: 100%;
  height: auto;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  object-position: 46% 30%;
  border-radius: 8px;
  border: 1px solid ${e.f.GunMetalBlue};
  margin-bottom: 32px;

  @media (min-width: ${g.f.small}) {
    aspect-ratio: 16 / 8;
    object-position: center 35%;
  }
`,aD=d.U.h1.withConfig({displayName:"IntroSection__Headline",componentId:"sc-f2c9edcb-2"})`
  font-size: 28px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.01em;
  margin: 0 0 20px;
  color: #fff;

  @media (min-width: ${g.f.medium}) {
    font-size: 34px;
  }
`,aE=d.U.span.withConfig({displayName:"IntroSection__Highlight",componentId:"sc-f2c9edcb-3"})`
  color: ${e.f.NeonBlue};
`,aF=d.U.p.withConfig({displayName:"IntroSection__DescriptionText",componentId:"sc-f2c9edcb-4"})`
  margin: 0 0 16px 0;
  font-size: 15.5px;
  line-height: 1.7;
  color: ${e.f.TextMuted};
  max-width: 64ch;
`,aG=(0,d.U)(({className:a})=>(0,b.jsx)(ax,{className:a,children:av.map(a=>(0,b.jsxs)(ay,{href:a.href,target:"_blank",rel:"noopener noreferrer",$primary:a.primary,children:[(0,b.jsx)(aw,{icon:a.icon}),(0,b.jsx)(az,{children:a.name}),(0,b.jsx)(aA,{"aria-hidden":"true",children:"↗"})]},a.name))})).withConfig({displayName:"IntroSection__Links",componentId:"sc-f2c9edcb-5"})`
  margin-top: 26px;
`,aH=d.U.button.withConfig({displayName:"IntroSection__SeeWorkLink",componentId:"sc-f2c9edcb-6"})`
  margin-top: 16px;
  padding: 4px 0;
  border: none;
  background: none;
  font-family: ${i.f.style.fontFamily};
  font-size: 13px;
  letter-spacing: 0.03em;
  color: ${e.f.TextMuted};
  cursor: pointer;

  &:hover,
  &:focus-visible {
    color: ${e.f.NeonBlue};
  }
`,aI=()=>{let a=k();return(0,b.jsxs)(aB,{id:"about-title",children:[(0,b.jsx)(aC,{src:"/about/griffin-field.jpg",alt:"Griffin in a life jacket aboard a survey boat, with the ocean and mountains behind him",width:1600,height:720,fetchPriority:"high"}),(0,b.jsxs)(aD,{children:["Hi, I'm Griffin —"," ",(0,b.jsx)(aE,{children:"I build robots that work out in the field."})]}),(0,b.jsx)(aF,{children:"I'm an MASc candidate in Electrical and Computer Engineering at UBC's Marine Robotics Lab, where I design, build and deploy robotic systems — from a bio-inspired surface vehicle to a platform for running acoustic ML models on edge."}),(0,b.jsx)(aF,{children:"Before robotics, I spent nearly five years as a professional software developer across aerospace, FinTech and PropTech."}),(0,b.jsx)(aF,{children:"I'm a born and raised Vancouverite, and I'm currently seeking roles in robotics and systems engineering. I'm open to field work and getting my hands dirty!"}),(0,b.jsx)(aG,{}),(0,b.jsx)(aH,{type:"button",onClick:()=>a("project-title"),children:"See the work ↓"})]})},aJ=[{title:"Testing & validation",proof:"Staged testing from the bench to the tank to the ocean: 1,000+ instrumented tank runs, field trials at Jericho Beach and Spanish Banks, and evaluation strict enough to catch data leakage that inflated results.",tools:["Test rigs","Data acquisition","Parameter sweeps","Field trials"],note:"Field-certified: ROC(M) VHF marine radio · Pleasure craft operator · Wilderness first aid"},{title:"Embedded systems & avionics",proof:"Flight avionics for a single-bladed helicopter, and the power, sensing and firmware for a tail-driven surface vehicle.",tools:["ESP32","Arduino","C/C++","IMU sensor fusion"]},{title:"Edge ML",proof:"Compressing acoustic models to classify vessels in real time onboard a surface vehicle, within its power budget.",tools:["PyTorch","Quantization","Distillation","Jetson Orin Nano"]},{title:"Robotics software",proof:"Nearly five years of production software, in industry and in research.",tools:["Python","ROS 2","Linux","Real-time telemetry"]}],aK=d.U.div.withConfig({displayName:"SkillsSection__SkillsContainer",componentId:"sc-bba7727-0"})`
  padding: 0 16px;
`,aL=d.U.ol.withConfig({displayName:"SkillsSection__SkillList",componentId:"sc-bba7727-1"})`
  margin: 0;
  padding: 0;
  list-style: none;
`,aM=d.U.li.withConfig({displayName:"SkillsSection__SkillRow",componentId:"sc-bba7727-2"})`
  display: grid;
  grid-template-columns: 1fr;
  gap: 8px;
  padding: 18px 0;
  border-top: 1px solid rgba(84, 100, 112, 0.55);

  @media (min-width: ${g.f.medium}) {
    grid-template-columns: 240px 1fr;
    gap: 28px;
    padding: 22px 0;
  }
`,aN=d.U.div.withConfig({displayName:"SkillsSection__SkillHead",componentId:"sc-bba7727-3"})`
  display: flex;
  align-items: baseline;
  gap: 12px;
`,aO=d.U.span.withConfig({displayName:"SkillsSection__SkillIndex",componentId:"sc-bba7727-4"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 12px;
  color: ${e.f.NeonBlue};
`,aP=d.U.h3.withConfig({displayName:"SkillsSection__SkillTitle",componentId:"sc-bba7727-5"})`
  margin: 0;
  font-size: 16px;
  font-weight: 600;
  line-height: 1.35;
  color: ${e.f.TextRegular};
`,aQ=d.U.div.withConfig({displayName:"SkillsSection__SkillBody",componentId:"sc-bba7727-6"})`
  display: flex;
  flex-direction: column;
  gap: 8px;
`,aR=d.U.p.withConfig({displayName:"SkillsSection__SkillProof",componentId:"sc-bba7727-7"})`
  margin: 0;
  font-size: 14px;
  line-height: 1.6;
  color: ${e.f.TextMuted};
`,aS=d.U.ul.withConfig({displayName:"SkillsSection__ToolList",componentId:"sc-bba7727-8"})`
  display: flex;
  flex-wrap: wrap;
  margin: 0;
  padding: 0;
  list-style: none;
  font-family: ${i.f.style.fontFamily};
  font-size: 12px;
  line-height: 1.6;
  color: ${e.f.TextDim};
`,aT=d.U.li.withConfig({displayName:"SkillsSection__Tool",componentId:"sc-bba7727-9"})`
  & + &::before {
    content: "·";
    margin: 0 8px;
    color: ${e.f.GunMetalBlue};
  }
`,aU=d.U.p.withConfig({displayName:"SkillsSection__SkillNote",componentId:"sc-bba7727-10"})`
  margin: 0;
  font-size: 12px;
  line-height: 1.5;
  color: ${e.f.TextDim};
`,aV=()=>(0,b.jsxs)(aK,{children:[(0,b.jsx)(Z,{id:"skills-title",children:"Skills"}),(0,b.jsx)(aL,{children:aJ.map((a,c)=>(0,b.jsxs)(aM,{children:[(0,b.jsxs)(aN,{children:[(0,b.jsx)(aO,{"aria-hidden":"true",children:String(c+1).padStart(2,"0")}),(0,b.jsx)(aP,{children:a.title})]}),(0,b.jsxs)(aQ,{children:[(0,b.jsx)(aR,{children:a.proof}),(0,b.jsx)(aS,{"aria-label":`${a.title} tools`,children:a.tools.map(a=>(0,b.jsx)(aT,{children:a},a))}),a.note&&(0,b.jsx)(aU,{children:a.note})]})]},a.title))})]}),aW=d.U.div.withConfig({displayName:"HomePageContent__PageWrapper",componentId:"sc-1ed51ffc-0"})`
  background-image: linear-gradient(
    to bottom,
    ${e.f.BackgroundColorDark},
    ${e.f.BackgroundColor}
  );
  color: ${e.f.TextRegular};
  display: flex;
  justify-content: center;
`,aX=d.U.div.withConfig({displayName:"HomePageContent__ContentWrapper",componentId:"sc-1ed51ffc-1"})`
  width: 100%;
  max-width: 800px;
`,aY=()=>(0,b.jsx)(aW,{children:(0,b.jsxs)(aX,{children:[(0,b.jsx)(C,{}),(0,b.jsx)(aI,{}),(0,b.jsx)(X,{}),(0,b.jsx)(at,{}),(0,b.jsx)(aV,{}),(0,b.jsx)(at,{}),(0,b.jsx)(ar,{}),(0,b.jsx)(as.f,{children:(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(au.Q,{}),(0,b.jsx)(au.P,{}),(0,b.jsx)(au.R,{}),(0,b.jsx)(au.p,{})]})})]})});a.s(["default",0,function(){return(0,b.jsxs)("div",{children:[(0,b.jsxs)(c.default,{children:[(0,b.jsx)("title",{children:"Griffin Staples — Marine & Field Robotics Engineer"}),(0,b.jsx)("meta",{name:"description",content:"Griffin Staples designs and field-deploys marine and field robotic systems, with five years of production software experience behind him."}),(0,b.jsx)("link",{rel:"icon",href:"/website_favicon.svg"})]}),(0,b.jsx)("main",{children:(0,b.jsx)(aY,{})}),(0,b.jsx)("footer",{})]})}],4733)},6025,(a,b,c)=>{let d="/home";(window.__NEXT_P=window.__NEXT_P||[]).push([d,()=>a.r(4733)]),b.hot&&b.hot.dispose(function(){window.__NEXT_P.push([d])})},3828,(a,b,c)=>{b.exports=a.r(6990)}]);