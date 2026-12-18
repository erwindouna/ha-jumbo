var Xt=Object.defineProperty;var Jt=Object.getOwnPropertyDescriptor;var l=(s,t,e,i)=>{for(var r=i>1?void 0:i?Jt(t,e):t,o=s.length-1,n;o>=0;o--)(n=s[o])&&(r=(i?n(t,e,r):n(r))||r);return i&&r&&Xt(t,e,r),r};var Ae=globalThis,Te=Ae.ShadowRoot&&(Ae.ShadyCSS===void 0||Ae.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,De=Symbol(),it=new WeakMap,ue=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==De)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(Te&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=it.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&it.set(e,t))}return t}toString(){return this.cssText}},rt=s=>new ue(typeof s=="string"?s:s+"",void 0,De),y=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,r,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[o+1],s[0]);return new ue(e,s,De)},st=(s,t)=>{if(Te)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),r=Ae.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=e.cssText,s.appendChild(i)}},Be=Te?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return rt(e)})(s):s;var{is:ei,defineProperty:ti,getOwnPropertyDescriptor:ii,getOwnPropertyNames:ri,getOwnPropertySymbols:si,getPrototypeOf:oi}=Object,Se=globalThis,ot=Se.trustedTypes,ni=ot?ot.emptyScript:"",ai=Se.reactiveElementPolyfillSupport,he=(s,t)=>s,me={toAttribute(s,t){switch(t){case Boolean:s=s?ni:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Le=(s,t)=>!ei(s,t),nt={attribute:!0,type:String,converter:me,reflect:!1,useDefault:!1,hasChanged:Le};Symbol.metadata??=Symbol("metadata"),Se.litPropertyMetadata??=new WeakMap;var U=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=nt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),r=this.getPropertyDescriptor(t,i,e);r!==void 0&&ti(this.prototype,t,r)}}static getPropertyDescriptor(t,e,i){let{get:r,set:o}=ii(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:r,set(n){let p=r?.call(this);o?.call(this,n),this.requestUpdate(t,p,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??nt}static _$Ei(){if(this.hasOwnProperty(he("elementProperties")))return;let t=oi(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(he("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(he("properties"))){let e=this.properties,i=[...ri(e),...si(e)];for(let r of i)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,r]of e)this.elementProperties.set(i,r)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let r=this._$Eu(e,i);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let r of i)e.unshift(Be(r))}else t!==void 0&&e.push(Be(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return st(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,i);if(r!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:me).toAttribute(e,i.type);this._$Em=t,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(t,e){let i=this.constructor,r=i._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let o=i.getPropertyOptions(r),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:me;this._$Em=r;let p=n.fromAttribute(e,o.type);this[r]=p??this._$Ej?.get(r)??p,this._$Em=null}}requestUpdate(t,e,i,r=!1,o){if(t!==void 0){let n=this.constructor;if(r===!1&&(o=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??Le)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:r,wrapped:o},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[r,o]of i){let{wrapped:n}=o,p=this[r];n!==!0||this._$AL.has(r)||p===void 0||this.C(r,void 0,o,p)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};U.elementStyles=[],U.shadowRootOptions={mode:"open"},U[he("elementProperties")]=new Map,U[he("finalized")]=new Map,ai?.({ReactiveElement:U}),(Se.reactiveElementVersions??=[]).push("2.1.2");var Fe=globalThis,at=s=>s,Ce=Fe.trustedTypes,lt=Ce?Ce.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ke="$lit$",O=`lit$${Math.random().toFixed(9).slice(2)}$`,Ze="?"+O,li=`<${Ze}>`,ee=document,ge=()=>ee.createComment(""),be=s=>s===null||typeof s!="object"&&typeof s!="function",Qe=Array.isArray,mt=s=>Qe(s)||typeof s?.[Symbol.iterator]=="function",Ve=`[ 	
\f\r]`,fe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,dt=/-->/g,ct=/>/g,X=RegExp(`>|${Ve}(?:([^\\s"'>=/]+)(${Ve}*=${Ve}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),pt=/'/g,ut=/"/g,ft=/^(?:script|style|textarea|title)$/i,Ge=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),a=Ge(1),gt=Ge(2),Di=Ge(3),D=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),ht=new WeakMap,J=ee.createTreeWalker(ee,129);function bt(s,t){if(!Qe(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return lt!==void 0?lt.createHTML(t):t}var yt=(s,t)=>{let e=s.length-1,i=[],r,o=t===2?"<svg>":t===3?"<math>":"",n=fe;for(let p=0;p<e;p++){let d=s[p],h,v,m=-1,w=0;for(;w<d.length&&(n.lastIndex=w,v=n.exec(d),v!==null);)w=n.lastIndex,n===fe?v[1]==="!--"?n=dt:v[1]!==void 0?n=ct:v[2]!==void 0?(ft.test(v[2])&&(r=RegExp("</"+v[2],"g")),n=X):v[3]!==void 0&&(n=X):n===X?v[0]===">"?(n=r??fe,m=-1):v[1]===void 0?m=-2:(m=n.lastIndex-v[2].length,h=v[1],n=v[3]===void 0?X:v[3]==='"'?ut:pt):n===ut||n===pt?n=X:n===dt||n===ct?n=fe:(n=X,r=void 0);let x=n===X&&s[p+1].startsWith("/>")?" ":"";o+=n===fe?d+li:m>=0?(i.push(h),d.slice(0,m)+Ke+d.slice(m)+O+x):d+O+(m===-2?p:x)}return[bt(s,o+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},ye=class s{constructor({strings:t,_$litType$:e},i){let r;this.parts=[];let o=0,n=0,p=t.length-1,d=this.parts,[h,v]=yt(t,e);if(this.el=s.createElement(h,i),J.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=J.nextNode())!==null&&d.length<p;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(Ke)){let w=v[n++],x=r.getAttribute(m).split(O),E=/([.?@])?(.*)/.exec(w);d.push({type:1,index:o,name:E[2],strings:x,ctor:E[1]==="."?Pe:E[1]==="?"?je:E[1]==="@"?He:ie}),r.removeAttribute(m)}else m.startsWith(O)&&(d.push({type:6,index:o}),r.removeAttribute(m));if(ft.test(r.tagName)){let m=r.textContent.split(O),w=m.length-1;if(w>0){r.textContent=Ce?Ce.emptyScript:"";for(let x=0;x<w;x++)r.append(m[x],ge()),J.nextNode(),d.push({type:2,index:++o});r.append(m[w],ge())}}}else if(r.nodeType===8)if(r.data===Ze)d.push({type:2,index:o});else{let m=-1;for(;(m=r.data.indexOf(O,m+1))!==-1;)d.push({type:7,index:o}),m+=O.length-1}o++}}static createElement(t,e){let i=ee.createElement("template");return i.innerHTML=t,i}};function te(s,t,e=s,i){if(t===D)return t;let r=i!==void 0?e._$Co?.[i]:e._$Cl,o=be(t)?void 0:t._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(s),r._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=r:e._$Cl=r),r!==void 0&&(t=te(s,r._$AS(s,t.values),r,i)),t}var Me=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,r=(t?.creationScope??ee).importNode(e,!0);J.currentNode=r;let o=J.nextNode(),n=0,p=0,d=i[0];for(;d!==void 0;){if(n===d.index){let h;d.type===2?h=new oe(o,o.nextSibling,this,t):d.type===1?h=new d.ctor(o,d.name,d.strings,this,t):d.type===6&&(h=new Ie(o,this,t)),this._$AV.push(h),d=i[++p]}n!==d?.index&&(o=J.nextNode(),n++)}return J.currentNode=ee,r}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},oe=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,r){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=te(this,t,e),be(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==D&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):mt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&be(this._$AH)?this._$AA.nextSibling.data=t:this.T(ee.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,r=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=ye.createElement(bt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(e);else{let o=new Me(r,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=ht.get(t.strings);return e===void 0&&ht.set(t.strings,e=new ye(t)),e}k(t){Qe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,r=0;for(let o of t)r===e.length?e.push(i=new s(this.O(ge()),this.O(ge()),this,this.options)):i=e[r],i._$AI(o),r++;r<e.length&&(this._$AR(i&&i._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=at(t).nextSibling;at(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},ie=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,r,o){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=c}_$AI(t,e=this,i,r){let o=this.strings,n=!1;if(o===void 0)t=te(this,t,e,0),n=!be(t)||t!==this._$AH&&t!==D,n&&(this._$AH=t);else{let p=t,d,h;for(t=o[0],d=0;d<o.length-1;d++)h=te(this,p[i+d],e,d),h===D&&(h=this._$AH[d]),n||=!be(h)||h!==this._$AH[d],h===c?t=c:t!==c&&(t+=(h??"")+o[d+1]),this._$AH[d]=h}n&&!r&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Pe=class extends ie{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}},je=class extends ie{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}},He=class extends ie{constructor(t,e,i,r,o){super(t,e,i,r,o),this.type=5}_$AI(t,e=this){if((t=te(this,t,e,0)??c)===D)return;let i=this._$AH,r=t===c&&i!==c||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==c&&(i===c||r);r&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Ie=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){te(this,t)}},vt={M:Ke,P:O,A:Ze,C:1,L:yt,R:Me,D:mt,V:te,I:oe,H:ie,N:je,U:He,B:Pe,F:Ie},di=Fe.litHtmlPolyfillSupport;di?.(ye,oe),(Fe.litHtmlVersions??=[]).push("3.3.3");var xt=(s,t,e)=>{let i=e?.renderBefore??t,r=i._$litPart$;if(r===void 0){let o=e?.renderBefore??null;i._$litPart$=r=new oe(t.insertBefore(ge(),o),o,void 0,e??{})}return r._$AI(s),r};var We=globalThis,b=class extends U{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=xt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return D}};b._$litElement$=!0,b.finalized=!0,We.litElementHydrateSupport?.({LitElement:b});var ci=We.litElementPolyfillSupport;ci?.({LitElement:b});(We.litElementVersions??=[]).push("4.2.2");var pi={attribute:!0,type:String,converter:me,reflect:!1,hasChanged:Le},ui=(s=pi,t,e)=>{let{kind:i,metadata:r}=e,o=globalThis.litPropertyMetadata.get(r);if(o===void 0&&globalThis.litPropertyMetadata.set(r,o=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),o.set(e.name,s),i==="accessor"){let{name:n}=e;return{set(p){let d=t.get.call(this);t.set.call(this,p),this.requestUpdate(n,d,s,!0,p)},init(p){return p!==void 0&&this.C(n,void 0,s,p),p}}}if(i==="setter"){let{name:n}=e;return function(p){let d=this[n];t.call(this,p),this.requestUpdate(n,d,s,!0,p)}}throw Error("Unsupported decorator location: "+i)};function u(s){return(t,e)=>typeof e=="object"?ui(s,t,e):((i,r,o)=>{let n=r.hasOwnProperty(o);return r.constructor.createProperty(o,i),n?Object.getOwnPropertyDescriptor(r,o):void 0})(s,t,e)}function g(s){return u({...s,state:!0,attribute:!1})}var re=(s,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(s,t,e),e);function _t(s,t){return(e,i,r)=>{let o=n=>n.renderRoot?.querySelector(s)??null;if(t){let{get:n,set:p}=typeof i=="object"?e:r??(()=>{let d=Symbol();return{get(){return this[d]},set(h){this[d]=h}}})();return re(e,i,{get(){let d=n.call(this);return d===void 0&&(d=o(this),(d!==null||this.hasUpdated)&&p.call(this,d)),d}})}return re(e,i,{get(){return o(this)}})}}var _=s=>t=>{customElements.get(s)||customElements.define(s,t)};var $t={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},kt=s=>(...t)=>({_$litDirective$:s,values:t}),Re=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:hi}=vt,wt=s=>s;var Et=()=>document.createComment(""),ne=(s,t,e)=>{let i=s._$AA.parentNode,r=t===void 0?s._$AB:t._$AA;if(e===void 0){let o=i.insertBefore(Et(),r),n=i.insertBefore(Et(),r);e=new hi(o,n,s,s.options)}else{let o=e._$AB.nextSibling,n=e._$AM,p=n!==s;if(p){let d;e._$AQ?.(s),e._$AM=s,e._$AP!==void 0&&(d=s._$AU)!==n._$AU&&e._$AP(d)}if(o!==r||p){let d=e._$AA;for(;d!==o;){let h=wt(d).nextSibling;wt(i).insertBefore(d,r),d=h}}}return e},Z=(s,t,e=s)=>(s._$AI(t,e),s),mi={},At=(s,t=mi)=>s._$AH=t,Tt=s=>s._$AH,ze=s=>{s._$AR(),s._$AA.remove()};var St=(s,t,e)=>{let i=new Map;for(let r=t;r<=e;r++)i.set(s[r],r);return i},ae=kt(class extends Re{constructor(s){if(super(s),s.type!==$t.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,t,e){let i;e===void 0?e=t:t!==void 0&&(i=t);let r=[],o=[],n=0;for(let p of s)r[n]=i?i(p,n):n,o[n]=e(p,n),n++;return{values:o,keys:r}}render(s,t,e){return this.dt(s,t,e).values}update(s,[t,e,i]){let r=Tt(s),{values:o,keys:n}=this.dt(t,e,i);if(!Array.isArray(r))return this.ut=n,o;let p=this.ut??=[],d=[],h,v,m=0,w=r.length-1,x=0,E=o.length-1;for(;m<=w&&x<=E;)if(r[m]===null)m++;else if(r[w]===null)w--;else if(p[m]===n[x])d[x]=Z(r[m],o[x]),m++,x++;else if(p[w]===n[E])d[E]=Z(r[w],o[E]),w--,E--;else if(p[m]===n[E])d[E]=Z(r[m],o[E]),ne(s,d[E+1],r[m]),m++,E--;else if(p[w]===n[x])d[x]=Z(r[w],o[x]),ne(s,r[m],r[w]),w--,x++;else if(h===void 0&&(h=St(n,x,E),v=St(p,m,w)),h.has(p[m]))if(h.has(p[w])){let N=v.get(n[x]),Oe=N!==void 0?r[N]:null;if(Oe===null){let tt=ne(s,r[m]);Z(tt,o[x]),d[x]=tt}else d[x]=Z(Oe,o[x]),ne(s,r[m],Oe),r[N]=null;x++}else ze(r[w]),w--;else ze(r[m]),m++;for(;x<=E;){let N=ne(s,d[E+1]);Z(N,o[x]),d[x++]=N}for(;m<=w;){let N=r[m++];N!==null&&ze(N)}return this.ut=n,At(s,d),D}});var Lt=new Map;function fi(s,t){let e=`${s}|${t}`,i=Lt.get(e);if(!i){try{i=new Intl.NumberFormat(s,{style:"currency",currency:t})}catch{i=new Intl.NumberFormat("en",{style:"currency",currency:"EUR"})}Lt.set(e,i)}return i}function R(s,t,e="EUR"){return fi(t,e).format(s)}function ve(s,t){return R(s/100,t)}function B(s){if(s==null||s.trim()==="")return;let t=Number(s);return Number.isFinite(t)?t:void 0}function xe(s,t){try{return new Intl.NumberFormat(t,{maximumFractionDigits:3}).format(s)}catch{return String(s)}}var Ct=new Map;function Mt(s,t){let e=`${s}|${JSON.stringify(t)}`,i=Ct.get(e);if(!i){try{i=new Intl.DateTimeFormat(s,t)}catch{i=new Intl.DateTimeFormat("en",t)}Ct.set(e,i)}return i}function V(s){if(!s)return;let t=new Date(s);return Number.isNaN(t.getTime())?void 0:t}var gi={weekday:"short",day:"numeric",month:"short"},bi={hour:"2-digit",minute:"2-digit"};function de(s,t){return Mt(t,gi).format(s)}function le(s,t){return Mt(t,bi).format(s)}function Pt(s,t){return`${de(s,t)} ${le(s,t)}`}function jt(s,t,e){let i=`${de(s,e)}, ${le(s,e)}`;return t?`${i} – ${le(t,e)}`:i}var yi={plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",remove:"M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",basket:"M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z",earlier:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",lists:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",alert:"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",image:"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z",check:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z",truck:"M18 18.5C18.83 18.5 19.5 17.83 19.5 17C19.5 16.17 18.83 15.5 18 15.5C17.17 15.5 16.5 16.17 16.5 17C16.5 17.83 17.17 18.5 18 18.5M19.5 9.5H17V12H21.46L19.5 9.5M6 18.5C6.83 18.5 7.5 17.83 7.5 17C7.5 16.17 6.83 15.5 6 15.5C5.17 15.5 4.5 16.17 4.5 17C4.5 17.83 5.17 18.5 6 18.5M20 8L23 12V17H21C21 18.66 19.66 20 18 20C16.34 20 15 18.66 15 17H9C9 18.66 7.66 20 6 20C4.34 20 3 18.66 3 17H1V6C1 4.89 1.89 4 3 4H17V8H20M3 6V15H3.76C4.31 14.39 5.11 14 6 14C6.89 14 7.69 14.39 8.24 15H15V6H3M10 7L13.5 10.5L10 14V11.5H5V9.5H10V7Z",store:"M18.36 9L18.96 12H5.04L5.64 9H18.36M20 4H4V6H20V4M20 7H4L3 12V14H4V20H14V14H18V20H20V14H21V12L20 7M6 18V14H12V18H6Z",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",tag:"M21.41 11.58L12.41 2.58A2 2 0 0 0 11 2H4A2 2 0 0 0 2 4V11A2 2 0 0 0 2.59 12.42L11.59 21.42A2 2 0 0 0 13 22A2 2 0 0 0 14.41 21.41L21.41 14.41A2 2 0 0 0 22 13A2 2 0 0 0 21.41 11.58M13 20L4 11V4H11L20 13M6.5 5A1.5 1.5 0 1 1 5 6.5A1.5 1.5 0 0 1 6.5 5Z",orders:"M19.5 3.5L18 2L16.5 3.5L15 2L13.5 3.5L12 2L10.5 3.5L9 2L7.5 3.5L6 2L4.5 3.5L3 2V22L4.5 20.5L6 22L7.5 20.5L9 22L10.5 20.5L12 22L13.5 20.5L15 22L16.5 20.5L18 22L19.5 20.5L21 22V2L19.5 3.5M19 19H5V5H19V19M6 15H18V17H6M6 11H18V13H6M6 7H18V9H6V7Z",shop:"M5.06 3C4.63 3 4.22 3.14 3.84 3.42S3.24 4.06 3.14 4.5L2.11 8.91C1.86 10 2.06 10.95 2.72 11.77L3 12.05V19C3 19.5 3.2 20 3.61 20.39S4.5 21 5 21H19C19.5 21 20 20.8 20.39 20.39S21 19.5 21 19V12.05L21.28 11.77C21.94 10.95 22.14 10 21.89 8.91L20.86 4.5C20.73 4.06 20.5 3.7 20.13 3.42C19.77 3.14 19.38 3 18.94 3H5.06M18.89 4.97L19.97 9.38C20.06 9.81 19.97 10.2 19.69 10.55C19.44 10.86 19.13 11 18.75 11C18.44 11 18.17 10.9 17.95 10.66C17.73 10.43 17.61 10.16 17.58 9.84L16.97 5L18.89 4.97M5.06 5H7.03L6.42 9.84C6.3 10.63 5.91 11 5.25 11C4.84 11 4.53 10.86 4.31 10.55C4.03 10.2 3.94 9.81 4.03 9.38L5.06 5M9.05 5H11V9.7C11 10.05 10.89 10.35 10.64 10.62C10.39 10.88 10.08 11 9.7 11C9.36 11 9.07 10.88 8.84 10.59S8.5 10 8.5 9.66V9.5L9.05 5M13 5H14.95L15.5 9.5C15.58 9.92 15.5 10.27 15.21 10.57C14.95 10.87 14.61 11 14.2 11C13.89 11 13.61 10.88 13.36 10.62C13.11 10.35 13 10.05 13 9.7V5M7.45 12.05C8.08 12.67 8.86 13 9.8 13C10.64 13 11.38 12.67 12 12.05C12.69 12.67 13.45 13 14.3 13C15.17 13 15.92 12.67 16.55 12.05C17.11 12.67 17.86 13 18.8 13H19.03V19H5V13H5.25C6.16 13 6.89 12.67 7.45 12.05Z",checkbox:"M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,5V19H5V5H19Z",checkbox_marked:"M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z",shopping_list:"M19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M7 7H17V5H19V19H5V5H7V7M12 17V15H17V17H12M12 11V9H17V11H12M8 12V9H7V8H9V12H8M9.25 14C9.66 14 10 14.34 10 14.75C10 14.95 9.92 15.14 9.79 15.27L8.12 17H10V18H7V17.08L9 15H7V14H9.25"},f=s=>a`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d=${yi[s]}></path>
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
`;function _e(s,t,e){s.currentTarget?.dispatchEvent(new CustomEvent("jumbo-open-product",{detail:{sku:t,product:e},bubbles:!0,composed:!0}))}function $e(s){return s.promo_price!==null&&s.price!==null&&s.promo_price<s.price}function ce(s,{localize:t,language:e}){let i=s.promo_price??s.price;if(i===null)return a``;if(!$e(s)||s.price===null)return a`<span class="price">${ve(i,e)}</span>`;let r=ve(s.price,e),o=ve(i,e);return a`<span class="price promo">
      <span class="sr-only">${t("product.price_now",{price:o})}</span>
      <span aria-hidden="true">${o}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${t("product.old_price",{price:r})}</span>
      <span aria-hidden="true">${r}</span>
    </s>`}function pe(s,{language:t}){let e=s.unit_price;if(!e||e.price===null)return c;let i=ve(e.price,t);return a`<span class="unit-price">${e.unit?`${i}/${e.unit}`:i}</span>`}var Q=class extends b{constructor(){super(...arguments);this.src=null;this.alt="";this.failed=!1}willUpdate(e){e.has("src")&&(this.failed=!1)}render(){return!this.src||this.failed?a`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${f("image")}
      </div>`:a`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`}onError(){this.failed=!0}};Q.styles=[$,y`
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
    `],l([u()],Q.prototype,"src",2),l([u()],Q.prototype,"alt",2),l([g()],Q.prototype,"failed",2),Q=l([_("jumbo-product-image")],Q);var ke=s=>typeof s=="number"&&s>0?s:void 0,Ht=s=>Math.round(s*1e3)/1e3;function It(s){return ke(s?.step)??1}function Ye(s,t){let e=It(t),i=ke(t?.min)??e,r=ke(t?.max)??Number.POSITIVE_INFINITY,o=s<=0?Math.max(ke(t?.default)??i,i):s+e;return Ht(Math.max(Math.min(o,r),s))}function Xe(s,t){let e=It(t),i=ke(t?.min)??e,r=Ht(s-e);return r<i?0:r}function Rt(s,t){return Ye(s,t)>s}var j=class extends b{constructor(){super(...arguments);this.sku="";this.label="";this.quantity=0;this.spec=null;this.disabled=!1;this.removeIcon=!1;this.refocus=!1}render(){let{localize:e,language:i}=this.i18n,r={title:this.label},o=this.quantity>0,n=o&&Xe(this.quantity,this.spec)===0;return a`<div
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
                ${f(n&&this.removeIcon?"remove":"minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${e("product.quantity",{...r,quantity:xe(this.quantity,i)})}
                >${xe(this.quantity,i)}</output
              >`:c}
      <button
        type="button"
        class="plus"
        aria-label=${e(o?"product.increase":"product.add",r)}
        ?disabled=${this.disabled||!Rt(this.quantity,this.spec)}
        @click=${this.increase}
      >
        ${f("plus")}
      </button>
    </div>`}updated(e){e.has("quantity")&&this.refocus&&(this.refocus=!1,this.quantity<=0&&this.renderRoot.querySelector(".plus")?.focus())}increase(){this.change(Ye(this.quantity,this.spec))}decrease(){this.refocus=!0,this.change(Xe(this.quantity,this.spec))}change(e){e!==this.quantity&&this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:this.sku,quantity:e},bubbles:!0,composed:!0}))}};j.styles=[$,y`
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
    `],l([u()],j.prototype,"sku",2),l([u()],j.prototype,"label",2),l([u({type:Number})],j.prototype,"quantity",2),l([u({attribute:!1})],j.prototype,"spec",2),l([u({type:Boolean})],j.prototype,"disabled",2),l([u({type:Boolean,attribute:"remove-icon"})],j.prototype,"removeIcon",2),l([u({attribute:!1})],j.prototype,"i18n",2),j=l([_("jumbo-quantity-stepper")],j);function A(s){return a`<div
    class="state ${s.error?"error":""}"
    role=${s.error?"alert":"status"}
  >
    ${f(s.icon)}
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    ${s.action?a`<button class="button" type="button" @click=${s.action.handler}>
            ${s.action.label}
          </button>`:c}
  </div>`}var vi={not_set_up:"error.not_set_up_title",not_loaded:"error.not_loaded_title",multiple_entries:"error.multiple_entries_title"};function xi(s,t){return s(vi[t.kind]??"error.title")}function z(s,t){if(t.kind==="action_failed"&&t.detail)return t.detail;let e=s(`error.${t.kind}`);return t.kind==="invalid"&&t.detail?`${e} ${t.detail}`:e}function T(s,t,e){return A({icon:"alert",title:xi(s,t),text:z(s,t),error:!0,...e?{action:{label:s("error.retry"),handler:e}}:{}})}var _i=[0,1,2],se=class extends b{render(){let{snapshot:t,i18n:e}=this,{localize:i}=e,r=t.basket;return r?t.lines.length===0&&!t.pending?A({icon:"basket",title:i("basket.empty_title"),text:i("basket.empty_text")}):a`<div class="layout">
      <ul class="lines" aria-label=${i("basket.lines")}>
        ${ae(t.lines,o=>o.id,o=>this.renderLine(o))}
      </ul>
      <aside class="summary" aria-busy=${t.pending?"true":"false"}>
        ${this.renderMinimum(r)} ${this.renderTotals(r)}
        ${t.pending?a`<p class="updating" role="status">${i("basket.updating")}</p>`:c}
      </aside>
    </div>`:a`<div class="lines" aria-busy="true" aria-label=${i("products.loading")}>
        ${_i.map(()=>a`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`)}
      </div>`}renderLine(t){let{i18n:e}=this,i=t.product,r=i?.title??`${e.localize("product.unknown")} (${t.sku})`;return a`<li class="line">
      <button
        type="button"
        class="thumb"
        tabindex="-1"
        aria-hidden="true"
        @click=${o=>_e(o,t.sku,i)}
      >
        <jumbo-product-image .src=${i?.image??null} .alt=${r}></jumbo-product-image>
      </button>
      <div class="text">
        <button
          type="button"
          class="title"
          title=${e.localize("product.details",{title:r})}
          @click=${o=>_e(o,t.sku,i)}
        >
          ${r}
        </button>
        ${i?.subtitle?a`<span class="subtitle">${i.subtitle}</span>`:c}
        ${i?a`<span class="prices"
                >${ce(i,e)} ${pe(i,e)}</span
              >`:c}
      </div>
      <div class="actions">
        <jumbo-quantity-stepper
          .sku=${t.sku}
          .label=${r}
          .quantity=${t.quantity}
          .spec=${i?.quantity??null}
          .disabled=${i?.available===!1}
          .i18n=${e}
        ></jumbo-quantity-stepper>
        <button
          type="button"
          class="remove"
          aria-label=${e.localize("product.remove",{title:r})}
          title=${e.localize("product.remove",{title:r})}
          @click=${()=>this.removeLine(t)}
        >
          ${f("remove")}
        </button>
      </div>
    </li>`}renderMinimum(t){let{localize:e,language:i}=this.i18n,r=t.minimum_order?.home_delivery,o=B(r?.amount);if(!r||o===void 0||o<=0)return c;let n=t.currency??"EUR",p=B(t.total)??B(t.item_total)??0,d=r.reached??p>=o,h=d?100:Math.max(0,Math.min(99,Math.round(p/o*100))),v=d?e("basket.minimum_reached",{amount:R(o,i,n)}):e("basket.minimum_remaining",{remaining:R(Math.max(o-p,0),i,n),amount:R(o,i,n)});return a`<div class="minimum ${d?"reached":""}">
      <div class="minimum-title">${e("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${h}
        aria-valuetext=${v}
        aria-label=${e("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${h}%"></div>
      </div>
      <p class="minimum-text">${d?f("check"):c}<span>${v}</span></p>
    </div>`}renderTotals(t){let{localize:e,language:i}=this.i18n,r=t.currency??"EUR",o=h=>R(h,i,r),n=B(t.item_total),p=B(t.discount),d=B(t.total);return a`<dl class="totals">
      ${n===void 0?c:a`<div>
              <dt>${e("basket.item_total")}</dt>
              <dd>${o(n)}</dd>
            </div>`}
      ${p===void 0||p===0?c:a`<div class="discount">
              <dt>${e("basket.discount")}</dt>
              <dd>${o(-Math.abs(p))}</dd>
            </div>`}
      ${d===void 0?c:a`<div class="total">
              <dt>${e("basket.total")}</dt>
              <dd>${o(d)}</dd>
            </div>`}
    </dl>`}removeLine(t){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:t.sku,quantity:0},bubbles:!0,composed:!0}))}};se.styles=[$,y`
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

      .updating {
        margin: 0;
        font-size: 0.8rem;
        color: var(--_muted);
        text-align: end;
      }
    `],l([u({attribute:!1})],se.prototype,"snapshot",2),l([u({attribute:!1})],se.prototype,"i18n",2),se=l([_("jumbo-basket-view")],se);var we="jumbo";var C=class extends Error{constructor(e,i){super(i??e);this.kind=e;this.detail=i;this.name="JumboError"}},$i={not_found:"not_found",auth_failed:"auth_failed",unavailable:"unavailable",invalid:"invalid",product_not_found:"product_not_found",service_validation_error:"action_failed",home_assistant_error:"action_failed",unknown_command:"not_set_up"};function k(s){if(s instanceof C)return s;if(typeof s=="object"&&s!==null){let{code:t,message:e}=s,i=typeof e=="string"?e:void 0;return typeof t=="string"?new C($i[t]??"unknown",i):new C("unknown",i)}return new C("unknown",typeof s=="string"?s:void 0)}async function Je(s){try{return await s.connection.sendMessagePromise({type:"config_entries/get",domain:we})}catch(t){throw k(t)}}async function zt(s){let[t,...e]=await Je(s);if(t===void 0)throw new C("not_set_up");if(e.length>0)throw new C("multiple_entries");if(t.state!=="loaded")throw new C("not_loaded");return t.entry_id}var qe=class{constructor(t,e){this.getHass=t;this.entryId=e}search(t,e=0,i=24){return this.send("jumbo/search",{query:t,offset:e,limit:i})}async suggestions(t){return(await this.send("jumbo/suggestions",{query:t})).suggestions}product(t){return this.send("jumbo/product",{sku:t})}setQuantity(t,e){return this.send("jumbo/basket/set_quantity",{sku:t,quantity:e})}earlierBought(t=0,e=24){return this.send("jumbo/earlier_bought",{offset:t,limit:e})}async lists(){return(await this.send("jumbo/lists",{})).lists}list(t,e=0,i=24){return this.send("jumbo/list",{list_id:t,offset:e,limit:i})}async addListToBasket(t){return(await this.request({type:"call_service",domain:we,service:"add_list_to_basket",service_data:{config_entry_id:this.entryId,list_id:t},return_response:!0})).response}async emptyBasket(){await this.callService(we,"empty_basket",{config_entry_id:this.entryId})}priceHistory(t,e=90){return this.send("jumbo/price_history",{sku:t,days:e})}async promotions(){return(await this.send("jumbo/promotions",{})).promotions}subscribeOrders(t){return this.subscribe(t,{type:"jumbo/orders/subscribe",entry_id:this.entryId})}shoppingListEntityId(){let{entities:t={},devices:e={}}=this.getHass();return Object.values(t).find(i=>i.platform===we&&i.translation_key==="shopping_list"&&!!i.device_id&&e[i.device_id]?.config_entries.includes(this.entryId))?.entity_id}subscribeTodoItems(t,e){return this.subscribe(i=>e(i.items),{type:"todo/item/subscribe",entity_id:t})}async addTodoItem(t,e){await this.callService("todo","add_item",{item:e},t)}async setTodoItemDone(t,e,i){await this.callService("todo","update_item",{item:e,status:i?"completed":"needs_action"},t)}async removeTodoItem(t,e){await this.callService("todo","remove_item",{item:e},t)}async addMissingToBasket(){return(await this.request({type:"call_service",domain:we,service:"add_missing_to_basket",service_data:{config_entry_id:this.entryId,include_substituted:!1},return_response:!0})).response}async subscribeBasket(t){try{return await this.getHass().connection.subscribeMessage(t,{type:"jumbo/basket/subscribe",entry_id:this.entryId},{resubscribe:!1})}catch(e){throw k(e)}}onConnectionReady(t){let e=this.getHass().connection;return e.addEventListener("ready",t),()=>e.removeEventListener("ready",t)}async subscribe(t,e){try{return await this.getHass().connection.subscribeMessage(t,e)}catch(i){throw k(i)}}async callService(t,e,i,r){await this.request({type:"call_service",domain:t,service:e,service_data:i,...r?{target:{entity_id:r}}:{}})}send(t,e){return this.request({type:t,entry_id:this.entryId,...e})}async request(t){try{return await this.getHass().connection.sendMessagePromise(t)}catch(e){throw k(e)}}};var Ee={products:[],total:0,loading:!1,loadingMore:!1,loaded:!1,error:void 0,hasMore:!1},G=class{constructor(t,e=24){this.onChange=t;this.pageSize=e;this.state=Ee;this.token=0}reset(){this.token++,this.fetchPage=void 0,this.update(Ee)}async load(t){this.fetchPage=t;let e=++this.token;this.update({...Ee,loading:!0});try{let i=await t(0,this.pageSize);e===this.token&&this.update({...Ee,loaded:!0,...this.merge([],i)})}catch(i){e===this.token&&this.update({...Ee,error:k(i)})}}async reload(){this.fetchPage&&await this.load(this.fetchPage)}async loadMore(){let{state:t,fetchPage:e}=this;if(!e||!t.hasMore||t.loading||t.loadingMore)return;let i=this.token;this.update({...t,loadingMore:!0,error:void 0});try{let r=await e(t.products.length,this.pageSize);i===this.token&&this.update({...t,loadingMore:!1,...this.merge(t.products,r)})}catch(r){i===this.token&&this.update({...t,loadingMore:!1,error:k(r)})}}merge(t,e){let i=new Set(t.map(n=>n.sku)),r=e.products.filter(n=>!i.has(n.sku));return{products:[...t,...r],total:e.total,hasMore:e.products.length>0&&t.length+e.products.length<e.total}}update(t){this.state=t,this.onChange()}};var W=class extends b{constructor(){super(...arguments);this.quantity=0;this.open=e=>{_e(e,this.product.sku,this.product)}}render(){let{product:e,i18n:i}=this,r=e.available===!1;return a`<article class=${r?"unavailable":""} aria-label=${e.title}>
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
        ${$e(e)?a`<span class="badge">${i.localize("product.promo")}</span>`:c}
        ${r&&this.quantity<=0?c:a`<jumbo-quantity-stepper
                .sku=${e.sku}
                .label=${e.title}
                .quantity=${this.quantity}
                .spec=${e.quantity}
                .disabled=${r}
                .removeIcon=${!0}
                .i18n=${i}
              ></jumbo-quantity-stepper>`}
      </div>
      <div class="info">
        <h3 class="title">
          <button
            type="button"
            class="open"
            title=${i.localize("product.details",{title:e.title})}
            @click=${this.open}
          >
            ${e.title}
          </button>
        </h3>
        ${e.subtitle?a`<p class="subtitle">${e.subtitle}</p>`:c}
        <p class="prices">${ce(e,i)}</p>
        ${r?a`<p class="unavailable-label">${i.localize("product.unavailable")}</p>`:a`<p class="unit">${pe(e,i)}</p>`}
      </div>
    </article>`}};W.styles=[$,y`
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
    `],l([u({attribute:!1})],W.prototype,"product",2),l([u({type:Number})],W.prototype,"quantity",2),l([u({attribute:!1})],W.prototype,"i18n",2),W=l([_("jumbo-product-tile")],W);var wi=Array.from({length:8},(s,t)=>t),Y=class extends b{constructor(){super(...arguments);this.quantities=new Map}render(){let{state:e,i18n:i}=this;return e.loading?a`<div
        class="grid"
        aria-busy="true"
        aria-label=${i.localize("products.loading")}
      >
        ${wi.map(()=>a`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`)}
      </div>`:a`<ul class="grid">
        ${ae(e.products,r=>r.sku,r=>a`<li>
              <jumbo-product-tile
                .product=${r}
                .quantity=${this.quantities.get(r.sku)??0}
                .i18n=${i}
              ></jumbo-product-tile>
            </li>`)}
      </ul>
      ${e.products.length>0&&(e.hasMore||e.loadingMore)?a`<div class="more">
              <span class="shown"
                >${i.localize("products.shown",{shown:e.products.length,total:e.total})}</span
              >
              <button
                class="button"
                type="button"
                ?disabled=${e.loadingMore}
                @click=${this.loadMore}
              >
                ${i.localize(e.loadingMore?"products.loading":"products.load_more")}
              </button>
            </div>`:c}`}loadMore(){this.dispatchEvent(new CustomEvent("jumbo-load-more",{bubbles:!0,composed:!0}))}};Y.styles=[$,y`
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
    `],l([u({attribute:!1})],Y.prototype,"state",2),l([u({attribute:!1})],Y.prototype,"quantities",2),l([u({attribute:!1})],Y.prototype,"i18n",2),Y=l([_("jumbo-product-grid")],Y);var F=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new G(()=>this.requestUpdate());this.started=!1}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.loader.load((i,r)=>this.api.earlierBought(i,r)))}render(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?T(e,i.error,()=>{this.loader.reload()}):i.loaded&&i.products.length===0?A({icon:"earlier",title:e("earlier.empty_title"),text:e("earlier.empty_text")}):a`<jumbo-product-grid
      .state=${i}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${()=>{this.loader.loadMore()}}
    ></jumbo-product-grid>`}};F.styles=[$,y`
      :host {
        display: block;
      }
    `],l([u({attribute:!1})],F.prototype,"api",2),l([u({attribute:!1})],F.prototype,"quantities",2),l([u({attribute:!1})],F.prototype,"i18n",2),l([u({type:Boolean})],F.prototype,"active",2),F=l([_("jumbo-earlier-view")],F);var Ei=[0,1,2],S=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.adding=!1;this.loader=new G(()=>this.requestUpdate());this.started=!1;this.token=0;this.addToken=0}willUpdate(e){e.has("api")&&(this.started=!1,this.selected=void 0),this.active&&!this.started&&(this.started=!0,this.loadLists())}render(){return this.selected?this.renderList(this.selected):this.renderLists()}renderLists(){let{localize:e}=this.i18n;return this.error?T(e,this.error,()=>{this.loadLists()}):this.lists?this.lists.length===0?A({icon:"lists",title:e("lists.empty_title"),text:e("lists.empty_text")}):a`<ul class="lists">
      ${this.lists.map(i=>a`<li>
            <button type="button" class="list" @click=${()=>this.select(i)}>
              <span class="list-icon">${f("lists")}</span>
              <span class="list-text">
                <span class="list-title">${i.title}</span>
                ${i.product_count===null?c:a`<span class="list-count"
                        >${e("lists.count",{count:i.product_count})}</span
                      >`}
              </span>
              ${f("chevron")}
            </button>
          </li>`)}
    </ul>`:a`<div class="lists" aria-busy="true" aria-label=${e("products.loading")}>
        ${Ei.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderList(e){let{localize:i}=this.i18n,r=this.loader.state;return a`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${i("lists.back")}
          title=${i("lists.back")}
          @click=${this.back}
        >
          ${f("back")}
        </button>
        <h2>${e.title}</h2>
        ${r.products.length>0?a`<button
                type="button"
                class="button add-all"
                ?disabled=${this.adding}
                @click=${()=>{this.addAll(e)}}
              >
                ${f("basket")} ${i(this.adding?"lists.adding":"lists.add_all")}
              </button>`:c}
      </div>
      ${this.feedback?a`<p
              class="feedback ${this.feedback.error?"error":""}"
              role=${this.feedback.error?"alert":"status"}
            >
              ${f(this.feedback.error?"alert":"check")}
              <span>${this.feedback.text}</span>
            </p>`:c}
      ${r.error&&r.products.length===0?T(i,r.error,()=>{this.loader.reload()}):r.loaded&&r.products.length===0?A({icon:"lists",title:i("lists.list_empty_title"),text:i("lists.list_empty_text")}):a`<jumbo-product-grid
                .state=${r}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${()=>{this.loader.loadMore()}}
              ></jumbo-product-grid>`}`}async loadLists(){let e=++this.token;this.error=void 0,this.lists=void 0;try{let i=await this.api.lists();e===this.token&&(this.lists=i)}catch(i){e===this.token&&(this.error=k(i))}}async addAll(e){let{localize:i}=this.i18n,r=++this.addToken;this.adding=!0,this.feedback=void 0;try{let o=await this.api.addListToBasket(e.id);if(r!==this.addToken)return;let n=o.added.reduce((d,h)=>d+h.quantity,0),p=o.skipped.length;this.feedback={error:!1,text:[i("lists.added",{count:n}),...p>0?[i("lists.skipped",{count:p})]:[]].join(" ")}}catch(o){if(r!==this.addToken)return;let n=k(o);this.feedback={error:!0,text:n.kind==="unknown"?i("lists.add_failed"):z(i,n)}}finally{r===this.addToken&&(this.adding=!1)}}select(e){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=e,this.loader.load((i,r)=>this.api.list(e.id,i,r)),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}back(){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=void 0,this.loader.reset()}};S.styles=[$,y`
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
    `],l([u({attribute:!1})],S.prototype,"api",2),l([u({attribute:!1})],S.prototype,"quantities",2),l([u({attribute:!1})],S.prototype,"i18n",2),l([u({type:Boolean})],S.prototype,"active",2),l([g()],S.prototype,"lists",2),l([g()],S.prototype,"error",2),l([g()],S.prototype,"selected",2),l([g()],S.prototype,"adding",2),l([g()],S.prototype,"feedback",2),S=l([_("jumbo-lists-view")],S);var qt=new Set(["open","processing","out_for_delivery","ready_for_collection"]),Ai=[0,1],H=class extends b{constructor(){super(...arguments);this.active=!1;this.addingMissing=!1;this.subscribed=!1;this.token=0;this.retry=()=>{this.stop(),this.error=void 0,this.requestUpdate()}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.stop(),this.orders=void 0),this.active&&this.isConnected&&!this.subscribed&&this.subscribe()}render(){let{localize:e}=this.i18n;if(this.error)return T(e,this.error,this.retry);if(!this.orders)return a`<div class="orders" aria-busy="true" aria-label=${e("products.loading")}>
        ${Ai.map(()=>a`<div class="skeleton order-skeleton" aria-hidden="true"></div>`)}
      </div>`;if(this.orders.length===0)return A({icon:"orders",title:e("orders.empty_title"),text:e("orders.empty_text")});let i=this.orders.filter(o=>qt.has(o.stage)),r=this.orders.filter(o=>!qt.has(o.stage));return a`${this.renderSection("orders.current",i)}
    ${this.renderSection("orders.recent",r)}`}renderSection(e,i){return i.length===0?c:a`<section>
      <h2>${this.i18n.localize(e)}</h2>
      <ul class="orders">
        ${i.map(r=>a`<li>${this.renderOrder(r)}</li>`)}
      </ul>
    </section>`}renderOrder(e){let{localize:i,language:r}=this.i18n,o=V(e.start),n=V(e.end),p=V(e.cutoff),d=B(e.total),h=e.delivery_type==="collection",v=e.stage??"unknown";return a`<article class="order" aria-label=${i("orders.number",{id:e.id})}>
      <header>
        <span class="kind">
          ${f(h?"store":"truck")}
          ${i(h?"orders.collection":"orders.home_delivery")}
        </span>
        <span class="stage stage-${v}">${i(`stage.${v}`)}</span>
      </header>
      ${o?a`<p class="slot">${jt(o,n,r)}</p>`:c}
      ${this.renderEta(e)}
      ${e.stage==="open"&&p&&p.getTime()>Date.now()?a`<p class="cutoff">
              ${f("clock")}
              <span
                >${i("orders.change_until",{time:Pt(p,r)})}</span
              >
            </p>`:c}
      ${e.missing?this.renderMissing(e.missing):c}
      <footer>
        <span class="number">${i("orders.number",{id:e.id})}</span>
        ${d===void 0?c:a`<span class="total"
                >${i("orders.total")}
                <strong>${R(d,r,e.currency??"EUR")}</strong></span
              >`}
      </footer>
    </article>`}renderMissing(e){let{localize:i,language:r}=this.i18n,{missing_products:o,substituted_products:n}=e;if(o.length===0&&n.length===0)return c;let p=h=>{let v=h.title??h.sku;return h.unit===null||h.unit==="pieces"?`${xe(h.quantity,r)}× ${v}`:v},d=this.missingFeedback;return a`<div class="missing">
      ${o.length>0?a`<h3>${i("orders.missing")}</h3>
              <ul>
                ${o.map(h=>a`<li>${p(h)}</li>`)}
              </ul>`:c}
      ${n.length>0?a`<h3>${i("orders.substituted")}</h3>
              <ul>
                ${n.map(h=>a`<li>
                      ${i("orders.substituted_by",{product:p(h),replacements:h.substituted_by.map(p).join(", ")})}
                    </li>`)}
              </ul>`:c}
      ${o.length>0?a`<button
              type="button"
              class="button add-missing"
              ?disabled=${this.addingMissing}
              @click=${()=>{this.addMissing()}}
            >
              ${f("basket")}
              ${i(this.addingMissing?"orders.adding_missing":"orders.add_missing")}
            </button>`:c}
      ${d?a`<p
              class="feedback ${d.error?"error":""}"
              role=${d.error?"alert":"status"}
            >
              ${d.text}
            </p>`:c}
    </div>`}async addMissing(){let{localize:e}=this.i18n;this.addingMissing=!0,this.missingFeedback=void 0;try{let r=(await this.api.addMissingToBasket()).added.reduce((o,n)=>o+n.quantity,0);this.missingFeedback={error:!1,text:e("orders.added_missing",{count:r})}}catch(i){let r=k(i);this.missingFeedback={error:!0,text:r.kind==="unknown"?e("orders.add_missing_failed"):z(e,r)}}finally{this.addingMissing=!1}}renderEta(e){let{localize:i,language:r}=this.i18n,o=e.eta;if(!o)return c;let n=V(o.start),p=V(o.end),d=[];return n&&p&&d.push(i("orders.eta",{start:le(n,r),end:le(p,r)})),o.stops_ahead!==null&&d.push(i("orders.stops_ahead",{count:o.stops_ahead})),d.length===0?c:a`<p class="eta">${f("truck")}<span>${d.join(" · ")}</span></p>`}async subscribe(){let e=++this.token;this.subscribed=!0,this.error=void 0;try{let i=await this.api.subscribeOrders(r=>{e===this.token&&(this.orders=r.orders)});e===this.token?this.unsubscribe=i:i()}catch(i){e===this.token&&(this.error=k(i))}}stop(){this.token++,this.subscribed=!1;let e=this.unsubscribe;this.unsubscribe=void 0,e&&new Promise(i=>{i(e())}).catch(()=>{})}};H.styles=[$,y`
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
    `],l([u({attribute:!1})],H.prototype,"api",2),l([u({attribute:!1})],H.prototype,"i18n",2),l([u({type:Boolean})],H.prototype,"active",2),l([g()],H.prototype,"orders",2),l([g()],H.prototype,"error",2),l([g()],H.prototype,"addingMissing",2),l([g()],H.prototype,"missingFeedback",2),H=l([_("jumbo-orders-view")],H);var Ti=[0,1,2],q=class extends b{constructor(){super(...arguments);this.active=!1;this.started=!1;this.token=0}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.load())}render(){let{localize:e}=this.i18n;return this.error?T(e,this.error,()=>{this.load()}):this.promotions?this.promotions.length===0?A({icon:"tag",title:e("promotions.empty_title"),text:e("promotions.empty_text")}):a`<ul class="promotions">
      ${this.promotions.map(i=>a`<li>${this.renderPromotion(i)}</li>`)}
    </ul>`:a`<div
        class="promotions"
        aria-busy="true"
        aria-label=${e("products.loading")}
      >
        ${Ti.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderPromotion(e){let{localize:i,language:r}=this.i18n,o=V(e.start),n=V(e.end),p;return o&&n?p=i("promotions.valid",{start:de(o,r),end:de(n,r)}):n&&(p=i("promotions.valid_until",{end:de(n,r)})),a`<article class="promotion">
      <span class="promotion-icon">${f("tag")}</span>
      <div class="text">
        <h3>${e.title??e.id}</h3>
        ${e.description?a`<p>${e.description}</p>`:c}
        ${p?a`<p class="validity">${p}</p>`:c}
      </div>
    </article>`}async load(){let e=++this.token;this.error=void 0,this.promotions=void 0;try{let i=await this.api.promotions();e===this.token&&(this.promotions=i)}catch(i){e===this.token&&(this.error=k(i))}}};q.styles=[$,y`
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
    `],l([u({attribute:!1})],q.prototype,"api",2),l([u({attribute:!1})],q.prototype,"i18n",2),l([u({type:Boolean})],q.prototype,"active",2),l([g()],q.prototype,"promotions",2),l([g()],q.prototype,"error",2),q=l([_("jumbo-promotions-view")],q);var Si=250,Li=2,M=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.submitted="";this.suggestions=[];this.activeIndex=-1;this.open=!1;this.loader=new G(()=>this.requestUpdate());this.suggestToken=0}disconnectedCallback(){super.disconnectedCallback(),this.cancelSuggestions()}render(){let{localize:e}=this.i18n,i=this.open&&this.suggestions.length>0;return a`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${f("search")}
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
            aria-expanded=${i?"true":"false"}
            aria-activedescendant=${this.activeIndex>=0?`suggestion-${this.activeIndex}`:c}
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
                  ${f("close")}
                </button>`:c}
        </div>
        <ul
          id="suggestions"
          role="listbox"
          aria-label=${e("search.suggestions")}
          ?hidden=${!i}
        >
          ${this.suggestions.map((r,o)=>a`<li
                id="suggestion-${o}"
                role="option"
                aria-selected=${o===this.activeIndex?"true":"false"}
                @mousedown=${this.keepFocus}
                @click=${()=>this.search(r)}
              >
                ${f("search")}<span>${r}</span>
              </li>`)}
        </ul>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?T(e,i.error,()=>{this.loader.reload()}):this.submitted?i.loaded&&i.products.length===0?A({icon:"search",title:e("search.empty_title"),text:e("search.empty_text",{query:this.submitted})}):a`${i.loaded?a`<p class="count" role="status">
              ${e("search.results",{count:i.total})}
            </p>`:c}
      <jumbo-product-grid
        .state=${i}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${()=>{this.loader.loadMore()}}
      ></jumbo-product-grid>
      ${i.error?a`<p class="inline-error" role="alert">${e("error.unknown")}</p>`:c}`:A({icon:"search",title:e("search.start_title"),text:e("search.start_text")})}onSubmit(e){e.preventDefault(),this.search(this.suggestions[this.activeIndex]??this.query)}onInput(e){this.query=e.target.value,this.activeIndex=-1,this.cancelSuggestions();let i=this.query.trim();if(i.length<Li){this.suggestions=[];return}let r=this.suggestToken;this.timer=setTimeout(()=>{this.api.suggestions(i).then(o=>{r===this.suggestToken&&(this.suggestions=o,this.open=!0)},()=>{r===this.suggestToken&&(this.suggestions=[])})},Si)}onKeydown(e){let i=this.suggestions.length;if(e.key==="Escape"&&this.open)this.open=!1,this.activeIndex=-1,e.stopPropagation();else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&i>0){e.preventDefault(),this.open=!0;let r=e.key==="ArrowDown"?1:-1;this.activeIndex=(this.activeIndex+1+r+i+1)%(i+1)-1}}onFocus(){this.open=!0}onBlur(){this.open=!1,this.activeIndex=-1}keepFocus(e){e.preventDefault()}clear(){this.cancelSuggestions(),this.query="",this.submitted="",this.suggestions=[],this.activeIndex=-1,this.loader.reset(),this.renderRoot.querySelector("input")?.focus()}search(e){let i=e.trim();this.cancelSuggestions(),this.open=!1,this.activeIndex=-1,i&&(this.query=i,this.submitted=i,this.suggestions=[],this.loader.load((r,o)=>this.api.search(i,r,o)))}cancelSuggestions(){this.suggestToken++,clearTimeout(this.timer),this.timer=void 0}};M.styles=[$,y`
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
    `],l([u({attribute:!1})],M.prototype,"api",2),l([u({attribute:!1})],M.prototype,"quantities",2),l([u({attribute:!1})],M.prototype,"i18n",2),l([g()],M.prototype,"query",2),l([g()],M.prototype,"submitted",2),l([g()],M.prototype,"suggestions",2),l([g()],M.prototype,"activeIndex",2),l([g()],M.prototype,"open",2),M=l([_("jumbo-search-view")],M);var Nt=90,Ut=240,et=48,K=class extends b{constructor(){super(...arguments);this.sku="";this.token=0}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}render(){let e=this.history;if(!e||e.history.length===0)return c;let{localize:i,language:r}=this.i18n,o=d=>R(d,r),n=e.history.map(d=>d.effective),p=e.current?.effective??n[n.length-1];return a`<section>
      <h3>${i("price.title")}</h3>
      <p class="period">${i("price.days",{days:Nt})}</p>
      ${n.length>1?this.renderLine(n):c}
      <dl>
        ${p===void 0?c:a`<div>
                <dt>${i("price.now")}</dt>
                <dd>${o(p)}</dd>
              </div>`}
        ${e.lowest===null?c:a`<div>
                <dt>${i("price.lowest")}</dt>
                <dd class="lowest">${o(e.lowest)}</dd>
              </div>`}
        ${e.highest===null?c:a`<div>
                <dt>${i("price.highest")}</dt>
                <dd>${o(e.highest)}</dd>
              </div>`}
      </dl>
    </section>`}renderLine(e){let i=Math.min(...e),r=Math.max(...e)-i||1,o=Ut/(e.length-1),n=e.map((p,d)=>{let h=et-4-(p-i)/r*(et-8);return`${(d*o).toFixed(1)},${h.toFixed(1)}`}).join(" ");return a`<svg
      class="line"
      viewBox="0 0 ${Ut} ${et}"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      ${gt`<polyline points=${n}></polyline>`}
    </svg>`}async load(){let e=++this.token;if(this.history=void 0,!!this.sku)try{let i=await this.api.priceHistory(this.sku,Nt);e===this.token&&(this.history=i)}catch{}}};K.styles=[$,y`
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
    `],l([u({attribute:!1})],K.prototype,"api",2),l([u()],K.prototype,"sku",2),l([u({attribute:!1})],K.prototype,"i18n",2),l([g()],K.prototype,"history",2),K=l([_("jumbo-price-history")],K);var Ot=["A","B","C","D","E"],Ci=[{field:"description",label:"detail.description"},{field:"preparation",label:"detail.preparation"},{field:"storage",label:"detail.storage"},{field:"origin",label:"detail.origin"},{field:"safety_warning",label:"detail.safety_warning"}],P=class extends b{constructor(){super(...arguments);this.sku="";this.preview=null;this.quantity=0;this.loadToken=0;this.retry=()=>{this.load()};this.close=()=>{this.dispatchEvent(new CustomEvent("jumbo-close-product",{bubbles:!0,composed:!0}))}}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}firstUpdated(){this.closeButton?.focus()}async load(){let e=++this.loadToken;this.detail=void 0,this.error=void 0;try{let i=await this.api.product(this.sku);e===this.loadToken&&(this.detail=i)}catch(i){e===this.loadToken&&(this.error=k(i))}}render(){let{localize:e}=this.i18n,i=this.detail??this.preview;return a`<section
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
          ${f("back")}
        </button>
      </div>
      ${i?this.renderHero(i):c}
      ${this.error?T(e,this.error,this.retry):this.detail?this.renderDetails(this.detail):a`<div class="loading" aria-busy="true" aria-label=${e("products.loading")}>
                ${i?c:a`<div class="skeleton hero-skeleton"></div>`}
                <div class="skeleton line"></div>
                <div class="skeleton line short"></div>
                <div class="skeleton block"></div>
              </div>`}
    </section>`}renderHero(e){let{i18n:i}=this,r=e.available===!1;return a`<div class="hero">
      <div class="media">
        <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
        ${$e(e)?a`<span class="badge">${i.localize("product.promo")}</span>`:c}
      </div>
      <div class="summary">
        ${e.brand?a`<p class="brand">${e.brand}</p>`:c}
        <h2 id="detail-title">${e.title}</h2>
        ${e.subtitle?a`<p class="subtitle">${e.subtitle}</p>`:c}
        <p class="prices">${ce(e,i)} ${pe(e,i)}</p>
        ${r?a`<p class="unavailable">${i.localize("product.unavailable")}</p>`:c}
        ${this.detail?this.renderNutriScore(this.detail.nutri_score):c}
        ${r&&this.quantity<=0?c:a`<jumbo-quantity-stepper
                .sku=${e.sku}
                .label=${e.title}
                .quantity=${this.quantity}
                .spec=${e.quantity}
                .disabled=${r}
                .removeIcon=${!0}
                .i18n=${i}
              ></jumbo-quantity-stepper>`}
      </div>
    </div>`}renderNutriScore(e){return!e||!Ot.includes(e)?c:a`<div
      class="nutri-score"
      role="img"
      aria-label=${this.i18n.localize("detail.nutri_score",{score:e})}
    >
      ${Ot.map(i=>a`<span class="score-${i.toLowerCase()} ${i===e?"active":""}"
            >${i}</span
          >`)}
    </div>`}renderDetails(e){let{localize:i}=this.i18n,{contains:r,may_contain:o}=e.allergens,n=Ci.filter(({field:d})=>e[d]),p=r.length>0||o.length>0||e.ingredients.length>0||n.length;return a`<div class="details">
      <jumbo-price-history
        .api=${this.api}
        .sku=${e.sku}
        .i18n=${this.i18n}
      ></jumbo-price-history>
      ${r.length>0||o.length>0?a`<section class="allergens">
              <h3>${i("detail.allergens")}</h3>
              ${this.renderAllergens("contains",i("detail.contains"),r)}
              ${this.renderAllergens("may-contain",i("detail.may_contain"),o)}
            </section>`:c}
      ${e.ingredients.length>0?a`<section class="ingredients">
              <h3>${i("detail.ingredients")}</h3>
              <p>${e.ingredients.join(", ")}</p>
            </section>`:c}
      ${n.map(({field:d,label:h})=>a`<section class=${d.replace("_","-")}>
            <h3>${i(h)}</h3>
            <p>${e[d]}</p>
          </section>`)}
      ${p?c:a`<p class="no-details">${i("detail.no_details")}</p>`}
      <footer>
        ${e.ean?a`<span class="ean">${i("detail.barcode")}: ${e.ean}</span>`:c}
        ${e.link?.startsWith("https://")?a`<a class="button" href=${e.link} target="_blank" rel="noopener noreferrer"
                >${i("detail.view_on_jumbo")}</a
              >`:c}
      </footer>
    </div>`}renderAllergens(e,i,r){return r.length===0?c:a`<div class="allergen-group ${e}">
      <span class="allergen-label">${i}</span>
      <ul>
        ${r.map(o=>a`<li>${o}</li>`)}
      </ul>
    </div>`}onKeydown(e){e.key==="Escape"&&(e.stopPropagation(),this.close())}};P.styles=[$,y`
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
    `],l([u({attribute:!1})],P.prototype,"api",2),l([u()],P.prototype,"sku",2),l([u({attribute:!1})],P.prototype,"preview",2),l([u({type:Number})],P.prototype,"quantity",2),l([u({attribute:!1})],P.prototype,"i18n",2),l([g()],P.prototype,"detail",2),l([g()],P.prototype,"error",2),l([_t(".close")],P.prototype,"closeButton",2),P=l([_("jumbo-product-detail")],P);function Dt(s,t){return s.toast?a`<div class="toast" role="alert">
    <span>${s.toast}</span>
    <button
      type="button"
      aria-label=${t.localize("error.dismiss")}
      @click=${s.dismissToast}
    >
      ${f("close")}
    </button>
  </div>`:c}function Bt(s,t){let{api:e,detail:i}=s;return!e||!i?c:a`<div
    class="content"
    @jumbo-set-quantity=${s.onSetQuantity}
    @jumbo-close-product=${s.closeProduct}
  >
    <jumbo-product-detail
      .api=${e}
      .sku=${i.sku}
      .preview=${i.product}
      .quantity=${s.snapshot?.quantities.get(i.sku)??0}
      .i18n=${t}
    ></jumbo-product-detail>
  </div>`}var Vt=y`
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
`;var I=class extends b{constructor(){super(...arguments);this.active=!1;this.draft="";this.subscribed=!1;this.token=0}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.stop(),this.items=void 0),this.active&&this.isConnected&&!this.subscribed&&this.subscribe()}render(){let{localize:e}=this.i18n;return a`<section aria-labelledby="shopping-title">
      <h2 id="shopping-title">${f("shopping_list")} ${e("shopping.title")}</h2>
      ${this.entityId===void 0&&this.subscribed&&!this.error?a`<p class="note">${e("shopping.unavailable")}</p>`:this.renderList()}
    </section>`}renderList(){let{localize:e}=this.i18n,i=this.items;return a`<form class="add" @submit=${this.onAdd}>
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
              ${f("alert")}<span>${this.error}</span>
            </p>`:c}
      ${i===void 0?a`<div class="skeleton row" aria-hidden="true"></div>`:i.length===0?a`<p class="note">${e("shopping.empty")}</p>`:a`<ul class="items">
                ${ae(i,r=>r.uid,r=>this.renderItem(r))}
              </ul>`}`}renderItem(e){let{localize:i}=this.i18n,r=e.status==="completed";return a`<li class=${r?"done":""}>
      <button
        type="button"
        class="check"
        role="checkbox"
        aria-checked=${r?"true":"false"}
        @click=${()=>{this.change(()=>this.api.setTodoItemDone(this.entity,e.uid,!r))}}
      >
        ${f(r?"checkbox_marked":"checkbox")}
        <span class="summary">${e.summary}</span>
      </button>
      <button
        type="button"
        class="remove"
        aria-label=${i("shopping.remove",{item:e.summary})}
        title=${i("shopping.remove",{item:e.summary})}
        @click=${()=>{this.change(()=>this.api.removeTodoItem(this.entity,e.uid))}}
      >
        ${f("remove")}
      </button>
    </li>`}get entity(){return this.entityId??""}async onAdd(e){e.preventDefault();let i=this.draft.trim();!i||!this.entityId||await this.change(()=>this.api.addTodoItem(this.entity,i))&&(this.draft="")}async change(e){this.error=void 0;try{return await e(),!0}catch(i){let r=k(i),{localize:o}=this.i18n;return this.error=r.kind==="unknown"?o("shopping.change_failed"):z(o,r),!1}}async subscribe(){let e=++this.token;if(this.subscribed=!0,this.error=void 0,this.entityId=this.api.shoppingListEntityId(),this.entityId!==void 0)try{let i=await this.api.subscribeTodoItems(this.entityId,r=>{e===this.token&&(this.items=r)});e===this.token?this.unsubscribe=i:i()}catch(i){e===this.token&&(this.error=z(this.i18n.localize,k(i)))}}stop(){this.token++,this.subscribed=!1;let e=this.unsubscribe;this.unsubscribe=void 0,e&&new Promise(i=>{i(e())}).catch(()=>{})}};I.styles=[$,y`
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
    `],l([u({attribute:!1})],I.prototype,"api",2),l([u({attribute:!1})],I.prototype,"i18n",2),l([u({type:Boolean})],I.prototype,"active",2),l([g()],I.prototype,"entityId",2),l([g()],I.prototype,"items",2),l([g()],I.prototype,"error",2),l([g()],I.prototype,"draft",2),I=l([_("jumbo-shopping-list-view")],I);var Ft=5e3,Mi=6e4,Ne=class{constructor(t){this.api=t;this.wanted=new Map;this.inFlight=new Set;this.listeners=new Set;this.errorListeners=new Set;this.connectToken=0;this.retryDelay=Ft}get snapshot(){return this.cached??=this.buildSnapshot(),this.cached}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}onChangeFailed(t){return this.errorListeners.add(t),()=>this.errorListeners.delete(t)}async connect(){let t=++this.connectToken;clearTimeout(this.retryTimer),this.disconnectSubscription();try{this.readyCleanup??=this.api.onConnectionReady(()=>{this.connect()});let e=await this.api.subscribeBasket(i=>{t===this.connectToken&&(this.basket=i,this.error=void 0,this.notify())});t===this.connectToken?(this.unsubscribe=e,this.retryDelay=Ft):this.release(e)}catch(e){if(t!==this.connectToken)return;this.error=k(e),this.error.kind==="unavailable"&&(this.retryTimer=setTimeout(()=>{this.connect()},this.retryDelay),this.retryDelay=Math.min(this.retryDelay*2,Mi)),this.notify()}}disconnect(){this.connectToken++,clearTimeout(this.retryTimer),this.readyCleanup?.(),this.readyCleanup=void 0,this.disconnectSubscription()}quantityOf(t){return this.snapshot.quantities.get(t)??0}setQuantity(t,e){this.wanted.set(t,Math.max(e,0)),this.notify(),this.inFlight.has(t)||this.flush(t)}async flush(t){this.inFlight.add(t);try{for(;;){let e=this.wanted.get(t);if(e===void 0)return;let i;try{i=await this.api.setQuantity(t,e)}catch(r){this.wanted.delete(t),this.notify();let o=k(r);this.errorListeners.forEach(n=>n(o,t));return}if(this.basket=i,this.error=void 0,this.wanted.get(t)===e){this.wanted.delete(t),this.notify();return}this.notify()}}finally{this.inFlight.delete(t)}}disconnectSubscription(){let t=this.unsubscribe;this.unsubscribe=void 0,t&&this.release(t)}release(t){new Promise(e=>{e(t())}).catch(()=>{})}notify(){this.cached=void 0;let t=this.snapshot;this.listeners.forEach(e=>e(t))}buildSnapshot(){let t=new Map,e=[];for(let r of this.basket?.lines??[]){let o=this.wanted.get(r.sku)??r.quantity;o>0&&(t.set(r.sku,o),e.push(o===r.quantity?r:{...r,quantity:o}))}let i=0;for(let[r,o]of this.wanted)o>0&&!t.has(r)&&(t.set(r,o),i++);return{basket:this.basket,lines:e,quantities:t,lineCount:e.length+i,pending:this.wanted.size>0,error:this.error}}};var Pi=6e3,Ue=class{constructor(t,e){this.host=t;this.localize=e;this.storeCleanup=[];this.token=0;this.onSetQuantity=t=>{this.store?.setQuantity(t.detail.sku,t.detail.quantity)};this.onOpenProduct=t=>{let[e]=t.composedPath();this.detailOpener=e instanceof HTMLElement?e:void 0,this.detail=t.detail,this.host.requestUpdate()};this.closeProduct=()=>{this.detail=void 0;let t=this.detailOpener;this.detailOpener=void 0,this.host.requestUpdate(),this.host.updateComplete.then(()=>t?.focus())};this.dismissToast=()=>{clearTimeout(this.toastTimer),this.toast=void 0,this.host.requestUpdate()};t.addController(this)}hostDisconnected(){this.stop(),clearTimeout(this.toastTimer)}async start(t){let e=++this.token,i=this.host.hass;if(!i)return;this.teardownStore(),this.setupError=void 0,this.api=void 0,this.snapshot=void 0,this.detail=void 0,this.host.requestUpdate();let r;try{r=t||await zt(i)}catch(p){e===this.token&&(this.setupError=k(p),this.host.requestUpdate());return}if(e!==this.token)return;let o=new qe(()=>{if(!this.host.hass)throw new C("unavailable");return this.host.hass},r),n=new Ne(o);this.storeCleanup=[n.subscribe(p=>{this.snapshot=p,this.host.requestUpdate()}),n.onChangeFailed(p=>{this.showError(this.localize()("error.change_failed"),p)})],this.store=n,this.api=o,this.snapshot=n.snapshot,this.host.requestUpdate(),await n.connect()}stop(){this.token++,this.teardownStore()}showError(t,e){let i=e.kind==="unknown"?"":` ${z(this.localize(),e)}`;this.toast=`${t}${i}`,clearTimeout(this.toastTimer),this.toastTimer=setTimeout(this.dismissToast,Pi),this.host.requestUpdate()}teardownStore(){this.storeCleanup.forEach(t=>t()),this.storeCleanup=[],this.store?.disconnect(),this.store=void 0}};var Kt={"card.name":"Jumbo","card.description":"Search products and manage your Jumbo basket.","tab.search":"Search","tab.basket":"Basket","tab.earlier":"Previously bought","tab.lists":"Lists","tab.basket_count":"{count} in basket","search.label":"Search products","search.placeholder":"What are you looking for?","search.submit":"Search","search.clear":"Clear search","search.suggestions":"Suggestions","search.start_title":"Find your groceries","search.start_text":"Search for a product to add it to your basket.","search.empty_title":"Nothing found","search.empty_text":'No products match "{query}".',"search.results":"{count} results","products.load_more":"Load more","products.loading":"Loading…","products.shown":"{shown} of {total}","product.add":"Add {title} to basket","product.increase":"One more of {title}","product.decrease":"One less of {title}","product.remove":"Remove {title} from basket","product.quantity":"Quantity of {title}: {quantity}","product.unavailable":"Unavailable","product.promo":"Offer","product.unknown":"Unknown product","product.old_price":"Was {price}","product.price_now":"Now {price}","product.details":"Details of {title}","detail.close":"Close details","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergens","detail.contains":"Contains","detail.may_contain":"May contain","detail.ingredients":"Ingredients","detail.description":"Description","detail.storage":"Storage","detail.preparation":"Preparation and use","detail.origin":"Origin","detail.safety_warning":"Safety warning","detail.barcode":"Barcode","detail.view_on_jumbo":"View on jumbo.com","detail.no_details":"Jumbo has no further details for this product.","price.title":"Price history","price.days":"Last {days} days","price.now":"Now","price.lowest":"Lowest","price.highest":"Highest","basket.empty_title":"Your basket is empty","basket.empty_text":"Add products from Search, Previously bought or your lists.","basket.lines":"Products in your basket","basket.item_total":"Products","basket.discount":"Discount","basket.total":"Total","basket.minimum_title":"Home delivery","basket.minimum_reached":"Minimum order amount of {amount} reached","basket.minimum_remaining":"{remaining} more for the minimum of {amount}","basket.updating":"Updating…","earlier.empty_title":"Nothing bought yet","earlier.empty_text":"Products you bought before show up here.","lists.empty_title":"No lists","lists.empty_text":"Lists you make in the Jumbo app show up here.","lists.back":"All lists","lists.count":"{count} products","lists.list_empty_title":"This list is empty","lists.list_empty_text":"Add products to this list in the Jumbo app.","lists.add_all":"Add all to basket","lists.adding":"Adding…","lists.added":"Added {count} products to your basket.","lists.skipped":"{count} unavailable products were skipped.","lists.add_failed":"The list could not be added to the basket.","error.title":"Something went wrong","error.retry":"Try again","error.dismiss":"Dismiss","error.not_set_up_title":"Jumbo is not set up","error.not_set_up":"Add the Jumbo integration in Settings > Devices & services first.","error.not_loaded_title":"Jumbo is not loaded","error.not_loaded":"The Jumbo integration is not loaded. Check it in Settings > Devices & services.","error.multiple_entries_title":"Choose an account","error.multiple_entries":"There is more than one Jumbo account. Pick one in the card settings.","error.not_found":"The Jumbo account of this card no longer exists. Pick one in the card settings.","error.auth_failed":"Jumbo needs you to log in again. Open the integration to reauthenticate.","error.unavailable":"Jumbo cannot be reached right now.","error.invalid":"Jumbo refused the request.","error.product_not_found":"Jumbo does not know this product.","error.action_failed":"The action failed.","error.unknown":"An unexpected error occurred.","error.change_failed":"The basket could not be changed.","editor.entry":"Jumbo account","editor.entry_helper":"Leave empty to use the only Jumbo account.","panel.title":"Jumbo","panel.account":"Jumbo account","panel.sections":"Jumbo sections","panel.tab.shop":"Shop","panel.tab.orders":"Orders","panel.tab.promotions":"Offers","basket.empty_basket":"Empty basket","basket.empty_confirm":"Remove all {count} products from your basket?","basket.empty_cancel":"Cancel","basket.emptying":"Emptying…","basket.empty_failed":"The basket could not be emptied.","orders.current":"Current orders","orders.recent":"Recent orders","orders.empty_title":"No orders","orders.empty_text":"Orders you place in the Jumbo app show up here.","orders.home_delivery":"Delivery","orders.collection":"Pickup","orders.number":"Order {id}","orders.total":"Total","orders.change_until":"Change until {time}","orders.eta":"Expected between {start} and {end}","orders.stops_ahead":"{count} stops before yours","orders.missing":"Not delivered","orders.substituted":"Replaced","orders.substituted_by":"{product} by {replacements}","orders.add_missing":"Add missing to basket","orders.adding_missing":"Adding…","orders.added_missing":"Added {count} products to your basket.","orders.add_missing_failed":"The missing products could not be added.","stage.open":"Open","stage.processing":"Being prepared","stage.out_for_delivery":"Out for delivery","stage.ready_for_collection":"Ready for collection","stage.delivered":"Delivered","stage.collected":"Collected","stage.cancelled":"Cancelled","stage.not_delivered":"Not delivered","stage.not_collected":"Not collected","stage.unknown":"Unknown","shopping.title":"Shopping list","shopping.add_label":"Add to the shopping list","shopping.add_placeholder":"Add an item","shopping.add":"Add","shopping.empty":"Your shopping list is empty.","shopping.unavailable":"The shopping list entity is disabled. Enable it to use the shopping list here.","shopping.remove":"Remove {item}","shopping.change_failed":"The shopping list could not be changed.","lists.product_lists":"Product lists","promotions.empty_title":"No personal offers","promotions.empty_text":"Personal offers from Jumbo show up here.","promotions.valid":"Valid from {start} to {end}","promotions.valid_until":"Valid until {end}"},ji={"card.name":"Jumbo","card.description":"Zoek producten en beheer je Jumbo-winkelmandje.","tab.search":"Zoeken","tab.basket":"Mandje","tab.earlier":"Eerder gekocht","tab.lists":"Lijstjes","tab.basket_count":"{count} in mandje","search.label":"Producten zoeken","search.placeholder":"Waar ben je naar op zoek?","search.submit":"Zoeken","search.clear":"Zoekopdracht wissen","search.suggestions":"Suggesties","search.start_title":"Vind je boodschappen","search.start_text":"Zoek een product om het aan je mandje toe te voegen.","search.empty_title":"Niets gevonden","search.empty_text":'Geen producten gevonden voor "{query}".',"search.results":"{count} resultaten","products.load_more":"Meer laden","products.loading":"Laden…","products.shown":"{shown} van {total}","product.add":"{title} aan mandje toevoegen","product.increase":"Eén {title} erbij","product.decrease":"Eén {title} minder","product.remove":"{title} uit mandje verwijderen","product.quantity":"Aantal {title}: {quantity}","product.unavailable":"Niet beschikbaar","product.promo":"Aanbieding","product.unknown":"Onbekend product","product.old_price":"Was {price}","product.price_now":"Nu {price}","product.details":"Details van {title}","detail.close":"Details sluiten","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergenen","detail.contains":"Bevat","detail.may_contain":"Kan bevatten","detail.ingredients":"Ingrediënten","detail.description":"Omschrijving","detail.storage":"Bewaren","detail.preparation":"Bereiding en gebruik","detail.origin":"Herkomst","detail.safety_warning":"Veiligheidswaarschuwing","detail.barcode":"Barcode","detail.view_on_jumbo":"Bekijk op jumbo.com","detail.no_details":"Jumbo heeft geen verdere details over dit product.","price.title":"Prijsverloop","price.days":"Laatste {days} dagen","price.now":"Nu","price.lowest":"Laagst","price.highest":"Hoogst","basket.empty_title":"Je mandje is leeg","basket.empty_text":"Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.","basket.lines":"Producten in je mandje","basket.item_total":"Producten","basket.discount":"Korting","basket.total":"Totaal","basket.minimum_title":"Thuisbezorging","basket.minimum_reached":"Minimaal bestelbedrag van {amount} bereikt","basket.minimum_remaining":"Nog {remaining} tot het minimum van {amount}","basket.updating":"Bijwerken…","earlier.empty_title":"Nog niets gekocht","earlier.empty_text":"Producten die je eerder kocht, verschijnen hier.","lists.empty_title":"Geen lijstjes","lists.empty_text":"Lijstjes die je in de Jumbo-app maakt, verschijnen hier.","lists.back":"Alle lijstjes","lists.count":"{count} producten","lists.list_empty_title":"Dit lijstje is leeg","lists.list_empty_text":"Voeg in de Jumbo-app producten toe aan dit lijstje.","lists.add_all":"Alles in mandje","lists.adding":"Toevoegen…","lists.added":"{count} producten aan je mandje toegevoegd.","lists.skipped":"{count} niet-beschikbare producten overgeslagen.","lists.add_failed":"Het lijstje kon niet aan je mandje worden toegevoegd.","error.title":"Er ging iets mis","error.retry":"Opnieuw proberen","error.dismiss":"Sluiten","error.not_set_up_title":"Jumbo is niet ingesteld","error.not_set_up":"Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.","error.not_loaded_title":"Jumbo is niet geladen","error.not_loaded":"De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.","error.multiple_entries_title":"Kies een account","error.multiple_entries":"Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.","error.not_found":"Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.","error.auth_failed":"Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.","error.unavailable":"Jumbo is nu niet bereikbaar.","error.invalid":"Jumbo heeft het verzoek geweigerd.","error.product_not_found":"Jumbo kent dit product niet.","error.action_failed":"De actie is mislukt.","error.unknown":"Er is een onverwachte fout opgetreden.","error.change_failed":"Het mandje kon niet worden aangepast.","editor.entry":"Jumbo-account","editor.entry_helper":"Laat leeg om het enige Jumbo-account te gebruiken.","panel.title":"Jumbo","panel.account":"Jumbo-account","panel.sections":"Jumbo-onderdelen","panel.tab.shop":"Winkelen","panel.tab.orders":"Bestellingen","panel.tab.promotions":"Aanbiedingen","basket.empty_basket":"Mandje legen","basket.empty_confirm":"Alle {count} producten uit je mandje verwijderen?","basket.empty_cancel":"Annuleren","basket.emptying":"Legen…","basket.empty_failed":"Het mandje kon niet worden geleegd.","orders.current":"Lopende bestellingen","orders.recent":"Recente bestellingen","orders.empty_title":"Geen bestellingen","orders.empty_text":"Bestellingen die je in de Jumbo-app plaatst, verschijnen hier.","orders.home_delivery":"Bezorging","orders.collection":"Ophalen","orders.number":"Bestelling {id}","orders.total":"Totaal","orders.change_until":"Wijzigen kan tot {time}","orders.eta":"Verwacht tussen {start} en {end}","orders.stops_ahead":"Nog {count} stops voor jou","orders.missing":"Niet geleverd","orders.substituted":"Vervangen","orders.substituted_by":"{product} door {replacements}","orders.add_missing":"Ontbrekende in mandje","orders.adding_missing":"Toevoegen…","orders.added_missing":"{count} producten aan je mandje toegevoegd.","orders.add_missing_failed":"De ontbrekende producten konden niet worden toegevoegd.","stage.open":"Open","stage.processing":"In behandeling","stage.out_for_delivery":"Onderweg","stage.ready_for_collection":"Klaar voor ophalen","stage.delivered":"Bezorgd","stage.collected":"Opgehaald","stage.cancelled":"Geannuleerd","stage.not_delivered":"Niet bezorgd","stage.not_collected":"Niet opgehaald","stage.unknown":"Onbekend","shopping.title":"Boodschappenlijstje","shopping.add_label":"Aan het boodschappenlijstje toevoegen","shopping.add_placeholder":"Iets toevoegen","shopping.add":"Toevoegen","shopping.empty":"Je boodschappenlijstje is leeg.","shopping.unavailable":"De entiteit van het boodschappenlijstje is uitgeschakeld. Schakel deze in om het lijstje hier te gebruiken.","shopping.remove":"{item} verwijderen","shopping.change_failed":"Het boodschappenlijstje kon niet worden aangepast.","lists.product_lists":"Productlijstjes","promotions.empty_title":"Geen persoonlijke aanbiedingen","promotions.empty_text":"Persoonlijke aanbiedingen van Jumbo verschijnen hier.","promotions.valid":"Geldig van {start} tot {end}","promotions.valid_until":"Geldig tot {end}"},Hi={en:Kt,nl:ji};function Zt(s){return s?.locale?.language??s?.language??"en"}function Qt(s){let t=s.toLowerCase().split(/[-_]/)[0]??"en",e=Hi[t]??Kt;return(i,r)=>{let o=e[i];return r?o.replace(/\{(\w+)\}/g,(n,p)=>p in r?String(r[p]):n):o}}var Wt=[{id:"shop",icon:"search",label:"panel.tab.shop"},{id:"earlier",icon:"earlier",label:"tab.earlier"},{id:"basket",icon:"basket",label:"tab.basket"},{id:"orders",icon:"orders",label:"panel.tab.orders"},{id:"lists",icon:"lists",label:"tab.lists"},{id:"promotions",icon:"tag",label:"panel.tab.promotions"}],Gt="/jumbo",Yt="jumbo-panel-entry";function Ii(s){let t=s?.split("/")[1];return Wt.find(e=>e.id===t)?.id??"shop"}var L=class extends b{constructor(){super(...arguments);this.narrow=!1;this.localTab="shop";this.confirmEmpty=!1;this.emptying=!1;this.session=new Ue(this,()=>this.i18n.localize);this.needsEntries=!0;this.retry=()=>{this.entriesError?(this.needsEntries=!0,this.entriesError=void 0):this.startedEntry=void 0,this.requestUpdate()};this.askEmpty=()=>{this.confirmEmpty=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".basket-actions .cancel")?.focus())};this.cancelEmpty=()=>{this.confirmEmpty=!1}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&(this.startedEntry=void 0,this.requestUpdate())}willUpdate(e){this.hass&&(this.needsEntries&&(this.needsEntries=!1,this.loadEntries()),this.entryId&&this.entryId!==this.startedEntry&&(this.startedEntry=this.entryId,this.confirmEmpty=!1,this.session.start(this.entryId)),e.has("route")&&(this.confirmEmpty=!1))}updated(e){(e.has("route")||e.has("localTab"))&&this.renderRoot.querySelector('.tab[aria-current="page"]')?.scrollIntoView({block:"nearest",inline:"nearest"})}get i18n(){let e=Zt(this.hass);return this.i18nCache?.language!==e&&(this.i18nCache={language:e,localize:Qt(e)}),this.i18nCache}get tab(){return this.route?Ii(this.route.path):this.localTab}render(){if(!this.hass)return a``;let e=this.i18n,{session:i}=this,r=this.entriesError??i.setupError??i.snapshot?.error;return a`<div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <h1>${e.localize("panel.title")}</h1>
        ${this.renderEntryPicker(e)}
      </div>
      ${r?c:this.renderTabs(e)}
      <div class="page">
        <div class="surface">
          ${r?T(e.localize,r,this.retry):a`${this.renderViews(e)} ${Bt(i,e)}`}
          ${Dt(i,e)}
        </div>
      </div>`}renderEntryPicker(e){let i=this.entries;return!i||i.length<2?c:a`<select
      class="entry"
      aria-label=${e.localize("panel.account")}
      .value=${this.entryId??""}
      @change=${this.onEntryChange}
    >
      ${i.map(r=>a`<option value=${r.entry_id} ?selected=${r.entry_id===this.entryId}>
            ${r.title}
          </option>`)}
    </select>`}renderTabs(e){let i=this.session.snapshot?.lineCount??0,r=this.route?.prefix??Gt;return a`<nav class="tabs" aria-label=${e.localize("panel.sections")}>
      ${Wt.map(o=>{let n=o.id===this.tab,p=o.id==="basket"&&i>0;return a`<a
          href="${r}/${o.id}"
          class="tab"
          id="tab-${o.id}"
          aria-current=${n?"page":"false"}
          @click=${d=>this.onTabClick(d,o.id)}
        >
          <span class="tab-icon ${p?"has-badge":""}">
            ${f(o.icon)}
            ${p?a`<span class="badge" aria-hidden="true">${i>99?"99+":i}</span>`:c}
          </span>
          <span class="tab-label">${e.localize(o.label)}</span>
          ${p?a`<span class="sr-only">${e.localize("tab.basket_count",{count:i})}</span>`:c}
        </a>`})}
    </nav>`}renderViews(e){let{session:i,tab:r}=this,{api:o,snapshot:n,detail:p}=i;if(!o||!n)return a`<div class="starting" aria-busy="true">
        <div class="skeleton bar"></div>
        <div class="skeleton block"></div>
      </div>`;let d=n.quantities;return a`<div
      class="content"
      ?hidden=${p!==void 0}
      @jumbo-set-quantity=${i.onSetQuantity}
      @jumbo-open-product=${i.onOpenProduct}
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
        <jumbo-basket-view .snapshot=${n} .i18n=${e}></jumbo-basket-view>
      </div>
      <div id="view-orders" ?hidden=${r!=="orders"}>
        <jumbo-orders-view
          .api=${o}
          .i18n=${e}
          .active=${r==="orders"}
        ></jumbo-orders-view>
      </div>
      <div id="view-lists" ?hidden=${r!=="lists"}>
        <jumbo-shopping-list-view
          .api=${o}
          .i18n=${e}
          .active=${r==="lists"}
        ></jumbo-shopping-list-view>
        <h2 class="lists-title">${f("lists")} ${e.localize("lists.product_lists")}</h2>
        <jumbo-lists-view
          .api=${o}
          .quantities=${d}
          .i18n=${e}
          .active=${r==="lists"}
        ></jumbo-lists-view>
      </div>
      <div id="view-promotions" ?hidden=${r!=="promotions"}>
        <jumbo-promotions-view
          .api=${o}
          .i18n=${e}
          .active=${r==="promotions"}
        ></jumbo-promotions-view>
      </div>
    </div>`}renderEmptyBasket(e){let{localize:i}=e,r=this.session.snapshot?.lines.length??0;return r===0?c:this.confirmEmpty?a`<div class="basket-actions confirm" role="alertdialog" aria-labelledby="empty-text">
      <span id="empty-text">${i("basket.empty_confirm",{count:r})}</span>
      <button
        type="button"
        class="button cancel"
        ?disabled=${this.emptying}
        @click=${this.cancelEmpty}
      >
        ${i("basket.empty_cancel")}
      </button>
      <button
        type="button"
        class="button danger"
        ?disabled=${this.emptying}
        @click=${()=>{this.emptyBasket()}}
      >
        ${i(this.emptying?"basket.emptying":"basket.empty_basket")}
      </button>
    </div>`:a`<div class="basket-actions">
        <button type="button" class="button empty" @click=${this.askEmpty}>
          ${f("remove")} ${i("basket.empty_basket")}
        </button>
      </div>`}async loadEntries(){let e=this.hass;if(!e)return;this.entriesError=void 0;let i;try{i=await Je(e)}catch(n){this.entriesError=k(n);return}let r=i.filter(n=>n.state==="loaded");if(r.length===0){this.entriesError=new C(i.length===0?"not_set_up":"not_loaded");return}let o=Ri();this.entries=r,this.entryId=r.find(n=>n.entry_id===o)?.entry_id??r[0]?.entry_id}onEntryChange(e){let i=e.target.value;this.entryId=i;try{localStorage.setItem(Yt,i)}catch{}}onTabClick(e,i){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||(e.preventDefault(),this.localTab=i,i===this.tab))return;let r=this.route?.prefix??Gt;history.pushState(null,"",`${r}/${i}`),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}async emptyBasket(){let e=this.session.api;if(e){this.emptying=!0;try{await e.emptyBasket(),this.confirmEmpty=!1}catch(i){this.session.showError(this.i18n.localize("basket.empty_failed"),k(i))}finally{this.emptying=!1}}}};L.styles=[$,Vt,y`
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
    `],l([u({attribute:!1})],L.prototype,"hass",2),l([u({type:Boolean})],L.prototype,"narrow",2),l([u({attribute:!1})],L.prototype,"route",2),l([g()],L.prototype,"entries",2),l([g()],L.prototype,"entryId",2),l([g()],L.prototype,"entriesError",2),l([g()],L.prototype,"localTab",2),l([g()],L.prototype,"confirmEmpty",2),l([g()],L.prototype,"emptying",2),L=l([_("jumbo-panel")],L);function Ri(){try{return localStorage.getItem(Yt)}catch{return null}}
