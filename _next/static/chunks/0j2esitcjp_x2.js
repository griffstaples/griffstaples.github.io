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
`;a.s(["f",0,({project:a,size:c=56,className:d})=>{let{media:g}=a,h="image"===g.type?g.src:"video"===g.type?g.poster:void 0;return(0,b.jsx)(e,{$size:c,className:d,children:h&&(0,b.jsx)(f,{src:h,alt:"",loading:"lazy"})})}])},9249,535,a=>{var b=a.i(1398),c=a.i(814);let d=c.U.div.withConfig({displayName:"Attributions__AttributionContainer",componentId:"sc-1315c42-0"})``,e=c.U.a.withConfig({displayName:"Attributions__StyledLink",componentId:"sc-1315c42-1"})`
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
`;a.s(["f",0,({children:a})=>(0,b.jsxs)(g,{children:[(0,b.jsx)(h,{}),(0,b.jsxs)(i,{children:[(0,b.jsx)(f,{}),a]})]})],9249)},1705,(a,b,c)=>{c._=function(a){return a&&a.__esModule?a:{default:a}}},2456,(a,b,c)=>{function d(a){if("function"!=typeof WeakMap)return null;var b=new WeakMap,c=new WeakMap;return(d=function(a){return a?c:b})(a)}c._=function(a,b){if(!b&&a&&a.__esModule)return a;if(null===a||"object"!=typeof a&&"function"!=typeof a)return{default:a};var c=d(b);if(c&&c.has(a))return c.get(a);var e={__proto__:null},f=Object.defineProperty&&Object.getOwnPropertyDescriptor;for(var g in a)if("default"!==g&&Object.prototype.hasOwnProperty.call(a,g)){var h=f?Object.getOwnPropertyDescriptor(a,g):null;h&&(h.get||h.set)?Object.defineProperty(e,g,h):e[g]=a[g]}return e.default=a,c&&c.set(a,e),e}},3584,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"HeadManagerContext",{enumerable:!0,get:function(){return d}});let d=(a.r(1705)._(a.r(1788))).default.createContext({})},963,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={default:function(){return p},defaultHead:function(){return l}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=a.r(1705),g=a.r(2456),h=a.r(1398),i=g._(a.r(1788)),j=f._(a.r(4941)),k=a.r(3584);function l(){return[(0,h.jsx)("meta",{charSet:"utf-8"},"charset"),(0,h.jsx)("meta",{name:"viewport",content:"width=device-width"},"viewport")]}function m(a,b){return"string"==typeof b||"number"==typeof b?a:b.type===i.default.Fragment?a.concat(i.default.Children.toArray(b.props.children).reduce((a,b)=>"string"==typeof b||"number"==typeof b?a:a.concat(b),[])):a.concat(b)}let n=["name","httpEquiv","charSet","itemProp"];function o(a){let b,c,d,e;return a.reduce(m,[]).reverse().concat(l().reverse()).filter((b=new Set,c=new Set,d=new Set,e={},a=>{let f=!0,g=!1;if(a.key&&"number"!=typeof a.key&&a.key.indexOf("$")>0){g=!0;let c=a.key.slice(a.key.indexOf("$")+1);b.has(c)?f=!1:b.add(c)}switch(a.type){case"title":case"base":c.has(a.type)?f=!1:c.add(a.type);break;case"meta":for(let b=0,c=n.length;b<c;b++){let c=n[b];if(a.props.hasOwnProperty(c))if("charSet"===c)d.has(c)?f=!1:d.add(c);else{let b=a.props[c],d=e[c]||new Set;("name"!==c||!g)&&d.has(b)?f=!1:(d.add(b),e[c]=d)}}}return f})).reverse().map((a,b)=>{let c=a.key||b;return i.default.cloneElement(a,{key:c})})}let p=function({children:a}){let b=(0,i.useContext)(k.HeadManagerContext);return(0,h.jsx)(j.default,{reduceComponentsToState:o,headManager:b,children:a})};("function"==typeof c.default||"object"==typeof c.default&&null!==c.default)&&void 0===c.default.__esModule&&(Object.defineProperty(c.default,"__esModule",{value:!0}),Object.assign(c.default,c),b.exports=c.default)},4941,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0}),Object.defineProperty(c,"default",{enumerable:!0,get:function(){return h}});let d=a.r(1788),e="u"<typeof window,f=e?()=>{}:d.useLayoutEffect,g=e?()=>{}:d.useEffect;function h(a){let{headManager:b,reduceComponentsToState:c}=a;function h(){if(b&&b.mountedInstances){let a=d.Children.toArray(Array.from(b.mountedInstances).filter(Boolean));b.updateHead(c(a))}}return e&&(b?.mountedInstances?.add(a.children),h()),f(()=>(b?.mountedInstances?.add(a.children),()=>{b?.mountedInstances?.delete(a.children)})),f(()=>(b&&(b._pendingUpdate=h),()=>{b&&(b._pendingUpdate=h)})),g(()=>(b&&b._pendingUpdate&&(b._pendingUpdate(),b._pendingUpdate=null),()=>{b&&b._pendingUpdate&&(b._pendingUpdate(),b._pendingUpdate=null)})),null}},9129,(a,b,c)=>{Object.defineProperty(c,"__esModule",{value:!0});var d={DecodeError:function(){return q},MiddlewareNotFoundError:function(){return u},MissingStaticPage:function(){return t},NormalizeError:function(){return r},PageNotFoundError:function(){return s},SP:function(){return o},ST:function(){return p},WEB_VITALS:function(){return f},execOnce:function(){return g},getDisplayName:function(){return l},getLocationOrigin:function(){return j},getURL:function(){return k},isAbsoluteUrl:function(){return i},isResSent:function(){return m},loadGetInitialProps:function(){return async function a(b,c){let d=c.res||c.ctx&&c.ctx.res;if(!b.getInitialProps)return c.ctx&&c.Component?{pageProps:await a(c.Component,c.ctx)}:{};let e=await b.getInitialProps(c);if(d&&m(d))return e;if(!e)throw Error(`"${l(b)}.getInitialProps()" should resolve to an object. But found "${e}" instead.`);return e}},normalizeRepeatedSlashes:function(){return n},stringifyError:function(){return v}};for(var e in d)Object.defineProperty(c,e,{enumerable:!0,get:d[e]});let f=["CLS","FCP","INP","LCP","TTFB"];function g(a){let b,c=!1;return(...d)=>(c||(c=!0,b=a(...d)),b)}let h=/^[a-zA-Z][a-zA-Z\d+\-.]*?:/,i=a=>{let b=a.charCodeAt(0);return!!(b>=65&&b<=90||b>=97&&b<=122)&&h.test(a)};function j(){let{protocol:a,hostname:b,port:c}=window.location;return`${a}//${b}${c?":"+c:""}`}function k(){let{href:a}=window.location,b=j();return a.substring(b.length)}function l(a){return"string"==typeof a?a:a.displayName||a.name||"Unknown"}function m(a){return a.finished||a.headersSent}function n(a){let b=a.split("?");return b[0].replace(/\\/g,"/").replace(/\/\/+/g,"/")+(b[1]?`?${b.slice(1).join("?")}`:"")}let o="u">typeof performance,p=o&&["mark","measure","getEntriesByName"].every(a=>"function"==typeof performance[a]);class q extends Error{}class r extends Error{}class s extends Error{constructor(a){super(),this.code="ENOENT",this.name="PageNotFoundError",this.message=`Cannot find module for page: ${a}`}}class t extends Error{constructor(a,b){super(),this.message=`Failed to load static file for page: ${a} ${b}`}}class u extends Error{constructor(){super(),this.code="ENOENT",this.message="Cannot find the middleware module"}}function v(a){return JSON.stringify({message:a.message,stack:a.stack})}},848,a=>{var b=a.i(1398),c=a.i(1788),d=a.i(8678),e=a.i(1158),f=a.i(814),g=a.i(3233);a.i(1627);var h=a.i(1316),i=a.i(8270),j=a.i(5603),k=a.i(9249),l=a.i(535),m=a.i(7466);let n=f.U.div.withConfig({displayName:"projects__Page",componentId:"sc-49a4d721-0"})`
  background-image: linear-gradient(
    to bottom,
    ${g.f.BackgroundColorDark},
    ${g.f.BackgroundColor}
  );
  color: ${g.f.TextRegular};
  min-height: 100vh;
  display: flex;
  justify-content: center;
`,o=f.U.div.withConfig({displayName:"projects__Frame",componentId:"sc-49a4d721-1"})`
  width: 100%;
  max-width: 760px;
  padding: 0 24px;
  box-sizing: border-box;
`,p=(0,f.U)(e.default).withConfig({displayName:"projects__BackLink",componentId:"sc-49a4d721-2"})`
  font-family: ${h.f.style.fontFamily};
  font-size: 12px;
  letter-spacing: 0.04em;
  color: ${g.f.TextMuted};
  text-decoration: none;

  &:hover {
    color: ${g.f.NeonBlue};
  }
`,q=f.U.h1.withConfig({displayName:"projects__Title",componentId:"sc-49a4d721-3"})`
  font-size: 30px;
  margin: 24px 0 40px;

  @media (min-width: ${i.f.small}) {
    font-size: 36px;
  }
`,r=f.U.div.withConfig({displayName:"projects__List",componentId:"sc-49a4d721-4"})`
  display: flex;
  flex-direction: column;
  margin-bottom: 48px;
`,s=f.U.h2.withConfig({displayName:"projects__GroupLabel",componentId:"sc-49a4d721-5"})`
  font-family: ${h.f.style.fontFamily};
  font-size: 11px;
  font-weight: 400;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: ${g.f.TextDim};
  margin: 0 0 12px;
`,t=f.U.div.withConfig({displayName:"projects__RowRight",componentId:"sc-49a4d721-6"})`
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  flex-shrink: 0;
`,u=["field","research","work","software"],v=(0,f.U)(e.default).withConfig({displayName:"projects__Row",componentId:"sc-49a4d721-7"})`
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
  padding: 20px 0;
  border-top: 1px solid ${g.f.GunMetalBlue};
  text-decoration: none;
  color: inherit;
  transition: opacity 0.15s ease;

  &:last-child {
    border-bottom: 1px solid ${g.f.GunMetalBlue};
  }

  &:hover {
    opacity: 0.72;
  }
`,w=f.U.div.withConfig({displayName:"projects__RowMain",componentId:"sc-49a4d721-8"})`
  display: flex;
  align-items: center;
  gap: 14px;
  min-width: 0;
  flex: 1;
`,x=f.U.div.withConfig({displayName:"projects__RowLeft",componentId:"sc-49a4d721-9"})`
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
`,y=f.U.h3.withConfig({displayName:"projects__RowTitle",componentId:"sc-49a4d721-10"})`
  font-size: 17px;
  margin: 0;
  color: ${g.f.TextRegular};
`,z=f.U.div.withConfig({displayName:"projects__RowTeaser",componentId:"sc-49a4d721-11"})`
  font-size: 13px;
  color: ${g.f.TextMuted};
  max-width: 50ch;
`,A=f.U.div.withConfig({displayName:"projects__RowStatus",componentId:"sc-49a4d721-12"})`
  font-family: ${h.f.style.fontFamily};
  font-size: 11px;
  color: ${g.f.TextDim};
  white-space: nowrap;
`,B=f.U.details.withConfig({displayName:"projects__Archive",componentId:"sc-49a4d721-13"})`
  margin-bottom: 48px;
  scroll-margin-top: 24px;

  &[open] > summary .chevron {
    transform: rotate(90deg);
  }
`,C=f.U.summary.withConfig({displayName:"projects__ArchiveSummary",componentId:"sc-49a4d721-14"})`
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 6px 10px;
  cursor: pointer;
  list-style: none;
  padding: 16px 0;
  border-top: 1px solid ${g.f.GunMetalBlue};
  border-bottom: 1px solid ${g.f.GunMetalBlue};
  margin-bottom: 32px;
  font-family: ${h.f.style.fontFamily};
  font-size: 13px;
  letter-spacing: 0.04em;
  color: ${g.f.TextMuted};

  &::-webkit-details-marker {
    display: none;
  }

  &:hover {
    color: ${g.f.NeonBlue};
  }
`,D=f.U.span.attrs({className:"chevron"}).withConfig({displayName:"projects__Chevron",componentId:"sc-49a4d721-15"})`
  display: inline-block;
  transition: transform 0.15s ease;
`,E=f.U.span.withConfig({displayName:"projects__ArchiveNote",componentId:"sc-49a4d721-16"})`
  color: ${g.f.TextDim};
  font-size: 12px;
`,F=({projects:a})=>(0,b.jsx)(b.Fragment,{children:u.map(c=>{let d=a.filter(a=>a.category===c);return 0===d.length?null:(0,b.jsxs)("section",{children:[(0,b.jsx)(s,{children:j.A[c]}),(0,b.jsx)(r,{children:d.map(a=>(0,b.jsxs)(v,{href:`/projects/${a.slug}`,children:[(0,b.jsxs)(w,{children:[(0,b.jsx)(m.f,{project:a}),(0,b.jsxs)(x,{children:[(0,b.jsx)(y,{children:a.title}),(0,b.jsx)(z,{children:a.teaser})]})]}),(0,b.jsxs)(t,{children:[a.period&&(0,b.jsx)(A,{children:a.period}),(0,b.jsx)(A,{children:a.status})]})]},a.slug))})]},c)})});a.s(["default",0,function(){let a=(0,c.useRef)(null),e=j.w.filter(a=>a.featured),f=j.w.filter(a=>!a.featured);return(0,c.useEffect)(()=>{"#archive"===window.location.hash&&a.current&&(a.current.open=!0,a.current.scrollIntoView())},[]),(0,b.jsxs)(b.Fragment,{children:[(0,b.jsxs)(d.default,{children:[(0,b.jsx)("title",{children:"Projects — Griffin Staples"}),(0,b.jsx)("meta",{name:"description",content:"Marine robotics, embedded systems, edge ML and software projects by Griffin Staples."}),(0,b.jsx)("link",{rel:"icon",href:"/website_favicon.svg"})]}),(0,b.jsx)(n,{children:(0,b.jsxs)(o,{children:[(0,b.jsx)(p,{href:"/home",children:"← Home"}),(0,b.jsx)(q,{children:"Projects"}),(0,b.jsx)(F,{projects:e}),f.length>0&&(0,b.jsxs)(B,{id:"archive",ref:a,children:[(0,b.jsxs)(C,{children:[(0,b.jsx)(D,{children:"›"}),(0,b.jsxs)("span",{children:["Archive · ",f.length," more projects"]}),(0,b.jsx)(E,{children:"older work, side projects and software roles"})]}),(0,b.jsx)(F,{projects:f})]}),(0,b.jsx)(k.f,{children:(0,b.jsxs)(b.Fragment,{children:[(0,b.jsx)(l.Q,{}),(0,b.jsx)(l.R,{}),(0,b.jsx)(l.p,{})]})})]})})]})}])}]})(),5423,(a,b,c)=>{let d="/projects";(window.__NEXT_P=window.__NEXT_P||[]).push([d,()=>a.r(848)]),b.hot&&b.hot.dispose(function(){window.__NEXT_P.push([d])})},8805,a=>{a.v(b=>Promise.all(["static/chunks/17-xv-x0mjrh1.js"].map(b=>a.l(b))).then(()=>b(9466)))},8761,a=>{a.v(b=>Promise.all(["static/chunks/15tx475pz24n8.js"].map(b=>a.l(b))).then(()=>b(3594)))}]);