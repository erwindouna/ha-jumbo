var Ht=Object.defineProperty;var Rt=Object.getOwnPropertyDescriptor;var d=(s,e,t,i)=>{for(var r=i>1?void 0:i?Rt(e,t):e,o=s.length-1,n;o>=0;o--)(n=s[o])&&(r=(i?n(e,t,r):n(r))||r);return i&&r&&Ht(e,t,r),r};var xe=globalThis,_e=xe.ShadowRoot&&(xe.ShadyCSS===void 0||xe.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ze=Symbol(),Je=new WeakMap,ae=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==ze)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(_e&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=Je.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&Je.set(t,e))}return e}toString(){return this.cssText}},Ye=s=>new ae(typeof s=="string"?s:s+"",void 0,ze),b=(s,...e)=>{let t=s.length===1?s[0]:e.reduce((i,r,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[o+1],s[0]);return new ae(t,s,ze)},Xe=(s,e)=>{if(_e)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),r=xe.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=t.cssText,s.appendChild(i)}},Ne=_e?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Ye(t)})(s):s;var{is:qt,defineProperty:It,getOwnPropertyDescriptor:zt,getOwnPropertyNames:Nt,getOwnPropertySymbols:Ot,getPrototypeOf:Vt}=Object,$e=globalThis,et=$e.trustedTypes,Ut=et?et.emptyScript:"",Dt=$e.reactiveElementPolyfillSupport,le=(s,e)=>s,de={toAttribute(s,e){switch(e){case Boolean:s=s?Ut:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},ke=(s,e)=>!qt(s,e),tt={attribute:!0,type:String,converter:de,reflect:!1,useDefault:!1,hasChanged:ke};Symbol.metadata??=Symbol("metadata"),$e.litPropertyMetadata??=new WeakMap;var H=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=tt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),r=this.getPropertyDescriptor(e,i,t);r!==void 0&&It(this.prototype,e,r)}}static getPropertyDescriptor(e,t,i){let{get:r,set:o}=zt(this.prototype,e)??{get(){return this[t]},set(n){this[t]=n}};return{get:r,set(n){let c=r?.call(this);o?.call(this,n),this.requestUpdate(e,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??tt}static _$Ei(){if(this.hasOwnProperty(le("elementProperties")))return;let e=Vt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(le("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(le("properties"))){let t=this.properties,i=[...Nt(t),...Ot(t)];for(let r of i)this.createProperty(r,t[r])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,r]of t)this.elementProperties.set(i,r)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let r=this._$Eu(t,i);r!==void 0&&this._$Eh.set(r,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let r of i)t.unshift(Ne(r))}else e!==void 0&&t.push(Ne(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Xe(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),r=this.constructor._$Eu(e,i);if(r!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:de).toAttribute(t,i.type);this._$Em=e,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(e,t){let i=this.constructor,r=i._$Eh.get(e);if(r!==void 0&&this._$Em!==r){let o=i.getPropertyOptions(r),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:de;this._$Em=r;let c=n.fromAttribute(t,o.type);this[r]=c??this._$Ej?.get(r)??c,this._$Em=null}}requestUpdate(e,t,i,r=!1,o){if(e!==void 0){let n=this.constructor;if(r===!1&&(o=this[e]),i??=n.getPropertyOptions(e),!((i.hasChanged??ke)(o,t)||i.useDefault&&i.reflect&&o===this._$Ej?.get(e)&&!this.hasAttribute(n._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:r,wrapped:o},n){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,n??t??this[e]),o!==!0||n!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),r===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[r,o]of i){let{wrapped:n}=o,c=this[r];n!==!0||this._$AL.has(r)||c===void 0||this.C(r,void 0,o,c)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};H.elementStyles=[],H.shadowRootOptions={mode:"open"},H[le("elementProperties")]=new Map,H[le("finalized")]=new Map,Dt?.({ReactiveElement:H}),($e.reactiveElementVersions??=[]).push("2.1.2");var Ve=globalThis,it=s=>s,we=Ve.trustedTypes,rt=we?we.createPolicy("lit-html",{createHTML:s=>s}):void 0,Ue="$lit$",R=`lit$${Math.random().toFixed(9).slice(2)}$`,De="?"+R,Bt=`<${De}>`,K=document,pe=()=>K.createComment(""),ue=s=>s===null||typeof s!="object"&&typeof s!="function",Be=Array.isArray,dt=s=>Be(s)||typeof s?.[Symbol.iterator]=="function",Oe=`[ 	
\f\r]`,ce=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,st=/-->/g,ot=/>/g,B=RegExp(`>|${Oe}(?:([^\\s"'>=/]+)(${Oe}*=${Oe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),nt=/'/g,at=/"/g,ct=/^(?:script|style|textarea|title)$/i,Fe=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),a=Fe(1),xi=Fe(2),_i=Fe(3),q=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),lt=new WeakMap,F=K.createTreeWalker(K,129);function pt(s,e){if(!Be(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return rt!==void 0?rt.createHTML(e):e}var ut=(s,e)=>{let t=s.length-1,i=[],r,o=e===2?"<svg>":e===3?"<math>":"",n=ce;for(let c=0;c<t;c++){let l=s[c],h,v,m=-1,x=0;for(;x<l.length&&(n.lastIndex=x,v=n.exec(l),v!==null);)x=n.lastIndex,n===ce?v[1]==="!--"?n=st:v[1]!==void 0?n=ot:v[2]!==void 0?(ct.test(v[2])&&(r=RegExp("</"+v[2],"g")),n=B):v[3]!==void 0&&(n=B):n===B?v[0]===">"?(n=r??ce,m=-1):v[1]===void 0?m=-2:(m=n.lastIndex-v[2].length,h=v[1],n=v[3]===void 0?B:v[3]==='"'?at:nt):n===at||n===nt?n=B:n===st||n===ot?n=ce:(n=B,r=void 0);let g=n===B&&s[c+1].startsWith("/>")?" ":"";o+=n===ce?l+Bt:m>=0?(i.push(h),l.slice(0,m)+Ue+l.slice(m)+R+g):l+R+(m===-2?c:g)}return[pt(s,o+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},he=class s{constructor({strings:e,_$litType$:t},i){let r;this.parts=[];let o=0,n=0,c=e.length-1,l=this.parts,[h,v]=ut(e,t);if(this.el=s.createElement(h,i),F.currentNode=this.el.content,t===2||t===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(r=F.nextNode())!==null&&l.length<c;){if(r.nodeType===1){if(r.hasAttributes())for(let m of r.getAttributeNames())if(m.endsWith(Ue)){let x=v[n++],g=r.getAttribute(m).split(R),w=/([.?@])?(.*)/.exec(x);l.push({type:1,index:o,name:w[2],strings:g,ctor:w[1]==="."?Ee:w[1]==="?"?Te:w[1]==="@"?Se:Q}),r.removeAttribute(m)}else m.startsWith(R)&&(l.push({type:6,index:o}),r.removeAttribute(m));if(ct.test(r.tagName)){let m=r.textContent.split(R),x=m.length-1;if(x>0){r.textContent=we?we.emptyScript:"";for(let g=0;g<x;g++)r.append(m[g],pe()),F.nextNode(),l.push({type:2,index:++o});r.append(m[x],pe())}}}else if(r.nodeType===8)if(r.data===De)l.push({type:2,index:o});else{let m=-1;for(;(m=r.data.indexOf(R,m+1))!==-1;)l.push({type:7,index:o}),m+=R.length-1}o++}}static createElement(e,t){let i=K.createElement("template");return i.innerHTML=e,i}};function Z(s,e,t=s,i){if(e===q)return e;let r=i!==void 0?t._$Co?.[i]:t._$Cl,o=ue(e)?void 0:e._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(s),r._$AT(s,t,i)),i!==void 0?(t._$Co??=[])[i]=r:t._$Cl=r),r!==void 0&&(e=Z(s,r._$AS(s,e.values),r,i)),e}var Ae=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,r=(e?.creationScope??K).importNode(t,!0);F.currentNode=r;let o=F.nextNode(),n=0,c=0,l=i[0];for(;l!==void 0;){if(n===l.index){let h;l.type===2?h=new te(o,o.nextSibling,this,e):l.type===1?h=new l.ctor(o,l.name,l.strings,this,e):l.type===6&&(h=new Le(o,this,e)),this._$AV.push(h),l=i[++c]}n!==l?.index&&(o=F.nextNode(),n++)}return F.currentNode=K,r}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},te=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,r){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Z(this,e,t),ue(e)?e===p||e==null||e===""?(this._$AH!==p&&this._$AR(),this._$AH=p):e!==this._$AH&&e!==q&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):dt(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==p&&ue(this._$AH)?this._$AA.nextSibling.data=e:this.T(K.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,r=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=he.createElement(pt(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(t);else{let o=new Ae(r,this),n=o.u(this.options);o.p(t),this.T(n),this._$AH=o}}_$AC(e){let t=lt.get(e.strings);return t===void 0&&lt.set(e.strings,t=new he(e)),t}k(e){Be(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,r=0;for(let o of e)r===t.length?t.push(i=new s(this.O(pe()),this.O(pe()),this,this.options)):i=t[r],i._$AI(o),r++;r<t.length&&(this._$AR(i&&i._$AB.nextSibling,r),t.length=r)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=it(e).nextSibling;it(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},Q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,r,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=e,this.name=t,this._$AM=r,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(e,t=this,i,r){let o=this.strings,n=!1;if(o===void 0)e=Z(this,e,t,0),n=!ue(e)||e!==this._$AH&&e!==q,n&&(this._$AH=e);else{let c=e,l,h;for(e=o[0],l=0;l<o.length-1;l++)h=Z(this,c[i+l],t,l),h===q&&(h=this._$AH[l]),n||=!ue(h)||h!==this._$AH[l],h===p?e=p:e!==p&&(e+=(h??"")+o[l+1]),this._$AH[l]=h}n&&!r&&this.j(e)}j(e){e===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},Ee=class extends Q{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===p?void 0:e}},Te=class extends Q{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==p)}},Se=class extends Q{constructor(e,t,i,r,o){super(e,t,i,r,o),this.type=5}_$AI(e,t=this){if((e=Z(this,e,t,0)??p)===q)return;let i=this._$AH,r=e===p&&i!==p||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,o=e!==p&&(i===p||r);r&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},Le=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){Z(this,e)}},ht={M:Ue,P:R,A:De,C:1,L:ut,R:Ae,D:dt,V:Z,I:te,H:Q,N:Te,U:Se,B:Ee,F:Le},Ft=Ve.litHtmlPolyfillSupport;Ft?.(he,te),(Ve.litHtmlVersions??=[]).push("3.3.3");var mt=(s,e,t)=>{let i=t?.renderBefore??e,r=i._$litPart$;if(r===void 0){let o=t?.renderBefore??null;i._$litPart$=r=new te(e.insertBefore(pe(),o),o,void 0,t??{})}return r._$AI(s),r};var Ke=globalThis,f=class extends H{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=mt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}};f._$litElement$=!0,f.finalized=!0,Ke.litElementHydrateSupport?.({LitElement:f});var Kt=Ke.litElementPolyfillSupport;Kt?.({LitElement:f});(Ke.litElementVersions??=[]).push("4.2.2");var Zt={attribute:!0,type:String,converter:de,reflect:!1,hasChanged:ke},Qt=(s=Zt,e,t)=>{let{kind:i,metadata:r}=t,o=globalThis.litPropertyMetadata.get(r);if(o===void 0&&globalThis.litPropertyMetadata.set(r,o=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),o.set(t.name,s),i==="accessor"){let{name:n}=t;return{set(c){let l=e.get.call(this);e.set.call(this,c),this.requestUpdate(n,l,s,!0,c)},init(c){return c!==void 0&&this.C(n,void 0,s,c),c}}}if(i==="setter"){let{name:n}=t;return function(c){let l=this[n];e.call(this,c),this.requestUpdate(n,l,s,!0,c)}}throw Error("Unsupported decorator location: "+i)};function u(s){return(e,t)=>typeof t=="object"?Qt(s,e,t):((i,r,o)=>{let n=r.hasOwnProperty(o);return r.constructor.createProperty(o,i),n?Object.getOwnPropertyDescriptor(r,o):void 0})(s,e,t)}function _(s){return u({...s,state:!0,attribute:!1})}var G=(s,e,t)=>(t.configurable=!0,t.enumerable=!0,Reflect.decorate&&typeof e!="object"&&Object.defineProperty(s,e,t),t);function gt(s,e){return(t,i,r)=>{let o=n=>n.renderRoot?.querySelector(s)??null;if(e){let{get:n,set:c}=typeof i=="object"?t:r??(()=>{let l=Symbol();return{get(){return this[l]},set(h){this[l]=h}}})();return G(t,i,{get(){let l=n.call(this);return l===void 0&&(l=o(this),(l!==null||this.hasUpdated)&&c.call(this,l)),l}})}return G(t,i,{get(){return o(this)}})}}var $=s=>e=>{customElements.get(s)||customElements.define(s,e)};var W="jumbo";var C=class extends Error{constructor(t,i){super(i??t);this.kind=t;this.detail=i;this.name="JumboError"}},Gt={not_found:"not_found",auth_failed:"auth_failed",unavailable:"unavailable",invalid:"invalid",product_not_found:"product_not_found",service_validation_error:"action_failed",home_assistant_error:"action_failed",unknown_command:"not_set_up"};function A(s){if(s instanceof C)return s;if(typeof s=="object"&&s!==null){let{code:e,message:t}=s,i=typeof t=="string"?t:void 0;return typeof e=="string"?new C(Gt[e]??"unknown",i):new C("unknown",i)}return new C("unknown",typeof s=="string"?s:void 0)}async function Wt(s){try{return await s.connection.sendMessagePromise({type:"config_entries/get",domain:W})}catch(e){throw A(e)}}async function ft(s){let[e,...t]=await Wt(s);if(e===void 0)throw new C("not_set_up");if(t.length>0)throw new C("multiple_entries");if(e.state!=="loaded")throw new C("not_loaded");return e.entry_id}var Ce=class{constructor(e,t){this.getHass=e;this.entryId=t}search(e,t=0,i=24){return this.send("jumbo/search",{query:e,offset:t,limit:i})}async suggestions(e){return(await this.send("jumbo/suggestions",{query:e})).suggestions}product(e){return this.send("jumbo/product",{sku:e})}setQuantity(e,t){return this.send("jumbo/basket/set_quantity",{sku:e,quantity:t})}earlierBought(e=0,t=24){return this.send("jumbo/earlier_bought",{offset:e,limit:t})}async lists(){return(await this.send("jumbo/lists",{})).lists}list(e,t=0,i=24){return this.send("jumbo/list",{list_id:e,offset:t,limit:i})}async addListToBasket(e){return(await this.request({type:"call_service",domain:W,service:"add_list_to_basket",service_data:{config_entry_id:this.entryId,list_id:e},return_response:!0})).response}async emptyBasket(){await this.callService(W,"empty_basket",{config_entry_id:this.entryId})}async promotions(){return(await this.send("jumbo/promotions",{})).promotions}subscribeOrders(e){return this.subscribe(e,{type:"jumbo/orders/subscribe",entry_id:this.entryId})}shoppingListEntityId(){let{entities:e={},devices:t={}}=this.getHass();return Object.values(e).find(i=>i.platform===W&&i.translation_key==="shopping_list"&&!!i.device_id&&t[i.device_id]?.config_entries.includes(this.entryId))?.entity_id}subscribeTodoItems(e,t){return this.subscribe(i=>t(i.items),{type:"todo/item/subscribe",entity_id:e})}async addTodoItem(e,t){await this.callService("todo","add_item",{item:t},e)}async setTodoItemDone(e,t,i){await this.callService("todo","update_item",{item:t,status:i?"completed":"needs_action"},e)}async removeTodoItem(e,t){await this.callService("todo","remove_item",{item:t},e)}async addMissingToBasket(){return(await this.request({type:"call_service",domain:W,service:"add_missing_to_basket",service_data:{config_entry_id:this.entryId,include_substituted:!1},return_response:!0})).response}async subscribeBasket(e){try{return await this.getHass().connection.subscribeMessage(e,{type:"jumbo/basket/subscribe",entry_id:this.entryId},{resubscribe:!1})}catch(t){throw A(t)}}onConnectionReady(e){let t=this.getHass().connection;return t.addEventListener("ready",e),()=>t.removeEventListener("ready",e)}async subscribe(e,t){try{return await this.getHass().connection.subscribeMessage(e,t)}catch(i){throw A(i)}}async callService(e,t,i,r){await this.request({type:"call_service",domain:e,service:t,service_data:i,...r?{target:{entity_id:r}}:{}})}send(e,t){return this.request({type:e,entry_id:this.entryId,...t})}async request(e){try{return await this.getHass().connection.sendMessagePromise(e)}catch(t){throw A(t)}}};var bt={"card.name":"Jumbo","card.description":"Search products and manage your Jumbo basket.","tab.search":"Search","tab.basket":"Basket","tab.earlier":"Previously bought","tab.lists":"Lists","tab.basket_count":"{count} in basket","search.label":"Search products","search.placeholder":"What are you looking for?","search.submit":"Search","search.clear":"Clear search","search.suggestions":"Suggestions","search.start_title":"Find your groceries","search.start_text":"Search for a product to add it to your basket.","search.empty_title":"Nothing found","search.empty_text":'No products match "{query}".',"search.results":"{count} results","products.load_more":"Load more","products.loading":"Loading…","products.shown":"{shown} of {total}","product.add":"Add {title} to basket","product.increase":"One more of {title}","product.decrease":"One less of {title}","product.remove":"Remove {title} from basket","product.quantity":"Quantity of {title}: {quantity}","product.unavailable":"Unavailable","product.promo":"Offer","product.unknown":"Unknown product","product.old_price":"Was {price}","product.price_now":"Now {price}","product.details":"Details of {title}","detail.close":"Close details","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergens","detail.contains":"Contains","detail.may_contain":"May contain","detail.ingredients":"Ingredients","detail.description":"Description","detail.storage":"Storage","detail.preparation":"Preparation and use","detail.origin":"Origin","detail.safety_warning":"Safety warning","detail.barcode":"Barcode","detail.view_on_jumbo":"View on jumbo.com","detail.no_details":"Jumbo has no further details for this product.","basket.empty_title":"Your basket is empty","basket.empty_text":"Add products from Search, Previously bought or your lists.","basket.lines":"Products in your basket","basket.item_total":"Products","basket.discount":"Discount","basket.total":"Total","basket.minimum_title":"Home delivery","basket.minimum_reached":"Minimum order amount of {amount} reached","basket.minimum_remaining":"{remaining} more for the minimum of {amount}","basket.updating":"Updating…","earlier.empty_title":"Nothing bought yet","earlier.empty_text":"Products you bought before show up here.","lists.empty_title":"No lists","lists.empty_text":"Lists you make in the Jumbo app show up here.","lists.back":"All lists","lists.count":"{count} products","lists.list_empty_title":"This list is empty","lists.list_empty_text":"Add products to this list in the Jumbo app.","lists.add_all":"Add all to basket","lists.adding":"Adding…","lists.added":"Added {count} products to your basket.","lists.skipped":"{count} unavailable products were skipped.","lists.add_failed":"The list could not be added to the basket.","error.title":"Something went wrong","error.retry":"Try again","error.dismiss":"Dismiss","error.not_set_up_title":"Jumbo is not set up","error.not_set_up":"Add the Jumbo integration in Settings > Devices & services first.","error.not_loaded_title":"Jumbo is not loaded","error.not_loaded":"The Jumbo integration is not loaded. Check it in Settings > Devices & services.","error.multiple_entries_title":"Choose an account","error.multiple_entries":"There is more than one Jumbo account. Pick one in the card settings.","error.not_found":"The Jumbo account of this card no longer exists. Pick one in the card settings.","error.auth_failed":"Jumbo needs you to log in again. Open the integration to reauthenticate.","error.unavailable":"Jumbo cannot be reached right now.","error.invalid":"Jumbo refused the request.","error.product_not_found":"Jumbo does not know this product.","error.action_failed":"The action failed.","error.unknown":"An unexpected error occurred.","error.change_failed":"The basket could not be changed.","editor.entry":"Jumbo account","editor.entry_helper":"Leave empty to use the only Jumbo account.","panel.title":"Jumbo","panel.account":"Jumbo account","panel.sections":"Jumbo sections","panel.tab.shop":"Shop","panel.tab.orders":"Orders","panel.tab.promotions":"Offers","basket.empty_basket":"Empty basket","basket.empty_confirm":"Remove all {count} products from your basket?","basket.empty_cancel":"Cancel","basket.emptying":"Emptying…","basket.empty_failed":"The basket could not be emptied.","orders.current":"Current orders","orders.recent":"Recent orders","orders.empty_title":"No orders","orders.empty_text":"Orders you place in the Jumbo app show up here.","orders.home_delivery":"Delivery","orders.collection":"Pickup","orders.number":"Order {id}","orders.total":"Total","orders.change_until":"Change until {time}","orders.eta":"Expected between {start} and {end}","orders.stops_ahead":"{count} stops before yours","orders.missing":"Not delivered","orders.substituted":"Replaced","orders.substituted_by":"{product} by {replacements}","orders.add_missing":"Add missing to basket","orders.adding_missing":"Adding…","orders.added_missing":"Added {count} products to your basket.","orders.add_missing_failed":"The missing products could not be added.","stage.open":"Open","stage.processing":"Being prepared","stage.out_for_delivery":"Out for delivery","stage.ready_for_collection":"Ready for collection","stage.delivered":"Delivered","stage.collected":"Collected","stage.cancelled":"Cancelled","stage.not_delivered":"Not delivered","stage.not_collected":"Not collected","stage.unknown":"Unknown","shopping.title":"Shopping list","shopping.add_label":"Add to the shopping list","shopping.add_placeholder":"Add an item","shopping.add":"Add","shopping.empty":"Your shopping list is empty.","shopping.unavailable":"The shopping list entity is disabled. Enable it to use the shopping list here.","shopping.remove":"Remove {item}","shopping.change_failed":"The shopping list could not be changed.","lists.product_lists":"Product lists","promotions.empty_title":"No personal offers","promotions.empty_text":"Personal offers from Jumbo show up here.","promotions.valid":"Valid from {start} to {end}","promotions.valid_until":"Valid until {end}"},Jt={"card.name":"Jumbo","card.description":"Zoek producten en beheer je Jumbo-winkelmandje.","tab.search":"Zoeken","tab.basket":"Mandje","tab.earlier":"Eerder gekocht","tab.lists":"Lijstjes","tab.basket_count":"{count} in mandje","search.label":"Producten zoeken","search.placeholder":"Waar ben je naar op zoek?","search.submit":"Zoeken","search.clear":"Zoekopdracht wissen","search.suggestions":"Suggesties","search.start_title":"Vind je boodschappen","search.start_text":"Zoek een product om het aan je mandje toe te voegen.","search.empty_title":"Niets gevonden","search.empty_text":'Geen producten gevonden voor "{query}".',"search.results":"{count} resultaten","products.load_more":"Meer laden","products.loading":"Laden…","products.shown":"{shown} van {total}","product.add":"{title} aan mandje toevoegen","product.increase":"Eén {title} erbij","product.decrease":"Eén {title} minder","product.remove":"{title} uit mandje verwijderen","product.quantity":"Aantal {title}: {quantity}","product.unavailable":"Niet beschikbaar","product.promo":"Aanbieding","product.unknown":"Onbekend product","product.old_price":"Was {price}","product.price_now":"Nu {price}","product.details":"Details van {title}","detail.close":"Details sluiten","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergenen","detail.contains":"Bevat","detail.may_contain":"Kan bevatten","detail.ingredients":"Ingrediënten","detail.description":"Omschrijving","detail.storage":"Bewaren","detail.preparation":"Bereiding en gebruik","detail.origin":"Herkomst","detail.safety_warning":"Veiligheidswaarschuwing","detail.barcode":"Barcode","detail.view_on_jumbo":"Bekijk op jumbo.com","detail.no_details":"Jumbo heeft geen verdere details over dit product.","basket.empty_title":"Je mandje is leeg","basket.empty_text":"Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.","basket.lines":"Producten in je mandje","basket.item_total":"Producten","basket.discount":"Korting","basket.total":"Totaal","basket.minimum_title":"Thuisbezorging","basket.minimum_reached":"Minimaal bestelbedrag van {amount} bereikt","basket.minimum_remaining":"Nog {remaining} tot het minimum van {amount}","basket.updating":"Bijwerken…","earlier.empty_title":"Nog niets gekocht","earlier.empty_text":"Producten die je eerder kocht, verschijnen hier.","lists.empty_title":"Geen lijstjes","lists.empty_text":"Lijstjes die je in de Jumbo-app maakt, verschijnen hier.","lists.back":"Alle lijstjes","lists.count":"{count} producten","lists.list_empty_title":"Dit lijstje is leeg","lists.list_empty_text":"Voeg in de Jumbo-app producten toe aan dit lijstje.","lists.add_all":"Alles in mandje","lists.adding":"Toevoegen…","lists.added":"{count} producten aan je mandje toegevoegd.","lists.skipped":"{count} niet-beschikbare producten overgeslagen.","lists.add_failed":"Het lijstje kon niet aan je mandje worden toegevoegd.","error.title":"Er ging iets mis","error.retry":"Opnieuw proberen","error.dismiss":"Sluiten","error.not_set_up_title":"Jumbo is niet ingesteld","error.not_set_up":"Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.","error.not_loaded_title":"Jumbo is niet geladen","error.not_loaded":"De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.","error.multiple_entries_title":"Kies een account","error.multiple_entries":"Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.","error.not_found":"Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.","error.auth_failed":"Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.","error.unavailable":"Jumbo is nu niet bereikbaar.","error.invalid":"Jumbo heeft het verzoek geweigerd.","error.product_not_found":"Jumbo kent dit product niet.","error.action_failed":"De actie is mislukt.","error.unknown":"Er is een onverwachte fout opgetreden.","error.change_failed":"Het mandje kon niet worden aangepast.","editor.entry":"Jumbo-account","editor.entry_helper":"Laat leeg om het enige Jumbo-account te gebruiken.","panel.title":"Jumbo","panel.account":"Jumbo-account","panel.sections":"Jumbo-onderdelen","panel.tab.shop":"Winkelen","panel.tab.orders":"Bestellingen","panel.tab.promotions":"Aanbiedingen","basket.empty_basket":"Mandje legen","basket.empty_confirm":"Alle {count} producten uit je mandje verwijderen?","basket.empty_cancel":"Annuleren","basket.emptying":"Legen…","basket.empty_failed":"Het mandje kon niet worden geleegd.","orders.current":"Lopende bestellingen","orders.recent":"Recente bestellingen","orders.empty_title":"Geen bestellingen","orders.empty_text":"Bestellingen die je in de Jumbo-app plaatst, verschijnen hier.","orders.home_delivery":"Bezorging","orders.collection":"Ophalen","orders.number":"Bestelling {id}","orders.total":"Totaal","orders.change_until":"Wijzigen kan tot {time}","orders.eta":"Verwacht tussen {start} en {end}","orders.stops_ahead":"Nog {count} stops voor jou","orders.missing":"Niet geleverd","orders.substituted":"Vervangen","orders.substituted_by":"{product} door {replacements}","orders.add_missing":"Ontbrekende in mandje","orders.adding_missing":"Toevoegen…","orders.added_missing":"{count} producten aan je mandje toegevoegd.","orders.add_missing_failed":"De ontbrekende producten konden niet worden toegevoegd.","stage.open":"Open","stage.processing":"In behandeling","stage.out_for_delivery":"Onderweg","stage.ready_for_collection":"Klaar voor ophalen","stage.delivered":"Bezorgd","stage.collected":"Opgehaald","stage.cancelled":"Geannuleerd","stage.not_delivered":"Niet bezorgd","stage.not_collected":"Niet opgehaald","stage.unknown":"Onbekend","shopping.title":"Boodschappenlijstje","shopping.add_label":"Aan het boodschappenlijstje toevoegen","shopping.add_placeholder":"Iets toevoegen","shopping.add":"Toevoegen","shopping.empty":"Je boodschappenlijstje is leeg.","shopping.unavailable":"De entiteit van het boodschappenlijstje is uitgeschakeld. Schakel deze in om het lijstje hier te gebruiken.","shopping.remove":"{item} verwijderen","shopping.change_failed":"Het boodschappenlijstje kon niet worden aangepast.","lists.product_lists":"Productlijstjes","promotions.empty_title":"Geen persoonlijke aanbiedingen","promotions.empty_text":"Persoonlijke aanbiedingen van Jumbo verschijnen hier.","promotions.valid":"Geldig van {start} tot {end}","promotions.valid_until":"Geldig tot {end}"},Yt={en:bt,nl:Jt};function Me(s){return s?.locale?.language??s?.language??"en"}function ie(s){let e=s.toLowerCase().split(/[-_]/)[0]??"en",t=Yt[e]??bt;return(i,r)=>{let o=t[i];return r?o.replace(/\{(\w+)\}/g,(n,c)=>c in r?String(r[c]):n):o}}var J=class extends f{setConfig(e){this.config=e}render(){if(!this.hass||!this.config)return a``;let e=ie(Me(this.hass));return a`<ha-selector
      .hass=${this.hass}
      .selector=${{config_entry:{integration:W}}}
      .value=${this.config.entry_id}
      .label=${e("editor.entry")}
      .helper=${e("editor.entry_helper")}
      .required=${!1}
      @value-changed=${this.onValueChanged}
    ></ha-selector>`}onValueChanged(e){if(e.stopPropagation(),!this.config)return;let t={...this.config};delete t.entry_id,e.detail.value&&(t.entry_id=e.detail.value),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};J.styles=b`
    ha-selector {
      display: block;
    }
  `,d([u({attribute:!1})],J.prototype,"hass",2),d([_()],J.prototype,"config",2),J=d([$("jumbo-card-editor")],J);var yt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},vt=s=>(...e)=>({_$litDirective$:s,values:e}),Pe=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var{I:Xt}=ht,xt=s=>s;var _t=()=>document.createComment(""),re=(s,e,t)=>{let i=s._$AA.parentNode,r=e===void 0?s._$AB:e._$AA;if(t===void 0){let o=i.insertBefore(_t(),r),n=i.insertBefore(_t(),r);t=new Xt(o,n,s,s.options)}else{let o=t._$AB.nextSibling,n=t._$AM,c=n!==s;if(c){let l;t._$AQ?.(s),t._$AM=s,t._$AP!==void 0&&(l=s._$AU)!==n._$AU&&t._$AP(l)}if(o!==r||c){let l=t._$AA;for(;l!==o;){let h=xt(l).nextSibling;xt(i).insertBefore(l,r),l=h}}}return t},z=(s,e,t=s)=>(s._$AI(e,t),s),ei={},$t=(s,e=ei)=>s._$AH=e,kt=s=>s._$AH,je=s=>{s._$AR(),s._$AA.remove()};var wt=(s,e,t)=>{let i=new Map;for(let r=e;r<=t;r++)i.set(s[r],r);return i},He=vt(class extends Pe{constructor(s){if(super(s),s.type!==yt.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,e,t){let i;t===void 0?t=e:e!==void 0&&(i=e);let r=[],o=[],n=0;for(let c of s)r[n]=i?i(c,n):n,o[n]=t(c,n),n++;return{values:o,keys:r}}render(s,e,t){return this.dt(s,e,t).values}update(s,[e,t,i]){let r=kt(s),{values:o,keys:n}=this.dt(e,t,i);if(!Array.isArray(r))return this.ut=n,o;let c=this.ut??=[],l=[],h,v,m=0,x=r.length-1,g=0,w=o.length-1;for(;m<=x&&g<=w;)if(r[m]===null)m++;else if(r[x]===null)x--;else if(c[m]===n[g])l[g]=z(r[m],o[g]),m++,g++;else if(c[x]===n[w])l[w]=z(r[x],o[w]),x--,w--;else if(c[m]===n[w])l[w]=z(r[m],o[w]),re(s,l[w+1],r[m]),m++,w--;else if(c[x]===n[g])l[g]=z(r[x],o[g]),re(s,r[m],r[x]),x--,g++;else if(h===void 0&&(h=wt(n,g,w),v=wt(c,m,x)),h.has(c[m]))if(h.has(c[x])){let j=v.get(n[g]),Ie=j!==void 0?r[j]:null;if(Ie===null){let We=re(s,r[m]);z(We,o[g]),l[g]=We}else l[g]=z(Ie,o[g]),re(s,r[m],Ie),r[j]=null;g++}else je(r[x]),x--;else je(r[m]),m++;for(;g<=w;){let j=re(s,l[w+1]);z(j,o[g]),l[g++]=j}for(;m<=x;){let j=r[m++];j!==null&&je(j)}return this.ut=n,$t(s,l),q}});var At=new Map;function ti(s,e){let t=`${s}|${e}`,i=At.get(t);if(!i){try{i=new Intl.NumberFormat(s,{style:"currency",currency:e})}catch{i=new Intl.NumberFormat("en",{style:"currency",currency:"EUR"})}At.set(t,i)}return i}function se(s,e,t="EUR"){return ti(e,t).format(s)}function me(s,e){return se(s/100,e)}function Y(s){if(s==null||s.trim()==="")return;let e=Number(s);return Number.isFinite(e)?e:void 0}function Ze(s,e){try{return new Intl.NumberFormat(e,{maximumFractionDigits:3}).format(s)}catch{return String(s)}}var ii={plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",remove:"M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",basket:"M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z",earlier:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",lists:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",alert:"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",image:"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z",check:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z",truck:"M18 18.5C18.83 18.5 19.5 17.83 19.5 17C19.5 16.17 18.83 15.5 18 15.5C17.17 15.5 16.5 16.17 16.5 17C16.5 17.83 17.17 18.5 18 18.5M19.5 9.5H17V12H21.46L19.5 9.5M6 18.5C6.83 18.5 7.5 17.83 7.5 17C7.5 16.17 6.83 15.5 6 15.5C5.17 15.5 4.5 16.17 4.5 17C4.5 17.83 5.17 18.5 6 18.5M20 8L23 12V17H21C21 18.66 19.66 20 18 20C16.34 20 15 18.66 15 17H9C9 18.66 7.66 20 6 20C4.34 20 3 18.66 3 17H1V6C1 4.89 1.89 4 3 4H17V8H20M3 6V15H3.76C4.31 14.39 5.11 14 6 14C6.89 14 7.69 14.39 8.24 15H15V6H3M10 7L13.5 10.5L10 14V11.5H5V9.5H10V7Z",store:"M18.36 9L18.96 12H5.04L5.64 9H18.36M20 4H4V6H20V4M20 7H4L3 12V14H4V20H14V14H18V20H20V14H21V12L20 7M6 18V14H12V18H6Z",clock:"M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",tag:"M21.41 11.58L12.41 2.58A2 2 0 0 0 11 2H4A2 2 0 0 0 2 4V11A2 2 0 0 0 2.59 12.42L11.59 21.42A2 2 0 0 0 13 22A2 2 0 0 0 14.41 21.41L21.41 14.41A2 2 0 0 0 22 13A2 2 0 0 0 21.41 11.58M13 20L4 11V4H11L20 13M6.5 5A1.5 1.5 0 1 1 5 6.5A1.5 1.5 0 0 1 6.5 5Z",orders:"M19.5 3.5L18 2L16.5 3.5L15 2L13.5 3.5L12 2L10.5 3.5L9 2L7.5 3.5L6 2L4.5 3.5L3 2V22L4.5 20.5L6 22L7.5 20.5L9 22L10.5 20.5L12 22L13.5 20.5L15 22L16.5 20.5L18 22L19.5 20.5L21 22V2L19.5 3.5M19 19H5V5H19V19M6 15H18V17H6M6 11H18V13H6M6 7H18V9H6V7Z",shop:"M5.06 3C4.63 3 4.22 3.14 3.84 3.42S3.24 4.06 3.14 4.5L2.11 8.91C1.86 10 2.06 10.95 2.72 11.77L3 12.05V19C3 19.5 3.2 20 3.61 20.39S4.5 21 5 21H19C19.5 21 20 20.8 20.39 20.39S21 19.5 21 19V12.05L21.28 11.77C21.94 10.95 22.14 10 21.89 8.91L20.86 4.5C20.73 4.06 20.5 3.7 20.13 3.42C19.77 3.14 19.38 3 18.94 3H5.06M18.89 4.97L19.97 9.38C20.06 9.81 19.97 10.2 19.69 10.55C19.44 10.86 19.13 11 18.75 11C18.44 11 18.17 10.9 17.95 10.66C17.73 10.43 17.61 10.16 17.58 9.84L16.97 5L18.89 4.97M5.06 5H7.03L6.42 9.84C6.3 10.63 5.91 11 5.25 11C4.84 11 4.53 10.86 4.31 10.55C4.03 10.2 3.94 9.81 4.03 9.38L5.06 5M9.05 5H11V9.7C11 10.05 10.89 10.35 10.64 10.62C10.39 10.88 10.08 11 9.7 11C9.36 11 9.07 10.88 8.84 10.59S8.5 10 8.5 9.66V9.5L9.05 5M13 5H14.95L15.5 9.5C15.58 9.92 15.5 10.27 15.21 10.57C14.95 10.87 14.61 11 14.2 11C13.89 11 13.61 10.88 13.36 10.62C13.11 10.35 13 10.05 13 9.7V5M7.45 12.05C8.08 12.67 8.86 13 9.8 13C10.64 13 11.38 12.67 12 12.05C12.69 12.67 13.45 13 14.3 13C15.17 13 15.92 12.67 16.55 12.05C17.11 12.67 17.86 13 18.8 13H19.03V19H5V13H5.25C6.16 13 6.89 12.67 7.45 12.05Z",checkbox:"M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3M19,5V19H5V5H19Z",checkbox_marked:"M10,17L5,12L6.41,10.58L10,14.17L17.59,6.58L19,8M19,3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3Z",shopping_list:"M19 3H14.82C14.4 1.84 13.3 1 12 1S9.6 1.84 9.18 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3M12 3C12.55 3 13 3.45 13 4S12.55 5 12 5 11 4.55 11 4 11.45 3 12 3M7 7H17V5H19V19H5V5H7V7M12 17V15H17V17H12M12 11V9H17V11H12M8 12V9H7V8H9V12H8M9.25 14C9.66 14 10 14.34 10 14.75C10 14.95 9.92 15.14 9.79 15.27L8.12 17H10V18H7V17.08L9 15H7V14H9.25"},y=s=>a`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d=${ii[s]}></path>
  </svg>`;var k=b`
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
`;function ge(s,e,t){s.currentTarget?.dispatchEvent(new CustomEvent("jumbo-open-product",{detail:{sku:e,product:t},bubbles:!0,composed:!0}))}function fe(s){return s.promo_price!==null&&s.price!==null&&s.promo_price<s.price}function oe(s,{localize:e,language:t}){let i=s.promo_price??s.price;if(i===null)return a``;if(!fe(s)||s.price===null)return a`<span class="price">${me(i,t)}</span>`;let r=me(s.price,t),o=me(i,t);return a`<span class="price promo">
      <span class="sr-only">${e("product.price_now",{price:o})}</span>
      <span aria-hidden="true">${o}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${e("product.old_price",{price:r})}</span>
      <span aria-hidden="true">${r}</span>
    </s>`}function ne(s,{language:e}){let t=s.unit_price;if(!t||t.price===null)return p;let i=me(t.price,e);return a`<span class="unit-price">${t.unit?`${i}/${t.unit}`:i}</span>`}var N=class extends f{constructor(){super(...arguments);this.src=null;this.alt="";this.failed=!1}willUpdate(t){t.has("src")&&(this.failed=!1)}render(){return!this.src||this.failed?a`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${y("image")}
      </div>`:a`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`}onError(){this.failed=!0}};N.styles=[k,b`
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
    `],d([u()],N.prototype,"src",2),d([u()],N.prototype,"alt",2),d([_()],N.prototype,"failed",2),N=d([$("jumbo-product-image")],N);var be=s=>typeof s=="number"&&s>0?s:void 0,Et=s=>Math.round(s*1e3)/1e3;function Tt(s){return be(s?.step)??1}function Qe(s,e){let t=Tt(e),i=be(e?.min)??t,r=be(e?.max)??Number.POSITIVE_INFINITY,o=s<=0?Math.max(be(e?.default)??i,i):s+t;return Et(Math.max(Math.min(o,r),s))}function Ge(s,e){let t=Tt(e),i=be(e?.min)??t,r=Et(s-t);return r<i?0:r}function St(s,e){return Qe(s,e)>s}var L=class extends f{constructor(){super(...arguments);this.sku="";this.label="";this.quantity=0;this.spec=null;this.disabled=!1;this.removeIcon=!1;this.refocus=!1}render(){let{localize:t,language:i}=this.i18n,r={title:this.label},o=this.quantity>0,n=o&&Ge(this.quantity,this.spec)===0;return a`<div
      class="stepper ${o?"expanded":""}"
      role="group"
      aria-label=${this.label}
    >
      ${o?a`<button
                type="button"
                class="minus"
                aria-label=${t(n?"product.remove":"product.decrease",r)}
                @click=${this.decrease}
              >
                ${y(n&&this.removeIcon?"remove":"minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${t("product.quantity",{...r,quantity:Ze(this.quantity,i)})}
                >${Ze(this.quantity,i)}</output
              >`:p}
      <button
        type="button"
        class="plus"
        aria-label=${t(o?"product.increase":"product.add",r)}
        ?disabled=${this.disabled||!St(this.quantity,this.spec)}
        @click=${this.increase}
      >
        ${y("plus")}
      </button>
    </div>`}updated(t){t.has("quantity")&&this.refocus&&(this.refocus=!1,this.quantity<=0&&this.renderRoot.querySelector(".plus")?.focus())}increase(){this.change(Qe(this.quantity,this.spec))}decrease(){this.refocus=!0,this.change(Ge(this.quantity,this.spec))}change(t){t!==this.quantity&&this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:this.sku,quantity:t},bubbles:!0,composed:!0}))}};L.styles=[k,b`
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
    `],d([u()],L.prototype,"sku",2),d([u()],L.prototype,"label",2),d([u({type:Number})],L.prototype,"quantity",2),d([u({attribute:!1})],L.prototype,"spec",2),d([u({type:Boolean})],L.prototype,"disabled",2),d([u({type:Boolean,attribute:"remove-icon"})],L.prototype,"removeIcon",2),d([u({attribute:!1})],L.prototype,"i18n",2),L=d([$("jumbo-quantity-stepper")],L);function M(s){return a`<div
    class="state ${s.error?"error":""}"
    role=${s.error?"alert":"status"}
  >
    ${y(s.icon)}
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    ${s.action?a`<button class="button" type="button" @click=${s.action.handler}>
            ${s.action.label}
          </button>`:p}
  </div>`}var ri={not_set_up:"error.not_set_up_title",not_loaded:"error.not_loaded_title",multiple_entries:"error.multiple_entries_title"};function si(s,e){return s(ri[e.kind]??"error.title")}function ye(s,e){if(e.kind==="action_failed"&&e.detail)return e.detail;let t=s(`error.${e.kind}`);return e.kind==="invalid"&&e.detail?`${t} ${e.detail}`:t}function P(s,e,t){return M({icon:"alert",title:si(s,e),text:ye(s,e),error:!0,...t?{action:{label:s("error.retry"),handler:t}}:{}})}var oi=[0,1,2],X=class extends f{render(){let{snapshot:e,i18n:t}=this,{localize:i}=t,r=e.basket;return r?e.lines.length===0&&!e.pending?M({icon:"basket",title:i("basket.empty_title"),text:i("basket.empty_text")}):a`<div class="layout">
      <ul class="lines" aria-label=${i("basket.lines")}>
        ${He(e.lines,o=>o.id,o=>this.renderLine(o))}
      </ul>
      <aside class="summary" aria-busy=${e.pending?"true":"false"}>
        ${this.renderMinimum(r)} ${this.renderTotals(r)}
        ${e.pending?a`<p class="updating" role="status">${i("basket.updating")}</p>`:p}
      </aside>
    </div>`:a`<div class="lines" aria-busy="true" aria-label=${i("products.loading")}>
        ${oi.map(()=>a`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`)}
      </div>`}renderLine(e){let{i18n:t}=this,i=e.product,r=i?.title??`${t.localize("product.unknown")} (${e.sku})`;return a`<li class="line">
      <button
        type="button"
        class="thumb"
        tabindex="-1"
        aria-hidden="true"
        @click=${o=>ge(o,e.sku,i)}
      >
        <jumbo-product-image .src=${i?.image??null} .alt=${r}></jumbo-product-image>
      </button>
      <div class="text">
        <button
          type="button"
          class="title"
          title=${t.localize("product.details",{title:r})}
          @click=${o=>ge(o,e.sku,i)}
        >
          ${r}
        </button>
        ${i?.subtitle?a`<span class="subtitle">${i.subtitle}</span>`:p}
        ${i?a`<span class="prices"
                >${oe(i,t)} ${ne(i,t)}</span
              >`:p}
      </div>
      <div class="actions">
        <jumbo-quantity-stepper
          .sku=${e.sku}
          .label=${r}
          .quantity=${e.quantity}
          .spec=${i?.quantity??null}
          .disabled=${i?.available===!1}
          .i18n=${t}
        ></jumbo-quantity-stepper>
        <button
          type="button"
          class="remove"
          aria-label=${t.localize("product.remove",{title:r})}
          title=${t.localize("product.remove",{title:r})}
          @click=${()=>this.removeLine(e)}
        >
          ${y("remove")}
        </button>
      </div>
    </li>`}renderMinimum(e){let{localize:t,language:i}=this.i18n,r=e.minimum_order?.home_delivery,o=Y(r?.amount);if(!r||o===void 0||o<=0)return p;let n=e.currency??"EUR",c=Y(e.total)??Y(e.item_total)??0,l=r.reached??c>=o,h=l?100:Math.max(0,Math.min(99,Math.round(c/o*100))),v=l?t("basket.minimum_reached",{amount:se(o,i,n)}):t("basket.minimum_remaining",{remaining:se(Math.max(o-c,0),i,n),amount:se(o,i,n)});return a`<div class="minimum ${l?"reached":""}">
      <div class="minimum-title">${t("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${h}
        aria-valuetext=${v}
        aria-label=${t("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${h}%"></div>
      </div>
      <p class="minimum-text">${l?y("check"):p}<span>${v}</span></p>
    </div>`}renderTotals(e){let{localize:t,language:i}=this.i18n,r=e.currency??"EUR",o=h=>se(h,i,r),n=Y(e.item_total),c=Y(e.discount),l=Y(e.total);return a`<dl class="totals">
      ${n===void 0?p:a`<div>
              <dt>${t("basket.item_total")}</dt>
              <dd>${o(n)}</dd>
            </div>`}
      ${c===void 0||c===0?p:a`<div class="discount">
              <dt>${t("basket.discount")}</dt>
              <dd>${o(-Math.abs(c))}</dd>
            </div>`}
      ${l===void 0?p:a`<div class="total">
              <dt>${t("basket.total")}</dt>
              <dd>${o(l)}</dd>
            </div>`}
    </dl>`}removeLine(e){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:e.sku,quantity:0},bubbles:!0,composed:!0}))}};X.styles=[k,b`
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
    `],d([u({attribute:!1})],X.prototype,"snapshot",2),d([u({attribute:!1})],X.prototype,"i18n",2),X=d([$("jumbo-basket-view")],X);var ve={products:[],total:0,loading:!1,loadingMore:!1,loaded:!1,error:void 0,hasMore:!1},O=class{constructor(e,t=24){this.onChange=e;this.pageSize=t;this.state=ve;this.token=0}reset(){this.token++,this.fetchPage=void 0,this.update(ve)}async load(e){this.fetchPage=e;let t=++this.token;this.update({...ve,loading:!0});try{let i=await e(0,this.pageSize);t===this.token&&this.update({...ve,loaded:!0,...this.merge([],i)})}catch(i){t===this.token&&this.update({...ve,error:A(i)})}}async reload(){this.fetchPage&&await this.load(this.fetchPage)}async loadMore(){let{state:e,fetchPage:t}=this;if(!t||!e.hasMore||e.loading||e.loadingMore)return;let i=this.token;this.update({...e,loadingMore:!0,error:void 0});try{let r=await t(e.products.length,this.pageSize);i===this.token&&this.update({...e,loadingMore:!1,...this.merge(e.products,r)})}catch(r){i===this.token&&this.update({...e,loadingMore:!1,error:A(r)})}}merge(e,t){let i=new Set(e.map(n=>n.sku)),r=t.products.filter(n=>!i.has(n.sku));return{products:[...e,...r],total:t.total,hasMore:t.products.length>0&&e.length+t.products.length<t.total}}update(e){this.state=e,this.onChange()}};var V=class extends f{constructor(){super(...arguments);this.quantity=0;this.open=t=>{ge(t,this.product.sku,this.product)}}render(){let{product:t,i18n:i}=this,r=t.available===!1;return a`<article class=${r?"unavailable":""} aria-label=${t.title}>
      <div class="media">
        <button
          type="button"
          class="open-image"
          tabindex="-1"
          aria-hidden="true"
          @click=${this.open}
        >
          <jumbo-product-image .src=${t.image} .alt=${t.title}></jumbo-product-image>
        </button>
        ${fe(t)?a`<span class="badge">${i.localize("product.promo")}</span>`:p}
        ${r&&this.quantity<=0?p:a`<jumbo-quantity-stepper
                .sku=${t.sku}
                .label=${t.title}
                .quantity=${this.quantity}
                .spec=${t.quantity}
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
            title=${i.localize("product.details",{title:t.title})}
            @click=${this.open}
          >
            ${t.title}
          </button>
        </h3>
        ${t.subtitle?a`<p class="subtitle">${t.subtitle}</p>`:p}
        <p class="prices">${oe(t,i)}</p>
        ${r?a`<p class="unavailable-label">${i.localize("product.unavailable")}</p>`:a`<p class="unit">${ne(t,i)}</p>`}
      </div>
    </article>`}};V.styles=[k,b`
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
    `],d([u({attribute:!1})],V.prototype,"product",2),d([u({type:Number})],V.prototype,"quantity",2),d([u({attribute:!1})],V.prototype,"i18n",2),V=d([$("jumbo-product-tile")],V);var ai=Array.from({length:8},(s,e)=>e),U=class extends f{constructor(){super(...arguments);this.quantities=new Map}render(){let{state:t,i18n:i}=this;return t.loading?a`<div
        class="grid"
        aria-busy="true"
        aria-label=${i.localize("products.loading")}
      >
        ${ai.map(()=>a`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`)}
      </div>`:a`<ul class="grid">
        ${He(t.products,r=>r.sku,r=>a`<li>
              <jumbo-product-tile
                .product=${r}
                .quantity=${this.quantities.get(r.sku)??0}
                .i18n=${i}
              ></jumbo-product-tile>
            </li>`)}
      </ul>
      ${t.products.length>0&&(t.hasMore||t.loadingMore)?a`<div class="more">
              <span class="shown"
                >${i.localize("products.shown",{shown:t.products.length,total:t.total})}</span
              >
              <button
                class="button"
                type="button"
                ?disabled=${t.loadingMore}
                @click=${this.loadMore}
              >
                ${i.localize(t.loadingMore?"products.loading":"products.load_more")}
              </button>
            </div>`:p}`}loadMore(){this.dispatchEvent(new CustomEvent("jumbo-load-more",{bubbles:!0,composed:!0}))}};U.styles=[k,b`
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
    `],d([u({attribute:!1})],U.prototype,"state",2),d([u({attribute:!1})],U.prototype,"quantities",2),d([u({attribute:!1})],U.prototype,"i18n",2),U=d([$("jumbo-product-grid")],U);var I=class extends f{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new O(()=>this.requestUpdate());this.started=!1}willUpdate(t){t.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.loader.load((i,r)=>this.api.earlierBought(i,r)))}render(){let{localize:t}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?P(t,i.error,()=>{this.loader.reload()}):i.loaded&&i.products.length===0?M({icon:"earlier",title:t("earlier.empty_title"),text:t("earlier.empty_text")}):a`<jumbo-product-grid
      .state=${i}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${()=>{this.loader.loadMore()}}
    ></jumbo-product-grid>`}};I.styles=[k,b`
      :host {
        display: block;
      }
    `],d([u({attribute:!1})],I.prototype,"api",2),d([u({attribute:!1})],I.prototype,"quantities",2),d([u({attribute:!1})],I.prototype,"i18n",2),d([u({type:Boolean})],I.prototype,"active",2),I=d([$("jumbo-earlier-view")],I);var li=[0,1,2],E=class extends f{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.adding=!1;this.loader=new O(()=>this.requestUpdate());this.started=!1;this.token=0;this.addToken=0}willUpdate(t){t.has("api")&&(this.started=!1,this.selected=void 0),this.active&&!this.started&&(this.started=!0,this.loadLists())}render(){return this.selected?this.renderList(this.selected):this.renderLists()}renderLists(){let{localize:t}=this.i18n;return this.error?P(t,this.error,()=>{this.loadLists()}):this.lists?this.lists.length===0?M({icon:"lists",title:t("lists.empty_title"),text:t("lists.empty_text")}):a`<ul class="lists">
      ${this.lists.map(i=>a`<li>
            <button type="button" class="list" @click=${()=>this.select(i)}>
              <span class="list-icon">${y("lists")}</span>
              <span class="list-text">
                <span class="list-title">${i.title}</span>
                ${i.product_count===null?p:a`<span class="list-count"
                        >${t("lists.count",{count:i.product_count})}</span
                      >`}
              </span>
              ${y("chevron")}
            </button>
          </li>`)}
    </ul>`:a`<div class="lists" aria-busy="true" aria-label=${t("products.loading")}>
        ${li.map(()=>a`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderList(t){let{localize:i}=this.i18n,r=this.loader.state;return a`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${i("lists.back")}
          title=${i("lists.back")}
          @click=${this.back}
        >
          ${y("back")}
        </button>
        <h2>${t.title}</h2>
        ${r.products.length>0?a`<button
                type="button"
                class="button add-all"
                ?disabled=${this.adding}
                @click=${()=>{this.addAll(t)}}
              >
                ${y("basket")} ${i(this.adding?"lists.adding":"lists.add_all")}
              </button>`:p}
      </div>
      ${this.feedback?a`<p
              class="feedback ${this.feedback.error?"error":""}"
              role=${this.feedback.error?"alert":"status"}
            >
              ${y(this.feedback.error?"alert":"check")}
              <span>${this.feedback.text}</span>
            </p>`:p}
      ${r.error&&r.products.length===0?P(i,r.error,()=>{this.loader.reload()}):r.loaded&&r.products.length===0?M({icon:"lists",title:i("lists.list_empty_title"),text:i("lists.list_empty_text")}):a`<jumbo-product-grid
                .state=${r}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${()=>{this.loader.loadMore()}}
              ></jumbo-product-grid>`}`}async loadLists(){let t=++this.token;this.error=void 0,this.lists=void 0;try{let i=await this.api.lists();t===this.token&&(this.lists=i)}catch(i){t===this.token&&(this.error=A(i))}}async addAll(t){let{localize:i}=this.i18n,r=++this.addToken;this.adding=!0,this.feedback=void 0;try{let o=await this.api.addListToBasket(t.id);if(r!==this.addToken)return;let n=o.added.reduce((l,h)=>l+h.quantity,0),c=o.skipped.length;this.feedback={error:!1,text:[i("lists.added",{count:n}),...c>0?[i("lists.skipped",{count:c})]:[]].join(" ")}}catch(o){if(r!==this.addToken)return;let n=A(o);this.feedback={error:!0,text:n.kind==="unknown"?i("lists.add_failed"):ye(i,n)}}finally{r===this.addToken&&(this.adding=!1)}}select(t){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=t,this.loader.load((i,r)=>this.api.list(t.id,i,r)),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}back(){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=void 0,this.loader.reset()}};E.styles=[k,b`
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
    `],d([u({attribute:!1})],E.prototype,"api",2),d([u({attribute:!1})],E.prototype,"quantities",2),d([u({attribute:!1})],E.prototype,"i18n",2),d([u({type:Boolean})],E.prototype,"active",2),d([_()],E.prototype,"lists",2),d([_()],E.prototype,"error",2),d([_()],E.prototype,"selected",2),d([_()],E.prototype,"adding",2),d([_()],E.prototype,"feedback",2),E=d([$("jumbo-lists-view")],E);var di=250,ci=2,T=class extends f{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.submitted="";this.suggestions=[];this.activeIndex=-1;this.open=!1;this.loader=new O(()=>this.requestUpdate());this.suggestToken=0}disconnectedCallback(){super.disconnectedCallback(),this.cancelSuggestions()}render(){let{localize:t}=this.i18n,i=this.open&&this.suggestions.length>0;return a`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${y("search")}
          <input
            type="search"
            role="combobox"
            enterkeyhint="search"
            autocomplete="off"
            autocapitalize="off"
            spellcheck="false"
            aria-label=${t("search.label")}
            aria-autocomplete="list"
            aria-controls="suggestions"
            aria-expanded=${i?"true":"false"}
            aria-activedescendant=${this.activeIndex>=0?`suggestion-${this.activeIndex}`:p}
            placeholder=${t("search.placeholder")}
            .value=${this.query}
            @input=${this.onInput}
            @keydown=${this.onKeydown}
            @focus=${this.onFocus}
            @blur=${this.onBlur}
          />
          ${this.query?a`<button
                  type="button"
                  class="clear"
                  aria-label=${t("search.clear")}
                  @click=${this.clear}
                >
                  ${y("close")}
                </button>`:p}
        </div>
        <ul
          id="suggestions"
          role="listbox"
          aria-label=${t("search.suggestions")}
          ?hidden=${!i}
        >
          ${this.suggestions.map((r,o)=>a`<li
                id="suggestion-${o}"
                role="option"
                aria-selected=${o===this.activeIndex?"true":"false"}
                @mousedown=${this.keepFocus}
                @click=${()=>this.search(r)}
              >
                ${y("search")}<span>${r}</span>
              </li>`)}
        </ul>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:t}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?P(t,i.error,()=>{this.loader.reload()}):this.submitted?i.loaded&&i.products.length===0?M({icon:"search",title:t("search.empty_title"),text:t("search.empty_text",{query:this.submitted})}):a`${i.loaded?a`<p class="count" role="status">
              ${t("search.results",{count:i.total})}
            </p>`:p}
      <jumbo-product-grid
        .state=${i}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${()=>{this.loader.loadMore()}}
      ></jumbo-product-grid>
      ${i.error?a`<p class="inline-error" role="alert">${t("error.unknown")}</p>`:p}`:M({icon:"search",title:t("search.start_title"),text:t("search.start_text")})}onSubmit(t){t.preventDefault(),this.search(this.suggestions[this.activeIndex]??this.query)}onInput(t){this.query=t.target.value,this.activeIndex=-1,this.cancelSuggestions();let i=this.query.trim();if(i.length<ci){this.suggestions=[];return}let r=this.suggestToken;this.timer=setTimeout(()=>{this.api.suggestions(i).then(o=>{r===this.suggestToken&&(this.suggestions=o,this.open=!0)},()=>{r===this.suggestToken&&(this.suggestions=[])})},di)}onKeydown(t){let i=this.suggestions.length;if(t.key==="Escape"&&this.open)this.open=!1,this.activeIndex=-1,t.stopPropagation();else if((t.key==="ArrowDown"||t.key==="ArrowUp")&&i>0){t.preventDefault(),this.open=!0;let r=t.key==="ArrowDown"?1:-1;this.activeIndex=(this.activeIndex+1+r+i+1)%(i+1)-1}}onFocus(){this.open=!0}onBlur(){this.open=!1,this.activeIndex=-1}keepFocus(t){t.preventDefault()}clear(){this.cancelSuggestions(),this.query="",this.submitted="",this.suggestions=[],this.activeIndex=-1,this.loader.reset(),this.renderRoot.querySelector("input")?.focus()}search(t){let i=t.trim();this.cancelSuggestions(),this.open=!1,this.activeIndex=-1,i&&(this.query=i,this.submitted=i,this.suggestions=[],this.loader.load((r,o)=>this.api.search(i,r,o)))}cancelSuggestions(){this.suggestToken++,clearTimeout(this.timer),this.timer=void 0}};T.styles=[k,b`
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
    `],d([u({attribute:!1})],T.prototype,"api",2),d([u({attribute:!1})],T.prototype,"quantities",2),d([u({attribute:!1})],T.prototype,"i18n",2),d([_()],T.prototype,"query",2),d([_()],T.prototype,"submitted",2),d([_()],T.prototype,"suggestions",2),d([_()],T.prototype,"activeIndex",2),d([_()],T.prototype,"open",2),T=d([$("jumbo-search-view")],T);var Lt=["A","B","C","D","E"],pi=[{field:"description",label:"detail.description"},{field:"preparation",label:"detail.preparation"},{field:"storage",label:"detail.storage"},{field:"origin",label:"detail.origin"},{field:"safety_warning",label:"detail.safety_warning"}],S=class extends f{constructor(){super(...arguments);this.sku="";this.preview=null;this.quantity=0;this.loadToken=0;this.retry=()=>{this.load()};this.close=()=>{this.dispatchEvent(new CustomEvent("jumbo-close-product",{bubbles:!0,composed:!0}))}}willUpdate(t){(t.has("sku")||t.has("api"))&&this.load()}firstUpdated(){this.closeButton?.focus()}async load(){let t=++this.loadToken;this.detail=void 0,this.error=void 0;try{let i=await this.api.product(this.sku);t===this.loadToken&&(this.detail=i)}catch(i){t===this.loadToken&&(this.error=A(i))}}render(){let{localize:t}=this.i18n,i=this.detail??this.preview;return a`<section
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-title"
      @keydown=${this.onKeydown}
    >
      <div class="bar">
        <button
          type="button"
          class="close"
          aria-label=${t("detail.close")}
          title=${t("detail.close")}
          @click=${this.close}
        >
          ${y("back")}
        </button>
      </div>
      ${i?this.renderHero(i):p}
      ${this.error?P(t,this.error,this.retry):this.detail?this.renderDetails(this.detail):a`<div class="loading" aria-busy="true" aria-label=${t("products.loading")}>
                ${i?p:a`<div class="skeleton hero-skeleton"></div>`}
                <div class="skeleton line"></div>
                <div class="skeleton line short"></div>
                <div class="skeleton block"></div>
              </div>`}
    </section>`}renderHero(t){let{i18n:i}=this,r=t.available===!1;return a`<div class="hero">
      <div class="media">
        <jumbo-product-image .src=${t.image} .alt=${t.title}></jumbo-product-image>
        ${fe(t)?a`<span class="badge">${i.localize("product.promo")}</span>`:p}
      </div>
      <div class="summary">
        ${t.brand?a`<p class="brand">${t.brand}</p>`:p}
        <h2 id="detail-title">${t.title}</h2>
        ${t.subtitle?a`<p class="subtitle">${t.subtitle}</p>`:p}
        <p class="prices">${oe(t,i)} ${ne(t,i)}</p>
        ${r?a`<p class="unavailable">${i.localize("product.unavailable")}</p>`:p}
        ${this.detail?this.renderNutriScore(this.detail.nutri_score):p}
        ${r&&this.quantity<=0?p:a`<jumbo-quantity-stepper
                .sku=${t.sku}
                .label=${t.title}
                .quantity=${this.quantity}
                .spec=${t.quantity}
                .disabled=${r}
                .removeIcon=${!0}
                .i18n=${i}
              ></jumbo-quantity-stepper>`}
      </div>
    </div>`}renderNutriScore(t){return!t||!Lt.includes(t)?p:a`<div
      class="nutri-score"
      role="img"
      aria-label=${this.i18n.localize("detail.nutri_score",{score:t})}
    >
      ${Lt.map(i=>a`<span class="score-${i.toLowerCase()} ${i===t?"active":""}"
            >${i}</span
          >`)}
    </div>`}renderDetails(t){let{localize:i}=this.i18n,{contains:r,may_contain:o}=t.allergens,n=pi.filter(({field:l})=>t[l]),c=r.length>0||o.length>0||t.ingredients.length>0||n.length;return a`<div class="details">
      ${r.length>0||o.length>0?a`<section class="allergens">
              <h3>${i("detail.allergens")}</h3>
              ${this.renderAllergens("contains",i("detail.contains"),r)}
              ${this.renderAllergens("may-contain",i("detail.may_contain"),o)}
            </section>`:p}
      ${t.ingredients.length>0?a`<section class="ingredients">
              <h3>${i("detail.ingredients")}</h3>
              <p>${t.ingredients.join(", ")}</p>
            </section>`:p}
      ${n.map(({field:l,label:h})=>a`<section class=${l.replace("_","-")}>
            <h3>${i(h)}</h3>
            <p>${t[l]}</p>
          </section>`)}
      ${c?p:a`<p class="no-details">${i("detail.no_details")}</p>`}
      <footer>
        ${t.ean?a`<span class="ean">${i("detail.barcode")}: ${t.ean}</span>`:p}
        ${t.link?.startsWith("https://")?a`<a class="button" href=${t.link} target="_blank" rel="noopener noreferrer"
                >${i("detail.view_on_jumbo")}</a
              >`:p}
      </footer>
    </div>`}renderAllergens(t,i,r){return r.length===0?p:a`<div class="allergen-group ${t}">
      <span class="allergen-label">${i}</span>
      <ul>
        ${r.map(o=>a`<li>${o}</li>`)}
      </ul>
    </div>`}onKeydown(t){t.key==="Escape"&&(t.stopPropagation(),this.close())}};S.styles=[k,b`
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
    `],d([u({attribute:!1})],S.prototype,"api",2),d([u()],S.prototype,"sku",2),d([u({attribute:!1})],S.prototype,"preview",2),d([u({type:Number})],S.prototype,"quantity",2),d([u({attribute:!1})],S.prototype,"i18n",2),d([_()],S.prototype,"detail",2),d([_()],S.prototype,"error",2),d([gt(".close")],S.prototype,"closeButton",2),S=d([$("jumbo-product-detail")],S);function Ct(s,e){return s.toast?a`<div class="toast" role="alert">
    <span>${s.toast}</span>
    <button
      type="button"
      aria-label=${e.localize("error.dismiss")}
      @click=${s.dismissToast}
    >
      ${y("close")}
    </button>
  </div>`:p}function Mt(s,e){let{api:t,detail:i}=s;return!t||!i?p:a`<div
    class="content"
    @jumbo-set-quantity=${s.onSetQuantity}
    @jumbo-close-product=${s.closeProduct}
  >
    <jumbo-product-detail
      .api=${t}
      .sku=${i.sku}
      .preview=${i.product}
      .quantity=${s.snapshot?.quantities.get(i.sku)??0}
      .i18n=${e}
    ></jumbo-product-detail>
  </div>`}var Pt=b`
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
`;var jt=5e3,ui=6e4,Re=class{constructor(e){this.api=e;this.wanted=new Map;this.inFlight=new Set;this.listeners=new Set;this.errorListeners=new Set;this.connectToken=0;this.retryDelay=jt}get snapshot(){return this.cached??=this.buildSnapshot(),this.cached}subscribe(e){return this.listeners.add(e),()=>this.listeners.delete(e)}onChangeFailed(e){return this.errorListeners.add(e),()=>this.errorListeners.delete(e)}async connect(){let e=++this.connectToken;clearTimeout(this.retryTimer),this.disconnectSubscription();try{this.readyCleanup??=this.api.onConnectionReady(()=>{this.connect()});let t=await this.api.subscribeBasket(i=>{e===this.connectToken&&(this.basket=i,this.error=void 0,this.notify())});e===this.connectToken?(this.unsubscribe=t,this.retryDelay=jt):this.release(t)}catch(t){if(e!==this.connectToken)return;this.error=A(t),this.error.kind==="unavailable"&&(this.retryTimer=setTimeout(()=>{this.connect()},this.retryDelay),this.retryDelay=Math.min(this.retryDelay*2,ui)),this.notify()}}disconnect(){this.connectToken++,clearTimeout(this.retryTimer),this.readyCleanup?.(),this.readyCleanup=void 0,this.disconnectSubscription()}quantityOf(e){return this.snapshot.quantities.get(e)??0}setQuantity(e,t){this.wanted.set(e,Math.max(t,0)),this.notify(),this.inFlight.has(e)||this.flush(e)}async flush(e){this.inFlight.add(e);try{for(;;){let t=this.wanted.get(e);if(t===void 0)return;let i;try{i=await this.api.setQuantity(e,t)}catch(r){this.wanted.delete(e),this.notify();let o=A(r);this.errorListeners.forEach(n=>n(o,e));return}if(this.basket=i,this.error=void 0,this.wanted.get(e)===t){this.wanted.delete(e),this.notify();return}this.notify()}}finally{this.inFlight.delete(e)}}disconnectSubscription(){let e=this.unsubscribe;this.unsubscribe=void 0,e&&this.release(e)}release(e){new Promise(t=>{t(e())}).catch(()=>{})}notify(){this.cached=void 0;let e=this.snapshot;this.listeners.forEach(t=>t(e))}buildSnapshot(){let e=new Map,t=[];for(let r of this.basket?.lines??[]){let o=this.wanted.get(r.sku)??r.quantity;o>0&&(e.set(r.sku,o),t.push(o===r.quantity?r:{...r,quantity:o}))}let i=0;for(let[r,o]of this.wanted)o>0&&!e.has(r)&&(e.set(r,o),i++);return{basket:this.basket,lines:t,quantities:e,lineCount:t.length+i,pending:this.wanted.size>0,error:this.error}}};var hi=6e3,qe=class{constructor(e,t){this.host=e;this.localize=t;this.storeCleanup=[];this.token=0;this.onSetQuantity=e=>{this.store?.setQuantity(e.detail.sku,e.detail.quantity)};this.onOpenProduct=e=>{let[t]=e.composedPath();this.detailOpener=t instanceof HTMLElement?t:void 0,this.detail=e.detail,this.host.requestUpdate()};this.closeProduct=()=>{this.detail=void 0;let e=this.detailOpener;this.detailOpener=void 0,this.host.requestUpdate(),this.host.updateComplete.then(()=>e?.focus())};this.dismissToast=()=>{clearTimeout(this.toastTimer),this.toast=void 0,this.host.requestUpdate()};e.addController(this)}hostDisconnected(){this.stop(),clearTimeout(this.toastTimer)}async start(e){let t=++this.token,i=this.host.hass;if(!i)return;this.teardownStore(),this.setupError=void 0,this.api=void 0,this.snapshot=void 0,this.detail=void 0,this.host.requestUpdate();let r;try{r=e||await ft(i)}catch(c){t===this.token&&(this.setupError=A(c),this.host.requestUpdate());return}if(t!==this.token)return;let o=new Ce(()=>{if(!this.host.hass)throw new C("unavailable");return this.host.hass},r),n=new Re(o);this.storeCleanup=[n.subscribe(c=>{this.snapshot=c,this.host.requestUpdate()}),n.onChangeFailed(c=>{this.showError(this.localize()("error.change_failed"),c)})],this.store=n,this.api=o,this.snapshot=n.snapshot,this.host.requestUpdate(),await n.connect()}stop(){this.token++,this.teardownStore()}showError(e,t){let i=t.kind==="unknown"?"":` ${ye(this.localize(),t)}`;this.toast=`${e}${i}`,clearTimeout(this.toastTimer),this.toastTimer=setTimeout(this.dismissToast,hi),this.host.requestUpdate()}teardownStore(){this.storeCleanup.forEach(e=>e()),this.storeCleanup=[],this.store?.disconnect(),this.store=void 0}};var ee=[{id:"search",icon:"search"},{id:"basket",icon:"basket"},{id:"earlier",icon:"earlier"},{id:"lists",icon:"lists"}],D=class extends f{constructor(){super(...arguments);this.tab="search";this.session=new qe(this,()=>this.i18n.localize);this.needsSetup=!0;this.retry=()=>{this.needsSetup=!0,this.requestUpdate()}}static getConfigElement(){return document.createElement("jumbo-card-editor")}static getStubConfig(){return{type:"custom:jumbo-card"}}setConfig(t){if(t.entry_id!==void 0&&typeof t.entry_id!="string")throw new Error("entry_id must be a string");this.config?.entry_id!==t.entry_id&&(this.needsSetup=!0),this.config=t}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6,min_rows:6}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&(this.needsSetup=!0,this.requestUpdate())}willUpdate(){this.needsSetup&&this.hass&&this.config&&(this.needsSetup=!1,this.session.start(this.config.entry_id))}get i18n(){let t=Me(this.hass);return this.i18nCache?.language!==t&&(this.i18nCache={language:t,localize:ie(t)}),this.i18nCache}render(){if(!this.hass||!this.config)return a``;let t=this.i18n,{session:i}=this,r=i.setupError??i.snapshot?.error;return a`<ha-card>
      ${r?P(t.localize,r,this.retry):this.renderApp(t)}
      ${Ct(i,t)}
    </ha-card>`}renderApp(t){let{session:i}=this,{api:r,snapshot:o,detail:n}=i,c=o?.quantities??new Map,l=o?.lineCount??0;return a`<div
        class="tabs"
        role="tablist"
        ?hidden=${n!==void 0}
        aria-label=${t.localize("card.name")}
        @keydown=${this.onTabKeydown}
      >
        ${ee.map(h=>{let v=h.id===this.tab;return a`<button
            type="button"
            role="tab"
            id="tab-${h.id}"
            class="tab"
            aria-selected=${v?"true":"false"}
            aria-controls="panel-${h.id}"
            tabindex=${v?0:-1}
            @click=${()=>this.selectTab(h.id)}
          >
            <span class="tab-icon ${h.id==="basket"&&l>0?"has-badge":""}">
              ${y(h.icon)}
              ${h.id==="basket"&&l>0?a`<span class="badge" aria-hidden="true"
                      >${l>99?"99+":l}</span
                    >`:p}
            </span>
            <span class="tab-label">${t.localize(`tab.${h.id}`)}</span>
            ${h.id==="basket"&&l>0?a`<span class="sr-only">${t.localize("tab.basket_count",{count:l})}</span>`:p}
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
                    .quantities=${c}
                    .i18n=${t}
                  ></jumbo-search-view>
                </div>
                <div
                  id="panel-basket"
                  role="tabpanel"
                  aria-labelledby="tab-basket"
                  ?hidden=${this.tab!=="basket"}
                >
                  <jumbo-basket-view .snapshot=${o} .i18n=${t}></jumbo-basket-view>
                </div>
                <div
                  id="panel-earlier"
                  role="tabpanel"
                  aria-labelledby="tab-earlier"
                  ?hidden=${this.tab!=="earlier"}
                >
                  <jumbo-earlier-view
                    .api=${r}
                    .quantities=${c}
                    .i18n=${t}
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
                    .quantities=${c}
                    .i18n=${t}
                    .active=${this.tab==="lists"}
                  ></jumbo-lists-view>
                </div>`:a`<div class="starting" aria-busy="true">
                <div class="skeleton bar"></div>
                <div class="skeleton block"></div>
              </div>`}
      </div>
      ${Mt(i,t)}`}selectTab(t){this.tab=t}onTabKeydown(t){let i=ee.findIndex(n=>n.id===this.tab),r;if(t.key==="ArrowRight")r=(i+1)%ee.length;else if(t.key==="ArrowLeft")r=(i-1+ee.length)%ee.length;else if(t.key==="Home")r=0;else if(t.key==="End")r=ee.length-1;else return;t.preventDefault();let o=ee[r];o&&(this.tab=o.id,this.updateComplete.then(()=>this.renderRoot.querySelector(`#tab-${o.id}`)?.focus()))}};D.styles=[k,Pt,b`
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
    `],d([u({attribute:!1})],D.prototype,"hass",2),d([_()],D.prototype,"config",2),d([_()],D.prototype,"tab",2),D=d([$("jumbo-card")],D);var mi=ie(document.documentElement.lang||navigator.language);window.customCards??=[];window.customCards.some(s=>s.type==="jumbo-card")||window.customCards.push({type:"jumbo-card",name:"Jumbo",description:mi("card.description"),preview:!1,documentationURL:"https://github.com/erwindouna/ha-jumbo"});
