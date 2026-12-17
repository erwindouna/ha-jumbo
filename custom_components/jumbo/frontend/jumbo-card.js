var Ee=Object.defineProperty;var Se=Object.getOwnPropertyDescriptor;var d=(s,t,e,i)=>{for(var r=i>1?void 0:i?Se(t,e):t,o=s.length-1,n;o>=0;o--)(n=s[o])&&(r=(i?n(t,e,r):n(r))||r);return i&&r&&Ee(t,e,r),r};var ut=globalThis,ht=ut.ShadowRoot&&(ut.ShadyCSS===void 0||ut.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ct=Symbol(),Qt=new WeakMap,it=class{constructor(t,e,i){if(this._$cssResult$=!0,i!==Ct)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(ht&&t===void 0){let i=e!==void 0&&e.length===1;i&&(t=Qt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),i&&Qt.set(e,t))}return t}toString(){return this.cssText}},Wt=s=>new it(typeof s=="string"?s:s+"",void 0,Ct),y=(s,...t)=>{let e=s.length===1?s[0]:t.reduce((i,r,o)=>i+(n=>{if(n._$cssResult$===!0)return n.cssText;if(typeof n=="number")return n;throw Error("Value passed to 'css' function must be a 'css' function result: "+n+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(r)+s[o+1],s[0]);return new it(e,s,Ct)},Gt=(s,t)=>{if(ht)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let i=document.createElement("style"),r=ut.litNonce;r!==void 0&&i.setAttribute("nonce",r),i.textContent=e.cssText,s.appendChild(i)}},jt=ht?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(let i of t.cssRules)e+=i.cssText;return Wt(e)})(s):s;var{is:Te,defineProperty:Le,getOwnPropertyDescriptor:Pe,getOwnPropertyNames:Me,getOwnPropertySymbols:Ce,getPrototypeOf:je}=Object,mt=globalThis,Yt=mt.trustedTypes,He=Yt?Yt.emptyScript:"",Re=mt.reactiveElementPolyfillSupport,rt=(s,t)=>s,st={toAttribute(s,t){switch(t){case Boolean:s=s?He:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},ft=(s,t)=>!Te(s,t),Xt={attribute:!0,type:String,converter:st,reflect:!1,useDefault:!1,hasChanged:ft};Symbol.metadata??=Symbol("metadata"),mt.litPropertyMetadata??=new WeakMap;var j=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=Xt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let i=Symbol(),r=this.getPropertyDescriptor(t,i,e);r!==void 0&&Le(this.prototype,t,r)}}static getPropertyDescriptor(t,e,i){let{get:r,set:o}=Pe(this.prototype,t)??{get(){return this[e]},set(n){this[e]=n}};return{get:r,set(n){let c=r?.call(this);o?.call(this,n),this.requestUpdate(t,c,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??Xt}static _$Ei(){if(this.hasOwnProperty(rt("elementProperties")))return;let t=je(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(rt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(rt("properties"))){let e=this.properties,i=[...Me(e),...Ce(e)];for(let r of i)this.createProperty(r,e[r])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[i,r]of e)this.elementProperties.set(i,r)}this._$Eh=new Map;for(let[e,i]of this.elementProperties){let r=this._$Eu(e,i);r!==void 0&&this._$Eh.set(r,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let i=new Set(t.flat(1/0).reverse());for(let r of i)e.unshift(jt(r))}else t!==void 0&&e.push(jt(t));return e}static _$Eu(t,e){let i=e.attribute;return i===!1?void 0:typeof i=="string"?i:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let i of e.keys())this.hasOwnProperty(i)&&(t.set(i,this[i]),delete this[i]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Gt(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,i){this._$AK(t,i)}_$ET(t,e){let i=this.constructor.elementProperties.get(t),r=this.constructor._$Eu(t,i);if(r!==void 0&&i.reflect===!0){let o=(i.converter?.toAttribute!==void 0?i.converter:st).toAttribute(e,i.type);this._$Em=t,o==null?this.removeAttribute(r):this.setAttribute(r,o),this._$Em=null}}_$AK(t,e){let i=this.constructor,r=i._$Eh.get(t);if(r!==void 0&&this._$Em!==r){let o=i.getPropertyOptions(r),n=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:st;this._$Em=r;let c=n.fromAttribute(e,o.type);this[r]=c??this._$Ej?.get(r)??c,this._$Em=null}}requestUpdate(t,e,i,r=!1,o){if(t!==void 0){let n=this.constructor;if(r===!1&&(o=this[t]),i??=n.getPropertyOptions(t),!((i.hasChanged??ft)(o,e)||i.useDefault&&i.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(n._$Eu(t,i))))return;this.C(t,e,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:i,reflect:r,wrapped:o},n){i&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,n??e??this[t]),o!==!0||n!==void 0)||(this._$AL.has(t)||(this.hasUpdated||i||(e=void 0),this._$AL.set(t,e)),r===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[r,o]of this._$Ep)this[r]=o;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[r,o]of i){let{wrapped:n}=o,c=this[r];n!==!0||this._$AL.has(r)||c===void 0||this.C(r,void 0,o,c)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(e)):this._$EM()}catch(i){throw t=!1,this._$EM(),i}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};j.elementStyles=[],j.shadowRootOptions={mode:"open"},j[rt("elementProperties")]=new Map,j[rt("finalized")]=new Map,Re?.({ReactiveElement:j}),(mt.reactiveElementVersions??=[]).push("2.1.2");var Rt=globalThis,Jt=s=>s,gt=Rt.trustedTypes,te=gt?gt.createPolicy("lit-html",{createHTML:s=>s}):void 0,qt="$lit$",H=`lit$${Math.random().toFixed(9).slice(2)}$`,It="?"+H,qe=`<${It}>`,F=document,nt=()=>F.createComment(""),at=s=>s===null||typeof s!="object"&&typeof s!="function",Nt=Array.isArray,ne=s=>Nt(s)||typeof s?.[Symbol.iterator]=="function",Ht=`[ 	
\f\r]`,ot=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ee=/-->/g,ie=/>/g,D=RegExp(`>|${Ht}(?:([^\\s"'>=/]+)(${Ht}*=${Ht}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),re=/'/g,se=/"/g,ae=/^(?:script|style|textarea|title)$/i,zt=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),l=zt(1),di=zt(2),pi=zt(3),R=Symbol.for("lit-noChange"),p=Symbol.for("lit-nothing"),oe=new WeakMap,V=F.createTreeWalker(F,129);function le(s,t){if(!Nt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return te!==void 0?te.createHTML(t):t}var ce=(s,t)=>{let e=s.length-1,i=[],r,o=t===2?"<svg>":t===3?"<math>":"",n=ot;for(let c=0;c<e;c++){let a=s[c],m,v,u=-1,b=0;for(;b<a.length&&(n.lastIndex=b,v=n.exec(a),v!==null);)b=n.lastIndex,n===ot?v[1]==="!--"?n=ee:v[1]!==void 0?n=ie:v[2]!==void 0?(ae.test(v[2])&&(r=RegExp("</"+v[2],"g")),n=D):v[3]!==void 0&&(n=D):n===D?v[0]===">"?(n=r??ot,u=-1):v[1]===void 0?u=-2:(u=n.lastIndex-v[2].length,m=v[1],n=v[3]===void 0?D:v[3]==='"'?se:re):n===se||n===re?n=D:n===ee||n===ie?n=ot:(n=D,r=void 0);let f=n===D&&s[c+1].startsWith("/>")?" ":"";o+=n===ot?a+qe:u>=0?(i.push(m),a.slice(0,u)+qt+a.slice(u)+H+f):a+H+(u===-2?c:f)}return[le(s,o+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]},lt=class s{constructor({strings:t,_$litType$:e},i){let r;this.parts=[];let o=0,n=0,c=t.length-1,a=this.parts,[m,v]=ce(t,e);if(this.el=s.createElement(m,i),V.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(r=V.nextNode())!==null&&a.length<c;){if(r.nodeType===1){if(r.hasAttributes())for(let u of r.getAttributeNames())if(u.endsWith(qt)){let b=v[n++],f=r.getAttribute(u).split(H),k=/([.?@])?(.*)/.exec(b);a.push({type:1,index:o,name:k[2],strings:f,ctor:k[1]==="."?yt:k[1]==="?"?vt:k[1]==="@"?xt:Z}),r.removeAttribute(u)}else u.startsWith(H)&&(a.push({type:6,index:o}),r.removeAttribute(u));if(ae.test(r.tagName)){let u=r.textContent.split(H),b=u.length-1;if(b>0){r.textContent=gt?gt.emptyScript:"";for(let f=0;f<b;f++)r.append(u[f],nt()),V.nextNode(),a.push({type:2,index:++o});r.append(u[b],nt())}}}else if(r.nodeType===8)if(r.data===It)a.push({type:2,index:o});else{let u=-1;for(;(u=r.data.indexOf(H,u+1))!==-1;)a.push({type:7,index:o}),u+=H.length-1}o++}}static createElement(t,e){let i=F.createElement("template");return i.innerHTML=t,i}};function K(s,t,e=s,i){if(t===R)return t;let r=i!==void 0?e._$Co?.[i]:e._$Cl,o=at(t)?void 0:t._$litDirective$;return r?.constructor!==o&&(r?._$AO?.(!1),o===void 0?r=void 0:(r=new o(s),r._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=r:e._$Cl=r),r!==void 0&&(t=K(s,r._$AS(s,t.values),r,i)),t}var bt=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:i}=this._$AD,r=(t?.creationScope??F).importNode(e,!0);V.currentNode=r;let o=V.nextNode(),n=0,c=0,a=i[0];for(;a!==void 0;){if(n===a.index){let m;a.type===2?m=new X(o,o.nextSibling,this,t):a.type===1?m=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(m=new $t(o,this,t)),this._$AV.push(m),a=i[++c]}n!==a?.index&&(o=V.nextNode(),n++)}return V.currentNode=F,r}p(t){let e=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(t,i,e),e+=i.strings.length-2):i._$AI(t[e])),e++}},X=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,r){this.type=2,this._$AH=p,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=r,this._$Cv=r?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=K(this,t,e),at(t)?t===p||t==null||t===""?(this._$AH!==p&&this._$AR(),this._$AH=p):t!==this._$AH&&t!==R&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ne(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==p&&at(this._$AH)?this._$AA.nextSibling.data=t:this.T(F.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:i}=t,r=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=lt.createElement(le(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===r)this._$AH.p(e);else{let o=new bt(r,this),n=o.u(this.options);o.p(e),this.T(n),this._$AH=o}}_$AC(t){let e=oe.get(t.strings);return e===void 0&&oe.set(t.strings,e=new lt(t)),e}k(t){Nt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,i,r=0;for(let o of t)r===e.length?e.push(i=new s(this.O(nt()),this.O(nt()),this,this.options)):i=e[r],i._$AI(o),r++;r<e.length&&(this._$AR(i&&i._$AB.nextSibling,r),e.length=r)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let i=Jt(t).nextSibling;Jt(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},Z=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,i,r,o){this.type=1,this._$AH=p,this._$AN=void 0,this.element=t,this.name=e,this._$AM=r,this.options=o,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=p}_$AI(t,e=this,i,r){let o=this.strings,n=!1;if(o===void 0)t=K(this,t,e,0),n=!at(t)||t!==this._$AH&&t!==R,n&&(this._$AH=t);else{let c=t,a,m;for(t=o[0],a=0;a<o.length-1;a++)m=K(this,c[i+a],e,a),m===R&&(m=this._$AH[a]),n||=!at(m)||m!==this._$AH[a],m===p?t=p:t!==p&&(t+=(m??"")+o[a+1]),this._$AH[a]=m}n&&!r&&this.j(t)}j(t){t===p?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},yt=class extends Z{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===p?void 0:t}},vt=class extends Z{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==p)}},xt=class extends Z{constructor(t,e,i,r,o){super(t,e,i,r,o),this.type=5}_$AI(t,e=this){if((t=K(this,t,e,0)??p)===R)return;let i=this._$AH,r=t===p&&i!==p||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,o=t!==p&&(i===p||r);r&&this.element.removeEventListener(this.name,this,i),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},$t=class{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){K(this,t)}},de={M:qt,P:H,A:It,C:1,L:ce,R:bt,D:ne,V:K,I:X,H:Z,N:vt,U:xt,B:yt,F:$t},Ie=Rt.litHtmlPolyfillSupport;Ie?.(lt,X),(Rt.litHtmlVersions??=[]).push("3.3.3");var pe=(s,t,e)=>{let i=e?.renderBefore??t,r=i._$litPart$;if(r===void 0){let o=e?.renderBefore??null;i._$litPart$=r=new X(t.insertBefore(nt(),o),o,void 0,e??{})}return r._$AI(s),r};var Ut=globalThis,g=class extends j{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=pe(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return R}};g._$litElement$=!0,g.finalized=!0,Ut.litElementHydrateSupport?.({LitElement:g});var Ne=Ut.litElementPolyfillSupport;Ne?.({LitElement:g});(Ut.litElementVersions??=[]).push("4.2.2");var _=s=>(t,e)=>{e!==void 0?e.addInitializer(()=>{customElements.define(s,t)}):customElements.define(s,t)};var ze={attribute:!0,type:String,converter:st,reflect:!1,hasChanged:ft},Ue=(s=ze,t,e)=>{let{kind:i,metadata:r}=e,o=globalThis.litPropertyMetadata.get(r);if(o===void 0&&globalThis.litPropertyMetadata.set(r,o=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),o.set(e.name,s),i==="accessor"){let{name:n}=e;return{set(c){let a=t.get.call(this);t.set.call(this,c),this.requestUpdate(n,a,s,!0,c)},init(c){return c!==void 0&&this.C(n,void 0,s,c),c}}}if(i==="setter"){let{name:n}=e;return function(c){let a=this[n];t.call(this,c),this.requestUpdate(n,a,s,!0,c)}}throw Error("Unsupported decorator location: "+i)};function h(s){return(t,e)=>typeof e=="object"?Ue(s,t,e):((i,r,o)=>{let n=r.hasOwnProperty(o);return r.constructor.createProperty(o,i),n?Object.getOwnPropertyDescriptor(r,o):void 0})(s,t,e)}function x(s){return h({...s,state:!0,attribute:!1})}var Ot="jumbo";var P=class extends Error{constructor(e,i){super(i??e);this.kind=e;this.detail=i;this.name="JumboError"}},Oe={not_found:"not_found",auth_failed:"auth_failed",unavailable:"unavailable",invalid:"invalid",unknown_command:"not_set_up"};function A(s){if(s instanceof P)return s;if(typeof s=="object"&&s!==null){let{code:t,message:e}=s,i=typeof e=="string"?e:void 0;return typeof t=="string"?new P(Oe[t]??"unknown",i):new P("unknown",i)}return new P("unknown",typeof s=="string"?s:void 0)}async function ue(s){let t;try{t=await s.connection.sendMessagePromise({type:"config_entries/get",domain:Ot})}catch(r){throw A(r)}let[e,...i]=t;if(e===void 0)throw new P("not_set_up");if(i.length>0)throw new P("multiple_entries");if(e.state!=="loaded")throw new P("not_loaded");return e.entry_id}var kt=class{constructor(t,e){this.getHass=t;this.entryId=e}search(t,e=0,i=24){return this.send("jumbo/search",{query:t,offset:e,limit:i})}async suggestions(t){return(await this.send("jumbo/suggestions",{query:t})).suggestions}setQuantity(t,e){return this.send("jumbo/basket/set_quantity",{sku:t,quantity:e})}earlierBought(t=0,e=24){return this.send("jumbo/earlier_bought",{offset:t,limit:e})}async lists(){return(await this.send("jumbo/lists",{})).lists}list(t,e=0,i=24){return this.send("jumbo/list",{list_id:t,offset:e,limit:i})}async subscribeBasket(t){try{return await this.getHass().connection.subscribeMessage(t,{type:"jumbo/basket/subscribe",entry_id:this.entryId},{resubscribe:!1})}catch(e){throw A(e)}}onConnectionReady(t){let e=this.getHass().connection;return e.addEventListener("ready",t),()=>e.removeEventListener("ready",t)}async send(t,e){try{return await this.getHass().connection.sendMessagePromise({type:t,entry_id:this.entryId,...e})}catch(i){throw A(i)}}};var he={"card.name":"Jumbo","card.description":"Search products and manage your Jumbo basket.","tab.search":"Search","tab.basket":"Basket","tab.earlier":"Previously bought","tab.lists":"Lists","tab.basket_count":"{count} in basket","search.label":"Search products","search.placeholder":"What are you looking for?","search.submit":"Search","search.clear":"Clear search","search.suggestions":"Suggestions","search.start_title":"Find your groceries","search.start_text":"Search for a product to add it to your basket.","search.empty_title":"Nothing found","search.empty_text":'No products match "{query}".',"search.results":"{count} results","products.load_more":"Load more","products.loading":"Loading…","products.shown":"{shown} of {total}","product.add":"Add {title} to basket","product.increase":"One more of {title}","product.decrease":"One less of {title}","product.remove":"Remove {title} from basket","product.quantity":"Quantity of {title}: {quantity}","product.unavailable":"Unavailable","product.promo":"Offer","product.unknown":"Unknown product","product.old_price":"Was {price}","product.price_now":"Now {price}","basket.empty_title":"Your basket is empty","basket.empty_text":"Add products from Search, Previously bought or your lists.","basket.lines":"Products in your basket","basket.item_total":"Products","basket.discount":"Discount","basket.total":"Total","basket.minimum_title":"Home delivery","basket.minimum_reached":"Minimum order amount of {amount} reached","basket.minimum_remaining":"{remaining} more for the minimum of {amount}","basket.updating":"Updating…","earlier.empty_title":"Nothing bought yet","earlier.empty_text":"Products you bought before show up here.","lists.empty_title":"No lists","lists.empty_text":"Lists you make in the Jumbo app show up here.","lists.back":"All lists","lists.count":"{count} products","lists.list_empty_title":"This list is empty","lists.list_empty_text":"Add products to this list in the Jumbo app.","error.title":"Something went wrong","error.retry":"Try again","error.dismiss":"Dismiss","error.not_set_up_title":"Jumbo is not set up","error.not_set_up":"Add the Jumbo integration in Settings > Devices & services first.","error.not_loaded_title":"Jumbo is not loaded","error.not_loaded":"The Jumbo integration is not loaded. Check it in Settings > Devices & services.","error.multiple_entries_title":"Choose an account","error.multiple_entries":"There is more than one Jumbo account. Pick one in the card settings.","error.not_found":"The Jumbo account of this card no longer exists. Pick one in the card settings.","error.auth_failed":"Jumbo needs you to log in again. Open the integration to reauthenticate.","error.unavailable":"Jumbo cannot be reached right now.","error.invalid":"Jumbo refused the request.","error.unknown":"An unexpected error occurred.","error.change_failed":"The basket could not be changed.","editor.entry":"Jumbo account","editor.entry_helper":"Leave empty to use the only Jumbo account."},Be={"card.name":"Jumbo","card.description":"Zoek producten en beheer je Jumbo-winkelmandje.","tab.search":"Zoeken","tab.basket":"Mandje","tab.earlier":"Eerder gekocht","tab.lists":"Lijstjes","tab.basket_count":"{count} in mandje","search.label":"Producten zoeken","search.placeholder":"Waar ben je naar op zoek?","search.submit":"Zoeken","search.clear":"Zoekopdracht wissen","search.suggestions":"Suggesties","search.start_title":"Vind je boodschappen","search.start_text":"Zoek een product om het aan je mandje toe te voegen.","search.empty_title":"Niets gevonden","search.empty_text":'Geen producten gevonden voor "{query}".',"search.results":"{count} resultaten","products.load_more":"Meer laden","products.loading":"Laden…","products.shown":"{shown} van {total}","product.add":"{title} aan mandje toevoegen","product.increase":"Eén {title} erbij","product.decrease":"Eén {title} minder","product.remove":"{title} uit mandje verwijderen","product.quantity":"Aantal {title}: {quantity}","product.unavailable":"Niet beschikbaar","product.promo":"Aanbieding","product.unknown":"Onbekend product","product.old_price":"Was {price}","product.price_now":"Nu {price}","basket.empty_title":"Je mandje is leeg","basket.empty_text":"Voeg producten toe via Zoeken, Eerder gekocht of je lijstjes.","basket.lines":"Producten in je mandje","basket.item_total":"Producten","basket.discount":"Korting","basket.total":"Totaal","basket.minimum_title":"Thuisbezorging","basket.minimum_reached":"Minimaal bestelbedrag van {amount} bereikt","basket.minimum_remaining":"Nog {remaining} tot het minimum van {amount}","basket.updating":"Bijwerken…","earlier.empty_title":"Nog niets gekocht","earlier.empty_text":"Producten die je eerder kocht, verschijnen hier.","lists.empty_title":"Geen lijstjes","lists.empty_text":"Lijstjes die je in de Jumbo-app maakt, verschijnen hier.","lists.back":"Alle lijstjes","lists.count":"{count} producten","lists.list_empty_title":"Dit lijstje is leeg","lists.list_empty_text":"Voeg in de Jumbo-app producten toe aan dit lijstje.","error.title":"Er ging iets mis","error.retry":"Opnieuw proberen","error.dismiss":"Sluiten","error.not_set_up_title":"Jumbo is niet ingesteld","error.not_set_up":"Voeg eerst de Jumbo-integratie toe via Instellingen > Apparaten & diensten.","error.not_loaded_title":"Jumbo is niet geladen","error.not_loaded":"De Jumbo-integratie is niet geladen. Controleer deze via Instellingen > Apparaten & diensten.","error.multiple_entries_title":"Kies een account","error.multiple_entries":"Er is meer dan één Jumbo-account. Kies er een in de instellingen van de kaart.","error.not_found":"Het Jumbo-account van deze kaart bestaat niet meer. Kies er een in de instellingen van de kaart.","error.auth_failed":"Je moet opnieuw inloggen bij Jumbo. Open de integratie om dat te doen.","error.unavailable":"Jumbo is nu niet bereikbaar.","error.invalid":"Jumbo heeft het verzoek geweigerd.","error.unknown":"Er is een onverwachte fout opgetreden.","error.change_failed":"Het mandje kon niet worden aangepast.","editor.entry":"Jumbo-account","editor.entry_helper":"Laat leeg om het enige Jumbo-account te gebruiken."},De={en:he,nl:Be};function wt(s){return s?.locale?.language??s?.language??"en"}function J(s){let t=s.toLowerCase().split(/[-_]/)[0]??"en",e=De[t]??he;return(i,r)=>{let o=e[i];return r?o.replace(/\{(\w+)\}/g,(n,c)=>c in r?String(r[c]):n):o}}var Q=class extends g{setConfig(t){this.config=t}render(){if(!this.hass||!this.config)return l``;let t=J(wt(this.hass));return l`<ha-selector
      .hass=${this.hass}
      .selector=${{config_entry:{integration:Ot}}}
      .value=${this.config.entry_id}
      .label=${t("editor.entry")}
      .helper=${t("editor.entry_helper")}
      .required=${!1}
      @value-changed=${this.onValueChanged}
    ></ha-selector>`}onValueChanged(t){if(t.stopPropagation(),!this.config)return;let e={...this.config};delete e.entry_id,t.detail.value&&(e.entry_id=t.detail.value),this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:e},bubbles:!0,composed:!0}))}};Q.styles=y`
    ha-selector {
      display: block;
    }
  `,d([h({attribute:!1})],Q.prototype,"hass",2),d([x()],Q.prototype,"config",2),Q=d([_("jumbo-card-editor")],Q);var me={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},fe=s=>(...t)=>({_$litDirective$:s,values:t}),At=class{constructor(t){}get _$AU(){return this._$AM._$AU}_$AT(t,e,i){this._$Ct=t,this._$AM=e,this._$Ci=i}_$AS(t,e){return this.update(t,e)}update(t,e){return this.render(...e)}};var{I:Ve}=de,ge=s=>s;var be=()=>document.createComment(""),tt=(s,t,e)=>{let i=s._$AA.parentNode,r=t===void 0?s._$AB:t._$AA;if(e===void 0){let o=i.insertBefore(be(),r),n=i.insertBefore(be(),r);e=new Ve(o,n,s,s.options)}else{let o=e._$AB.nextSibling,n=e._$AM,c=n!==s;if(c){let a;e._$AQ?.(s),e._$AM=s,e._$AP!==void 0&&(a=s._$AU)!==n._$AU&&e._$AP(a)}if(o!==r||c){let a=e._$AA;for(;a!==o;){let m=ge(a).nextSibling;ge(i).insertBefore(a,r),a=m}}}return e},N=(s,t,e=s)=>(s._$AI(t,e),s),Fe={},ye=(s,t=Fe)=>s._$AH=t,ve=s=>s._$AH,Et=s=>{s._$AR(),s._$AA.remove()};var xe=(s,t,e)=>{let i=new Map;for(let r=t;r<=e;r++)i.set(s[r],r);return i},St=fe(class extends At{constructor(s){if(super(s),s.type!==me.CHILD)throw Error("repeat() can only be used in text expressions")}dt(s,t,e){let i;e===void 0?e=t:t!==void 0&&(i=t);let r=[],o=[],n=0;for(let c of s)r[n]=i?i(c,n):n,o[n]=e(c,n),n++;return{values:o,keys:r}}render(s,t,e){return this.dt(s,t,e).values}update(s,[t,e,i]){let r=ve(s),{values:o,keys:n}=this.dt(t,e,i);if(!Array.isArray(r))return this.ut=n,o;let c=this.ut??=[],a=[],m,v,u=0,b=r.length-1,f=0,k=o.length-1;for(;u<=b&&f<=k;)if(r[u]===null)u++;else if(r[b]===null)b--;else if(c[u]===n[f])a[f]=N(r[u],o[f]),u++,f++;else if(c[b]===n[k])a[k]=N(r[b],o[k]),b--,k--;else if(c[u]===n[k])a[k]=N(r[u],o[k]),tt(s,a[k+1],r[u]),u++,k--;else if(c[b]===n[f])a[f]=N(r[b],o[f]),tt(s,r[u],r[b]),b--,f++;else if(m===void 0&&(m=xe(n,f,k),v=xe(c,u,b)),m.has(c[u]))if(m.has(c[b])){let C=v.get(n[f]),Mt=C!==void 0?r[C]:null;if(Mt===null){let Zt=tt(s,r[u]);N(Zt,o[f]),a[f]=Zt}else a[f]=N(Mt,o[f]),tt(s,r[u],Mt),r[C]=null;f++}else Et(r[b]),b--;else Et(r[u]),u++;for(;f<=k;){let C=tt(s,a[k+1]);N(C,o[f]),a[f++]=C}for(;u<=b;){let C=r[u++];C!==null&&Et(C)}return this.ut=n,ye(s,a),R}});var $e=new Map;function Ke(s,t){let e=`${s}|${t}`,i=$e.get(e);if(!i){try{i=new Intl.NumberFormat(s,{style:"currency",currency:t})}catch{i=new Intl.NumberFormat("en",{style:"currency",currency:"EUR"})}$e.set(e,i)}return i}function et(s,t,e="EUR"){return Ke(t,e).format(s)}function ct(s,t){return et(s/100,t)}function W(s){if(s==null||s.trim()==="")return;let t=Number(s);return Number.isFinite(t)?t:void 0}function Bt(s,t){try{return new Intl.NumberFormat(t,{maximumFractionDigits:3}).format(s)}catch{return String(s)}}var Ze={plus:"M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",minus:"M19,13H5V11H19V13Z",remove:"M9,3V4H4V6H5V19A2,2 0 0,0 7,21H17A2,2 0 0,0 19,19V6H20V4H15V3H9M7,6H17V19H7V6M9,8V17H11V8H9M13,8V17H15V8H13Z",search:"M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",close:"M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",basket:"M17,18A2,2 0 0,1 19,20A2,2 0 0,1 17,22C15.89,22 15,21.1 15,20C15,18.89 15.89,18 17,18M1,2H4.27L5.21,4H20A1,1 0 0,1 21,5C21,5.17 20.95,5.34 20.88,5.5L17.3,11.97C16.96,12.58 16.3,13 15.55,13H8.1L7.2,14.63L7.17,14.75A0.25,0.25 0 0,0 7.42,15H19V17H7C5.89,17 5,16.1 5,15C5,14.65 5.09,14.32 5.24,14.04L6.6,11.59L3,4H1V2M7,18A2,2 0 0,1 9,20A2,2 0 0,1 7,22C5.89,22 5,21.1 5,20C5,18.89 5.89,18 7,18M16,11L18.78,6H6.14L8.5,11H16Z",earlier:"M13.5,8H12V13L16.28,15.54L17,14.33L13.5,12.25V8M13,3A9,9 0 0,0 4,12H1L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3",lists:"M7,5H21V7H7V5M7,13V11H21V13H7M4,4.5A1.5,1.5 0 0,1 5.5,6A1.5,1.5 0 0,1 4,7.5A1.5,1.5 0 0,1 2.5,6A1.5,1.5 0 0,1 4,4.5M4,10.5A1.5,1.5 0 0,1 5.5,12A1.5,1.5 0 0,1 4,13.5A1.5,1.5 0 0,1 2.5,12A1.5,1.5 0 0,1 4,10.5M7,19V17H21V19H7M4,16.5A1.5,1.5 0 0,1 5.5,18A1.5,1.5 0 0,1 4,19.5A1.5,1.5 0 0,1 2.5,18A1.5,1.5 0 0,1 4,16.5Z",chevron:"M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",back:"M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",alert:"M11,15H13V17H11V15M11,7H13V13H11V7M12,2C6.47,2 2,6.5 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2M12,20A8,8 0 0,1 4,12A8,8 0 0,1 12,4A8,8 0 0,1 20,12A8,8 0 0,1 12,20Z",image:"M19,19H5V5H19M19,3H5A2,2 0 0,0 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5A2,2 0 0,0 19,3M13.96,12.29L11.21,15.83L9.25,13.47L6.5,17H17.5L13.96,12.29Z",check:"M12 2C6.5 2 2 6.5 2 12S6.5 22 12 22 22 17.5 22 12 17.5 2 12 2M10 17L5 12L6.41 10.59L10 14.17L17.59 6.58L19 8L10 17Z"},$=s=>l`<svg class="icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
    <path d=${Ze[s]}></path>
  </svg>`;var w=y`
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
`;function Dt(s){return s.promo_price!==null&&s.price!==null&&s.promo_price<s.price}function Tt(s,{localize:t,language:e}){let i=s.promo_price??s.price;if(i===null)return l``;if(!Dt(s)||s.price===null)return l`<span class="price">${ct(i,e)}</span>`;let r=ct(s.price,e),o=ct(i,e);return l`<span class="price promo">
      <span class="sr-only">${t("product.price_now",{price:o})}</span>
      <span aria-hidden="true">${o}</span>
    </span>
    <s class="old-price">
      <span class="sr-only">${t("product.old_price",{price:r})}</span>
      <span aria-hidden="true">${r}</span>
    </s>`}function Lt(s,{language:t}){let e=s.unit_price;if(!e||e.price===null)return p;let i=ct(e.price,t);return l`<span class="unit-price">${e.unit?`${i}/${e.unit}`:i}</span>`}var z=class extends g{constructor(){super(...arguments);this.src=null;this.alt="";this.failed=!1}willUpdate(e){e.has("src")&&(this.failed=!1)}render(){return!this.src||this.failed?l`<div class="placeholder" role="img" aria-label=${this.alt}>
        ${$("image")}
      </div>`:l`<img
      src=${this.src}
      alt=${this.alt}
      loading="lazy"
      decoding="async"
      referrerpolicy="no-referrer"
      @error=${this.onError}
    />`}onError(){this.failed=!0}};z.styles=[w,y`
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
    `],d([h()],z.prototype,"src",2),d([h()],z.prototype,"alt",2),d([x()],z.prototype,"failed",2),z=d([_("jumbo-product-image")],z);var dt=s=>typeof s=="number"&&s>0?s:void 0,_e=s=>Math.round(s*1e3)/1e3;function ke(s){return dt(s?.step)??1}function Vt(s,t){let e=ke(t),i=dt(t?.min)??e,r=dt(t?.max)??Number.POSITIVE_INFINITY,o=s<=0?Math.max(dt(t?.default)??i,i):s+e;return _e(Math.max(Math.min(o,r),s))}function Ft(s,t){let e=ke(t),i=dt(t?.min)??e,r=_e(s-e);return r<i?0:r}function we(s,t){return Vt(s,t)>s}var S=class extends g{constructor(){super(...arguments);this.sku="";this.label="";this.quantity=0;this.spec=null;this.disabled=!1;this.removeIcon=!1;this.refocus=!1}render(){let{localize:e,language:i}=this.i18n,r={title:this.label},o=this.quantity>0,n=o&&Ft(this.quantity,this.spec)===0;return l`<div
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
                ${$(n&&this.removeIcon?"remove":"minus")}
              </button>
              <output
                class="quantity"
                aria-live="polite"
                aria-label=${e("product.quantity",{...r,quantity:Bt(this.quantity,i)})}
                >${Bt(this.quantity,i)}</output
              >`:p}
      <button
        type="button"
        class="plus"
        aria-label=${e(o?"product.increase":"product.add",r)}
        ?disabled=${this.disabled||!we(this.quantity,this.spec)}
        @click=${this.increase}
      >
        ${$("plus")}
      </button>
    </div>`}updated(e){e.has("quantity")&&this.refocus&&(this.refocus=!1,this.quantity<=0&&this.renderRoot.querySelector(".plus")?.focus())}increase(){this.change(Vt(this.quantity,this.spec))}decrease(){this.refocus=!0,this.change(Ft(this.quantity,this.spec))}change(e){e!==this.quantity&&this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:this.sku,quantity:e},bubbles:!0,composed:!0}))}};S.styles=[w,y`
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
    `],d([h()],S.prototype,"sku",2),d([h()],S.prototype,"label",2),d([h({type:Number})],S.prototype,"quantity",2),d([h({attribute:!1})],S.prototype,"spec",2),d([h({type:Boolean})],S.prototype,"disabled",2),d([h({type:Boolean,attribute:"remove-icon"})],S.prototype,"removeIcon",2),d([h({attribute:!1})],S.prototype,"i18n",2),S=d([_("jumbo-quantity-stepper")],S);function M(s){return l`<div
    class="state ${s.error?"error":""}"
    role=${s.error?"alert":"status"}
  >
    ${$(s.icon)}
    <h3>${s.title}</h3>
    <p>${s.text}</p>
    ${s.action?l`<button class="button" type="button" @click=${s.action.handler}>
            ${s.action.label}
          </button>`:p}
  </div>`}var Qe={not_set_up:"error.not_set_up_title",not_loaded:"error.not_loaded_title",multiple_entries:"error.multiple_entries_title"};function We(s,t){return s(Qe[t.kind]??"error.title")}function Kt(s,t){let e=s(`error.${t.kind}`);return t.kind==="invalid"&&t.detail?`${e} ${t.detail}`:e}function q(s,t,e){return M({icon:"alert",title:We(s,t),text:Kt(s,t),error:!0,...e?{action:{label:s("error.retry"),handler:e}}:{}})}var Ge=[0,1,2],G=class extends g{render(){let{snapshot:t,i18n:e}=this,{localize:i}=e,r=t.basket;return r?t.lines.length===0&&!t.pending?M({icon:"basket",title:i("basket.empty_title"),text:i("basket.empty_text")}):l`<div class="layout">
      <ul class="lines" aria-label=${i("basket.lines")}>
        ${St(t.lines,o=>o.id,o=>this.renderLine(o))}
      </ul>
      <aside class="summary" aria-busy=${t.pending?"true":"false"}>
        ${this.renderMinimum(r)} ${this.renderTotals(r)}
        ${t.pending?l`<p class="updating" role="status">${i("basket.updating")}</p>`:p}
      </aside>
    </div>`:l`<div class="lines" aria-busy="true" aria-label=${i("products.loading")}>
        ${Ge.map(()=>l`<div class="line" aria-hidden="true">
              <div class="skeleton thumb"></div>
              <div class="skeleton text"></div>
            </div>`)}
      </div>`}renderLine(t){let{i18n:e}=this,i=t.product,r=i?.title??`${e.localize("product.unknown")} (${t.sku})`;return l`<li class="line">
      <jumbo-product-image
        class="thumb"
        .src=${i?.image??null}
        .alt=${r}
      ></jumbo-product-image>
      <div class="text">
        <span class="title">${r}</span>
        ${i?.subtitle?l`<span class="subtitle">${i.subtitle}</span>`:p}
        ${i?l`<span class="prices"
                >${Tt(i,e)} ${Lt(i,e)}</span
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
          ${$("remove")}
        </button>
      </div>
    </li>`}renderMinimum(t){let{localize:e,language:i}=this.i18n,r=t.minimum_order?.home_delivery,o=W(r?.amount);if(!r||o===void 0||o<=0)return p;let n=t.currency??"EUR",c=W(t.total)??W(t.item_total)??0,a=r.reached??c>=o,m=a?100:Math.max(0,Math.min(99,Math.round(c/o*100))),v=a?e("basket.minimum_reached",{amount:et(o,i,n)}):e("basket.minimum_remaining",{remaining:et(Math.max(o-c,0),i,n),amount:et(o,i,n)});return l`<div class="minimum ${a?"reached":""}">
      <div class="minimum-title">${e("basket.minimum_title")}</div>
      <div
        class="bar"
        role="progressbar"
        aria-valuemin="0"
        aria-valuemax="100"
        aria-valuenow=${m}
        aria-valuetext=${v}
        aria-label=${e("basket.minimum_title")}
      >
        <div class="bar-fill" style="width: ${m}%"></div>
      </div>
      <p class="minimum-text">${a?$("check"):p}<span>${v}</span></p>
    </div>`}renderTotals(t){let{localize:e,language:i}=this.i18n,r=t.currency??"EUR",o=m=>et(m,i,r),n=W(t.item_total),c=W(t.discount),a=W(t.total);return l`<dl class="totals">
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
    </dl>`}removeLine(t){this.dispatchEvent(new CustomEvent("jumbo-set-quantity",{detail:{sku:t.sku,quantity:0},bubbles:!0,composed:!0}))}};G.styles=[w,y`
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
        font-weight: 500;
        line-height: 1.25;
        color: var(--primary-text-color);
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        overflow-wrap: anywhere;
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
    `],d([h({attribute:!1})],G.prototype,"snapshot",2),d([h({attribute:!1})],G.prototype,"i18n",2),G=d([_("jumbo-basket-view")],G);var pt={products:[],total:0,loading:!1,loadingMore:!1,loaded:!1,error:void 0,hasMore:!1},U=class{constructor(t,e=24){this.onChange=t;this.pageSize=e;this.state=pt;this.token=0}reset(){this.token++,this.fetchPage=void 0,this.update(pt)}async load(t){this.fetchPage=t;let e=++this.token;this.update({...pt,loading:!0});try{let i=await t(0,this.pageSize);e===this.token&&this.update({...pt,loaded:!0,...this.merge([],i)})}catch(i){e===this.token&&this.update({...pt,error:A(i)})}}async reload(){this.fetchPage&&await this.load(this.fetchPage)}async loadMore(){let{state:t,fetchPage:e}=this;if(!e||!t.hasMore||t.loading||t.loadingMore)return;let i=this.token;this.update({...t,loadingMore:!0,error:void 0});try{let r=await e(t.products.length,this.pageSize);i===this.token&&this.update({...t,loadingMore:!1,...this.merge(t.products,r)})}catch(r){i===this.token&&this.update({...t,loadingMore:!1,error:A(r)})}}merge(t,e){let i=new Set(t.map(n=>n.sku)),r=e.products.filter(n=>!i.has(n.sku));return{products:[...t,...r],total:e.total,hasMore:e.products.length>0&&t.length+e.products.length<e.total}}update(t){this.state=t,this.onChange()}};var O=class extends g{constructor(){super(...arguments);this.quantity=0}render(){let{product:e,i18n:i}=this,r=e.available===!1;return l`<article class=${r?"unavailable":""} aria-label=${e.title}>
      <div class="media">
        <jumbo-product-image .src=${e.image} .alt=${e.title}></jumbo-product-image>
        ${Dt(e)?l`<span class="badge">${i.localize("product.promo")}</span>`:p}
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
          ${e.link?.startsWith("https://")?l`<a href=${e.link} target="_blank" rel="noopener noreferrer"
                  >${e.title}</a
                >`:e.title}
        </h3>
        ${e.subtitle?l`<p class="subtitle">${e.subtitle}</p>`:p}
        <p class="prices">${Tt(e,i)}</p>
        ${r?l`<p class="unavailable-label">${i.localize("product.unavailable")}</p>`:l`<p class="unit">${Lt(e,i)}</p>`}
      </div>
    </article>`}};O.styles=[w,y`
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

      .title a {
        color: inherit;
        text-decoration: none;
      }

      .title a:hover {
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
    `],d([h({attribute:!1})],O.prototype,"product",2),d([h({type:Number})],O.prototype,"quantity",2),d([h({attribute:!1})],O.prototype,"i18n",2),O=d([_("jumbo-product-tile")],O);var Xe=Array.from({length:8},(s,t)=>t),B=class extends g{constructor(){super(...arguments);this.quantities=new Map}render(){let{state:e,i18n:i}=this;return e.loading?l`<div
        class="grid"
        aria-busy="true"
        aria-label=${i.localize("products.loading")}
      >
        ${Xe.map(()=>l`<div class="skeleton-tile" aria-hidden="true">
              <div class="skeleton image"></div>
              <div class="skeleton line"></div>
              <div class="skeleton line short"></div>
            </div>`)}
      </div>`:l`<ul class="grid">
        ${St(e.products,r=>r.sku,r=>l`<li>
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
            </div>`:p}`}loadMore(){this.dispatchEvent(new CustomEvent("jumbo-load-more",{bubbles:!0,composed:!0}))}};B.styles=[w,y`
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
    `],d([h({attribute:!1})],B.prototype,"state",2),d([h({attribute:!1})],B.prototype,"quantities",2),d([h({attribute:!1})],B.prototype,"i18n",2),B=d([_("jumbo-product-grid")],B);var I=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new U(()=>this.requestUpdate());this.started=!1}willUpdate(e){e.has("api")&&(this.started=!1),this.active&&!this.started&&(this.started=!0,this.loader.load((i,r)=>this.api.earlierBought(i,r)))}render(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?q(e,i.error,()=>{this.loader.reload()}):i.loaded&&i.products.length===0?M({icon:"earlier",title:e("earlier.empty_title"),text:e("earlier.empty_text")}):l`<jumbo-product-grid
      .state=${i}
      .quantities=${this.quantities}
      .i18n=${this.i18n}
      @jumbo-load-more=${()=>{this.loader.loadMore()}}
    ></jumbo-product-grid>`}};I.styles=[w,y`
      :host {
        display: block;
      }
    `],d([h({attribute:!1})],I.prototype,"api",2),d([h({attribute:!1})],I.prototype,"quantities",2),d([h({attribute:!1})],I.prototype,"i18n",2),d([h({type:Boolean})],I.prototype,"active",2),I=d([_("jumbo-earlier-view")],I);var Je=[0,1,2],T=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.active=!1;this.loader=new U(()=>this.requestUpdate());this.started=!1;this.token=0}willUpdate(e){e.has("api")&&(this.started=!1,this.selected=void 0),this.active&&!this.started&&(this.started=!0,this.loadLists())}render(){return this.selected?this.renderList(this.selected):this.renderLists()}renderLists(){let{localize:e}=this.i18n;return this.error?q(e,this.error,()=>{this.loadLists()}):this.lists?this.lists.length===0?M({icon:"lists",title:e("lists.empty_title"),text:e("lists.empty_text")}):l`<ul class="lists">
      ${this.lists.map(i=>l`<li>
            <button type="button" class="list" @click=${()=>this.select(i)}>
              <span class="list-icon">${$("lists")}</span>
              <span class="list-text">
                <span class="list-title">${i.title}</span>
                ${i.product_count===null?p:l`<span class="list-count"
                        >${e("lists.count",{count:i.product_count})}</span
                      >`}
              </span>
              ${$("chevron")}
            </button>
          </li>`)}
    </ul>`:l`<div class="lists" aria-busy="true" aria-label=${e("products.loading")}>
        ${Je.map(()=>l`<div class="skeleton row" aria-hidden="true"></div>`)}
      </div>`}renderList(e){let{localize:i}=this.i18n,r=this.loader.state;return l`<div class="list-header">
        <button
          type="button"
          class="back"
          aria-label=${i("lists.back")}
          title=${i("lists.back")}
          @click=${this.back}
        >
          ${$("back")}
        </button>
        <h2>${e.title}</h2>
      </div>
      ${r.error&&r.products.length===0?q(i,r.error,()=>{this.loader.reload()}):r.loaded&&r.products.length===0?M({icon:"lists",title:i("lists.list_empty_title"),text:i("lists.list_empty_text")}):l`<jumbo-product-grid
                .state=${r}
                .quantities=${this.quantities}
                .i18n=${this.i18n}
                @jumbo-load-more=${()=>{this.loader.loadMore()}}
              ></jumbo-product-grid>`}`}async loadLists(){let e=++this.token;this.error=void 0,this.lists=void 0;try{let i=await this.api.lists();e===this.token&&(this.lists=i)}catch(i){e===this.token&&(this.error=A(i))}}select(e){this.selected=e,this.loader.load((i,r)=>this.api.list(e.id,i,r)),this.updateComplete.then(()=>this.renderRoot.querySelector(".back")?.focus())}back(){this.selected=void 0,this.loader.reset()}};T.styles=[w,y`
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

      h2 {
        margin: 0;
        font-size: 1.15rem;
        font-weight: 500;
        color: var(--primary-text-color);
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    `],d([h({attribute:!1})],T.prototype,"api",2),d([h({attribute:!1})],T.prototype,"quantities",2),d([h({attribute:!1})],T.prototype,"i18n",2),d([h({type:Boolean})],T.prototype,"active",2),d([x()],T.prototype,"lists",2),d([x()],T.prototype,"error",2),d([x()],T.prototype,"selected",2),T=d([_("jumbo-lists-view")],T);var ti=250,ei=2,E=class extends g{constructor(){super(...arguments);this.quantities=new Map;this.query="";this.submitted="";this.suggestions=[];this.activeIndex=-1;this.open=!1;this.loader=new U(()=>this.requestUpdate());this.suggestToken=0}disconnectedCallback(){super.disconnectedCallback(),this.cancelSuggestions()}render(){let{localize:e}=this.i18n,i=this.open&&this.suggestions.length>0;return l`<form role="search" @submit=${this.onSubmit}>
        <div class="field">
          ${$("search")}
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
                  ${$("close")}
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
                ${$("search")}<span>${r}</span>
              </li>`)}
        </ul>
      </form>
      ${this.renderResults()}`}renderResults(){let{localize:e}=this.i18n,i=this.loader.state;return i.error&&i.products.length===0?q(e,i.error,()=>{this.loader.reload()}):this.submitted?i.loaded&&i.products.length===0?M({icon:"search",title:e("search.empty_title"),text:e("search.empty_text",{query:this.submitted})}):l`${i.loaded?l`<p class="count" role="status">
              ${e("search.results",{count:i.total})}
            </p>`:p}
      <jumbo-product-grid
        .state=${i}
        .quantities=${this.quantities}
        .i18n=${this.i18n}
        @jumbo-load-more=${()=>{this.loader.loadMore()}}
      ></jumbo-product-grid>
      ${i.error?l`<p class="inline-error" role="alert">${e("error.unknown")}</p>`:p}`:M({icon:"search",title:e("search.start_title"),text:e("search.start_text")})}onSubmit(e){e.preventDefault(),this.search(this.suggestions[this.activeIndex]??this.query)}onInput(e){this.query=e.target.value,this.activeIndex=-1,this.cancelSuggestions();let i=this.query.trim();if(i.length<ei){this.suggestions=[];return}let r=this.suggestToken;this.timer=setTimeout(()=>{this.api.suggestions(i).then(o=>{r===this.suggestToken&&(this.suggestions=o,this.open=!0)},()=>{r===this.suggestToken&&(this.suggestions=[])})},ti)}onKeydown(e){let i=this.suggestions.length;if(e.key==="Escape"&&this.open)this.open=!1,this.activeIndex=-1,e.stopPropagation();else if((e.key==="ArrowDown"||e.key==="ArrowUp")&&i>0){e.preventDefault(),this.open=!0;let r=e.key==="ArrowDown"?1:-1;this.activeIndex=(this.activeIndex+1+r+i+1)%(i+1)-1}}onFocus(){this.open=!0}onBlur(){this.open=!1,this.activeIndex=-1}keepFocus(e){e.preventDefault()}clear(){this.cancelSuggestions(),this.query="",this.submitted="",this.suggestions=[],this.activeIndex=-1,this.loader.reset(),this.renderRoot.querySelector("input")?.focus()}search(e){let i=e.trim();this.cancelSuggestions(),this.open=!1,this.activeIndex=-1,i&&(this.query=i,this.submitted=i,this.suggestions=[],this.loader.load((r,o)=>this.api.search(i,r,o)))}cancelSuggestions(){this.suggestToken++,clearTimeout(this.timer),this.timer=void 0}};E.styles=[w,y`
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
    `],d([h({attribute:!1})],E.prototype,"api",2),d([h({attribute:!1})],E.prototype,"quantities",2),d([h({attribute:!1})],E.prototype,"i18n",2),d([x()],E.prototype,"query",2),d([x()],E.prototype,"submitted",2),d([x()],E.prototype,"suggestions",2),d([x()],E.prototype,"activeIndex",2),d([x()],E.prototype,"open",2),E=d([_("jumbo-search-view")],E);var Ae=5e3,ii=6e4,Pt=class{constructor(t){this.api=t;this.wanted=new Map;this.inFlight=new Set;this.listeners=new Set;this.errorListeners=new Set;this.connectToken=0;this.retryDelay=Ae}get snapshot(){return this.cached??=this.buildSnapshot(),this.cached}subscribe(t){return this.listeners.add(t),()=>this.listeners.delete(t)}onChangeFailed(t){return this.errorListeners.add(t),()=>this.errorListeners.delete(t)}async connect(){let t=++this.connectToken;clearTimeout(this.retryTimer),this.disconnectSubscription();try{this.readyCleanup??=this.api.onConnectionReady(()=>{this.connect()});let e=await this.api.subscribeBasket(i=>{t===this.connectToken&&(this.basket=i,this.error=void 0,this.notify())});t===this.connectToken?(this.unsubscribe=e,this.retryDelay=Ae):this.release(e)}catch(e){if(t!==this.connectToken)return;this.error=A(e),this.error.kind==="unavailable"&&(this.retryTimer=setTimeout(()=>{this.connect()},this.retryDelay),this.retryDelay=Math.min(this.retryDelay*2,ii)),this.notify()}}disconnect(){this.connectToken++,clearTimeout(this.retryTimer),this.readyCleanup?.(),this.readyCleanup=void 0,this.disconnectSubscription()}quantityOf(t){return this.snapshot.quantities.get(t)??0}setQuantity(t,e){this.wanted.set(t,Math.max(e,0)),this.notify(),this.inFlight.has(t)||this.flush(t)}async flush(t){this.inFlight.add(t);try{for(;;){let e=this.wanted.get(t);if(e===void 0)return;let i;try{i=await this.api.setQuantity(t,e)}catch(r){this.wanted.delete(t),this.notify();let o=A(r);this.errorListeners.forEach(n=>n(o,t));return}if(this.basket=i,this.error=void 0,this.wanted.get(t)===e){this.wanted.delete(t),this.notify();return}this.notify()}}finally{this.inFlight.delete(t)}}disconnectSubscription(){let t=this.unsubscribe;this.unsubscribe=void 0,t&&this.release(t)}release(t){new Promise(e=>{e(t())}).catch(()=>{})}notify(){this.cached=void 0;let t=this.snapshot;this.listeners.forEach(e=>e(t))}buildSnapshot(){let t=new Map,e=[];for(let r of this.basket?.lines??[]){let o=this.wanted.get(r.sku)??r.quantity;o>0&&(t.set(r.sku,o),e.push(o===r.quantity?r:{...r,quantity:o}))}let i=0;for(let[r,o]of this.wanted)o>0&&!t.has(r)&&(t.set(r,o),i++);return{basket:this.basket,lines:e,quantities:t,lineCount:e.length+i,pending:this.wanted.size>0,error:this.error}}};var Y=[{id:"search",icon:"search"},{id:"basket",icon:"basket"},{id:"earlier",icon:"earlier"},{id:"lists",icon:"lists"}],ri=6e3,L=class extends g{constructor(){super(...arguments);this.tab="search";this.storeCleanup=[];this.setupToken=0;this.needsSetup=!0;this.retry=()=>{this.needsSetup=!0,this.requestUpdate()};this.dismissToast=()=>{clearTimeout(this.toastTimer),this.toast=void 0}}static getConfigElement(){return document.createElement("jumbo-card-editor")}static getStubConfig(){return{type:"custom:jumbo-card"}}setConfig(e){if(e.entry_id!==void 0&&typeof e.entry_id!="string")throw new Error("entry_id must be a string");this.config?.entry_id!==e.entry_id&&(this.needsSetup=!0),this.config=e}getCardSize(){return 8}getGridOptions(){return{columns:"full",min_columns:6,min_rows:6}}connectedCallback(){super.connectedCallback(),this.hasUpdated&&(this.needsSetup=!0,this.requestUpdate())}disconnectedCallback(){super.disconnectedCallback(),this.setupToken++,this.teardownStore(),clearTimeout(this.toastTimer)}willUpdate(){this.needsSetup&&this.hass&&this.config&&(this.needsSetup=!1,this.setup())}get i18n(){let e=wt(this.hass);return this.i18nCache?.language!==e&&(this.i18nCache={language:e,localize:J(e)}),this.i18nCache}render(){if(!this.hass||!this.config)return l``;let e=this.i18n,i=this.setupError??this.snapshot?.error;return l`<ha-card>
      ${i?q(e.localize,i,this.retry):this.renderApp(e)}
      ${this.toast?l`<div class="toast" role="alert">
              <span>${this.toast}</span>
              <button
                type="button"
                aria-label=${e.localize("error.dismiss")}
                @click=${this.dismissToast}
              >
                ${$("close")}
              </button>
            </div>`:p}
    </ha-card>`}renderApp(e){let{api:i,snapshot:r}=this,o=r?.quantities??new Map,n=r?.lineCount??0;return l`<div
        class="tabs"
        role="tablist"
        aria-label=${e.localize("card.name")}
        @keydown=${this.onTabKeydown}
      >
        ${Y.map(c=>{let a=c.id===this.tab;return l`<button
            type="button"
            role="tab"
            id="tab-${c.id}"
            class="tab"
            aria-selected=${a?"true":"false"}
            aria-controls="panel-${c.id}"
            tabindex=${a?0:-1}
            @click=${()=>this.selectTab(c.id)}
          >
            <span class="tab-icon ${c.id==="basket"&&n>0?"has-badge":""}">
              ${$(c.icon)}
              ${c.id==="basket"&&n>0?l`<span class="badge" aria-hidden="true"
                      >${n>99?"99+":n}</span
                    >`:p}
            </span>
            <span class="tab-label">${e.localize(`tab.${c.id}`)}</span>
            ${c.id==="basket"&&n>0?l`<span class="sr-only">${e.localize("tab.basket_count",{count:n})}</span>`:p}
          </button>`})}
      </div>
      <div class="content" @jumbo-set-quantity=${this.onSetQuantity}>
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
      </div>`}async setup(){let e=++this.setupToken,i=this.hass,r=this.config;if(!i||!r)return;this.teardownStore(),this.setupError=void 0,this.api=void 0,this.snapshot=void 0;let o;try{o=r.entry_id||await ue(i)}catch(a){e===this.setupToken&&(this.setupError=A(a));return}if(e!==this.setupToken)return;let n=new kt(()=>{if(!this.hass)throw new P("unavailable");return this.hass},o),c=new Pt(n);this.storeCleanup=[c.subscribe(a=>{this.snapshot=a}),c.onChangeFailed(a=>this.showToast(a))],this.store=c,this.api=n,this.snapshot=c.snapshot,await c.connect()}teardownStore(){this.storeCleanup.forEach(e=>e()),this.storeCleanup=[],this.store?.disconnect(),this.store=void 0}onSetQuantity(e){this.store?.setQuantity(e.detail.sku,e.detail.quantity)}showToast(e){let{localize:i}=this.i18n,r=e.kind==="unknown"?"":` ${Kt(i,e)}`;this.toast=`${i("error.change_failed")}${r}`,clearTimeout(this.toastTimer),this.toastTimer=setTimeout(this.dismissToast,ri)}selectTab(e){this.tab=e}onTabKeydown(e){let i=Y.findIndex(n=>n.id===this.tab),r;if(e.key==="ArrowRight")r=(i+1)%Y.length;else if(e.key==="ArrowLeft")r=(i-1+Y.length)%Y.length;else if(e.key==="Home")r=0;else if(e.key==="End")r=Y.length-1;else return;e.preventDefault();let o=Y[r];o&&(this.tab=o.id,this.updateComplete.then(()=>this.renderRoot.querySelector(`#tab-${o.id}`)?.focus()))}};L.styles=[w,y`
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
    `],d([h({attribute:!1})],L.prototype,"hass",2),d([x()],L.prototype,"config",2),d([x()],L.prototype,"tab",2),d([x()],L.prototype,"api",2),d([x()],L.prototype,"snapshot",2),d([x()],L.prototype,"setupError",2),d([x()],L.prototype,"toast",2),L=d([_("jumbo-card")],L);var si=J(document.documentElement.lang||navigator.language);window.customCards??=[];window.customCards.some(s=>s.type==="jumbo-card")||window.customCards.push({type:"jumbo-card",name:"Jumbo",description:si("card.description"),preview:!1,documentationURL:"https://github.com/erwindouna/ha-jumbo"});
