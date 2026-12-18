var oi=Object.defineProperty;var ni=Object.getOwnPropertyDescriptor;var l=(s,i,e,t)=>{for(var r=t>1?void 0:t?ni(i,e):i,o=s.length-1,n;o>=0;o--)(n=s[o])&&(r=(t?n(i,e,r):n(r))||r);return t&&r&&oi(i,e,r),r};var Se=globalThis,je=Se.ShadowRoot&&(Se.ShadyCSS===void 0||Se.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ke=Symbol(),at=new WeakMap,be=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==Ke)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o,e=this.t;if(je&&i===void 0){let t=e!==void 0&&e.length===1;t&&(i=at.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&at.set(e,i))}return i}toString(){return this.cssText}},lt=s=>new be(typeof s=="string"?s:s+"",void 0,Ke),y=(s,...i)=>{let e=s.length===1?s[0]:i.reduce((t,r,o)=>t+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[o+1],s[0]);return new be(e,s,Ke)},dt=(s,i)=>{if(je)s.adoptedStyleSheets=i.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of i){let t=document.createElement("style"),r=Se.litNonce;r!==void 0&&t.setAttribute("nonce",r),t.textContent=e.cssText,s.appendChild(t)}},Ze=je?s=>s:s=>s instanceof CSSStyleSheet?(i=>{let e="";for(let t of i.cssRules)e+=t.cssText;return lt(e)})(s):s;var{is:ai,defineProperty:li,getOwnPropertyDescriptor:di,getOwnPropertyNames:pi,getOwnPropertySymbols:ci,getPrototypeOf:ui}=Object,Pe=globalThis,pt=Pe.trustedTypes,hi=pt?pt.emptyScript:"",mi=Pe.reactiveElementPolyfillSupport,ve=(s,i)=>s,ye={toAttribute(s,i){switch(i){case Boolean:s=s?hi:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,i){let e=s;switch(i){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Me=(s,i)=>!ai(s,i),ct={attribute:!0,type:String,converter:ye,reflect:!1,useDefault:!1,hasChanged:Me};Symbol.metadata??=Symbol("metadata"),Pe.litPropertyMetadata??=new WeakMap;var K=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=ct){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){let t=Symbol(),r=this.getPropertyDescriptor(i,t,e);r!==void 0&&li(this.prototype,i,r)}}static getPropertyDescriptor(i,e,t){let{get:r,set:o}=di(this.prototype,i)??{get(){return this[e]},set(n){this[e]=n}};return{get:r,set(n){let c=r?.call(this);o?.call(this,n),this.requestUpdate(i,c,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??ct}static _$Ei(){if(this.hasOwnProperty(ve("elementProperties")))return;let i=ui(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(ve("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ve("properties"))){let e=this.properties,t=[...pi(e),...ci(e)];for(let r of t)this.createProperty(r,e[r])}let i=this[Symbol.metadata];if(i!==null){let e=litPropertyMetadata.get(i);if(e!==void 0)for(let[t,r]of e)this.elementProperties.set(t,r)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let r=this._$Eu(e,t);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){let e=[];if(Array.isArray(i)){let t=new Set(i.flat(1/0).reverse());for(let r of t)e.unshift(Ze(r))}else i!==void 0&&e.push(Ze(i));return e}static _$Eu(i,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){let i=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){let i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return dt(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){let t=this.constructor.elementProperties.get(i),r=this.constructor._$Eu(i,t);if(r!==void 0&&t.reflect===!0){let o=(t.converter?.toAttribute!==void 0?t.converter:ye).toAttribute(e,t.type);this._$Em=i,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(i,e){let t=this.constructor,r=t._$Eh.get(i);if(r!==void 0&&this._$Em!==r){let o=t.getPropertyOptions(r),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:ye;this._$Em=r;let c=n.fromAttribute(e,o.type);this[r]=c??this._$Ej?.get(r)??c,this._$Em=null}}requestUpdate(i,e,t,r=!1,o){if(i!==void 0){let n=this.constructor;if(r===!1&&(o=this[i]),t??=n.getPropertyOptions(i),!((t.hasChanged??Me)(o,e)||t.useDefault&&t.reflect&&o===this._$Ej?.get(i)&&!this.hasAttribute(n._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:r,wrapped:o},n){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,n??e??this[i]),o!==!0||n!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),r===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[r,o]of t){let{wrapped:n}=o,c=this[r];n!==!0||this._$AL.has(r)||c===void 0||this.C(r,void 0,o,c)}}let i=!1,e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};K.elementStyles=[],K.shadowRootOptions={mode:"open"},K[ve("elementProperties")]=new Map,K[ve("finalized")]=new Map,mi?.({ReactiveElement:K}),(Pe.reactiveElementVersions??=[]).push("2.1.2");var Qe=globalThis,ut=s=>s,Le=Qe.trustedTypes,ht=Le?Le.createPolicy("lit-html",{createHTML:s=>s}):void 0,We="$lit$",Z=`lit$${Math.random().toFixed(9).slice(2)}$`,Ye="?"+Z,gi=`<${Ye}>`,de=document,$e=()=>de.createComment(""),ke=s=>s===null||typeof s!="object"&&typeof s!="function",Xe=Array.isArray,yt=s=>Xe(s)||typeof s?.[Symbol.iterator]=="function",Ge=`[ 	
\f\r]`,xe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,mt=/-->/g,gt=/>/g,ae=RegExp(`>|${Ge}(?:([^\\s"'>=/]+)(${Ge}*=${Ge}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ft=/'/g,bt=/"/g,xt=/^(?:script|style|textarea|title)$/i,Je=s=>(i,...e)=>({_$litType$:s,strings:i,values:e}),a=Je(1),$t=Je(2),er=Je(3),G=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),vt=new WeakMap,le=de.createTreeWalker(de,129);function kt(s,i){if(!Xe(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return ht!==void 0?ht.createHTML(i):i}var _t=(s,i)=>{let e=s.length-1,t=[],r,o=i===2?"<svg>":i===3?"<math>":"",n=xe;for(let c=0;c<e;c++){let d=s[c],h,k,f=-1,w=0;for(;w<d.length&&(n.lastIndex=w,k=n.exec(d),k!==null);)w=n.lastIndex,n===xe?k[1]==="!--"?n=mt:k[1]!==void 0?n=gt:k[2]!==void 0?(xt.test(k[2])&&(r=RegExp("</"+k[2],"g")),n=ae):k[3]!==void 0&&(n=ae):n===ae?k[0]===">"?(n=r??xe,f=-1):k[1]===void 0?f=-2:(f=n.lastIndex-k[2].length,h=k[1],n=k[3]===void 0?ae:k[3]==='"'?bt:ft):n===bt||n===ft?n=ae:n===mt||n===gt?n=xe:(n=ae,r=void 0);let _=n===ae&&s[c+1].startsWith("/>")?" ":"";o+=n===xe?d+gi:f>=0?(t.push(h),d.slice(0,f)+We+d.slice(f)+Z+_):d+Z+(f===-2?c:_)}return[kt(s,o+(s[e]||"<?>")+(i===2?"</svg>":i===3?"</math>":"")),t]},_e=class s{constructor({strings:i,_$litType$:e},t){let r;this.parts=[];let o=0,n=0,c=i.length-1,d=this.parts,[h,k]=_t(i,e);if(this.el=s.createElement(h,t),le.currentNode=this.el.content,e===2||e===3){let f=this.el.content.firstChild;f.replaceWith(...f.childNodes)}for(;(r=le.nextNode())!==null&&d.length<c;){if(r.nodeType===1){if(r.hasAttributes())for(let f of r.getAttributeNames())if(f.endsWith(We)){let w=k[n++],_=r.getAttribute(f).split(Z),E=/([.?@])?(.*)/.exec(w);d.push({type:1,index:o,name:E[2],strings:_,ctor:E[1]==="."?He:E[1]==="?"?Re:E[1]==="@"?Ie:ce}),r.removeAttribute(f)}else f.startsWith(Z)&&(d.push({type:6,index:o}),r.removeAttribute(f));if(xt.test(r.tagName)){let f=r.textContent.split(Z),w=f.length-1;if(w>0){r.textContent=Le?Le.emptyScript:"";for(let _=0;_<w;_++)r.append(f[_],$e()),le.nextNode(),d.push({type:2,index:++o});r.append(f[w],$e())}}}else if(r.nodeType===8)if(r.data===Ye)d.push({type:2,index:o});else{let f=-1;for(;(f=r.data.indexOf(Z,f+1))!==-1;)d.push({type:7,index:o}),f+=Z.length-1}o++}}static createElement(i,e){let t=de.createElement("template");return t.innerHTML=i,t}};function pe(s,i,e=s,t){if(i===G)return i;let r=t!==void 0?e._$Co?.[t]:e._$Cl,o=ke(i)?void 0:i._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(s),r._$AT(s,e,t)),t!==void 0?(e._$Co??=[])[t]=r:e._$Cl=r),r!==void 0&&(i=pe(s,r._$AS(s,i.values),r,t)),i}var Ce=class{constructor(i,e){this._$AV=[],this._$AN=void 0,this._$AD=i,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(i){let{el:{content:e},parts:t}=this._$AD,r=(i?.creationScope??de).importNode(e,!0);le.currentNode=r;let o=le.nextNode(),n=0,c=0,d=t[0];for(;d!==void 0;){if(n===d.index){let h;d.type===2?h=new me(o,o.nextSibling,this,i):d.type===1?h=new d.ctor(o,d.name,d.strings,this,i):d.type===6&&(h=new ze(o,this,i)),this._$AV.push(h),d=t[++c]}n!==d?.index&&(o=le.nextNode(),n++)}return le.currentNode=de,r}p(i){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(i,t,e),e+=t.strings.length-2):t._$AI(i[e])),e++}},me=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(i,e,t,r){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=i,this._$AB=e,this._$AM=t,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let i=this._$AA.parentNode,e=this._$AM;return e!==void 0&&i?.nodeType===11&&(i=e.parentNode),i}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(i,e=this){i=pe(this,i,e),ke(i)?i===p||i==null||i===""?(this._$AH!==p&&this._$AR(),this._$AH=p):i!==this._$AH&&i!==G&&this._(i):i._$litType$!==void 0?this.$(i):i.nodeType!==void 0?this.T(i):yt(i)?this.k(i):this._(i)}O(i){return this._$AA.parentNode.insertBefore(i,this._$AB)}T(i){this._$AH!==i&&(this._$AR(),this._$AH=this.O(i))}_(i){this._$AH!==p&&ke(this._$AH)?this._$AA.nextSibling.data=i:this.T(de.createTextNode(i)),this._$AH=i}$(i){let{values:e,_$litType$:t}=i,r=typeof t=="number"?this._$AC(i):(t.el===void 0&&(t.el=_e.createElement(kt(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===r)this._$AH.p(e);else{let o=new Ce(r,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(i){let e=vt.get(i.strings);return e===void 0&&vt.set(i.strings,e=new _e(i)),e}k(i){Xe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,r=0;for(let o of i)r===e.length?e.push(t=new s(this.O($e()),this.O($e()),this,this.options)):t=e[r],t._$AI(o),r++;r<e.length&&(this._$AR(t&&t._$AB.nextSibling,r),e.length=r)}_$AR(i=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);i!==this._$AB;){let t=ut(i).nextSibling;ut(i).remove(),i=t}}setConnected(i){this._$AM===void 0&&(this._$Cv=i,this._$AP?.(i))}},ce=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(i,e,t,r,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=i,this.name=e,this._$AM=r,this.options=o,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=p}_$AI(i,e=this,t,r){let o=this.strings,n=!1;if(o===void 0)i=pe(this,i,e,0),n=!ke(i)||i!==this._$AH&&i!==G,n&&(this._$AH=i);else{let c=i,d,h;for(i=o[0],d=0;d<o.length-1;d++)h=pe(this,c[t+d],e,d),h===G&&(h=this._$AH[d]),n||=!ke(h)||h!==this._$AH[d],h===p?i=p:i!==p&&(i+=(h??"")+o[d+1]),this._$AH[d]=h}n&&!r&&this.j(i)}j(i){i===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,i??"")}},He=class extends ce{constructor(){super(...arguments),this.type=3}j(i){this.element[this.name]=i===p?void 0:i}},Re=class extends ce{constructor(){super(...arguments),this.type=4}j(i){this.element.toggleAttribute(this.name,!!i&&i!==p)}},Ie=class extends ce{constructor(i,e,t,r,o){super(i,e,t,r,o),this.type=5}_$AI(i,e=this){if((i=pe(this,i,e,0)??p)===G)return;let t=this._$AH,r=i===p&&t!==p||i.capture!==t.capture||i.once!==t.once||i.passive!==t.passive,o=i!==p&&(t===p||r);r&&this.element.removeEventListener(this.name,this,t),o&&this.element.addEventListener(this.name,this,i),this._$AH=i}handleEvent(i){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,i):this._$AH.handleEvent(i)}},ze=class{constructor(i,e,t){this.element=i,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(i){pe(this,i)}},wt={M:We,P:Z,A:Ye,C:1,L:_t,R:Ce,D:yt,V:pe,I:me,H:ce,N:Re,U:Ie,B:He,F:ze},fi=Qe.litHtmlPolyfillSupport;fi?.(_e,me),(Qe.litHtmlVersions??=[]).push("3.3.3");var Tt=(s,i,e)=>{let t=e?.renderBefore??i,r=t._$litPart$;if(r===void 0){let o=e?.renderBefore??null;t._$litPart$=r=new me(i.insertBefore($e(),o),o,void 0,e??{})}return r._$AI(s),r};var et=globalThis,b=class extends K{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Tt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return G}};b._$litElement$=!0,b.finalized=!0,et.litElementHydrateSupport?.({LitElement:b});var bi=et.litElementPolyfillSupport;bi?.({LitElement:b});(et.litElementVersions??=[]).push("4.2.2");var vi={attribute:!0,type:String,converter:ye,reflect:!1,hasChanged:Me},yi=(s=vi,i,e)=>{let{kind:t,metadata:r}=e,o=globalThis.litPropertyMetadata.get(r);if(o===void 0&&globalThis.litPropertyMetadata.set(r,o=new Map),t==="setter"&&((s=Object.create(s)).wrapped=!0),o.set(e.name,s),t==="accessor"){let{name:n}=e;return{set(c){let d=i.get.call(this);i.set.call(this,c),this.requestUpdate(n,d,s,!0,c)},init(c){return c!==void 0&&this.C(n,void 0,s,c),c}}}if(t==="setter"){let{name:n}=e;return function(c){let d=this[n];i.call(this,c),this.requestUpdate(n,d,s,!0,c)}}throw Error("Unsupported decorator location: "+t)};function u(s){return(i,e)=>typeof e=="object"?yi(s,i,e):((t,r,o)=>{let n=r.hasOwnProperty(o);return r.constructor.createProperty(o,t),n?Object.getOwnPropertyDescriptor(r,o):void 0})(s,i,e)}function g(s){return u({...s,state:!0,attribute:!1})}var ue=(s,i,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof i!="object"&&Object.defineProperty(s,i,e),e);function Et(s,i){return(e,t,r)=>{let o=n=>n.renderRoot?.querySelector(s)??null;if(i){let{get:n,set:c}=typeof t=="object"?e:r??(()=>{let d=Symbol();return{get(){return this[d]},set(h){this[d]=h}}})();return ue(e,t,{get(){let d=n.call(this);return d===void 0&&(d=o(this),(d!==null||this.hasUpdated)&&c.call(this,d)),d}})}return ue(e,t,{get(){return o(this)}})}}var x=s=>i=>{customElements.get(s)||customElements.define(s,i)};var At={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},St=s=>(...i)=>({_$litDirective$:s,values:i}),qe=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,e,t){this._$Ct=i,this._$AM=e,this._$Ci=t}_$AS(i,e){return this.update(i,e)}update(i,e){return this.render(...e)}};var{I:xi}=wt,jt=s=>s;var Pt=()=>document.createComment(""),ge=(s,i,e)=>{let t=s._$AA.parentNode,r=i===void 0?s._$AB:i._$AA;if(e===void 0){let o=t.insertBefore(Pt(),r),n=t.insertBefore(Pt(),r);e=new xi(o,n,s,s.options)}else{let o=e._$AB.nextSibling,n=e._$AM,c=n!==s;if(c){let d;e._$AQ?.(s),e._$AM=s,e._$AP!==void 0&&(d=s._$AU)!==n._$AU&&e._$AP(d)}if(o!==r||c){let d=e._$AA;for(;d!==o;){let h=jt(d).nextSibling;jt(t).insertBefore(d,r),d=h}}}return e},ie=(s,i,e=s)=>(s._$AI(i,e),s),$i={},Mt=(s,i=$i)=>s._$AH=i,Lt=s=>s._$AH,De=s=>{s._$AR(),s._$AA.remove()};var Ct=(s,i,e)=>{let t=new Map;for(let r=i;r<=e;r++)t.set(s[r],r);return t},O=St(class extends qe{constructor(s){if(super(s),s.type!==At.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,i,e){let t;e===void 0?e=i:i!==void 0&&(t=i);let r=[],o=[],n=0;for(let c of s)r[n]=t?t(c,n):n,o[n]=e(c,n),n++;return{values:o,keys:r}}render(s,i,e){return this.dt(s,i,e).values}update(s,[i,e,t]){let r=Lt(s),{values:o,keys:n}=this.dt(i,e,t);if(!Array.isArray(r))return this.ut=n,o;let c=this.ut??=[],d=[],h,k,f=0,w=r.length-1,_=0,E=o.length-1;for(;f<=w&&_<=E;)if(r[f]===null)f++;else if(r[w]===null)w--;else if(c[f]===n[_])d[_]=ie(r[f],o[_]),f++,_++;else if(c[w]===n[E])d[E]=ie(r[w],o[E]),w--,E--;else if(c[f]===n[E])d[E]=ie(r[f],o[E]),ge(s,d[E+1],r[f]),f++,E--;else if(c[w]===n[_])d[_]=ie(r[w],o[_]),ge(s,r[f],r[w]),w--,_++;else if(h===void 0&&(h=Ct(n,_,E),k=Ct(c,f,w)),h.has(c[f]))if(h.has(c[w])){let F=k.get(n[_]),Fe=F!==void 0?r[F]:null;if(Fe===null){let nt=ge(s,r[f]);ie(nt,o[_]),d[_]=nt}else d[_]=ie(Fe,o[_]),ge(s,r[f],Fe),r[F]=null;_++}else De(r[w]),w--;else De(r[f]),f++;for(;_<=E;){let F=ge(s,d[E+1]);ie(F,o[_]),d[_++]=F}for(;f<=w;){let F=r[f++];F!==null&&De(F)}return this.ut=n,Mt(s,d),G}});var Ne="jumbo";var C=class extends Error{constructor(e,t){super(t??e);this.kind=e;this.detail=t;this.name="JumboError"}},ki={not_found:"not_found",auth_failed:"auth_failed",unavailable:"unavailable",invalid:"invalid",product_not_found:"product_not_found",service_validation_error:"action_failed",home_assistant_error:"action_failed",unknown_command:"not_set_up"};function v(s){if(s instanceof C)return s;if(typeof s=="object"&&s!==null){let{code:i,message:e}=s,t=typeof e=="string"?e:void 0;return typeof i=="string"?new C(ki[i]??"unknown",t):new C("unknown",t)}return new C("unknown",typeof s=="string"?s:void 0)}async function tt(s){try{return await s.connection.sendMessagePromise({type:"config_entries/get",domain:Ne})}catch(i){throw v(i)}}async function Ht(s){let[i,...e]=await tt(s);if(i===void 0)throw new C("not_set_up");if(e.length>0)throw new C("multiple_entries");if(i.state!=="loaded")throw new C("not_loaded");return i.entry_id}var Oe=class{constructor(i,e){this.getHass=i;this.entryId=e}search(i,e=0,t=24){return this.send("jumbo/search",{query:i,offset:e,limit:t})}async suggestions(i){return(await this.send("jumbo/suggestions",{query:i})).suggestions}product(i){return this.send("jumbo/product",{sku:i})}setQuantity(i,e){return this.send("jumbo/basket/set_quantity",{sku:i,quantity:e})}earlierBought(i=0,e=24){return this.send("jumbo/earlier_bought",{offset:i,limit:e})}async lists(){return(await this.send("jumbo/lists",{})).lists}list(i,e=0,t=24){return this.send("jumbo/list",{list_id:i,offset:e,limit:t})}addListToBasket(i){return this.action("add_list_to_basket",{list_id:i})}async emptyBasket(){await this.callService(Ne,"empty_basket",{config_entry_id:this.entryId})}priceHistory(i,e=90){return this.send("jumbo/price_history",{sku:i,days:e})}async promotions(){return(await this.send("jumbo/promotions",{})).promotions}subscribeOrders(i){return this.subscribe(i,{type:"jumbo/orders/subscribe",entry_id:this.entryId})}shoppingListEntityId(){return this.entityId("shopping_list")}hasDeliverySlots(){return this.entityId("next_delivery_slot")!==void 0}deliverySlots(){return this.send("jumbo/delivery_slots",{})}async restock(){return(await this.send("jumbo/restock",{})).products}addRestockToBasket(){return this.action("get_restock_suggestions",{add_to_basket:!0})}async alternatives(i){return(await this.action("get_alternatives",{sku:i})).alternatives}async swapProduct(i,e){await this.action("swap_product",{sku:i,new_sku:e})}searchRecipes(i,e=0,t=24){return this.send("jumbo/recipe/search",{query:i,offset:e,limit:t})}recipe(i,e){return this.send("jumbo/recipe",{recipe_id:i,...e===void 0?{}:{portions:e}})}addRecipeToBasket(i,e,t){return this.action("add_recipe_to_basket",{recipe_id:i,portions:e,only_missing:t})}subscribeTodoItems(i,e){return this.subscribe(t=>e(t.items),{type:"todo/item/subscribe",entity_id:i})}async addTodoItem(i,e){await this.callService("todo","add_item",{item:e},i)}async setTodoItemDone(i,e,t){await this.callService("todo","update_item",{item:e,status:t?"completed":"needs_action"},i)}async removeTodoItem(i,e){await this.callService("todo","remove_item",{item:e},i)}addMissingToBasket(){return this.action("add_missing_to_basket",{include_substituted:!1})}async subscribeBasket(i){try{return await this.getHass().connection.subscribeMessage(i,{type:"jumbo/basket/subscribe",entry_id:this.entryId},{resubscribe:!1})}catch(e){throw v(e)}}onConnectionReady(i){let e=this.getHass().connection;return e.addEventListener("ready",i),()=>e.removeEventListener("ready",i)}entityId(i){let{entities:e={},devices:t={}}=this.getHass();return Object.values(e).find(r=>r.platform===Ne&&r.translation_key===i&&!!r.device_id&&t[r.device_id]?.config_entries.includes(this.entryId))?.entity_id}async action(i,e){return(await this.request({type:"call_service",domain:Ne,service:i,service_data:{config_entry_id:this.entryId,...e},return_response:!0})).response}async subscribe(i,e){try{return await this.getHass().connection.subscribeMessage(i,e)}catch(t){throw v(t)}}async callService(i,e,t,r){await this.request({type:"call_service",domain:i,service:e,service_data:t,...r?{target:{entity_id:r}}:{}})}send(i,e){return this.request({type:i,entry_id:this.entryId,...e})}async request(i){try{return await this.getHass().connection.sendMessagePromise(i)}catch(e){throw v(e)}}};var Rt=new Map;function _i(s,i){let e=`${s}|${i}`,t=Rt.get(e);if(!t){try{t=new Intl.NumberFormat(s,{style:"currency",currency:i})}catch{t=new Intl.NumberFormat("en",{style:"currency",currency:"EUR"})}Rt.set(e,t)}return t}function z(s,i,e="EUR"){return _i(i,e).format(s)}function we(s,i){return z(s/100,i)}function W(s){if(s==null||s.trim()==="")return;let i=Number(s);return Number.isFinite(i)?i:void 0}function Y(s,i){try{return new Intl.NumberFormat(i,{maximumFractionDigits:3}).format(s)}catch{return String(s)}}var It=new Map;function zt(s,i){let e=`${s}|${JSON.stringify(i)}`,t=It.get(e);if(!t){try{t=new Intl.DateTimeFormat(s,i)}catch{t=new Intl.DateTimeFormat("en",i)}It.set(e,t)}return t}function P(s){if(!s)return;let i=new Date(s);return Number.isNaN(i.getTime())?void 0:i}var wi={weekday:"short",day:"numeric",month:"short"},Ti={hour:"2-digit",minute:"2-digit"};function U(s,i){return zt(i,wi).format(s)}function Q(s,i){return zt(i,Ti).format(s)}function qt(s,i){return`${U(s,i)} ${Q(s,i)}`}function Ue(s,i,e){let t=`${U(s,e)}, ${Q(s,e)}`;return i?`${t} – ${Q(i,e)}`:t}var Ei={plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",remove:"M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",basket:"M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z",earlier:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",lists:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",alert:"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",image:"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z",check:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z",truck:"M18 18.5C18.83 18.5 19.5 17.83 19.5 17C19.5 16.17 18.83 15.5 18 15.5C17.17 15.5 16.5 16.17 16.5 17C16.5 17.83 17.17 18.5 18 18.5M19.5 9.5H17V12H21.46L19.5 9.5M6 18.5C6.83 18.5 7.5 17.83 7.5 17C7.5 16.17 6.83 15.5 6 15.5C5.17 15.5 4.5 16.17 4.5 17C4.5 17.83 5.17 18.5 6 18.5M20 8L23 12V17H21C21 18.66 19.66 20 18 20C16.34 20 15 18.66 15 17H9C9 18.66 7.66 20 6 20C4.34 20 3 18.66 3 17H1V6C1 4.89 1.89 4 3 4H17V8H20M3 6V15H3.76C4.31 14.39 5.11 14 6 14C6.89 14 7.69 14.39 8.24 15H15V6H3M10 7L13.5 10.5L10 14V11.5H5V9.5H10V7Z",store:"M18.36 9L18.96 12H5.04L5.64 9H18.36M20 4H4V6H20V4M20 7H4L3 12V14H4V20H14V14H18V20H20V14H21V12L20 7M6 18V14H12V18H6Z",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",tag:"M21.41 11.58L12.41 2.58A2 2 0 0 0 11 2H4A2 2 0 0 0 2 4V11A2 2 0 0 0 2.59 12.42L11.59 21.42A2 2 0 0 0 13 22A2 2 0 0 0 14.41 21.41L21.41 14.41A2 2 0 0 0 22 13A2 2 0 0 0 21.41 11.58M13 20L4 11V4H11L20 13M6.5 5A1.5 1.5 0 1 1 5 6.5A1.5 1.5 0 0 1 6.5 5Z",orders:"M19.5 3.5L18 2L16.5 3.5L15 2L13.5 3.5L12 2L10.5 3.5L9 2L7.5 3.5L6 2L4.5 3.5L3 2V22L4.5 20.5L6 22L7.5 20.5L9 22L10.5 20.5L12 22L13.5 20.5L15 22L16.5 20.5L18 22L19.5 20.5L21 22V2L19.5 3.5M19 19H5V5H19V19M6 15H18V17H6M6 11H18V13H6M6 7H18V9H6V7Z",shop:"M5.06 3C4.63 3 4.22 3.14 3.84 3.42S3.24 4.06 3.14 4.5L2.11 8.91C1.86 10 2.06 10.95 2.72 11.77L3 12.05V19C3 19.5 3.2 20 3.61 20.39S4.5 21 5 21H19C19.5 21 20 20.8 20.39 20.39S21 19.5 21 19V12.05L21.28 11.77C21.94 10.95 22.14 10 21.89 8.91L20.86 4.5C20.73 4.06 20.5 3.7 20.13 3.42C19.77 3.14 19.38 3 18.94 3H5.06M18.89 4.97L19.97 9.38C20.06 9.81 19.97 10.2 19.69 10.55C19.44 10.86 19.13 11 18.75 11C18.44 11 18.17 10.9 17.95 10.66C17.73 10.43 17.61 10.16 17.58 9.84L16.97 5L18.89 4.97M5.06 5H7.03L6.42 9.84C6.3 10.63 5.91 11 5.25 11C4.84 11 4.53 10.86 4.31 10.55C4.03 10.2 3.94 9.81 4.03 9.38L5.06 5M9.05 5H11V9.7C11 10.05 10.89 10.35 10.64 10.62C10.39 10.88 10.08 11 9.7 11C9.36 11 9.07 10.88 8.84 10.59S8.5 10 8.5 9.66V9.5L9.05 5M13 5H14.95L15.5 9.5C15.58 9.92 15.5 10.27 15.21 10.57C14.95 10.87 14.61 11 14.2 11C13.89 11 13.61 10.88 13.36 10.62C13.11 10.35 13 10.05 13 9.7V5M7.45 12.05C8.08 12.67 8.86 13 9.8 13C10.64 13 11.38 12.67 12 12.05C12.69 12.67 13.45 13 14.3 13C15.17 13 15.92 12.67 16.55 12.05C17.11 12.67 17.86 13 18.8 13H19.03V19H5V13H5.25C6.16 13 6.89 12.67 7.45 12.05Z",checkbox:"M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,5V19H5V5H19Z",checkbox_marked:"M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z",shopping_list:"M19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M7 7H17V5H19V19H5V5H7V7M12 17V15H17V17H12M12 11V9H17V11H12M8 12V9H7V8H9V12H8M9.25 14C9.66 14 10 14.34 10 14.75C10 14.95 9.92 15.14 9.79 15.27L8.12 17H10V18H7V17.08L9 15H7V14H9.25",recipe:"M11,9H9V2H7V9H5V2H3V9C3,11.12 4.66,12.84 6.75,12.97V22H9.25V12.97C11.34,12.84 13,11.12 13,9V2H11V9M16,6V14H18.5V22H21V2C18.24,2 16,4.24 16,6Z",swap:"M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z",running_out:"M6,2H18V8H18V8L14,12L18,16V16H18V22H6V16H6V16L10,12L6,8V8H6V2M16,16.5L12,12.5L8,16.5V20H16V16.5M12,11.5L16,7.5V4H8V7.5L12,11.5M10,6H14V6.75L12,8.75L10,6.75V6Z",open_in_new:"M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"},m=s=>a`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d=${Ei[s]}></path>
  </svg>`;var $=y`
  :host {
    --_accent: var(--jumbo-card-accent-color, var(--primary-color, #03a9f4));
    --_on-accent: var(--jumbo-card-on-accent-color, var(--text-primary-color, #fff));
    --_promo: var(--jumbo-card-promo-color, var(--_accent));
    --_on-promo: var(--jumbo-card-on-promo-color, var(--_on-accent));
    --_surface: var(--ha-card-background, var(--card-background-color, #fff));
    --_muted: var(--secondary-text-color, #727272);
    --_divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --_placeholder: var(--secondary-background-color, #e5e5e5);
    --_error: var(--error-color, #db4437);
    --_success: var(--success-color, #43a047);
  }

  *,
  *::before,
  *::after {
    box-sizing: border-box;
  }

  [hidden] {
    display: none !important;
  }

  .icon {
    width: 24px;
    height: 24px;
    fill: currentColor;
    flex: none;
  }

  button {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    margin: 0;
    padding: 0;
    cursor: pointer;
    -webkit-tap-highlight-color: transparent;
  }

  button:disabled {
    cursor: default;
  }

  :focus-visible {
    outline: 2px solid var(--_accent);
    outline-offset: 2px;
  }

  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    min-height: 40px;
    padding: 0 20px;
    border-radius: 20px;
    font-weight: 500;
    color: var(--_accent);
    border: 1px solid var(--_divider);
    transition: background-color 120ms;
  }

  .button:hover:not(:disabled) {
    background: color-mix(in srgb, var(--_accent) 10%, transparent);
  }

  .button:disabled {
    color: var(--_muted);
  }

  .state {
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    gap: 8px;
    padding: 40px 16px;
    color: var(--_muted);
  }

  .state .icon {
    width: 48px;
    height: 48px;
    opacity: 0.6;
  }

  .state.error .icon {
    color: var(--_error);
    opacity: 1;
  }

  .state h3 {
    margin: 4px 0 0;
    font-size: 1.1rem;
    font-weight: 500;
    color: var(--primary-text-color);
  }

  .state p {
    margin: 0;
    max-width: 40ch;
    line-height: 1.4;
  }

  .state .button {
    margin-top: 12px;
  }

  .skeleton {
    background: var(--_placeholder);
    border-radius: 6px;
    position: relative;
    overflow: hidden;
  }

  .skeleton::after {
    content: "";
    position: absolute;
    inset: 0;
    background: linear-gradient(
      90deg,
      transparent,
      color-mix(in srgb, var(--_surface) 55%, transparent),
      transparent
    );
    transform: translateX(-100%);
    animation: shimmer 1.4s infinite;
  }

  @keyframes shimmer {
    to {
      transform: translateX(100%);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .skeleton::after {
      animation: none;
    }
    * {
      transition: none !important;
    }
  }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
`;function he(s,i,e){s.currentTarget?.dispatchEvent(new CustomEvent("jumbo-open-product",{detail:{sku:i,product:e},bubbles:!0,composed:!0}))}function Te(s){return s.promo_price!==null&&s.price!==null&&s.promo_price<s.price}function X(s,{localize:i,language:e}){let t=s.promo_price??s.price;if(t===null)return a``;if(!Te(s)||s.price===null)return a`<span class="price">${we(t,e)}</span>`;let r=we(s.price,e),o=we(t,e);return a`<span class="price promo">
      <span class="sr-only">${i("product.price_now",{price:o})}</span>
      <span aria-hidden="true">${o}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${i("product.old_price",{price:r})}</span>
      <span aria-hidden="true">${r}</span>
    </s>`}function fe(s,{language:i}){let e=s.unit_price;if(!e||e.price===null)return p;let t=we(e.price,i);return a`<span class="unit-price">${e.unit?`${t}/${e.unit}`:t}</span>`}var re=class extends b{constructor(){super(...arguments);this.src=null;this.alt="";this.failed=!1}willUpdate(e){e.has("src")&&(this.failed=!1)}render(){return!this.src||this.failed?a`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${m("image")}
      </div>`:a`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`}onError(){this.failed=!0}};re.styles=[$,y`
      :host {
        display: block;
        aspect-ratio: 1;
        border-radius: 8px;
        overflow: hidden;
        /* Product photos are cut out on white, also in dark themes. */
        background: #fff;
      }

      img {
        display: block;
        width: 100%;
        height: 100%;
        object-fit: contain;
      }

      .placeholder {
        display: flex;
        align-items: center;
        justify-content: center;
        width: 100%;
        height: 100%;
        background: var(--_placeholder);
        color: var(--_muted);
      }

      .placeholder .icon {
        width: 40%;
        height: 40%;
        max-width: 48px;
        max-height: 48px;
        opacity: 0.6;
      }
    `],l([u()],re.prototype,"src",2),l([u()],re.prototype,"alt",2),l([g()],re.prototype,"failed",2),re=l([x("jumbo-product-image")],re);var Ee=s=>typeof s=="number"&&s>0?s:void 0,Dt=s=>Math.round(s*1e3)/1e3;function Nt(s){return Ee(s?.step)??1}function it(s,i){let e=Nt(i),t=Ee(i?.min)??e,r=Ee(i?.max)??Number.POSITIVE_INFINITY,o=s<=0?Math.max(Ee(i?.default)??t,t):s+e;return Dt(Math.max(Math.min(o,r),s))}function rt(s,i){let e=Nt(i),t=Ee(i?.min)??e,r=Dt(s-e);return r<t?0:r}function Ot(s,i){return it(s,i)>s}var q=class extends b{constructor(){super(...arguments);this.sku="";this.label="";this.quantity=0;this.spec=null;this.disabled=!1;this.removeIcon=!1;this.refocus=!1}render(){let{localize:e,language:t}=this.i18n,r={title:this.label},o=this.quantity>0,n=o&&rt(this.quantity,this.spec)===0;return a`<div
      class="stepper ${o?"expanded":""}"
      role="group"
      aria-label=${this.label}
    >
      ${o?a`<button
                type="button"
                class="minus"
                aria-label=${e(n?"product.remove":"product.decrease",r)}
                @click=${this.decrease}
              >
                ${m(n&&this.removeIcon?"remove":"minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${e("product.quantity",{...r,quantity:Y(this.quantity,t)})}
                >${Y(this.quantity,t)}</output
              >`:p}
      <button
        type="button"
        class="plus"
        aria-label=${e(o?"product.increase":"product.add",r)}
        ?disabled=${this.disabled||!Ot(this.quantity,this.spec)}
        @click=${this.increase}
      >
        ${m("plus")}
      </button>
    </div>`}updated(e){e.has("quantity")&&this.refocus&&(this.refocus=!1,this.quantity<=0&&this.renderRoot.querySelector(".plus")?.focus())}increase(){this.change(it(this.quantity,this.spec))}decrease(){this.refocus=!0,this.change(rt(this.quantity,this.spec))}change(e){e!==this.quantity&&this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:this.sku,quantity:e},bubbles:!0,composed:!0}))}};q.styles=[$,y`
      :host {
        display: inline-block;
      }

      .stepper {
        display: inline-flex;
        align-items: center;
        height: 40px;
        border-radius: 20px;
        background: var(--_accent);
        color: var(--_on-accent);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
      }

      button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        transition: background-color 120ms;
      }

      button:hover:not(:disabled) {
        background: color-mix(in srgb, currentColor 16%, transparent);
      }

      button:disabled {
        opacity: 0.45;
      }

      .minus .icon,
      .plus .icon {
        width: 22px;
        height: 22px;
      }

      .quantity {
        min-width: 24px;
        padding: 0 2px;
        text-align: center;
        font-weight: 600;
        font-variant-numeric: tabular-nums;
      }
    `],l([u()],q.prototype,"sku",2),l([u()],q.prototype,"label",2),l([u({type:Number})],q.prototype,"quantity",2),l([u({attribute:!1})],q.prototype,"spec",2),l([u({type:Boolean})],q.prototype,"disabled",2),l([u({type:Boolean,attribute:"remove-icon"})],q.prototype,"removeIcon",2),l([u({attribute:!1})],q.prototype,"i18n",2),q=l([x("jumbo-quantity-stepper")],q);function A(s){return a`<div
    class="state ${s.error?"error":""}"
    role=${s.error?"alert":"status"}
  >
    ${m(s.icon)}
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    ${s.action?a`<button class="button" type="button" @click=${s.action.handler}>
            ${s.action.label}
          </button>`:p}
  </div>`}var Ai={not_set_up:"error.not_set_up_title",not_loaded:"error.not_loaded_title",multiple_entries:"error.multiple_entries_title"};function Si(s,i){return s(Ai[i.kind]??"error.title")}function T(s,i){if(i.kind==="action_failed"&&i.detail)return i.detail;let e=s(`error.${i.kind}`);return i.kind==="invalid"&&i.detail?`${e} ${i.detail}`:e}function S(s,i,e){return A({icon:"alert",title:Si(s,i),text:T(s,i),error:!0,...e?{action:{label:s("error.retry"),handler:e}}:{}})}var ji=[0,1,2],Pi=5,J=class extends b{constructor(){super(...arguments);this.swapToken=0;this.closeSwap=()=>{this.swapToken++,this.swap=void 0}}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&this.closeSwap();let t=this.swap;t&&!this.snapshot.lines.some(r=>r.sku===t.sku)&&this.closeSwap()}render(){let{snapshot:e,i18n:t}=this,{localize:r}=t,o=e.basket;return o?e.lines.length===0&&!e.pending?A({icon:"basket",title:r("basket.empty_title"),text:r("basket.empty_text")}):a`<div class="layout">
      <ul class="lines" aria-label=${r("basket.lines")}>
        ${O(e.lines,n=>n.id,n=>a`${this.renderLine(n)}
            ${this.swap?.sku===n.sku?this.renderSwap(this.swap,n):p}`)}
      </ul>
      <aside class="summary" aria-busy=${e.pending?"true":"false"}>
        ${this.renderMinimum(o)} ${this.renderTotals(o)}
        ${e.pending?a`<p class="updating" role="status">${r("basket.updating")}</p>`:p}
      </aside>
    </div>`:a`<div class="lines" aria-busy="true" aria-label=${r("products.loading")}>
        ${ji.map(()=>a`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`)}
      </div>`}renderLine(e){let{i18n:t}=this,r=e.product,o=r?.title??`${t.localize("product.unknown")} (${e.sku})`;return a`<li class="line">
      <button
        type="button"
        class="thumb"
        tabindex="-1"
        aria-hidden="true"
        @click=${n=>he(n,e.sku,r)}
      >
        <jumbo-product-image .src=${r?.image??null} .alt=${o}></jumbo-product-image>
      </button>
      <div class="text">
        <button
          type="button"
          class="title"
          title=${t.localize("product.details",{title:o})}
          @click=${n=>he(n,e.sku,r)}
        >
          ${o}
        </button>
        ${r?.subtitle?a`<span class="subtitle">${r.subtitle}</span>`:p}
        ${r?.available===!1?a`<span class="unavailable">${t.localize("product.unavailable")}</span>`:p}
        ${r?a`<span class="prices"
                >${X(r,t)} ${fe(r,t)}</span
              >`:p}
      </div>
      <div class="actions">
        ${this.api&&r?.available===!1?a`<button
                type="button"
                class="button swap"
                aria-expanded=${this.swap?.sku===e.sku?"true":"false"}
                aria-label=${t.localize("swap.label",{title:o})}
                @click=${()=>this.toggleSwap(e.sku)}
              >
                ${m("swap")}<span>${t.localize("swap.button")}</span>
              </button>`:p}
        <jumbo-quantity-stepper
          .sku=${e.sku}
          .label=${o}
          .quantity=${e.quantity}
          .spec=${r?.quantity??null}
          .disabled=${r?.available===!1}
          .i18n=${t}
        ></jumbo-quantity-stepper>
        <button
          type="button"
          class="remove"
          aria-label=${t.localize("product.remove",{title:o})}
          title=${t.localize("product.remove",{title:o})}
          @click=${()=>this.removeLine(e)}
        >
          ${m("remove")}
        </button>
      </div>
    </li>`}renderSwap(e,t){let{i18n:r}=this,{localize:o}=r,n=t.product?.title??t.sku,c=e.error?a`<p class="swap-note error" role="alert">
          ${m("alert")}<span>${T(o,e.error)}</span>
        </p>`:p,d;return e.alternatives===void 0?d=e.error?p:a`<div class="skeleton swap-skeleton" aria-hidden="true"></div>`:e.alternatives.length===0?d=a`<p class="swap-note">${o("swap.none")}</p>`:d=a`<ul class="alternatives">
        ${e.alternatives.map(h=>a`<li>
              <jumbo-product-image
                .src=${h.image}
                .alt=${h.title}
              ></jumbo-product-image>
              <div class="text">
                <span class="alt-title">${h.title}</span>
                ${h.subtitle?a`<span class="subtitle">${h.subtitle}</span>`:p}
                <span class="prices">${X(h,r)}</span>
              </div>
              <button
                type="button"
                class="button choose"
                ?disabled=${e.swapping!==void 0}
                aria-label=${o("swap.choose_label",{title:h.title,old:n})}
                @click=${()=>{this.swapTo(t.sku,h.sku)}}
              >
                ${o(e.swapping===h.sku?"swap.swapping":"swap.choose")}
              </button>
            </li>`)}
      </ul>`,a`<li class="swap-panel" aria-label=${o("swap.title",{title:n})}>
      <div class="swap-header">
        <span>${o("swap.title",{title:n})}</span>
        <button
          type="button"
          class="close"
          aria-label=${o("swap.close")}
          title=${o("swap.close")}
          @click=${this.closeSwap}
        >
          ${m("close")}
        </button>
      </div>
      ${c} ${d}
    </li>`}toggleSwap(e){if(this.swap?.sku===e){this.closeSwap();return}this.loadAlternatives(e)}async loadAlternatives(e){let t=this.api;if(!t)return;let r=++this.swapToken,o={sku:e,alternatives:void 0,error:void 0,swapping:void 0};this.swap=o;try{let n=await t.alternatives(e);r===this.swapToken&&(this.swap={...o,alternatives:n.filter(c=>c.available!==!1).slice(0,Pi)})}catch(n){r===this.swapToken&&(this.swap={...o,error:v(n)})}}async swapTo(e,t){let r=this.api,o=this.swap;if(!r||!o)return;let n=this.swapToken;this.swap={...o,swapping:t,error:void 0};try{await r.swapProduct(e,t),n===this.swapToken&&this.closeSwap()}catch(c){n===this.swapToken&&(this.swap={...o,swapping:void 0,error:v(c)})}}renderMinimum(e){let{localize:t,language:r}=this.i18n,o=e.minimum_order?.home_delivery,n=W(o?.amount);if(!o||n===void 0||n<=0)return p;let c=e.currency??"EUR",d=W(e.total)??W(e.item_total)??0,h=o.reached??d>=n,k=h?100:Math.max(0,Math.min(99,Math.round(d/n*100))),f=h?t("basket.minimum_reached",{amount:z(n,r,c)}):t("basket.minimum_remaining",{remaining:z(Math.max(n-d,0),r,c),amount:z(n,r,c)});return a`<div class="minimum ${h?"reached":""}">
      <div class="minimum-title">${t("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${k}
        aria-valuetext=${f}
        aria-label=${t("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${k}%"></div>
      </div>
      <p class="minimum-text">${h?m("check"):p}<span>${f}</span></p>
    </div>`}renderTotals(e){let{localize:t,language:r}=this.i18n,o=e.currency??"EUR",n=k=>z(k,r,o),c=W(e.item_total),d=W(e.discount),h=W(e.total);return a`<dl class="totals">
      ${c===void 0?p:a`<div>
              <dt>${t("basket.item_total")}</dt>
              <dd>${n(c)}</dd>
            </div>`}
      ${d===void 0||d===0?p:a`<div class="discount">
              <dt>${t("basket.discount")}</dt>
              <dd>${n(-Math.abs(d))}</dd>
            </div>`}
      ${h===void 0?p:a`<div class="total">
              <dt>${t("basket.total")}</dt>
              <dd>${n(h)}</dd>
            </div>`}
    </dl>`}removeLine(e){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:e.sku,quantity:0},bubbles:!0,composed:!0}))}};J.styles=[$,y`
      :host {
        display: block;
        container-type: inline-size;
      }

      .layout {
        display: grid;
        gap: 16px;
      }

      @container (min-width: 720px) {
        .layout {
          grid-template-columns: minmax(0, 1fr) 300px;
          align-items: start;
          gap: 24px;
        }

        .summary {
          position: sticky;
          top: 0;
        }
      }

      .lines {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .line {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 0;
        border-bottom: 1px solid var(--_divider);
      }

      .line:last-child {
        border-bottom: 0;
      }

      .thumb {
        width: 56px;
        height: 56px;
        flex: none;
      }

      .thumb jumbo-product-image {
        width: 100%;
        height: 100%;
      }

      .skeleton.thumb {
        border-radius: 8px;
      }

      .skeleton.text {
        flex: 1;
        height: 18px;
      }

      .text {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        gap: 2px;
      }

      .title {
        text-align: start;
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary-text-color);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        overflow-wrap: anywhere;
      }

      .title:hover {
        text-decoration: underline;
      }

      .subtitle,
      .unit-price {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .prices {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 8px;
      }

      .price {
        font-weight: 700;
        color: var(--primary-text-color);
      }

      .price.promo {
        padding: 0 6px;
        border-radius: 6px;
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .old-price {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .actions {
        display: flex;
        align-items: center;
        gap: 4px;
        flex: none;
      }

      .remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        color: var(--_muted);
      }

      .remove:hover {
        color: var(--_error);
        background: color-mix(in srgb, var(--_error) 10%, transparent);
      }

      @container (max-width: 400px) {
        .line {
          flex-wrap: wrap;
        }

        .actions {
          width: 100%;
          justify-content: flex-end;
        }
      }

      .summary {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
        border-radius: 12px;
        background: var(--secondary-background-color, #f5f5f5);
      }

      .minimum-title {
        font-weight: 500;
        color: var(--primary-text-color);
        margin-bottom: 8px;
      }

      .bar {
        height: 8px;
        border-radius: 4px;
        background: var(--_divider);
        overflow: hidden;
      }

      .bar-fill {
        height: 100%;
        border-radius: 4px;
        background: var(--_accent);
        transition: width 240ms;
      }

      .reached .bar-fill {
        background: var(--_success);
      }

      .minimum-text {
        display: flex;
        align-items: center;
        gap: 6px;
        margin: 8px 0 0;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .minimum-text .icon {
        width: 18px;
        height: 18px;
        color: var(--_success);
      }

      .totals {
        display: flex;
        flex-direction: column;
        gap: 6px;
        margin: 0;
      }

      .totals div {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        color: var(--_muted);
      }

      .totals dd {
        margin: 0;
        font-variant-numeric: tabular-nums;
      }

      .totals .discount dd {
        color: var(--_success);
      }

      .totals .total {
        margin-top: 6px;
        padding-top: 10px;
        border-top: 1px solid var(--_divider);
        font-size: 1.15rem;
        font-weight: 700;
        color: var(--primary-text-color);
      }

      .unavailable {
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--_error);
      }

      .button.swap {
        min-height: 36px;
        padding: 0 14px;
      }

      .button.swap .icon {
        width: 18px;
        height: 18px;
      }

      .swap-panel {
        margin: 0 0 10px;
        padding: 12px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--_accent) 8%, transparent);
        border-bottom: 1px solid var(--_divider);
      }

      .swap-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        font-weight: 500;
      }

      .close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        color: var(--_muted);
        flex: none;
      }

      .alternatives {
        margin: 8px 0 0;
        padding: 0;
        list-style: none;
      }

      .alternatives li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 6px 0;
      }

      .alternatives jumbo-product-image {
        width: 44px;
        height: 44px;
        flex: none;
      }

      .alt-title {
        font-weight: 500;
        overflow-wrap: anywhere;
      }

      .button.choose {
        flex: none;
        min-height: 36px;
        padding: 0 14px;
      }

      .swap-note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0 0;
        color: var(--_muted);
      }

      .swap-note.error {
        color: var(--_error);
      }

      .swap-note .icon {
        width: 20px;
        height: 20px;
      }

      .skeleton.swap-skeleton {
        height: 56px;
        margin-top: 8px;
      }

      .updating {
        margin: 0;
        font-size: 0.8rem;
        color: var(--_muted);
        text-align: end;
      }
    `],l([u({attribute:!1})],J.prototype,"snapshot",2),l([u({attribute:!1})],J.prototype,"i18n",2),l([u({attribute:!1})],J.prototype,"api",2),l([g()],J.prototype,"swap",2),J=l([x("jumbo-basket-view")],J);function Mi(s){let i=new Map;for(let e of s){let t=P(e.start);if(!t)continue;let r=`${t.getFullYear()}-${t.getMonth()}-${t.getDate()}`,o=i.get(r);o?o.slots.push(e):i.set(r,{key:r,date:t,slots:[e]})}return[...i.values()]}var B=class extends b{constructor(){super(...arguments);this.active=!1;this.token=0}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.token++,this.slots=void 0,this.error=void 0),this.active&&(e.has("active")||e.has("api"))&&this.enabled&&this.load()}get enabled(){return this.api.hasDeliverySlots()}render(){if(!this.enabled)return p;let{localize:e}=this.i18n;return a`<section aria-labelledby="slots-title">
      <h2 id="slots-title">${m("truck")} ${e("slots.title")}</h2>
      ${this.renderBody()}
    </section>`}renderBody(){let{localize:e}=this.i18n;if(this.error)return a`<p class="note error" role="alert">
        ${m("alert")}<span>${T(e,this.error)}</span>
      </p>`;let t=this.slots;return t?t.slots.length===0?a`<p class="note">${e("slots.empty")}</p>`:a`<div class="highlights">
        ${this.renderHighlight("slots.next",t.next_available)}
        ${this.renderHighlight("slots.cheapest",t.cheapest)}
      </div>
      ${Mi(t.slots).map(r=>this.renderDay(r,t))}`:a`<div class="skeleton slots-skeleton" aria-hidden="true"></div>`}renderHighlight(e,t){let{localize:r,language:o}=this.i18n,n=P(t?.start);return a`<div class="highlight">
      <span class="label">${r(e)}</span>
      ${t&&n?a`<span class="value">${Ue(n,P(t.end),o)}</span>
              ${this.renderPrice(t)}`:a`<span class="value">${r("slots.none")}</span>`}
    </div>`}renderDay(e,t){let{language:r}=this.i18n;return a`<div class="day">
      <h3>${U(e.date,r)}</h3>
      <ul class="slot-list">
        ${e.slots.map(o=>this.renderSlot(o,t))}
      </ul>
    </div>`}renderSlot(e,t){let{localize:r,language:o}=this.i18n,n=P(e.start),c=P(e.end),d=P(e.cutoff),h=e.available&&(!d||d.getTime()>Date.now()),k=t.cheapest?.start===e.start,f=n?`${Q(n,o)}${c?`–${Q(c,o)}`:""}`:"";return a`<li class="slot ${h?"":"full"} ${k?"cheapest":""}">
      <span class="time">${f}</span>
      ${h?this.renderPrice(e):a`<span class="price">${r("slots.full")}</span>`}
    </li>`}renderPrice(e){let{localize:t,language:r}=this.i18n;return e.price===null?p:a`<span class="price"
      >${e.price===0?t("slots.free"):z(e.price,r)}</span
    >`}async load(){let e=++this.token;try{let t=await this.api.deliverySlots();e===this.token&&(this.slots=t,this.error=void 0)}catch(t){e===this.token&&(this.error=v(t))}}};B.styles=[$,y`
      :host {
        display: block;
      }

      section {
        margin-top: 24px;
      }

      h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 12px;
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      h2 .icon {
        color: var(--_accent);
      }

      .highlights {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
        gap: 8px;
        margin-bottom: 12px;
      }

      .highlight {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 10px 12px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--_accent) 10%, transparent);
      }

      .highlight .label {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .highlight .value {
        font-weight: 500;
      }

      .day h3 {
        margin: 12px 0 6px;
        font-size: 0.9rem;
        font-weight: 500;
      }

      .slot-list {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .slot {
        display: inline-flex;
        flex-direction: column;
        min-width: 96px;
        padding: 6px 10px;
        border-radius: 10px;
        border: 1px solid var(--_divider);
        font-size: 0.85rem;
        font-variant-numeric: tabular-nums;
      }

      .slot .price {
        color: var(--_muted);
      }

      .slot.cheapest {
        border-color: var(--_accent);
      }

      .slot.cheapest .price {
        color: var(--_accent);
        font-weight: 500;
      }

      .slot.full {
        color: var(--_muted);
        opacity: 0.6;
      }

      .note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
        color: var(--_muted);
      }

      .note.error {
        color: var(--_error);
      }

      .note .icon {
        width: 20px;
        height: 20px;
      }

      .skeleton.slots-skeleton {
        height: 96px;
        border-radius: 12px;
      }
    `],l([u({attribute:!1})],B.prototype,"api",2),l([u({attribute:!1})],B.prototype,"i18n",2),l([u({type:Boolean})],B.prototype,"active",2),l([g()],B.prototype,"slots",2),l([g()],B.prototype,"error",2),B=l([x("jumbo-delivery-slots-view")],B);var Ae={products:[],total:0,loading:!1,loadingMore:!1,loaded:!1,error:void 0,hasMore:!1},se=class{constructor(i,e=24){this.onChange=i;this.pageSize=e;this.state=Ae;this.token=0}reset(){this.token++,this.fetchPage=void 0,this.update(Ae)}async load(i){this.fetchPage=i;let e=++this.token;this.update({...Ae,loading:!0});try{let t=await i(0,this.pageSize);e===this.token&&this.update({...Ae,loaded:!0,...this.merge([],t)})}catch(t){e===this.token&&this.update({...Ae,error:v(t)})}}async reload(){this.fetchPage&&await this.load(this.fetchPage)}async loadMore(){let{state:i,fetchPage:e}=this;if(!e||!i.hasMore||i.loading||i.loadingMore)return;let t=this.token;this.update({...i,loadingMore:!0,error:void 0});try{let r=await e(i.products.length,this.pageSize);t===this.token&&this.update({...i,loadingMore:!1,...this.merge(i.products,r)})}catch(r){t===this.token&&this.update({...i,loadingMore:!1,error:v(r)})}}merge(i,e){let t=new Set(i.map(n=>n.sku)),r=e.products.filter(n=>!t.has(n.sku));return{products:[...i,...r],total:e.total,hasMore:e.products.length>0&&i.length+e.products.length<e.total}}update(i){this.state=i,this.onChange()}};var oe=class extends b{constructor(){super(...arguments);this.quantity=0;this.open=e=>{he(e,this.product.sku,this.product)}}render(){let{product:e,i18n:t}=this,r=e.available===!1;return a`<article class=${r?"unavailable":""} aria-label=${e.title}>
      <div class="media">
        <button
          type="button"
          class="open-image"
          tabindex="-1"
          aria-hidden="true"
          @click=${this.open}
        >
          <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
        </button>
        ${Te(e)?a`<span class="badge">${t.localize("product.promo")}</span>`:p}
        ${r&&this.quantity<=0?p:a`<jumbo-quantity-stepper
                .sku=${e.sku}
                .label=${e.title}
                .quantity=${this.quantity}
                .spec=${e.quantity}
                .disabled=${r}
                .removeIcon=${!0}
                .i18n=${t}
              ></jumbo-quantity-stepper>`}
      </div>
      <div class="info">
        <h3 class="title">
          <button
            type="button"
            class="open"
            title=${t.localize("product.details",{title:e.title})}
            @click=${this.open}
          >
            ${e.title}
          </button>
        </h3>
        ${e.subtitle?a`<p class="subtitle">${e.subtitle}</p>`:p}
        <p class="prices">${X(e,t)}</p>
        ${r?a`<p class="unavailable-label">${t.localize("product.unavailable")}</p>`:a`<p class="unit">${fe(e,t)}</p>`}
      </div>
    </article>`}};oe.styles=[$,y`
      :host {
        display: block;
        min-width: 0;
      }

      article {
        display: flex;
        flex-direction: column;
        height: 100%;
        gap: 8px;
      }

      .media {
        position: relative;
        border: 1px solid var(--_divider);
        border-radius: 10px;
        padding: 8px 8px 22px;
        background: #fff;
      }

      .unavailable jumbo-product-image {
        opacity: 0.4;
        filter: grayscale(1);
      }

      .badge {
        position: absolute;
        top: 8px;
        left: 0;
        padding: 2px 8px;
        border-radius: 0 6px 6px 0;
        background: var(--_promo);
        color: var(--_on-promo);
        font-size: 0.75rem;
        font-weight: 700;
      }

      jumbo-quantity-stepper {
        position: absolute;
        right: 6px;
        bottom: 6px;
      }

      .info {
        display: flex;
        flex-direction: column;
        gap: 2px;
        min-width: 0;
        padding: 0 2px;
      }

      .title {
        margin: 0;
        font-size: 0.9rem;
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary-text-color);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        overflow-wrap: anywhere;
      }

      .open-image {
        display: block;
        width: 100%;
      }

      .open {
        text-align: start;
      }

      .open:hover {
        text-decoration: underline;
      }

      p {
        margin: 0;
      }

      .subtitle,
      .unit {
        font-size: 0.8rem;
        color: var(--_muted);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .prices {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 8px;
        margin-top: 2px;
      }

      .price {
        font-size: 1.1rem;
        font-weight: 700;
        color: var(--primary-text-color);
      }

      .price.promo {
        padding: 0 6px;
        border-radius: 6px;
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .old-price {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .unavailable-label {
        font-size: 0.8rem;
        font-weight: 500;
        color: var(--_error);
      }
    `],l([u({attribute:!1})],oe.prototype,"product",2),l([u({type:Number})],oe.prototype,"quantity",2),l([u({attribute:!1})],oe.prototype,"i18n",2),oe=l([x("jumbo-product-tile")],oe);var Li=Array.from({length:8},(s,i)=>i),ne=class extends b{constructor(){super(...arguments);this.quantities=new Map}render(){let{state:e,i18n:t}=this;return e.loading?a`<div
        class="grid"
        aria-busy="true"
        aria-label=${t.localize("products.loading")}
      >
        ${Li.map(()=>a`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`)}
      </div>`:a`<ul class="grid">
        ${O(e.products,r=>r.sku,r=>a`<li>
              <jumbo-product-tile
                .product=${r}
                .quantity=${this.quantities.get(r.sku)??0}
                .i18n=${t}
              ></jumbo-product-tile>
            </li>`)}
      </ul>
      ${e.products.length>0&&(e.hasMore||e.loadingMore)?a`<div class="more">
              <span class="shown"
                >${t.localize("products.shown",{shown:e.products.length,total:e.total})}</span
              >
              <button
                class="button"
                type="button"
                ?disabled=${e.loadingMore}
                @click=${this.loadMore}
              >
                ${t.localize(e.loadingMore?"products.loading":"products.load_more")}
              </button>
            </div>`:p}`}loadMore(){this.dispatchEvent(new CustomEvent("jumbo-load-more",{bubbles:!0,composed:!0}))}};ne.styles=[$,y`
      :host {
        display: block;
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(var(--jumbo-card-tile-width, 136px), 1fr));
        gap: 20px 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        min-width: 0;
      }

      .skeleton-tile {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }

      .skeleton.image {
        aspect-ratio: 1;
        border-radius: 10px;
      }

      .skeleton.line {
        height: 14px;
      }

      .skeleton.line.short {
        width: 55%;
      }

      .more {
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 8px;
        margin-top: 24px;
      }

      .shown {
        font-size: 0.8rem;
        color: var(--_muted);
      }
    `],l([u({attribute:!1})],ne.prototype,"state",2),l([u({attribute:!1})],ne.prototype,"quantities",2),l([u({attribute:!1})],ne.prototype,"i18n",2),ne=l([x("jumbo-product-grid")],ne);var ee=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new se(()=>this.requestUpdate());this.started=!1}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.loader.load((t,r)=>this.api.earlierBought(t,r)))}render(){let{localize:e}=this.i18n,t=this.loader.state;return t.error&&t.products.length===0?S(e,t.error,()=>{this.loader.reload()}):t.loaded&&t.products.length===0?A({icon:"earlier",title:e("earlier.empty_title"),text:e("earlier.empty_text")}):a`<jumbo-product-grid
      .state=${t}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${()=>{this.loader.loadMore()}}
    ></jumbo-product-grid>`}};ee.styles=[$,y`
      :host {
        display: block;
      }
    `],l([u({attribute:!1})],ee.prototype,"api",2),l([u({attribute:!1})],ee.prototype,"quantities",2),l([u({attribute:!1})],ee.prototype,"i18n",2),l([u({type:Boolean})],ee.prototype,"active",2),ee=l([x("jumbo-earlier-view")],ee);var Ci=[0,1,2],M=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.adding=!1;this.loader=new se(()=>this.requestUpdate());this.started=!1;this.token=0;this.addToken=0}willUpdate(e){e.has("api")&&(this.started=!1,this.selected=void 0),this.active&&!this.started&&(this.started=!0,this.loadLists())}render(){return this.selected?this.renderList(this.selected):this.renderLists()}renderLists(){let{localize:e}=this.i18n;return this.error?S(e,this.error,()=>{this.loadLists()}):this.lists?this.lists.length===0?A({icon:"lists",title:e("lists.empty_title"),text:e("lists.empty_text")}):a`<ul class="lists">
      ${this.lists.map(t=>a`<li>
            <button type="button" class="list" @click=${()=>this.select(t)}>
              <span class="list-icon">${m("lists")}</span>
              <span class="list-text">
                <span class="list-title">${t.title}</span>
                ${t.product_count===null?p:a`<span class="list-count"
                        >${e("lists.count",{count:t.product_count})}</span
                      >`}
              </span>
              ${m("chevron")}
            </button>
          </li>`)}
    </ul>`:a`<div class="lists" aria-busy="true" aria-label=${e("products.loading")}>
        ${Ci.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderList(e){let{localize:t}=this.i18n,r=this.loader.state;return a`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${t("lists.back")}
          title=${t("lists.back")}
          @click=${this.back}
        >
          ${m("back")}
        </button>
        <h2>${e.title}</h2>
        ${r.products.length>0?a`<button
                type="button"
                class="button add-all"
                ?disabled=${this.adding}
                @click=${()=>{this.addAll(e)}}
              >
                ${m("basket")} ${t(this.adding?"lists.adding":"lists.add_all")}
              </button>`:p}
      </div>
      ${this.feedback?a`<p
              class="feedback ${this.feedback.error?"error":""}"
              role=${this.feedback.error?"alert":"status"}
            >
              ${m(this.feedback.error?"alert":"check")}
              <span>${this.feedback.text}</span>
            </p>`:p}
      ${r.error&&r.products.length===0?S(t,r.error,()=>{this.loader.reload()}):r.loaded&&r.products.length===0?A({icon:"lists",title:t("lists.list_empty_title"),text:t("lists.list_empty_text")}):a`<jumbo-product-grid
                .state=${r}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${()=>{this.loader.loadMore()}}
              ></jumbo-product-grid>`}`}async loadLists(){let e=++this.token;this.error=void 0,this.lists=void 0;try{let t=await this.api.lists();e===this.token&&(this.lists=t)}catch(t){e===this.token&&(this.error=v(t))}}async addAll(e){let{localize:t}=this.i18n,r=++this.addToken;this.adding=!0,this.feedback=void 0;try{let o=await this.api.addListToBasket(e.id);if(r!==this.addToken)return;let n=o.added.reduce((d,h)=>d+h.quantity,0),c=o.skipped.length;this.feedback={error:!1,text:[t("lists.added",{count:n}),...c>0?[t("lists.skipped",{count:c})]:[]].join(" ")}}catch(o){if(r!==this.addToken)return;let n=v(o);this.feedback={error:!0,text:n.kind==="unknown"?t("lists.add_failed"):T(t,n)}}finally{r===this.addToken&&(this.adding=!1)}}select(e){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=e,this.loader.load((t,r)=>this.api.list(e.id,t,r)),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}back(){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=void 0,this.loader.reset()}};M.styles=[$,y`
      :host {
        display: block;
      }

      .lists {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
        gap: 8px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .skeleton.row {
        height: 64px;
        border-radius: 12px;
      }

      .list {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        min-height: 64px;
        padding: 8px 12px;
        border-radius: 12px;
        border: 1px solid var(--_divider);
        text-align: start;
        transition: background-color 120ms;
      }

      .list:hover {
        background: color-mix(in srgb, var(--_accent) 8%, transparent);
      }

      .list-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: color-mix(in srgb, var(--_accent) 16%, transparent);
        color: var(--_accent);
        flex: none;
      }

      .list-text {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
      }

      .list-title {
        font-weight: 500;
        color: var(--primary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .list-count {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .list > .icon {
        color: var(--_muted);
      }

      .list-header {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 16px;
      }

      .back {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        flex: none;
      }

      .back:hover {
        background: color-mix(in srgb, var(--_accent) 10%, transparent);
      }

      .add-all {
        flex: none;
      }

      .add-all .icon {
        width: 18px;
        height: 18px;
      }

      .feedback {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: -8px 0 16px;
        color: var(--_success);
      }

      .feedback.error {
        color: var(--_error);
      }

      .feedback .icon {
        width: 20px;
        height: 20px;
        flex: none;
      }

      .list-header h2 {
        flex: 1;
        min-width: 0;
      }

      h2 {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 500;
        color: var(--primary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `],l([u({attribute:!1})],M.prototype,"api",2),l([u({attribute:!1})],M.prototype,"quantities",2),l([u({attribute:!1})],M.prototype,"i18n",2),l([u({type:Boolean})],M.prototype,"active",2),l([g()],M.prototype,"lists",2),l([g()],M.prototype,"error",2),l([g()],M.prototype,"selected",2),l([g()],M.prototype,"adding",2),l([g()],M.prototype,"feedback",2),M=l([x("jumbo-lists-view")],M);var Ut=new Set(["open","processing","out_for_delivery","ready_for_collection"]),Hi=[0,1],D=class extends b{constructor(){super(...arguments);this.active=!1;this.addingMissing=!1;this.subscribed=!1;this.token=0;this.retry=()=>{this.stop(),this.error=void 0,this.requestUpdate()}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.stop(),this.orders=void 0),this.active&&this.isConnected&&!this.subscribed&&this.subscribe()}render(){let{localize:e}=this.i18n;if(this.error)return S(e,this.error,this.retry);if(!this.orders)return a`<div class="orders" aria-busy="true" aria-label=${e("products.loading")}>
        ${Hi.map(()=>a`<div class="skeleton order-skeleton" aria-hidden="true"></div>`)}
      </div>`;if(this.orders.length===0)return A({icon:"orders",title:e("orders.empty_title"),text:e("orders.empty_text")});let t=this.orders.filter(o=>Ut.has(o.stage)),r=this.orders.filter(o=>!Ut.has(o.stage));return a`${this.renderSection("orders.current",t)}
    ${this.renderSection("orders.recent",r)}`}renderSection(e,t){return t.length===0?p:a`<section>
      <h2>${this.i18n.localize(e)}</h2>
      <ul class="orders">
        ${t.map(r=>a`<li>${this.renderOrder(r)}</li>`)}
      </ul>
    </section>`}renderOrder(e){let{localize:t,language:r}=this.i18n,o=P(e.start),n=P(e.end),c=P(e.cutoff),d=W(e.total),h=e.delivery_type==="collection",k=e.stage??"unknown";return a`<article class="order" aria-label=${t("orders.number",{id:e.id})}>
      <header>
        <span class="kind">
          ${m(h?"store":"truck")}
          ${t(h?"orders.collection":"orders.home_delivery")}
        </span>
        <span class="stage stage-${k}">${t(`stage.${k}`)}</span>
      </header>
      ${o?a`<p class="slot">${Ue(o,n,r)}</p>`:p}
      ${this.renderEta(e)}
      ${e.stage==="open"&&c&&c.getTime()>Date.now()?a`<p class="cutoff">
              ${m("clock")}
              <span
                >${t("orders.change_until",{time:qt(c,r)})}</span
              >
            </p>`:p}
      ${e.missing?this.renderMissing(e.missing):p}
      <footer>
        <span class="number">${t("orders.number",{id:e.id})}</span>
        ${d===void 0?p:a`<span class="total"
                >${t("orders.total")}
                <strong>${z(d,r,e.currency??"EUR")}</strong></span
              >`}
      </footer>
    </article>`}renderMissing(e){let{localize:t,language:r}=this.i18n,{missing_products:o,substituted_products:n}=e;if(o.length===0&&n.length===0)return p;let c=h=>{let k=h.title??h.sku;return h.unit===null||h.unit==="pieces"?`${Y(h.quantity,r)}× ${k}`:k},d=this.missingFeedback;return a`<div class="missing">
      ${o.length>0?a`<h3>${t("orders.missing")}</h3>
              <ul>
                ${o.map(h=>a`<li>${c(h)}</li>`)}
              </ul>`:p}
      ${n.length>0?a`<h3>${t("orders.substituted")}</h3>
              <ul>
                ${n.map(h=>a`<li>
                      ${t("orders.substituted_by",{product:c(h),replacements:h.substituted_by.map(c).join(", ")})}
                    </li>`)}
              </ul>`:p}
      ${o.length>0?a`<button
              type="button"
              class="button add-missing"
              ?disabled=${this.addingMissing}
              @click=${()=>{this.addMissing()}}
            >
              ${m("basket")}
              ${t(this.addingMissing?"orders.adding_missing":"orders.add_missing")}
            </button>`:p}
      ${d?a`<p
              class="feedback ${d.error?"error":""}"
              role=${d.error?"alert":"status"}
            >
              ${d.text}
            </p>`:p}
    </div>`}async addMissing(){let{localize:e}=this.i18n;this.addingMissing=!0,this.missingFeedback=void 0;try{let r=(await this.api.addMissingToBasket()).added.reduce((o,n)=>o+n.quantity,0);this.missingFeedback={error:!1,text:e("orders.added_missing",{count:r})}}catch(t){let r=v(t);this.missingFeedback={error:!0,text:r.kind==="unknown"?e("orders.add_missing_failed"):T(e,r)}}finally{this.addingMissing=!1}}renderEta(e){let{localize:t,language:r}=this.i18n,o=e.eta;if(!o)return p;let n=P(o.start),c=P(o.end),d=[];return n&&c&&d.push(t("orders.eta",{start:Q(n,r),end:Q(c,r)})),o.stops_ahead!==null&&d.push(t("orders.stops_ahead",{count:o.stops_ahead})),d.length===0?p:a`<p class="eta">${m("truck")}<span>${d.join(" · ")}</span></p>`}async subscribe(){let e=++this.token;this.subscribed=!0,this.error=void 0;try{let t=await this.api.subscribeOrders(r=>{e===this.token&&(this.orders=r.orders)});e===this.token?this.unsubscribe=t:t()}catch(t){e===this.token&&(this.error=v(t))}}stop(){this.token++,this.subscribed=!1;let e=this.unsubscribe;this.unsubscribe=void 0,e&&new Promise(t=>{t(e())}).catch(()=>{})}};D.styles=[$,y`
      :host {
        display: block;
      }

      section + section {
        margin-top: 24px;
      }

      h2 {
        margin: 0 0 12px;
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .orders {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .order-skeleton {
        height: 150px;
        border-radius: 12px;
      }

      .order {
        display: flex;
        flex-direction: column;
        gap: 8px;
        height: 100%;
        padding: 14px 16px;
        border-radius: 12px;
        border: 1px solid var(--_divider);
      }

      header,
      footer {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 8px;
        flex-wrap: wrap;
      }

      .kind {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .kind .icon {
        color: var(--_accent);
      }

      .stage {
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 0.8rem;
        font-weight: 500;
        background: color-mix(in srgb, var(--_accent) 14%, transparent);
        color: var(--primary-text-color);
      }

      .stage-out_for_delivery,
      .stage-ready_for_collection {
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .stage-delivered,
      .stage-collected {
        background: color-mix(in srgb, var(--_success) 18%, transparent);
      }

      .stage-cancelled,
      .stage-not_delivered,
      .stage-not_collected {
        background: color-mix(in srgb, var(--_error) 14%, transparent);
      }

      p {
        margin: 0;
      }

      .slot {
        font-size: 1.05rem;
        color: var(--primary-text-color);
      }

      .eta,
      .cutoff {
        display: flex;
        align-items: center;
        gap: 6px;
        font-size: 0.9rem;
        color: var(--_muted);
      }

      .eta .icon,
      .cutoff .icon {
        width: 18px;
        height: 18px;
      }

      footer {
        margin-top: auto;
        padding-top: 8px;
        border-top: 1px solid var(--_divider);
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .missing {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 4px;
        padding: 10px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--_promo) 14%, transparent);
      }

      .missing h3 {
        margin: 0;
        font-size: 0.85rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .missing ul {
        margin: 0 0 4px;
        padding-inline-start: 18px;
        font-size: 0.9rem;
        color: var(--primary-text-color);
      }

      .add-missing {
        margin-top: 4px;
      }

      .add-missing .icon {
        width: 18px;
        height: 18px;
      }

      .feedback {
        font-size: 0.85rem;
        color: var(--_success);
      }

      .feedback.error {
        color: var(--_error);
      }

      .total strong {
        margin-inline-start: 4px;
        font-size: 1rem;
        color: var(--primary-text-color);
        font-variant-numeric: tabular-nums;
      }
    `],l([u({attribute:!1})],D.prototype,"api",2),l([u({attribute:!1})],D.prototype,"i18n",2),l([u({type:Boolean})],D.prototype,"active",2),l([g()],D.prototype,"orders",2),l([g()],D.prototype,"error",2),l([g()],D.prototype,"addingMissing",2),l([g()],D.prototype,"missingFeedback",2),D=l([x("jumbo-orders-view")],D);var Ri=[0,1,2],V=class extends b{constructor(){super(...arguments);this.active=!1;this.started=!1;this.token=0}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.load())}render(){let{localize:e}=this.i18n;return this.error?S(e,this.error,()=>{this.load()}):this.promotions?this.promotions.length===0?A({icon:"tag",title:e("promotions.empty_title"),text:e("promotions.empty_text")}):a`<ul class="promotions">
      ${this.promotions.map(t=>a`<li>${this.renderPromotion(t)}</li>`)}
    </ul>`:a`<div
        class="promotions"
        aria-busy="true"
        aria-label=${e("products.loading")}
      >
        ${Ri.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderPromotion(e){let{localize:t,language:r}=this.i18n,o=P(e.start),n=P(e.end),c;return o&&n?c=t("promotions.valid",{start:U(o,r),end:U(n,r)}):n&&(c=t("promotions.valid_until",{end:U(n,r)})),a`<article class="promotion">
      <span class="promotion-icon">${m("tag")}</span>
      <div class="text">
        <h3>${e.title??e.id}</h3>
        ${e.description?a`<p>${e.description}</p>`:p}
        ${c?a`<p class="validity">${c}</p>`:p}
      </div>
    </article>`}async load(){let e=++this.token;this.error=void 0,this.promotions=void 0;try{let t=await this.api.promotions();e===this.token&&(this.promotions=t)}catch(t){e===this.token&&(this.error=v(t))}}};V.styles=[$,y`
      :host {
        display: block;
      }

      .promotions {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
        gap: 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .skeleton.row {
        height: 96px;
        border-radius: 12px;
      }

      .promotion {
        display: flex;
        gap: 12px;
        height: 100%;
        padding: 14px 16px;
        border-radius: 12px;
        border: 1px solid var(--_divider);
      }

      .promotion-icon {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        background: var(--_promo);
        color: var(--_on-promo);
        flex: none;
      }

      .text {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }

      h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      p {
        margin: 0;
        line-height: 1.4;
        color: var(--primary-text-color);
      }

      .validity {
        font-size: 0.85rem;
        color: var(--_muted);
      }
    `],l([u({attribute:!1})],V.prototype,"api",2),l([u({attribute:!1})],V.prototype,"i18n",2),l([u({type:Boolean})],V.prototype,"active",2),l([g()],V.prototype,"promotions",2),l([g()],V.prototype,"error",2),V=l([x("jumbo-promotions-view")],V);var Bt=4,Vt=1,Ft=20,j=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.portions=Bt;this.onlyMissing=!0;this.adding=!1;this.searchToken=0;this.recipeToken=0;this.close=()=>{this.recipeToken++,this.selected=void 0,this.recipe=void 0,this.recipeError=void 0}}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.searchToken++,this.recipeToken++,this.results=void 0,this.selected=void 0,this.recipe=void 0)}render(){return this.selected?this.renderRecipe(this.selected):this.renderSearch()}renderSearch(){let{localize:e}=this.i18n;return a`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${m("search")}
          <input
            type="search"
            enterkeyhint="search"
            autocomplete="off"
            aria-label=${e("recipes.label")}
            placeholder=${e("recipes.placeholder")}
            .value=${this.query}
            @input=${t=>{this.query=t.target.value}}
          />
        </div>
        <button type="submit" class="button" ?disabled=${!this.query.trim()}>
          ${e("search.submit")}
        </button>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:e}=this.i18n,t=this.results;if(!t)return A({icon:"recipe",title:e("recipes.start_title"),text:e("recipes.start_text")});if(t.error&&t.recipes.length===0)return S(e,t.error,()=>{this.search(t.query)});if(t.loading&&t.recipes.length===0)return a`<div class="grid" aria-busy="true" aria-label=${e("products.loading")}>
        ${[0,1,2,3].map(()=>a`<div class="skeleton recipe-skeleton"></div>`)}
      </div>`;if(t.recipes.length===0)return A({icon:"recipe",title:e("search.empty_title"),text:e("recipes.empty_text",{query:t.query})});let r=t.recipes.length<t.total;return a`<p class="count" role="status">
        ${e("recipes.results",{count:t.total})}
      </p>
      <ul class="grid">
        ${O(t.recipes,o=>o.id,o=>a`<li>${this.renderCard(o)}</li>`)}
      </ul>
      ${r?a`<div class="more">
              <button
                type="button"
                class="button"
                ?disabled=${t.loading}
                @click=${()=>{this.loadMore()}}
              >
                ${e(t.loading?"products.loading":"products.load_more")}
              </button>
            </div>`:p}`}renderCard(e){return a`<button type="button" class="recipe-card" @click=${()=>this.open(e)}>
      <jumbo-product-image .src=${e.image} .alt=${""}></jumbo-product-image>
      <span class="recipe-title">${e.title}</span>
      <span class="meta">${this.renderMeta(e)}</span>
    </button>`}renderMeta(e){let{localize:t}=this.i18n,r=[];return e.cooking_time&&r.push(t("recipes.minutes",{minutes:e.cooking_time})),e.persons&&r.push(t("recipes.persons",{count:e.persons})),r.join(" · ")}renderRecipe(e){let{localize:t}=this.i18n,r=this.recipe,o=r?.url??e.url;return a`<button type="button" class="back" @click=${this.close}>
        ${m("back")} ${t("recipes.back")}
      </button>
      <article class="recipe" aria-labelledby="recipe-title">
        <header>
          <jumbo-product-image
            class="hero"
            .src=${r?.image??e.image}
            .alt=${""}
          ></jumbo-product-image>
          <div class="heading">
            <h2 id="recipe-title">${r?.title??e.title}</h2>
            <p class="meta">${this.renderMeta(r??e)}</p>
            ${r?.description?a`<p class="description">${r.description}</p>`:p}
            ${o?a`<a class="link" href=${o} target="_blank" rel="noreferrer"
                    >${m("open_in_new")} ${t("recipes.view_on_jumbo")}</a
                  >`:p}
          </div>
        </header>
        ${this.renderRecipeBody()}
      </article>`}renderRecipeBody(){let{localize:e}=this.i18n;if(this.recipeError)return S(e,this.recipeError,()=>{this.loadRecipe()});let t=this.recipe;if(!t)return a`<div aria-busy="true" aria-label=${e("products.loading")}>
        <div class="skeleton line-skeleton"></div>
        <div class="skeleton line-skeleton"></div>
        <div class="skeleton line-skeleton"></div>
      </div>`;let r=this.feedback;return a`<section class="ingredients" aria-labelledby="ingredients-title">
        <div class="ingredients-header">
          <h3 id="ingredients-title">${e("recipes.ingredients")}</h3>
          ${this.renderPortions()}
        </div>
        <ul>
          ${t.ingredients.map(o=>this.renderIngredient(o))}
        </ul>
        <div class="add-row">
          <label class="only-missing">
            <input
              type="checkbox"
              .checked=${this.onlyMissing}
              @change=${o=>{this.onlyMissing=o.target.checked}}
            />
            ${e("recipes.only_missing")}
          </label>
          <button
            type="button"
            class="button primary add"
            ?disabled=${this.adding}
            @click=${()=>{this.addToBasket()}}
          >
            ${m("basket")} ${e(this.adding?"recipes.adding":"recipes.add")}
          </button>
        </div>
        ${r?a`<p
                class="feedback ${r.error?"error":""}"
                role=${r.error?"alert":"status"}
              >
                ${r.text}
              </p>`:p}
      </section>
      ${t.instructions.length>0?a`<section class="instructions" aria-labelledby="instructions-title">
              <h3 id="instructions-title">${e("recipes.instructions")}</h3>
              <ol>
                ${t.instructions.map(o=>a`<li>${o}</li>`)}
              </ol>
            </section>`:p}`}renderPortions(){let{localize:e}=this.i18n,t=this.portions;return a`<div class="portions" role="group" aria-label=${e("recipes.portions_label")}>
      <button
        type="button"
        class="step"
        aria-label=${e("recipes.fewer")}
        ?disabled=${t<=Vt}
        @click=${()=>this.setPortions(t-1)}
      >
        ${m("minus")}
      </button>
      <span class="portions-value" aria-live="polite"
        >${e("recipes.persons",{count:t})}</span
      >
      <button
        type="button"
        class="step"
        aria-label=${e("recipes.more")}
        ?disabled=${t>=Ft}
        @click=${()=>this.setPortions(t+1)}
      >
        ${m("plus")}
      </button>
    </div>`}renderIngredient(e){let{i18n:t}=this,{localize:r,language:o}=t,n=e.product,c=n!==null&&(this.quantities.get(n.sku)??0)>0;return a`<li class="ingredient">
      <div class="need">
        <span class="name">${e.name}</span>
        ${e.amount?a`<span class="amount">${e.amount}</span>`:p}
      </div>
      ${n?a`<button
              type="button"
              class="product"
              title=${r("product.details",{title:n.title})}
              @click=${d=>he(d,n.sku,n)}
            >
              <jumbo-product-image
                .src=${n.image}
                .alt=${n.title}
              ></jumbo-product-image>
              <span class="product-text">
                <span class="product-title"
                  >${Y(e.quantity,o)}× ${n.title}</span
                >
                <span class="prices">${X(n,t)}</span>
              </span>
            </button>`:a`<span class="no-product">${r("recipes.no_product")}</span>`}
      ${n?.available===!1?a`<span class="tag unavailable">${r("product.unavailable")}</span>`:c?a`<span class="tag in-basket"
                >${m("check")} ${r("restock.in_basket")}</span
              >`:p}
    </li>`}onSubmit(e){e.preventDefault();let t=this.query.trim();t&&this.search(t)}async search(e){let t=++this.searchToken;this.results={query:e,recipes:[],total:0,loading:!0,error:void 0},await this.fetchPage(t,e,[])}async loadMore(){let e=this.results;if(!e||e.loading)return;let t=this.searchToken;this.results={...e,loading:!0,error:void 0},await this.fetchPage(t,e.query,e.recipes)}async fetchPage(e,t,r){try{let o=await this.api.searchRecipes(t,r.length,24);e===this.searchToken&&(this.results={query:t,recipes:[...r,...o.recipes],total:o.total,loading:!1,error:void 0})}catch(o){e===this.searchToken&&(this.results={query:t,recipes:r,total:this.results?.total??0,loading:!1,error:v(o)})}}open(e){this.selected=e,this.recipe=void 0,this.feedback=void 0,this.portions=e.persons??Bt,this.loadRecipe(),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}setPortions(e){this.portions=Math.min(Ft,Math.max(Vt,e)),this.feedback=void 0,this.loadRecipe()}async loadRecipe(){let e=this.selected;if(!e)return;let t=++this.recipeToken;this.recipeError=void 0;try{let r=await this.api.recipe(e.id,this.portions);t===this.recipeToken&&(this.recipe=r)}catch(r){t===this.recipeToken&&(this.recipeError=v(r))}}async addToBasket(){let e=this.selected;if(!e)return;let{localize:t}=this.i18n;this.adding=!0,this.feedback=void 0;try{let r=await this.api.addRecipeToBasket(e.id,this.portions,this.onlyMissing);this.feedback={error:!1,text:Ii(t,r)}}catch(r){let o=v(r);this.feedback={error:!0,text:o.kind==="unknown"?t("recipes.add_failed"):T(t,o)}}finally{this.adding=!1}}};j.styles=[$,y`
      :host {
        display: block;
        container-type: inline-size;
      }

      form {
        display: flex;
        gap: 8px;
        margin-bottom: 16px;
      }

      .field {
        display: flex;
        flex: 1;
        align-items: center;
        gap: 8px;
        height: 48px;
        padding: 0 14px;
        border-radius: 24px;
        border: 1px solid var(--_divider);
        background: var(--secondary-background-color, #f5f5f5);
        color: var(--_muted);
      }

      .field:focus-within {
        border-color: var(--_accent);
        box-shadow: 0 0 0 1px var(--_accent);
      }

      input[type="search"] {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: 0;
        outline: 0;
        background: none;
        font: inherit;
        font-size: 1rem;
        color: var(--primary-text-color);
      }

      form .button {
        min-height: 48px;
        border-radius: 24px;
      }

      .count {
        margin: 0 0 8px;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
        gap: 12px;
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .recipe-card {
        display: flex;
        flex-direction: column;
        gap: 4px;
        width: 100%;
        height: 100%;
        padding: 0 0 10px;
        overflow: hidden;
        border-radius: 12px;
        border: 1px solid var(--_divider);
        text-align: start;
      }

      .recipe-card:hover {
        border-color: var(--_accent);
      }

      .recipe-card jumbo-product-image {
        width: 100%;
        aspect-ratio: 4 / 3;
      }

      .recipe-title {
        padding: 0 10px;
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary-text-color);
      }

      .meta {
        padding: 0 10px;
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .skeleton.recipe-skeleton {
        height: 200px;
        border-radius: 12px;
      }

      .more {
        display: flex;
        justify-content: center;
        margin-top: 16px;
      }

      .back {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        min-height: 40px;
        margin-bottom: 8px;
        color: var(--_accent);
        font-weight: 500;
      }

      .recipe header {
        display: grid;
        gap: 16px;
      }

      @container (min-width: 640px) {
        .recipe header {
          grid-template-columns: 280px minmax(0, 1fr);
          align-items: start;
        }
      }

      .hero {
        width: 100%;
        max-height: 240px;
        aspect-ratio: 4 / 3;
        border-radius: 12px;
        overflow: hidden;
      }

      .heading h2 {
        margin: 0 0 4px;
        font-size: 1.3rem;
        font-weight: 500;
      }

      .heading .meta,
      .heading .description {
        padding: 0;
        margin: 0 0 8px;
      }

      .description {
        line-height: 1.4;
      }

      .link {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        color: var(--_accent);
        text-decoration: none;
        font-weight: 500;
      }

      .link .icon {
        width: 18px;
        height: 18px;
      }

      .ingredients-header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 8px;
        margin: 20px 0 4px;
      }

      h3 {
        margin: 0;
        font-size: 1.05rem;
        font-weight: 500;
      }

      .instructions h3 {
        margin: 20px 0 8px;
      }

      .portions {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        border-radius: 20px;
        border: 1px solid var(--_divider);
      }

      .step {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
        color: var(--_accent);
      }

      .step:disabled {
        color: var(--_muted);
      }

      .step .icon {
        width: 20px;
        height: 20px;
      }

      .portions-value {
        min-width: 6em;
        text-align: center;
        font-variant-numeric: tabular-nums;
      }

      .ingredients ul {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      .ingredient {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr) 9em;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid var(--_divider);
      }

      @container (max-width: 520px) {
        .ingredient {
          grid-template-columns: minmax(0, 1fr) auto;
          gap: 4px 12px;
        }

        .ingredient .product,
        .ingredient .no-product {
          grid-column: 1 / -1;
          grid-row: 2;
        }
      }

      .need {
        display: flex;
        flex-direction: column;
      }

      .name {
        font-weight: 500;
      }

      .amount,
      .no-product {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .product {
        display: flex;
        align-items: center;
        gap: 10px;
        min-width: 0;
        text-align: start;
      }

      .product jumbo-product-image {
        width: 40px;
        height: 40px;
        flex: none;
      }

      .product-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }

      .product-title {
        overflow-wrap: anywhere;
      }

      .product:hover .product-title {
        text-decoration: underline;
      }

      .prices {
        display: flex;
        align-items: baseline;
        gap: 0 8px;
        font-size: 0.85rem;
      }

      .price {
        font-weight: 700;
      }

      .price.promo {
        padding: 0 6px;
        border-radius: 6px;
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .old-price {
        color: var(--_muted);
      }

      .tag {
        display: inline-flex;
        justify-self: end;
        align-items: center;
        gap: 4px;
        font-size: 0.8rem;
        white-space: nowrap;
      }

      .tag .icon {
        width: 16px;
        height: 16px;
      }

      .tag.in-basket {
        color: var(--_success);
      }

      .tag.unavailable {
        color: var(--_error);
      }

      .add-row {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px 16px;
        margin-top: 12px;
      }

      .only-missing {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
      }

      .only-missing input {
        width: 18px;
        height: 18px;
        accent-color: var(--_accent);
      }

      .button.primary {
        background: var(--_accent);
        color: var(--_on-accent);
        border-color: var(--_accent);
      }

      .button.primary:hover:not(:disabled) {
        background: color-mix(in srgb, var(--_accent) 85%, black);
      }

      .button.primary:disabled {
        opacity: 0.6;
      }

      .button .icon {
        width: 18px;
        height: 18px;
      }

      .feedback {
        margin: 8px 0 0;
        text-align: end;
        font-size: 0.9rem;
        color: var(--_muted);
      }

      .feedback.error {
        color: var(--_error);
      }

      .instructions ol {
        margin: 0;
        padding-inline-start: 1.4em;
        line-height: 1.5;
      }

      .instructions li {
        margin-bottom: 8px;
      }

      .skeleton.line-skeleton {
        height: 48px;
        margin-top: 12px;
      }
    `],l([u({attribute:!1})],j.prototype,"api",2),l([u({attribute:!1})],j.prototype,"quantities",2),l([u({attribute:!1})],j.prototype,"i18n",2),l([g()],j.prototype,"query",2),l([g()],j.prototype,"results",2),l([g()],j.prototype,"selected",2),l([g()],j.prototype,"recipe",2),l([g()],j.prototype,"recipeError",2),l([g()],j.prototype,"portions",2),l([g()],j.prototype,"onlyMissing",2),l([g()],j.prototype,"adding",2),l([g()],j.prototype,"feedback",2),j=l([x("jumbo-recipes-view")],j);function Ii(s,i){let e=i.added.reduce((r,o)=>r+o.quantity,0),t=[s("recipes.added",{count:e})];return i.skipped.length>0&&t.push(s("recipes.skipped",{count:i.skipped.length})),i.unavailable.length>0&&t.push(s("recipes.unavailable",{count:i.unavailable.length})),t.join(" ")}function zi(s){let i=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);if(i)return new Date(Number(i[1]),Number(i[2])-1,Number(i[3]))}var H=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.adding=!1;this.token=0}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.token++,this.products=void 0),this.active&&(e.has("active")||e.has("api"))&&this.load()}render(){let{localize:e}=this.i18n;if(this.error)return a`<section aria-labelledby="restock-title">
        ${this.renderTitle()}
        <p class="note error" role="alert">
          ${m("alert")}<span>${T(e,this.error)}</span>
        </p>
      </section>`;let t=this.products;if(!t||t.length===0)return p;let r=t.filter(n=>!this.inBasket(n)),o=this.feedback;return a`<section aria-labelledby="restock-title">
      ${this.renderTitle()}
      <p class="intro">${e("restock.intro")}</p>
      <ul class="products">
        ${O(t,n=>n.sku,n=>this.renderProduct(n))}
      </ul>
      <div class="footer">
        ${o?a`<p
                class="feedback ${o.error?"error":""}"
                role=${o.error?"alert":"status"}
              >
                ${o.text}
              </p>`:p}
        <button
          type="button"
          class="button add-all"
          ?disabled=${this.adding||r.length===0}
          @click=${()=>{this.addAll()}}
        >
          ${m("basket")} ${e(this.adding?"restock.adding":"restock.add_all")}
        </button>
      </div>
    </section>`}renderTitle(){return a`<h2 id="restock-title">
      ${m("running_out")} ${this.i18n.localize("restock.title")}
    </h2>`}renderProduct(e){let{localize:t,language:r}=this.i18n,o=zi(e.expected),n=this.inBasket(e),c=o&&o.getTime()<=qi()?t("restock.now"):t("restock.expected",{date:o?U(o,r):e.expected});return a`<li>
      <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
      <div class="text">
        <span class="title">${e.title}</span>
        <span class="meta">
          ${c} ·
          ${t("restock.usual",{quantity:Y(e.quantity,r)})}
        </span>
      </div>
      ${n?a`<span class="in-basket">${m("check")} ${t("restock.in_basket")}</span>`:a`<button
              type="button"
              class="button add"
              aria-label=${t("product.add",{title:e.title})}
              @click=${()=>this.add(e)}
            >
              ${m("plus")} ${t("restock.add")}
            </button>`}
    </li>`}inBasket(e){return(this.quantities.get(e.sku)??0)>0}add(e){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:e.sku,quantity:Math.max(1,Math.round(e.quantity))},bubbles:!0,composed:!0}))}async load(){let e=++this.token;try{let t=await this.api.restock();e===this.token&&(this.products=t,this.error=void 0)}catch(t){e===this.token&&(this.error=v(t))}}async addAll(){let{localize:e}=this.i18n;this.adding=!0,this.feedback=void 0;try{let r=(await this.api.addRestockToBasket()).added.reduce((o,n)=>o+n.quantity,0);this.feedback={error:!1,text:e("restock.added",{count:r})}}catch(t){let r=v(t);this.feedback={error:!0,text:r.kind==="unknown"?e("restock.add_failed"):T(e,r)}}finally{this.adding=!1}}};H.styles=[$,y`
      :host {
        display: block;
      }

      section {
        margin-top: 24px;
      }

      h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 4px;
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      h2 .icon {
        color: var(--_accent);
      }

      .intro {
        margin: 0 0 8px;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .products {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 8px 0;
        border-bottom: 1px solid var(--_divider);
      }

      li:last-child {
        border-bottom: 0;
      }

      jumbo-product-image {
        width: 48px;
        height: 48px;
        flex: none;
      }

      .text {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-width: 0;
        gap: 2px;
      }

      .title {
        font-weight: 500;
        overflow-wrap: anywhere;
      }

      .meta {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .button.add {
        flex: none;
        min-height: 36px;
        padding: 0 14px;
      }

      .button .icon {
        width: 18px;
        height: 18px;
      }

      .in-basket {
        display: inline-flex;
        align-items: center;
        gap: 4px;
        flex: none;
        font-size: 0.85rem;
        color: var(--_success);
      }

      .in-basket .icon {
        width: 18px;
        height: 18px;
      }

      .footer {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px 16px;
        margin-top: 8px;
      }

      .feedback {
        margin: 0;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .feedback.error,
      .note.error {
        color: var(--_error);
      }

      .note {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 8px 0;
      }

      .note .icon {
        width: 20px;
        height: 20px;
      }
    `],l([u({attribute:!1})],H.prototype,"api",2),l([u({attribute:!1})],H.prototype,"quantities",2),l([u({attribute:!1})],H.prototype,"i18n",2),l([u({type:Boolean})],H.prototype,"active",2),l([g()],H.prototype,"products",2),l([g()],H.prototype,"error",2),l([g()],H.prototype,"adding",2),l([g()],H.prototype,"feedback",2),H=l([x("jumbo-restock-view")],H);function qi(){let s=new Date;return s.setHours(0,0,0,0),s.getTime()}var Di=250,Ni=2,R=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.submitted="";this.suggestions=[];this.activeIndex=-1;this.open=!1;this.loader=new se(()=>this.requestUpdate());this.suggestToken=0}disconnectedCallback(){super.disconnectedCallback(),this.cancelSuggestions()}render(){let{localize:e}=this.i18n,t=this.open&&this.suggestions.length>0;return a`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${m("search")}
          <input
            type="search"
            role="combobox"
            enterkeyhint="search"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            aria-label=${e("search.label")}
            aria-autocomplete="list"
            aria-controls="suggestions"
            aria-expanded=${t?"true":"false"}
            aria-activedescendant=${this.activeIndex>=0?`suggestion-${this.activeIndex}`:p}
            placeholder=${e("search.placeholder")}
            .value=${this.query}
            @input=${this.onInput}
            @keydown=${this.onKeydown}
            @focus=${this.onFocus}
            @blur=${this.onBlur}
          />
          ${this.query?a`<button
                  type="button"
                  class="clear"
                  aria-label=${e("search.clear")}
                  @click=${this.clear}
                >
                  ${m("close")}
                </button>`:p}
        </div>
        <ul
          id="suggestions"
          role="listbox"
          aria-label=${e("search.suggestions")}
          ?hidden=${!t}
        >
          ${this.suggestions.map((r,o)=>a`<li
                id="suggestion-${o}"
                role="option"
                aria-selected=${o===this.activeIndex?"true":"false"}
                @mousedown=${this.keepFocus}
                @click=${()=>this.search(r)}
              >
                ${m("search")}<span>${r}</span>
              </li>`)}
        </ul>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:e}=this.i18n,t=this.loader.state;return t.error&&t.products.length===0?S(e,t.error,()=>{this.loader.reload()}):this.submitted?t.loaded&&t.products.length===0?A({icon:"search",title:e("search.empty_title"),text:e("search.empty_text",{query:this.submitted})}):a`${t.loaded?a`<p class="count" role="status">
              ${e("search.results",{count:t.total})}
            </p>`:p}
      <jumbo-product-grid
        .state=${t}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${()=>{this.loader.loadMore()}}
      ></jumbo-product-grid>
      ${t.error?a`<p class="inline-error" role="alert">${e("error.unknown")}</p>`:p}`:A({icon:"search",title:e("search.start_title"),text:e("search.start_text")})}onSubmit(e){e.preventDefault(),this.search(this.suggestions[this.activeIndex]??this.query)}onInput(e){this.query=e.target.value,this.activeIndex=-1,this.cancelSuggestions();let t=this.query.trim();if(t.length<Ni){this.suggestions=[];return}let r=this.suggestToken;this.timer=setTimeout(()=>{this.api.suggestions(t).then(o=>{r===this.suggestToken&&(this.suggestions=o,this.open=!0)},()=>{r===this.suggestToken&&(this.suggestions=[])})},Di)}onKeydown(e){let t=this.suggestions.length;if(e.key==="Escape"&&this.open)this.open=!1,this.activeIndex=-1,e.stopPropagation();else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&t>0){e.preventDefault(),this.open=!0;let r=e.key==="ArrowDown"?1:-1;this.activeIndex=(this.activeIndex+1+r+t+1)%(t+1)-1}}onFocus(){this.open=!0}onBlur(){this.open=!1,this.activeIndex=-1}keepFocus(e){e.preventDefault()}clear(){this.cancelSuggestions(),this.query="",this.submitted="",this.suggestions=[],this.activeIndex=-1,this.loader.reset(),this.renderRoot.querySelector("input")?.focus()}search(e){let t=e.trim();this.cancelSuggestions(),this.open=!1,this.activeIndex=-1,t&&(this.query=t,this.submitted=t,this.suggestions=[],this.loader.load((r,o)=>this.api.search(t,r,o)))}cancelSuggestions(){this.suggestToken++,clearTimeout(this.timer),this.timer=void 0}};R.styles=[$,y`
      :host {
        display: block;
      }

      form {
        position: relative;
        margin-bottom: 16px;
      }

      .field {
        display: flex;
        align-items: center;
        gap: 8px;
        height: 48px;
        padding: 0 8px 0 14px;
        border-radius: 24px;
        border: 1px solid var(--_divider);
        background: var(--secondary-background-color, #f5f5f5);
        color: var(--_muted);
      }

      .field:focus-within {
        border-color: var(--_accent);
        box-shadow: 0 0 0 1px var(--_accent);
      }

      input {
        flex: 1;
        min-width: 0;
        height: 100%;
        border: 0;
        outline: 0;
        background: none;
        font: inherit;
        font-size: 1rem;
        color: var(--primary-text-color);
        appearance: none;
      }

      input:focus-visible {
        outline: none;
      }

      input::placeholder {
        color: var(--_muted);
      }

      input::-webkit-search-cancel-button {
        display: none;
      }

      .clear {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 36px;
        height: 36px;
        border-radius: 50%;
      }

      .clear .icon {
        width: 20px;
        height: 20px;
      }

      ul {
        position: absolute;
        z-index: 2;
        top: 52px;
        left: 0;
        right: 0;
        margin: 0;
        padding: 6px 0;
        list-style: none;
        border-radius: 12px;
        border: 1px solid var(--_divider);
        background: var(--_surface);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
        max-height: 320px;
        overflow-y: auto;
      }

      li {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 16px;
        cursor: pointer;
        color: var(--primary-text-color);
      }

      li .icon {
        width: 18px;
        height: 18px;
        color: var(--_muted);
      }

      li:hover,
      li[aria-selected="true"] {
        background: color-mix(in srgb, var(--_accent) 12%, transparent);
      }

      .count {
        margin: 0 0 12px;
        font-size: 0.85rem;
        color: var(--_muted);
      }

      .inline-error {
        margin: 12px 0 0;
        text-align: center;
        color: var(--_error);
      }
    `],l([u({attribute:!1})],R.prototype,"api",2),l([u({attribute:!1})],R.prototype,"quantities",2),l([u({attribute:!1})],R.prototype,"i18n",2),l([g()],R.prototype,"query",2),l([g()],R.prototype,"submitted",2),l([g()],R.prototype,"suggestions",2),l([g()],R.prototype,"activeIndex",2),l([g()],R.prototype,"open",2),R=l([x("jumbo-search-view")],R);var Kt=90,Zt=240,ot=48,te=class extends b{constructor(){super(...arguments);this.sku="";this.token=0}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}render(){let e=this.history;if(!e||e.history.length===0)return p;let{localize:t,language:r}=this.i18n,o=d=>z(d,r),n=e.history.map(d=>d.effective),c=e.current?.effective??n[n.length-1];return a`<section>
      <h3>${t("price.title")}</h3>
      <p class="period">${t("price.days",{days:Kt})}</p>
      ${n.length>1?this.renderLine(n):p}
      <dl>
        ${c===void 0?p:a`<div>
                <dt>${t("price.now")}</dt>
                <dd>${o(c)}</dd>
              </div>`}
        ${e.lowest===null?p:a`<div>
                <dt>${t("price.lowest")}</dt>
                <dd class="lowest">${o(e.lowest)}</dd>
              </div>`}
        ${e.highest===null?p:a`<div>
                <dt>${t("price.highest")}</dt>
                <dd>${o(e.highest)}</dd>
              </div>`}
      </dl>
    </section>`}renderLine(e){let t=Math.min(...e),r=Math.max(...e)-t||1,o=Zt/(e.length-1),n=e.map((c,d)=>{let h=ot-4-(c-t)/r*(ot-8);return`${(d*o).toFixed(1)},${h.toFixed(1)}`}).join(" ");return a`<svg
      class="line"
      viewBox="0 0 ${Zt} ${ot}"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      ${$t`<polyline points=${n}></polyline>`}
    </svg>`}async load(){let e=++this.token;if(this.history=void 0,!!this.sku)try{let t=await this.api.priceHistory(this.sku,Kt);e===this.token&&(this.history=t)}catch{}}};te.styles=[$,y`
      :host {
        display: block;
      }

      h3 {
        margin: 0;
        font-size: 1rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .period {
        margin: 2px 0 8px;
        font-size: 0.8rem;
        color: var(--_muted);
      }

      .line {
        display: block;
        width: 100%;
        max-width: 480px;
        height: 48px;
      }

      polyline {
        fill: none;
        stroke: var(--_accent);
        stroke-width: 2;
        vector-effect: non-scaling-stroke;
        stroke-linejoin: round;
      }

      dl {
        display: flex;
        flex-wrap: wrap;
        gap: 8px 24px;
        margin: 8px 0 0;
      }

      dt {
        font-size: 0.8rem;
        color: var(--_muted);
      }

      dd {
        margin: 0;
        font-weight: 500;
        font-variant-numeric: tabular-nums;
        color: var(--primary-text-color);
      }

      dd.lowest {
        color: var(--_success);
      }
    `],l([u({attribute:!1})],te.prototype,"api",2),l([u()],te.prototype,"sku",2),l([u({attribute:!1})],te.prototype,"i18n",2),l([g()],te.prototype,"history",2),te=l([x("jumbo-price-history")],te);var Gt=["A","B","C","D","E"],Oi=[{field:"description",label:"detail.description"},{field:"preparation",label:"detail.preparation"},{field:"storage",label:"detail.storage"},{field:"origin",label:"detail.origin"},{field:"safety_warning",label:"detail.safety_warning"}],I=class extends b{constructor(){super(...arguments);this.sku="";this.preview=null;this.quantity=0;this.loadToken=0;this.retry=()=>{this.load()};this.close=()=>{this.dispatchEvent(new CustomEvent("jumbo-close-product",{bubbles:!0,composed:!0}))}}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}firstUpdated(){this.closeButton?.focus()}async load(){let e=++this.loadToken;this.detail=void 0,this.error=void 0;try{let t=await this.api.product(this.sku);e===this.loadToken&&(this.detail=t)}catch(t){e===this.loadToken&&(this.error=v(t))}}render(){let{localize:e}=this.i18n,t=this.detail??this.preview;return a`<section
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      @keydown=${this.onKeydown}
    >
      <div class="bar">
        <button
          type="button"
          class="close"
          aria-label=${e("detail.close")}
          title=${e("detail.close")}
          @click=${this.close}
        >
          ${m("back")}
        </button>
      </div>
      ${t?this.renderHero(t):p}
      ${this.error?S(e,this.error,this.retry):this.detail?this.renderDetails(this.detail):a`<div class="loading" aria-busy="true" aria-label=${e("products.loading")}>
                ${t?p:a`<div class="skeleton hero-skeleton"></div>`}
                <div class="skeleton line"></div>
                <div class="skeleton line short"></div>
                <div class="skeleton block"></div>
              </div>`}
    </section>`}renderHero(e){let{i18n:t}=this,r=e.available===!1;return a`<div class="hero">
      <div class="media">
        <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
        ${Te(e)?a`<span class="badge">${t.localize("product.promo")}</span>`:p}
      </div>
      <div class="summary">
        ${e.brand?a`<p class="brand">${e.brand}</p>`:p}
        <h2 id="detail-title">${e.title}</h2>
        ${e.subtitle?a`<p class="subtitle">${e.subtitle}</p>`:p}
        <p class="prices">${X(e,t)} ${fe(e,t)}</p>
        ${r?a`<p class="unavailable">${t.localize("product.unavailable")}</p>`:p}
        ${this.detail?this.renderNutriScore(this.detail.nutri_score):p}
        ${r&&this.quantity<=0?p:a`<jumbo-quantity-stepper
                .sku=${e.sku}
                .label=${e.title}
                .quantity=${this.quantity}
                .spec=${e.quantity}
                .disabled=${r}
                .removeIcon=${!0}
                .i18n=${t}
              ></jumbo-quantity-stepper>`}
      </div>
    </div>`}renderNutriScore(e){return!e||!Gt.includes(e)?p:a`<div
      class="nutri-score"
      role="img"
      aria-label=${this.i18n.localize("detail.nutri_score",{score:e})}
    >
      ${Gt.map(t=>a`<span class="score-${t.toLowerCase()} ${t===e?"active":""}"
            >${t}</span
          >`)}
    </div>`}renderDetails(e){let{localize:t}=this.i18n,{contains:r,may_contain:o}=e.allergens,n=Oi.filter(({field:d})=>e[d]),c=r.length>0||o.length>0||e.ingredients.length>0||n.length;return a`<div class="details">
      <jumbo-price-history
        .api=${this.api}
        .sku=${e.sku}
        .i18n=${this.i18n}
      ></jumbo-price-history>
      ${r.length>0||o.length>0?a`<section class="allergens">
              <h3>${t("detail.allergens")}</h3>
              ${this.renderAllergens("contains",t("detail.contains"),r)}
              ${this.renderAllergens("may-contain",t("detail.may_contain"),o)}
            </section>`:p}
      ${e.ingredients.length>0?a`<section class="ingredients">
              <h3>${t("detail.ingredients")}</h3>
              <p>${e.ingredients.join(", ")}</p>
            </section>`:p}
      ${n.map(({field:d,label:h})=>a`<section class=${d.replace("_","-")}>
            <h3>${t(h)}</h3>
            <p>${e[d]}</p>
          </section>`)}
      ${c?p:a`<p class="no-details">${t("detail.no_details")}</p>`}
      <footer>
        ${e.ean?a`<span class="ean">${t("detail.barcode")}: ${e.ean}</span>`:p}
        ${e.link?.startsWith("https://")?a`<a class="button" href=${e.link} target="_blank" rel="noopener noreferrer"
                >${t("detail.view_on_jumbo")}</a
              >`:p}
      </footer>
    </div>`}renderAllergens(e,t,r){return r.length===0?p:a`<div class="allergen-group ${e}">
      <span class="allergen-label">${t}</span>
      <ul>
        ${r.map(o=>a`<li>${o}</li>`)}
      </ul>
    </div>`}onKeydown(e){e.key==="Escape"&&(e.stopPropagation(),this.close())}};I.styles=[$,y`
      :host {
        display: block;
      }

      section[role="dialog"] {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .bar {
        display: flex;
        margin: -8px 0 -8px -8px;
      }

      .close {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
      }

      .close:hover {
        background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
      }

      .hero {
        display: grid;
        grid-template-columns: minmax(120px, 220px) 1fr;
        gap: 16px;
        align-items: start;
      }

      @container (max-width: 420px) {
        .hero {
          grid-template-columns: 1fr;
        }

        .media {
          max-width: 220px;
        }
      }

      .media {
        position: relative;
        border: 1px solid var(--_divider);
        border-radius: 10px;
        padding: 8px;
        background: #fff;
      }

      .badge {
        position: absolute;
        top: 8px;
        left: 0;
        padding: 2px 8px;
        border-radius: 0 6px 6px 0;
        background: var(--_promo);
        color: var(--_on-promo);
        font-size: 0.75rem;
        font-weight: 700;
      }

      .summary {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 6px;
        min-width: 0;
      }

      p {
        margin: 0;
      }

      .brand,
      .subtitle,
      .unit-price,
      .ean {
        font-size: 0.85rem;
        color: var(--_muted);
      }

      h2 {
        margin: 0;
        font-size: 1.2rem;
        font-weight: 500;
        line-height: 1.3;
        color: var(--primary-text-color);
        overflow-wrap: anywhere;
      }

      .prices {
        display: flex;
        align-items: baseline;
        flex-wrap: wrap;
        gap: 0 8px;
      }

      .price {
        font-size: 1.3rem;
        font-weight: 700;
        color: var(--primary-text-color);
      }

      .price.promo {
        padding: 0 6px;
        border-radius: 6px;
        background: var(--_promo);
        color: var(--_on-promo);
      }

      .old-price {
        font-size: 0.9rem;
        color: var(--_muted);
      }

      .unavailable {
        font-weight: 500;
        color: var(--_error);
      }

      .nutri-score {
        display: inline-flex;
        align-items: center;
        border-radius: 8px;
        overflow: hidden;
        font-weight: 700;
        color: #fff;
      }

      .nutri-score span {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 26px;
        opacity: 0.45;
        font-size: 0.85rem;
      }

      .nutri-score span.active {
        width: 32px;
        height: 34px;
        opacity: 1;
        font-size: 1.1rem;
        border-radius: 8px;
        box-shadow: 0 0 0 2px #fff inset;
      }

      .score-a {
        background: #038141;
      }

      .score-b {
        background: #85bb2f;
      }

      .score-c {
        background: #fecb02;
        color: #1c1c1c;
      }

      .score-d {
        background: #ee8100;
      }

      .score-e {
        background: #e63e11;
      }

      .details {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      h3 {
        margin: 0 0 6px;
        font-size: 0.95rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      .details p {
        line-height: 1.45;
        white-space: pre-line;
        overflow-wrap: anywhere;
      }

      .allergen-group {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        margin-bottom: 6px;
      }

      .allergen-label {
        font-size: 0.85rem;
        color: var(--_muted);
        margin-inline-end: 4px;
      }

      .allergen-group ul {
        display: contents;
        list-style: none;
      }

      .allergen-group li {
        padding: 2px 10px;
        border-radius: 12px;
        font-size: 0.85rem;
        border: 1px solid var(--_divider);
      }

      .contains li {
        font-weight: 500;
        border-color: var(--_error);
        color: var(--_error);
      }

      .safety-warning p {
        color: var(--_error);
      }

      .no-details {
        color: var(--_muted);
      }

      footer {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        padding-top: 12px;
        border-top: 1px solid var(--_divider);
      }

      a.button {
        text-decoration: none;
      }

      .loading {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }

      .hero-skeleton {
        height: 180px;
        border-radius: 10px;
      }

      .skeleton.line {
        height: 16px;
      }

      .skeleton.line.short {
        width: 60%;
      }

      .skeleton.block {
        height: 96px;
      }
    `],l([u({attribute:!1})],I.prototype,"api",2),l([u()],I.prototype,"sku",2),l([u({attribute:!1})],I.prototype,"preview",2),l([u({type:Number})],I.prototype,"quantity",2),l([u({attribute:!1})],I.prototype,"i18n",2),l([g()],I.prototype,"detail",2),l([g()],I.prototype,"error",2),l([Et(".close")],I.prototype,"closeButton",2),I=l([x("jumbo-product-detail")],I);function Qt(s,i){return s.toast?a`<div class="toast" role="alert">
    <span>${s.toast}</span>
    <button
      type="button"
      aria-label=${i.localize("error.dismiss")}
      @click=${s.dismissToast}
    >
      ${m("close")}
    </button>
  </div>`:p}function Wt(s,i){let{api:e,detail:t}=s;return!e||!t?p:a`<div
    class="content"
    @jumbo-set-quantity=${s.onSetQuantity}
    @jumbo-close-product=${s.closeProduct}
  >
    <jumbo-product-detail
      .api=${e}
      .sku=${t.sku}
      .preview=${t.product}
      .quantity=${s.snapshot?.quantities.get(t.sku)??0}
      .i18n=${i}
    ></jumbo-product-detail>
  </div>`}var Yt=y`
  .toast {
    position: sticky;
    z-index: 3;
    bottom: 12px;
    margin: 0 12px 12px;
    flex: none;
    display: flex;
    align-items: center;
    gap: 8px;
    padding: 10px 8px 10px 16px;
    border-radius: 8px;
    background: var(--_error);
    color: #fff;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }

  .toast span {
    flex: 1;
  }

  .toast button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 36px;
    height: 36px;
    border-radius: 50%;
    flex: none;
  }

  .toast button:focus-visible {
    outline-color: #fff;
  }

  .toast .icon {
    width: 20px;
    height: 20px;
  }
`;var N=class extends b{constructor(){super(...arguments);this.active=!1;this.draft="";this.subscribed=!1;this.token=0}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.stop(),this.items=void 0),this.active&&this.isConnected&&!this.subscribed&&this.subscribe()}render(){let{localize:e}=this.i18n;return a`<section aria-labelledby="shopping-title">
      <h2 id="shopping-title">${m("shopping_list")} ${e("shopping.title")}</h2>
      ${this.entityId===void 0&&this.subscribed&&!this.error?a`<p class="note">${e("shopping.unavailable")}</p>`:this.renderList()}
    </section>`}renderList(){let{localize:e}=this.i18n,t=this.items;return a`<form class="add" @submit=${this.onAdd}>
        <input
          type="text"
          aria-label=${e("shopping.add_label")}
          placeholder=${e("shopping.add_placeholder")}
          .value=${this.draft}
          ?disabled=${!this.entityId}
          @input=${r=>{this.draft=r.target.value}}
        />
        <button type="submit" class="button" ?disabled=${!this.entityId||!this.draft.trim()}>
          ${e("shopping.add")}
        </button>
      </form>
      ${this.error?a`<p class="feedback error" role="alert">
              ${m("alert")}<span>${this.error}</span>
            </p>`:p}
      ${t===void 0?a`<div class="skeleton row" aria-hidden="true"></div>`:t.length===0?a`<p class="note">${e("shopping.empty")}</p>`:this.renderGroups(t)}`}renderGroups(e){let t=Ui(e);if(t.length===1&&t[0]?.department===null)return this.renderItems(e);let{localize:r}=this.i18n;return a`${t.map(({department:o,items:n})=>a`<h3 class="department">${o??r("shopping.other")}</h3>
          ${this.renderItems(n,o??r("shopping.other"))}`)}`}renderItems(e,t){return a`<ul class="items" aria-label=${t??p}>
      ${O(e,r=>r.uid,r=>this.renderItem(r))}
    </ul>`}renderItem(e){let{localize:t}=this.i18n,r=e.status==="completed";return a`<li class=${r?"done":""}>
      <button
        type="button"
        class="check"
        role="checkbox"
        aria-checked=${r?"true":"false"}
        @click=${()=>{this.change(()=>this.api.setTodoItemDone(this.entity,e.uid,!r))}}
      >
        ${m(r?"checkbox_marked":"checkbox")}
        <span class="summary">${e.summary}</span>
      </button>
      <button
        type="button"
        class="remove"
        aria-label=${t("shopping.remove",{item:e.summary})}
        title=${t("shopping.remove",{item:e.summary})}
        @click=${()=>{this.change(()=>this.api.removeTodoItem(this.entity,e.uid))}}
      >
        ${m("remove")}
      </button>
    </li>`}get entity(){return this.entityId??""}async onAdd(e){e.preventDefault();let t=this.draft.trim();!t||!this.entityId||await this.change(()=>this.api.addTodoItem(this.entity,t))&&(this.draft="")}async change(e){this.error=void 0;try{return await e(),!0}catch(t){let r=v(t),{localize:o}=this.i18n;return this.error=r.kind==="unknown"?o("shopping.change_failed"):T(o,r),!1}}async subscribe(){let e=++this.token;if(this.subscribed=!0,this.error=void 0,this.entityId=this.api.shoppingListEntityId(),this.entityId!==void 0)try{let t=await this.api.subscribeTodoItems(this.entityId,r=>{e===this.token&&(this.items=r)});e===this.token?this.unsubscribe=t:t()}catch(t){e===this.token&&(this.error=T(this.i18n.localize,v(t)))}}stop(){this.token++,this.subscribed=!1;let e=this.unsubscribe;this.unsubscribe=void 0,e&&new Promise(t=>{t(e())}).catch(()=>{})}};N.styles=[$,y`
      :host {
        display: block;
      }

      h2 {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 12px;
        font-size: 1.05rem;
        font-weight: 500;
        color: var(--primary-text-color);
      }

      h2 .icon {
        color: var(--_accent);
      }

      .add {
        display: flex;
        gap: 8px;
        margin-bottom: 8px;
      }

      input {
        flex: 1;
        min-width: 0;
        height: 40px;
        padding: 0 14px;
        border-radius: 20px;
        border: 1px solid var(--_divider);
        background: transparent;
        color: var(--primary-text-color);
        font: inherit;
      }

      input:focus-visible {
        outline: 2px solid var(--_accent);
        outline-offset: 0;
      }

      .department {
        margin: 16px 0 0;
        padding-bottom: 4px;
        font-size: 0.8rem;
        font-weight: 500;
        letter-spacing: 0.02em;
        text-transform: uppercase;
        color: var(--_accent);
        border-bottom: 1px solid var(--_divider);
      }

      .items {
        margin: 0;
        padding: 0;
        list-style: none;
      }

      li {
        display: flex;
        align-items: center;
        gap: 4px;
        border-bottom: 1px solid var(--_divider);
      }

      li:last-child {
        border-bottom: 0;
      }

      .check {
        display: flex;
        flex: 1;
        min-width: 0;
        align-items: center;
        gap: 12px;
        min-height: 48px;
        text-align: start;
        color: var(--primary-text-color);
      }

      .check .icon {
        color: var(--_accent);
      }

      .summary {
        overflow-wrap: anywhere;
      }

      .done .summary {
        color: var(--_muted);
        text-decoration: line-through;
      }

      .remove {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        color: var(--_muted);
        flex: none;
      }

      .remove:hover {
        color: var(--_error);
        background: color-mix(in srgb, var(--_error) 10%, transparent);
      }

      .note {
        margin: 8px 0;
        color: var(--_muted);
      }

      .skeleton.row {
        height: 48px;
      }

      .feedback {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 0 0 8px;
        color: var(--_error);
      }

      .feedback .icon {
        width: 20px;
        height: 20px;
      }
    `],l([u({attribute:!1})],N.prototype,"api",2),l([u({attribute:!1})],N.prototype,"i18n",2),l([u({type:Boolean})],N.prototype,"active",2),l([g()],N.prototype,"entityId",2),l([g()],N.prototype,"items",2),l([g()],N.prototype,"error",2),l([g()],N.prototype,"draft",2),N=l([x("jumbo-shopping-list-view")],N);function Ui(s){let i=new Map;for(let r of s){let o=r.description?.trim()||null,n=i.get(o);n?n.push(r):i.set(o,[r])}let e=[...i].filter(([r])=>r!==null),t=i.get(null);return[...e.map(([r,o])=>({department:r,items:o})),...t?[{department:null,items:t}]:[]]}var Xt=5e3,Bi=6e4,Be=class{constructor(i){this.api=i;this.wanted=new Map;this.inFlight=new Set;this.listeners=new Set;this.errorListeners=new Set;this.connectToken=0;this.retryDelay=Xt}get snapshot(){return this.cached??=this.buildSnapshot(),this.cached}subscribe(i){return this.listeners.add(i),()=>this.listeners.delete(i)}onChangeFailed(i){return this.errorListeners.add(i),()=>this.errorListeners.delete(i)}async connect(){let i=++this.connectToken;clearTimeout(this.retryTimer),this.disconnectSubscription();try{this.readyCleanup??=this.api.onConnectionReady(()=>{this.connect()});let e=await this.api.subscribeBasket(t=>{i===this.connectToken&&(this.basket=t,this.error=void 0,this.notify())});i===this.connectToken?(this.unsubscribe=e,this.retryDelay=Xt):this.release(e)}catch(e){if(i!==this.connectToken)return;this.error=v(e),this.error.kind==="unavailable"&&(this.retryTimer=setTimeout(()=>{this.connect()},this.retryDelay),this.retryDelay=Math.min(this.retryDelay*2,Bi)),this.notify()}}disconnect(){this.connectToken++,clearTimeout(this.retryTimer),this.readyCleanup?.(),this.readyCleanup=void 0,this.disconnectSubscription()}quantityOf(i){return this.snapshot.quantities.get(i)??0}setQuantity(i,e){this.wanted.set(i,Math.max(e,0)),this.notify(),this.inFlight.has(i)||this.flush(i)}async flush(i){this.inFlight.add(i);try{for(;;){let e=this.wanted.get(i);if(e===void 0)return;let t;try{t=await this.api.setQuantity(i,e)}catch(r){this.wanted.delete(i),this.notify();let o=v(r);this.errorListeners.forEach(n=>n(o,i));return}if(this.basket=t,this.error=void 0,this.wanted.get(i)===e){this.wanted.delete(i),this.notify();return}this.notify()}}finally{this.inFlight.delete(i)}}disconnectSubscription(){let i=this.unsubscribe;this.unsubscribe=void 0,i&&this.release(i)}release(i){new Promise(e=>{e(i())}).catch(()=>{})}notify(){this.cached=void 0;let i=this.snapshot;this.listeners.forEach(e=>e(i))}buildSnapshot(){let i=new Map,e=[];for(let r of this.basket?.lines??[]){let o=this.wanted.get(r.sku)??r.quantity;o>0&&(i.set(r.sku,o),e.push(o===r.quantity?r:{...r,quantity:o}))}let t=0;for(let[r,o]of this.wanted)o>0&&!i.has(r)&&(i.set(r,o),t++);return{basket:this.basket,lines:e,quantities:i,lineCount:e.length+t,pending:this.wanted.size>0,error:this.error}}};var Vi=6e3,Ve=class{constructor(i,e){this.host=i;this.localize=e;this.storeCleanup=[];this.token=0;this.onSetQuantity=i=>{this.store?.setQuantity(i.detail.sku,i.detail.quantity)};this.onOpenProduct=i=>{let[e]=i.composedPath();this.detailOpener=e instanceof HTMLElement?e:void 0,this.detail=i.detail,this.host.requestUpdate()};this.closeProduct=()=>{this.detail=void 0;let i=this.detailOpener;this.detailOpener=void 0,this.host.requestUpdate(),this.host.updateComplete.then(()=>i?.focus())};this.dismissToast=()=>{clearTimeout(this.toastTimer),this.toast=void 0,this.host.requestUpdate()};i.addController(this)}hostDisconnected(){this.stop(),clearTimeout(this.toastTimer)}async start(i){let e=++this.token,t=this.host.hass;if(!t)return;this.teardownStore(),this.setupError=void 0,this.api=void 0,this.snapshot=void 0,this.detail=void 0,this.host.requestUpdate();let r;try{r=i||await Ht(t)}catch(c){e===this.token&&(this.setupError=v(c),this.host.requestUpdate());return}if(e!==this.token)return;let o=new Oe(()=>{if(!this.host.hass)throw new C("unavailable");return this.host.hass},r),n=new Be(o);this.storeCleanup=[n.subscribe(c=>{this.snapshot=c,this.host.requestUpdate()}),n.onChangeFailed(c=>{this.showError(this.localize()("error.change_failed"),c)})],this.store=n,this.api=o,this.snapshot=n.snapshot,this.host.requestUpdate(),await n.connect()}stop(){this.token++,this.teardownStore()}showError(i,e){let t=e.kind==="unknown"?"":` ${T(this.localize(),e)}`;this.toast=`${i}${t}`,clearTimeout(this.toastTimer),this.toastTimer=setTimeout(this.dismissToast,Vi),this.host.requestUpdate()}teardownStore(){this.storeCleanup.forEach(i=>i()),this.storeCleanup=[],this.store?.disconnect(),this.store=void 0}};var Jt={"card.name":"Jumbo","card.description":"Search products and manage your Jumbo basket.","tab.search":"Search","tab.basket":"Basket","tab.earlier":"Previously bought","tab.lists":"Lists","tab.basket_count":"{count} in basket","search.label":"Search products","search.placeholder":"What are you looking for?","search.submit":"Search","search.clear":"Clear search","search.suggestions":"Suggestions","search.start_title":"Find your groceries","search.start_text":"Search for a product to add it to your basket.","search.empty_title":"Nothing found","search.empty_text":'No products match "{query}".',"search.results":"{count} results","products.load_more":"Load more","products.loading":"Loading…","products.shown":"{shown} of {total}","product.add":"Add {title} to basket","product.increase":"One more of {title}","product.decrease":"One less of {title}","product.remove":"Remove {title} from basket","product.quantity":"Quantity of {title}: {quantity}","product.unavailable":"Unavailable","product.promo":"Offer","product.unknown":"Unknown product","product.old_price":"Was {price}","product.price_now":"Now {price}","product.details":"Details of {title}","detail.close":"Close details","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergens","detail.contains":"Contains","detail.may_contain":"May contain","detail.ingredients":"Ingredients","detail.description":"Description","detail.storage":"Storage","detail.preparation":"Preparation and use","detail.origin":"Origin","detail.safety_warning":"Safety warning","detail.barcode":"Barcode","detail.view_on_jumbo":"View on jumbo.com","detail.no_details":"Jumbo has no further details for this product.","price.title":"Price history","price.days":"Last {days} days","price.now":"Now","price.lowest":"Lowest","price.highest":"Highest","basket.empty_title":"Your basket is empty","basket.empty_text":"Add products from Search, Previously bought or your lists.","basket.lines":"Products in your basket","basket.item_total":"Products","basket.discount":"Discount","basket.total":"Total","basket.minimum_title":"Home delivery","basket.minimum_reached":"Minimum order amount of {amount} reached","basket.minimum_remaining":"{remaining} more for the minimum of {amount}","basket.updating":"Updating…","earlier.empty_title":"Nothing bought yet","earlier.empty_text":"Products you bought before show up here.","lists.empty_title":"No lists","lists.empty_text":"Lists you make in the Jumbo app show up here.","lists.back":"All lists","lists.count":"{count} products","lists.list_empty_title":"This list is empty","lists.list_empty_text":"Add products to this list in the Jumbo app.","lists.add_all":"Add all to basket","lists.adding":"Adding…","lists.added":"Added {count} products to your basket.","lists.skipped":"{count} unavailable products were skipped.","lists.add_failed":"The list could not be added to the basket.","error.title":"Something went wrong","error.retry":"Try again","error.dismiss":"Dismiss","error.not_set_up_title":"Jumbo is not set up","error.not_set_up":"Add the Jumbo integration in Settings > Devices & services first.","error.not_loaded_title":"Jumbo is not loaded","error.not_loaded":"The Jumbo integration is not loaded. Check it in Settings > Devices & services.","error.multiple_entries_title":"Choose an account","error.multiple_entries":"There is more than one Jumbo account. Pick one in the card settings.","error.not_found":"The Jumbo account of this card no longer exists. Pick one in the card settings.","error.auth_failed":"Jumbo needs you to log in again. Open the integration to reauthenticate.","error.unavailable":"Jumbo cannot be reached right now.","error.invalid":"Jumbo refused the request.","error.product_not_found":"Jumbo does not know this product.","error.action_failed":"The action failed.","error.unknown":"An unexpected error occurred.","error.change_failed":"The basket could not be changed.","editor.entry":"Jumbo account","editor.entry_helper":"Leave empty to use the only Jumbo account.","panel.title":"Jumbo","panel.account":"Jumbo account","panel.sections":"Jumbo sections","panel.tab.shop":"Shop","panel.tab.orders":"Orders","panel.tab.promotions":"Offers","basket.empty_basket":"Empty basket","basket.empty_confirm":"Remove all {count} products from your basket?","basket.empty_cancel":"Cancel","basket.emptying":"Emptying…","basket.empty_failed":"The basket could not be emptied.","orders.current":"Current orders","orders.recent":"Recent orders","orders.empty_title":"No orders","orders.empty_text":"Orders you place in the Jumbo app show up here.","orders.home_delivery":"Delivery","orders.collection":"Pickup","orders.number":"Order {id}","orders.total":"Total","orders.change_until":"Change until {time}","orders.eta":"Expected between {start} and {end}","orders.stops_ahead":"{count} stops before yours","orders.missing":"Not delivered","orders.substituted":"Replaced","orders.substituted_by":"{product} by {replacements}","orders.add_missing":"Add missing to basket","orders.adding_missing":"Adding…","orders.added_missing":"Added {count} products to your basket.","orders.add_missing_failed":"The missing products could not be added.","stage.open":"Open","stage.processing":"Being prepared","stage.out_for_delivery":"Out for delivery","stage.ready_for_collection":"Ready for collection","stage.delivered":"Delivered","stage.collected":"Collected","stage.cancelled":"Cancelled","stage.not_delivered":"Not delivered","stage.not_collected":"Not collected","stage.unknown":"Unknown","shopping.title":"Shopping list","shopping.add_label":"Add to the shopping list","shopping.add_placeholder":"Add an item","shopping.add":"Add","shopping.empty":"Your shopping list is empty.","shopping.unavailable":"The shopping list entity is disabled. Enable it to use the shopping list here.","shopping.remove":"Remove {item}","shopping.change_failed":"The shopping list could not be changed.","lists.product_lists":"Product lists","promotions.empty_title":"No personal offers","promotions.empty_text":"Personal offers from Jumbo show up here.","promotions.valid":"Valid from {start} to {end}","promotions.valid_until":"Valid until {end}","panel.tab.recipes":"Recipes","shopping.other":"Other","swap.button":"Swap","swap.label":"Find a replacement for {title}","swap.title":"Replace {title}","swap.close":"Close alternatives","swap.none":"Jumbo has no available alternatives for this product.","swap.choose":"Choose","swap.choose_label":"Replace {old} by {title}","swap.swapping":"Swapping…","restock.title":"Running out soon","restock.intro":"Based on how often you order these products online.","restock.now":"Probably out now","restock.expected":"Runs out around {date}","restock.usual":"usually {quantity}×","restock.in_basket":"In basket","restock.add":"Add","restock.add_all":"Add all to basket","restock.adding":"Adding…","restock.added":"Added {count} products to your basket.","restock.add_failed":"The products could not be added to your basket.","slots.title":"Delivery slots","slots.empty":"No delivery slots in the coming days.","slots.next":"First free slot","slots.cheapest":"Cheapest slot","slots.none":"None available","slots.full":"Full","slots.free":"Free","recipes.label":"Search recipes","recipes.placeholder":"What do you want to cook?","recipes.start_title":"Find a recipe","recipes.start_text":"Search the recipes of Jumbo and put the ingredients in your basket.","recipes.empty_text":'No recipes match "{query}".',"recipes.results":"{count} recipes","recipes.minutes":"{minutes} min","recipes.persons":"Serves {count}","recipes.back":"All recipes","recipes.view_on_jumbo":"View on jumbo.com","recipes.ingredients":"Ingredients","recipes.portions_label":"Portions","recipes.fewer":"One portion less","recipes.more":"One portion more","recipes.no_product":"Not sold separately","recipes.only_missing":"Only what is not in my basket","recipes.add":"Add to basket","recipes.adding":"Adding…","recipes.added":"Added {count} products to your basket.","recipes.skipped":"{count} were already in it.","recipes.unavailable":"{count} are unavailable.","recipes.add_failed":"The recipe could not be added to your basket.","recipes.instructions":"Preparation"},Fi={"card.name":"Jumbo","card.description":"Zoek producten en beheer je Jumbo-winkelmandje.","tab.search":"Zoeken","tab.basket":"Mandje","tab.earlier":"Eerder gekocht","tab.lists":"Lijstjes","tab.basket_count":"{count} in mandje","search.label":"Producten zoeken","search.placeholder":"Waar ben je naar op zoek?","search.submit":"Zoeken","search.clear":"Zoekopdracht wissen","search.suggestions":"Suggesties","search.start_title":"Vind je boodschappen","search.start_text":"Zoek een product om het aan je mandje toe te voegen.","search.empty_title":"Niets gevonden","search.empty_text":'Geen producten gevonden voor "{query}".',"search.results":"{count} resultaten","products.load_more":"Meer laden","products.loading":"Laden…","products.shown":"{shown} van {total}","product.add":"{title} aan mandje toevoegen","product.increase":"Eén {title} erbij","product.decrease":"Eén {title} minder","product.remove":"{title} uit mandje verwijderen","product.quantity":"Aantal {title}: {quantity}","product.unavailable":"Niet beschikbaar","product.promo":"Aanbieding","product.unknown":"Onbekend product","product.old_price":"Was {price}","product.price_now":"Nu {price}","product.details":"Details van {title}","detail.close":"Details sluiten","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergenen","detail.contains":"Bevat","detail.may_contain":"Kan bevatten","detail.ingredients":"Ingrediënten","detail.description":"Omschrijving","detail.storage":"Bewaren","detail.preparation":"Bereiding en gebruik","detail.origin":"Herkomst","detail.safety_warning":"Veiligheidswaarschuwing","detail.barcode":"Barcode","detail.view_on_jumbo":"Bekijk op jumbo.com","detail.no_details":"Jumbo heeft geen verdere details over dit product.","price.title":"Prijsverloop","price.days":"Laatste {days} dagen","price.now":"Nu","price.lowest":"Laagst","price.highest":"Hoogst","basket.empty_title":"Je mandje is leeg","basket.empty_text":"Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.","basket.lines":"Producten in je mandje","basket.item_total":"Producten","basket.discount":"Korting","basket.total":"Totaal","basket.minimum_title":"Thuisbezorging","basket.minimum_reached":"Minimaal bestelbedrag van {amount} bereikt","basket.minimum_remaining":"Nog {remaining} tot het minimum van {amount}","basket.updating":"Bijwerken…","earlier.empty_title":"Nog niets gekocht","earlier.empty_text":"Producten die je eerder kocht, verschijnen hier.","lists.empty_title":"Geen lijstjes","lists.empty_text":"Lijstjes die je in de Jumbo-app maakt, verschijnen hier.","lists.back":"Alle lijstjes","lists.count":"{count} producten","lists.list_empty_title":"Dit lijstje is leeg","lists.list_empty_text":"Voeg in de Jumbo-app producten toe aan dit lijstje.","lists.add_all":"Alles in mandje","lists.adding":"Toevoegen…","lists.added":"{count} producten aan je mandje toegevoegd.","lists.skipped":"{count} niet-beschikbare producten overgeslagen.","lists.add_failed":"Het lijstje kon niet aan je mandje worden toegevoegd.","error.title":"Er ging iets mis","error.retry":"Opnieuw proberen","error.dismiss":"Sluiten","error.not_set_up_title":"Jumbo is niet ingesteld","error.not_set_up":"Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.","error.not_loaded_title":"Jumbo is niet geladen","error.not_loaded":"De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.","error.multiple_entries_title":"Kies een account","error.multiple_entries":"Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.","error.not_found":"Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.","error.auth_failed":"Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.","error.unavailable":"Jumbo is nu niet bereikbaar.","error.invalid":"Jumbo heeft het verzoek geweigerd.","error.product_not_found":"Jumbo kent dit product niet.","error.action_failed":"De actie is mislukt.","error.unknown":"Er is een onverwachte fout opgetreden.","error.change_failed":"Het mandje kon niet worden aangepast.","editor.entry":"Jumbo-account","editor.entry_helper":"Laat leeg om het enige Jumbo-account te gebruiken.","panel.title":"Jumbo","panel.account":"Jumbo-account","panel.sections":"Jumbo-onderdelen","panel.tab.shop":"Winkelen","panel.tab.orders":"Bestellingen","panel.tab.promotions":"Aanbiedingen","basket.empty_basket":"Mandje legen","basket.empty_confirm":"Alle {count} producten uit je mandje verwijderen?","basket.empty_cancel":"Annuleren","basket.emptying":"Legen…","basket.empty_failed":"Het mandje kon niet worden geleegd.","orders.current":"Lopende bestellingen","orders.recent":"Recente bestellingen","orders.empty_title":"Geen bestellingen","orders.empty_text":"Bestellingen die je in de Jumbo-app plaatst, verschijnen hier.","orders.home_delivery":"Bezorging","orders.collection":"Ophalen","orders.number":"Bestelling {id}","orders.total":"Totaal","orders.change_until":"Wijzigen kan tot {time}","orders.eta":"Verwacht tussen {start} en {end}","orders.stops_ahead":"Nog {count} stops voor jou","orders.missing":"Niet geleverd","orders.substituted":"Vervangen","orders.substituted_by":"{product} door {replacements}","orders.add_missing":"Ontbrekende in mandje","orders.adding_missing":"Toevoegen…","orders.added_missing":"{count} producten aan je mandje toegevoegd.","orders.add_missing_failed":"De ontbrekende producten konden niet worden toegevoegd.","stage.open":"Open","stage.processing":"In behandeling","stage.out_for_delivery":"Onderweg","stage.ready_for_collection":"Klaar voor ophalen","stage.delivered":"Bezorgd","stage.collected":"Opgehaald","stage.cancelled":"Geannuleerd","stage.not_delivered":"Niet bezorgd","stage.not_collected":"Niet opgehaald","stage.unknown":"Onbekend","shopping.title":"Boodschappenlijstje","shopping.add_label":"Aan het boodschappenlijstje toevoegen","shopping.add_placeholder":"Iets toevoegen","shopping.add":"Toevoegen","shopping.empty":"Je boodschappenlijstje is leeg.","shopping.unavailable":"De entiteit van het boodschappenlijstje is uitgeschakeld. Schakel deze in om het lijstje hier te gebruiken.","shopping.remove":"{item} verwijderen","shopping.change_failed":"Het boodschappenlijstje kon niet worden aangepast.","lists.product_lists":"Productlijstjes","promotions.empty_title":"Geen persoonlijke aanbiedingen","promotions.empty_text":"Persoonlijke aanbiedingen van Jumbo verschijnen hier.","promotions.valid":"Geldig van {start} tot {end}","promotions.valid_until":"Geldig tot {end}","panel.tab.recipes":"Recepten","shopping.other":"Overig","swap.button":"Vervangen","swap.label":"Zoek een vervanger voor {title}","swap.title":"{title} vervangen","swap.close":"Alternatieven sluiten","swap.none":"Jumbo heeft geen beschikbare alternatieven voor dit product.","swap.choose":"Kiezen","swap.choose_label":"{old} vervangen door {title}","swap.swapping":"Vervangen…","restock.title":"Bijna op","restock.intro":"Op basis van hoe vaak je deze producten online bestelt.","restock.now":"Waarschijnlijk nu op","restock.expected":"Op rond {date}","restock.usual":"meestal {quantity}×","restock.in_basket":"In mandje","restock.add":"Toevoegen","restock.add_all":"Alles in mandje","restock.adding":"Toevoegen…","restock.added":"{count} producten aan je mandje toegevoegd.","restock.add_failed":"De producten konden niet aan je mandje worden toegevoegd.","slots.title":"Bezorgmomenten","slots.empty":"Geen bezorgmomenten in de komende dagen.","slots.next":"Eerste vrije moment","slots.cheapest":"Goedkoopste moment","slots.none":"Geen beschikbaar","slots.full":"Vol","slots.free":"Gratis","recipes.label":"Recepten zoeken","recipes.placeholder":"Wat wil je koken?","recipes.start_title":"Vind een recept","recipes.start_text":"Zoek in de recepten van Jumbo en zet de ingrediënten in je mandje.","recipes.empty_text":'Geen recepten gevonden voor "{query}".',"recipes.results":"{count} recepten","recipes.minutes":"{minutes} min","recipes.persons":"Voor {count} pers.","recipes.back":"Alle recepten","recipes.view_on_jumbo":"Bekijk op jumbo.com","recipes.ingredients":"Ingrediënten","recipes.portions_label":"Porties","recipes.fewer":"Eén portie minder","recipes.more":"Eén portie meer","recipes.no_product":"Niet los te koop","recipes.only_missing":"Alleen wat nog niet in mijn mandje zit","recipes.add":"In mandje","recipes.adding":"Toevoegen…","recipes.added":"{count} producten aan je mandje toegevoegd.","recipes.skipped":"{count} zaten er al in.","recipes.unavailable":"{count} zijn niet beschikbaar.","recipes.add_failed":"Het recept kon niet aan je mandje worden toegevoegd.","recipes.instructions":"Bereiding"},Ki={en:Jt,nl:Fi};function ei(s){return s?.locale?.language??s?.language??"en"}function ti(s){let i=s.toLowerCase().split(/[-_]/)[0]??"en",e=Ki[i]??Jt;return(t,r)=>{let o=e[t];return r?o.replace(/\{(\w+)\}/g,(n,c)=>c in r?String(r[c]):n):o}}var ri=[{id:"shop",icon:"search",label:"panel.tab.shop"},{id:"earlier",icon:"earlier",label:"tab.earlier"},{id:"basket",icon:"basket",label:"tab.basket"},{id:"orders",icon:"orders",label:"panel.tab.orders"},{id:"lists",icon:"lists",label:"tab.lists"},{id:"recipes",icon:"recipe",label:"panel.tab.recipes"},{id:"promotions",icon:"tag",label:"panel.tab.promotions"}],ii="/jumbo",si="jumbo-panel-entry";function Zi(s){let i=s?.split("/")[1];return ri.find(e=>e.id===i)?.id??"shop"}var L=class extends b{constructor(){super(...arguments);this.narrow=!1;this.localTab="shop";this.confirmEmpty=!1;this.emptying=!1;this.session=new Ve(this,()=>this.i18n.localize);this.needsEntries=!0;this.retry=()=>{this.entriesError?(this.needsEntries=!0,this.entriesError=void 0):this.startedEntry=void 0,this.requestUpdate()};this.askEmpty=()=>{this.confirmEmpty=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".basket-actions .cancel")?.focus())};this.cancelEmpty=()=>{this.confirmEmpty=!1}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&(this.startedEntry=void 0,this.requestUpdate())}willUpdate(e){this.hass&&(this.needsEntries&&(this.needsEntries=!1,this.loadEntries()),this.entryId&&this.entryId!==this.startedEntry&&(this.startedEntry=this.entryId,this.confirmEmpty=!1,this.session.start(this.entryId)),e.has("route")&&(this.confirmEmpty=!1))}updated(e){(e.has("route")||e.has("localTab"))&&this.renderRoot.querySelector('.tab[aria-current="page"]')?.scrollIntoView({block:"nearest",inline:"nearest"})}get i18n(){let e=ei(this.hass);return this.i18nCache?.language!==e&&(this.i18nCache={language:e,localize:ti(e)}),this.i18nCache}get tab(){return this.route?Zi(this.route.path):this.localTab}render(){if(!this.hass)return a``;let e=this.i18n,{session:t}=this,r=this.entriesError??t.setupError??t.snapshot?.error;return a`<div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <h1>${e.localize("panel.title")}</h1>
        ${this.renderEntryPicker(e)}
      </div>
      ${r?p:this.renderTabs(e)}
      <div class="page">
        <div class="surface">
          ${r?S(e.localize,r,this.retry):a`${this.renderViews(e)} ${Wt(t,e)}`}
          ${Qt(t,e)}
        </div>
      </div>`}renderEntryPicker(e){let t=this.entries;return!t||t.length<2?p:a`<select
      class="entry"
      aria-label=${e.localize("panel.account")}
      .value=${this.entryId??""}
      @change=${this.onEntryChange}
    >
      ${t.map(r=>a`<option value=${r.entry_id} ?selected=${r.entry_id===this.entryId}>
            ${r.title}
          </option>`)}
    </select>`}renderTabs(e){let t=this.session.snapshot?.lineCount??0,r=this.route?.prefix??ii;return a`<nav class="tabs" aria-label=${e.localize("panel.sections")}>
      ${ri.map(o=>{let n=o.id===this.tab,c=o.id==="basket"&&t>0;return a`<a
          href="${r}/${o.id}"
          class="tab"
          id="tab-${o.id}"
          aria-current=${n?"page":"false"}
          @click=${d=>this.onTabClick(d,o.id)}
        >
          <span class="tab-icon ${c?"has-badge":""}">
            ${m(o.icon)}
            ${c?a`<span class="badge" aria-hidden="true">${t>99?"99+":t}</span>`:p}
          </span>
          <span class="tab-label">${e.localize(o.label)}</span>
          ${c?a`<span class="sr-only">${e.localize("tab.basket_count",{count:t})}</span>`:p}
        </a>`})}
    </nav>`}renderViews(e){let{session:t,tab:r}=this,{api:o,snapshot:n,detail:c}=t;if(!o||!n)return a`<div class="starting" aria-busy="true">
        <div class="skeleton bar"></div>
        <div class="skeleton block"></div>
      </div>`;let d=n.quantities;return a`<div
      class="content"
      ?hidden=${c!==void 0}
      @jumbo-set-quantity=${t.onSetQuantity}
      @jumbo-open-product=${t.onOpenProduct}
    >
      <div id="view-shop" ?hidden=${r!=="shop"}>
        <jumbo-search-view .api=${o} .quantities=${d} .i18n=${e}></jumbo-search-view>
      </div>
      <div id="view-earlier" ?hidden=${r!=="earlier"}>
        <jumbo-earlier-view
          .api=${o}
          .quantities=${d}
          .i18n=${e}
          .active=${r==="earlier"}
        ></jumbo-earlier-view>
      </div>
      <div id="view-basket" ?hidden=${r!=="basket"}>
        ${this.renderEmptyBasket(e)}
        <jumbo-basket-view .snapshot=${n} .api=${o} .i18n=${e}></jumbo-basket-view>
        <jumbo-restock-view
          .api=${o}
          .quantities=${d}
          .i18n=${e}
          .active=${r==="basket"}
        ></jumbo-restock-view>
      </div>
      <div id="view-orders" ?hidden=${r!=="orders"}>
        <jumbo-orders-view
          .api=${o}
          .i18n=${e}
          .active=${r==="orders"}
        ></jumbo-orders-view>
        <jumbo-delivery-slots-view
          .api=${o}
          .i18n=${e}
          .active=${r==="orders"}
        ></jumbo-delivery-slots-view>
      </div>
      <div id="view-lists" ?hidden=${r!=="lists"}>
        <jumbo-shopping-list-view
          .api=${o}
          .i18n=${e}
          .active=${r==="lists"}
        ></jumbo-shopping-list-view>
        <h2 class="lists-title">${m("lists")} ${e.localize("lists.product_lists")}</h2>
        <jumbo-lists-view
          .api=${o}
          .quantities=${d}
          .i18n=${e}
          .active=${r==="lists"}
        ></jumbo-lists-view>
      </div>
      <div id="view-recipes" ?hidden=${r!=="recipes"}>
        <jumbo-recipes-view
          .api=${o}
          .quantities=${d}
          .i18n=${e}
        ></jumbo-recipes-view>
      </div>
      <div id="view-promotions" ?hidden=${r!=="promotions"}>
        <jumbo-promotions-view
          .api=${o}
          .i18n=${e}
          .active=${r==="promotions"}
        ></jumbo-promotions-view>
      </div>
    </div>`}renderEmptyBasket(e){let{localize:t}=e,r=this.session.snapshot?.lines.length??0;return r===0?p:this.confirmEmpty?a`<div class="basket-actions confirm" role="alertdialog" aria-labelledby="empty-text">
      <span id="empty-text">${t("basket.empty_confirm",{count:r})}</span>
      <button
        type="button"
        class="button cancel"
        ?disabled=${this.emptying}
        @click=${this.cancelEmpty}
      >
        ${t("basket.empty_cancel")}
      </button>
      <button
        type="button"
        class="button danger"
        ?disabled=${this.emptying}
        @click=${()=>{this.emptyBasket()}}
      >
        ${t(this.emptying?"basket.emptying":"basket.empty_basket")}
      </button>
    </div>`:a`<div class="basket-actions">
        <button type="button" class="button empty" @click=${this.askEmpty}>
          ${m("remove")} ${t("basket.empty_basket")}
        </button>
      </div>`}async loadEntries(){let e=this.hass;if(!e)return;this.entriesError=void 0;let t;try{t=await tt(e)}catch(n){this.entriesError=v(n);return}let r=t.filter(n=>n.state==="loaded");if(r.length===0){this.entriesError=new C(t.length===0?"not_set_up":"not_loaded");return}let o=Gi();this.entries=r,this.entryId=r.find(n=>n.entry_id===o)?.entry_id??r[0]?.entry_id}onEntryChange(e){let t=e.target.value;this.entryId=t;try{localStorage.setItem(si,t)}catch{}}onTabClick(e,t){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||(e.preventDefault(),this.localTab=t,t===this.tab))return;let r=this.route?.prefix??ii;history.pushState(null,"",`${r}/${t}`),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}async emptyBasket(){let e=this.session.api;if(e){this.emptying=!0;try{await e.emptyBasket(),this.confirmEmpty=!1}catch(t){this.session.showError(this.i18n.localize("basket.empty_failed"),v(t))}finally{this.emptying=!1}}}};L.styles=[$,Yt,y`
      :host {
        display: block;
        min-height: 100%;
        background: var(--primary-background-color);
        color: var(--primary-text-color);
        font-family: var(--ha-font-family-body, Roboto, sans-serif);
      }

      .toolbar {
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
        border-bottom: var(--app-header-border-bottom, none);
        box-sizing: border-box;
      }

      h1 {
        flex: 1;
        margin: 0 0 0 12px;
        font-size: 1.25rem;
        font-weight: 400;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .entry {
        max-width: 50%;
        height: 36px;
        padding: 0 8px;
        border-radius: 8px;
        border: 1px solid currentColor;
        background: transparent;
        color: inherit;
        font: inherit;
      }

      .entry option {
        color: var(--primary-text-color);
        background: var(--card-background-color, #fff);
      }

      .tabs {
        display: flex;
        gap: 4px;
        overflow-x: auto;
        scrollbar-width: none;
        padding: 0 8px;
        background: var(--app-header-background-color, var(--primary-color));
        color: var(--app-header-text-color, var(--text-primary-color, #fff));
      }

      .tab {
        position: relative;
        display: flex;
        align-items: center;
        gap: 8px;
        flex: none;
        min-height: 48px;
        padding: 0 14px;
        color: inherit;
        opacity: 0.8;
        text-decoration: none;
        font-weight: 500;
        white-space: nowrap;
      }

      .tab:hover,
      .tab[aria-current="page"] {
        opacity: 1;
      }

      .tab[aria-current="page"]::after {
        content: "";
        position: absolute;
        left: 10px;
        right: 10px;
        bottom: 0;
        height: 3px;
        border-radius: 3px 3px 0 0;
        background: currentColor;
      }

      .tab:focus-visible {
        outline: 2px solid currentColor;
        outline-offset: -4px;
        border-radius: 8px;
      }

      .tab-icon {
        position: relative;
        display: inline-flex;
      }

      .tab-icon.has-badge {
        margin-inline-end: 10px;
      }

      .badge {
        position: absolute;
        top: -6px;
        right: -10px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 9px;
        background: var(--_promo);
        color: var(--_on-promo);
        font-size: 0.7rem;
        font-weight: 700;
        line-height: 18px;
        text-align: center;
      }

      .page {
        max-width: 1200px;
        margin: 0 auto;
        padding: 16px;
        box-sizing: border-box;
      }

      .surface {
        position: relative;
        border-radius: var(--ha-card-border-radius, 12px);
        background: var(--ha-card-background, var(--card-background-color, #fff));
        border: 1px solid var(--ha-card-border-color, var(--divider-color, #e0e0e0));
      }

      .content {
        padding: 16px;
      }

      .starting {
        display: flex;
        flex-direction: column;
        gap: 16px;
        padding: 16px;
      }

      .skeleton.bar {
        height: 48px;
        border-radius: 24px;
      }

      .skeleton.block {
        height: 240px;
        border-radius: 12px;
      }

      .basket-actions {
        display: flex;
        align-items: center;
        justify-content: flex-end;
        flex-wrap: wrap;
        gap: 8px;
        margin-bottom: 12px;
      }

      .basket-actions.confirm {
        padding: 10px 12px;
        border-radius: 12px;
        background: color-mix(in srgb, var(--_error) 10%, transparent);
      }

      .basket-actions.confirm span {
        flex: 1;
        min-width: 12em;
      }

      .basket-actions .icon {
        width: 18px;
        height: 18px;
      }

      .button.danger {
        color: var(--_error);
        border-color: var(--_error);
      }

      .lists-title {
        display: flex;
        align-items: center;
        gap: 8px;
        margin: 24px 0 12px;
        font-size: 1.05rem;
        font-weight: 500;
      }

      .lists-title .icon {
        color: var(--_accent);
      }

      @media (max-width: 600px) {
        .page {
          padding: 0;
        }

        .surface {
          border-radius: 0;
          border-width: 0;
        }

        .content {
          padding: 12px;
        }

        .tab {
          padding: 0 10px;
        }
      }
    `],l([u({attribute:!1})],L.prototype,"hass",2),l([u({type:Boolean})],L.prototype,"narrow",2),l([u({attribute:!1})],L.prototype,"route",2),l([g()],L.prototype,"entries",2),l([g()],L.prototype,"entryId",2),l([g()],L.prototype,"entriesError",2),l([g()],L.prototype,"localTab",2),l([g()],L.prototype,"confirmEmpty",2),l([g()],L.prototype,"emptying",2),L=l([x("jumbo-panel")],L);function Gi(){try{return localStorage.getItem(si)}catch{return null}}
