(globalThis.TURBOPACK||(globalThis.TURBOPACK=[])).push(["object"==typeof document?document.currentScript:void 0,(()=>{"use strict";return[7466,a=>{var b=a.i(1398),c=a.i(814),d=a.i(3233);let e=c.U.div.withConfig({displayName:"ProjectThumbnail__ThumbBox",componentId:"sc-b8a7e1c8-0"})`
  width: ${a=>a.$size}px;
  height: ${a=>a.$size}px;
  flex-shrink: 0;
  border-radius: 6px;
  overflow: hidden;
  border: 1px dashed ${d.f.GunMetalBlue};
  background-color: ${d.f.BackgroundColorDark};
`,f=c.U.img.withConfig({displayName:"ProjectThumbnail__ThumbImage",componentId:"sc-b8a7e1c8-1"})`
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
`;a.s(["f",0,({project:a,size:c=56,className:d})=>{let{media:g}=a,h="image"===g.type?g.src:"video"===g.type?g.poster:void 0;return(0,b.jsx)(e,{$size:c,className:d,children:h&&(0,b.jsx)(f,{src:h,alt:"",loading:"lazy"})})}])},9365,a=>{var b=a.i(1398),c=a.i(814),d=a.i(3233);a.i(1627);var e=a.i(1316);let f=c.U.ul.withConfig({displayName:"TagList__TagsContainer",componentId:"sc-a0acd61-0"})`
  width: 100%;
  display: flex;
  flex-direction: row;
  column-gap: 8px;
  row-gap: 8px;
  padding: 0;
  flex-wrap: wrap;
  margin: 0;
`,g=c.U.li.withConfig({displayName:"TagList__Tag",componentId:"sc-a0acd61-1"})`
  list-style-type: none;
  display: flex;
  align-items: center;
  height: 16px;
  padding: 8px 8px;
  border: 1px solid ${d.f.NeonBlue};
  border-radius: 4px;
  font-family: ${e.f.style.fontFamily};
`;a.s(["f",0,({tags:a,className:c})=>(0,b.jsx)(f,{className:c,children:a.map((a,c)=>(0,b.jsx)(g,{children:a},c))})])},9249,535,a=>{var b=a.i(1398),c=a.i(814);let d=c.U.div.withConfig({displayName:"Attributions__AttributionContainer",componentId:"sc-1315c42-0"})``,e=c.U.a.withConfig({displayName:"Attributions__StyledLink",componentId:"sc-1315c42-1"})`
  color: white;
  text-decoration: none;
`,f=({className:a})=>(0,b.jsxs)(d,{className:a,children:[(0,b.jsx)(e,{href:"https://iconscout.com/icons/galaxy",target:"_blank",children:"Galaxy Icon"})," ","by"," ",(0,b.jsx)(e,{href:"https://iconscout.com/contributors/mcgandhi61",children:"Mohit Gandhi"})," ","on ",(0,b.jsx)(e,{href:"https://iconscout.com",children:"IconScout"})]});a.s(["H",0,f,"P",0,({className:a})=>(0,b.jsxs)(d,{className:a,children:[(0,b.jsx)(e,{href:"https://iconscout.com/icons/resume",target:"_blank",children:"Resume Icon"})," ","by"," ",(0,b.jsx)(e,{href:"https://iconscout.com/contributors/bukeicon",children:"Buke Icon"})," ","on ",(0,b.jsx)(e,{href:"https://iconscout.com",children:"IconScout"})]}),"Q",0,({className:a})=>(0,b.jsxs)(d,{className:a,children:[(0,b.jsx)(e,{href:"https://iconscout.com/icons/menu",target:"_blank",children:"Menu Icon"})," ","by"," ",(0,b.jsx)(e,{href:"https://iconscout.com/contributors/ibrandify-icons",target:"_blank",children:"Ibrandify Icons"})]}),"R",0,({className:a})=>(0,b.jsxs)(d,{className:a,children:[(0,b.jsx)(e,{href:"https://iconscout.com/icons/social",target:"_blank",children:"Github Icon"})," ","by"," ",(0,b.jsx)(e,{href:"https://iconscout.com/contributors/pocike",target:"_blank",children:"Those Icons"})]}),"p",0,({className:a})=>(0,b.jsxs)(d,{className:a,children:[(0,b.jsx)(e,{href:"https://iconscout.com/icons/linkedin",target:"_blank",children:"Linkedin Icon"})," ","by"," ",(0,b.jsx)(e,{href:"https://iconscout.com/contributors/unicons",children:"Unicons Font"})," ","on ",(0,b.jsx)(e,{href:"https://iconscout.com",children:"IconScout"})]})],535);let g=c.U.div.withConfig({displayName:"Footer__FooterContainer",componentId:"sc-6a6c972-0"})`
  margin-top: 32px;
  height: 100px;
  display: flex;
  flex-direction: column;
  justify-content: start;
  align-items: center;
`,h=c.U.div.withConfig({displayName:"Footer__DividingLine",componentId:"sc-6a6c972-1"})`
  height: 1px;
  width: 100%;
  background-color: white;
  opacity: 0.1;
  margin: 16px 0;
`,i=c.U.div.withConfig({displayName:"Footer__AttributionsContainer",componentId:"sc-6a6c972-2"})`
  opacity: 1;
  color: white;
  opacity: 0.5;
  font-size: 8px;
  text-align: center;
`;a.s(["f",0,({children:a})=>(0,b.jsxs)(g,{children:[(0,b.jsx)(h,{}),(0,b.jsxs)(i,{children:[(0,b.jsx)(f,{}),a]})]})],9249)},1705,(a,b,c)=>{c._=function(a){return a&&a.__esModule?a:{default:a}}},2456,(a,b,c)=>{function d(a){if("function"!=typeof WeakMap)return null;var b=new WeakMap,c=new WeakMap;return(d=function(a){return a?c:b})(a)}c._=function(a,b){if(!b&&a&&a.__esModule)return a;if(null===a||"object"!=typeof a&&"function"!=typeof a)return{default:a};var c=d(b);if(c&&c.has(a))return c.get(a);var e={__proto__:null},f=Object.defineProperty&&Object.getOwnPropertyDescriptor;for(var g in a)if("default"!==g&&Object.prototype.hasOwnProperty.call(a,g)){var h=f?Object.getOwnPropertyDescriptor(a,g):null;h&&(h.get||h.set)?Object.defineProperty(e,g,h):e[g]=a[g]}return e.default=a,c&&c.set(a,e),e}},3584,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"HeadManagerContext",{enumerable:!0,get:function(){return d}});let d=(a.r(1705)._(a.r(1788))).default.createContext({})},963,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={default:function(){return p},defaultHead:function(){return l}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=a.r(1705),g=a.r(2456),h=a.r(1398),i=g._(a.r(1788)),j=f._(a.r(4941)),k=a.r(3584);function l(){return[(0,h.jsx)("meta",{charSet:"utf-8"},"charset"),(0,h.jsx)("meta",{name:"viewport",content:"width=device-width"},"viewport")]}function m(a,b){return"string"==typeof b||"number"==typeof b?a:b.type===i.default.Fragment?a.concat(i.default.Children.toArray(b.props.children).reduce((a,b)=>"string"==typeof b||"number"==typeof b?a:a.concat(b),[])):a.concat(b)}let n=["name","httpEquiv","charSet","itemProp"];function o(a){let b,c,d,e;return a.reduce(m,[]).reverse().concat(l().reverse()).filter((b=new Set,c=new Set,d=new Set,e={},a=>{let f=!0,g=!1;if(a.key&&"number"!=typeof a.key&&a.key.indexOf("$")>0){g=!0;let c=a.key.slice(a.key.indexOf("$")+1);b.has(c)?f=!1:b.add(c)}switch(a.type){case"title":case"base":c.has(a.type)?f=!1:c.add(a.type);break;case"meta":for(let b=0,c=n.length;b<c;b++){let c=n[b];if(a.props.hasOwnProperty(c))if("charSet"===c)d.has(c)?f=!1:d.add(c);else{let b=a.props[c],d=e[c]||new Set;("name"!==c||!g)&&d.has(b)?f=!1:(d.add(b),e[c]=d)}}}return f})).reverse().map((a,b)=>{let c=a.key||b;return i.default.cloneElement(a,{key:c})})}let p=function({children:a}){let b=(0,i.useContext)(k.HeadManagerContext);return(0,h.jsx)(j.default,{reduceComponentsToState:o,headManager:b,children:a})};("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},4941,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"default",{enumerable:!0,get:function(){return h}});let d=a.r(1788),e="u"<typeof window,f=e?()=>{}:d.useLayoutEffect,g=e?()=>{}:d.useEffect;function h(a){let{headManager:b,reduceComponentsToState:c}=a;function h(){if(b&&b.mountedInstances){let a=d.Children.toArray(Array.from(b.mountedInstances).filter(Boolean));b.updateHead(c(a))}}return e&&(b?.mountedInstances?.add(a.children),h()),f(()=>(b?.mountedInstances?.add(a.children),()=>{b?.mountedInstances?.delete(a.children)})),f(()=>(b&&(b._pendingUpdate=h),()=>{b&&(b._pendingUpdate=h)})),g(()=>(b&&b._pendingUpdate&&(b._pendingUpdate(),b._pendingUpdate=null),()=>{b&&b._pendingUpdate&&(b._pendingUpdate(),b._pendingUpdate=null)})),null}},9129,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={DecodeError:function(){return q},MiddlewareNotFoundError:function(){return u},MissingStaticPage:function(){return t},NormalizeError:function(){return r},PageNotFoundError:function(){return s},SP:function(){return o},ST:function(){return p},WEB_VITALS:function(){return f},execOnce:function(){return g},getDisplayName:function(){return l},getLocationOrigin:function(){return j},getURL:function(){return k},isAbsoluteUrl:function(){return i},isResSent:function(){return m},loadGetInitialProps:function(){return async function a(b,c){let d=c.res||c.ctx&&c.ctx.res;if(!b.getInitialProps)return c.ctx&&c.Component?{pageProps:await a(c.Component,c.ctx)}:{};let e=await b.getInitialProps(c);if(d&&m(d))return e;if(!e)throw Error(`"${l(b)}.getInitialProps()" should resolve to an object. But found "${e}" instead.`);return e}},normalizeRepeatedSlashes:function(){return n},stringifyError:function(){return v}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=["CLS","FCP","INP","LCP","TTFB"];function g(a){let b,c=!1;return(...d)=>(c||(c=!0,b=a(...d)),b)}let h=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,i=a=>{let b=a.charCodeAt(0);return!!(b>=65&&b<=90||b>=97&&b<=122)&&h.test(a)};function j(){let{protocol:a,hostname:b,port:c}=window.location;return`${a}//${b}${c?":"+c:""}`}function k(){let{href:a}=window.location,b=j();return a.substring(b.length)}function l(a){return"string"==typeof a?a:a.displayName||a.name||"Unknown"}function m(a){return a.finished||a.headersSent}function n(a){let b=a.split("?");return b[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(b[1]?`?${b.slice(1).join("?")}`:"")}let o="u">typeof performance,p=o&&["mark","measure","getEntriesByName"].every(a=>"function"==typeof performance[a]);class q extends Error{}class r extends Error{}class s extends Error{constructor(a){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${a}`}}class t extends Error{constructor(a,b){super(),this.message=`Failed to load static file for page: ${a} ${b}`}}class u extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function v(a){return JSON.stringify({message:a.message,stack:a.stack})}},4733,a=>{var b=a.i(1398),c=a.i(8678),d=a.i(814),e=a.i(3233),f=a.i(1158),g=a.i(8270),h=a.i(1627),i=a.i(1316),j=a.i(1788);let k=()=>(0,j.useCallback)(a=>{document?.getElementById(a)?.scrollIntoView({behavior:"smooth"})},[]),l=({size:a,stroke:c,fill:d,className:e})=>(0,b.jsxs)("svg",{className:e,xmlns:"http://www.w3.org/2000/svg",width:a,height:a,viewBox:"0 0 512 512",children:[(0,b.jsx)("line",{x1:"26.7",x2:"486.25",y1:"105.643",y2:"105.643",fill:d||"none",stroke:c||"#FFF",strokeLinecap:"round",strokeLinejoin:"round",strokeMiterlimit:"2.613",strokeWidth:"13.417"}),(0,b.jsx)("line",{x1:"26.7",x2:"486.25",y1:"256.511",y2:"256.511",fill:d||"none",stroke:c||"#FFF",strokeLinecap:"round",strokeLinejoin:"round",strokeMiterlimit:"2.613",strokeWidth:"13.417"}),(0,b.jsx)("line",{x1:"26.7",x2:"486.25",y1:"407.312",y2:"407.312",fill:d||"none",stroke:c||"#FFF",strokeLinecap:"round",strokeLinejoin:"round",strokeMiterlimit:"2.613",strokeWidth:"13.417"})]});var m=a.i(3828);let n=d.U.div.withConfig({displayName:"MenuOptions__MenuOptionContainer",componentId:"sc-74cb2b96-0"})`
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
`,C=()=>{let a=k();return(0,b.jsxs)(u,{children:[(0,b.jsx)(v,{children:(0,b.jsx)(w,{children:"Griffin Staples"})}),(0,b.jsxs)(y,{children:[(0,b.jsx)(z,{onClick:()=>a("about-title"),children:(0,b.jsx)(A,{children:"about"})}),(0,b.jsx)(z,{onClick:()=>a("project-title"),children:(0,b.jsx)(A,{children:"projects"})}),(0,b.jsx)(z,{onClick:()=>a("contact-title"),children:(0,b.jsx)(A,{children:"contact"})}),(0,b.jsx)(z,{children:(0,b.jsx)(B,{href:"/",children:(0,b.jsx)(A,{children:"play ▶"})})})]}),(0,b.jsx)(x,{children:(0,b.jsx)(s,{options:t})})]})};var D=a.i(5603),E=a.i(7466);let F=d.U.div.withConfig({displayName:"ProjectSection__ProjectsContainer",componentId:"sc-e01d0c78-0"})`
  padding: 0 16px 16px;
`,G=d.U.div.withConfig({displayName:"ProjectSection__SectionLabel",componentId:"sc-e01d0c78-1"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 14px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
  margin-bottom: 18px;
`,H=d.U.div.withConfig({displayName:"ProjectSection__List",componentId:"sc-e01d0c78-2"})`
  display: flex;
  flex-direction: column;
`,I=(0,d.U)(f.default).withConfig({displayName:"ProjectSection__Row",componentId:"sc-e01d0c78-3"})`
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 14px 0;
  border-top: 1px solid ${e.f.GunMetalBlue};
  text-decoration: none;
  color: inherit;
  transition: opacity 0.15s ease;

  &:last-child {
    border-bottom: 1px solid ${e.f.GunMetalBlue};
  }

  &:hover {
    opacity: 0.72;
  }
`,J=d.U.div.withConfig({displayName:"ProjectSection__RowText",componentId:"sc-e01d0c78-4"})`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
  flex: 1;
`,K=d.U.div.withConfig({displayName:"ProjectSection__RowTitle",componentId:"sc-e01d0c78-5"})`
  font-size: 14px;
  font-weight: 600;
  color: ${e.f.TextRegular};
`,L=d.U.div.withConfig({displayName:"ProjectSection__RowResult",componentId:"sc-e01d0c78-6"})`
  font-size: 13px;
  line-height: 1.5;
  color: ${e.f.TextMuted};
`,M=d.U.span.withConfig({displayName:"ProjectSection__RowArrow",componentId:"sc-e01d0c78-7"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 12px;
  color: ${e.f.TextDim};
  flex-shrink: 0;
`,N=d.U.div.withConfig({displayName:"ProjectSection__SeeAllRow",componentId:"sc-e01d0c78-8"})`
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 8px 28px;
  padding-top: 32px;
`,O=(0,d.U)(f.default).withConfig({displayName:"ProjectSection__SeeAllLink",componentId:"sc-e01d0c78-9"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 13px;
  color: ${e.f.TextMuted};
  text-decoration: none;

  &:hover {
    color: ${e.f.NeonBlue};
  }
`,P=()=>{let a=D.w.filter(a=>a.featured);return(0,b.jsxs)(F,{children:[(0,b.jsx)(G,{id:"project-title",children:"Selected work"}),(0,b.jsx)(H,{children:a.map(a=>(0,b.jsxs)(I,{href:`/projects/${a.slug}`,children:[(0,b.jsx)(E.f,{project:a,size:44}),(0,b.jsxs)(J,{children:[(0,b.jsx)(K,{children:a.shortTitle??a.title}),(0,b.jsx)(L,{children:a.result??a.teaser})]}),(0,b.jsx)(M,{children:"→"})]},a.slug))}),(0,b.jsxs)(N,{children:[(0,b.jsx)(O,{href:"/projects",children:"All projects →"}),(0,b.jsxs)(O,{href:"/projects#archive",children:["Archive · ",D.w.length-a.length," more →"]})]})]})},Q=d.U.div.withConfig({displayName:"SectionLabel__Label",componentId:"sc-c8a9222a-0"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
  margin-bottom: 18px;
`,R=({id:a,className:c,children:d})=>(0,b.jsx)(Q,{id:a,className:c,children:d}),S=d.U.button.withConfig({displayName:"Button__StyledButton",componentId:"sc-8627f377-0"})`
  padding: 11px 24px;
  border-radius: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: ${i.f.style.fontFamily};
  font-size: 13px;
  letter-spacing: 0.03em;
  cursor: pointer;
`,T=(0,d.U)(S).withConfig({displayName:"Button__StyledPrimaryButton",componentId:"sc-8627f377-1"})`
  border: none;
  background-color: ${e.f.NeonBlue};
  color: #06292d;
  font-weight: 700;

  &:hover {
    color: #06292d;
    opacity: 0.9;
  }
`,U=d.U.div.withConfig({displayName:"ContactSection__ContactsContainer",componentId:"sc-bb3e5829-0"})`
  padding: 0 16px;
`,V=d.U.div.withConfig({displayName:"ContactSection__ContactsContentContainer",componentId:"sc-bb3e5829-1"})``,W=d.U.form.withConfig({displayName:"ContactSection__ContactForm",componentId:"sc-bb3e5829-2"})`
  display: flex;
  flex-direction: column;
`,X=d.U.div.withConfig({displayName:"ContactSection__InputContainer",componentId:"sc-bb3e5829-3"})`
  margin-bottom: 18px;
`,Y=d.U.div.withConfig({displayName:"ContactSection__FormInputContainer",componentId:"sc-bb3e5829-4"})`
  display: flex;
  flex-direction: column;
`,Z=d.U.label.withConfig({displayName:"ContactSection__FormInputLabel",componentId:"sc-bb3e5829-5"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
  margin-bottom: 8px;
`,$=`
  width: 100%;
  border-radius: 2px;
  box-shadow: none;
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
`,_=d.U.input.withConfig({displayName:"ContactSection__FormTextInput",componentId:"sc-bb3e5829-6"})`
  ${$}
  height: 40px;
  padding: 0 12px;
`,aa=({label:a,showLabel:c,placeholder:d,required:e,inputType:f,className:g,name:h})=>(0,b.jsxs)(Y,{className:g,children:[c&&(0,b.jsx)(Z,{children:a}),(0,b.jsx)(_,{type:f,placeholder:d,required:e,name:h})]}),ab=d.U.div.withConfig({displayName:"ContactSection__FormTextAreaContainer",componentId:"sc-bb3e5829-7"})`
  display: flex;
  flex-direction: column;
`,ac=d.U.label.withConfig({displayName:"ContactSection__FormTextAreaLabel",componentId:"sc-bb3e5829-8"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
  margin-bottom: 8px;
`,ad=d.U.textarea.withConfig({displayName:"ContactSection__CustomFormTextArea",componentId:"sc-bb3e5829-9"})`
  ${$}
  padding: 10px 12px;
  height: 120px;
  resize: vertical;
`,ae=({label:a,showLabel:c,placeholder:d,required:e,className:f,name:g})=>(0,b.jsxs)(ab,{className:f,children:[c&&(0,b.jsx)(ac,{children:a}),(0,b.jsx)(ad,{placeholder:d,required:e,name:g})]}),af=(0,d.U)(({onClick:a,children:c,className:d,type:e})=>(0,b.jsx)(T,{className:d,onClick:a,type:e||"button",children:c})).withConfig({displayName:"ContactSection__SubmitButton",componentId:"sc-bb3e5829-10"})`
  align-self: flex-start;
  margin-top: 4px;
`,ag=()=>(0,b.jsxs)(U,{children:[(0,b.jsx)(R,{id:"contact-title",children:"Contact"}),(0,b.jsx)(V,{children:(0,b.jsxs)(W,{action:"https://formspree.io/f/xqkgloga",method:"POST",children:[(0,b.jsx)(X,{children:(0,b.jsx)(aa,{label:"Name",showLabel:!0,placeholder:"Full Name",required:!0,inputType:"text",name:"fullname"})}),(0,b.jsx)(X,{children:(0,b.jsx)(aa,{label:"Email",showLabel:!0,placeholder:"Email Address",required:!0,inputType:"email",name:"email"})}),(0,b.jsx)(X,{children:(0,b.jsx)(ae,{label:"Message",showLabel:!0,placeholder:"Enter message here...",required:!0,name:"message"})}),(0,b.jsx)(af,{type:"submit",children:"Send message"})]})})]});var ah=a.i(9249);let ai=d.U.div.withConfig({displayName:"Divider",componentId:"sc-c5a3755e-0"})`
  border-top: 1px solid ${e.f.GunMetalBlue};
  margin: 48px 16px;
`;var aj=a.i(535);let ak=d.U.section.withConfig({displayName:"IntroSection__Wrapper",componentId:"sc-f2c9edcb-0"})`
  padding: 8px 16px 0;
`,al=d.U.img.withConfig({displayName:"IntroSection__Photo",componentId:"sc-f2c9edcb-1"})`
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
`,am=d.U.h1.withConfig({displayName:"IntroSection__Headline",componentId:"sc-f2c9edcb-2"})`
  font-size: 28px;
  line-height: 1.2;
  font-weight: 700;
  letter-spacing: -0.01em;
  margin: 0 0 20px;
  color: #fff;

  @media (min-width: ${g.f.medium}) {
    font-size: 34px;
  }
`,an=d.U.span.withConfig({displayName:"IntroSection__Highlight",componentId:"sc-f2c9edcb-3"})`
  color: ${e.f.NeonBlue};
`,ao=d.U.p.withConfig({displayName:"IntroSection__DescriptionText",componentId:"sc-f2c9edcb-4"})`
  margin: 0 0 16px 0;
  font-size: 15.5px;
  line-height: 1.7;
  color: ${e.f.TextMuted};
  max-width: 64ch;
`,ap=d.U.div.withConfig({displayName:"IntroSection__CtaRow",componentId:"sc-f2c9edcb-5"})`
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
  margin-top: 26px;
`,aq=`
  font-size: 13px;
  letter-spacing: 0.03em;
  padding: 12px 20px;
  border-radius: 2px;
  text-decoration: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
`,ar=d.U.button.withConfig({displayName:"IntroSection__PrimaryCta",componentId:"sc-f2c9edcb-6"})`
  ${aq}
  font-family: ${i.f.style.fontFamily};
  background: ${e.f.NeonBlue};
  color: #06292d;
  font-weight: 700;
  cursor: pointer;
`,as=d.U.a.withConfig({displayName:"IntroSection__GhostCta",componentId:"sc-f2c9edcb-7"})`
  ${aq}
  font-family: ${i.f.style.fontFamily};
  border: 1px solid rgba(255, 255, 255, 0.4);
  color: #fff;

  &:hover {
    border-color: ${e.f.NeonBlue};
    color: ${e.f.NeonBlue};
  }
`,at=()=>{let a=k();return(0,b.jsxs)(ak,{id:"about-title",children:[(0,b.jsx)(al,{src:"/about/griffin-field.jpg",alt:"Griffin in a life jacket aboard a survey boat, with the ocean and mountains behind him",width:1600,height:720,fetchPriority:"high"}),(0,b.jsxs)(am,{children:["Hi, I'm Griffin —"," ",(0,b.jsx)(an,{children:"I build robots that work out in the field."})]}),(0,b.jsx)(ao,{children:"I'm an MASc candidate in Electrical and Computer Engineering at UBC's Marine Robotics Lab, where I design, build and field-deploy robotic systems — from an underwater ROV fielded with the Sc'ianew First Nation to a bio-inspired surface vehicle."}),(0,b.jsx)(ao,{children:"Before robotics, I spent nearly five years as a professional software developer across aerospace, FinTech and PropTech, including flight control software for a centrifuge on the ISS."}),(0,b.jsx)(ao,{children:"I'm a born and raised Vancouverite, and I'm currently seeking hands-on robotics roles — open to field work."}),(0,b.jsxs)(ap,{children:[(0,b.jsx)(ar,{type:"button",onClick:()=>a("project-title"),children:"See the work →"}),(0,b.jsx)(as,{href:"/GriffinStaples_Resume.pdf",target:"_blank",children:"Résumé"}),(0,b.jsx)(as,{href:"https://github.com/griffstaples",target:"_blank",rel:"noopener noreferrer",children:"GitHub"})]})]})},au=[{value:"2",label:"Vehicles fielded since 2025"},{value:"91.3%",label:"Graduate average, UBC ECE"},{value:"$83,500",label:"Fellowships & research awards"},{value:"5 yrs",label:"Production software, incl. ISS"}],av=d.U.div.withConfig({displayName:"ProofStrip__Strip",componentId:"sc-ec3b2663-0"})`
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  border-bottom: 1px solid ${e.f.GunMetalBlue};
  margin: 32px 0 54px;

  @media (min-width: ${g.f.medium}) {
    grid-template-columns: repeat(4, 1fr);
  }
`,aw=d.U.div.withConfig({displayName:"ProofStrip__Cell",componentId:"sc-ec3b2663-1"})`
  padding: 20px 20px 20px 0;
  border-top: 1px solid ${e.f.GunMetalBlue};
`,ax=d.U.div.withConfig({displayName:"ProofStrip__Value",componentId:"sc-ec3b2663-2"})`
  font-size: 21px;
  font-weight: 700;
  line-height: 1;
  color: ${e.f.TextRegular};
  font-variant-numeric: tabular-nums;
`,ay=d.U.div.withConfig({displayName:"ProofStrip__Label",componentId:"sc-ec3b2663-3"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  color: ${e.f.TextDim};
  margin-top: 6px;
  letter-spacing: 0.02em;
`,az=()=>(0,b.jsx)(av,{children:au.map(a=>(0,b.jsxs)(aw,{children:[(0,b.jsx)(ax,{children:a.value}),(0,b.jsx)(ay,{children:a.label})]},a.label))}),aA=[{label:"Role",value:"Robotics engineer"},{label:"Focus",value:"Marine & field systems, edge ML"},{label:"Based",value:"Vancouver, BC"},{label:"Lab",value:"UBC Marine Robotics"},{label:"Cert.",value:"ROC(M), PCOC, WFA"},{label:"Prior",value:"5 yrs software, incl. MDA / ISS"}],aB=d.U.section.withConfig({displayName:"AtAGlance__Wrapper",componentId:"sc-f2bb44a3-0"})`
  padding: 40px 16px 0;
`,aC=d.U.dl.withConfig({displayName:"AtAGlance__Spec",componentId:"sc-f2bb44a3-1"})`
  margin: 0;
  display: grid;
  grid-template-columns: 1fr;
  column-gap: 32px;

  @media (min-width: ${g.f.medium}) {
    grid-template-columns: 1fr 1fr;
  }
`,aD=d.U.div.withConfig({displayName:"AtAGlance__SpecRow",componentId:"sc-f2bb44a3-2"})`
  display: grid;
  grid-template-columns: 64px 1fr;
  column-gap: 10px;
  padding: 10px 0;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  font-family: ${i.f.style.fontFamily};
  font-size: 12px;
`,aE=d.U.dt.withConfig({displayName:"AtAGlance__SpecLabel",componentId:"sc-f2bb44a3-3"})`
  color: ${e.f.TextDim};
  letter-spacing: 0.04em;
  text-transform: uppercase;
`,aF=d.U.dd.withConfig({displayName:"AtAGlance__SpecValue",componentId:"sc-f2bb44a3-4"})`
  margin: 0;
  color: rgba(255, 255, 255, 0.88);
`,aG=()=>(0,b.jsxs)(aB,{"aria-label":"At a glance",children:[(0,b.jsx)(aC,{children:aA.map(a=>(0,b.jsxs)(aD,{children:[(0,b.jsx)(aE,{children:a.label}),(0,b.jsx)(aF,{children:a.value})]},a.label))}),(0,b.jsx)(az,{})]});var aH=a.i(9365);let aI=["ROV & Vehicle Design","Onshape CAD","Arduino","ESP32","Reinforcement Learning","Python","C++","TypeScript","React","NextJS","Linux","Google Cloud"],aJ=[{name:"Résumé",href:"GriffinStaples_Resume.pdf",external:!1},{name:"Github",href:"https://github.com/griffstaples",external:!0},{name:"LinkedIn",href:"https://www.linkedin.com/in/griffinstaples",external:!0}],aK=d.U.div.withConfig({displayName:"SkillsSection__SkillsContainer",componentId:"sc-bba7727-0"})`
  padding: 0 16px;
`,aL=d.U.h2.withConfig({displayName:"SkillsSection__MiniLabel",componentId:"sc-bba7727-1"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 11px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: ${e.f.TextDim};
  margin: 28px 0 12px;
`,aM=(0,d.U)(aH.f).withConfig({displayName:"SkillsSection__MutedTagList",componentId:"sc-bba7727-2"})`
  li {
    border-color: ${e.f.GunMetalBlue};
    color: ${e.f.TextMuted};
  }
`,aN=d.U.div.withConfig({displayName:"SkillsSection__LinksColumn",componentId:"sc-bba7727-3"})`
  display: flex;
  flex-direction: column;
  margin-top: 4px;
`,aO=(0,d.U)(f.default).withConfig({displayName:"SkillsSection__LinkRow",componentId:"sc-bba7727-4"})`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 0;
  border-bottom: 1px solid ${e.f.GunMetalBlue};
  text-decoration: none;
  color: inherit;
  transition: opacity 0.15s ease;

  &:first-child {
    border-top: 1px solid ${e.f.GunMetalBlue};
  }

  &:hover {
    opacity: 0.72;
  }

  &:hover .arrow {
    color: ${e.f.NeonBlue};
  }
`,aP=d.U.span.withConfig({displayName:"SkillsSection__LinkName",componentId:"sc-bba7727-5"})`
  font-size: 14px;
  color: ${e.f.TextRegular};
`,aQ=d.U.span.attrs({className:"arrow"}).withConfig({displayName:"SkillsSection__LinkArrow",componentId:"sc-bba7727-6"})`
  font-family: ${i.f.style.fontFamily};
  font-size: 12px;
  color: ${e.f.TextDim};
`,aR=()=>(0,b.jsxs)(aK,{children:[(0,b.jsx)(R,{id:"skills-title",children:"Skills"}),(0,b.jsx)(aM,{tags:aI}),(0,b.jsx)(aL,{children:"Elsewhere"}),(0,b.jsx)(aN,{children:aJ.map(a=>(0,b.jsxs)(aO,{href:a.href,target:a.external?"_blank":"_self",children:[(0,b.jsx)(aP,{children:a.name}),(0,b.jsx)(aQ,{children:"↗"})]},a.name))})]}),aS=d.U.div.withConfig({displayName:"HomePageContent__PageWrapper",componentId:"sc-1ed51ffc-0"})`
  background-image: linear-gradient(
    to bottom,
    ${e.f.BackgroundColorDark},
    ${e.f.BackgroundColor}
  );
  color: ${e.f.TextRegular};
  display: flex;
  justify-content: center;
`,aT=d.U.div.withConfig({displayName:"HomePageContent__ContentWrapper",componentId:"sc-1ed51ffc-1"})`
  width: 100%;
  max-width: 800px;
`,aU=()=>(0,b.jsx)(aS,{children:(0,b.jsxs)(aT,{children:[(0,b.jsx)(C,{}),(0,b.jsx)(at,{}),(0,b.jsx)(aG,{}),(0,b.jsx)(P,{}),(0,b.jsx)(ai,{}),(0,b.jsx)(aR,{}),(0,b.jsx)(ai,{}),(0,b.jsx)(ag,{}),(0,b.jsx)(ah.f,{children:(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(aj.Q,{}),(0,b.jsx)(aj.P,{}),(0,b.jsx)(aj.R,{}),(0,b.jsx)(aj.p,{})]})})]})});a.s(["default",0,function(){return(0,b.jsxs)("div",{children:[(0,b.jsxs)(c.default,{children:[(0,b.jsx)("title",{children:"Griffin Staples — Marine & Field Robotics Engineer"}),(0,b.jsx)("meta",{name:"description",content:"Griffin Staples designs and field-deploys marine and field robotic systems, with five years of production software experience behind him."}),(0,b.jsx)("link",{rel:"icon",href:"/website_favicon.svg"})]}),(0,b.jsx)("main",{children:(0,b.jsx)(aU,{})}),(0,b.jsx)("footer",{})]})}],4733)}]})(),6025,(a,b,c)=>{let d="/home";(window.__NEXT_P=window.__NEXT_P||[]).push([d,()=>a.r(4733)]),b.hot&&b.hot.dispose(function(){window.__NEXT_P.push([d])})},3828,(a,b,c)=>{b.exports=a.r(6990)}]);