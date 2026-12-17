var Lt=Object.defineProperty;var jt=Object.getOwnPropertyDescriptor;var d=(s,t,e,i)=>{for(var r=i>1?void 0:i?jt(t,e):t,o=s.length-1,n;o>=0;o--)(n=s[o])&&(r=(i?n(t,e,r):n(r))||r);return i&&r&&Lt(t,e,r),r};var ve=globalThis,xe=ve.ShadowRoot&&(ve.ShadyCSS===void 0||ve.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ie=Symbol(),Ge=new WeakMap,ne=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==Ie)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(xe&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=Ge.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Ge.set(e,t))}return t}toString(){return this.cssText}},Ye=s=>new ne(typeof s=="string"?s:s+"",void 0,Ie),v=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,r,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[o+1],s[0]);return new ne(e,s,Ie)},Xe=(s,t)=>{if(xe)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),r=ve.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=e.cssText,s.appendChild(i)}},ze=xe?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return Ye(e)})(s):s;var{is:Ct,defineProperty:Mt,getOwnPropertyDescriptor:Ht,getOwnPropertyNames:Rt,getOwnPropertySymbols:qt,getPrototypeOf:It}=Object,$e=globalThis,Je=$e.trustedTypes,zt=Je?Je.emptyScript:"",Nt=$e.reactiveElementPolyfillSupport,ae=(s,t)=>s,le={toAttribute(s,t){switch(t){case Boolean:s=s?zt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},_e=(s,t)=>!Ct(s,t),et={attribute:!0,type:String,converter:le,reflect:!1,useDefault:!1,hasChanged:_e};Symbol.metadata??=Symbol("metadata"),$e.litPropertyMetadata??=new WeakMap;var R=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=et){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),r=this.getPropertyDescriptor(t,i,e);r!==void 0&&Mt(this.prototype,t,r)}}static getPropertyDescriptor(t,e,i){let{get:r,set:o}=Ht(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:r,set(n){let c=r?.call(this);o?.call(this,n),this.requestUpdate(t,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??et}static _$Ei(){if(this.hasOwnProperty(ae("elementProperties")))return;let t=It(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(ae("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ae("properties"))){let e=this.properties,i=[...Rt(e),...qt(e)];for(let r of i)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,r]of e)this.elementProperties.set(i,r)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let r=this._$Eu(e,i);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let r of i)e.unshift(ze(r))}else t!==void 0&&e.push(ze(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Xe(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,i);if(r!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:le).toAttribute(e,i.type);this._$Em=t,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(t,e){let i=this.constructor,r=i._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let o=i.getPropertyOptions(r),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:le;this._$Em=r;let c=n.fromAttribute(e,o.type);this[r]=c??this._$Ej?.get(r)??c,this._$Em=null}}requestUpdate(t,e,i,r=!1,o){if(t!==void 0){let n=this.constructor;if(r===!1&&(o=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??_e)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:r,wrapped:o},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[r,o]of i){let{wrapped:n}=o,c=this[r];n!==!0||this._$AL.has(r)||c===void 0||this.C(r,void 0,o,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};R.elementStyles=[],R.shadowRootOptions={mode:"open"},R[ae("elementProperties")]=new Map,R[ae("finalized")]=new Map,Nt?.({ReactiveElement:R}),($e.reactiveElementVersions??=[]).push("2.1.2");var Ue=globalThis,tt=s=>s,ke=Ue.trustedTypes,it=ke?ke.createPolicy("lit-html",{createHTML:s=>s}):void 0,Oe="$lit$",q=`lit$${Math.random().toFixed(9).slice(2)}$`,Be="?"+q,Ut=`<${Be}>`,K=document,ce=()=>K.createComment(""),pe=s=>s===null||typeof s!="object"&&typeof s!="function",De=Array.isArray,lt=s=>De(s)||typeof s?.[Symbol.iterator]=="function",Ne=`[ 	
\f\r]`,de=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,rt=/-->/g,st=/>/g,V=RegExp(`>|${Ne}(?:([^\\s"'>=/]+)(${Ne}*=${Ne}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ot=/'/g,nt=/"/g,dt=/^(?:script|style|textarea|title)$/i,Ve=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),l=Ve(1),fi=Ve(2),gi=Ve(3),I=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),at=new WeakMap,F=K.createTreeWalker(K,129);function ct(s,t){if(!De(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return it!==void 0?it.createHTML(t):t}var pt=(s,t)=>{let e=s.length-1,i=[],r,o=t===2?"<svg>":t===3?"<math>":"",n=de;for(let c=0;c<e;c++){let a=s[c],m,$,h=-1,y=0;for(;y<a.length&&(n.lastIndex=y,$=n.exec(a),$!==null);)y=n.lastIndex,n===de?$[1]==="!--"?n=rt:$[1]!==void 0?n=st:$[2]!==void 0?(dt.test($[2])&&(r=RegExp("</"+$[2],"g")),n=V):$[3]!==void 0&&(n=V):n===V?$[0]===">"?(n=r??de,h=-1):$[1]===void 0?h=-2:(h=n.lastIndex-$[2].length,m=$[1],n=$[3]===void 0?V:$[3]==='"'?nt:ot):n===nt||n===ot?n=V:n===rt||n===st?n=de:(n=V,r=void 0);let f=n===V&&s[c+1].startsWith("/>")?" ":"";o+=n===de?a+Ut:h>=0?(i.push(m),a.slice(0,h)+Oe+a.slice(h)+q+f):a+q+(h===-2?c:f)}return[ct(s,o+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},ue=class s{constructor({strings:t,_$litType$:e},i){let r;this.parts=[];let o=0,n=0,c=t.length-1,a=this.parts,[m,$]=pt(t,e);if(this.el=s.createElement(m,i),F.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(r=F.nextNode())!==null&&a.length<c;){if(r.nodeType===1){if(r.hasAttributes())for(let h of r.getAttributeNames())if(h.endsWith(Oe)){let y=$[n++],f=r.getAttribute(h).split(q),w=/([.?@])?(.*)/.exec(y);a.push({type:1,index:o,name:w[2],strings:f,ctor:w[1]==="."?Ae:w[1]==="?"?Ee:w[1]==="@"?Te:Q}),r.removeAttribute(h)}else h.startsWith(q)&&(a.push({type:6,index:o}),r.removeAttribute(h));if(dt.test(r.tagName)){let h=r.textContent.split(q),y=h.length-1;if(y>0){r.textContent=ke?ke.emptyScript:"";for(let f=0;f<y;f++)r.append(h[f],ce()),F.nextNode(),a.push({type:2,index:++o});r.append(h[y],ce())}}}else if(r.nodeType===8)if(r.data===Be)a.push({type:2,index:o});else{let h=-1;for(;(h=r.data.indexOf(q,h+1))!==-1;)a.push({type:7,index:o}),h+=q.length-1}o++}}static createElement(t,e){let i=K.createElement("template");return i.innerHTML=t,i}};function Z(s,t,e=s,i){if(t===I)return t;let r=i!==void 0?e._$Co?.[i]:e._$Cl,o=pe(t)?void 0:t._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(s),r._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=r:e._$Cl=r),r!==void 0&&(t=Z(s,r._$AS(s,t.values),r,i)),t}var we=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,r=(t?.creationScope??K).importNode(e,!0);F.currentNode=r;let o=F.nextNode(),n=0,c=0,a=i[0];for(;a!==void 0;){if(n===a.index){let m;a.type===2?m=new ee(o,o.nextSibling,this,t):a.type===1?m=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(m=new Se(o,this,t)),this._$AV.push(m),a=i[++c]}n!==a?.index&&(o=F.nextNode(),n++)}return F.currentNode=K,r}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},ee=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,r){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=Z(this,t,e),pe(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==I&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):lt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&pe(this._$AH)?this._$AA.nextSibling.data=t:this.T(K.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,r=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=ue.createElement(ct(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(e);else{let o=new we(r,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=at.get(t.strings);return e===void 0&&at.set(t.strings,e=new ue(t)),e}k(t){De(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,r=0;for(let o of t)r===e.length?e.push(i=new s(this.O(ce()),this.O(ce()),this,this.options)):i=e[r],i._$AI(o),r++;r<e.length&&(this._$AR(i&&i._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=tt(t).nextSibling;tt(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Q=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,r,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(t,e=this,i,r){let o=this.strings,n=!1;if(o===void 0)t=Z(this,t,e,0),n=!pe(t)||t!==this._$AH&&t!==I,n&&(this._$AH=t);else{let c=t,a,m;for(t=o[0],a=0;a<o.length-1;a++)m=Z(this,c[i+a],e,a),m===I&&(m=this._$AH[a]),n||=!pe(m)||m!==this._$AH[a],m===p?t=p:t!==p&&(t+=(m??"")+o[a+1]),this._$AH[a]=m}n&&!r&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Ae=class extends Q{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},Ee=class extends Q{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},Te=class extends Q{constructor(t,e,i,r,o){super(t,e,i,r,o),this.type=5}_$AI(t,e=this){if((t=Z(this,t,e,0)??p)===I)return;let i=this._$AH,r=t===p&&i!==p||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==p&&(i===p||r);r&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},Se=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){Z(this,t)}},ut={M:Oe,P:q,A:Be,C:1,L:pt,R:we,D:lt,V:Z,I:ee,H:Q,N:Ee,U:Te,B:Ae,F:Se},Ot=Ue.litHtmlPolyfillSupport;Ot?.(ue,ee),(Ue.litHtmlVersions??=[]).push("3.3.3");var ht=(s,t,e)=>{let i=e?.renderBefore??t,r=i._$litPart$;if(r===void 0){let o=e?.renderBefore??null;i._$litPart$=r=new ee(t.insertBefore(ce(),o),o,void 0,e??{})}return r._$AI(s),r};var Fe=globalThis,g=class extends R{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=ht(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return I}};g._$litElement$=!0,g.finalized=!0,Fe.litElementHydrateSupport?.({LitElement:g});var Bt=Fe.litElementPolyfillSupport;Bt?.({LitElement:g});(Fe.litElementVersions??=[]).push("4.2.2");var _=s=>(t,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(s,t)}):customElements.define(s,t)};var Dt={attribute:!0,type:String,converter:le,reflect:!1,hasChanged:_e},Vt=(s=Dt,t,e)=>{let{kind:i,metadata:r}=e,o=globalThis.litPropertyMetadata.get(r);if(o===void 0&&globalThis.litPropertyMetadata.set(r,o=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),o.set(e.name,s),i==="accessor"){let{name:n}=e;return{set(c){let a=t.get.call(this);t.set.call(this,c),this.requestUpdate(n,a,s,!0,c)},init(c){return c!==void 0&&this.C(n,void 0,s,c),c}}}if(i==="setter"){let{name:n}=e;return function(c){let a=this[n];t.call(this,c),this.requestUpdate(n,a,s,!0,c)}}throw Error("Unsupported decorator location: "+i)};function u(s){return(t,e)=>typeof e=="object"?Vt(s,t,e):((i,r,o)=>{let n=r.hasOwnProperty(o);return r.constructor.createProperty(o,i),n?Object.getOwnPropertyDescriptor(r,o):void 0})(s,t,e)}function b(s){return u({...s,state:!0,attribute:!1})}var W=(s,t,e)=>(e.configurable=!0,e.enumerable=!0,Reflect.decorate&&typeof t!="object"&&Object.defineProperty(s,t,e),e);function mt(s,t){return(e,i,r)=>{let o=n=>n.renderRoot?.querySelector(s)??null;if(t){let{get:n,set:c}=typeof i=="object"?e:r??(()=>{let a=Symbol();return{get(){return this[a]},set(m){this[a]=m}}})();return W(e,i,{get(){let a=n.call(this);return a===void 0&&(a=o(this),(a!==null||this.hasUpdated)&&c.call(this,a)),a}})}return W(e,i,{get(){return o(this)}})}}var Le="jumbo";var j=class extends Error{constructor(e,i){super(i??e);this.kind=e;this.detail=i;this.name="JumboError"}},Ft={not_found:"not_found",auth_failed:"auth_failed",unavailable:"unavailable",invalid:"invalid",product_not_found:"product_not_found",service_validation_error:"action_failed",home_assistant_error:"action_failed",unknown_command:"not_set_up"};function A(s){if(s instanceof j)return s;if(typeof s=="object"&&s!==null){let{code:t,message:e}=s,i=typeof e=="string"?e:void 0;return typeof t=="string"?new j(Ft[t]??"unknown",i):new j("unknown",i)}return new j("unknown",typeof s=="string"?s:void 0)}async function ft(s){let t;try{t=await s.connection.sendMessagePromise({type:"config_entries/get",domain:Le})}catch(r){throw A(r)}let[e,...i]=t;if(e===void 0)throw new j("not_set_up");if(i.length>0)throw new j("multiple_entries");if(e.state!=="loaded")throw new j("not_loaded");return e.entry_id}var Pe=class{constructor(t,e){this.getHass=t;this.entryId=e}search(t,e=0,i=24){return this.send("jumbo/search",{query:t,offset:e,limit:i})}async suggestions(t){return(await this.send("jumbo/suggestions",{query:t})).suggestions}product(t){return this.send("jumbo/product",{sku:t})}setQuantity(t,e){return this.send("jumbo/basket/set_quantity",{sku:t,quantity:e})}earlierBought(t=0,e=24){return this.send("jumbo/earlier_bought",{offset:t,limit:e})}async lists(){return(await this.send("jumbo/lists",{})).lists}list(t,e=0,i=24){return this.send("jumbo/list",{list_id:t,offset:e,limit:i})}async addListToBasket(t){return(await this.request({type:"call_service",domain:Le,service:"add_list_to_basket",service_data:{config_entry_id:this.entryId,list_id:t},return_response:!0})).response}async subscribeBasket(t){try{return await this.getHass().connection.subscribeMessage(t,{type:"jumbo/basket/subscribe",entry_id:this.entryId},{resubscribe:!1})}catch(e){throw A(e)}}onConnectionReady(t){let e=this.getHass().connection;return e.addEventListener("ready",t),()=>e.removeEventListener("ready",t)}send(t,e){return this.request({type:t,entry_id:this.entryId,...e})}async request(t){try{return await this.getHass().connection.sendMessagePromise(t)}catch(e){throw A(e)}}};var gt={"card.name":"Jumbo","card.description":"Search products and manage your Jumbo basket.","tab.search":"Search","tab.basket":"Basket","tab.earlier":"Previously bought","tab.lists":"Lists","tab.basket_count":"{count} in basket","search.label":"Search products","search.placeholder":"What are you looking for?","search.submit":"Search","search.clear":"Clear search","search.suggestions":"Suggestions","search.start_title":"Find your groceries","search.start_text":"Search for a product to add it to your basket.","search.empty_title":"Nothing found","search.empty_text":'No products match "{query}".',"search.results":"{count} results","products.load_more":"Load more","products.loading":"Loading…","products.shown":"{shown} of {total}","product.add":"Add {title} to basket","product.increase":"One more of {title}","product.decrease":"One less of {title}","product.remove":"Remove {title} from basket","product.quantity":"Quantity of {title}: {quantity}","product.unavailable":"Unavailable","product.promo":"Offer","product.unknown":"Unknown product","product.old_price":"Was {price}","product.price_now":"Now {price}","product.details":"Details of {title}","detail.close":"Close details","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergens","detail.contains":"Contains","detail.may_contain":"May contain","detail.ingredients":"Ingredients","detail.description":"Description","detail.storage":"Storage","detail.preparation":"Preparation and use","detail.origin":"Origin","detail.safety_warning":"Safety warning","detail.barcode":"Barcode","detail.view_on_jumbo":"View on jumbo.com","detail.no_details":"Jumbo has no further details for this product.","basket.empty_title":"Your basket is empty","basket.empty_text":"Add products from Search, Previously bought or your lists.","basket.lines":"Products in your basket","basket.item_total":"Products","basket.discount":"Discount","basket.total":"Total","basket.minimum_title":"Home delivery","basket.minimum_reached":"Minimum order amount of {amount} reached","basket.minimum_remaining":"{remaining} more for the minimum of {amount}","basket.updating":"Updating…","earlier.empty_title":"Nothing bought yet","earlier.empty_text":"Products you bought before show up here.","lists.empty_title":"No lists","lists.empty_text":"Lists you make in the Jumbo app show up here.","lists.back":"All lists","lists.count":"{count} products","lists.list_empty_title":"This list is empty","lists.list_empty_text":"Add products to this list in the Jumbo app.","lists.add_all":"Add all to basket","lists.adding":"Adding…","lists.added":"Added {count} products to your basket.","lists.skipped":"{count} unavailable products were skipped.","lists.add_failed":"The list could not be added to the basket.","error.title":"Something went wrong","error.retry":"Try again","error.dismiss":"Dismiss","error.not_set_up_title":"Jumbo is not set up","error.not_set_up":"Add the Jumbo integration in Settings > Devices & services first.","error.not_loaded_title":"Jumbo is not loaded","error.not_loaded":"The Jumbo integration is not loaded. Check it in Settings > Devices & services.","error.multiple_entries_title":"Choose an account","error.multiple_entries":"There is more than one Jumbo account. Pick one in the card settings.","error.not_found":"The Jumbo account of this card no longer exists. Pick one in the card settings.","error.auth_failed":"Jumbo needs you to log in again. Open the integration to reauthenticate.","error.unavailable":"Jumbo cannot be reached right now.","error.invalid":"Jumbo refused the request.","error.product_not_found":"Jumbo does not know this product.","error.action_failed":"The action failed.","error.unknown":"An unexpected error occurred.","error.change_failed":"The basket could not be changed.","editor.entry":"Jumbo account","editor.entry_helper":"Leave empty to use the only Jumbo account."},Kt={"card.name":"Jumbo","card.description":"Zoek producten en beheer je Jumbo-winkelmandje.","tab.search":"Zoeken","tab.basket":"Mandje","tab.earlier":"Eerder gekocht","tab.lists":"Lijstjes","tab.basket_count":"{count} in mandje","search.label":"Producten zoeken","search.placeholder":"Waar ben je naar op zoek?","search.submit":"Zoeken","search.clear":"Zoekopdracht wissen","search.suggestions":"Suggesties","search.start_title":"Vind je boodschappen","search.start_text":"Zoek een product om het aan je mandje toe te voegen.","search.empty_title":"Niets gevonden","search.empty_text":'Geen producten gevonden voor "{query}".',"search.results":"{count} resultaten","products.load_more":"Meer laden","products.loading":"Laden…","products.shown":"{shown} van {total}","product.add":"{title} aan mandje toevoegen","product.increase":"Eén {title} erbij","product.decrease":"Eén {title} minder","product.remove":"{title} uit mandje verwijderen","product.quantity":"Aantal {title}: {quantity}","product.unavailable":"Niet beschikbaar","product.promo":"Aanbieding","product.unknown":"Onbekend product","product.old_price":"Was {price}","product.price_now":"Nu {price}","product.details":"Details van {title}","detail.close":"Details sluiten","detail.nutri_score":"Nutri-Score {score}","detail.allergens":"Allergenen","detail.contains":"Bevat","detail.may_contain":"Kan bevatten","detail.ingredients":"Ingrediënten","detail.description":"Omschrijving","detail.storage":"Bewaren","detail.preparation":"Bereiding en gebruik","detail.origin":"Herkomst","detail.safety_warning":"Veiligheidswaarschuwing","detail.barcode":"Barcode","detail.view_on_jumbo":"Bekijk op jumbo.com","detail.no_details":"Jumbo heeft geen verdere details over dit product.","basket.empty_title":"Je mandje is leeg","basket.empty_text":"Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.","basket.lines":"Producten in je mandje","basket.item_total":"Producten","basket.discount":"Korting","basket.total":"Totaal","basket.minimum_title":"Thuisbezorging","basket.minimum_reached":"Minimaal bestelbedrag van {amount} bereikt","basket.minimum_remaining":"Nog {remaining} tot het minimum van {amount}","basket.updating":"Bijwerken…","earlier.empty_title":"Nog niets gekocht","earlier.empty_text":"Producten die je eerder kocht, verschijnen hier.","lists.empty_title":"Geen lijstjes","lists.empty_text":"Lijstjes die je in de Jumbo-app maakt, verschijnen hier.","lists.back":"Alle lijstjes","lists.count":"{count} producten","lists.list_empty_title":"Dit lijstje is leeg","lists.list_empty_text":"Voeg in de Jumbo-app producten toe aan dit lijstje.","lists.add_all":"Alles in mandje","lists.adding":"Toevoegen…","lists.added":"{count} producten aan je mandje toegevoegd.","lists.skipped":"{count} niet-beschikbare producten overgeslagen.","lists.add_failed":"Het lijstje kon niet aan je mandje worden toegevoegd.","error.title":"Er ging iets mis","error.retry":"Opnieuw proberen","error.dismiss":"Sluiten","error.not_set_up_title":"Jumbo is niet ingesteld","error.not_set_up":"Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.","error.not_loaded_title":"Jumbo is niet geladen","error.not_loaded":"De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.","error.multiple_entries_title":"Kies een account","error.multiple_entries":"Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.","error.not_found":"Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.","error.auth_failed":"Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.","error.unavailable":"Jumbo is nu niet bereikbaar.","error.invalid":"Jumbo heeft het verzoek geweigerd.","error.product_not_found":"Jumbo kent dit product niet.","error.action_failed":"De actie is mislukt.","error.unknown":"Er is een onverwachte fout opgetreden.","error.change_failed":"Het mandje kon niet worden aangepast.","editor.entry":"Jumbo-account","editor.entry_helper":"Laat leeg om het enige Jumbo-account te gebruiken."},Zt={en:gt,nl:Kt};function je(s){return s?.locale?.language??s?.language??"en"}function te(s){let t=s.toLowerCase().split(/[-_]/)[0]??"en",e=Zt[t]??gt;return(i,r)=>{let o=e[i];return r?o.replace(/\{(\w+)\}/g,(n,c)=>c in r?String(r[c]):n):o}}var G=class extends g{setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return l``;let t=te(je(this.hass));return l`<ha-selector
      .hass=${this.hass}
      .selector=${{config_entry:{integration:Le}}}
      .value=${this.config.entry_id}
      .label=${t("editor.entry")}
      .helper=${t("editor.entry_helper")}
      .required=${!1}
      @value-changed=${this.onValueChanged}
    ></ha-selector>`}onValueChanged(t){if(t.stopPropagation(),!this.config)return;let e={...this.config};delete e.entry_id,t.detail.value&&(e.entry_id=t.detail.value),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}};G.styles=v`
    ha-selector {
      display: block;
    }
  `,d([u({attribute:!1})],G.prototype,"hass",2),d([b()],G.prototype,"config",2),G=d([_("jumbo-card-editor")],G);var bt={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},yt=s=>(...t)=>({_$litDirective$:s,values:t}),Ce=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:Qt}=ut,vt=s=>s;var xt=()=>document.createComment(""),ie=(s,t,e)=>{let i=s._$AA.parentNode,r=t===void 0?s._$AB:t._$AA;if(e===void 0){let o=i.insertBefore(xt(),r),n=i.insertBefore(xt(),r);e=new Qt(o,n,s,s.options)}else{let o=e._$AB.nextSibling,n=e._$AM,c=n!==s;if(c){let a;e._$AQ?.(s),e._$AM=s,e._$AP!==void 0&&(a=s._$AU)!==n._$AU&&e._$AP(a)}if(o!==r||c){let a=e._$AA;for(;a!==o;){let m=vt(a).nextSibling;vt(i).insertBefore(a,r),a=m}}}return e},N=(s,t,e=s)=>(s._$AI(t,e),s),Wt={},$t=(s,t=Wt)=>s._$AH=t,_t=s=>s._$AH,Me=s=>{s._$AR(),s._$AA.remove()};var kt=(s,t,e)=>{let i=new Map;for(let r=t;r<=e;r++)i.set(s[r],r);return i},He=yt(class extends Ce{constructor(s){if(super(s),s.type!==bt.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,t,e){let i;e===void 0?e=t:t!==void 0&&(i=t);let r=[],o=[],n=0;for(let c of s)r[n]=i?i(c,n):n,o[n]=e(c,n),n++;return{values:o,keys:r}}render(s,t,e){return this.dt(s,t,e).values}update(s,[t,e,i]){let r=_t(s),{values:o,keys:n}=this.dt(t,e,i);if(!Array.isArray(r))return this.ut=n,o;let c=this.ut??=[],a=[],m,$,h=0,y=r.length-1,f=0,w=o.length-1;for(;h<=y&&f<=w;)if(r[h]===null)h++;else if(r[y]===null)y--;else if(c[h]===n[f])a[f]=N(r[h],o[f]),h++,f++;else if(c[y]===n[w])a[w]=N(r[y],o[w]),y--,w--;else if(c[h]===n[w])a[w]=N(r[h],o[w]),ie(s,a[w+1],r[h]),h++,w--;else if(c[y]===n[f])a[f]=N(r[y],o[f]),ie(s,r[h],r[y]),y--,f++;else if(m===void 0&&(m=kt(n,f,w),$=kt(c,h,y)),m.has(c[h]))if(m.has(c[y])){let H=$.get(n[f]),qe=H!==void 0?r[H]:null;if(qe===null){let We=ie(s,r[h]);N(We,o[f]),a[f]=We}else a[f]=N(qe,o[f]),ie(s,r[h],qe),r[H]=null;f++}else Me(r[y]),y--;else Me(r[h]),h++;for(;f<=w;){let H=ie(s,a[w+1]);N(H,o[f]),a[f++]=H}for(;h<=y;){let H=r[h++];H!==null&&Me(H)}return this.ut=n,$t(s,a),I}});var wt=new Map;function Gt(s,t){let e=`${s}|${t}`,i=wt.get(e);if(!i){try{i=new Intl.NumberFormat(s,{style:"currency",currency:t})}catch{i=new Intl.NumberFormat("en",{style:"currency",currency:"EUR"})}wt.set(e,i)}return i}function re(s,t,e="EUR"){return Gt(t,e).format(s)}function he(s,t){return re(s/100,t)}function Y(s){if(s==null||s.trim()==="")return;let t=Number(s);return Number.isFinite(t)?t:void 0}function Ke(s,t){try{return new Intl.NumberFormat(t,{maximumFractionDigits:3}).format(s)}catch{return String(s)}}var Yt={plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",remove:"M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",basket:"M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z",earlier:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",lists:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",alert:"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",image:"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z",check:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z"},x=s=>l`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d=${Yt[s]}></path>
  </svg>`;var k=v`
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
`;function me(s,t,e){s.currentTarget?.dispatchEvent(new CustomEvent("jumbo-open-product",{detail:{sku:t,product:e},bubbles:!0,composed:!0}))}function fe(s){return s.promo_price!==null&&s.price!==null&&s.promo_price<s.price}function se(s,{localize:t,language:e}){let i=s.promo_price??s.price;if(i===null)return l``;if(!fe(s)||s.price===null)return l`<span class="price">${he(i,e)}</span>`;let r=he(s.price,e),o=he(i,e);return l`<span class="price promo">
      <span class="sr-only">${t("product.price_now",{price:o})}</span>
      <span aria-hidden="true">${o}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${t("product.old_price",{price:r})}</span>
      <span aria-hidden="true">${r}</span>
    </s>`}function oe(s,{language:t}){let e=s.unit_price;if(!e||e.price===null)return p;let i=he(e.price,t);return l`<span class="unit-price">${e.unit?`${i}/${e.unit}`:i}</span>`}var U=class extends g{constructor(){super(...arguments);this.src=null;this.alt="";this.failed=!1}willUpdate(e){e.has("src")&&(this.failed=!1)}render(){return!this.src||this.failed?l`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${x("image")}
      </div>`:l`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`}onError(){this.failed=!0}};U.styles=[k,v`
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
    `],d([u()],U.prototype,"src",2),d([u()],U.prototype,"alt",2),d([b()],U.prototype,"failed",2),U=d([_("jumbo-product-image")],U);var ge=s=>typeof s=="number"&&s>0?s:void 0,At=s=>Math.round(s*1e3)/1e3;function Et(s){return ge(s?.step)??1}function Ze(s,t){let e=Et(t),i=ge(t?.min)??e,r=ge(t?.max)??Number.POSITIVE_INFINITY,o=s<=0?Math.max(ge(t?.default)??i,i):s+e;return At(Math.max(Math.min(o,r),s))}function Qe(s,t){let e=Et(t),i=ge(t?.min)??e,r=At(s-e);return r<i?0:r}function Tt(s,t){return Ze(s,t)>s}var L=class extends g{constructor(){super(...arguments);this.sku="";this.label="";this.quantity=0;this.spec=null;this.disabled=!1;this.removeIcon=!1;this.refocus=!1}render(){let{localize:e,language:i}=this.i18n,r={title:this.label},o=this.quantity>0,n=o&&Qe(this.quantity,this.spec)===0;return l`<div
      class="stepper ${o?"expanded":""}"
      role="group"
      aria-label=${this.label}
    >
      ${o?l`<button
                type="button"
                class="minus"
                aria-label=${e(n?"product.remove":"product.decrease",r)}
                @click=${this.decrease}
              >
                ${x(n&&this.removeIcon?"remove":"minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${e("product.quantity",{...r,quantity:Ke(this.quantity,i)})}
                >${Ke(this.quantity,i)}</output
              >`:p}
      <button
        type="button"
        class="plus"
        aria-label=${e(o?"product.increase":"product.add",r)}
        ?disabled=${this.disabled||!Tt(this.quantity,this.spec)}
        @click=${this.increase}
      >
        ${x("plus")}
      </button>
    </div>`}updated(e){e.has("quantity")&&this.refocus&&(this.refocus=!1,this.quantity<=0&&this.renderRoot.querySelector(".plus")?.focus())}increase(){this.change(Ze(this.quantity,this.spec))}decrease(){this.refocus=!0,this.change(Qe(this.quantity,this.spec))}change(e){e!==this.quantity&&this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:this.sku,quantity:e},bubbles:!0,composed:!0}))}};L.styles=[k,v`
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
    `],d([u()],L.prototype,"sku",2),d([u()],L.prototype,"label",2),d([u({type:Number})],L.prototype,"quantity",2),d([u({attribute:!1})],L.prototype,"spec",2),d([u({type:Boolean})],L.prototype,"disabled",2),d([u({type:Boolean,attribute:"remove-icon"})],L.prototype,"removeIcon",2),d([u({attribute:!1})],L.prototype,"i18n",2),L=d([_("jumbo-quantity-stepper")],L);function C(s){return l`<div
    class="state ${s.error?"error":""}"
    role=${s.error?"alert":"status"}
  >
    ${x(s.icon)}
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    ${s.action?l`<button class="button" type="button" @click=${s.action.handler}>
            ${s.action.label}
          </button>`:p}
  </div>`}var Xt={not_set_up:"error.not_set_up_title",not_loaded:"error.not_loaded_title",multiple_entries:"error.multiple_entries_title"};function Jt(s,t){return s(Xt[t.kind]??"error.title")}function be(s,t){if(t.kind==="action_failed"&&t.detail)return t.detail;let e=s(`error.${t.kind}`);return t.kind==="invalid"&&t.detail?`${e} ${t.detail}`:e}function M(s,t,e){return C({icon:"alert",title:Jt(s,t),text:be(s,t),error:!0,...e?{action:{label:s("error.retry"),handler:e}}:{}})}var ei=[0,1,2],X=class extends g{render(){let{snapshot:t,i18n:e}=this,{localize:i}=e,r=t.basket;return r?t.lines.length===0&&!t.pending?C({icon:"basket",title:i("basket.empty_title"),text:i("basket.empty_text")}):l`<div class="layout">
      <ul class="lines" aria-label=${i("basket.lines")}>
        ${He(t.lines,o=>o.id,o=>this.renderLine(o))}
      </ul>
      <aside class="summary" aria-busy=${t.pending?"true":"false"}>
        ${this.renderMinimum(r)} ${this.renderTotals(r)}
        ${t.pending?l`<p class="updating" role="status">${i("basket.updating")}</p>`:p}
      </aside>
    </div>`:l`<div class="lines" aria-busy="true" aria-label=${i("products.loading")}>
        ${ei.map(()=>l`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`)}
      </div>`}renderLine(t){let{i18n:e}=this,i=t.product,r=i?.title??`${e.localize("product.unknown")} (${t.sku})`;return l`<li class="line">
      <button
        type="button"
        class="thumb"
        tabindex="-1"
        aria-hidden="true"
        @click=${o=>me(o,t.sku,i)}
      >
        <jumbo-product-image .src=${i?.image??null} .alt=${r}></jumbo-product-image>
      </button>
      <div class="text">
        <button
          type="button"
          class="title"
          title=${e.localize("product.details",{title:r})}
          @click=${o=>me(o,t.sku,i)}
        >
          ${r}
        </button>
        ${i?.subtitle?l`<span class="subtitle">${i.subtitle}</span>`:p}
        ${i?l`<span class="prices"
                >${se(i,e)} ${oe(i,e)}</span
              >`:p}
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
          ${x("remove")}
        </button>
      </div>
    </li>`}renderMinimum(t){let{localize:e,language:i}=this.i18n,r=t.minimum_order?.home_delivery,o=Y(r?.amount);if(!r||o===void 0||o<=0)return p;let n=t.currency??"EUR",c=Y(t.total)??Y(t.item_total)??0,a=r.reached??c>=o,m=a?100:Math.max(0,Math.min(99,Math.round(c/o*100))),$=a?e("basket.minimum_reached",{amount:re(o,i,n)}):e("basket.minimum_remaining",{remaining:re(Math.max(o-c,0),i,n),amount:re(o,i,n)});return l`<div class="minimum ${a?"reached":""}">
      <div class="minimum-title">${e("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${m}
        aria-valuetext=${$}
        aria-label=${e("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${m}%"></div>
      </div>
      <p class="minimum-text">${a?x("check"):p}<span>${$}</span></p>
    </div>`}renderTotals(t){let{localize:e,language:i}=this.i18n,r=t.currency??"EUR",o=m=>re(m,i,r),n=Y(t.item_total),c=Y(t.discount),a=Y(t.total);return l`<dl class="totals">
      ${n===void 0?p:l`<div>
              <dt>${e("basket.item_total")}</dt>
              <dd>${o(n)}</dd>
            </div>`}
      ${c===void 0||c===0?p:l`<div class="discount">
              <dt>${e("basket.discount")}</dt>
              <dd>${o(-Math.abs(c))}</dd>
            </div>`}
      ${a===void 0?p:l`<div class="total">
              <dt>${e("basket.total")}</dt>
              <dd>${o(a)}</dd>
            </div>`}
    </dl>`}removeLine(t){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:t.sku,quantity:0},bubbles:!0,composed:!0}))}};X.styles=[k,v`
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
    `],d([u({attribute:!1})],X.prototype,"snapshot",2),d([u({attribute:!1})],X.prototype,"i18n",2),X=d([_("jumbo-basket-view")],X);var ye={products:[],total:0,loading:!1,loadingMore:!1,loaded:!1,error:void 0,hasMore:!1},O=class{constructor(t,e=24){this.onChange=t;this.pageSize=e;this.state=ye;this.token=0}reset(){this.token++,this.fetchPage=void 0,this.update(ye)}async load(t){this.fetchPage=t;let e=++this.token;this.update({...ye,loading:!0});try{let i=await t(0,this.pageSize);e===this.token&&this.update({...ye,loaded:!0,...this.merge([],i)})}catch(i){e===this.token&&this.update({...ye,error:A(i)})}}async reload(){this.fetchPage&&await this.load(this.fetchPage)}async loadMore(){let{state:t,fetchPage:e}=this;if(!e||!t.hasMore||t.loading||t.loadingMore)return;let i=this.token;this.update({...t,loadingMore:!0,error:void 0});try{let r=await e(t.products.length,this.pageSize);i===this.token&&this.update({...t,loadingMore:!1,...this.merge(t.products,r)})}catch(r){i===this.token&&this.update({...t,loadingMore:!1,error:A(r)})}}merge(t,e){let i=new Set(t.map(n=>n.sku)),r=e.products.filter(n=>!i.has(n.sku));return{products:[...t,...r],total:e.total,hasMore:e.products.length>0&&t.length+e.products.length<e.total}}update(t){this.state=t,this.onChange()}};var B=class extends g{constructor(){super(...arguments);this.quantity=0;this.open=e=>{me(e,this.product.sku,this.product)}}render(){let{product:e,i18n:i}=this,r=e.available===!1;return l`<article class=${r?"unavailable":""} aria-label=${e.title}>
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
        ${fe(e)?l`<span class="badge">${i.localize("product.promo")}</span>`:p}
        ${r&&this.quantity<=0?p:l`<jumbo-quantity-stepper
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
        ${e.subtitle?l`<p class="subtitle">${e.subtitle}</p>`:p}
        <p class="prices">${se(e,i)}</p>
        ${r?l`<p class="unavailable-label">${i.localize("product.unavailable")}</p>`:l`<p class="unit">${oe(e,i)}</p>`}
      </div>
    </article>`}};B.styles=[k,v`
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
    `],d([u({attribute:!1})],B.prototype,"product",2),d([u({type:Number})],B.prototype,"quantity",2),d([u({attribute:!1})],B.prototype,"i18n",2),B=d([_("jumbo-product-tile")],B);var ii=Array.from({length:8},(s,t)=>t),D=class extends g{constructor(){super(...arguments);this.quantities=new Map}render(){let{state:e,i18n:i}=this;return e.loading?l`<div
        class="grid"
        aria-busy="true"
        aria-label=${i.localize("products.loading")}
      >
        ${ii.map(()=>l`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`)}
      </div>`:l`<ul class="grid">
        ${He(e.products,r=>r.sku,r=>l`<li>
              <jumbo-product-tile
                .product=${r}
                .quantity=${this.quantities.get(r.sku)??0}
                .i18n=${i}
              ></jumbo-product-tile>
            </li>`)}
      </ul>
      ${e.products.length>0&&(e.hasMore||e.loadingMore)?l`<div class="more">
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
            </div>`:p}`}loadMore(){this.dispatchEvent(new CustomEvent("jumbo-load-more",{bubbles:!0,composed:!0}))}};D.styles=[k,v`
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
    `],d([u({attribute:!1})],D.prototype,"state",2),d([u({attribute:!1})],D.prototype,"quantities",2),d([u({attribute:!1})],D.prototype,"i18n",2),D=d([_("jumbo-product-grid")],D);var z=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new O(()=>this.requestUpdate());this.started=!1}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.loader.load((i,r)=>this.api.earlierBought(i,r)))}render(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?M(e,i.error,()=>{this.loader.reload()}):i.loaded&&i.products.length===0?C({icon:"earlier",title:e("earlier.empty_title"),text:e("earlier.empty_text")}):l`<jumbo-product-grid
      .state=${i}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${()=>{this.loader.loadMore()}}
    ></jumbo-product-grid>`}};z.styles=[k,v`
      :host {
        display: block;
      }
    `],d([u({attribute:!1})],z.prototype,"api",2),d([u({attribute:!1})],z.prototype,"quantities",2),d([u({attribute:!1})],z.prototype,"i18n",2),d([u({type:Boolean})],z.prototype,"active",2),z=d([_("jumbo-earlier-view")],z);var ri=[0,1,2],E=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.adding=!1;this.loader=new O(()=>this.requestUpdate());this.started=!1;this.token=0;this.addToken=0}willUpdate(e){e.has("api")&&(this.started=!1,this.selected=void 0),this.active&&!this.started&&(this.started=!0,this.loadLists())}render(){return this.selected?this.renderList(this.selected):this.renderLists()}renderLists(){let{localize:e}=this.i18n;return this.error?M(e,this.error,()=>{this.loadLists()}):this.lists?this.lists.length===0?C({icon:"lists",title:e("lists.empty_title"),text:e("lists.empty_text")}):l`<ul class="lists">
      ${this.lists.map(i=>l`<li>
            <button type="button" class="list" @click=${()=>this.select(i)}>
              <span class="list-icon">${x("lists")}</span>
              <span class="list-text">
                <span class="list-title">${i.title}</span>
                ${i.product_count===null?p:l`<span class="list-count"
                        >${e("lists.count",{count:i.product_count})}</span
                      >`}
              </span>
              ${x("chevron")}
            </button>
          </li>`)}
    </ul>`:l`<div class="lists" aria-busy="true" aria-label=${e("products.loading")}>
        ${ri.map(()=>l`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderList(e){let{localize:i}=this.i18n,r=this.loader.state;return l`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${i("lists.back")}
          title=${i("lists.back")}
          @click=${this.back}
        >
          ${x("back")}
        </button>
        <h2>${e.title}</h2>
        ${r.products.length>0?l`<button
                type="button"
                class="button add-all"
                ?disabled=${this.adding}
                @click=${()=>{this.addAll(e)}}
              >
                ${x("basket")} ${i(this.adding?"lists.adding":"lists.add_all")}
              </button>`:p}
      </div>
      ${this.feedback?l`<p
              class="feedback ${this.feedback.error?"error":""}"
              role=${this.feedback.error?"alert":"status"}
            >
              ${x(this.feedback.error?"alert":"check")}
              <span>${this.feedback.text}</span>
            </p>`:p}
      ${r.error&&r.products.length===0?M(i,r.error,()=>{this.loader.reload()}):r.loaded&&r.products.length===0?C({icon:"lists",title:i("lists.list_empty_title"),text:i("lists.list_empty_text")}):l`<jumbo-product-grid
                .state=${r}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${()=>{this.loader.loadMore()}}
              ></jumbo-product-grid>`}`}async loadLists(){let e=++this.token;this.error=void 0,this.lists=void 0;try{let i=await this.api.lists();e===this.token&&(this.lists=i)}catch(i){e===this.token&&(this.error=A(i))}}async addAll(e){let{localize:i}=this.i18n,r=++this.addToken;this.adding=!0,this.feedback=void 0;try{let o=await this.api.addListToBasket(e.id);if(r!==this.addToken)return;let n=o.added.reduce((a,m)=>a+m.quantity,0),c=o.skipped.length;this.feedback={error:!1,text:[i("lists.added",{count:n}),...c>0?[i("lists.skipped",{count:c})]:[]].join(" ")}}catch(o){if(r!==this.addToken)return;let n=A(o);this.feedback={error:!0,text:n.kind==="unknown"?i("lists.add_failed"):be(i,n)}}finally{r===this.addToken&&(this.adding=!1)}}select(e){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=e,this.loader.load((i,r)=>this.api.list(e.id,i,r)),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}back(){this.addToken++,this.adding=!1,this.feedback=void 0,this.selected=void 0,this.loader.reset()}};E.styles=[k,v`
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
    `],d([u({attribute:!1})],E.prototype,"api",2),d([u({attribute:!1})],E.prototype,"quantities",2),d([u({attribute:!1})],E.prototype,"i18n",2),d([u({type:Boolean})],E.prototype,"active",2),d([b()],E.prototype,"lists",2),d([b()],E.prototype,"error",2),d([b()],E.prototype,"selected",2),d([b()],E.prototype,"adding",2),d([b()],E.prototype,"feedback",2),E=d([_("jumbo-lists-view")],E);var St=["A","B","C","D","E"],si=[{field:"description",label:"detail.description"},{field:"preparation",label:"detail.preparation"},{field:"storage",label:"detail.storage"},{field:"origin",label:"detail.origin"},{field:"safety_warning",label:"detail.safety_warning"}],T=class extends g{constructor(){super(...arguments);this.sku="";this.preview=null;this.quantity=0;this.loadToken=0;this.retry=()=>{this.load()};this.close=()=>{this.dispatchEvent(new CustomEvent("jumbo-close-product",{bubbles:!0,composed:!0}))}}willUpdate(e){(e.has("sku")||e.has("api"))&&this.load()}firstUpdated(){this.closeButton?.focus()}async load(){let e=++this.loadToken;this.detail=void 0,this.error=void 0;try{let i=await this.api.product(this.sku);e===this.loadToken&&(this.detail=i)}catch(i){e===this.loadToken&&(this.error=A(i))}}render(){let{localize:e}=this.i18n,i=this.detail??this.preview;return l`<section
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
          ${x("back")}
        </button>
      </div>
      ${i?this.renderHero(i):p}
      ${this.error?M(e,this.error,this.retry):this.detail?this.renderDetails(this.detail):l`<div class="loading" aria-busy="true" aria-label=${e("products.loading")}>
                ${i?p:l`<div class="skeleton hero-skeleton"></div>`}
                <div class="skeleton line"></div>
                <div class="skeleton line short"></div>
                <div class="skeleton block"></div>
              </div>`}
    </section>`}renderHero(e){let{i18n:i}=this,r=e.available===!1;return l`<div class="hero">
      <div class="media">
        <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
        ${fe(e)?l`<span class="badge">${i.localize("product.promo")}</span>`:p}
      </div>
      <div class="summary">
        ${e.brand?l`<p class="brand">${e.brand}</p>`:p}
        <h2 id="detail-title">${e.title}</h2>
        ${e.subtitle?l`<p class="subtitle">${e.subtitle}</p>`:p}
        <p class="prices">${se(e,i)} ${oe(e,i)}</p>
        ${r?l`<p class="unavailable">${i.localize("product.unavailable")}</p>`:p}
        ${this.detail?this.renderNutriScore(this.detail.nutri_score):p}
        ${r&&this.quantity<=0?p:l`<jumbo-quantity-stepper
                .sku=${e.sku}
                .label=${e.title}
                .quantity=${this.quantity}
                .spec=${e.quantity}
                .disabled=${r}
                .removeIcon=${!0}
                .i18n=${i}
              ></jumbo-quantity-stepper>`}
      </div>
    </div>`}renderNutriScore(e){return!e||!St.includes(e)?p:l`<div
      class="nutri-score"
      role="img"
      aria-label=${this.i18n.localize("detail.nutri_score",{score:e})}
    >
      ${St.map(i=>l`<span class="score-${i.toLowerCase()} ${i===e?"active":""}"
            >${i}</span
          >`)}
    </div>`}renderDetails(e){let{localize:i}=this.i18n,{contains:r,may_contain:o}=e.allergens,n=si.filter(({field:a})=>e[a]),c=r.length>0||o.length>0||e.ingredients.length>0||n.length;return l`<div class="details">
      ${r.length>0||o.length>0?l`<section class="allergens">
              <h3>${i("detail.allergens")}</h3>
              ${this.renderAllergens("contains",i("detail.contains"),r)}
              ${this.renderAllergens("may-contain",i("detail.may_contain"),o)}
            </section>`:p}
      ${e.ingredients.length>0?l`<section class="ingredients">
              <h3>${i("detail.ingredients")}</h3>
              <p>${e.ingredients.join(", ")}</p>
            </section>`:p}
      ${n.map(({field:a,label:m})=>l`<section class=${a.replace("_","-")}>
            <h3>${i(m)}</h3>
            <p>${e[a]}</p>
          </section>`)}
      ${c?p:l`<p class="no-details">${i("detail.no_details")}</p>`}
      <footer>
        ${e.ean?l`<span class="ean">${i("detail.barcode")}: ${e.ean}</span>`:p}
        ${e.link?.startsWith("https://")?l`<a class="button" href=${e.link} target="_blank" rel="noopener noreferrer"
                >${i("detail.view_on_jumbo")}</a
              >`:p}
      </footer>
    </div>`}renderAllergens(e,i,r){return r.length===0?p:l`<div class="allergen-group ${e}">
      <span class="allergen-label">${i}</span>
      <ul>
        ${r.map(o=>l`<li>${o}</li>`)}
      </ul>
    </div>`}onKeydown(e){e.key==="Escape"&&(e.stopPropagation(),this.close())}};T.styles=[k,v`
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
    `],d([u({attribute:!1})],T.prototype,"api",2),d([u()],T.prototype,"sku",2),d([u({attribute:!1})],T.prototype,"preview",2),d([u({type:Number})],T.prototype,"quantity",2),d([u({attribute:!1})],T.prototype,"i18n",2),d([b()],T.prototype,"detail",2),d([b()],T.prototype,"error",2),d([mt(".close")],T.prototype,"closeButton",2),T=d([_("jumbo-product-detail")],T);var oi=250,ni=2,S=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.submitted="";this.suggestions=[];this.activeIndex=-1;this.open=!1;this.loader=new O(()=>this.requestUpdate());this.suggestToken=0}disconnectedCallback(){super.disconnectedCallback(),this.cancelSuggestions()}render(){let{localize:e}=this.i18n,i=this.open&&this.suggestions.length>0;return l`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${x("search")}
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
            aria-activedescendant=${this.activeIndex>=0?`suggestion-${this.activeIndex}`:p}
            placeholder=${e("search.placeholder")}
            .value=${this.query}
            @input=${this.onInput}
            @keydown=${this.onKeydown}
            @focus=${this.onFocus}
            @blur=${this.onBlur}
          />
          ${this.query?l`<button
                  type="button"
                  class="clear"
                  aria-label=${e("search.clear")}
                  @click=${this.clear}
                >
                  ${x("close")}
                </button>`:p}
        </div>
        <ul
          id="suggestions"
          role="listbox"
          aria-label=${e("search.suggestions")}
          ?hidden=${!i}
        >
          ${this.suggestions.map((r,o)=>l`<li
                id="suggestion-${o}"
                role="option"
                aria-selected=${o===this.activeIndex?"true":"false"}
                @mousedown=${this.keepFocus}
                @click=${()=>this.search(r)}
              >
                ${x("search")}<span>${r}</span>
              </li>`)}
        </ul>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?M(e,i.error,()=>{this.loader.reload()}):this.submitted?i.loaded&&i.products.length===0?C({icon:"search",title:e("search.empty_title"),text:e("search.empty_text",{query:this.submitted})}):l`${i.loaded?l`<p class="count" role="status">
              ${e("search.results",{count:i.total})}
            </p>`:p}
      <jumbo-product-grid
        .state=${i}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${()=>{this.loader.loadMore()}}
      ></jumbo-product-grid>
      ${i.error?l`<p class="inline-error" role="alert">${e("error.unknown")}</p>`:p}`:C({icon:"search",title:e("search.start_title"),text:e("search.start_text")})}onSubmit(e){e.preventDefault(),this.search(this.suggestions[this.activeIndex]??this.query)}onInput(e){this.query=e.target.value,this.activeIndex=-1,this.cancelSuggestions();let i=this.query.trim();if(i.length<ni){this.suggestions=[];return}let r=this.suggestToken;this.timer=setTimeout(()=>{this.api.suggestions(i).then(o=>{r===this.suggestToken&&(this.suggestions=o,this.open=!0)},()=>{r===this.suggestToken&&(this.suggestions=[])})},oi)}onKeydown(e){let i=this.suggestions.length;if(e.key==="Escape"&&this.open)this.open=!1,this.activeIndex=-1,e.stopPropagation();else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&i>0){e.preventDefault(),this.open=!0;let r=e.key==="ArrowDown"?1:-1;this.activeIndex=(this.activeIndex+1+r+i+1)%(i+1)-1}}onFocus(){this.open=!0}onBlur(){this.open=!1,this.activeIndex=-1}keepFocus(e){e.preventDefault()}clear(){this.cancelSuggestions(),this.query="",this.submitted="",this.suggestions=[],this.activeIndex=-1,this.loader.reset(),this.renderRoot.querySelector("input")?.focus()}search(e){let i=e.trim();this.cancelSuggestions(),this.open=!1,this.activeIndex=-1,i&&(this.query=i,this.submitted=i,this.suggestions=[],this.loader.load((r,o)=>this.api.search(i,r,o)))}cancelSuggestions(){this.suggestToken++,clearTimeout(this.timer),this.timer=void 0}};S.styles=[k,v`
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
    `],d([u({attribute:!1})],S.prototype,"api",2),d([u({attribute:!1})],S.prototype,"quantities",2),d([u({attribute:!1})],S.prototype,"i18n",2),d([b()],S.prototype,"query",2),d([b()],S.prototype,"submitted",2),d([b()],S.prototype,"suggestions",2),d([b()],S.prototype,"activeIndex",2),d([b()],S.prototype,"open",2),S=d([_("jumbo-search-view")],S);var Pt=5e3,ai=6e4,Re=class{constructor(t){this.api=t;this.wanted=new Map;this.inFlight=new Set;this.listeners=new Set;this.errorListeners=new Set;this.connectToken=0;this.retryDelay=Pt}get snapshot(){return this.cached??=this.buildSnapshot(),this.cached}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}onChangeFailed(t){return this.errorListeners.add(t),()=>this.errorListeners.delete(t)}async connect(){let t=++this.connectToken;clearTimeout(this.retryTimer),this.disconnectSubscription();try{this.readyCleanup??=this.api.onConnectionReady(()=>{this.connect()});let e=await this.api.subscribeBasket(i=>{t===this.connectToken&&(this.basket=i,this.error=void 0,this.notify())});t===this.connectToken?(this.unsubscribe=e,this.retryDelay=Pt):this.release(e)}catch(e){if(t!==this.connectToken)return;this.error=A(e),this.error.kind==="unavailable"&&(this.retryTimer=setTimeout(()=>{this.connect()},this.retryDelay),this.retryDelay=Math.min(this.retryDelay*2,ai)),this.notify()}}disconnect(){this.connectToken++,clearTimeout(this.retryTimer),this.readyCleanup?.(),this.readyCleanup=void 0,this.disconnectSubscription()}quantityOf(t){return this.snapshot.quantities.get(t)??0}setQuantity(t,e){this.wanted.set(t,Math.max(e,0)),this.notify(),this.inFlight.has(t)||this.flush(t)}async flush(t){this.inFlight.add(t);try{for(;;){let e=this.wanted.get(t);if(e===void 0)return;let i;try{i=await this.api.setQuantity(t,e)}catch(r){this.wanted.delete(t),this.notify();let o=A(r);this.errorListeners.forEach(n=>n(o,t));return}if(this.basket=i,this.error=void 0,this.wanted.get(t)===e){this.wanted.delete(t),this.notify();return}this.notify()}}finally{this.inFlight.delete(t)}}disconnectSubscription(){let t=this.unsubscribe;this.unsubscribe=void 0,t&&this.release(t)}release(t){new Promise(e=>{e(t())}).catch(()=>{})}notify(){this.cached=void 0;let t=this.snapshot;this.listeners.forEach(e=>e(t))}buildSnapshot(){let t=new Map,e=[];for(let r of this.basket?.lines??[]){let o=this.wanted.get(r.sku)??r.quantity;o>0&&(t.set(r.sku,o),e.push(o===r.quantity?r:{...r,quantity:o}))}let i=0;for(let[r,o]of this.wanted)o>0&&!t.has(r)&&(t.set(r,o),i++);return{basket:this.basket,lines:e,quantities:t,lineCount:e.length+i,pending:this.wanted.size>0,error:this.error}}};var J=[{id:"search",icon:"search"},{id:"basket",icon:"basket"},{id:"earlier",icon:"earlier"},{id:"lists",icon:"lists"}],li=6e3,P=class extends g{constructor(){super(...arguments);this.tab="search";this.storeCleanup=[];this.setupToken=0;this.needsSetup=!0;this.retry=()=>{this.needsSetup=!0,this.requestUpdate()};this.closeProduct=()=>{this.detail=void 0;let e=this.detailOpener;this.detailOpener=void 0,this.updateComplete.then(()=>e?.focus())};this.dismissToast=()=>{clearTimeout(this.toastTimer),this.toast=void 0}}static getConfigElement(){return document.createElement("jumbo-card-editor")}static getStubConfig(){return{type:"custom:jumbo-card"}}setConfig(e){if(e.entry_id!==void 0&&typeof e.entry_id!="string")throw new Error("entry_id must be a string");this.config?.entry_id!==e.entry_id&&(this.needsSetup=!0),this.config=e}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6,min_rows:6}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&(this.needsSetup=!0,this.requestUpdate())}disconnectedCallback(){super.disconnectedCallback(),this.setupToken++,this.teardownStore(),clearTimeout(this.toastTimer)}willUpdate(){this.needsSetup&&this.hass&&this.config&&(this.needsSetup=!1,this.setup())}get i18n(){let e=je(this.hass);return this.i18nCache?.language!==e&&(this.i18nCache={language:e,localize:te(e)}),this.i18nCache}render(){if(!this.hass||!this.config)return l``;let e=this.i18n,i=this.setupError??this.snapshot?.error;return l`<ha-card>
      ${i?M(e.localize,i,this.retry):this.renderApp(e)}
      ${this.toast?l`<div class="toast" role="alert">
              <span>${this.toast}</span>
              <button
                type="button"
                aria-label=${e.localize("error.dismiss")}
                @click=${this.dismissToast}
              >
                ${x("close")}
              </button>
            </div>`:p}
    </ha-card>`}renderApp(e){let{api:i,snapshot:r}=this,o=r?.quantities??new Map,n=r?.lineCount??0,c=this.detail;return l`<div
        class="tabs"
        role="tablist"
        ?hidden=${c!==void 0}
        aria-label=${e.localize("card.name")}
        @keydown=${this.onTabKeydown}
      >
        ${J.map(a=>{let m=a.id===this.tab;return l`<button
            type="button"
            role="tab"
            id="tab-${a.id}"
            class="tab"
            aria-selected=${m?"true":"false"}
            aria-controls="panel-${a.id}"
            tabindex=${m?0:-1}
            @click=${()=>this.selectTab(a.id)}
          >
            <span class="tab-icon ${a.id==="basket"&&n>0?"has-badge":""}">
              ${x(a.icon)}
              ${a.id==="basket"&&n>0?l`<span class="badge" aria-hidden="true"
                      >${n>99?"99+":n}</span
                    >`:p}
            </span>
            <span class="tab-label">${e.localize(`tab.${a.id}`)}</span>
            ${a.id==="basket"&&n>0?l`<span class="sr-only">${e.localize("tab.basket_count",{count:n})}</span>`:p}
          </button>`})}
      </div>
      <div
        class="content"
        ?hidden=${c!==void 0}
        @jumbo-set-quantity=${this.onSetQuantity}
        @jumbo-open-product=${this.onOpenProduct}
      >
        ${i&&r?l`<div
                  id="panel-search"
                  role="tabpanel"
                  aria-labelledby="tab-search"
                  ?hidden=${this.tab!=="search"}
                >
                  <jumbo-search-view
                    .api=${i}
                    .quantities=${o}
                    .i18n=${e}
                  ></jumbo-search-view>
                </div>
                <div
                  id="panel-basket"
                  role="tabpanel"
                  aria-labelledby="tab-basket"
                  ?hidden=${this.tab!=="basket"}
                >
                  <jumbo-basket-view .snapshot=${r} .i18n=${e}></jumbo-basket-view>
                </div>
                <div
                  id="panel-earlier"
                  role="tabpanel"
                  aria-labelledby="tab-earlier"
                  ?hidden=${this.tab!=="earlier"}
                >
                  <jumbo-earlier-view
                    .api=${i}
                    .quantities=${o}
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
                    .api=${i}
                    .quantities=${o}
                    .i18n=${e}
                    .active=${this.tab==="lists"}
                  ></jumbo-lists-view>
                </div>`:l`<div class="starting" aria-busy="true">
                <div class="skeleton bar"></div>
                <div class="skeleton block"></div>
              </div>`}
      </div>
      ${i&&c?l`<div
              class="content"
              @jumbo-set-quantity=${this.onSetQuantity}
              @jumbo-close-product=${this.closeProduct}
            >
              <jumbo-product-detail
                .api=${i}
                .sku=${c.sku}
                .preview=${c.product}
                .quantity=${o.get(c.sku)??0}
                .i18n=${e}
              ></jumbo-product-detail>
            </div>`:p}`}async setup(){let e=++this.setupToken,i=this.hass,r=this.config;if(!i||!r)return;this.teardownStore(),this.setupError=void 0,this.api=void 0,this.snapshot=void 0,this.detail=void 0;let o;try{o=r.entry_id||await ft(i)}catch(a){e===this.setupToken&&(this.setupError=A(a));return}if(e!==this.setupToken)return;let n=new Pe(()=>{if(!this.hass)throw new j("unavailable");return this.hass},o),c=new Re(n);this.storeCleanup=[c.subscribe(a=>{this.snapshot=a}),c.onChangeFailed(a=>this.showToast(a))],this.store=c,this.api=n,this.snapshot=c.snapshot,await c.connect()}teardownStore(){this.storeCleanup.forEach(e=>e()),this.storeCleanup=[],this.store?.disconnect(),this.store=void 0}onSetQuantity(e){this.store?.setQuantity(e.detail.sku,e.detail.quantity)}onOpenProduct(e){let[i]=e.composedPath();this.detailOpener=i instanceof HTMLElement?i:void 0,this.detail=e.detail}showToast(e){let{localize:i}=this.i18n,r=e.kind==="unknown"?"":` ${be(i,e)}`;this.toast=`${i("error.change_failed")}${r}`,clearTimeout(this.toastTimer),this.toastTimer=setTimeout(this.dismissToast,li)}selectTab(e){this.tab=e}onTabKeydown(e){let i=J.findIndex(n=>n.id===this.tab),r;if(e.key==="ArrowRight")r=(i+1)%J.length;else if(e.key==="ArrowLeft")r=(i-1+J.length)%J.length;else if(e.key==="Home")r=0;else if(e.key==="End")r=J.length-1;else return;e.preventDefault();let o=J[r];o&&(this.tab=o.id,this.updateComplete.then(()=>this.renderRoot.querySelector(`#tab-${o.id}`)?.focus()))}};P.styles=[k,v`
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
    `],d([u({attribute:!1})],P.prototype,"hass",2),d([b()],P.prototype,"config",2),d([b()],P.prototype,"tab",2),d([b()],P.prototype,"api",2),d([b()],P.prototype,"snapshot",2),d([b()],P.prototype,"setupError",2),d([b()],P.prototype,"toast",2),d([b()],P.prototype,"detail",2),P=d([_("jumbo-card")],P);var di=te(document.documentElement.lang||navigator.language);window.customCards??=[];window.customCards.some(s=>s.type==="jumbo-card")||window.customCards.push({type:"jumbo-card",name:"Jumbo",description:di("card.description"),preview:!1,documentationURL:"https://github.com/erwindouna/ha-jumbo"});
