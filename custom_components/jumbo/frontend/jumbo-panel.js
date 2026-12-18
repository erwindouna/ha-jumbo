var Zt=Object.defineProperty;var Qt=Object.getOwnPropertyDescriptor;var l=(o,t,e,r)=>{for(var i=r>1?void 0:r?Qt(t,e):t,s=o.length-1,n;s>=0;s--)(n=o[s])&&(i=(r?n(t,e,i):n(i))||i);return r&&i&&Zt(t,e,i),i};var ke=globalThis,we=ke.ShadowRoot&&(ke.ShadyCSS===void 0||ke.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ue=Symbol(),et=new WeakMap,pe=class{constructor(t,e,r){if(this._$cssResult$=!0,r!==Ue)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(we&&t===void 0){let r=e!==void 0&&e.length===1;r&&(t=et.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),r&&et.set(e,t))}return t}toString(){return this.cssText}},tt=o=>new pe(typeof o=="string"?o:o+"",void 0,Ue),y=(o,...t)=>{let e=o.length===1?o[0]:t.reduce((r,i,s)=>r+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+o[s+1],o[0]);return new pe(e,o,Ue)},rt=(o,t)=>{if(we)o.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let r=document.createElement("style"),i=ke.litNonce;i!==void 0&&r.setAttribute("nonce",i),r.textContent=e.cssText,o.appendChild(r)}},Oe=we?o=>o:o=>o instanceof CSSStyleSheet?(t=>{let e="";for(let r of t.cssRules)e+=r.cssText;return tt(e)})(o):o;var{is:Gt,defineProperty:Wt,getOwnPropertyDescriptor:Yt,getOwnPropertyNames:Xt,getOwnPropertySymbols:Jt,getPrototypeOf:er}=Object,Ee=globalThis,it=Ee.trustedTypes,tr=it?it.emptyScript:"",rr=Ee.reactiveElementPolyfillSupport,ue=(o,t)=>o,he={toAttribute(o,t){switch(t){case Boolean:o=o?tr:null;break;case Object:case Array:o=o==null?o:JSON.stringify(o)}return o},fromAttribute(o,t){let e=o;switch(t){case Boolean:e=o!==null;break;case Number:e=o===null?null:Number(o);break;case Object:case Array:try{e=JSON.parse(o)}catch{e=null}}return e}},Ae=(o,t)=>!Gt(o,t),ot={attribute:!0,type:String,converter:he,reflect:!1,useDefault:!1,hasChanged:Ae};Symbol.metadata??=Symbol("metadata"),Ee.litPropertyMetadata??=new WeakMap;var q=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=ot){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let r=Symbol(),i=this.getPropertyDescriptor(t,r,e);i!==void 0&&Wt(this.prototype,t,i)}}static getPropertyDescriptor(t,e,r){let{get:i,set:s}=Yt(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:i,set(n){let c=i?.call(this);s?.call(this,n),this.requestUpdate(t,c,r)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??ot}static _$Ei(){if(this.hasOwnProperty(ue("elementProperties")))return;let t=er(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ue("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ue("properties"))){let e=this.properties,r=[...Xt(e),...Jt(e)];for(let i of r)this.createProperty(i,e[i])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[r,i]of e)this.elementProperties.set(r,i)}this._$Eh=new Map;for(let[e,r]of this.elementProperties){let i=this._$Eu(e,r);i!==void 0&&this._$Eh.set(i,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let r=new Set(t.flat(1/0).reverse());for(let i of r)e.unshift(Oe(i))}else t!==void 0&&e.push(Oe(t));return e}static _$Eu(t,e){let r=e.attribute;return r===!1?void 0:typeof r=="string"?r:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let r of e.keys())this.hasOwnProperty(r)&&(t.set(r,this[r]),delete this[r]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return rt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,r){this._$AK(t,r)}_$ET(t,e){let r=this.constructor.elementProperties.get(t),i=this.constructor._$Eu(t,r);if(i!==void 0&&r.reflect===!0){let s=(r.converter?.toAttribute!==void 0?r.converter:he).toAttribute(e,r.type);this._$Em=t,s==null?this.removeAttribute(i):this.setAttribute(i,s),this._$Em=null}}_$AK(t,e){let r=this.constructor,i=r._$Eh.get(t);if(i!==void 0&&this._$Em!==i){let s=r.getPropertyOptions(i),n=typeof s.converter=="function"?{fromAttribute:s.converter}:s.converter?.fromAttribute!==void 0?s.converter:he;this._$Em=i;let c=n.fromAttribute(e,s.type);this[i]=c??this._$Ej?.get(i)??c,this._$Em=null}}requestUpdate(t,e,r,i=!1,s){if(t!==void 0){let n=this.constructor;if(i===!1&&(s=this[t]),r??=n.getPropertyOptions(t),!((r.hasChanged??Ae)(s,e)||r.useDefault&&r.reflect&&s===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,r))))return;this.C(t,e,r)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:r,reflect:i,wrapped:s},n){r&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),s!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||r||(e=void 0),this._$AL.set(t,e)),i===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[i,s]of this._$Ep)this[i]=s;this._$Ep=void 0}let r=this.constructor.elementProperties;if(r.size>0)for(let[i,s]of r){let{wrapped:n}=s,c=this[i];n!==!0||this._$AL.has(i)||c===void 0||this.C(i,void 0,s,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(r=>r.hostUpdate?.()),this.update(e)):this._$EM()}catch(r){throw t=!1,this._$EM(),r}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};q.elementStyles=[],q.shadowRootOptions={mode:"open"},q[ue("elementProperties")]=new Map,q[ue("finalized")]=new Map,rr?.({ReactiveElement:q}),(Ee.reactiveElementVersions??=[]).push("2.1.2");var Be=globalThis,st=o=>o,Te=Be.trustedTypes,nt=Te?Te.createPolicy("lit-html",{createHTML:o=>o}):void 0,Ve="$lit$",N=`lit$${Math.random().toFixed(9).slice(2)}$`,Fe="?"+N,ir=`<${Fe}>`,J=document,fe=()=>J.createComment(""),ge=o=>o===null||typeof o!="object"&&typeof o!="function",Ke=Array.isArray,ut=o=>Ke(o)||typeof o?.[Symbol.iterator]=="function",De=`[ 	
\f\r]`,me=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,at=/-->/g,lt=/>/g,Y=RegExp(`>|${De}(?:([^\\s"'>=/]+)(${De}*=${De}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),dt=/'/g,ct=/"/g,ht=/^(?:script|style|textarea|title)$/i,Ze=o=>(t,...e)=>({_$litType$:o,strings:t,values:e}),a=Ze(1),zr=Ze(2),qr=Ze(3),U=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),pt=new WeakMap,X=J.createTreeWalker(J,129);function mt(o,t){if(!Ke(o)||!o.hasOwnProperty("raw"))throw Error("invalid template strings array");return nt!==void 0?nt.createHTML(t):t}var ft=(o,t)=>{let e=o.length-1,r=[],i,s=t===2?"<svg>":t===3?"<math>":"",n=me;for(let c=0;c<e;c++){let d=o[c],m,k,h=-1,w=0;for(;w<d.length&&(n.lastIndex=w,k=n.exec(d),k!==null);)w=n.lastIndex,n===me?k[1]==="!--"?n=at:k[1]!==void 0?n=lt:k[2]!==void 0?(ht.test(k[2])&&(i=RegExp("</"+k[2],"g")),n=Y):k[3]!==void 0&&(n=Y):n===Y?k[0]===">"?(n=i??me,h=-1):k[1]===void 0?h=-2:(h=n.lastIndex-k[2].length,m=k[1],n=k[3]===void 0?Y:k[3]==='"'?ct:dt):n===ct||n===dt?n=Y:n===at||n===lt?n=me:(n=Y,i=void 0);let v=n===Y&&o[c+1].startsWith("/>")?" ":"";s+=n===me?d+ir:h>=0?(r.push(m),d.slice(0,h)+Ve+d.slice(h)+N+v):d+N+(h===-2?c:v)}return[mt(o,s+(o[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),r]},be=class o{constructor({strings:t,_$litType$:e},r){let i;this.parts=[];let s=0,n=0,c=t.length-1,d=this.parts,[m,k]=ft(t,e);if(this.el=o.createElement(m,r),X.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(i=X.nextNode())!==null&&d.length<c;){if(i.nodeType===1){if(i.hasAttributes())for(let h of i.getAttributeNames())if(h.endsWith(Ve)){let w=k[n++],v=i.getAttribute(h).split(N),E=/([.?@])?(.*)/.exec(w);d.push({type:1,index:s,name:E[2],strings:v,ctor:E[1]==="."?Ce:E[1]==="?"?Le:E[1]==="@"?Pe:te}),i.removeAttribute(h)}else h.startsWith(N)&&(d.push({type:6,index:s}),i.removeAttribute(h));if(ht.test(i.tagName)){let h=i.textContent.split(N),w=h.length-1;if(w>0){i.textContent=Te?Te.emptyScript:"";for(let v=0;v<w;v++)i.append(h[v],fe()),X.nextNode(),d.push({type:2,index:++s});i.append(h[w],fe())}}}else if(i.nodeType===8)if(i.data===Fe)d.push({type:2,index:s});else{let h=-1;for(;(h=i.data.indexOf(N,h+1))!==-1;)d.push({type:7,index:s}),h+=N.length-1}s++}}static createElement(t,e){let r=J.createElement("template");return r.innerHTML=t,r}};function ee(o,t,e=o,r){if(t===U)return t;let i=r!==void 0?e._$Co?.[r]:e._$Cl,s=ge(t)?void 0:t._$litDirective$;return i?.constructor!==s&&(i?._$AO?.(!1),s===void 0?i=void 0:(i=new s(o),i._$AT(o,e,r)),r!==void 0?(e._$Co??=[])[r]=i:e._$Cl=i),i!==void 0&&(t=ee(o,i._$AS(o,t.values),i,r)),t}var Se=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:r}=this._$AD,i=(t?.creationScope??J).importNode(e,!0);X.currentNode=i;let s=X.nextNode(),n=0,c=0,d=r[0];for(;d!==void 0;){if(n===d.index){let m;d.type===2?m=new oe(s,s.nextSibling,this,t):d.type===1?m=new d.ctor(s,d.name,d.strings,this,t):d.type===6&&(m=new Me(s,this,t)),this._$AV.push(m),d=r[++c]}n!==d?.index&&(s=X.nextNode(),n++)}return X.currentNode=J,i}p(t){let e=0;for(let r of this._$AV)r!==void 0&&(r.strings!==void 0?(r._$AI(t,r,e),e+=r.strings.length-2):r._$AI(t[e])),e++}},oe=class o{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,r,i){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=r,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=ee(this,t,e),ge(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==U&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ut(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&ge(this._$AH)?this._$AA.nextSibling.data=t:this.T(J.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:r}=t,i=typeof r=="number"?this._$AC(t):(r.el===void 0&&(r.el=be.createElement(mt(r.h,r.h[0]),this.options)),r);if(this._$AH?._$AD===i)this._$AH.p(e);else{let s=new Se(i,this),n=s.u(this.options);s.p(e),this.T(n),this._$AH=s}}_$AC(t){let e=pt.get(t.strings);return e===void 0&&pt.set(t.strings,e=new be(t)),e}k(t){Ke(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,r,i=0;for(let s of t)i===e.length?e.push(r=new o(this.O(fe()),this.O(fe()),this,this.options)):r=e[i],r._$AI(s),i++;i<e.length&&(this._$AR(r&&r._$AB.nextSibling,i),e.length=i)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let r=st(t).nextSibling;st(t).remove(),t=r}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},te=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,r,i,s){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=i,this.options=s,r.length>2||r[0]!==""||r[1]!==""?(this._$AH=Array(r.length-1).fill(new String),this.strings=r):this._$AH=p}_$AI(t,e=this,r,i){let s=this.strings,n=!1;if(s===void 0)t=ee(this,t,e,0),n=!ge(t)||t!==this._$AH&&t!==U,n&&(this._$AH=t);else{let c=t,d,m;for(t=s[0],d=0;d<s.length-1;d++)m=ee(this,c[r+d],e,d),m===U&&(m=this._$AH[d]),n||=!ge(m)||m!==this._$AH[d],m===p?t=p:t!==p&&(t+=(m??"")+s[d+1]),this._$AH[d]=m}n&&!i&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ce=class extends te{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},Le=class extends te{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},Pe=class extends te{constructor(t,e,r,i,s){super(t,e,r,i,s),this.type=5}_$AI(t,e=this){if((t=ee(this,t,e,0)??p)===U)return;let r=this._$AH,i=t===p&&r!==p||t.capture!==r.capture||t.once!==r.once||t.passive!==r.passive,s=t!==p&&(r===p||i);i&&this.element.removeEventListener(this.name,this,r),s&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Me=class{constructor(t,e,r){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=r}get _$AU(){return this._$AM._$AU}_$AI(t){ee(this,t)}},gt={M:Ve,P:N,A:Fe,C:1,L:ft,R:Se,D:ut,V:ee,I:oe,H:te,N:Le,U:Pe,B:Ce,F:Me},or=Be.litHtmlPolyfillSupport;or?.(be,oe),(Be.litHtmlVersions??=[]).push("3.3.3");var bt=(o,t,e)=>{let r=e?.renderBefore??t,i=r._$litPart$;if(i===void 0){let s=e?.renderBefore??null;r._$litPart$=i=new oe(t.insertBefore(fe(),s),s,void 0,e??{})}return i._$AI(o),i};var Qe=globalThis,b=class extends q{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=bt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return U}};b._$litElement$=!0,b.finalized=!0,Qe.litElementHydrateSupport?.({LitElement:b});var sr=Qe.litElementPolyfillSupport;sr?.({LitElement:b});(Qe.litElementVersions??=[]).push("4.2.2");var nr={attribute:!0,type:String,converter:he,reflect:!1,hasChanged:Ae},ar=(o=nr,t,e)=>{let{kind:r,metadata:i}=e,s=globalThis.litPropertyMetadata.get(i);if(s===void 0&&globalThis.litPropertyMetadata.set(i,s=new Map),r==="setter"&&((o=Object.create(o)).wrapped=!0),s.set(e.name,o),r==="accessor"){let{name:n}=e;return{set(c){let d=t.get.call(this);t.set.call(this,c),this.requestUpdate(n,d,o,!0,c)},init(c){return c!==void 0&&this.C(n,void 0,o,c),c}}}if(r==="setter"){let{name:n}=e;return function(c){let d=this[n];t.call(this,c),this.requestUpdate(n,d,o,!0,c)}}throw Error("Unsupported decorator location: "+r)};function u(o){return(t,e)=>typeof e=="object"?ar(o,t,e):((r,i,s)=>{let n=i.hasOwnProperty(s);return i.constructor.createProperty(s,r),n?Object.getOwnPropertyDescriptor(i,s):void 0})(o,t,e)}function g(o){return u({...o,state:!0,attribute:!1})}var re=(o,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(o,t,e),e);function yt(o,t){return(e,r,i)=>{let s=n=>n.renderRoot?.querySelector(o)??null;if(t){let{get:n,set:c}=typeof r=="object"?e:i??(()=>{let d=Symbol();return{get(){return this[d]},set(m){this[d]=m}}})();return re(e,r,{get(){let d=n.call(this);return d===void 0&&(d=s(this),(d!==null||this.hasUpdated)&&c.call(this,d)),d}})}return re(e,r,{get(){return s(this)}})}}var _=o=>t=>{customElements.get(o)||customElements.define(o,t)};var vt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},xt=o=>(...t)=>({_$litDirective$:o,values:t}),je=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,r){this._$Ct=t,this._$AM=e,this._$Ci=r}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:lr}=gt,_t=o=>o;var $t=()=>document.createComment(""),se=(o,t,e)=>{let r=o._$AA.parentNode,i=t===void 0?o._$AB:t._$AA;if(e===void 0){let s=r.insertBefore($t(),i),n=r.insertBefore($t(),i);e=new lr(s,n,o,o.options)}else{let s=e._$AB.nextSibling,n=e._$AM,c=n!==o;if(c){let d;e._$AQ?.(o),e._$AM=o,e._$AP!==void 0&&(d=o._$AU)!==n._$AU&&e._$AP(d)}if(s!==i||c){let d=e._$AA;for(;d!==s;){let m=_t(d).nextSibling;_t(r).insertBefore(d,i),d=m}}}return e},V=(o,t,e=o)=>(o._$AI(t,e),o),dr={},kt=(o,t=dr)=>o._$AH=t,wt=o=>o._$AH,He=o=>{o._$AR(),o._$AA.remove()};var Et=(o,t,e)=>{let r=new Map;for(let i=t;i<=e;i++)r.set(o[i],i);return r},ne=xt(class extends je{constructor(o){if(super(o),o.type!==vt.CHILD)throw Error("repeat() can only be used in text expressions")}dt(o,t,e){let r;e===void 0?e=t:t!==void 0&&(r=t);let i=[],s=[],n=0;for(let c of o)i[n]=r?r(c,n):n,s[n]=e(c,n),n++;return{values:s,keys:i}}render(o,t,e){return this.dt(o,t,e).values}update(o,[t,e,r]){let i=wt(o),{values:s,keys:n}=this.dt(t,e,r);if(!Array.isArray(i))return this.ut=n,s;let c=this.ut??=[],d=[],m,k,h=0,w=i.length-1,v=0,E=s.length-1;for(;h<=w&&v<=E;)if(i[h]===null)h++;else if(i[w]===null)w--;else if(c[h]===n[v])d[v]=V(i[h],s[v]),h++,v++;else if(c[w]===n[E])d[E]=V(i[w],s[E]),w--,E--;else if(c[h]===n[E])d[E]=V(i[h],s[E]),se(o,d[E+1],i[h]),h++,E--;else if(c[w]===n[v])d[v]=V(i[w],s[v]),se(o,i[h],i[w]),w--,v++;else if(m===void 0&&(m=Et(n,v,E),k=Et(c,h,w)),m.has(c[h]))if(m.has(c[w])){let z=k.get(n[v]),Ne=z!==void 0?i[z]:null;if(Ne===null){let Je=se(o,i[h]);V(Je,s[v]),d[v]=Je}else d[v]=V(Ne,s[v]),se(o,i[h],Ne),i[z]=null;v++}else He(i[w]),w--;else He(i[h]),h++;for(;v<=E;){let z=se(o,d[E+1]);V(z,s[v]),d[v++]=z}for(;h<=w;){let z=i[h++];z!==null&&He(z)}return this.ut=n,kt(o,d),U}});var At=new Map;function cr(o,t){let e=`${o}|${t}`,r=At.get(e);if(!r){try{r=new Intl.NumberFormat(o,{style:"currency",currency:t})}catch{r=new Intl.NumberFormat("en",{style:"currency",currency:"EUR"})}At.set(e,r)}return r}function F(o,t,e="EUR"){return cr(t,e).format(o)}function ye(o,t){return F(o/100,t)}function O(o){if(o==null||o.trim()==="")return;let t=Number(o);return Number.isFinite(t)?t:void 0}function Ge(o,t){try{return new Intl.NumberFormat(t,{maximumFractionDigits:3}).format(o)}catch{return String(o)}}var Tt=new Map;function St(o,t){let e=`${o}|${JSON.stringify(t)}`,r=Tt.get(e);if(!r){try{r=new Intl.DateTimeFormat(o,t)}catch{r=new Intl.DateTimeFormat("en",t)}Tt.set(e,r)}return r}function D(o){if(!o)return;let t=new Date(o);return Number.isNaN(t.getTime())?void 0:t}var pr={weekday:"short",day:"numeric",month:"short"},ur={hour:"2-digit",minute:"2-digit"};function le(o,t){return St(t,pr).format(o)}function ae(o,t){return St(t,ur).format(o)}function Ct(o,t){return`${le(o,t)} ${ae(o,t)}`}function Lt(o,t,e){let r=`${le(o,e)}, ${ae(o,e)}`;return t?`${r} – ${ae(t,e)}`:r}var hr={plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",remove:"M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",basket:"M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z",earlier:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",lists:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",alert:"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",image:"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z",check:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z",truck:"M18 18.5C18.83 18.5 19.5 17.83 19.5 17C19.5 16.17 18.83 15.5 18 15.5C17.17 15.5 16.5 16.17 16.5 17C16.5 17.83 17.17 18.5 18 18.5M19.5 9.5H17V12H21.46L19.5 9.5M6 18.5C6.83 18.5 7.5 17.83 7.5 17C7.5 16.17 6.83 15.5 6 15.5C5.17 15.5 4.5 16.17 4.5 17C4.5 17.83 5.17 18.5 6 18.5M20 8L23 12V17H21C21 18.66 19.66 20 18 20C16.34 20 15 18.66 15 17H9C9 18.66 7.66 20 6 20C4.34 20 3 18.66 3 17H1V6C1 4.89 1.89 4 3 4H17V8H20M3 6V15H3.76C4.31 14.39 5.11 14 6 14C6.89 14 7.69 14.39 8.24 15H15V6H3M10 7L13.5 10.5L10 14V11.5H5V9.5H10V7Z",store:"M18.36 9L18.96 12H5.04L5.64 9H18.36M20 4H4V6H20V4M20 7H4L3 12V14H4V20H14V14H18V20H20V14H21V12L20 7M6 18V14H12V18H6Z",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",tag:"M21.41 11.58L12.41 2.58A2 2 0 0 0 11 2H4A2 2 0 0 0 2 4V11A2 2 0 0 0 2.59 12.42L11.59 21.42A2 2 0 0 0 13 22A2 2 0 0 0 14.41 21.41L21.41 14.41A2 2 0 0 0 22 13A2 2 0 0 0 21.41 11.58M13 20L4 11V4H11L20 13M6.5 5A1.5 1.5 0 1 1 5 6.5A1.5 1.5 0 0 1 6.5 5Z",orders:"M19.5 3.5L18 2L16.5 3.5L15 2L13.5 3.5L12 2L10.5 3.5L9 2L7.5 3.5L6 2L4.5 3.5L3 2V22L4.5 20.5L6 22L7.5 20.5L9 22L10.5 20.5L12 22L13.5 20.5L15 22L16.5 20.5L18 22L19.5 20.5L21 22V2L19.5 3.5M19 19H5V5H19V19M6 15H18V17H6M6 11H18V13H6M6 7H18V9H6V7Z",shop:"M5.06 3C4.63 3 4.22 3.14 3.84 3.42S3.24 4.06 3.14 4.5L2.11 8.91C1.86 10 2.06 10.95 2.72 11.77L3 12.05V19C3 19.5 3.2 20 3.61 20.39S4.5 21 5 21H19C19.5 21 20 20.8 20.39 20.39S21 19.5 21 19V12.05L21.28 11.77C21.94 10.95 22.14 10 21.89 8.91L20.86 4.5C20.73 4.06 20.5 3.7 20.13 3.42C19.77 3.14 19.38 3 18.94 3H5.06M18.89 4.97L19.97 9.38C20.06 9.81 19.97 10.2 19.69 10.55C19.44 10.86 19.13 11 18.75 11C18.44 11 18.17 10.9 17.95 10.66C17.73 10.43 17.61 10.16 17.58 9.84L16.97 5L18.89 4.97M5.06 5H7.03L6.42 9.84C6.3 10.63 5.91 11 5.25 11C4.84 11 4.53 10.86 4.31 10.55C4.03 10.2 3.94 9.81 4.03 9.38L5.06 5M9.05 5H11V9.7C11 10.05 10.89 10.35 10.64 10.62C10.39 10.88 10.08 11 9.7 11C9.36 11 9.07 10.88 8.84 10.59S8.5 10 8.5 9.66V9.5L9.05 5M13 5H14.95L15.5 9.5C15.58 9.92 15.5 10.27 15.21 10.57C14.95 10.87 14.61 11 14.2 11C13.89 11 13.61 10.88 13.36 10.62C13.11 10.35 13 10.05 13 9.7V5M7.45 12.05C8.08 12.67 8.86 13 9.8 13C10.64 13 11.38 12.67 12 12.05C12.69 12.67 13.45 13 14.3 13C15.17 13 15.92 12.67 16.55 12.05C17.11 12.67 17.86 13 18.8 13H19.03V19H5V13H5.25C6.16 13 6.89 12.67 7.45 12.05Z",checkbox:"M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,5V19H5V5H19Z",checkbox_marked:"M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z",shopping_list:"M19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M7 7H17V5H19V19H5V5H7V7M12 17V15H17V17H12M12 11V9H17V11H12M8 12V9H7V8H9V12H8M9.25 14C9.66 14 10 14.34 10 14.75C10 14.95 9.92 15.14 9.79 15.27L8.12 17H10V18H7V17.08L9 15H7V14H9.25"},f=o=>a`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d=${hr[o]}></path>
  </svg>`;var $=y`
  :host {
    --_accent: var(--jumbo-card-accent-color, var(--primary-color, #03a9f4));
    --_on-accent: var(--jumbo-card-on-accent-color, var(--text-primary-color, #fff));
    --_promo: var(--jumbo-card-promo-color, #fdc513);
    --_on-promo: var(--jumbo-card-on-promo-color, #1c1c1c);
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
`;function ve(o,t,e){o.currentTarget?.dispatchEvent(new CustomEvent("jumbo-open-product",{detail:{sku:t,product:e},bubbles:!0,composed:!0}))}function xe(o){return o.promo_price!==null&&o.price!==null&&o.promo_price<o.price}function de(o,{localize:t,language:e}){let r=o.promo_price??o.price;if(r===null)return a``;if(!xe(o)||o.price===null)return a`<span class="price">${ye(r,e)}</span>`;let i=ye(o.price,e),s=ye(r,e);return a`<span class="price promo">
      <span class="sr-only">${t("product.price_now",{price:s})}</span>
      <span aria-hidden="true">${s}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${t("product.old_price",{price:i})}</span>
      <span aria-hidden="true">${i}</span>
    </s>`}function ce(o,{language:t}){let e=o.unit_price;if(!e||e.price===null)return p;let r=ye(e.price,t);return a`<span class="unit-price">${e.unit?`${r}/${e.unit}`:r}</span>`}var K=class extends b{constructor(){super(...arguments);this.src=null;this.alt="";this.failed=!1}willUpdate(e){e.has("src")&&(this.failed=!1)}render(){return!this.src||this.failed?a`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${f("image")}
      </div>`:a`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`}onError(){this.failed=!0}};K.styles=[$,y`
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
    `],l([u()],K.prototype,"src",2),l([u()],K.prototype,"alt",2),l([g()],K.prototype,"failed",2),K=l([_("jumbo-product-image")],K);var _e=o=>typeof o=="number"&&o>0?o:void 0,Pt=o=>Math.round(o*1e3)/1e3;function Mt(o){return _e(o?.step)??1}function We(o,t){let e=Mt(t),r=_e(t?.min)??e,i=_e(t?.max)??Number.POSITIVE_INFINITY,s=o<=0?Math.max(_e(t?.default)??r,r):o+e;return Pt(Math.max(Math.min(s,i),o))}function Ye(o,t){let e=Mt(t),r=_e(t?.min)??e,i=Pt(o-e);return i<r?0:i}function jt(o,t){return We(o,t)>o}var j=class extends b{constructor(){super(...arguments);this.sku="";this.label="";this.quantity=0;this.spec=null;this.disabled=!1;this.removeIcon=!1;this.refocus=!1}render(){let{localize:e,language:r}=this.i18n,i={title:this.label},s=this.quantity>0,n=s&&Ye(this.quantity,this.spec)===0;return a`<div
      class="stepper ${s?"expanded":""}"
      role="group"
      aria-label=${this.label}
    >
      ${s?a`<button
                type="button"
                class="minus"
                aria-label=${e(n?"product.remove":"product.decrease",i)}
                @click=${this.decrease}
              >
                ${f(n&&this.removeIcon?"remove":"minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${e("product.quantity",{...i,quantity:Ge(this.quantity,r)})}
                >${Ge(this.quantity,r)}</output
              >`:p}
      <button
        type="button"
        class="plus"
        aria-label=${e(s?"product.increase":"product.add",i)}
        ?disabled=${this.disabled||!jt(this.quantity,this.spec)}
        @click=${this.increase}
      >
        ${f("plus")}
      </button>
    </div>`}updated(e){e.has("quantity")&&this.refocus&&(this.refocus=!1,this.quantity<=0&&this.renderRoot.querySelector(".plus")?.focus())}increase(){this.change(We(this.quantity,this.spec))}decrease(){this.refocus=!0,this.change(Ye(this.quantity,this.spec))}change(e){e!==this.quantity&&this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:this.sku,quantity:e},bubbles:!0,composed:!0}))}};j.styles=[$,y`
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
    `],l([u()],j.prototype,"sku",2),l([u()],j.prototype,"label",2),l([u({type:Number})],j.prototype,"quantity",2),l([u({attribute:!1})],j.prototype,"spec",2),l([u({type:Boolean})],j.prototype,"disabled",2),l([u({type:Boolean,attribute:"remove-icon"})],j.prototype,"removeIcon",2),l([u({attribute:!1})],j.prototype,"i18n",2),j=l([_("jumbo-quantity-stepper")],j);function A(o){return a`<div
    class="state ${o.error?"error":""}"
    role=${o.error?"alert":"status"}
  >
    ${f(o.icon)}
    <h3>${o.title}</h3>
    <p>${o.text}</p>
    ${o.action?a`<button class="button" type="button" @click=${o.action.handler}>
            ${o.action.label}
          </button>`:p}
  </div>`}var mr={not_set_up:"error.not_set_up_title",not_loaded:"error.not_loaded_title",multiple_entries:"error.multiple_entries_title"};function fr(o,t){return o(mr[t.kind]??"error.title")}function Z(o,t){if(t.kind==="action_failed"&&t.detail)return t.detail;let e=o(`error.${t.kind}`);return t.kind==="invalid"&&t.detail?`${e} ${t.detail}`:e}function T(o,t,e){return A({icon:"alert",title:fr(o,t),text:Z(o,t),error:!0,...e?{action:{label:o("error.retry"),handler:e}}:{}})}var gr=[0,1,2],ie=class extends b{render(){let{snapshot:t,i18n:e}=this,{localize:r}=e,i=t.basket;return i?t.lines.length===0&&!t.pending?A({icon:"basket",title:r("basket.empty_title"),text:r("basket.empty_text")}):a`<div class="layout">
      <ul class="lines" aria-label=${r("basket.lines")}>
        ${ne(t.lines,s=>s.id,s=>this.renderLine(s))}
      </ul>
      <aside class="summary" aria-busy=${t.pending?"true":"false"}>
        ${this.renderMinimum(i)} ${this.renderTotals(i)}
        ${t.pending?a`<p class="updating" role="status">${r("basket.updating")}</p>`:p}
      </aside>
    </div>`:a`<div class="lines" aria-busy="true" aria-label=${r("products.loading")}>
        ${gr.map(()=>a`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`)}
      </div>`}renderLine(t){let{i18n:e}=this,r=t.product,i=r?.title??`${e.localize("product.unknown")} (${t.sku})`;return a`<li class="line">
      <button
        type="button"
        class="thumb"
        tabindex="-1"
        aria-hidden="true"
        @click=${s=>ve(s,t.sku,r)}
      >
        <jumbo-product-image .src=${r?.image??null} .alt=${i}></jumbo-product-image>
      </button>
      <div class="text">
        <button
          type="button"
          class="title"
          title=${e.localize("product.details",{title:i})}
          @click=${s=>ve(s,t.sku,r)}
        >
          ${i}
        </button>
        ${r?.subtitle?a`<span class="subtitle">${r.subtitle}</span>`:p}
        ${r?a`<span class="prices"
                >${de(r,e)} ${ce(r,e)}</span
              >`:p}
      </div>
      <div class="actions">
        <jumbo-quantity-stepper
          .sku=${t.sku}
          .label=${i}
          .quantity=${t.quantity}
          .spec=${r?.quantity??null}
          .disabled=${r?.available===!1}
          .i18n=${e}
        ></jumbo-quantity-stepper>
        <button
          type="button"
          class="remove"
          aria-label=${e.localize("product.remove",{title:i})}
          title=${e.localize("product.remove",{title:i})}
          @click=${()=>this.removeLine(t)}
        >
          ${f("remove")}
        </button>
      </div>
    </li>`}renderMinimum(t){let{localize:e,language:r}=this.i18n,i=t.minimum_order?.home_delivery,s=O(i?.amount);if(!i||s===void 0||s<=0)return p;let n=t.currency??"EUR",c=O(t.total)??O(t.item_total)??0,d=i.reached??c>=s,m=d?100:Math.max(0,Math.min(99,Math.round(c/s*100))),k=d?e("basket.minimum_reached",{amount:F(s,r,n)}):e("basket.minimum_remaining",{remaining:F(Math.max(s-c,0),r,n),amount:F(s,r,n)});return a`<div class="minimum ${d?"reached":""}">
      <div class="minimum-title">${e("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${m}
        aria-valuetext=${k}
        aria-label=${e("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${m}%"></div>
      </div>
      <p class="minimum-text">${d?f("check"):p}<span>${k}</span></p>
    </div>`}renderTotals(t){let{localize:e,language:r}=this.i18n,i=t.currency??"EUR",s=m=>F(m,r,i),n=O(t.item_total),c=O(t.discount),d=O(t.total);return a`<dl class="totals">
      ${n===void 0?p:a`<div>
              <dt>${e("basket.item_total")}</dt>
              <dd>${s(n)}</dd>
            </div>`}
      ${c===void 0||c===0?p:a`<div class="discount">
              <dt>${e("basket.discount")}</dt>
              <dd>${s(-Math.abs(c))}</dd>
            </div>`}
      ${d===void 0?p:a`<div class="total">
              <dt>${e("basket.total")}</dt>
              <dd>${s(d)}</dd>
            </div>`}
    </dl>`}removeLine(t){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:t.sku,quantity:0},bubbles:!0,composed:!0}))}};ie.styles=[$,y`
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
    `],l([u({attribute:!1})],ie.prototype,"snapshot",2),l([u({attribute:!1})],ie.prototype,"i18n",2),ie=l([_("jumbo-basket-view")],ie);var Ie="jumbo";var L=class extends Error{constructor(e,r){super(r??e);this.kind=e;this.detail=r;this.name="JumboError"}},br={not_found:"not_found",auth_failed:"auth_failed",unavailable:"unavailable",invalid:"invalid",product_not_found:"product_not_found",service_validation_error:"action_failed",home_assistant_error:"action_failed",unknown_command:"not_set_up"};function x(o){if(o instanceof L)return o;if(typeof o=="object"&&o!==null){let{code:t,message:e}=o,r=typeof e=="string"?e:void 0;return typeof t=="string"?new L(br[t]??"unknown",r):new L("unknown",r)}return new L("unknown",typeof o=="string"?o:void 0)}async function Xe(o){try{return await o.connection.sendMessagePromise({type:"config_entries/get",domain:Ie})}catch(t){throw x(t)}}async function Ht(o){let[t,...e]=await Xe(o);if(t===void 0)throw new L("not_set_up");if(e.length>0)throw new L("multiple_entries");if(t.state!=="loaded")throw new L("not_loaded");return t.entry_id}var Re=class{constructor(t,e){this.getHass=t;this.entryId=e}search(t,e=0,r=24){return this.send("jumbo/search",{query:t,offset:e,limit:r})}async suggestions(t){return(await this.send("jumbo/suggestions",{query:t})).suggestions}product(t){return this.send("jumbo/product",{sku:t})}setQuantity(t,e){return this.send("jumbo/basket/set_quantity",{sku:t,quantity:e})}earlierBought(t=0,e=24){return this.send("jumbo/earlier_bought",{offset:t,limit:e})}async lists(){return(await this.send("jumbo/lists",{})).lists}list(t,e=0,r=24){return this.send("jumbo/list",{list_id:t,offset:e,limit:r})}async addListToBasket(t){return(await this.request({type:"call_service",domain:Ie,service:"add_list_to_basket",service_data:{config_entry_id:this.entryId,list_id:t},return_response:!0})).response}async emptyBasket(){await this.callService(Ie,"empty_basket",{config_entry_id:this.entryId})}async promotions(){return(await this.send("jumbo/promotions",{})).promotions}subscribeOrders(t){return this.subscribe(t,{type:"jumbo/orders/subscribe",entry_id:this.entryId})}shoppingListEntityId(){let{entities:t={},devices:e={}}=this.getHass();return Object.values(t).find(r=>r.platform===Ie&&r.translation_key==="shopping_list"&&!!r.device_id&&e[r.device_id]?.config_entries.includes(this.entryId))?.entity_id}subscribeTodoItems(t,e){return this.subscribe(r=>e(r.items),{type:"todo/item/subscribe",entity_id:t})}async addTodoItem(t,e){await this.callService("todo","add_item",{item:e},t)}async setTodoItemDone(t,e,r){await this.callService("todo","update_item",{item:e,status:r?"completed":"needs_action"},t)}async removeTodoItem(t,e){await this.callService("todo","remove_item",{item:e},t)}async subscribeBasket(t){try{return await this.getHass().connection.subscribeMessage(t,{type:"jumbo/basket/subscribe",entry_id:this.entryId},{resubscribe:!1})}catch(e){throw x(e)}}onConnectionReady(t){let e=this.getHass().connection;return e.addEventListener("ready",t),()=>e.removeEventListener("ready",t)}async subscribe(t,e){try{return await this.getHass().connection.subscribeMessage(t,e)}catch(r){throw x(r)}}async callService(t,e,r,i){await this.request({type:"call_service",domain:t,service:e,service_data:r,...i?{target:{entity_id:i}}:{}})}send(t,e){return this.request({type:t,entry_id:this.entryId,...e})}async request(t){try{return await this.getHass().connection.sendMessagePromise(t)}catch(e){throw x(e)}}};var $e={products:[],total:0,loading:!1,loadingMore:!1,loaded:!1,error:void 0,hasMore:!1},Q=class{constructor(t,e=24){this.onChange=t;this.pageSize=e;this.state=$e;this.token=0}reset(){this.token++,this.fetchPage=void 0,this.update($e)}async load(t){this.fetchPage=t;let e=++this.token;this.update({...$e,loading:!0});try{let r=await t(0,this.pageSize);e===this.token&&this.update({...$e,loaded:!0,...this.merge([],r)})}catch(r){e===this.token&&this.update({...$e,error:x(r)})}}async reload(){this.fetchPage&&await this.load(this.fetchPage)}async loadMore(){let{state:t,fetchPage:e}=this;if(!e||!t.hasMore||t.loading||t.loadingMore)return;let r=this.token;this.update({...t,loadingMore:!0,error:void 0});try{let i=await e(t.products.length,this.pageSize);r===this.token&&this.update({...t,loadingMore:!1,...this.merge(t.products,i)})}catch(i){r===this.token&&this.update({...t,loadingMore:!1,error:x(i)})}}merge(t,e){let r=new Set(t.map(n=>n.sku)),i=e.products.filter(n=>!r.has(n.sku));return{products:[...t,...i],total:e.total,hasMore:e.products.length>0&&t.length+e.products.length<e.total}}update(t){this.state=t,this.onChange()}};var G=class extends b{constructor(){super(...arguments);this.quantity=0;this.open=e=>{ve(e,this.product.sku,this.product)}}render(){let{product:e,i18n:r}=this,i=e.available===!1;return a`<article class=${i?"unavailable":""} aria-label=${e.title}>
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
        ${xe(e)?a`<span class="badge">${r.localize("product.promo")}</span>`:p}
        ${i&&this.quantity<=0?p:a`<jumbo-quantity-stepper
                .sku=${e.sku}
                .label=${e.title}
                .quantity=${this.quantity}
                .spec=${e.quantity}
                .disabled=${i}
                .removeIcon=${!0}
                .i18n=${r}
              ></jumbo-quantity-stepper>`}
      </div>
      <div class="info">
        <h3 class="title">
          <button
            type="button"
            class="open"
            title=${r.localize("product.details",{title:e.title})}
            @click=${this.open}
          >
            ${e.title}
          </button>
        </h3>
        ${e.subtitle?a`<p class="subtitle">${e.subtitle}</p>`:p}
        <p class="prices">${de(e,r)}</p>
        ${i?a`<p class="unavailable-label">${r.localize("product.unavailable")}</p>`:a`<p class="unit">${ce(e,r)}</p>`}
      </div>
    </article>`}};G.styles=[$,y`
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
    `],l([u({attribute:!1})],G.prototype,"product",2),l([u({type:Number})],G.prototype,"quantity",2),l([u({attribute:!1})],G.prototype,"i18n",2),G=l([_("jumbo-product-tile")],G);var vr=Array.from({length:8},(o,t)=>t),W=class extends b{constructor(){super(...arguments);this.quantities=new Map}render(){let{state:e,i18n:r}=this;return e.loading?a`<div
        class="grid"
        aria-busy="true"
        aria-label=${r.localize("products.loading")}
      >
        ${vr.map(()=>a`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`)}
      </div>`:a`<ul class="grid">
        ${ne(e.products,i=>i.sku,i=>a`<li>
              <jumbo-product-tile
                .product=${i}
                .quantity=${this.quantities.get(i.sku)??0}
                .i18n=${r}
              ></jumbo-product-tile>
            </li>`)}
      </ul>
      ${e.products.length>0&&(e.hasMore||e.loadingMore)?a`<div class="more">
              <span class="shown"
                >${r.localize("products.shown",{shown:e.products.length,total:e.total})}</span
              >
              <button
                class="button"
                type="button"
                ?disabled=${e.loadingMore}
                @click=${this.loadMore}
              >
                ${r.localize(e.loadingMore?"products.loading":"products.load_more")}
              </button>
            </div>`:p}`}loadMore(){this.dispatchEvent(new CustomEvent("jumbo-load-more",{bubbles:!0,composed:!0}))}};W.styles=[$,y`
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
    `],l([u({attribute:!1})],W.prototype,"state",2),l([u({attribute:!1})],W.prototype,"quantities",2),l([u({attribute:!1})],W.prototype,"i18n",2),W=l([_("jumbo-product-grid")],W);var B=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new Q(()=>this.requestUpdate());this.started=!1}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.loader.load((r,i)=>this.api.earlierBought(r,i)))}render(){let{localize:e}=this.i18n,r=this.loader.state;return r.error&&r.products.length===0?T(e,r.error,()=>{this.loader.reload()}):r.loaded&&r.products.length===0?A({icon:"earlier",title:e("earlier.empty_title"),text:e("earlier.empty_text")}):a`<jumbo-product-grid
      .state=${r}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${()=>{this.loader.loadMore()}}
    ></jumbo-product-grid>`}};B.styles=[$,y`
      :host {
        display: block;
      }
    `],l([u({attribute:!1})],B.prototype,"api",2),l([u({attribute:!1})],B.prototype,"quantities",2),l([u({attribute:!1})],B.prototype,"i18n",2),l([u({type:Boolean})],B.prototype,"active",2),B=l([_("jumbo-earlier-view")],B);var xr=[0,1,2],S=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.adding=!1;this.loader=new Q(()=>this.requestUpdate());this.started=!1;this.token=0;this.addToken=0}willUpdate(e){e.has("api")&&(this.started=!1,this.selected=void 0),this.active&&!this.started&&(this.started=!0,this.loadLists())}render(){return this.selected?this.renderList(this.selected):this.renderLists()}renderLists(){let{localize:e}=this.i18n;return this.error?T(e,this.error,()=>{this.loadLists()}):this.lists?this.lists.length===0?A({icon:"lists",title:e("lists.empty_title"),text:e("lists.empty_text")}):a`<ul class="lists">
      ${this.lists.map(r=>a`<li>
            <button type="button" class="list" @click=${()=>this.select(r)}>
              <span class="list-icon">${f("lists")}</span>
              <span class="list-text">
                <span class="list-title">${r.title}</span>
                ${r.product_count===null?p:a`<span class="list-count"
                        >${e("lists.count",{count:r.product_count})}</span
                      >`}
              </span>
              ${f("chevron")}
            </button>
          </li>`)}
    </ul>`:a`<div class="lists" aria-busy="true" aria-label=${e("products.loading")}>
        ${xr.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderList(e){let{localize:r}=this.i18n,i=this.loader.state;return a`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${r("lists.back")}
          title=${r("lists.back")}
          @click=${this.back}
        >
          ${f("back")}
        </button>
        <h2>${e.title}</h2>
        ${i.products.length>0?a`<button
                type="button"
                class="button add-all"
                ?disabled=${this.adding}
                @click=${()=>{this.addAll(e)}}
              >
                ${f("basket")} ${r(this.adding?"lists.adding":"lists.add_all")}
              </button>`:p}
      </div>
      ${this.feedback?a`<p
              class="feedback ${this.feedback.error?"error":""}"
              role=${this.feedback.error?"alert":"status"}
            >
              ${f(this.feedback.error?"alert":"check")}
              <span>${this.feedback.text}</span>
            </p>`:p}
      ${i.error&&i.products.length===0?T(r,i.error,()=>{this.loader.reload()}):i.loaded&&i.products.length===0?A({icon:"lists",title:r("lists.list_empty_title"),text:r("lists.list_empty_text")}):a`<jumbo-product-grid
                .state=${i}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${()=>{this.loader.loadMore()}}
              ></jumbo-product-grid>`}`}async loadLists(){let e=++this.token;this.error=void 0,this.lists=void 0;try{let r=await this.api.lists();e===this.token&&(this.lists=r)}catch(r){e===this.token&&(this.error=x(r))}}async addAll(e){let{localize:r}=this.i18n,i=++this.addToken;this.adding=!0,this.feedback=void 0;try{let s=await this.api.addListToBasket(e.id);if(i!==this.addToken)return;let n=s.added.reduce((d,m)=>d+m.quantity,0),c=s.skipped.length;this.feedback={error:!1,text:[r("lists.added",{count:n}),...c>0?[r("lists.skipped",{count:c})]:[]].join(" ")}}catch(s){if(i!==this.addToken)return;let n=x(s);this.feedback={error:!0,text:n.kind==="unknown"?r("lists.add_failed"):Z(r,n)}}finally{i===this.addToken&&(this.adding=!1)}}select(e){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=e,this.loader.load((r,i)=>this.api.list(e.id,r,i)),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}back(){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=void 0,this.loader.reset()}};S.styles=[$,y`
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
    `],l([u({attribute:!1})],S.prototype,"api",2),l([u({attribute:!1})],S.prototype,"quantities",2),l([u({attribute:!1})],S.prototype,"i18n",2),l([u({type:Boolean})],S.prototype,"active",2),l([g()],S.prototype,"lists",2),l([g()],S.prototype,"error",2),l([g()],S.prototype,"selected",2),l([g()],S.prototype,"adding",2),l([g()],S.prototype,"feedback",2),S=l([_("jumbo-lists-view")],S);var It=new Set(["open","processing","out_for_delivery","ready_for_collection"]),_r=[0,1],I=class extends b{constructor(){super(...arguments);this.active=!1;this.subscribed=!1;this.token=0;this.retry=()=>{this.stop(),this.error=void 0,this.requestUpdate()}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.stop(),this.orders=void 0),this.active&&this.isConnected&&!this.subscribed&&this.subscribe()}render(){let{localize:e}=this.i18n;if(this.error)return T(e,this.error,this.retry);if(!this.orders)return a`<div class="orders" aria-busy="true" aria-label=${e("products.loading")}>
        ${_r.map(()=>a`<div class="skeleton order-skeleton" aria-hidden="true"></div>`)}
      </div>`;if(this.orders.length===0)return A({icon:"orders",title:e("orders.empty_title"),text:e("orders.empty_text")});let r=this.orders.filter(s=>It.has(s.stage)),i=this.orders.filter(s=>!It.has(s.stage));return a`${this.renderSection("orders.current",r)}
    ${this.renderSection("orders.recent",i)}`}renderSection(e,r){return r.length===0?p:a`<section>
      <h2>${this.i18n.localize(e)}</h2>
      <ul class="orders">
        ${r.map(i=>a`<li>${this.renderOrder(i)}</li>`)}
      </ul>
    </section>`}renderOrder(e){let{localize:r,language:i}=this.i18n,s=D(e.start),n=D(e.end),c=D(e.cutoff),d=O(e.total),m=e.delivery_type==="collection",k=e.stage??"unknown";return a`<article class="order" aria-label=${r("orders.number",{id:e.id})}>
      <header>
        <span class="kind">
          ${f(m?"store":"truck")}
          ${r(m?"orders.collection":"orders.home_delivery")}
        </span>
        <span class="stage stage-${k}">${r(`stage.${k}`)}</span>
      </header>
      ${s?a`<p class="slot">${Lt(s,n,i)}</p>`:p}
      ${this.renderEta(e)}
      ${e.stage==="open"&&c&&c.getTime()>Date.now()?a`<p class="cutoff">
              ${f("clock")}
              <span
                >${r("orders.change_until",{time:Ct(c,i)})}</span
              >
            </p>`:p}
      <footer>
        <span class="number">${r("orders.number",{id:e.id})}</span>
        ${d===void 0?p:a`<span class="total"
                >${r("orders.total")}
                <strong>${F(d,i,e.currency??"EUR")}</strong></span
              >`}
      </footer>
    </article>`}renderEta(e){let{localize:r,language:i}=this.i18n,s=e.eta;if(!s)return p;let n=D(s.start),c=D(s.end),d=[];return n&&c&&d.push(r("orders.eta",{start:ae(n,i),end:ae(c,i)})),s.stops_ahead!==null&&d.push(r("orders.stops_ahead",{count:s.stops_ahead})),d.length===0?p:a`<p class="eta">${f("truck")}<span>${d.join(" · ")}</span></p>`}async subscribe(){let e=++this.token;this.subscribed=!0,this.error=void 0;try{let r=await this.api.subscribeOrders(i=>{e===this.token&&(this.orders=i.orders)});e===this.token?this.unsubscribe=r:r()}catch(r){e===this.token&&(this.error=x(r))}}stop(){this.token++,this.subscribed=!1;let e=this.unsubscribe;this.unsubscribe=void 0,e&&new Promise(r=>{r(e())}).catch(()=>{})}};I.styles=[$,y`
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

      .total strong {
        margin-inline-start: 4px;
        font-size: 1rem;
        color: var(--primary-text-color);
        font-variant-numeric: tabular-nums;
      }
    `],l([u({attribute:!1})],I.prototype,"api",2),l([u({attribute:!1})],I.prototype,"i18n",2),l([u({type:Boolean})],I.prototype,"active",2),l([g()],I.prototype,"orders",2),l([g()],I.prototype,"error",2),I=l([_("jumbo-orders-view")],I);var $r=[0,1,2],R=class extends b{constructor(){super(...arguments);this.active=!1;this.started=!1;this.token=0}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.load())}render(){let{localize:e}=this.i18n;return this.error?T(e,this.error,()=>{this.load()}):this.promotions?this.promotions.length===0?A({icon:"tag",title:e("promotions.empty_title"),text:e("promotions.empty_text")}):a`<ul class="promotions">
      ${this.promotions.map(r=>a`<li>${this.renderPromotion(r)}</li>`)}
    </ul>`:a`<div
        class="promotions"
        aria-busy="true"
        aria-label=${e("products.loading")}
      >
        ${$r.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderPromotion(e){let{localize:r,language:i}=this.i18n,s=D(e.start),n=D(e.end),c;return s&&n?c=r("promotions.valid",{start:le(s,i),end:le(n,i)}):n&&(c=r("promotions.valid_until",{end:le(n,i)})),a`<article class="promotion">
      <span class="promotion-icon">${f("tag")}</span>
      <div class="text">
        <h3>${e.title??e.id}</h3>
        ${e.description?a`<p>${e.description}</p>`:p}
        ${c?a`<p class="validity">${c}</p>`:p}
      </div>
    </article>`}async load(){let e=++this.token;this.error=void 0,this.promotions=void 0;try{let r=await this.api.promotions();e===this.token&&(this.promotions=r)}catch(r){e===this.token&&(this.error=x(r))}}};R.styles=[$,y`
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
    `],l([u({attribute:!1})],R.prototype,"api",2),l([u({attribute:!1})],R.prototype,"i18n",2),l([u({type:Boolean})],R.prototype,"active",2),l([g()],R.prototype,"promotions",2),l([g()],R.prototype,"error",2),R=l([_("jumbo-promotions-view")],R);var kr=250,wr=2,P=class extends b{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.submitted="";this.suggestions=[];this.activeIndex=-1;this.open=!1;this.loader=new Q(()=>this.requestUpdate());this.suggestToken=0}disconnectedCallback(){super.disconnectedCallback(),this.cancelSuggestions()}render(){let{localize:e}=this.i18n,r=this.open&&this.suggestions.length>0;return a`<form role="search" @submit=${this.onSubmit}>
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
            aria-expanded=${r?"true":"false"}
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
                  ${f("close")}
                </button>`:p}
        </div>
        <ul
          id="suggestions"
          role="listbox"
          aria-label=${e("search.suggestions")}
          ?hidden=${!r}
        >
          ${this.suggestions.map((i,s)=>a`<li
                id="suggestion-${s}"
                role="option"
                aria-selected=${s===this.activeIndex?"true":"false"}
                @mousedown=${this.keepFocus}
                @click=${()=>this.search(i)}
              >
                ${f("search")}<span>${i}</span>
              </li>`)}
        </ul>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:e}=this.i18n,r=this.loader.state;return r.error&&r.products.length===0?T(e,r.error,()=>{this.loader.reload()}):this.submitted?r.loaded&&r.products.length===0?A({icon:"search",title:e("search.empty_title"),text:e("search.empty_text",{query:this.submitted})}):a`${r.loaded?a`<p class="count" role="status">
              ${e("search.results",{count:r.total})}
            </p>`:p}
      <jumbo-product-grid
        .state=${r}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${()=>{this.loader.loadMore()}}
      ></jumbo-product-grid>
      ${r.error?a`<p class="inline-error" role="alert">${e("error.unknown")}</p>`:p}`:A({icon:"search",title:e("search.start_title"),text:e("search.start_text")})}onSubmit(e){e.preventDefault(),this.search(this.suggestions[this.activeIndex]??this.query)}onInput(e){this.query=e.target.value,this.activeIndex=-1,this.cancelSuggestions();let r=this.query.trim();if(r.length<wr){this.suggestions=[];return}let i=this.suggestToken;this.timer=setTimeout(()=>{this.api.suggestions(r).then(s=>{i===this.suggestToken&&(this.suggestions=s,this.open=!0)},()=>{i===this.suggestToken&&(this.suggestions=[])})},kr)}onKeydown(e){let r=this.suggestions.length;if(e.key==="Escape"&&this.open)this.open=!1,this.activeIndex=-1,e.stopPropagation();else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&r>0){e.preventDefault(),this.open=!0;let i=e.key==="ArrowDown"?1:-1;this.activeIndex=(this.activeIndex+1+i+r+1)%(r+1)-1}}onFocus(){this.open=!0}onBlur(){this.open=!1,this.activeIndex=-1}keepFocus(e){e.preventDefault()}clear(){this.cancelSuggestions(),this.query="",this.submitted="",this.suggestions=[],this.activeIndex=-1,this.loader.reset(),this.renderRoot.querySelector("input")?.focus()}search(e){let r=e.trim();this.cancelSuggestions(),this.open=!1,this.activeIndex=-1,r&&(this.query=r,this.submitted=r,this.suggestions=[],this.loader.load((i,s)=>this.api.search(r,i,s)))}cancelSuggestions(){this.suggestToken++,clearTimeout(this.timer),this.timer=void 0}};P.styles=[$,y`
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
    `],l([u({attribute:!1})],P.prototype,"api",2),l([u({attribute:!1})],P.prototype,"quantities",2),l([u({attribute:!1})],P.prototype,"i18n",2),l([g()],P.prototype,"query",2),l([g()],P.prototype,"submitted",2),l([g()],P.prototype,"suggestions",2),l([g()],P.prototype,"activeIndex",2),l([g()],P.prototype,"open",2),P=l([_("jumbo-search-view")],P);var Rt=["A","B","C","D","E"],Er=[{field:"description",label:"detail.description"},{field:"preparation",label:"detail.preparation"},{field:"storage",label:"detail.storage"},{field:"origin",label:"detail.origin"},{field:"safety_warning",label:"detail.safety_warning"}],M=class extends b{constructor(){super(...arguments);this.sku="";this.preview=null;this.quantity=0;this.loadToken=0;this.retry=()=>{this.load()};this.close=()=>{this.dispatchEvent(new CustomEvent("jumbo-close-product",{bubbles:!0,composed:!0}))}}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}firstUpdated(){this.closeButton?.focus()}async load(){let e=++this.loadToken;this.detail=void 0,this.error=void 0;try{let r=await this.api.product(this.sku);e===this.loadToken&&(this.detail=r)}catch(r){e===this.loadToken&&(this.error=x(r))}}render(){let{localize:e}=this.i18n,r=this.detail??this.preview;return a`<section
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
      ${r?this.renderHero(r):p}
      ${this.error?T(e,this.error,this.retry):this.detail?this.renderDetails(this.detail):a`<div class="loading" aria-busy="true" aria-label=${e("products.loading")}>
                ${r?p:a`<div class="skeleton hero-skeleton"></div>`}
                <div class="skeleton line"></div>
                <div class="skeleton line short"></div>
                <div class="skeleton block"></div>
              </div>`}
    </section>`}renderHero(e){let{i18n:r}=this,i=e.available===!1;return a`<div class="hero">
      <div class="media">
        <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
        ${xe(e)?a`<span class="badge">${r.localize("product.promo")}</span>`:p}
      </div>
      <div class="summary">
        ${e.brand?a`<p class="brand">${e.brand}</p>`:p}
        <h2 id="detail-title">${e.title}</h2>
        ${e.subtitle?a`<p class="subtitle">${e.subtitle}</p>`:p}
        <p class="prices">${de(e,r)} ${ce(e,r)}</p>
        ${i?a`<p class="unavailable">${r.localize("product.unavailable")}</p>`:p}
        ${this.detail?this.renderNutriScore(this.detail.nutri_score):p}
        ${i&&this.quantity<=0?p:a`<jumbo-quantity-stepper
                .sku=${e.sku}
                .label=${e.title}
                .quantity=${this.quantity}
                .spec=${e.quantity}
                .disabled=${i}
                .removeIcon=${!0}
                .i18n=${r}
              ></jumbo-quantity-stepper>`}
      </div>
    </div>`}renderNutriScore(e){return!e||!Rt.includes(e)?p:a`<div
      class="nutri-score"
      role="img"
      aria-label=${this.i18n.localize("detail.nutri_score",{score:e})}
    >
      ${Rt.map(r=>a`<span class="score-${r.toLowerCase()} ${r===e?"active":""}"
            >${r}</span
          >`)}
    </div>`}renderDetails(e){let{localize:r}=this.i18n,{contains:i,may_contain:s}=e.allergens,n=Er.filter(({field:d})=>e[d]),c=i.length>0||s.length>0||e.ingredients.length>0||n.length;return a`<div class="details">
      ${i.length>0||s.length>0?a`<section class="allergens">
              <h3>${r("detail.allergens")}</h3>
              ${this.renderAllergens("contains",r("detail.contains"),i)}
              ${this.renderAllergens("may-contain",r("detail.may_contain"),s)}
            </section>`:p}
      ${e.ingredients.length>0?a`<section class="ingredients">
              <h3>${r("detail.ingredients")}</h3>
              <p>${e.ingredients.join(", ")}</p>
            </section>`:p}
      ${n.map(({field:d,label:m})=>a`<section class=${d.replace("_","-")}>
            <h3>${r(m)}</h3>
            <p>${e[d]}</p>
          </section>`)}
      ${c?p:a`<p class="no-details">${r("detail.no_details")}</p>`}
      <footer>
        ${e.ean?a`<span class="ean">${r("detail.barcode")}: ${e.ean}</span>`:p}
        ${e.link?.startsWith("https://")?a`<a class="button" href=${e.link} target="_blank" rel="noopener noreferrer"
                >${r("detail.view_on_jumbo")}</a
              >`:p}
      </footer>
    </div>`}renderAllergens(e,r,i){return i.length===0?p:a`<div class="allergen-group ${e}">
      <span class="allergen-label">${r}</span>
      <ul>
        ${i.map(s=>a`<li>${s}</li>`)}
      </ul>
    </div>`}onKeydown(e){e.key==="Escape"&&(e.stopPropagation(),this.close())}};M.styles=[$,y`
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
    `],l([u({attribute:!1})],M.prototype,"api",2),l([u()],M.prototype,"sku",2),l([u({attribute:!1})],M.prototype,"preview",2),l([u({type:Number})],M.prototype,"quantity",2),l([u({attribute:!1})],M.prototype,"i18n",2),l([g()],M.prototype,"detail",2),l([g()],M.prototype,"error",2),l([yt(".close")],M.prototype,"closeButton",2),M=l([_("jumbo-product-detail")],M);function zt(o,t){return o.toast?a`<div class="toast" role="alert">
    <span>${o.toast}</span>
    <button
      type="button"
      aria-label=${t.localize("error.dismiss")}
      @click=${o.dismissToast}
    >
      ${f("close")}
    </button>
  </div>`:p}function qt(o,t){let{api:e,detail:r}=o;return!e||!r?p:a`<div
    class="content"
    @jumbo-set-quantity=${o.onSetQuantity}
    @jumbo-close-product=${o.closeProduct}
  >
    <jumbo-product-detail
      .api=${e}
      .sku=${r.sku}
      .preview=${r.product}
      .quantity=${o.snapshot?.quantities.get(r.sku)??0}
      .i18n=${t}
    ></jumbo-product-detail>
  </div>`}var Nt=y`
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
`;var H=class extends b{constructor(){super(...arguments);this.active=!1;this.draft="";this.subscribed=!1;this.token=0}connectedCallback(){super.connectedCallback(),this.hasUpdated&&this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&(this.stop(),this.items=void 0),this.active&&this.isConnected&&!this.subscribed&&this.subscribe()}render(){let{localize:e}=this.i18n;return a`<section aria-labelledby="shopping-title">
      <h2 id="shopping-title">${f("shopping_list")} ${e("shopping.title")}</h2>
      ${this.entityId===void 0&&this.subscribed&&!this.error?a`<p class="note">${e("shopping.unavailable")}</p>`:this.renderList()}
    </section>`}renderList(){let{localize:e}=this.i18n,r=this.items;return a`<form class="add" @submit=${this.onAdd}>
        <input
          type="text"
          aria-label=${e("shopping.add_label")}
          placeholder=${e("shopping.add_placeholder")}
          .value=${this.draft}
          ?disabled=${!this.entityId}
          @input=${i=>{this.draft=i.target.value}}
        />
        <button type="submit" class="button" ?disabled=${!this.entityId||!this.draft.trim()}>
          ${e("shopping.add")}
        </button>
      </form>
      ${this.error?a`<p class="feedback error" role="alert">
              ${f("alert")}<span>${this.error}</span>
            </p>`:p}
      ${r===void 0?a`<div class="skeleton row" aria-hidden="true"></div>`:r.length===0?a`<p class="note">${e("shopping.empty")}</p>`:a`<ul class="items">
                ${ne(r,i=>i.uid,i=>this.renderItem(i))}
              </ul>`}`}renderItem(e){let{localize:r}=this.i18n,i=e.status==="completed";return a`<li class=${i?"done":""}>
      <button
        type="button"
        class="check"
        role="checkbox"
        aria-checked=${i?"true":"false"}
        @click=${()=>{this.change(()=>this.api.setTodoItemDone(this.entity,e.uid,!i))}}
      >
        ${f(i?"checkbox_marked":"checkbox")}
        <span class="summary">${e.summary}</span>
      </button>
      <button
        type="button"
        class="remove"
        aria-label=${r("shopping.remove",{item:e.summary})}
        title=${r("shopping.remove",{item:e.summary})}
        @click=${()=>{this.change(()=>this.api.removeTodoItem(this.entity,e.uid))}}
      >
        ${f("remove")}
      </button>
    </li>`}get entity(){return this.entityId??""}async onAdd(e){e.preventDefault();let r=this.draft.trim();!r||!this.entityId||await this.change(()=>this.api.addTodoItem(this.entity,r))&&(this.draft="")}async change(e){this.error=void 0;try{return await e(),!0}catch(r){let i=x(r),{localize:s}=this.i18n;return this.error=i.kind==="unknown"?s("shopping.change_failed"):Z(s,i),!1}}async subscribe(){let e=++this.token;if(this.subscribed=!0,this.error=void 0,this.entityId=this.api.shoppingListEntityId(),this.entityId!==void 0)try{let r=await this.api.subscribeTodoItems(this.entityId,i=>{e===this.token&&(this.items=i)});e===this.token?this.unsubscribe=r:r()}catch(r){e===this.token&&(this.error=Z(this.i18n.localize,x(r)))}}stop(){this.token++,this.subscribed=!1;let e=this.unsubscribe;this.unsubscribe=void 0,e&&new Promise(r=>{r(e())}).catch(()=>{})}};H.styles=[$,y`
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
    `],l([u({attribute:!1})],H.prototype,"api",2),l([u({attribute:!1})],H.prototype,"i18n",2),l([u({type:Boolean})],H.prototype,"active",2),l([g()],H.prototype,"entityId",2),l([g()],H.prototype,"items",2),l([g()],H.prototype,"error",2),l([g()],H.prototype,"draft",2),H=l([_("jumbo-shopping-list-view")],H);var Ut=5e3,Ar=6e4,ze=class{constructor(t){this.api=t;this.wanted=new Map;this.inFlight=new Set;this.listeners=new Set;this.errorListeners=new Set;this.connectToken=0;this.retryDelay=Ut}get snapshot(){return this.cached??=this.buildSnapshot(),this.cached}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}onChangeFailed(t){return this.errorListeners.add(t),()=>this.errorListeners.delete(t)}async connect(){let t=++this.connectToken;clearTimeout(this.retryTimer),this.disconnectSubscription();try{this.readyCleanup??=this.api.onConnectionReady(()=>{this.connect()});let e=await this.api.subscribeBasket(r=>{t===this.connectToken&&(this.basket=r,this.error=void 0,this.notify())});t===this.connectToken?(this.unsubscribe=e,this.retryDelay=Ut):this.release(e)}catch(e){if(t!==this.connectToken)return;this.error=x(e),this.error.kind==="unavailable"&&(this.retryTimer=setTimeout(()=>{this.connect()},this.retryDelay),this.retryDelay=Math.min(this.retryDelay*2,Ar)),this.notify()}}disconnect(){this.connectToken++,clearTimeout(this.retryTimer),this.readyCleanup?.(),this.readyCleanup=void 0,this.disconnectSubscription()}quantityOf(t){return this.snapshot.quantities.get(t)??0}setQuantity(t,e){this.wanted.set(t,Math.max(e,0)),this.notify(),this.inFlight.has(t)||this.flush(t)}async flush(t){this.inFlight.add(t);try{for(;;){let e=this.wanted.get(t);if(e===void 0)return;let r;try{r=await this.api.setQuantity(t,e)}catch(i){this.wanted.delete(t),this.notify();let s=x(i);this.errorListeners.forEach(n=>n(s,t));return}if(this.basket=r,this.error=void 0,this.wanted.get(t)===e){this.wanted.delete(t),this.notify();return}this.notify()}}finally{this.inFlight.delete(t)}}disconnectSubscription(){let t=this.unsubscribe;this.unsubscribe=void 0,t&&this.release(t)}release(t){new Promise(e=>{e(t())}).catch(()=>{})}notify(){this.cached=void 0;let t=this.snapshot;this.listeners.forEach(e=>e(t))}buildSnapshot(){let t=new Map,e=[];for(let i of this.basket?.lines??[]){let s=this.wanted.get(i.sku)??i.quantity;s>0&&(t.set(i.sku,s),e.push(s===i.quantity?i:{...i,quantity:s}))}let r=0;for(let[i,s]of this.wanted)s>0&&!t.has(i)&&(t.set(i,s),r++);return{basket:this.basket,lines:e,quantities:t,lineCount:e.length+r,pending:this.wanted.size>0,error:this.error}}};var Tr=6e3,qe=class{constructor(t,e){this.host=t;this.localize=e;this.storeCleanup=[];this.token=0;this.onSetQuantity=t=>{this.store?.setQuantity(t.detail.sku,t.detail.quantity)};this.onOpenProduct=t=>{let[e]=t.composedPath();this.detailOpener=e instanceof HTMLElement?e:void 0,this.detail=t.detail,this.host.requestUpdate()};this.closeProduct=()=>{this.detail=void 0;let t=this.detailOpener;this.detailOpener=void 0,this.host.requestUpdate(),this.host.updateComplete.then(()=>t?.focus())};this.dismissToast=()=>{clearTimeout(this.toastTimer),this.toast=void 0,this.host.requestUpdate()};t.addController(this)}hostDisconnected(){this.stop(),clearTimeout(this.toastTimer)}async start(t){let e=++this.token,r=this.host.hass;if(!r)return;this.teardownStore(),this.setupError=void 0,this.api=void 0,this.snapshot=void 0,this.detail=void 0,this.host.requestUpdate();let i;try{i=t||await Ht(r)}catch(c){e===this.token&&(this.setupError=x(c),this.host.requestUpdate());return}if(e!==this.token)return;let s=new Re(()=>{if(!this.host.hass)throw new L("unavailable");return this.host.hass},i),n=new ze(s);this.storeCleanup=[n.subscribe(c=>{this.snapshot=c,this.host.requestUpdate()}),n.onChangeFailed(c=>{this.showError(this.localize()("error.change_failed"),c)})],this.store=n,this.api=s,this.snapshot=n.snapshot,this.host.requestUpdate(),await n.connect()}stop(){this.token++,this.teardownStore()}showError(t,e){let r=e.kind==="unknown"?"":` ${Z(this.localize(),e)}`;this.toast=`${t}${r}`,clearTimeout(this.toastTimer),this.toastTimer=setTimeout(this.dismissToast,Tr),this.host.requestUpdate()}teardownStore(){this.storeCleanup.forEach(t=>t()),this.storeCleanup=[],this.store?.disconnect(),this.store=void 0}};var Ot={"card.name":"Jumbo","card.description":"Search products and manage your Jumbo basket.","tab.search":"Search","tab.basket":"Basket","tab.earlier":"Previously bought","tab.lists":"Lists","tab.basket_count":"{count} in basket","search.label":"Search products","search.placeholder":"What are you looking for?","search.submit":"Search","search.clear":"Clear search","search.suggestions":"Suggestions","search.start_title":"Find your groceries","search.start_text":"Search for a product to add it to your basket.","search.empty_title":"Nothing found","search.empty_text":'No products match "{query}".',"search.results":"{count} results","products.load_more":"Load more","products.loading":"Loading…","products.shown":"{shown} of {total}","product.add":"Add {title} to basket","product.increase":"One more of {title}","product.decrease":"One less of {title}","product.remove":"Remove {title} from basket","product.quantity":"Quantity of {title}: {quantity}","product.unavailable":"Unavailable","product.promo":"Offer","product.unknown":"Unknown product","product.old_price":"Was {price}","product.price_now":"Now {price}","product.details":"Details of {title}","detail.close":"Close details","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergens","detail.contains":"Contains","detail.may_contain":"May contain","detail.ingredients":"Ingredients","detail.description":"Description","detail.storage":"Storage","detail.preparation":"Preparation and use","detail.origin":"Origin","detail.safety_warning":"Safety warning","detail.barcode":"Barcode","detail.view_on_jumbo":"View on jumbo.com","detail.no_details":"Jumbo has no further details for this product.","basket.empty_title":"Your basket is empty","basket.empty_text":"Add products from Search, Previously bought or your lists.","basket.lines":"Products in your basket","basket.item_total":"Products","basket.discount":"Discount","basket.total":"Total","basket.minimum_title":"Home delivery","basket.minimum_reached":"Minimum order amount of {amount} reached","basket.minimum_remaining":"{remaining} more for the minimum of {amount}","basket.updating":"Updating…","earlier.empty_title":"Nothing bought yet","earlier.empty_text":"Products you bought before show up here.","lists.empty_title":"No lists","lists.empty_text":"Lists you make in the Jumbo app show up here.","lists.back":"All lists","lists.count":"{count} products","lists.list_empty_title":"This list is empty","lists.list_empty_text":"Add products to this list in the Jumbo app.","lists.add_all":"Add all to basket","lists.adding":"Adding…","lists.added":"Added {count} products to your basket.","lists.skipped":"{count} unavailable products were skipped.","lists.add_failed":"The list could not be added to the basket.","error.title":"Something went wrong","error.retry":"Try again","error.dismiss":"Dismiss","error.not_set_up_title":"Jumbo is not set up","error.not_set_up":"Add the Jumbo integration in Settings > Devices & services first.","error.not_loaded_title":"Jumbo is not loaded","error.not_loaded":"The Jumbo integration is not loaded. Check it in Settings > Devices & services.","error.multiple_entries_title":"Choose an account","error.multiple_entries":"There is more than one Jumbo account. Pick one in the card settings.","error.not_found":"The Jumbo account of this card no longer exists. Pick one in the card settings.","error.auth_failed":"Jumbo needs you to log in again. Open the integration to reauthenticate.","error.unavailable":"Jumbo cannot be reached right now.","error.invalid":"Jumbo refused the request.","error.product_not_found":"Jumbo does not know this product.","error.action_failed":"The action failed.","error.unknown":"An unexpected error occurred.","error.change_failed":"The basket could not be changed.","editor.entry":"Jumbo account","editor.entry_helper":"Leave empty to use the only Jumbo account.","panel.title":"Jumbo","panel.account":"Jumbo account","panel.sections":"Jumbo sections","panel.tab.shop":"Shop","panel.tab.orders":"Orders","panel.tab.promotions":"Offers","basket.empty_basket":"Empty basket","basket.empty_confirm":"Remove all {count} products from your basket?","basket.empty_cancel":"Cancel","basket.emptying":"Emptying…","basket.empty_failed":"The basket could not be emptied.","orders.current":"Current orders","orders.recent":"Recent orders","orders.empty_title":"No orders","orders.empty_text":"Orders you place in the Jumbo app show up here.","orders.home_delivery":"Delivery","orders.collection":"Pickup","orders.number":"Order {id}","orders.total":"Total","orders.change_until":"Change until {time}","orders.eta":"Expected between {start} and {end}","orders.stops_ahead":"{count} stops before yours","stage.open":"Open","stage.processing":"Being prepared","stage.out_for_delivery":"Out for delivery","stage.ready_for_collection":"Ready for collection","stage.delivered":"Delivered","stage.collected":"Collected","stage.cancelled":"Cancelled","stage.not_delivered":"Not delivered","stage.not_collected":"Not collected","stage.unknown":"Unknown","shopping.title":"Shopping list","shopping.add_label":"Add to the shopping list","shopping.add_placeholder":"Add an item","shopping.add":"Add","shopping.empty":"Your shopping list is empty.","shopping.unavailable":"The shopping list entity is disabled. Enable it to use the shopping list here.","shopping.remove":"Remove {item}","shopping.change_failed":"The shopping list could not be changed.","lists.product_lists":"Product lists","promotions.empty_title":"No personal offers","promotions.empty_text":"Personal offers from Jumbo show up here.","promotions.valid":"Valid from {start} to {end}","promotions.valid_until":"Valid until {end}"},Sr={"card.name":"Jumbo","card.description":"Zoek producten en beheer je Jumbo-winkelmandje.","tab.search":"Zoeken","tab.basket":"Mandje","tab.earlier":"Eerder gekocht","tab.lists":"Lijstjes","tab.basket_count":"{count} in mandje","search.label":"Producten zoeken","search.placeholder":"Waar ben je naar op zoek?","search.submit":"Zoeken","search.clear":"Zoekopdracht wissen","search.suggestions":"Suggesties","search.start_title":"Vind je boodschappen","search.start_text":"Zoek een product om het aan je mandje toe te voegen.","search.empty_title":"Niets gevonden","search.empty_text":'Geen producten gevonden voor "{query}".',"search.results":"{count} resultaten","products.load_more":"Meer laden","products.loading":"Laden…","products.shown":"{shown} van {total}","product.add":"{title} aan mandje toevoegen","product.increase":"Eén {title} erbij","product.decrease":"Eén {title} minder","product.remove":"{title} uit mandje verwijderen","product.quantity":"Aantal {title}: {quantity}","product.unavailable":"Niet beschikbaar","product.promo":"Aanbieding","product.unknown":"Onbekend product","product.old_price":"Was {price}","product.price_now":"Nu {price}","product.details":"Details van {title}","detail.close":"Details sluiten","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergenen","detail.contains":"Bevat","detail.may_contain":"Kan bevatten","detail.ingredients":"Ingrediënten","detail.description":"Omschrijving","detail.storage":"Bewaren","detail.preparation":"Bereiding en gebruik","detail.origin":"Herkomst","detail.safety_warning":"Veiligheidswaarschuwing","detail.barcode":"Barcode","detail.view_on_jumbo":"Bekijk op jumbo.com","detail.no_details":"Jumbo heeft geen verdere details over dit product.","basket.empty_title":"Je mandje is leeg","basket.empty_text":"Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.","basket.lines":"Producten in je mandje","basket.item_total":"Producten","basket.discount":"Korting","basket.total":"Totaal","basket.minimum_title":"Thuisbezorging","basket.minimum_reached":"Minimaal bestelbedrag van {amount} bereikt","basket.minimum_remaining":"Nog {remaining} tot het minimum van {amount}","basket.updating":"Bijwerken…","earlier.empty_title":"Nog niets gekocht","earlier.empty_text":"Producten die je eerder kocht, verschijnen hier.","lists.empty_title":"Geen lijstjes","lists.empty_text":"Lijstjes die je in de Jumbo-app maakt, verschijnen hier.","lists.back":"Alle lijstjes","lists.count":"{count} producten","lists.list_empty_title":"Dit lijstje is leeg","lists.list_empty_text":"Voeg in de Jumbo-app producten toe aan dit lijstje.","lists.add_all":"Alles in mandje","lists.adding":"Toevoegen…","lists.added":"{count} producten aan je mandje toegevoegd.","lists.skipped":"{count} niet-beschikbare producten overgeslagen.","lists.add_failed":"Het lijstje kon niet aan je mandje worden toegevoegd.","error.title":"Er ging iets mis","error.retry":"Opnieuw proberen","error.dismiss":"Sluiten","error.not_set_up_title":"Jumbo is niet ingesteld","error.not_set_up":"Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.","error.not_loaded_title":"Jumbo is niet geladen","error.not_loaded":"De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.","error.multiple_entries_title":"Kies een account","error.multiple_entries":"Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.","error.not_found":"Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.","error.auth_failed":"Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.","error.unavailable":"Jumbo is nu niet bereikbaar.","error.invalid":"Jumbo heeft het verzoek geweigerd.","error.product_not_found":"Jumbo kent dit product niet.","error.action_failed":"De actie is mislukt.","error.unknown":"Er is een onverwachte fout opgetreden.","error.change_failed":"Het mandje kon niet worden aangepast.","editor.entry":"Jumbo-account","editor.entry_helper":"Laat leeg om het enige Jumbo-account te gebruiken.","panel.title":"Jumbo","panel.account":"Jumbo-account","panel.sections":"Jumbo-onderdelen","panel.tab.shop":"Winkelen","panel.tab.orders":"Bestellingen","panel.tab.promotions":"Aanbiedingen","basket.empty_basket":"Mandje legen","basket.empty_confirm":"Alle {count} producten uit je mandje verwijderen?","basket.empty_cancel":"Annuleren","basket.emptying":"Legen…","basket.empty_failed":"Het mandje kon niet worden geleegd.","orders.current":"Lopende bestellingen","orders.recent":"Recente bestellingen","orders.empty_title":"Geen bestellingen","orders.empty_text":"Bestellingen die je in de Jumbo-app plaatst, verschijnen hier.","orders.home_delivery":"Bezorging","orders.collection":"Ophalen","orders.number":"Bestelling {id}","orders.total":"Totaal","orders.change_until":"Wijzigen kan tot {time}","orders.eta":"Verwacht tussen {start} en {end}","orders.stops_ahead":"Nog {count} stops voor jou","stage.open":"Open","stage.processing":"In behandeling","stage.out_for_delivery":"Onderweg","stage.ready_for_collection":"Klaar voor ophalen","stage.delivered":"Bezorgd","stage.collected":"Opgehaald","stage.cancelled":"Geannuleerd","stage.not_delivered":"Niet bezorgd","stage.not_collected":"Niet opgehaald","stage.unknown":"Onbekend","shopping.title":"Boodschappenlijstje","shopping.add_label":"Aan het boodschappenlijstje toevoegen","shopping.add_placeholder":"Iets toevoegen","shopping.add":"Toevoegen","shopping.empty":"Je boodschappenlijstje is leeg.","shopping.unavailable":"De entiteit van het boodschappenlijstje is uitgeschakeld. Schakel deze in om het lijstje hier te gebruiken.","shopping.remove":"{item} verwijderen","shopping.change_failed":"Het boodschappenlijstje kon niet worden aangepast.","lists.product_lists":"Productlijstjes","promotions.empty_title":"Geen persoonlijke aanbiedingen","promotions.empty_text":"Persoonlijke aanbiedingen van Jumbo verschijnen hier.","promotions.valid":"Geldig van {start} tot {end}","promotions.valid_until":"Geldig tot {end}"},Cr={en:Ot,nl:Sr};function Dt(o){return o?.locale?.language??o?.language??"en"}function Bt(o){let t=o.toLowerCase().split(/[-_]/)[0]??"en",e=Cr[t]??Ot;return(r,i)=>{let s=e[r];return i?s.replace(/\{(\w+)\}/g,(n,c)=>c in i?String(i[c]):n):s}}var Ft=[{id:"shop",icon:"search",label:"panel.tab.shop"},{id:"earlier",icon:"earlier",label:"tab.earlier"},{id:"basket",icon:"basket",label:"tab.basket"},{id:"orders",icon:"orders",label:"panel.tab.orders"},{id:"lists",icon:"lists",label:"tab.lists"},{id:"promotions",icon:"tag",label:"panel.tab.promotions"}],Vt="/jumbo",Kt="jumbo-panel-entry";function Lr(o){let t=o?.split("/")[1];return Ft.find(e=>e.id===t)?.id??"shop"}var C=class extends b{constructor(){super(...arguments);this.narrow=!1;this.localTab="shop";this.confirmEmpty=!1;this.emptying=!1;this.session=new qe(this,()=>this.i18n.localize);this.needsEntries=!0;this.retry=()=>{this.entriesError?(this.needsEntries=!0,this.entriesError=void 0):this.startedEntry=void 0,this.requestUpdate()};this.askEmpty=()=>{this.confirmEmpty=!0,this.updateComplete.then(()=>this.renderRoot.querySelector(".basket-actions .cancel")?.focus())};this.cancelEmpty=()=>{this.confirmEmpty=!1}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&(this.startedEntry=void 0,this.requestUpdate())}willUpdate(e){this.hass&&(this.needsEntries&&(this.needsEntries=!1,this.loadEntries()),this.entryId&&this.entryId!==this.startedEntry&&(this.startedEntry=this.entryId,this.confirmEmpty=!1,this.session.start(this.entryId)),e.has("route")&&(this.confirmEmpty=!1))}updated(e){(e.has("route")||e.has("localTab"))&&this.renderRoot.querySelector('.tab[aria-current="page"]')?.scrollIntoView({block:"nearest",inline:"nearest"})}get i18n(){let e=Dt(this.hass);return this.i18nCache?.language!==e&&(this.i18nCache={language:e,localize:Bt(e)}),this.i18nCache}get tab(){return this.route?Lr(this.route.path):this.localTab}render(){if(!this.hass)return a``;let e=this.i18n,{session:r}=this,i=this.entriesError??r.setupError??r.snapshot?.error;return a`<div class="toolbar">
        <ha-menu-button .hass=${this.hass} .narrow=${this.narrow}></ha-menu-button>
        <h1>${e.localize("panel.title")}</h1>
        ${this.renderEntryPicker(e)}
      </div>
      ${i?p:this.renderTabs(e)}
      <div class="page">
        <div class="surface">
          ${i?T(e.localize,i,this.retry):a`${this.renderViews(e)} ${qt(r,e)}`}
          ${zt(r,e)}
        </div>
      </div>`}renderEntryPicker(e){let r=this.entries;return!r||r.length<2?p:a`<select
      class="entry"
      aria-label=${e.localize("panel.account")}
      .value=${this.entryId??""}
      @change=${this.onEntryChange}
    >
      ${r.map(i=>a`<option value=${i.entry_id} ?selected=${i.entry_id===this.entryId}>
            ${i.title}
          </option>`)}
    </select>`}renderTabs(e){let r=this.session.snapshot?.lineCount??0,i=this.route?.prefix??Vt;return a`<nav class="tabs" aria-label=${e.localize("panel.sections")}>
      ${Ft.map(s=>{let n=s.id===this.tab,c=s.id==="basket"&&r>0;return a`<a
          href="${i}/${s.id}"
          class="tab"
          id="tab-${s.id}"
          aria-current=${n?"page":"false"}
          @click=${d=>this.onTabClick(d,s.id)}
        >
          <span class="tab-icon ${c?"has-badge":""}">
            ${f(s.icon)}
            ${c?a`<span class="badge" aria-hidden="true">${r>99?"99+":r}</span>`:p}
          </span>
          <span class="tab-label">${e.localize(s.label)}</span>
          ${c?a`<span class="sr-only">${e.localize("tab.basket_count",{count:r})}</span>`:p}
        </a>`})}
    </nav>`}renderViews(e){let{session:r,tab:i}=this,{api:s,snapshot:n,detail:c}=r;if(!s||!n)return a`<div class="starting" aria-busy="true">
        <div class="skeleton bar"></div>
        <div class="skeleton block"></div>
      </div>`;let d=n.quantities;return a`<div
      class="content"
      ?hidden=${c!==void 0}
      @jumbo-set-quantity=${r.onSetQuantity}
      @jumbo-open-product=${r.onOpenProduct}
    >
      <div id="view-shop" ?hidden=${i!=="shop"}>
        <jumbo-search-view .api=${s} .quantities=${d} .i18n=${e}></jumbo-search-view>
      </div>
      <div id="view-earlier" ?hidden=${i!=="earlier"}>
        <jumbo-earlier-view
          .api=${s}
          .quantities=${d}
          .i18n=${e}
          .active=${i==="earlier"}
        ></jumbo-earlier-view>
      </div>
      <div id="view-basket" ?hidden=${i!=="basket"}>
        ${this.renderEmptyBasket(e)}
        <jumbo-basket-view .snapshot=${n} .i18n=${e}></jumbo-basket-view>
      </div>
      <div id="view-orders" ?hidden=${i!=="orders"}>
        <jumbo-orders-view
          .api=${s}
          .i18n=${e}
          .active=${i==="orders"}
        ></jumbo-orders-view>
      </div>
      <div id="view-lists" ?hidden=${i!=="lists"}>
        <jumbo-shopping-list-view
          .api=${s}
          .i18n=${e}
          .active=${i==="lists"}
        ></jumbo-shopping-list-view>
        <h2 class="lists-title">${f("lists")} ${e.localize("lists.product_lists")}</h2>
        <jumbo-lists-view
          .api=${s}
          .quantities=${d}
          .i18n=${e}
          .active=${i==="lists"}
        ></jumbo-lists-view>
      </div>
      <div id="view-promotions" ?hidden=${i!=="promotions"}>
        <jumbo-promotions-view
          .api=${s}
          .i18n=${e}
          .active=${i==="promotions"}
        ></jumbo-promotions-view>
      </div>
    </div>`}renderEmptyBasket(e){let{localize:r}=e,i=this.session.snapshot?.lines.length??0;return i===0?p:this.confirmEmpty?a`<div class="basket-actions confirm" role="alertdialog" aria-labelledby="empty-text">
      <span id="empty-text">${r("basket.empty_confirm",{count:i})}</span>
      <button
        type="button"
        class="button cancel"
        ?disabled=${this.emptying}
        @click=${this.cancelEmpty}
      >
        ${r("basket.empty_cancel")}
      </button>
      <button
        type="button"
        class="button danger"
        ?disabled=${this.emptying}
        @click=${()=>{this.emptyBasket()}}
      >
        ${r(this.emptying?"basket.emptying":"basket.empty_basket")}
      </button>
    </div>`:a`<div class="basket-actions">
        <button type="button" class="button empty" @click=${this.askEmpty}>
          ${f("remove")} ${r("basket.empty_basket")}
        </button>
      </div>`}async loadEntries(){let e=this.hass;if(!e)return;this.entriesError=void 0;let r;try{r=await Xe(e)}catch(n){this.entriesError=x(n);return}let i=r.filter(n=>n.state==="loaded");if(i.length===0){this.entriesError=new L(r.length===0?"not_set_up":"not_loaded");return}let s=Pr();this.entries=i,this.entryId=i.find(n=>n.entry_id===s)?.entry_id??i[0]?.entry_id}onEntryChange(e){let r=e.target.value;this.entryId=r;try{localStorage.setItem(Kt,r)}catch{}}onTabClick(e,r){if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||(e.preventDefault(),this.localTab=r,r===this.tab))return;let i=this.route?.prefix??Vt;history.pushState(null,"",`${i}/${r}`),window.dispatchEvent(new CustomEvent("location-changed",{detail:{replace:!1}}))}async emptyBasket(){let e=this.session.api;if(e){this.emptying=!0;try{await e.emptyBasket(),this.confirmEmpty=!1}catch(r){this.session.showError(this.i18n.localize("basket.empty_failed"),x(r))}finally{this.emptying=!1}}}};C.styles=[$,Nt,y`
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
    `],l([u({attribute:!1})],C.prototype,"hass",2),l([u({type:Boolean})],C.prototype,"narrow",2),l([u({attribute:!1})],C.prototype,"route",2),l([g()],C.prototype,"entries",2),l([g()],C.prototype,"entryId",2),l([g()],C.prototype,"entriesError",2),l([g()],C.prototype,"localTab",2),l([g()],C.prototype,"confirmEmpty",2),l([g()],C.prototype,"emptying",2),C=l([_("jumbo-panel")],C);function Pr(){try{return localStorage.getItem(Kt)}catch{return null}}
