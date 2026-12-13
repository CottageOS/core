class CottageOSCore extends HTMLElement{
 constructor(){
   super();this.attachShadow({mode:"open"});this._page="home";this.mods=[];this.history=[];this.generation=0;
   this.onLocation=()=>{if(typeof location==="undefined")return;const id=location.hash.replace(/^#cottageos-/,"");this._page=pages.includes(id)||this.mods.some(m=>"module-"+m.id===id)?id:"home";this.render(true)};
   this.shadowRoot.addEventListener("click",e=>this.clicked(e));
   this.shadowRoot.addEventListener("submit",e=>{e.preventDefault();if(e.target.id==="ask")this.ask(e.target.elements.message.value)});
   this.shadowRoot.addEventListener("input",e=>{if(e.target.name==="message")this.draft=e.target.value});
 }
 connectedCallback(){
   window.addEventListener("hashchange",this.onLocation);this.onLocation();
   this._timer=setInterval(()=>{this.syncWeather();this.readTideHistory();this.render()},30000);
   this.syncWeather();this.readTideHistory();
 }
 disconnectedCallback(){
   window.removeEventListener("hashchange",this.onLocation);clearInterval(this._timer);this.stopWeather();
   this._tideRequest=(this._tideRequest||0)+1;this._tideKey="";this.resetConversation();this._tideHistory={};
 }
 resetConversation(){
   this.generation++;this.history=[];this.busy=false;this.cid=null;this.consented=false;this.draft="";this.verified=false;
 }
 readLocal(key){
   try{return JSON.parse(localStorage.getItem(this.prefKey+key))}catch{return null}
 }
 writeLocal(key,v){
   try{localStorage.setItem(this.prefKey+key,JSON.stringify(v))}catch{this.note="This display cannot save preferences. Changes apply to this session."}
 }
 savePref(v){this.pref=v;this.writeLocal("appearance",v)}
 setConfig(config){
   this.dialog()?.close();this.runIndex=null;this._cfg=normalize(config);this._signature="";this.pkgKey="";this.mods=[];this.resetConversation();this.syncWeather();this.readTideHistory();this.render();
 }
 set hass(h){
   const changed=this._hass?.user?.id!==h.user?.id||!this._hass;
   if(changed){this.resetConversation();this._tideHistory={};this._tideKey="";this.stopWeather();this._signature="";this.pref=null;this.prefKey="cos.2."+(h.user?.id||"device")+".";this.note="";this.shadowRoot.querySelector("dialog[open]")?.close()}
   if(h.connected===false&&this._hass?.connected!==false){this.stopWeather();this.resetConversation();this._tideKey=""}
   this._hass=h;
   if(changed){this.pref=this.readLocal("appearance");this.reference=finite(this.readLocal("pressure"))}
   this.syncWeather();this.readTideHistory();this.render();
 }

 stopWeather(){this._forecastGeneration=(this._forecastGeneration||0)+1;const off=this._forecastOff;this._forecastOff=null;if(typeof off==="function")try{off();}catch{}this._forecastKey="";this._forecast=[];}
 syncWeather(){
  const h=this._hass,id=this._cfg?.weather_entity,conn=h?.connection;
  if(!this.isConnected||h?.connected===false||!id||!conn?.subscribeMessage){if(this._forecastKey)this.stopWeather();return;}
  if(this._forecastKey===id&&this._forecastConnection===conn)return;
  this.stopWeather();this._forecastKey=id;this._forecastConnection=conn;const generation=this._forecastGeneration;
  Promise.resolve(conn.subscribeMessage(event=>{if(generation!==this._forecastGeneration)return;this._forecast=Array.isArray(event?.forecast)?event.forecast.slice(0,8):[];this.render();},{type:"weather/subscribe_forecast",entity_id:id,forecast_type:"daily"})).then(off=>{if(generation===this._forecastGeneration)this._forecastOff=off;else if(typeof off==="function")off();}).catch(()=>{if(generation===this._forecastGeneration){this._forecast=[];this.render();}});
 }
 readTideHistory(){
  const h=this._hass,id=this._cfg?.tide_entity,ids=this._cfg?mappedTides(this._cfg):{};
  if(!this.isConnected||!this._cfg?.instruments||h?.connected===false||!h?.callWS||(!id&&!this._cfg.weather_entity))return;
  const targets=[...new Set([ids.high,ids.low,this._cfg.weather_entity].filter(Boolean))];if(!targets.length)return;const key=targets.join(",");const now=Date.now();if(this._tideKey===key&&now-(this._tideAt||0)<900000)return;
  if(this._tideKey!==key)this._tideHistory={};this._tideKey=key;this._tideAt=now;const req=this._tideRequest=(this._tideRequest||0)+1;
  Promise.resolve(h.callWS({type:"history/history_during_period",start_time:new Date(now-24*3600000).toISOString(),end_time:new Date(now).toISOString(),entity_ids:targets,minimal_response:false,no_attributes:false,significant_changes_only:false})).then(rows=>{if(req===this._tideRequest&&this._tideKey===key){this._tideHistory=rows||{};if(!this.dialog()?.open)this.render(true);}}).catch(()=>{});
 }

 getCardSize(){return 8;}
 static getStubConfig(){return {name:"My Home",setup_complete:false,theme:"system",auto_rooms:true,show_attribution:true,favorites:[],modules:[]};}
 static getConfigElement(){return document.createElement("cottageos-core-editor");}
 render(force=false){
   const c=this._cfg,h=this._hass;
   if(!h||!c)return;
   if(!force&&this.shadowRoot.querySelector("dialog[open]"))return;
   if(c.packages.length&&!this.pkgKey){
     this.pkgKey={};const key=this.pkgKey;
     loadPackages(c,h,c.packages).then(({out,errors})=>{if(key===this.pkgKey){this.mods=out;this.errors=errors;this.onLocation()}});
   }else if(!c.packages.length){this.mods=[]}
   const ids=[c.weather_entity,c.tide_entity,...Object.values(mappedTides(c)),c.agent,"sun.sun",...c.favorites,...c.people,...c.readings,...c.routines.map(r=>r.entity),...c.bins.flatMap(x=>[x.sensor,x.calendar])];
   const sig=JSON.stringify([this._page,Math.floor(Date.now()/60000),h.connected,h.config?.time_zone,h.user?.is_admin,this.pref,this.note,this.pending,this._forecast,this._tideAt,ids.filter(Boolean).map(k=>[h.states?.[k]?.state,h.states?.[k]?.last_updated,h.states?.[k]?.attributes?.supported_features]),this._page==="rooms"?buildModel(h,c).rooms:null]);
   if(!force&&this._signature===sig)return;
   this._signature=sig;
   const root=this.shadowRoot,a=root.activeElement,focus=a&&[...root.querySelectorAll("button,a,textarea,input,summary")].indexOf(a),pos=a?.selectionStart;
   const opened=root.querySelector("details[open]");
   if(!root.querySelector("style")||typeof document==="undefined"||!root.querySelector(".shell")){
      root.innerHTML="<style>"+CSS+"</style>"+viewData(this,h,c);
   }else root.querySelector(".shell").outerHTML=viewData(this,h,c);
   if(opened&&root.querySelector("details"))root.querySelector("details").open=true;
   if(focus!=null&&focus>=0){const next=root.querySelectorAll("button,a,textarea,input,summary")[focus];next?.focus({preventScroll:true});if(pos!=null&&next?.localName==="textarea")next.setSelectionRange(pos,pos)}
 }
 go(id){
   if(!pages.includes(id)&&!this.mods.some(m=>"module-"+m.id===id))return;
   this._page=id;this.note="";this.dialog()?.close();if(typeof location!=="undefined"&&location.hash!=="#cottageos-"+id)location.hash="cottageos-"+id;
   this.render(true);const main=this.shadowRoot.querySelector("main");main?.focus({preventScroll:true});main?.classList.add("arrive");this.scrollIntoView?.({block:"start"});
 }
 dialog(){return this.shadowRoot.querySelector("dialog")}
 open(title,body,drawer=false){
   const el=this.dialog();if(!el)return;
   el.className=drawer?"drawer":"";el.setAttribute("aria-label",title);
   el.innerHTML=drawer?body:'<div class="row"><h2>'+esc(title)+'</h2>'+action("close","Close")+'</div><div class="stack">'+body+'</div>';
   el.onclose=()=>{this.runIndex=null;this.render()};if(!el.open)el.showModal();
 }
 edit(){
   if(!this._hass.user?.is_admin)return;
   let n=this;while(n&&n.localName!=="hui-view")n=n.parentElement||n.getRootNode?.()?.host;
   const path=coreEditPath(n,this._cfg);
   if(path){this.dispatchEvent(new CustomEvent("ll-edit-card",{detail:{path},bubbles:true,composed:true}));return}
   this.open("Personalise your home",'<p>In Home Assistant, open this dashboard’s edit menu and choose the CottageOS strategy or card. Your existing choices are retained.</p><a href="/config/lovelace/dashboards">Open dashboards ↗</a>');
 }
 chatView(){
   const h=this._hass,c=this._cfg,status=agentStatus(h,c);
   if(status!=="Available")return section("Household assistant",'<div class="stack"><p>'+esc(status)+'. Use a Home Assistant conversation agent with home control and tools disabled.</p>'+(h.user?.is_admin?action("edit","Select an agent")+'<a href="/config/integrations">Manage provider credentials in Home Assistant ↗</a>':"")+'</div>');
   const name=h.states[c.agent].attributes?.friendly_name||c.agent;
   const intro='<p>'+esc(name)+' · Only your message and optional conversation ID are submitted to Home Assistant. The provider may receive your text, record it and charge for usage. Check its own context and tools before continuing.</p>';
   if(!this.consented)return section(c.assistant_name,'<div class="stack">'+intro+action("consent","Check connection and enable this session","primary")+'</div>');
   return section(c.assistant_name,'<form id="ask" class="chat">'+intro+'<div role="log" class="stack">'+this.history.map(([role,text])=>'<p><strong>'+esc(role)+'</strong><br>'+esc(text)+'</p>').join("")+'</div><label>Message<textarea name="message" required maxlength="1500" rows="3">'+esc(this.draft)+'</textarea></label><div class="tools"><button class="primary" type="submit" '+(this.busy?"disabled":"")+'>'+(this.busy?"Waiting…":"Send")+'</button>'+action("clear","Clear conversation")+action("disconnect","Disconnect")+'</div><small>Clears this display only. Disconnect ends this session. Remove the agent in setup or remove credentials in Home Assistant.</small></form>');
 }
 async checkAgent(){
   const h=this._hass,c=this._cfg,gen=this.generation;
   if(agentStatus(h,c)!=="Available")return false;
   try{
     const list=await h.callWS({type:"conversation/agent/list"});
     return gen===this.generation&&agentStatus(this._hass,this._cfg)==="Available"&&list.agents.some(a=>a.id===c.agent);
   }catch{return false}
 }
 async ask(text){
   const c=this._cfg,h=this._hass,gen=this.generation;
   text=clean(text,1500);if(!text||!this.consented||this.busy||agentStatus(h,c)!=="Available")return;
   if(Date.now()-this.lastSend<3000){this.note="Wait a moment between questions.";this.render(true);return}
   this.busy=true;this.lastSend=Date.now();this.note="";this.render(true);
   try{
     if(!await this.checkAgent()||gen!==this.generation)throw Error();
     const payload={type:"conversation/process",agent_id:c.agent,text};
     if(c.keep_context&&this.cid)payload.conversation_id=this.cid;
     const result=await h.callWS(payload);
     if(gen!==this.generation)return;
     const answer=clean(result?.response?.speech?.plain?.speech,6000);
     if(!answer||result.response.response_type==="error")throw Error();
     this.cid=c.keep_context?clean(result.conversation_id,128):null;
     this.history=[...(c.keep_context?this.history:[]),["You",text],[c.assistant_name,answer]].slice(-20);this.draft="";
   }catch{if(gen===this.generation)this.note="The agent could not answer. Check its connection and permissions."}
   finally{if(gen===this.generation){this.busy=false;this.render(true)}}
 }
 async routine(i){
   const c=this._cfg,h=this._hass,r=c.routines[i],s=h.states?.[r?.entity];
   if(!r?.visible||this.pending||!present(s)||h.connected===false||!entity(r.entity,/^(script|scene)\./)||(r.entity.startsWith("script.")&&s.state==="on"))return;
   const name=r.name||s.attributes?.friendly_name||r.entity;
   if(this.runIndex!==i||this.runId!==r.entity||!this.dialog()?.open){
     this.runIndex=i;this.runId=r.entity;
     return this.open("Run this routine?",'<p>'+esc(name)+'</p><small>'+esc(r.entity)+' · This can change devices in your home.</small>'+action("confirm","Run once","primary"));
   }
   this.runIndex=null;this.pending=r.entity;this.dialog().close();this.note="Sending request…";this.render(true);
   try{await h.callService(r.entity.split(".")[0],"turn_on",{entity_id:r.entity});this.note="Home Assistant accepted the request. Completion is unconfirmed."}
   catch{this.note="Request failed. Check the connection and your Home Assistant permissions."}
   finally{this.pending="";this.render(true)}
 }
 async clicked(e){
   const b=e.target.closest?.("button");if(!b||b.disabled)return;
   const d=b.dataset,c=this._cfg,h=this._hass,key=d.action;
   if(d.view)return this.go(d.view);
   if(d.entity&&h.states?.[d.entity]&&DOMAINS.has(d.entity.split(".")[0]))return this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:d.entity},bubbles:true,composed:true}));
   if(d.run!=null)return this.routine(Number(d.run));
   if(key==="confirm"&&this.runIndex!=null)return this.routine(this.runIndex);
   if(key==="close")return this.dialog().close();
   if(key==="menu")return this.open("Navigation",navigation(c,this.mods,this._page,h.user?.is_admin),true);
   if(key==="edit")return this.edit();
   if(key==="consent"){this.consented=await this.checkAgent();this.note=this.consented?"Agent found. Session enabled.":"Unable to verify a conversation-only agent.";this.render(true);return}
   if(key==="clear"||key==="disconnect"){this.resetConversation();this.consented=key==="clear";this.note=key==="clear"?"Conversation cleared on this display.":"Session disconnected.";this.render(true);return}
   if(key==="full"){try{if(document.fullscreenElement)await document.exitFullscreen();else await this.requestFullscreen()}catch{this.note="Full screen unavailable in this browser.";this.render(true)}return}
   if(key==="appearance"){
     const {mode}=themeState(c,h,this.pref);
     return this.open("Appearance",'<div class="tools">'+[["light","Day"],["dark","Night"],["system","Automatic"]].map(([id,label])=>'<button data-mode="'+id+'" aria-pressed="'+(id===mode)+'">'+label+'</button>').join("")+'</div><label><input type="checkbox" id="until" '+(this.pref?.until?"checked":"")+'> Return to automatic at the next sunrise or sunset</label><small>Choose a mode to apply it. Automatic follows Home Assistant’s Sun integration or 06:00–18:00 in the home time zone.</small>'+action("default","Use dashboard default"));
   }
   if(d.mode||key==="default"){
     const clock=homeTime(h),sun=h.states?.["sun.sun"]?.attributes;
     const t=Date.parse(clock.night?sun?.next_rising:sun?.next_setting);
     this.savePref(key==="default"?null:{mode:d.mode,sun:clock.night,until:d.mode!=="system"&&this.dialog().querySelector("#until").checked?(t>Date.now()?t:Number.MAX_SAFE_INTEGER):0});
     this.dialog().close();this.render(true);return;
   }
   if(["pressure","wind","tide"].includes(key)){
     const m=coastalModel(h,c,Date.now(),this._tideHistory);m.reference=this.reference;
     const detail=key==="tide"?'<p>'+esc(m.direction||"Waiting for adjacent predictions")+'</p>'+m.upcoming.map(t=>'<p>'+esc(t.type+" · "+new Date(t.t).toLocaleString(c.locale||"en-GB",{timeZone:homeTime(h).tz})+(t.height==null?"":" · "+t.height+" m"))+'</p>').join("")+'<small>Unsuitable for marine navigation.</small>':chart(this._tideHistory?.[c.weather_entity]||[],key);
     const controls=key==="pressure"?'<label>Brass hand · hPa <input id="ref" type="number" min="950" max="1070" step="0.1" value="'+(m.reference??m.p?.toFixed(1)??"")+'"></label>'+action("set","Set reference")+(m.p!==null?action("now","Use current pressure · "+m.p.toFixed(1)+" hPa"):""):"";
     this.open(({pressure:"Barometer",wind:"Wind speed",tide:"Tide predictions"})[key],dial(key,m,homeTime(h))+controls+detail);
     if(key==="pressure"&&!matchMedia("(prefers-reduced-motion: reduce)").matches)this.dialog().querySelector("svg g:last-of-type")?.animate([{transform:"rotate(-4deg)"},{transform:"rotate(1deg)"},{transform:"rotate(0deg)"}],{duration:210,composite:"add"});
     return;
   }
   if(key==="set"||key==="now"){
     const v=key==="now"?coastalModel(h,c).p:finite(this.dialog().querySelector("#ref").value);
     if(v<950||v>1070||v==null){this.dialog().querySelector("#ref").reportValidity();return}
     this.reference=+v.toFixed(1);this.writeLocal("pressure",this.reference);this.dialog().close();this.render(true)
   }
 }
}
