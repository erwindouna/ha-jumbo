var zt=Object.defineProperty;var Nt=Object.getOwnPropertyDescriptor;var d=(s,t,e,i)=>{for(var r=i>1?void 0:i?Nt(t,e):t,o=s.length-1,n;o>=0;o--)(n=s[o])&&(r=(i?n(t,e,r):n(r))||r);return i&&r&&zt(t,e,r),r};var _e=globalThis,$e=_e.ShadowRoot&&(_e.ShadyCSS===void 0||_e.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ze=Symbol(),Xe=new WeakMap,de=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==ze)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if($e&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=Xe.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Xe.set(e,t))}return t}toString(){return this.cssText}},et=s=>new de(typeof s=="string"?s:s+"",void 0,ze),f=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,r,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[o+1],s[0]);return new de(e,s,ze)},tt=(s,t)=>{if($e)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),r=_e.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=e.cssText,s.appendChild(i)}},Ne=$e?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return et(e)})(s):s;var{is:Ot,defineProperty:Dt,getOwnPropertyDescriptor:Ut,getOwnPropertyNames:Bt,getOwnPropertySymbols:Ft,getPrototypeOf:Zt}=Object,ke=globalThis,it=ke.trustedTypes,Kt=it?it.emptyScript:"",Gt=ke.reactiveElementPolyfillSupport,ce=(s,t)=>s,pe={toAttribute(s,t){switch(t){case Boolean:s=s?Kt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},we=(s,t)=>!Ot(s,t),rt={attribute:!0,type:String,converter:pe,reflect:!1,useDefault:!1,hasChanged:we};Symbol.metadata??=Symbol("metadata"),ke.litPropertyMetadata??=new WeakMap;var M=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=rt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),r=this.getPropertyDescriptor(t,i,e);r!==void 0&&Dt(this.prototype,t,r)}}static getPropertyDescriptor(t,e,i){let{get:r,set:o}=Ut(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:r,set(n){let p=r?.call(this);o?.call(this,n),this.requestUpdate(t,p,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??rt}static _$Ei(){if(this.hasOwnProperty(ce("elementProperties")))return;let t=Zt(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ce("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ce("properties"))){let e=this.properties,i=[...Bt(e),...Ft(e)];for(let r of i)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,r]of e)this.elementProperties.set(i,r)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let r=this._$Eu(e,i);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let r of i)e.unshift(Ne(r))}else t!==void 0&&e.push(Ne(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return tt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,i);if(r!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:pe).toAttribute(e,i.type);this._$Em=t,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(t,e){let i=this.constructor,r=i._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let o=i.getPropertyOptions(r),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:pe;this._$Em=r;let p=n.fromAttribute(e,o.type);this[r]=p??this._$Ej?.get(r)??p,this._$Em=null}}requestUpdate(t,e,i,r=!1,o){if(t!==void 0){let n=this.constructor;if(r===!1&&(o=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??we)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:r,wrapped:o},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[r,o]of i){let{wrapped:n}=o,p=this[r];n!==!0||this._$AL.has(r)||p===void 0||this.C(r,void 0,o,p)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};M.elementStyles=[],M.shadowRootOptions={mode:"open"},M[ce("elementProperties")]=new Map,M[ce("finalized")]=new Map,Gt?.({ReactiveElement:M}),(ke.reactiveElementVersions??=[]).push("2.1.2");var De=globalThis,st=s=>s,Ae=De.trustedTypes,ot=Ae?Ae.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ue="$lit$",R=`lit$${Math.random().toFixed(9).slice(2)}$`,Be="?"+R,Wt=`<${Be}>`,W=document,he=()=>W.createComment(""),me=s=>s===null||typeof s!="object"&&typeof s!="function",Fe=Array.isArray,pt=s=>Fe(s)||typeof s?.[Symbol.iterator]=="function",Oe=`[ 	
\f\r]`,ue=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,nt=/-->/g,at=/>/g,K=RegExp(`>|${Oe}(?:([^\\s"'>=/]+)(${Oe}*=${Oe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),lt=/'/g,dt=/"/g,ut=/^(?:script|style|textarea|title)$/i,Ze=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),a=Ze(1),ht=Ze(2),Ti=Ze(3),V=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),ct=new WeakMap,G=W.createTreeWalker(W,129);function mt(s,t){if(!Fe(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return ot!==void 0?ot.createHTML(t):t}var gt=(s,t)=>{let e=s.length-1,i=[],r,o=t===2?"<svg>":t===3?"<math>":"",n=ue;for(let p=0;p<e;p++){let l=s[p],u,v,m=-1,_=0;for(;_<l.length&&(n.lastIndex=_,v=n.exec(l),v!==null);)_=n.lastIndex,n===ue?v[1]==="!--"?n=nt:v[1]!==void 0?n=at:v[2]!==void 0?(ut.test(v[2])&&(r=RegExp("</"+v[2],"g")),n=K):v[3]!==void 0&&(n=K):n===K?v[0]===">"?(n=r??ue,m=-1):v[1]===void 0?m=-2:(m=n.lastIndex-v[2].length,u=v[1],n=v[3]===void 0?K:v[3]==='"'?dt:lt):n===dt||n===lt?n=K:n===nt||n===at?n=ue:(n=K,r=void 0);let y=n===K&&s[p+1].startsWith("/>")?" ":"";o+=n===ue?l+Wt:m>=0?(i.push(u),l.slice(0,m)+Ue+l.slice(m)+R+y):l+R+(m===-2?p:y)}return[mt(s,o+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},ge=class s{constructor({strings:t,_$litType$:e},i){let r;this.parts=[];let o=0,n=0,p=t.length-1,l=this.parts,[u,v]=gt(t,e);if(this.el=s.createElement(u,i),G.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=G.nextNode())!==null&&l.length<p;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(Ue)){let _=v[n++],y=r.getAttribute(m).split(R),A=/([.?@])?(.*)/.exec(_);l.push({type:1,index:o,name:A[2],strings:y,ctor:A[1]==="."?Ee:A[1]==="?"?Se:A[1]==="@"?Le:J}),r.removeAttribute(m)}else m.startsWith(R)&&(l.push({type:6,index:o}),r.removeAttribute(m));if(ut.test(r.tagName)){let m=r.textContent.split(R),_=m.length-1;if(_>0){r.textContent=Ae?Ae.emptyScript:"";for(let y=0;y<_;y++)r.append(m[y],he()),G.nextNode(),l.push({type:2,index:++o});r.append(m[_],he())}}}else if(r.nodeType===8)if(r.data===Be)l.push({type:2,index:o});else{let m=-1;for(;(m=r.data.indexOf(R,m+1))!==-1;)l.push({type:7,index:o}),m+=R.length-1}o++}}static createElement(t,e){let i=W.createElement("template");return i.innerHTML=t,i}};function Q(s,t,e=s,i){if(t===V)return t;let r=i!==void 0?e._$Co?.[i]:e._$Cl,o=me(t)?void 0:t._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(s),r._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=r:e._$Cl=r),r!==void 0&&(t=Q(s,r._$AS(s,t.values),r,i)),t}var Te=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,r=(t?.creationScope??W).importNode(e,!0);G.currentNode=r;let o=G.nextNode(),n=0,p=0,l=i[0];for(;l!==void 0;){if(n===l.index){let u;l.type===2?u=new se(o,o.nextSibling,this,t):l.type===1?u=new l.ctor(o,l.name,l.strings,this,t):l.type===6&&(u=new je(o,this,t)),this._$AV.push(u),l=i[++p]}n!==l?.index&&(o=G.nextNode(),n++)}return G.currentNode=W,r}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},se=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,r){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Q(this,t,e),me(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==V&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):pt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&me(this._$AH)?this._$AA.nextSibling.data=t:this.T(W.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,r=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=ge.createElement(mt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(e);else{let o=new Te(r,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=ct.get(t.strings);return e===void 0&&ct.set(t.strings,e=new ge(t)),e}k(t){Fe(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,r=0;for(let o of t)r===e.length?e.push(i=new s(this.O(he()),this.O(he()),this,this.options)):i=e[r],i._$AI(o),r++;r<e.length&&(this._$AR(i&&i._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=st(t).nextSibling;st(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},J=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,r,o){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=c}_$AI(t,e=this,i,r){let o=this.strings,n=!1;if(o===void 0)t=Q(this,t,e,0),n=!me(t)||t!==this._$AH&&t!==V,n&&(this._$AH=t);else{let p=t,l,u;for(t=o[0],l=0;l<o.length-1;l++)u=Q(this,p[i+l],e,l),u===V&&(u=this._$AH[l]),n||=!me(u)||u!==this._$AH[l],u===c?t=c:t!==c&&(t+=(u??"")+o[l+1]),this._$AH[l]=u}n&&!r&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ee=class extends J{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}},Se=class extends J{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}},Le=class extends J{constructor(t,e,i,r,o){super(t,e,i,r,o),this.type=5}_$AI(t,e=this){if((t=Q(this,t,e,0)??c)===V)return;let i=this._$AH,r=t===c&&i!==c||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==c&&(i===c||r);r&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},je=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){Q(this,t)}},ft={M:Ue,P:R,A:Be,C:1,L:gt,R:Te,D:pt,V:Q,I:se,H:J,N:Se,U:Le,B:Ee,F:je},Qt=De.litHtmlPolyfillSupport;Qt?.(ge,se),(De.litHtmlVersions??=[]).push("3.3.3");var bt=(s,t,e)=>{let i=e?.renderBefore??t,r=i._$litPart$;if(r===void 0){let o=e?.renderBefore??null;i._$litPart$=r=new se(t.insertBefore(he(),o),o,void 0,e??{})}return r._$AI(s),r};var Ke=globalThis,g=class extends M{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=bt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return V}};g._$litElement$=!0,g.finalized=!0,Ke.litElementHydrateSupport?.({LitElement:g});var Jt=Ke.litElementPolyfillSupport;Jt?.({LitElement:g});(Ke.litElementVersions??=[]).push("4.2.2");var Yt={attribute:!0,type:String,converter:pe,reflect:!1,hasChanged:we},Xt=(s=Yt,t,e)=>{let{kind:i,metadata:r}=e,o=globalThis.litPropertyMetadata.get(r);if(o===void 0&&globalThis.litPropertyMetadata.set(r,o=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),o.set(e.name,s),i==="accessor"){let{name:n}=e;return{set(p){let l=t.get.call(this);t.set.call(this,p),this.requestUpdate(n,l,s,!0,p)},init(p){return p!==void 0&&this.C(n,void 0,s,p),p}}}if(i==="setter"){let{name:n}=e;return function(p){let l=this[n];t.call(this,p),this.requestUpdate(n,l,s,!0,p)}}throw Error("Unsupported decorator location: "+i)};function h(s){return(t,e)=>typeof e=="object"?Xt(s,t,e):((i,r,o)=>{let n=r.hasOwnProperty(o);return r.constructor.createProperty(o,i),n?Object.getOwnPropertyDescriptor(r,o):void 0})(s,t,e)}function x(s){return h({...s,state:!0,attribute:!1})}var Y=(s,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(s,t,e),e);function yt(s,t){return(e,i,r)=>{let o=n=>n.renderRoot?.querySelector(s)??null;if(t){let{get:n,set:p}=typeof i=="object"?e:r??(()=>{let l=Symbol();return{get(){return this[l]},set(u){this[l]=u}}})();return Y(e,i,{get(){let l=n.call(this);return l===void 0&&(l=o(this),(l!==null||this.hasUpdated)&&p.call(this,l)),l}})}return Y(e,i,{get(){return o(this)}})}}var $=s=>t=>{customElements.get(s)||customElements.define(s,t)};var oe="jumbo";var j=class extends Error{constructor(e,i){super(i??e);this.kind=e;this.detail=i;this.name="JumboError"}},ei={not_found:"not_found",auth_failed:"auth_failed",unavailable:"unavailable",invalid:"invalid",product_not_found:"product_not_found",service_validation_error:"action_failed",home_assistant_error:"action_failed",unknown_command:"not_set_up"};function w(s){if(s instanceof j)return s;if(typeof s=="object"&&s!==null){let{code:t,message:e}=s,i=typeof e=="string"?e:void 0;return typeof t=="string"?new j(ei[t]??"unknown",i):new j("unknown",i)}return new j("unknown",typeof s=="string"?s:void 0)}async function ti(s){try{return await s.connection.sendMessagePromise({type:"config_entries/get",domain:oe})}catch(t){throw w(t)}}async function vt(s){let[t,...e]=await ti(s);if(t===void 0)throw new j("not_set_up");if(e.length>0)throw new j("multiple_entries");if(t.state!=="loaded")throw new j("not_loaded");return t.entry_id}var Ce=class{constructor(t,e){this.getHass=t;this.entryId=e}search(t,e=0,i=24){return this.send("jumbo/search",{query:t,offset:e,limit:i})}async suggestions(t){return(await this.send("jumbo/suggestions",{query:t})).suggestions}product(t){return this.send("jumbo/product",{sku:t})}setQuantity(t,e){return this.send("jumbo/basket/set_quantity",{sku:t,quantity:e})}earlierBought(t=0,e=24){return this.send("jumbo/earlier_bought",{offset:t,limit:e})}async lists(){return(await this.send("jumbo/lists",{})).lists}list(t,e=0,i=24){return this.send("jumbo/list",{list_id:t,offset:e,limit:i})}addListToBasket(t){return this.action("add_list_to_basket",{list_id:t})}async emptyBasket(){await this.callService(oe,"empty_basket",{config_entry_id:this.entryId})}priceHistory(t,e=90){return this.send("jumbo/price_history",{sku:t,days:e})}async promotions(){return(await this.send("jumbo/promotions",{})).promotions}subscribeOrders(t){return this.subscribe(t,{type:"jumbo/orders/subscribe",entry_id:this.entryId})}shoppingListEntityId(){return this.entityId("shopping_list")}hasDeliverySlots(){return this.entityId("next_delivery_slot")!==void 0}deliverySlots(){return this.send("jumbo/delivery_slots",{})}async restock(){return(await this.send("jumbo/restock",{})).products}addRestockToBasket(){return this.action("get_restock_suggestions",{add_to_basket:!0})}async alternatives(t){return(await this.action("get_alternatives",{sku:t})).alternatives}async swapProduct(t,e){await this.action("swap_product",{sku:t,new_sku:e})}searchRecipes(t,e=0,i=24){return this.send("jumbo/recipe/search",{query:t,offset:e,limit:i})}recipe(t,e){return this.send("jumbo/recipe",{recipe_id:t,...e===void 0?{}:{portions:e}})}addRecipeToBasket(t,e,i){return this.action("add_recipe_to_basket",{recipe_id:t,portions:e,only_missing:i})}subscribeTodoItems(t,e){return this.subscribe(i=>e(i.items),{type:"todo/item/subscribe",entity_id:t})}async addTodoItem(t,e){await this.callService("todo","add_item",{item:e},t)}async setTodoItemDone(t,e,i){await this.callService("todo","update_item",{item:e,status:i?"completed":"needs_action"},t)}async removeTodoItem(t,e){await this.callService("todo","remove_item",{item:e},t)}addMissingToBasket(){return this.action("add_missing_to_basket",{include_substituted:!1})}async subscribeBasket(t){try{return await this.getHass().connection.subscribeMessage(t,{type:"jumbo/basket/subscribe",entry_id:this.entryId},{resubscribe:!1})}catch(e){throw w(e)}}onConnectionReady(t){let e=this.getHass().connection;return e.addEventListener("ready",t),()=>e.removeEventListener("ready",t)}entityId(t){let{entities:e={},devices:i={}}=this.getHass();return Object.values(e).find(r=>r.platform===oe&&r.translation_key===t&&!!r.device_id&&i[r.device_id]?.config_entries.includes(this.entryId))?.entity_id}async action(t,e){return(await this.request({type:"call_service",domain:oe,service:t,service_data:{config_entry_id:this.entryId,...e},return_response:!0})).response}async subscribe(t,e){try{return await this.getHass().connection.subscribeMessage(t,e)}catch(i){throw w(i)}}async callService(t,e,i,r){await this.request({type:"call_service",domain:t,service:e,service_data:i,...r?{target:{entity_id:r}}:{}})}send(t,e){return this.request({type:t,entry_id:this.entryId,...e})}async request(t){try{return await this.getHass().connection.sendMessagePromise(t)}catch(e){throw w(e)}}};var xt={"card.name":"Jumbo","card.description":"Search products and manage your Jumbo basket.","tab.search":"Search","tab.basket":"Basket","tab.earlier":"Previously bought","tab.lists":"Lists","tab.basket_count":"{count} in basket","search.label":"Search products","search.placeholder":"What are you looking for?","search.submit":"Search","search.clear":"Clear search","search.suggestions":"Suggestions","search.start_title":"Find your groceries","search.start_text":"Search for a product to add it to your basket.","search.empty_title":"Nothing found","search.empty_text":'No products match "{query}".',"search.results":"{count} results","products.load_more":"Load more","products.loading":"Loading…","products.shown":"{shown} of {total}","product.add":"Add {title} to basket","product.increase":"One more of {title}","product.decrease":"One less of {title}","product.remove":"Remove {title} from basket","product.quantity":"Quantity of {title}: {quantity}","product.unavailable":"Unavailable","product.promo":"Offer","product.unknown":"Unknown product","product.old_price":"Was {price}","product.price_now":"Now {price}","product.details":"Details of {title}","detail.close":"Close details","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergens","detail.contains":"Contains","detail.may_contain":"May contain","detail.ingredients":"Ingredients","detail.description":"Description","detail.storage":"Storage","detail.preparation":"Preparation and use","detail.origin":"Origin","detail.safety_warning":"Safety warning","detail.barcode":"Barcode","detail.view_on_jumbo":"View on jumbo.com","detail.no_details":"Jumbo has no further details for this product.","price.title":"Price history","price.days":"Last {days} days","price.now":"Now","price.lowest":"Lowest","price.highest":"Highest","basket.empty_title":"Your basket is empty","basket.empty_text":"Add products from Search, Previously bought or your lists.","basket.lines":"Products in your basket","basket.item_total":"Products","basket.discount":"Discount","basket.total":"Total","basket.minimum_title":"Home delivery","basket.minimum_reached":"Minimum order amount of {amount} reached","basket.minimum_remaining":"{remaining} more for the minimum of {amount}","basket.updating":"Updating…","earlier.empty_title":"Nothing bought yet","earlier.empty_text":"Products you bought before show up here.","lists.empty_title":"No lists","lists.empty_text":"Lists you make in the Jumbo app show up here.","lists.back":"All lists","lists.count":"{count} products","lists.list_empty_title":"This list is empty","lists.list_empty_text":"Add products to this list in the Jumbo app.","lists.add_all":"Add all to basket","lists.adding":"Adding…","lists.added":"Added {count} products to your basket.","lists.skipped":"{count} unavailable products were skipped.","lists.add_failed":"The list could not be added to the basket.","error.title":"Something went wrong","error.retry":"Try again","error.dismiss":"Dismiss","error.not_set_up_title":"Jumbo is not set up","error.not_set_up":"Add the Jumbo integration in Settings > Devices & services first.","error.not_loaded_title":"Jumbo is not loaded","error.not_loaded":"The Jumbo integration is not loaded. Check it in Settings > Devices & services.","error.multiple_entries_title":"Choose an account","error.multiple_entries":"There is more than one Jumbo account. Pick one in the card settings.","error.not_found":"The Jumbo account of this card no longer exists. Pick one in the card settings.","error.auth_failed":"Jumbo needs you to log in again. Open the integration to reauthenticate.","error.unavailable":"Jumbo cannot be reached right now.","error.invalid":"Jumbo refused the request.","error.product_not_found":"Jumbo does not know this product.","error.action_failed":"The action failed.","error.unknown":"An unexpected error occurred.","error.change_failed":"The basket could not be changed.","editor.entry":"Jumbo account","editor.entry_helper":"Leave empty to use the only Jumbo account.","panel.title":"Jumbo","panel.account":"Jumbo account","panel.sections":"Jumbo sections","panel.tab.shop":"Shop","panel.tab.orders":"Orders","panel.tab.promotions":"Offers","basket.empty_basket":"Empty basket","basket.empty_confirm":"Remove all {count} products from your basket?","basket.empty_cancel":"Cancel","basket.emptying":"Emptying…","basket.empty_failed":"The basket could not be emptied.","orders.current":"Current orders","orders.recent":"Recent orders","orders.empty_title":"No orders","orders.empty_text":"Orders you place in the Jumbo app show up here.","orders.home_delivery":"Delivery","orders.collection":"Pickup","orders.number":"Order {id}","orders.total":"Total","orders.change_until":"Change until {time}","orders.eta":"Expected between {start} and {end}","orders.stops_ahead":"{count} stops before yours","orders.missing":"Not delivered","orders.substituted":"Replaced","orders.substituted_by":"{product} by {replacements}","orders.add_missing":"Add missing to basket","orders.adding_missing":"Adding…","orders.added_missing":"Added {count} products to your basket.","orders.add_missing_failed":"The missing products could not be added.","stage.open":"Open","stage.processing":"Being prepared","stage.out_for_delivery":"Out for delivery","stage.ready_for_collection":"Ready for collection","stage.delivered":"Delivered","stage.collected":"Collected","stage.cancelled":"Cancelled","stage.not_delivered":"Not delivered","stage.not_collected":"Not collected","stage.unknown":"Unknown","shopping.title":"Shopping list","shopping.add_label":"Add to the shopping list","shopping.add_placeholder":"Add an item","shopping.add":"Add","shopping.empty":"Your shopping list is empty.","shopping.unavailable":"The shopping list entity is disabled. Enable it to use the shopping list here.","shopping.remove":"Remove {item}","shopping.change_failed":"The shopping list could not be changed.","lists.product_lists":"Product lists","promotions.empty_title":"No personal offers","promotions.empty_text":"Personal offers from Jumbo show up here.","promotions.valid":"Valid from {start} to {end}","promotions.valid_until":"Valid until {end}","panel.tab.recipes":"Recipes","shopping.other":"Other","swap.button":"Swap","swap.label":"Find a replacement for {title}","swap.title":"Replace {title}","swap.close":"Close alternatives","swap.none":"Jumbo has no available alternatives for this product.","swap.choose":"Choose","swap.choose_label":"Replace {old} by {title}","swap.swapping":"Swapping…","restock.title":"Running out soon","restock.intro":"Based on how often you order these products online.","restock.now":"Probably out now","restock.expected":"Runs out around {date}","restock.usual":"usually {quantity}×","restock.in_basket":"In basket","restock.add":"Add","restock.add_all":"Add all to basket","restock.adding":"Adding…","restock.added":"Added {count} products to your basket.","restock.add_failed":"The products could not be added to your basket.","slots.title":"Delivery slots","slots.empty":"No delivery slots in the coming days.","slots.next":"First free slot","slots.cheapest":"Cheapest slot","slots.none":"None available","slots.full":"Full","slots.free":"Free","recipes.label":"Search recipes","recipes.placeholder":"What do you want to cook?","recipes.start_title":"Find a recipe","recipes.start_text":"Search the recipes of Jumbo and put the ingredients in your basket.","recipes.empty_text":'No recipes match "{query}".',"recipes.results":"{count} recipes","recipes.minutes":"{minutes} min","recipes.persons":"Serves {count}","recipes.back":"All recipes","recipes.view_on_jumbo":"View on jumbo.com","recipes.ingredients":"Ingredients","recipes.portions_label":"Portions","recipes.fewer":"One portion less","recipes.more":"One portion more","recipes.no_product":"Not sold separately","recipes.only_missing":"Only what is not in my basket","recipes.add":"Add to basket","recipes.adding":"Adding…","recipes.added":"Added {count} products to your basket.","recipes.skipped":"{count} were already in it.","recipes.unavailable":"{count} are unavailable.","recipes.add_failed":"The recipe could not be added to your basket.","recipes.instructions":"Preparation"},ii={"card.name":"Jumbo","card.description":"Zoek producten en beheer je Jumbo-winkelmandje.","tab.search":"Zoeken","tab.basket":"Mandje","tab.earlier":"Eerder gekocht","tab.lists":"Lijstjes","tab.basket_count":"{count} in mandje","search.label":"Producten zoeken","search.placeholder":"Waar ben je naar op zoek?","search.submit":"Zoeken","search.clear":"Zoekopdracht wissen","search.suggestions":"Suggesties","search.start_title":"Vind je boodschappen","search.start_text":"Zoek een product om het aan je mandje toe te voegen.","search.empty_title":"Niets gevonden","search.empty_text":'Geen producten gevonden voor "{query}".',"search.results":"{count} resultaten","products.load_more":"Meer laden","products.loading":"Laden…","products.shown":"{shown} van {total}","product.add":"{title} aan mandje toevoegen","product.increase":"Eén {title} erbij","product.decrease":"Eén {title} minder","product.remove":"{title} uit mandje verwijderen","product.quantity":"Aantal {title}: {quantity}","product.unavailable":"Niet beschikbaar","product.promo":"Aanbieding","product.unknown":"Onbekend product","product.old_price":"Was {price}","product.price_now":"Nu {price}","product.details":"Details van {title}","detail.close":"Details sluiten","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergenen","detail.contains":"Bevat","detail.may_contain":"Kan bevatten","detail.ingredients":"Ingrediënten","detail.description":"Omschrijving","detail.storage":"Bewaren","detail.preparation":"Bereiding en gebruik","detail.origin":"Herkomst","detail.safety_warning":"Veiligheidswaarschuwing","detail.barcode":"Barcode","detail.view_on_jumbo":"Bekijk op jumbo.com","detail.no_details":"Jumbo heeft geen verdere details over dit product.","price.title":"Prijsverloop","price.days":"Laatste {days} dagen","price.now":"Nu","price.lowest":"Laagst","price.highest":"Hoogst","basket.empty_title":"Je mandje is leeg","basket.empty_text":"Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.","basket.lines":"Producten in je mandje","basket.item_total":"Producten","basket.discount":"Korting","basket.total":"Totaal","basket.minimum_title":"Thuisbezorging","basket.minimum_reached":"Minimaal bestelbedrag van {amount} bereikt","basket.minimum_remaining":"Nog {remaining} tot het minimum van {amount}","basket.updating":"Bijwerken…","earlier.empty_title":"Nog niets gekocht","earlier.empty_text":"Producten die je eerder kocht, verschijnen hier.","lists.empty_title":"Geen lijstjes","lists.empty_text":"Lijstjes die je in de Jumbo-app maakt, verschijnen hier.","lists.back":"Alle lijstjes","lists.count":"{count} producten","lists.list_empty_title":"Dit lijstje is leeg","lists.list_empty_text":"Voeg in de Jumbo-app producten toe aan dit lijstje.","lists.add_all":"Alles in mandje","lists.adding":"Toevoegen…","lists.added":"{count} producten aan je mandje toegevoegd.","lists.skipped":"{count} niet-beschikbare producten overgeslagen.","lists.add_failed":"Het lijstje kon niet aan je mandje worden toegevoegd.","error.title":"Er ging iets mis","error.retry":"Opnieuw proberen","error.dismiss":"Sluiten","error.not_set_up_title":"Jumbo is niet ingesteld","error.not_set_up":"Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.","error.not_loaded_title":"Jumbo is niet geladen","error.not_loaded":"De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.","error.multiple_entries_title":"Kies een account","error.multiple_entries":"Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.","error.not_found":"Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.","error.auth_failed":"Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.","error.unavailable":"Jumbo is nu niet bereikbaar.","error.invalid":"Jumbo heeft het verzoek geweigerd.","error.product_not_found":"Jumbo kent dit product niet.","error.action_failed":"De actie is mislukt.","error.unknown":"Er is een onverwachte fout opgetreden.","error.change_failed":"Het mandje kon niet worden aangepast.","editor.entry":"Jumbo-account","editor.entry_helper":"Laat leeg om het enige Jumbo-account te gebruiken.","panel.title":"Jumbo","panel.account":"Jumbo-account","panel.sections":"Jumbo-onderdelen","panel.tab.shop":"Winkelen","panel.tab.orders":"Bestellingen","panel.tab.promotions":"Aanbiedingen","basket.empty_basket":"Mandje legen","basket.empty_confirm":"Alle {count} producten uit je mandje verwijderen?","basket.empty_cancel":"Annuleren","basket.emptying":"Legen…","basket.empty_failed":"Het mandje kon niet worden geleegd.","orders.current":"Lopende bestellingen","orders.recent":"Recente bestellingen","orders.empty_title":"Geen bestellingen","orders.empty_text":"Bestellingen die je in de Jumbo-app plaatst, verschijnen hier.","orders.home_delivery":"Bezorging","orders.collection":"Ophalen","orders.number":"Bestelling {id}","orders.total":"Totaal","orders.change_until":"Wijzigen kan tot {time}","orders.eta":"Verwacht tussen {start} en {end}","orders.stops_ahead":"Nog {count} stops voor jou","orders.missing":"Niet geleverd","orders.substituted":"Vervangen","orders.substituted_by":"{product} door {replacements}","orders.add_missing":"Ontbrekende in mandje","orders.adding_missing":"Toevoegen…","orders.added_missing":"{count} producten aan je mandje toegevoegd.","orders.add_missing_failed":"De ontbrekende producten konden niet worden toegevoegd.","stage.open":"Open","stage.processing":"In behandeling","stage.out_for_delivery":"Onderweg","stage.ready_for_collection":"Klaar voor ophalen","stage.delivered":"Bezorgd","stage.collected":"Opgehaald","stage.cancelled":"Geannuleerd","stage.not_delivered":"Niet bezorgd","stage.not_collected":"Niet opgehaald","stage.unknown":"Onbekend","shopping.title":"Boodschappenlijstje","shopping.add_label":"Aan het boodschappenlijstje toevoegen","shopping.add_placeholder":"Iets toevoegen","shopping.add":"Toevoegen","shopping.empty":"Je boodschappenlijstje is leeg.","shopping.unavailable":"De entiteit van het boodschappenlijstje is uitgeschakeld. Schakel deze in om het lijstje hier te gebruiken.","shopping.remove":"{item} verwijderen","shopping.change_failed":"Het boodschappenlijstje kon niet worden aangepast.","lists.product_lists":"Productlijstjes","promotions.empty_title":"Geen persoonlijke aanbiedingen","promotions.empty_text":"Persoonlijke aanbiedingen van Jumbo verschijnen hier.","promotions.valid":"Geldig van {start} tot {end}","promotions.valid_until":"Geldig tot {end}","panel.tab.recipes":"Recepten","shopping.other":"Overig","swap.button":"Vervangen","swap.label":"Zoek een vervanger voor {title}","swap.title":"{title} vervangen","swap.close":"Alternatieven sluiten","swap.none":"Jumbo heeft geen beschikbare alternatieven voor dit product.","swap.choose":"Kiezen","swap.choose_label":"{old} vervangen door {title}","swap.swapping":"Vervangen…","restock.title":"Bijna op","restock.intro":"Op basis van hoe vaak je deze producten online bestelt.","restock.now":"Waarschijnlijk nu op","restock.expected":"Op rond {date}","restock.usual":"meestal {quantity}×","restock.in_basket":"In mandje","restock.add":"Toevoegen","restock.add_all":"Alles in mandje","restock.adding":"Toevoegen…","restock.added":"{count} producten aan je mandje toegevoegd.","restock.add_failed":"De producten konden niet aan je mandje worden toegevoegd.","slots.title":"Bezorgmomenten","slots.empty":"Geen bezorgmomenten in de komende dagen.","slots.next":"Eerste vrije moment","slots.cheapest":"Goedkoopste moment","slots.none":"Geen beschikbaar","slots.full":"Vol","slots.free":"Gratis","recipes.label":"Recepten zoeken","recipes.placeholder":"Wat wil je koken?","recipes.start_title":"Vind een recept","recipes.start_text":"Zoek in de recepten van Jumbo en zet de ingrediënten in je mandje.","recipes.empty_text":'Geen recepten gevonden voor "{query}".',"recipes.results":"{count} recepten","recipes.minutes":"{minutes} min","recipes.persons":"Voor {count} pers.","recipes.back":"Alle recepten","recipes.view_on_jumbo":"Bekijk op jumbo.com","recipes.ingredients":"Ingrediënten","recipes.portions_label":"Porties","recipes.fewer":"Eén portie minder","recipes.more":"Eén portie meer","recipes.no_product":"Niet los te koop","recipes.only_missing":"Alleen wat nog niet in mijn mandje zit","recipes.add":"In mandje","recipes.adding":"Toevoegen…","recipes.added":"{count} producten aan je mandje toegevoegd.","recipes.skipped":"{count} zaten er al in.","recipes.unavailable":"{count} zijn niet beschikbaar.","recipes.add_failed":"Het recept kon niet aan je mandje worden toegevoegd.","recipes.instructions":"Bereiding"},ri={en:xt,nl:ii};function He(s){return s?.locale?.language??s?.language??"en"}function ne(s){let t=s.toLowerCase().split(/[-_]/)[0]??"en",e=ri[t]??xt;return(i,r)=>{let o=e[i];return r?o.replace(/\{(\w+)\}/g,(n,p)=>p in r?String(r[p]):n):o}}var X=class extends g{setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return a``;let t=ne(He(this.hass));return a`<ha-selector
      .hass=${this.hass}
      .selector=${{config_entry:{integration:oe}}}
      .value=${this.config.entry_id}
      .label=${t("editor.entry")}
      .helper=${t("editor.entry_helper")}
      .required=${!1}
      @value-changed=${this.onValueChanged}
    ></ha-selector>`}onValueChanged(t){if(t.stopPropagation(),!this.config)return;let e={...this.config};delete e.entry_id,t.detail.value&&(e.entry_id=t.detail.value),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}};X.styles=f`
    ha-selector {
      display: block;
    }
  `,d([h({attribute:!1})],X.prototype,"hass",2),d([x()],X.prototype,"config",2),X=d([$("jumbo-card-editor")],X);var _t={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},$t=s=>(...t)=>({_$litDirective$:s,values:t}),Pe=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:si}=ft,kt=s=>s;var wt=()=>document.createComment(""),ae=(s,t,e)=>{let i=s._$AA.parentNode,r=t===void 0?s._$AB:t._$AA;if(e===void 0){let o=i.insertBefore(wt(),r),n=i.insertBefore(wt(),r);e=new si(o,n,s,s.options)}else{let o=e._$AB.nextSibling,n=e._$AM,p=n!==s;if(p){let l;e._$AQ?.(s),e._$AM=s,e._$AP!==void 0&&(l=s._$AU)!==n._$AU&&e._$AP(l)}if(o!==r||p){let l=e._$AA;for(;l!==o;){let u=kt(l).nextSibling;kt(i).insertBefore(l,r),l=u}}}return e},N=(s,t,e=s)=>(s._$AI(t,e),s),oi={},At=(s,t=oi)=>s._$AH=t,Tt=s=>s._$AH,Me=s=>{s._$AR(),s._$AA.remove()};var Et=(s,t,e)=>{let i=new Map;for(let r=t;r<=e;r++)i.set(s[r],r);return i},Re=$t(class extends Pe{constructor(s){if(super(s),s.type!==_t.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,t,e){let i;e===void 0?e=t:t!==void 0&&(i=t);let r=[],o=[],n=0;for(let p of s)r[n]=i?i(p,n):n,o[n]=e(p,n),n++;return{values:o,keys:r}}render(s,t,e){return this.dt(s,t,e).values}update(s,[t,e,i]){let r=Tt(s),{values:o,keys:n}=this.dt(t,e,i);if(!Array.isArray(r))return this.ut=n,o;let p=this.ut??=[],l=[],u,v,m=0,_=r.length-1,y=0,A=o.length-1;for(;m<=_&&y<=A;)if(r[m]===null)m++;else if(r[_]===null)_--;else if(p[m]===n[y])l[y]=N(r[m],o[y]),m++,y++;else if(p[_]===n[A])l[A]=N(r[_],o[A]),_--,A--;else if(p[m]===n[A])l[A]=N(r[m],o[A]),ae(s,l[A+1],r[m]),m++,A--;else if(p[_]===n[y])l[y]=N(r[_],o[y]),ae(s,r[m],r[_]),_--,y++;else if(u===void 0&&(u=Et(n,y,A),v=Et(p,m,_)),u.has(p[m]))if(u.has(p[_])){let P=v.get(n[y]),qe=P!==void 0?r[P]:null;if(qe===null){let Ye=ae(s,r[m]);N(Ye,o[y]),l[y]=Ye}else l[y]=N(qe,o[y]),ae(s,r[m],qe),r[P]=null;y++}else Me(r[_]),_--;else Me(r[m]),m++;for(;y<=A;){let P=ae(s,l[A+1]);N(P,o[y]),l[y++]=P}for(;m<=_;){let P=r[m++];P!==null&&Me(P)}return this.ut=n,At(s,l),V}});var St=new Map;function ni(s,t){let e=`${s}|${t}`,i=St.get(e);if(!i){try{i=new Intl.NumberFormat(s,{style:"currency",currency:t})}catch{i=new Intl.NumberFormat("en",{style:"currency",currency:"EUR"})}St.set(e,i)}return i}function O(s,t,e="EUR"){return ni(t,e).format(s)}function fe(s,t){return O(s/100,t)}function ee(s){if(s==null||s.trim()==="")return;let t=Number(s);return Number.isFinite(t)?t:void 0}function Ge(s,t){try{return new Intl.NumberFormat(t,{maximumFractionDigits:3}).format(s)}catch{return String(s)}}var ai={plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",remove:"M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",basket:"M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z",earlier:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",lists:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",alert:"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",image:"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z",check:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z",truck:"M18 18.5C18.83 18.5 19.5 17.83 19.5 17C19.5 16.17 18.83 15.5 18 15.5C17.17 15.5 16.5 16.17 16.5 17C16.5 17.83 17.17 18.5 18 18.5M19.5 9.5H17V12H21.46L19.5 9.5M6 18.5C6.83 18.5 7.5 17.83 7.5 17C7.5 16.17 6.83 15.5 6 15.5C5.17 15.5 4.5 16.17 4.5 17C4.5 17.83 5.17 18.5 6 18.5M20 8L23 12V17H21C21 18.66 19.66 20 18 20C16.34 20 15 18.66 15 17H9C9 18.66 7.66 20 6 20C4.34 20 3 18.66 3 17H1V6C1 4.89 1.89 4 3 4H17V8H20M3 6V15H3.76C4.31 14.39 5.11 14 6 14C6.89 14 7.69 14.39 8.24 15H15V6H3M10 7L13.5 10.5L10 14V11.5H5V9.5H10V7Z",store:"M18.36 9L18.96 12H5.04L5.64 9H18.36M20 4H4V6H20V4M20 7H4L3 12V14H4V20H14V14H18V20H20V14H21V12L20 7M6 18V14H12V18H6Z",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",tag:"M21.41 11.58L12.41 2.58A2 2 0 0 0 11 2H4A2 2 0 0 0 2 4V11A2 2 0 0 0 2.59 12.42L11.59 21.42A2 2 0 0 0 13 22A2 2 0 0 0 14.41 21.41L21.41 14.41A2 2 0 0 0 22 13A2 2 0 0 0 21.41 11.58M13 20L4 11V4H11L20 13M6.5 5A1.5 1.5 0 1 1 5 6.5A1.5 1.5 0 0 1 6.5 5Z",orders:"M19.5 3.5L18 2L16.5 3.5L15 2L13.5 3.5L12 2L10.5 3.5L9 2L7.5 3.5L6 2L4.5 3.5L3 2V22L4.5 20.5L6 22L7.5 20.5L9 22L10.5 20.5L12 22L13.5 20.5L15 22L16.5 20.5L18 22L19.5 20.5L21 22V2L19.5 3.5M19 19H5V5H19V19M6 15H18V17H6M6 11H18V13H6M6 7H18V9H6V7Z",shop:"M5.06 3C4.63 3 4.22 3.14 3.84 3.42S3.24 4.06 3.14 4.5L2.11 8.91C1.86 10 2.06 10.95 2.72 11.77L3 12.05V19C3 19.5 3.2 20 3.61 20.39S4.5 21 5 21H19C19.5 21 20 20.8 20.39 20.39S21 19.5 21 19V12.05L21.28 11.77C21.94 10.95 22.14 10 21.89 8.91L20.86 4.5C20.73 4.06 20.5 3.7 20.13 3.42C19.77 3.14 19.38 3 18.94 3H5.06M18.89 4.97L19.97 9.38C20.06 9.81 19.97 10.2 19.69 10.55C19.44 10.86 19.13 11 18.75 11C18.44 11 18.17 10.9 17.95 10.66C17.73 10.43 17.61 10.16 17.58 9.84L16.97 5L18.89 4.97M5.06 5H7.03L6.42 9.84C6.3 10.63 5.91 11 5.25 11C4.84 11 4.53 10.86 4.31 10.55C4.03 10.2 3.94 9.81 4.03 9.38L5.06 5M9.05 5H11V9.7C11 10.05 10.89 10.35 10.64 10.62C10.39 10.88 10.08 11 9.7 11C9.36 11 9.07 10.88 8.84 10.59S8.5 10 8.5 9.66V9.5L9.05 5M13 5H14.95L15.5 9.5C15.58 9.92 15.5 10.27 15.21 10.57C14.95 10.87 14.61 11 14.2 11C13.89 11 13.61 10.88 13.36 10.62C13.11 10.35 13 10.05 13 9.7V5M7.45 12.05C8.08 12.67 8.86 13 9.8 13C10.64 13 11.38 12.67 12 12.05C12.69 12.67 13.45 13 14.3 13C15.17 13 15.92 12.67 16.55 12.05C17.11 12.67 17.86 13 18.8 13H19.03V19H5V13H5.25C6.16 13 6.89 12.67 7.45 12.05Z",checkbox:"M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,5V19H5V5H19Z",checkbox_marked:"M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z",shopping_list:"M19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M7 7H17V5H19V19H5V5H7V7M12 17V15H17V17H12M12 11V9H17V11H12M8 12V9H7V8H9V12H8M9.25 14C9.66 14 10 14.34 10 14.75C10 14.95 9.92 15.14 9.79 15.27L8.12 17H10V18H7V17.08L9 15H7V14H9.25",recipe:"M11,9H9V2H7V9H5V2H3V9C3,11.12 4.66,12.84 6.75,12.97V22H9.25V12.97C11.34,12.84 13,11.12 13,9V2H11V9M16,6V14H18.5V22H21V2C18.24,2 16,4.24 16,6Z",swap:"M21,9L17,5V8H10V10H17V13M7,11L3,15L7,19V16H14V14H7V11Z",running_out:"M6,2H18V8H18V8L14,12L18,16V16H18V22H6V16H6V16L10,12L6,8V8H6V2M16,16.5L12,12.5L8,16.5V20H16V16.5M12,11.5L16,7.5V4H8V7.5L12,11.5M10,6H14V6.75L12,8.75L10,6.75V6Z",open_in_new:"M14,3V5H17.59L7.76,14.83L9.17,16.24L19,6.41V10H21V3M19,19H5V5H12V3H5C3.89,3 3,3.9 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V12H19V19Z"},b=s=>a`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d=${ai[s]}></path>
  </svg>`;var k=f`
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
`;function be(s,t,e){s.currentTarget?.dispatchEvent(new CustomEvent("jumbo-open-product",{detail:{sku:t,product:e},bubbles:!0,composed:!0}))}function ye(s){return s.promo_price!==null&&s.price!==null&&s.promo_price<s.price}function te(s,{localize:t,language:e}){let i=s.promo_price??s.price;if(i===null)return a``;if(!ye(s)||s.price===null)return a`<span class="price">${fe(i,e)}</span>`;let r=fe(s.price,e),o=fe(i,e);return a`<span class="price promo">
      <span class="sr-only">${t("product.price_now",{price:o})}</span>
      <span aria-hidden="true">${o}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${t("product.old_price",{price:r})}</span>
      <span aria-hidden="true">${r}</span>
    </s>`}function le(s,{language:t}){let e=s.unit_price;if(!e||e.price===null)return c;let i=fe(e.price,t);return a`<span class="unit-price">${e.unit?`${i}/${e.unit}`:i}</span>`}var D=class extends g{constructor(){super(...arguments);this.src=null;this.alt="";this.failed=!1}willUpdate(e){e.has("src")&&(this.failed=!1)}render(){return!this.src||this.failed?a`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${b("image")}
      </div>`:a`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`}onError(){this.failed=!0}};D.styles=[k,f`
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
    `],d([h()],D.prototype,"src",2),d([h()],D.prototype,"alt",2),d([x()],D.prototype,"failed",2),D=d([$("jumbo-product-image")],D);var ve=s=>typeof s=="number"&&s>0?s:void 0,Lt=s=>Math.round(s*1e3)/1e3;function jt(s){return ve(s?.step)??1}function We(s,t){let e=jt(t),i=ve(t?.min)??e,r=ve(t?.max)??Number.POSITIVE_INFINITY,o=s<=0?Math.max(ve(t?.default)??i,i):s+e;return Lt(Math.max(Math.min(o,r),s))}function Qe(s,t){let e=jt(t),i=ve(t?.min)??e,r=Lt(s-e);return r<i?0:r}function Ct(s,t){return We(s,t)>s}var L=class extends g{constructor(){super(...arguments);this.sku="";this.label="";this.quantity=0;this.spec=null;this.disabled=!1;this.removeIcon=!1;this.refocus=!1}render(){let{localize:e,language:i}=this.i18n,r={title:this.label},o=this.quantity>0,n=o&&Qe(this.quantity,this.spec)===0;return a`<div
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
                ${b(n&&this.removeIcon?"remove":"minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${e("product.quantity",{...r,quantity:Ge(this.quantity,i)})}
                >${Ge(this.quantity,i)}</output
              >`:c}
      <button
        type="button"
        class="plus"
        aria-label=${e(o?"product.increase":"product.add",r)}
        ?disabled=${this.disabled||!Ct(this.quantity,this.spec)}
        @click=${this.increase}
      >
        ${b("plus")}
      </button>
    </div>`}updated(e){e.has("quantity")&&this.refocus&&(this.refocus=!1,this.quantity<=0&&this.renderRoot.querySelector(".plus")?.focus())}increase(){this.change(We(this.quantity,this.spec))}decrease(){this.refocus=!0,this.change(Qe(this.quantity,this.spec))}change(e){e!==this.quantity&&this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:this.sku,quantity:e},bubbles:!0,composed:!0}))}};L.styles=[k,f`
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
    `],d([h()],L.prototype,"sku",2),d([h()],L.prototype,"label",2),d([h({type:Number})],L.prototype,"quantity",2),d([h({attribute:!1})],L.prototype,"spec",2),d([h({type:Boolean})],L.prototype,"disabled",2),d([h({type:Boolean,attribute:"remove-icon"})],L.prototype,"removeIcon",2),d([h({attribute:!1})],L.prototype,"i18n",2),L=d([$("jumbo-quantity-stepper")],L);function C(s){return a`<div
    class="state ${s.error?"error":""}"
    role=${s.error?"alert":"status"}
  >
    ${b(s.icon)}
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    ${s.action?a`<button class="button" type="button" @click=${s.action.handler}>
            ${s.action.label}
          </button>`:c}
  </div>`}var li={not_set_up:"error.not_set_up_title",not_loaded:"error.not_loaded_title",multiple_entries:"error.multiple_entries_title"};function di(s,t){return s(li[t.kind]??"error.title")}function ie(s,t){if(t.kind==="action_failed"&&t.detail)return t.detail;let e=s(`error.${t.kind}`);return t.kind==="invalid"&&t.detail?`${e} ${t.detail}`:e}function H(s,t,e){return C({icon:"alert",title:di(s,t),text:ie(s,t),error:!0,...e?{action:{label:s("error.retry"),handler:e}}:{}})}var ci=[0,1,2],pi=5,I=class extends g{constructor(){super(...arguments);this.swapToken=0;this.closeSwap=()=>{this.swapToken++,this.swap=void 0}}willUpdate(e){e.has("api")&&e.get("api")!==void 0&&this.closeSwap();let i=this.swap;i&&!this.snapshot.lines.some(r=>r.sku===i.sku)&&this.closeSwap()}render(){let{snapshot:e,i18n:i}=this,{localize:r}=i,o=e.basket;return o?e.lines.length===0&&!e.pending?C({icon:"basket",title:r("basket.empty_title"),text:r("basket.empty_text")}):a`<div class="layout">
      <ul class="lines" aria-label=${r("basket.lines")}>
        ${Re(e.lines,n=>n.id,n=>a`${this.renderLine(n)}
            ${this.swap?.sku===n.sku?this.renderSwap(this.swap,n):c}`)}
      </ul>
      <aside class="summary" aria-busy=${e.pending?"true":"false"}>
        ${this.renderMinimum(o)} ${this.renderTotals(o)}
        ${e.pending?a`<p class="updating" role="status">${r("basket.updating")}</p>`:c}
      </aside>
    </div>`:a`<div class="lines" aria-busy="true" aria-label=${r("products.loading")}>
        ${ci.map(()=>a`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`)}
      </div>`}renderLine(e){let{i18n:i}=this,r=e.product,o=r?.title??`${i.localize("product.unknown")} (${e.sku})`;return a`<li class="line">
      <button
        type="button"
        class="thumb"
        tabindex="-1"
        aria-hidden="true"
        @click=${n=>be(n,e.sku,r)}
      >
        <jumbo-product-image .src=${r?.image??null} .alt=${o}></jumbo-product-image>
      </button>
      <div class="text">
        <button
          type="button"
          class="title"
          title=${i.localize("product.details",{title:o})}
          @click=${n=>be(n,e.sku,r)}
        >
          ${o}
        </button>
        ${r?.subtitle?a`<span class="subtitle">${r.subtitle}</span>`:c}
        ${r?.available===!1?a`<span class="unavailable">${i.localize("product.unavailable")}</span>`:c}
        ${r?a`<span class="prices"
                >${te(r,i)} ${le(r,i)}</span
              >`:c}
      </div>
      <div class="actions">
        ${this.api&&r?.available===!1?a`<button
                type="button"
                class="button swap"
                aria-expanded=${this.swap?.sku===e.sku?"true":"false"}
                aria-label=${i.localize("swap.label",{title:o})}
                @click=${()=>this.toggleSwap(e.sku)}
              >
                ${b("swap")}<span>${i.localize("swap.button")}</span>
              </button>`:c}
        <jumbo-quantity-stepper
          .sku=${e.sku}
          .label=${o}
          .quantity=${e.quantity}
          .spec=${r?.quantity??null}
          .disabled=${r?.available===!1}
          .i18n=${i}
        ></jumbo-quantity-stepper>
        <button
          type="button"
          class="remove"
          aria-label=${i.localize("product.remove",{title:o})}
          title=${i.localize("product.remove",{title:o})}
          @click=${()=>this.removeLine(e)}
        >
          ${b("remove")}
        </button>
      </div>
    </li>`}renderSwap(e,i){let{i18n:r}=this,{localize:o}=r,n=i.product?.title??i.sku,p=e.error?a`<p class="swap-note error" role="alert">
          ${b("alert")}<span>${ie(o,e.error)}</span>
        </p>`:c,l;return e.alternatives===void 0?l=e.error?c:a`<div class="skeleton swap-skeleton" aria-hidden="true"></div>`:e.alternatives.length===0?l=a`<p class="swap-note">${o("swap.none")}</p>`:l=a`<ul class="alternatives">
        ${e.alternatives.map(u=>a`<li>
              <jumbo-product-image
                .src=${u.image}
                .alt=${u.title}
              ></jumbo-product-image>
              <div class="text">
                <span class="alt-title">${u.title}</span>
                ${u.subtitle?a`<span class="subtitle">${u.subtitle}</span>`:c}
                <span class="prices">${te(u,r)}</span>
              </div>
              <button
                type="button"
                class="button choose"
                ?disabled=${e.swapping!==void 0}
                aria-label=${o("swap.choose_label",{title:u.title,old:n})}
                @click=${()=>{this.swapTo(i.sku,u.sku)}}
              >
                ${o(e.swapping===u.sku?"swap.swapping":"swap.choose")}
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
          ${b("close")}
        </button>
      </div>
      ${p} ${l}
    </li>`}toggleSwap(e){if(this.swap?.sku===e){this.closeSwap();return}this.loadAlternatives(e)}async loadAlternatives(e){let i=this.api;if(!i)return;let r=++this.swapToken,o={sku:e,alternatives:void 0,error:void 0,swapping:void 0};this.swap=o;try{let n=await i.alternatives(e);r===this.swapToken&&(this.swap={...o,alternatives:n.filter(p=>p.available!==!1).slice(0,pi)})}catch(n){r===this.swapToken&&(this.swap={...o,error:w(n)})}}async swapTo(e,i){let r=this.api,o=this.swap;if(!r||!o)return;let n=this.swapToken;this.swap={...o,swapping:i,error:void 0};try{await r.swapProduct(e,i),n===this.swapToken&&this.closeSwap()}catch(p){n===this.swapToken&&(this.swap={...o,swapping:void 0,error:w(p)})}}renderMinimum(e){let{localize:i,language:r}=this.i18n,o=e.minimum_order?.home_delivery,n=ee(o?.amount);if(!o||n===void 0||n<=0)return c;let p=e.currency??"EUR",l=ee(e.total)??ee(e.item_total)??0,u=o.reached??l>=n,v=u?100:Math.max(0,Math.min(99,Math.round(l/n*100))),m=u?i("basket.minimum_reached",{amount:O(n,r,p)}):i("basket.minimum_remaining",{remaining:O(Math.max(n-l,0),r,p),amount:O(n,r,p)});return a`<div class="minimum ${u?"reached":""}">
      <div class="minimum-title">${i("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${v}
        aria-valuetext=${m}
        aria-label=${i("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${v}%"></div>
      </div>
      <p class="minimum-text">${u?b("check"):c}<span>${m}</span></p>
    </div>`}renderTotals(e){let{localize:i,language:r}=this.i18n,o=e.currency??"EUR",n=v=>O(v,r,o),p=ee(e.item_total),l=ee(e.discount),u=ee(e.total);return a`<dl class="totals">
      ${p===void 0?c:a`<div>
              <dt>${i("basket.item_total")}</dt>
              <dd>${n(p)}</dd>
            </div>`}
      ${l===void 0||l===0?c:a`<div class="discount">
              <dt>${i("basket.discount")}</dt>
              <dd>${n(-Math.abs(l))}</dd>
            </div>`}
      ${u===void 0?c:a`<div class="total">
              <dt>${i("basket.total")}</dt>
              <dd>${n(u)}</dd>
            </div>`}
    </dl>`}removeLine(e){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:e.sku,quantity:0},bubbles:!0,composed:!0}))}};I.styles=[k,f`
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
    `],d([h({attribute:!1})],I.prototype,"snapshot",2),d([h({attribute:!1})],I.prototype,"i18n",2),d([h({attribute:!1})],I.prototype,"api",2),d([x()],I.prototype,"swap",2),I=d([$("jumbo-basket-view")],I);var xe={products:[],total:0,loading:!1,loadingMore:!1,loaded:!1,error:void 0,hasMore:!1},U=class{constructor(t,e=24){this.onChange=t;this.pageSize=e;this.state=xe;this.token=0}reset(){this.token++,this.fetchPage=void 0,this.update(xe)}async load(t){this.fetchPage=t;let e=++this.token;this.update({...xe,loading:!0});try{let i=await t(0,this.pageSize);e===this.token&&this.update({...xe,loaded:!0,...this.merge([],i)})}catch(i){e===this.token&&this.update({...xe,error:w(i)})}}async reload(){this.fetchPage&&await this.load(this.fetchPage)}async loadMore(){let{state:t,fetchPage:e}=this;if(!e||!t.hasMore||t.loading||t.loadingMore)return;let i=this.token;this.update({...t,loadingMore:!0,error:void 0});try{let r=await e(t.products.length,this.pageSize);i===this.token&&this.update({...t,loadingMore:!1,...this.merge(t.products,r)})}catch(r){i===this.token&&this.update({...t,loadingMore:!1,error:w(r)})}}merge(t,e){let i=new Set(t.map(n=>n.sku)),r=e.products.filter(n=>!i.has(n.sku));return{products:[...t,...r],total:e.total,hasMore:e.products.length>0&&t.length+e.products.length<e.total}}update(t){this.state=t,this.onChange()}};var B=class extends g{constructor(){super(...arguments);this.quantity=0;this.open=e=>{be(e,this.product.sku,this.product)}}render(){let{product:e,i18n:i}=this,r=e.available===!1;return a`<article class=${r?"unavailable":""} aria-label=${e.title}>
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
        ${ye(e)?a`<span class="badge">${i.localize("product.promo")}</span>`:c}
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
        <p class="prices">${te(e,i)}</p>
        ${r?a`<p class="unavailable-label">${i.localize("product.unavailable")}</p>`:a`<p class="unit">${le(e,i)}</p>`}
      </div>
    </article>`}};B.styles=[k,f`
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
    `],d([h({attribute:!1})],B.prototype,"product",2),d([h({type:Number})],B.prototype,"quantity",2),d([h({attribute:!1})],B.prototype,"i18n",2),B=d([$("jumbo-product-tile")],B);var hi=Array.from({length:8},(s,t)=>t),F=class extends g{constructor(){super(...arguments);this.quantities=new Map}render(){let{state:e,i18n:i}=this;return e.loading?a`<div
        class="grid"
        aria-busy="true"
        aria-label=${i.localize("products.loading")}
      >
        ${hi.map(()=>a`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`)}
      </div>`:a`<ul class="grid">
        ${Re(e.products,r=>r.sku,r=>a`<li>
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
            </div>`:c}`}loadMore(){this.dispatchEvent(new CustomEvent("jumbo-load-more",{bubbles:!0,composed:!0}))}};F.styles=[k,f`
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
    `],d([h({attribute:!1})],F.prototype,"state",2),d([h({attribute:!1})],F.prototype,"quantities",2),d([h({attribute:!1})],F.prototype,"i18n",2),F=d([$("jumbo-product-grid")],F);var q=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new U(()=>this.requestUpdate());this.started=!1}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.loader.load((i,r)=>this.api.earlierBought(i,r)))}render(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?H(e,i.error,()=>{this.loader.reload()}):i.loaded&&i.products.length===0?C({icon:"earlier",title:e("earlier.empty_title"),text:e("earlier.empty_text")}):a`<jumbo-product-grid
      .state=${i}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${()=>{this.loader.loadMore()}}
    ></jumbo-product-grid>`}};q.styles=[k,f`
      :host {
        display: block;
      }
    `],d([h({attribute:!1})],q.prototype,"api",2),d([h({attribute:!1})],q.prototype,"quantities",2),d([h({attribute:!1})],q.prototype,"i18n",2),d([h({type:Boolean})],q.prototype,"active",2),q=d([$("jumbo-earlier-view")],q);var mi=[0,1,2],T=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.adding=!1;this.loader=new U(()=>this.requestUpdate());this.started=!1;this.token=0;this.addToken=0}willUpdate(e){e.has("api")&&(this.started=!1,this.selected=void 0),this.active&&!this.started&&(this.started=!0,this.loadLists())}render(){return this.selected?this.renderList(this.selected):this.renderLists()}renderLists(){let{localize:e}=this.i18n;return this.error?H(e,this.error,()=>{this.loadLists()}):this.lists?this.lists.length===0?C({icon:"lists",title:e("lists.empty_title"),text:e("lists.empty_text")}):a`<ul class="lists">
      ${this.lists.map(i=>a`<li>
            <button type="button" class="list" @click=${()=>this.select(i)}>
              <span class="list-icon">${b("lists")}</span>
              <span class="list-text">
                <span class="list-title">${i.title}</span>
                ${i.product_count===null?c:a`<span class="list-count"
                        >${e("lists.count",{count:i.product_count})}</span
                      >`}
              </span>
              ${b("chevron")}
            </button>
          </li>`)}
    </ul>`:a`<div class="lists" aria-busy="true" aria-label=${e("products.loading")}>
        ${mi.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderList(e){let{localize:i}=this.i18n,r=this.loader.state;return a`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${i("lists.back")}
          title=${i("lists.back")}
          @click=${this.back}
        >
          ${b("back")}
        </button>
        <h2>${e.title}</h2>
        ${r.products.length>0?a`<button
                type="button"
                class="button add-all"
                ?disabled=${this.adding}
                @click=${()=>{this.addAll(e)}}
              >
                ${b("basket")} ${i(this.adding?"lists.adding":"lists.add_all")}
              </button>`:c}
      </div>
      ${this.feedback?a`<p
              class="feedback ${this.feedback.error?"error":""}"
              role=${this.feedback.error?"alert":"status"}
            >
              ${b(this.feedback.error?"alert":"check")}
              <span>${this.feedback.text}</span>
            </p>`:c}
      ${r.error&&r.products.length===0?H(i,r.error,()=>{this.loader.reload()}):r.loaded&&r.products.length===0?C({icon:"lists",title:i("lists.list_empty_title"),text:i("lists.list_empty_text")}):a`<jumbo-product-grid
                .state=${r}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${()=>{this.loader.loadMore()}}
              ></jumbo-product-grid>`}`}async loadLists(){let e=++this.token;this.error=void 0,this.lists=void 0;try{let i=await this.api.lists();e===this.token&&(this.lists=i)}catch(i){e===this.token&&(this.error=w(i))}}async addAll(e){let{localize:i}=this.i18n,r=++this.addToken;this.adding=!0,this.feedback=void 0;try{let o=await this.api.addListToBasket(e.id);if(r!==this.addToken)return;let n=o.added.reduce((l,u)=>l+u.quantity,0),p=o.skipped.length;this.feedback={error:!1,text:[i("lists.added",{count:n}),...p>0?[i("lists.skipped",{count:p})]:[]].join(" ")}}catch(o){if(r!==this.addToken)return;let n=w(o);this.feedback={error:!0,text:n.kind==="unknown"?i("lists.add_failed"):ie(i,n)}}finally{r===this.addToken&&(this.adding=!1)}}select(e){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=e,this.loader.load((i,r)=>this.api.list(e.id,i,r)),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}back(){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=void 0,this.loader.reset()}};T.styles=[k,f`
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
    `],d([h({attribute:!1})],T.prototype,"api",2),d([h({attribute:!1})],T.prototype,"quantities",2),d([h({attribute:!1})],T.prototype,"i18n",2),d([h({type:Boolean})],T.prototype,"active",2),d([x()],T.prototype,"lists",2),d([x()],T.prototype,"error",2),d([x()],T.prototype,"selected",2),d([x()],T.prototype,"adding",2),d([x()],T.prototype,"feedback",2),T=d([$("jumbo-lists-view")],T);var gi=250,fi=2,E=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.submitted="";this.suggestions=[];this.activeIndex=-1;this.open=!1;this.loader=new U(()=>this.requestUpdate());this.suggestToken=0}disconnectedCallback(){super.disconnectedCallback(),this.cancelSuggestions()}render(){let{localize:e}=this.i18n,i=this.open&&this.suggestions.length>0;return a`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${b("search")}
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
                  ${b("close")}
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
                ${b("search")}<span>${r}</span>
              </li>`)}
        </ul>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?H(e,i.error,()=>{this.loader.reload()}):this.submitted?i.loaded&&i.products.length===0?C({icon:"search",title:e("search.empty_title"),text:e("search.empty_text",{query:this.submitted})}):a`${i.loaded?a`<p class="count" role="status">
              ${e("search.results",{count:i.total})}
            </p>`:c}
      <jumbo-product-grid
        .state=${i}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${()=>{this.loader.loadMore()}}
      ></jumbo-product-grid>
      ${i.error?a`<p class="inline-error" role="alert">${e("error.unknown")}</p>`:c}`:C({icon:"search",title:e("search.start_title"),text:e("search.start_text")})}onSubmit(e){e.preventDefault(),this.search(this.suggestions[this.activeIndex]??this.query)}onInput(e){this.query=e.target.value,this.activeIndex=-1,this.cancelSuggestions();let i=this.query.trim();if(i.length<fi){this.suggestions=[];return}let r=this.suggestToken;this.timer=setTimeout(()=>{this.api.suggestions(i).then(o=>{r===this.suggestToken&&(this.suggestions=o,this.open=!0)},()=>{r===this.suggestToken&&(this.suggestions=[])})},gi)}onKeydown(e){let i=this.suggestions.length;if(e.key==="Escape"&&this.open)this.open=!1,this.activeIndex=-1,e.stopPropagation();else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&i>0){e.preventDefault(),this.open=!0;let r=e.key==="ArrowDown"?1:-1;this.activeIndex=(this.activeIndex+1+r+i+1)%(i+1)-1}}onFocus(){this.open=!0}onBlur(){this.open=!1,this.activeIndex=-1}keepFocus(e){e.preventDefault()}clear(){this.cancelSuggestions(),this.query="",this.submitted="",this.suggestions=[],this.activeIndex=-1,this.loader.reset(),this.renderRoot.querySelector("input")?.focus()}search(e){let i=e.trim();this.cancelSuggestions(),this.open=!1,this.activeIndex=-1,i&&(this.query=i,this.submitted=i,this.suggestions=[],this.loader.load((r,o)=>this.api.search(i,r,o)))}cancelSuggestions(){this.suggestToken++,clearTimeout(this.timer),this.timer=void 0}};E.styles=[k,f`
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
    `],d([h({attribute:!1})],E.prototype,"api",2),d([h({attribute:!1})],E.prototype,"quantities",2),d([h({attribute:!1})],E.prototype,"i18n",2),d([x()],E.prototype,"query",2),d([x()],E.prototype,"submitted",2),d([x()],E.prototype,"suggestions",2),d([x()],E.prototype,"activeIndex",2),d([x()],E.prototype,"open",2),E=d([$("jumbo-search-view")],E);var Ht=90,Pt=240,Je=48,z=class extends g{constructor(){super(...arguments);this.sku="";this.token=0}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}render(){let e=this.history;if(!e||e.history.length===0)return c;let{localize:i,language:r}=this.i18n,o=l=>O(l,r),n=e.history.map(l=>l.effective),p=e.current?.effective??n[n.length-1];return a`<section>
      <h3>${i("price.title")}</h3>
      <p class="period">${i("price.days",{days:Ht})}</p>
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
    </section>`}renderLine(e){let i=Math.min(...e),r=Math.max(...e)-i||1,o=Pt/(e.length-1),n=e.map((p,l)=>{let u=Je-4-(p-i)/r*(Je-8);return`${(l*o).toFixed(1)},${u.toFixed(1)}`}).join(" ");return a`<svg
      class="line"
      viewBox="0 0 ${Pt} ${Je}"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      ${ht`<polyline points=${n}></polyline>`}
    </svg>`}async load(){let e=++this.token;if(this.history=void 0,!!this.sku)try{let i=await this.api.priceHistory(this.sku,Ht);e===this.token&&(this.history=i)}catch{}}};z.styles=[k,f`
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
    `],d([h({attribute:!1})],z.prototype,"api",2),d([h()],z.prototype,"sku",2),d([h({attribute:!1})],z.prototype,"i18n",2),d([x()],z.prototype,"history",2),z=d([$("jumbo-price-history")],z);var Mt=["A","B","C","D","E"],bi=[{field:"description",label:"detail.description"},{field:"preparation",label:"detail.preparation"},{field:"storage",label:"detail.storage"},{field:"origin",label:"detail.origin"},{field:"safety_warning",label:"detail.safety_warning"}],S=class extends g{constructor(){super(...arguments);this.sku="";this.preview=null;this.quantity=0;this.loadToken=0;this.retry=()=>{this.load()};this.close=()=>{this.dispatchEvent(new CustomEvent("jumbo-close-product",{bubbles:!0,composed:!0}))}}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}firstUpdated(){this.closeButton?.focus()}async load(){let e=++this.loadToken;this.detail=void 0,this.error=void 0;try{let i=await this.api.product(this.sku);e===this.loadToken&&(this.detail=i)}catch(i){e===this.loadToken&&(this.error=w(i))}}render(){let{localize:e}=this.i18n,i=this.detail??this.preview;return a`<section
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
          ${b("back")}
        </button>
      </div>
      ${i?this.renderHero(i):c}
      ${this.error?H(e,this.error,this.retry):this.detail?this.renderDetails(this.detail):a`<div class="loading" aria-busy="true" aria-label=${e("products.loading")}>
                ${i?c:a`<div class="skeleton hero-skeleton"></div>`}
                <div class="skeleton line"></div>
                <div class="skeleton line short"></div>
                <div class="skeleton block"></div>
              </div>`}
    </section>`}renderHero(e){let{i18n:i}=this,r=e.available===!1;return a`<div class="hero">
      <div class="media">
        <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
        ${ye(e)?a`<span class="badge">${i.localize("product.promo")}</span>`:c}
      </div>
      <div class="summary">
        ${e.brand?a`<p class="brand">${e.brand}</p>`:c}
        <h2 id="detail-title">${e.title}</h2>
        ${e.subtitle?a`<p class="subtitle">${e.subtitle}</p>`:c}
        <p class="prices">${te(e,i)} ${le(e,i)}</p>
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
    </div>`}renderNutriScore(e){return!e||!Mt.includes(e)?c:a`<div
      class="nutri-score"
      role="img"
      aria-label=${this.i18n.localize("detail.nutri_score",{score:e})}
    >
      ${Mt.map(i=>a`<span class="score-${i.toLowerCase()} ${i===e?"active":""}"
            >${i}</span
          >`)}
    </div>`}renderDetails(e){let{localize:i}=this.i18n,{contains:r,may_contain:o}=e.allergens,n=bi.filter(({field:l})=>e[l]),p=r.length>0||o.length>0||e.ingredients.length>0||n.length;return a`<div class="details">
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
      ${n.map(({field:l,label:u})=>a`<section class=${l.replace("_","-")}>
            <h3>${i(u)}</h3>
            <p>${e[l]}</p>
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
    </div>`}onKeydown(e){e.key==="Escape"&&(e.stopPropagation(),this.close())}};S.styles=[k,f`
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
    `],d([h({attribute:!1})],S.prototype,"api",2),d([h()],S.prototype,"sku",2),d([h({attribute:!1})],S.prototype,"preview",2),d([h({type:Number})],S.prototype,"quantity",2),d([h({attribute:!1})],S.prototype,"i18n",2),d([x()],S.prototype,"detail",2),d([x()],S.prototype,"error",2),d([yt(".close")],S.prototype,"closeButton",2),S=d([$("jumbo-product-detail")],S);function Rt(s,t){return s.toast?a`<div class="toast" role="alert">
    <span>${s.toast}</span>
    <button
      type="button"
      aria-label=${t.localize("error.dismiss")}
      @click=${s.dismissToast}
    >
      ${b("close")}
    </button>
  </div>`:c}function Vt(s,t){let{api:e,detail:i}=s;return!e||!i?c:a`<div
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
  </div>`}var It=f`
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
`;var qt=5e3,yi=6e4,Ve=class{constructor(t){this.api=t;this.wanted=new Map;this.inFlight=new Set;this.listeners=new Set;this.errorListeners=new Set;this.connectToken=0;this.retryDelay=qt}get snapshot(){return this.cached??=this.buildSnapshot(),this.cached}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}onChangeFailed(t){return this.errorListeners.add(t),()=>this.errorListeners.delete(t)}async connect(){let t=++this.connectToken;clearTimeout(this.retryTimer),this.disconnectSubscription();try{this.readyCleanup??=this.api.onConnectionReady(()=>{this.connect()});let e=await this.api.subscribeBasket(i=>{t===this.connectToken&&(this.basket=i,this.error=void 0,this.notify())});t===this.connectToken?(this.unsubscribe=e,this.retryDelay=qt):this.release(e)}catch(e){if(t!==this.connectToken)return;this.error=w(e),this.error.kind==="unavailable"&&(this.retryTimer=setTimeout(()=>{this.connect()},this.retryDelay),this.retryDelay=Math.min(this.retryDelay*2,yi)),this.notify()}}disconnect(){this.connectToken++,clearTimeout(this.retryTimer),this.readyCleanup?.(),this.readyCleanup=void 0,this.disconnectSubscription()}quantityOf(t){return this.snapshot.quantities.get(t)??0}setQuantity(t,e){this.wanted.set(t,Math.max(e,0)),this.notify(),this.inFlight.has(t)||this.flush(t)}async flush(t){this.inFlight.add(t);try{for(;;){let e=this.wanted.get(t);if(e===void 0)return;let i;try{i=await this.api.setQuantity(t,e)}catch(r){this.wanted.delete(t),this.notify();let o=w(r);this.errorListeners.forEach(n=>n(o,t));return}if(this.basket=i,this.error=void 0,this.wanted.get(t)===e){this.wanted.delete(t),this.notify();return}this.notify()}}finally{this.inFlight.delete(t)}}disconnectSubscription(){let t=this.unsubscribe;this.unsubscribe=void 0,t&&this.release(t)}release(t){new Promise(e=>{e(t())}).catch(()=>{})}notify(){this.cached=void 0;let t=this.snapshot;this.listeners.forEach(e=>e(t))}buildSnapshot(){let t=new Map,e=[];for(let r of this.basket?.lines??[]){let o=this.wanted.get(r.sku)??r.quantity;o>0&&(t.set(r.sku,o),e.push(o===r.quantity?r:{...r,quantity:o}))}let i=0;for(let[r,o]of this.wanted)o>0&&!t.has(r)&&(t.set(r,o),i++);return{basket:this.basket,lines:e,quantities:t,lineCount:e.length+i,pending:this.wanted.size>0,error:this.error}}};var vi=6e3,Ie=class{constructor(t,e){this.host=t;this.localize=e;this.storeCleanup=[];this.token=0;this.onSetQuantity=t=>{this.store?.setQuantity(t.detail.sku,t.detail.quantity)};this.onOpenProduct=t=>{let[e]=t.composedPath();this.detailOpener=e instanceof HTMLElement?e:void 0,this.detail=t.detail,this.host.requestUpdate()};this.closeProduct=()=>{this.detail=void 0;let t=this.detailOpener;this.detailOpener=void 0,this.host.requestUpdate(),this.host.updateComplete.then(()=>t?.focus())};this.dismissToast=()=>{clearTimeout(this.toastTimer),this.toast=void 0,this.host.requestUpdate()};t.addController(this)}hostDisconnected(){this.stop(),clearTimeout(this.toastTimer)}async start(t){let e=++this.token,i=this.host.hass;if(!i)return;this.teardownStore(),this.setupError=void 0,this.api=void 0,this.snapshot=void 0,this.detail=void 0,this.host.requestUpdate();let r;try{r=t||await vt(i)}catch(p){e===this.token&&(this.setupError=w(p),this.host.requestUpdate());return}if(e!==this.token)return;let o=new Ce(()=>{if(!this.host.hass)throw new j("unavailable");return this.host.hass},r),n=new Ve(o);this.storeCleanup=[n.subscribe(p=>{this.snapshot=p,this.host.requestUpdate()}),n.onChangeFailed(p=>{this.showError(this.localize()("error.change_failed"),p)})],this.store=n,this.api=o,this.snapshot=n.snapshot,this.host.requestUpdate(),await n.connect()}stop(){this.token++,this.teardownStore()}showError(t,e){let i=e.kind==="unknown"?"":` ${ie(this.localize(),e)}`;this.toast=`${t}${i}`,clearTimeout(this.toastTimer),this.toastTimer=setTimeout(this.dismissToast,vi),this.host.requestUpdate()}teardownStore(){this.storeCleanup.forEach(t=>t()),this.storeCleanup=[],this.store?.disconnect(),this.store=void 0}};var re=[{id:"search",icon:"search"},{id:"basket",icon:"basket"},{id:"earlier",icon:"earlier"},{id:"lists",icon:"lists"}],Z=class extends g{constructor(){super(...arguments);this.tab="search";this.session=new Ie(this,()=>this.i18n.localize);this.needsSetup=!0;this.retry=()=>{this.needsSetup=!0,this.requestUpdate()}}static getConfigElement(){return document.createElement("jumbo-card-editor")}static getStubConfig(){return{type:"custom:jumbo-card"}}setConfig(e){if(e.entry_id!==void 0&&typeof e.entry_id!="string")throw new Error("entry_id must be a string");this.config?.entry_id!==e.entry_id&&(this.needsSetup=!0),this.config=e}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6,min_rows:6}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&(this.needsSetup=!0,this.requestUpdate())}willUpdate(){this.needsSetup&&this.hass&&this.config&&(this.needsSetup=!1,this.session.start(this.config.entry_id))}get i18n(){let e=He(this.hass);return this.i18nCache?.language!==e&&(this.i18nCache={language:e,localize:ne(e)}),this.i18nCache}render(){if(!this.hass||!this.config)return a``;let e=this.i18n,{session:i}=this,r=i.setupError??i.snapshot?.error;return a`<ha-card>
      ${r?H(e.localize,r,this.retry):this.renderApp(e)}
      ${Rt(i,e)}
    </ha-card>`}renderApp(e){let{session:i}=this,{api:r,snapshot:o,detail:n}=i,p=o?.quantities??new Map,l=o?.lineCount??0;return a`<div
        class="tabs"
        role="tablist"
        ?hidden=${n!==void 0}
        aria-label=${e.localize("card.name")}
        @keydown=${this.onTabKeydown}
      >
        ${re.map(u=>{let v=u.id===this.tab;return a`<button
            type="button"
            role="tab"
            id="tab-${u.id}"
            class="tab"
            aria-selected=${v?"true":"false"}
            aria-controls="panel-${u.id}"
            tabindex=${v?0:-1}
            @click=${()=>this.selectTab(u.id)}
          >
            <span class="tab-icon ${u.id==="basket"&&l>0?"has-badge":""}">
              ${b(u.icon)}
              ${u.id==="basket"&&l>0?a`<span class="badge" aria-hidden="true"
                      >${l>99?"99+":l}</span
                    >`:c}
            </span>
            <span class="tab-label">${e.localize(`tab.${u.id}`)}</span>
            ${u.id==="basket"&&l>0?a`<span class="sr-only">${e.localize("tab.basket_count",{count:l})}</span>`:c}
          </button>`})}
      </div>
      <div
        class="content"
        ?hidden=${n!==void 0}
        @jumbo-set-quantity=${i.onSetQuantity}
        @jumbo-open-product=${i.onOpenProduct}
      >
        ${r&&o?a`<div
                  id="panel-search"
                  role="tabpanel"
                  aria-labelledby="tab-search"
                  ?hidden=${this.tab!=="search"}
                >
                  <jumbo-search-view
                    .api=${r}
                    .quantities=${p}
                    .i18n=${e}
                  ></jumbo-search-view>
                </div>
                <div
                  id="panel-basket"
                  role="tabpanel"
                  aria-labelledby="tab-basket"
                  ?hidden=${this.tab!=="basket"}
                >
                  <jumbo-basket-view
                    .snapshot=${o}
                    .api=${r}
                    .i18n=${e}
                  ></jumbo-basket-view>
                </div>
                <div
                  id="panel-earlier"
                  role="tabpanel"
                  aria-labelledby="tab-earlier"
                  ?hidden=${this.tab!=="earlier"}
                >
                  <jumbo-earlier-view
                    .api=${r}
                    .quantities=${p}
                    .i18n=${e}
                    .active=${this.tab==="earlier"}
                  ></jumbo-earlier-view>
                </div>
                <div
                  id="panel-lists"
                  role="tabpanel"
                  aria-labelledby="tab-lists"
                  ?hidden=${this.tab!=="lists"}
                >
                  <jumbo-lists-view
                    .api=${r}
                    .quantities=${p}
                    .i18n=${e}
                    .active=${this.tab==="lists"}
                  ></jumbo-lists-view>
                </div>`:a`<div class="starting" aria-busy="true">
                <div class="skeleton bar"></div>
                <div class="skeleton block"></div>
              </div>`}
      </div>
      ${Vt(i,e)}`}selectTab(e){this.tab=e}onTabKeydown(e){let i=re.findIndex(n=>n.id===this.tab),r;if(e.key==="ArrowRight")r=(i+1)%re.length;else if(e.key==="ArrowLeft")r=(i-1+re.length)%re.length;else if(e.key==="Home")r=0;else if(e.key==="End")r=re.length-1;else return;e.preventDefault();let o=re[r];o&&(this.tab=o.id,this.updateComplete.then(()=>this.renderRoot.querySelector(`#tab-${o.id}`)?.focus()))}};Z.styles=[k,It,f`
      :host {
        display: block;
        height: 100%;
      }

      ha-card {
        position: relative;
        display: flex;
        flex-direction: column;
        height: 100%;
        /* Unlike hidden, clip keeps the toast sticky against the page scroll. */
        overflow: clip;
        container-type: inline-size;
      }

      .tabs {
        display: flex;
        flex: none;
        border-bottom: 1px solid var(--_divider);
      }

      .tab {
        position: relative;
        display: flex;
        flex: 1 1 0;
        min-width: 0;
        align-items: center;
        justify-content: center;
        gap: 8px;
        min-height: 52px;
        padding: 6px 8px;
        color: var(--_muted);
        font-size: 0.9rem;
        font-weight: 500;
        transition: color 120ms;
      }

      .tab:hover {
        color: var(--primary-text-color);
      }

      .tab:focus-visible {
        outline-offset: -3px;
        border-radius: 8px;
      }

      .tab[aria-selected="true"] {
        color: var(--primary-text-color);
      }

      .tab[aria-selected="true"]::after {
        content: "";
        position: absolute;
        left: 12px;
        right: 12px;
        bottom: 0;
        height: 3px;
        border-radius: 3px 3px 0 0;
        background: var(--_accent);
      }

      .tab-icon {
        position: relative;
        display: inline-flex;
      }

      .tab-icon.has-badge {
        margin-inline-end: 10px;
      }

      .tab-label {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .badge {
        position: absolute;
        top: -6px;
        right: -10px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 9px;
        background: var(--_accent);
        color: var(--_on-accent);
        font-size: 0.7rem;
        font-weight: 700;
        line-height: 18px;
        text-align: center;
      }

      @container (max-width: 520px) {
        .tab {
          flex-direction: column;
          gap: 2px;
          min-height: 58px;
          font-size: 0.72rem;
        }

        .tab-icon.has-badge {
          margin-inline-end: 0;
        }

        .tab-label {
          max-width: 100%;
          white-space: normal;
          line-height: 1.15;
          text-align: center;
        }
      }

      .content {
        flex: 1;
        min-height: 0;
        padding: 16px;
        overflow-y: auto;
      }

      .starting {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }

      .skeleton.bar {
        height: 48px;
        border-radius: 24px;
      }

      .skeleton.block {
        height: 180px;
        border-radius: 12px;
      }
    `],d([h({attribute:!1})],Z.prototype,"hass",2),d([x()],Z.prototype,"config",2),d([x()],Z.prototype,"tab",2),Z=d([$("jumbo-card")],Z);var xi=ne(document.documentElement.lang||navigator.language);window.customCards??=[];window.customCards.some(s=>s.type==="jumbo-card")||window.customCards.push({type:"jumbo-card",name:"Jumbo",description:xi("card.description"),preview:!1,documentationURL:"https://github.com/erwindouna/ha-jumbo"});
