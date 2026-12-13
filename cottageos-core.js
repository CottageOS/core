/* CottageOS Core 0.2.0-alpha.2 | brand v1.0 | standalone Lovelace card */
const BRAND = {"light":{"brand-primary":"#304B3D","brand-sage":"#788B70","brand-brass":"#9D7545","bg":"#F5F1E9","surface":"#FCFAF5","surface-muted":"#E7E9DF","text":"#293830","text-muted":"#59665C","line":"#D8DCD1","on-primary":"#FFFFFF","focus":"#72552F","success":"#386348","warning":"#805418","danger":"#A33C36","info":"#385D78"},"dark":{"brand-primary":"#B4C6A7","brand-sage":"#788B70","brand-brass":"#9D7545","bg":"#19231E","surface":"#23312A","surface-muted":"#2D3B33","text":"#F5F1E9","text-muted":"#BBC7B9","line":"#435348","on-primary":"#203027","focus":"#E0B87A","success":"#A5D6AB","warning":"#F4C47A","danger":"#FFAAA3","info":"#A8CBE2"},"typography":{"interface":"system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif","display":"Georgia, \"Times New Roman\", serif","metadata":12,"secondary":14,"body":16,"lead":18,"cardHeading":[20,24],"pageTitle":[28,32],"sectionHeadline":[36,44],"hero":[48,76]}};
const VERSION = "0.2.0-alpha.2";
const DOMAINS = new Set(["light","climate","cover","fan","media_player","sensor","binary_sensor","switch","weather"]);
const AUTO_DOMAINS = new Set(["light","climate","cover","fan"]);
const ID = /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/;
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean = (v,max=100) => typeof v==="string" ? v.trim().slice(0,max) : "";
const list = (v) => Array.isArray(v) ? [...new Set(v.filter(x=>typeof x==="string"))] : [];
const safePath = v => typeof v==="string" && /^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(v) && !v.split("/").includes("..") ? v : "";
const localImage = v => {const p=safePath(v);return p.startsWith("/local/") && /\.(png|jpe?g|webp|avif|gif)$/i.test(p)?p:"";};
function normalize(c={}) {
  return {name:clean(c.name)||"My Home", greeting:clean(c.greeting,140), setup_complete:c.setup_complete!==false, image:localImage(c.image), theme:["light","dark","system"].includes(c.theme)?c.theme:"system",
    accent:hex(c.accent), show_attribution:c.show_attribution===true, auto_rooms:c.auto_rooms!==false,
    areas:list(c.areas).slice(0,40), room_columns:[1,2,3].includes(c.room_columns)?c.room_columns:0, room_preferences:(Array.isArray(c.room_preferences)?c.room_preferences:[]).filter(r=>r&&clean(r.id,100)).slice(0,40).map(r=>({id:clean(r.id,100),name:clean(r.name,60),icon:["home","light","climate","cover","fan","media_player","weather"].includes(r.icon)?r.icon:"home"})), favorites:list(c.favorites).filter(x=>ID.test(x)&&DOMAINS.has(x.split(".")[0])).slice(0,24),
    modules:(Array.isArray(c.modules)?c.modules:[]).filter(m=>m&&clean(m.name,40)&&safePath(m.path)).slice(0,12).map(m=>({name:clean(m.name,40),path:safePath(m.path)}))};
}
const hex = v => typeof v==="string" && /^#[0-9a-f]{6}$/i.test(v) ? v.toUpperCase() : "";
function luminance(c){const a=c.match(/[0-9a-f]{2}/gi).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return .2126*a[0]+.7152*a[1]+.0722*a[2];}
function ratio(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);}
const records = obj => Array.isArray(obj)?obj:Object.values(obj??{});
function buildModel(hass={},cfg) {
  const states=hass.states??{};
  const areas=records(hass.areas).filter(a=>a?.area_id && a?.name);
  const devices=new Map(records(hass.devices).filter(d=>d?.id).map(d=>[d.id,d]));
  const entities=records(hass.entities);
  const byArea=new Map();
  for(const e of entities){
    const id=e?.entity_id;
    if(!id||e.hidden_by||e.disabled_by||e.entity_category||!AUTO_DOMAINS.has(id.split(".")[0])||!states[id])continue;
    const area=e.area_id||devices.get(e.device_id)?.area_id;
    if(!area)continue;
    if(!byArea.has(area))byArea.set(area,[]);
    byArea.get(area).push(id);
  }
  const stateModel=id=>{
    const s=states[id], domain=id.split(".")[0];
    const missing=!s||["unknown","unavailable"].includes(s.state);
    const label=clean(s?.attributes?.friendly_name,100)||id.split(".")[1].replaceAll("_"," ");
    const unit=clean(s?.attributes?.unit_of_measurement,20);
    return {id,domain,label,missing,value:missing?"Unavailable":String(s.state)+(unit?" "+unit:""),on:!missing&&s.state==="on"};
  };
  const rooms=(cfg.auto_rooms||cfg.areas.length?areas.filter(a=>!cfg.areas.length||cfg.areas.includes(a.area_id)):[])
    .sort((a,b)=>String(a.name).localeCompare(String(b.name))).slice(0,40).map(a=>{
      const all=[...new Set(byArea.get(a.area_id)??[])].sort();
      const entries=all.slice(0,12).map(stateModel);
      const pref=cfg.room_preferences?.find(r=>r.id===a.area_id);return {id:a.area_id,name:pref?.name||clean(a.name),icon:pref?.icon||"home",entries,total:all.length,lightsOn:all.filter(id=>id.startsWith("light.")&&states[id]?.state==="on").length};
    });
  return {rooms,favorites:cfg.favorites.map(stateModel),registryAvailable:areas.length>0 && entities.length>0};
}
const ICONS={light:"M9 18h6M10 22h4M8 15a7 7 0 1 1 8 0c-1 1-1 2-1 3H9c0-1 0-2-1-3Z",climate:"M9 14V5a3 3 0 0 1 6 0v9a5 5 0 1 1-6 0ZM12 9v8",cover:"M3 3h18v18H3zM3 7h18M3 11h18M3 15h18",fan:"M12 12c-8 1-9-7-4-8 4-1 5 4 4 8Zm0 0c3-7 10-3 9 2-1 4-6 3-9-2Zm0 0c5 6-1 11-5 8-3-3 0-7 5-8Z",media_player:"M4 5h16v14H4zM10 9l5 3-5 3z",sensor:"M3 12h4l3-7 4 14 3-7h4",binary_sensor:"M3 12h4l3-7 4 14 3-7h4",switch:"M6 7h12a5 5 0 0 1 0 10H6A5 5 0 0 1 6 7Zm0 5h1",weather:"M3 16a5 5 0 0 1 5-5 6 6 0 0 1 11-1 4 4 0 1 1 1 8H6a3 3 0 0 1-3-2Z",home:"M3 10l9-7 9 7v11H3zM9 21v-8h6v8"};
const icon=d=>'<svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(ICONS[d]||ICONS.home)+'"/></svg>';
function cssTokens(theme,accent){const t={...BRAND[theme]};if(accent){const on=ratio(accent,"#FFFFFF")>=ratio(accent,"#19231E")?"#FFFFFF":"#19231E";if(ratio(accent,on)>=4.5&&ratio(accent,t.bg)>=3&&ratio(accent,t.surface)>=3&&ratio(accent,t["surface-muted"])>=3){t["brand-primary"]=accent;t["on-primary"]=on;}}return Object.entries(t).map(([k,v])=>"--cottageos-"+k+":"+v).join(";")}
const CSS = `
:host{display:block;min-width:0;font:16px/1.5 ${BRAND.typography.interface}}
*{box-sizing:border-box} .shell{color:var(--cottageos-text);background:var(--cottageos-bg);border:1px solid var(--cottageos-line);border-radius:20px;padding:32px;max-width:1180px;margin:auto;min-width:0}
h1,h2,h3{font-family:${BRAND.typography.display};font-weight:400;margin:0;line-height:1.15;overflow-wrap:anywhere}
h1{font-size:clamp(32px,4.5vw,48px)}h2{font-size:28px;margin:0 0 16px}h3{font-size:22px}.eyebrow{font-size:12px;font-weight:600;letter-spacing:.1em;text-transform:uppercase;color:var(--cottageos-text-muted)}
p{margin:8px 0;color:var(--cottageos-text-muted)}.hero{display:grid;gap:16px;align-items:center;grid-template-columns:minmax(0,1fr) auto;margin-bottom:24px}.hero img{width:min(240px,30vw);height:112px;object-fit:cover;border-radius:12px}.hero .eyebrow{margin-bottom:8px}
nav{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 32px;padding:0 0 16px;border-bottom:1px solid var(--cottageos-line)}nav a,nav span{display:inline-flex;align-items:center;min-height:44px;padding:8px 16px;border-radius:10px;text-decoration:none;color:var(--cottageos-text);border:1px solid var(--cottageos-line)}nav span{background:var(--cottageos-brand-primary);color:var(--cottageos-on-primary);border-color:var(--cottageos-brand-primary)}
section{margin-bottom:32px}.grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}.room{min-width:0;background:var(--cottageos-surface);border:1px solid var(--cottageos-line);border-radius:12px;padding:16px}.roomhead{display:flex;gap:8px;align-items:center;color:var(--cottageos-text)}.roomhead svg{flex:none;color:var(--cottageos-brand-primary)}.summary{font-size:14px;margin:8px 0 12px}.rows{display:grid;gap:8px}
button{font:inherit;color:inherit;cursor:pointer;text-align:left;min-width:0;min-height:48px;border:1px solid var(--cottageos-line);background:var(--cottageos-surface-muted);border-radius:10px;display:grid;grid-template-columns:24px minmax(0,1fr);gap:12px;align-items:center;padding:12px;width:100%}button svg{color:var(--cottageos-brand-primary)}button strong,button small{display:block;overflow-wrap:anywhere}button strong{font-size:14px;font-weight:600}button small{color:var(--cottageos-text-muted);font-size:12px;font-variant-numeric:tabular-nums}button[data-on="true"]{border-color:var(--cottageos-brand-primary)}button:disabled{cursor:default}button:focus-visible,a:focus-visible{outline:3px solid var(--cottageos-focus);outline-offset:3px}button:not(:disabled):hover,a:hover{border-color:var(--cottageos-brand-primary)}
.empty{padding:16px;border:1px dashed var(--cottageos-line);border-radius:12px}.foot{font-size:12px;color:var(--cottageos-text-muted);border-top:1px solid var(--cottageos-line);padding-top:16px}.notice{font-size:14px}
.rooms[data-columns="1"]{grid-template-columns:1fr}.rooms[data-columns="2"]{grid-template-columns:repeat(2,minmax(0,1fr))}.rooms[data-columns="3"]{grid-template-columns:repeat(3,minmax(0,1fr))}
@media(max-width:1023px){.rooms[data-columns="3"]{grid-template-columns:repeat(2,minmax(0,1fr))}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.shell{padding:24px}}
@media(max-width:599px){.grid,.rooms[data-columns]{grid-template-columns:1fr}.shell{padding:16px;border-radius:12px}.hero{grid-template-columns:1fr}.hero img{width:100%;height:140px}h1{font-size:32px}h2{font-size:24px}}
`;
const tile=e=>'<button type="button" data-entity="'+esc(e.id)+'" data-on="'+e.on+'" '+(e.missing?'disabled':'')+' aria-label="'+esc(e.label+", "+e.value+", open device details")+'">'+icon(e.domain)+'<span><strong>'+esc(e.label)+'</strong><small>'+esc(e.value)+'</small></span></button>';
class CottageOSCore extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this.shadowRoot.addEventListener("click",e=>{const btn=e.target.closest?.("button[data-entity]");if(!btn||btn.disabled||!this._hass?.states?.[btn.dataset.entity])return;this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:btn.dataset.entity},bubbles:true,composed:true}));});}
  setConfig(config){this._cfg=normalize(config);this._signature="";this.render();}
  set hass(hass){this._hass=hass;this.render();}
  getCardSize(){return 8;}
  static getStubConfig(){return {name:"My Home",setup_complete:false,theme:"system",auto_rooms:true,show_attribution:false,favorites:[],modules:[]};}
  static getConfigElement(){return document.createElement("cottageos-core-editor");}
  render(){
    if(!this._cfg||!this._hass)return;
    const c=this._cfg,h=this._hass,model=buildModel(h,c);
    const theme=c.theme==="system"?(h.themes?.darkMode?"dark":"light"):c.theme;
    const signature=JSON.stringify([c,theme,model]);if(signature===this._signature)return;this._signature=signature;
    const active=this.shadowRoot.activeElement?.dataset?.entity;
    const favorites=model.favorites.length?'<section><h2>Favourites</h2><div class="grid">'+model.favorites.map(tile).join("")+'</div></section>':"";
    const rooms=model.rooms.length?'<div class="grid rooms" data-columns="'+c.room_columns+'">'+model.rooms.map(r=>'<article class="room"><div class="roomhead">'+icon(r.icon)+'<h3>'+esc(r.name)+'</h3></div><p class="summary">'+r.lightsOn+' lights on · '+r.total+' supported devices</p><div class="rows">'+(r.entries.length?r.entries.map(tile).join(""):'<p>No supported room devices found.</p>')+'</div>'+(r.total>r.entries.length?'<p class="notice">Showing first '+r.entries.length+' devices. Add other devices to favourites.</p>':'')+'</article>').join("")+'</div>':'<p class="empty">'+(model.registryAvailable?'No selected rooms. Edit the card to choose areas or enable automatic rooms.':'Room discovery is not available yet. Add favourite entities in the card editor, or check Home Assistant area assignments.')+'</p>';
    this.shadowRoot.innerHTML='<style>'+CSS+'</style><div class="shell" style="'+cssTokens(theme,c.accent)+'"><header class="hero"><div><p class="eyebrow">Your home</p><h1>'+esc(c.name)+'</h1><p>'+esc(c.greeting||"Comfort and control, in one place.")+'</p></div>'+(c.image?'<img src="'+esc(c.image)+'" alt="" loading="lazy">':'')+'</header>'+(!c.setup_complete?'<p class="empty">Welcome to CottageOS. Edit this card to complete the guided home setup, then save your dashboard.</p>':"")+'<nav aria-label="Home modules"><span aria-current="page">Home</span>'+c.modules.map(m=>'<a href="'+esc(m.path)+'">'+esc(m.name)+'</a>').join("")+'</nav>'+favorites+'<section><h2>Rooms</h2>'+rooms+'</section>'+(c.show_attribution?'<footer class="foot">Powered by CottageOS · '+VERSION+'</footer>':'')+'</div>';
    if(active){[...this.shadowRoot.querySelectorAll("button[data-entity]")].find(b=>b.dataset.entity===active&&!b.disabled)?.focus({preventScroll:true});}
  }
}
const WIZARD_STEPS=["Your home","Appearance","Rooms","Favourites","Navigation","Review"];
const WIZARD_ICONS=["home","light","climate","cover","fan","media_player","weather"];
const WIZARD_CSS=`
:host{display:block;font:14px/1.5 system-ui;color:var(--primary-text-color)}*{box-sizing:border-box}.wizard{color:var(--cottageos-text);background:var(--cottageos-bg);border:1px solid var(--cottageos-line);border-radius:12px;padding:16px}.wizard h2,.wizard h3{font-family:Georgia,"Times New Roman",serif;font-weight:400;margin:0 0 12px}.wizard h2{font-size:26px}.wizard h3{font-size:20px}.progress{display:flex;gap:4px;margin:12px 0 20px}.progress span{height:5px;flex:1;border-radius:4px;background:var(--cottageos-line)}.progress span.done{background:var(--cottageos-brand-primary)}.step{font-size:12px;letter-spacing:.08em;color:var(--cottageos-text-muted)}p,small{color:var(--cottageos-text-muted)}label{display:block;margin:12px 0;font-weight:600}input:not([type=checkbox]),select,textarea{display:block;width:100%;min-height:44px;margin-top:4px;padding:8px;color:var(--cottageos-text);background:var(--cottageos-surface);border:1px solid var(--cottageos-text-muted);border-radius:6px;font:inherit;font-weight:400}.check{display:flex;align-items:center;gap:8px;min-height:44px}.check input{width:20px;height:20px;flex:none;accent-color:var(--cottageos-brand-primary)}fieldset{border:1px solid var(--cottageos-line);border-radius:10px;margin:12px 0;padding:12px;min-width:0}legend{font-weight:600}small{display:block;font-weight:400}.actions{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap;margin-top:20px}button{min-height:44px;font:inherit;font-weight:600;padding:8px 16px;border:1px solid var(--cottageos-text-muted);border-radius:10px;color:var(--cottageos-text);background:var(--cottageos-surface);cursor:pointer}button.primary{color:var(--cottageos-on-primary);background:var(--cottageos-brand-primary);border-color:var(--cottageos-brand-primary)}button:focus-visible,input:focus-visible,textarea:focus-visible,select:focus-visible{outline:3px solid var(--cottageos-focus);outline-offset:2px}.preview{border:1px solid var(--cottageos-line);border-radius:12px;padding:16px;margin:16px 0;background:var(--cottageos-surface);overflow-wrap:anywhere}.preview img{width:100%;max-height:140px;object-fit:cover;border-radius:8px}.preview .sample{display:inline-block;background:var(--cottageos-brand-primary);color:var(--cottageos-on-primary);padding:8px 12px;border-radius:10px}.room-row{border-top:1px solid var(--cottageos-line);padding:8px 0}.room-row label{margin:4px 0}.room-fields{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,1fr);gap:8px}.error{color:var(--cottageos-danger);font-weight:600}.summary-list{padding-left:20px;overflow-wrap:anywhere}.picker{display:flex;gap:8px;align-items:end}.picker label{flex:1;min-width:0}.picker button{margin-bottom:12px}.badge{font-size:12px;color:var(--cottageos-text-muted)}@media(max-width:420px){.room-fields{grid-template-columns:1fr}.picker{display:block}.wizard{padding:12px}}
`;

class CottageOSCoreEditor extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this._step=0;}
  get configType(){return "custom:cottageos-core";}
  get isStrategy(){return false;}
  setConfig(config){
    const sig=JSON.stringify(config);
    if(sig===this._incoming)return;
    this._incoming=sig;this._config={...config};this._draft=normalize(config);this._step=0;this._finished=false;this.render();
  }
  set hass(h){
    const first=!this._hass;this._hass=h;
    if(this._draft&&first){this.capture(false);this.render();}
  }
  areaOptions(){return records(this._hass?.areas).filter(a=>a?.area_id&&a?.name).sort((a,b)=>String(a.name).localeCompare(String(b.name))).slice(0,40);}
  theme(){return this._draft.theme==="system"?(this._hass?.themes?.darkMode?"dark":"light"):this._draft.theme;}
  capture(validate=true){
    const form=this.shadowRoot.querySelector("form");if(!form||!this._draft||this._finished)return true;
    const d=this._draft,e=form.elements;
    const fail=msg=>{const s=this.shadowRoot.querySelector("#status");if(s)s.textContent=msg;return false;};
    if(this._step===0){
      if(validate&&(!clean(e.name.value)||e.image.value.trim()&&!localImage(e.image.value.trim())))return fail("Enter a home name and, if supplied, a local image path such as /local/my-home.jpg.");
      d.name=e.name.value.trim();d.greeting=e.greeting.value.trim();d.image=e.image.value.trim();
    }else if(this._step===1){
      if(validate&&e.accent.value.trim()&&!hex(e.accent.value.trim()))return fail("Use a six-digit HEX accent colour, for example #304B3D.");
      d.theme=e.theme.value;d.accent=e.accent.value.trim();d.room_columns=Number(e.room_columns.value);d.show_attribution=e.show_attribution.checked;
    }else if(this._step===2){
      d.auto_rooms=e.room_mode.value==="all";
      const available=this._shownAreas||[];
      const visible=new Set(available.map(a=>a.area_id));
      const retained=d.areas.filter(id=>!visible.has(id));
      d.areas=d.auto_rooms?[]:[...retained,...Array.from(form.querySelectorAll('input[name="area"]:checked'),x=>x.value)];
      if(e.room_mode.value==="none"){d.auto_rooms=false;d.areas=[];}
      d.room_preferences=[...d.room_preferences.filter(r=>!visible.has(r.id)),...available.map((a,i)=>({id:a.area_id,name:e["room_name_"+i].value.trim(),icon:e["room_icon_"+i].value}))];
      if(validate&&e.room_mode.value==="selected"&&!d.areas.length)return fail("Select at least one room, or choose all rooms or no rooms.");
    }else if(this._step===3){
      const ids=e.favorites.value.split(/\s+/).filter(Boolean);
      if(validate&&ids.some(id=>!ID.test(id)||!DOMAINS.has(id.split(".")[0])))return fail("Check the favourite entity IDs or use the entity picker.");
      if(validate&&ids.length>24)return fail("Choose up to 24 favourites.");
      d.favorites=ids;
    }else if(this._step===4){
      const rows=e.modules.value.split("\n").filter(x=>x.trim()).map(line=>{const i=line.indexOf("|");return i<0?{}:{name:line.slice(0,i).trim(),path:line.slice(i+1).trim()};});
      if(validate&&(rows.length>12||rows.some(m=>!m.name||!safePath(m.path))))return fail("Use up to 12 links in the format Name | /dashboard/view. Only local links are allowed.");
      d.modules=rows;
    }
    return true;
  }
  preview(){
    const d=this._draft,theme=this.theme();
    const image=localImage(d.image);
    return '<div class="preview" style="'+cssTokens(theme,hex(d.accent))+'">'+(image?'<img src="'+esc(image)+'" alt="">':'')+'<p class="badge">Your home · preview</p><h3>'+esc(clean(d.name)||"My Home")+'</h3><p>'+esc(d.greeting||"Comfort and control, in one place.")+'</p><span class="sample">Home</span></div>';
  }
  render(){
    if(!this._draft)return;const d=this._draft;
    const select=(name,options,value)=>'<select name="'+name+'">'+options.map(([v,label])=>'<option value="'+esc(v)+'" '+(String(v)===String(value)?"selected":"")+'>'+esc(label)+'</option>').join("")+'</select>';
    const input=(name,value,max,placeholder="")=>'<input name="'+name+'" value="'+esc(value)+'" maxlength="'+max+'" placeholder="'+esc(placeholder)+'">';
    const areaOptions=this.areaOptions();this._shownAreas=areaOptions;
    let content="";
    if(this._finished){
      content='<h2>Your home is ready</h2><p>'+(this.isStrategy?"Setup complete. Confirm the dashboard in Home Assistant to keep these settings on all devices.":"Settings applied to the card. Select Save in Home Assistant to keep them on all devices.")+'</p>'+this.preview()+'<button type="button" id="restart">Review settings again</button>';
    }else if(this._step===0){
      content='<p>Start with the identity of your home. You can change every setting later.</p><label>Home name'+input("name",d.name,100,"My Home")+'</label><label>Welcome message (optional)'+input("greeting",d.greeting,140,"Comfort and control, in one place.")+'</label><label>Home photograph (optional)'+input("image",d.image,250,"/local/my-home.jpg")+'<small>Use an image already in your Home Assistant www folder. You can skip this and add one later.</small></label>';
    }else if(this._step===1){
      content='<p>Choose how your dashboard feels. The default style is warm and understated.</p><label>Theme'+select("theme",[["system","Follow Home Assistant"],["light","Light"],["dark","Dark"]],d.theme)+'</label><label>Accent colour (optional)'+input("accent",d.accent,7,"#304B3D")+'<small>Use a HEX colour, or leave blank. Poor-contrast colours fall back to the default.</small></label><label>Room layout'+select("room_columns",[[0,"Automatic"],[1,"One column"],[2,"Two columns"],[3,"Three columns"]],d.room_columns)+'<small>Smaller screens automatically use fewer columns.</small></label><label class="check"><input name="show_attribution" type="checkbox" '+(d.show_attribution?"checked":"")+'>Show small CottageOS attribution</label>'+this.preview();
    }else if(this._step===2){
      const mode=d.auto_rooms&&!d.areas.length?"all":d.areas.length?"selected":"none";
      content='<p>Use your existing Home Assistant areas. Names and icons below affect CottageOS only; your actual HA configuration stays unchanged.</p><label>Rooms to display'+select("room_mode",[["all","Automatically include all rooms"],["selected","Only selected rooms"],["none","No rooms yet"]],mode)+'</label><fieldset><legend>Room selection and appearance</legend>'+(areaOptions.length?areaOptions.map((a,i)=>{const pref=d.room_preferences.find(r=>r.id===a.area_id);return '<div class="room-row"><label class="check"><input name="area" type="checkbox" value="'+esc(a.area_id)+'" '+(d.areas.includes(a.area_id)?"checked":"")+'>'+esc(a.name)+'</label><div class="room-fields"><label>Display name'+input("room_name_"+i,pref?.name||"",60,a.name)+'</label><label>Icon'+select("room_icon_"+i,WIZARD_ICONS.map(v=>[v,v.replaceAll("_"," ")]),pref?.icon||"home")+'</label></div></div>';}).join(""):'<p>No area registry is available yet. You can continue and choose rooms later.</p>')+'</fieldset><small>Checkboxes apply only to “Only selected rooms”.</small><button type="button" id="refresh">Refresh available rooms</button>';
    }else if(this._step===3){
      const states=this._hass?.states??{};
      const options=Object.keys(states).filter(id=>DOMAINS.has(id.split(".")[0])).sort().map(id=>'<option value="'+esc(id)+'">'+esc(states[id]?.attributes?.friendly_name||id)+'</option>').join("");
      content='<p>Keep your most-used lights, thermostats, sensors or media devices close at hand. Nothing is operated during setup.</p><div class="picker"><label>Add a favourite<input name="picker" list="entities" placeholder="Search or enter an entity ID"><datalist id="entities">'+options+'</datalist></label><button type="button" id="add">Add</button></div><label>Selected favourites (one entity per line)<textarea name="favorites" rows="5">'+esc(d.favorites.join("\n"))+'</textarea></label><small>Optional; up to 24 entities. You can change these at any time.</small>';
    }else if(this._step===4){
      content='<p>Connect existing local Home Assistant dashboards to your home navigation. You do not need any other CottageOS module to use Core.</p><label>Optional dashboard links<textarea name="modules" rows="5" placeholder="Energy | /cottage-energy/home">'+esc(d.modules.filter(m=>m.name&&m.path).map(m=>m.name+" | "+m.path).join("\n"))+'</textarea><small>One link per line, in the format Name | /dashboard/view. Leave blank if you prefer.</small></label><p>Energy, Cinema and other optional CottageOS experiences are planned, not installed or required by this wizard.</p>';
    }else{
      content=this.preview()+'<ul class="summary-list"><li>Theme: '+esc(d.theme)+'</li><li>Rooms: '+(d.auto_rooms&&!d.areas.length?"Automatic":d.areas.length?d.areas.length+" selected":"None")+'</li><li>Favourites: '+d.favorites.length+'</li><li>Dashboard links: '+d.modules.length+'</li><li>Attribution: '+(d.show_attribution?"Shown":"Hidden")+'</li></ul><p>Your choices are saved in this Home Assistant dashboard configuration. No devices, automations, account settings or area names will be changed.</p><small>After selecting Finish setup, confirm or save the dashboard in Home Assistant.</small>';
    }
    this.shadowRoot.innerHTML='<style>'+WIZARD_CSS+'</style><div class="wizard" style="'+cssTokens(this.theme(),hex(d.accent))+'">'+(this._finished?content:'<form><p class="step">Step '+(this._step+1)+' of '+WIZARD_STEPS.length+'</p><div class="progress" aria-hidden="true">'+WIZARD_STEPS.map((_,i)=>'<span class="'+(i<=this._step?"done":"")+'"></span>').join("")+'</div><h2 tabindex="-1">'+WIZARD_STEPS[this._step]+'</h2>'+content+'<p class="error" id="status" role="alert"></p><div class="actions">'+(this._step?'<button type="button" id="back">Back</button>':'<span></span>')+'<button type="submit" class="primary">'+(this._step===WIZARD_STEPS.length-1?"Finish setup":"Continue")+'</button></div></form>')+'</div>';
    if(this._finished){this.shadowRoot.querySelector("#restart").onclick=()=>{this._finished=false;this._step=0;this.render();};return;}
    const f=this.shadowRoot.querySelector("form");
    const back=f.querySelector("#back");if(back)back.onclick=()=>{if(this.capture()){this._step--;this.render();this.shadowRoot.querySelector("h2")?.focus();}};
    const refresh=f.querySelector("#refresh");if(refresh)refresh.onclick=()=>{this.capture(false);this.render();};
    const add=f.querySelector("#add");if(add)add.onclick=()=>{const id=f.elements.picker.value.trim();if(ID.test(id)&&DOMAINS.has(id.split(".")[0])){f.elements.favorites.value=[...new Set([...f.elements.favorites.value.split(/\s+/).filter(Boolean),id])].join("\n");f.elements.picker.value="";}else f.querySelector("#status").textContent="Choose a supported entity ID.";};
    if(this._step===1){
      for(const key of ["theme","accent"]){f.elements[key].addEventListener("change",()=>{if(this.capture())this.render();});}
    }
    f.onsubmit=e=>{e.preventDefault();if(!this.capture())return;if(this._step<WIZARD_STEPS.length-1){this._step++;this.render();this.shadowRoot.querySelector("h2")?.focus();return;}
      const config={...this._config,...normalize({...this._draft,setup_complete:true}),type:this.configType};
      this._config=config;this._draft=normalize(config);this._incoming=JSON.stringify(config);this._finished=true;this.render();
      this.dispatchEvent(new CustomEvent("config-changed",{detail:{config},bubbles:true,composed:true}));
    };
  }
}
// Native Community dashboards template (Home Assistant 2026.5+).
// Generates configuration only; no calls to create or modify dashboards on import.
class CottageOSDashboardEditor extends CottageOSCoreEditor {
  get configType(){return "custom:cottageos";}
  get isStrategy(){return true;}
}
class CottageOSDashboardStrategy extends HTMLElement {
  static configRequired=true;
  static registryDependencies=[];
  static getCreateSuggestions(){return {title:"CottageOS",icon:"mdi:home-outline"};}
  static getStubConfig(){return {type:"custom:cottageos",...CottageOSCore.getStubConfig()};}
  static getConfigElement(){return document.createElement("cottageos-dashboard-editor");}
  static async generate(config={},hass){
    const settings=normalize({...config,setup_complete:config.setup_complete===true});
    return {title:settings.name,views:[{title:"Home",path:"home",type:"panel",cards:[{...settings,type:"custom:cottageos-core"}]}]};
  }
}
if(!customElements.get("cottageos-dashboard-editor"))customElements.define("cottageos-dashboard-editor",CottageOSDashboardEditor);
if(!customElements.get("ll-strategy-dashboard-cottageos"))customElements.define("ll-strategy-dashboard-cottageos",CottageOSDashboardStrategy);
window.customStrategies=window.customStrategies||[];
if(!window.customStrategies.some(s=>s.type==="cottageos"&&s.strategyType==="dashboard"))window.customStrategies.push({type:"cottageos",strategyType:"dashboard",name:"CottageOS",description:"Make it your home with a guided setup and automatic room discovery.",documentationURL:"https://github.com/CottageOS/core"});
if(!customElements.get("cottageos-core"))customElements.define("cottageos-core",CottageOSCore);
if(!customElements.get("cottageos-core-editor"))customElements.define("cottageos-core-editor",CottageOSCoreEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==="cottageos-core"))window.customCards.push({type:"cottageos-core",name:"CottageOS Core",description:"A personal, local-first home dashboard",preview:true});
export {normalize,buildModel,safePath,localImage,esc,VERSION};
