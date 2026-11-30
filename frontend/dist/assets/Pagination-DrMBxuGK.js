import{c,r as i,j as s}from"./index-C40jhk7q.js";/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=[["path",{d:"m15 18-6-6 6-6",key:"1wnfg3"}]],x=c("chevron-left",d);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const m=[["path",{d:"m9 18 6-6-6-6",key:"mthhwq"}]],h=c("chevron-right",m);/**
 * @license lucide-react v0.487.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const b=[["circle",{cx:"11",cy:"11",r:"8",key:"4ej97u"}],["path",{d:"m21 21-4.3-4.3",key:"1qie3q"}]],u=c("search",b);function f(e,t=300){const[o,n]=i.useState(e);return i.useEffect(()=>{const l=setTimeout(()=>n(e),t);return()=>clearTimeout(l)},[e,t]),o}function j({currentPage:e,totalPages:t,totalItems:o,pageSize:n,onPageChange:l}){if(t<=1)return null;const a=(e-1)*n+1,r=Math.min(e*n,o);return s.jsxs("div",{className:"flex flex-col items-center justify-between gap-3 border-t border-slate-200 bg-white px-4 py-3 sm:flex-row sm:px-6",children:[s.jsxs("p",{className:"text-xs text-slate-600",children:["Showing ",s.jsx("span",{className:"font-semibold text-slate-900",children:a})," to"," ",s.jsx("span",{className:"font-semibold text-slate-900",children:r})," of"," ",s.jsx("span",{className:"font-semibold text-slate-900",children:o})," results"]}),s.jsxs("div",{className:"flex items-center gap-1.5",children:[s.jsxs("button",{type:"button",onClick:()=>l(e-1),disabled:e<=1,className:"inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50",children:[s.jsx(x,{className:"h-3.5 w-3.5"}),"Prev"]}),s.jsxs("span",{className:"px-2.5 text-xs font-medium text-slate-600",children:["Page ",e," of ",t]}),s.jsxs("button",{type:"button",onClick:()=>l(e+1),disabled:e>=t,className:"inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50",children:["Next",s.jsx(h,{className:"h-3.5 w-3.5"})]})]})]})}export{j as P,u as S,f as u};
