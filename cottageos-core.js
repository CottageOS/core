/* CottageOS Core 0.1.0-alpha.1 | brand v1.0 | standalone Lovelace card */
const BRAND = {"light":{"brand-primary":"#304B3D","brand-sage":"#788B70","brand-brass":"#9D7545","bg":"#F5F1E9","surface":"#FCFAF5","surface-muted":"#E7E9DF","text":"#293830","text-muted":"#59665C","line":"#D8DCD1","on-primary":"#FFFFFF","focus":"#72552F","success":"#386348","warning":"#805418","danger":"#A33C36","info":"#385D78"},"dark":{"brand-primary":"#B4C6A7","brand-sage":"#788B70","brand-brass":"#9D7545","bg":"#19231E","surface":"#23312A","surface-muted":"#2D3B33","text":"#F5F1E9","text-muted":"#BBC7B9","line":"#435348","on-primary":"#203027","focus":"#E0B87A","success":"#A5D6AB","warning":"#F4C47A","danger":"#FFAAA3","info":"#A8CBE2"},"typography":{"interface":"system-ui, -apple-system, BlinkMacSystemFont, \"Segoe UI\", sans-serif","display":"Georgia, \"Times New Roman\", serif","metadata":12,"secondary":14,"body":16,"lead":18,"cardHeading":[20,24],"pageTitle":[28,32],"sectionHeadline":[36,44],"hero":[48,76]}};
const VERSION = "0.1.0-alpha.1";
const DOMAINS = new Set(["light","climate","cover","fan","media_player","sensor","binary_sensor","switch","weather"]);
const AUTO_DOMAINS = new Set(["light","climate","cover","fan"]);
const ID = /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/;
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean = (v,max=100) => typeof v==="string" ? v.trim().slice(0,max) : "";
const list = (v) => Array.isArray(v) ? [...new Set(v.filter(x=>typeof x==="string"))] : [];
const safePath = v => typeof v==="string" && /^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(v) && !v.split("/").includes("..") ? v : "";
const localImage = v => {const p=safePath(v);return p.startsWith("/local/") && /\.(png|jpe?g|webp|avif|gif)$/i.test(p)?p:"";};
function normalize(c={}) {
  return {name:clean(c.name)||"My Home", image:localImage(c.image), theme:["light","dark","system"].includes(c.theme)?c.theme:"system",
    accent:hex(c.accent), show_attribution:c.show_attribution===true, auto_rooms:c.auto_rooms!==false,
    areas:list(c.areas).slice(0,40), favorites:list(c.favorites).filter(x=>ID.test(x)&&DOMAINS.has(x.split(".")[0])).slice(0,24),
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
      return {id:a.area_id,name:clean(a.name),entries,total:all.length,lightsOn:all.filter(id=>id.startsWith("light.")&&states[id]?.state==="on").length};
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
@media(max-width:1023px){.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.shell{padding:24px}}
@media(max-width:599px){.grid{grid-template-columns:1fr}.shell{padding:16px;border-radius:12px}.hero{grid-template-columns:1fr}.hero img{width:100%;height:140px}h1{font-size:32px}h2{font-size:24px}}
`;
const tile=e=>'<button type="button" data-entity="'+esc(e.id)+'" data-on="'+e.on+'" '+(e.missing?'disabled':'')+' aria-label="'+esc(e.label+", "+e.value+", open device details")+'">'+icon(e.domain)+'<span><strong>'+esc(e.label)+'</strong><small>'+esc(e.value)+'</small></span></button>';
class CottageOSCore extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});this.shadowRoot.addEventListener("click",e=>{const btn=e.target.closest?.("button[data-entity]");if(!btn||btn.disabled||!this._hass?.states?.[btn.dataset.entity])return;this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:btn.dataset.entity},bubbles:true,composed:true}));});}
  setConfig(config){this._cfg=normalize(config);this._signature="";this.render();}
  set hass(hass){this._hass=hass;this.render();}
  getCardSize(){return 8;}
  static getStubConfig(){return {name:"My Home",theme:"system",auto_rooms:true,show_attribution:false,favorites:[],modules:[]};}
  static getConfigElement(){return document.createElement("cottageos-core-editor");}
  render(){
    if(!this._cfg||!this._hass)return;
    const c=this._cfg,h=this._hass,model=buildModel(h,c);
    const theme=c.theme==="system"?(h.themes?.darkMode?"dark":"light"):c.theme;
    const signature=JSON.stringify([c,theme,model]);if(signature===this._signature)return;this._signature=signature;
    const active=this.shadowRoot.activeElement?.dataset?.entity;
    const favorites=model.favorites.length?'<section><h2>Favourites</h2><div class="grid">'+model.favorites.map(tile).join("")+'</div></section>':"";
    const rooms=model.rooms.length?'<div class="grid">'+model.rooms.map(r=>'<article class="room"><div class="roomhead">'+icon("home")+'<h3>'+esc(r.name)+'</h3></div><p class="summary">'+r.lightsOn+' lights on · '+r.total+' supported devices</p><div class="rows">'+(r.entries.length?r.entries.map(tile).join(""):'<p>No supported room devices found.</p>')+'</div>'+(r.total>r.entries.length?'<p class="notice">Showing first '+r.entries.length+' devices. Add other devices to favourites.</p>':'')+'</article>').join("")+'</div>':'<p class="empty">'+(model.registryAvailable?'No selected rooms. Edit the card to choose areas or enable automatic rooms.':'Room discovery is not available yet. Add favourite entities in the card editor, or check Home Assistant area assignments.')+'</p>';
    this.shadowRoot.innerHTML='<style>'+CSS+'</style><div class="shell" style="'+cssTokens(theme,c.accent)+'"><header class="hero"><div><p class="eyebrow">Your home</p><h1>'+esc(c.name)+'</h1><p>Comfort and control, in one place.</p></div>'+(c.image?'<img src="'+esc(c.image)+'" alt="" loading="lazy">':'')+'</header><nav aria-label="Home modules"><span aria-current="page">Home</span>'+c.modules.map(m=>'<a href="'+esc(m.path)+'">'+esc(m.name)+'</a>').join("")+'</nav>'+favorites+'<section><h2>Rooms</h2>'+rooms+'</section>'+(c.show_attribution?'<footer class="foot">Powered by CottageOS · '+VERSION+'</footer>':'')+'</div>';
    if(active){[...this.shadowRoot.querySelectorAll("button[data-entity]")].find(b=>b.dataset.entity===active&&!b.disabled)?.focus({preventScroll:true});}
  }
}
class CottageOSCoreEditor extends HTMLElement {
  constructor(){super();this.attachShadow({mode:"open"});}
  setConfig(c){this._config={...c};this.render();}
  set hass(h){const first=!this._hass;this._hass=h;if(this._config&&(!this._drawn||first))this.render();}
  render(){
    if(!this._config)return;const c=normalize(this._config);this._drawn=true;
    const areaOptions=records(this._hass?.areas).filter(a=>a?.area_id&&a?.name);
    const ids=new Set(c.areas);const choices=areaOptions.map(a=>'<label class="check"><input type="checkbox" name="area" value="'+esc(a.area_id)+'" '+(ids.has(a.area_id)?"checked":"")+'>'+esc(a.name)+'</label>').join("");
    const states=this._hass?.states??{};
    const options=Object.keys(states).filter(id=>DOMAINS.has(id.split(".")[0])).sort().map(id=>'<option value="'+esc(id)+'">'+esc(states[id]?.attributes?.friendly_name||id)+'</option>').join("");
    this.shadowRoot.innerHTML='<style>:host{display:block;font:14px/1.5 system-ui;color:var(--primary-text-color)}label{display:block;margin:12px 0}input:not([type=checkbox]),select,textarea{display:block;width:100%;box-sizing:border-box;min-height:44px;padding:8px;color:var(--primary-text-color);background:var(--card-background-color);border:1px solid var(--divider-color);border-radius:6px;font:inherit}.check{display:flex;align-items:center;gap:8px}.check input{width:20px;height:20px}fieldset{border:1px solid var(--divider-color);margin:16px 0}small{display:block;color:var(--secondary-text-color)}button{min-height:44px;font:inherit;padding:8px 12px}</style><form><h3>Make it your home</h3><label>Home name<input name="name" maxlength="100" value="'+esc(c.name)+'"></label><label>Optional local home image<input name="image" placeholder="/local/my-home.jpg" value="'+esc(c.image)+'"><small>Upload to your Home Assistant www folder; remote images are not loaded.</small></label><label>Theme<select name="theme">'+["system","light","dark"].map(t=>'<option '+(t===c.theme?"selected":"")+'>'+t+'</option>').join("")+'</select></label><label>Optional accent colour<input name="accent" placeholder="#304B3D" maxlength="7" value="'+esc(c.accent)+'"><small>Leave blank for the default. Colours that do not meet contrast requirements fall back to the approved theme.</small></label><label class="check"><input type="checkbox" name="auto_rooms" '+(c.auto_rooms?"checked":"")+'>Discover all rooms if none selected</label><fieldset><legend>Choose rooms (optional)</legend>'+(choices||'<small>Area list is not available yet. Existing area selections are preserved.</small>')+'</fieldset><label>Favourite entities (one per line)<textarea name="favorites" rows="4">'+esc(c.favorites.join("\n"))+'</textarea></label><label>Add a favourite<input list="entities" name="picker" placeholder="Choose or type entity ID"><datalist id="entities">'+options+'</datalist></label><button type="button" id="add">Add favourite</button><label>Module links (optional, one per line: name | /dashboard/view)<textarea name="modules" rows="3">'+esc(c.modules.map(m=>m.name+" | "+m.path).join("\n"))+'</textarea></label><label class="check"><input type="checkbox" name="show_attribution" '+(c.show_attribution?"checked":"")+'>Show discreet CottageOS attribution</label><p role="status" id="status"></p><button type="submit">Apply settings</button><small>Then save the dashboard in Home Assistant. Settings are stored in its dashboard configuration.</small></form>';
    const f=this.shadowRoot.querySelector("form");
    f.querySelector("#add").onclick=()=>{const id=f.elements.picker.value.trim();if(ID.test(id)&&DOMAINS.has(id.split(".")[0])){f.elements.favorites.value=[...new Set([...f.elements.favorites.value.split(/\s+/).filter(Boolean),id])].join("\n");f.elements.picker.value="";}};
    f.onsubmit=e=>{e.preventDefault();const raw={...this._config,name:f.elements.name.value,image:f.elements.image.value,theme:f.elements.theme.value,accent:f.elements.accent.value.trim(),auto_rooms:f.elements.auto_rooms.checked,areas:areaOptions.length?[...f.querySelectorAll('input[name="area"]:checked')].map(x=>x.value):c.areas,favorites:f.elements.favorites.value.split(/\s+/).filter(Boolean),modules:f.elements.modules.value.split("\n").filter(Boolean).map(line=>{const i=line.indexOf("|");return i<0?{}:{name:line.slice(0,i).trim(),path:line.slice(i+1).trim()};}),show_attribution:f.elements.show_attribution.checked};
      if(raw.accent&&!hex(raw.accent)){f.querySelector("#status").textContent="Use a six-digit HEX colour, such as #304B3D.";return;}
      if(raw.image&&!localImage(raw.image)){f.querySelector("#status").textContent="Use a local image path such as /local/my-home.jpg.";return;}
      if(raw.favorites.some(id=>!ID.test(id)||!DOMAINS.has(id.split(".")[0]))||raw.modules.some(m=>!m.name||!safePath(m.path))){f.querySelector("#status").textContent="Check favourite entity IDs and module links. Use name | /dashboard/view.";return;}
      this._config={...this._config,...normalize(raw),type:"custom:cottageos-core"};this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:this._config},bubbles:true,composed:true}));f.querySelector("#status").textContent="Settings applied. Save the dashboard to keep them.";};
  }
}
if(!customElements.get("cottageos-core"))customElements.define("cottageos-core",CottageOSCore);
if(!customElements.get("cottageos-core-editor"))customElements.define("cottageos-core-editor",CottageOSCoreEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(c=>c.type==="cottageos-core"))window.customCards.push({type:"cottageos-core",name:"CottageOS Core",description:"A personal, local-first home dashboard",preview:true});
export {normalize,buildModel,safePath,localImage,esc,VERSION};
