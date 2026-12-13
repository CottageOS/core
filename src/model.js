const VERSION = "0.6.0-alpha.1";
const DOMAINS = new Set(["light","climate","cover","fan","media_player","sensor","binary_sensor","switch","weather"]);
const AUTO_DOMAINS = new Set(["light","climate","cover","fan"]);
const ID = /^[a-z_][a-z0-9_]*\.[a-z0-9_]+$/;
const esc = v => String(v ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean = (v,max=100) => typeof v==="string" ? v.trim().slice(0,max) : "";
const list = (v) => Array.isArray(v) ? [...new Set(v.filter(x=>typeof x==="string"))] : [];
const safePath = v => typeof v==="string" && /^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(v) && !v.split("/").some(x=>x===".."||x===".") ? v : "";
const localImage = v => {const p=safePath(v);if(/^\/api\/image\/serve\/[a-f0-9]{32}\/original$/i.test(p))return p;return p.startsWith("/local/") && /\.(png|jpe?g|webp|avif)$/i.test(p)?p:"";};
function normalize(input={}) {
  const c=input && typeof input==='object'?input:{};
  return {...preferences(c),name:clean(c.name)||"My Home", greeting:clean(c.greeting,140), setup_complete:c.setup_complete!==false, image:localImage(c.image), night_image:localImage(c.night_image), instruments:c.instruments!==false, tide_entity:typeof c.tide_entity==="string"&&/^sensor\.[a-z0-9_]+$/.test(c.tide_entity)?c.tide_entity:"", weather_entity:typeof c.weather_entity==="string"&&/^weather\.[a-z0-9_]+$/.test(c.weather_entity)?c.weather_entity:"", theme:["light","dark","system"].includes(c.theme)?c.theme:"system",
    accent:hex(c.accent), show_attribution:c.show_attribution!==false, auto_rooms:c.auto_rooms!==false,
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
    if(!ID.test(id)||e.hidden_by||e.disabled_by||e.entity_category||!AUTO_DOMAINS.has(id.split(".")[0])||!states[id])continue;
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
const widgetDefs = [
  ["assistant","Household assistant","Choose a conversation agent", "agent"],
  ["routines","Quick routines","Run existing scenes and scripts","routines"],
  ["household","At home","Only the people and readings you select","people"],
  ["favourites","Favourites","Open device details","favorites"],
  ["weather","Today’s weather","Conditions and daily forecast","weather_entity"],
  ["instruments","Instruments","Pressure, tides, wind and local time","dials"],
  ["bins","Collections","Show the next collection on the hero","bins"]
].map(([id,title,description,dependency])=>({id,title,description,dependency,sizes:["wide","compact"],defaultSize:"wide",schema:{visible:"boolean",size:"wide|compact"}}));
const widgets=widgetDefs.map(w=>w.id), dials=["pressure","tide","wind","clock"];
const pages=["home","favourites","routines","weather","assistant","rooms","discover","settings"];
const labels={home:"Home",favourites:"Favourites",routines:"Quick routines",weather:"Weather",assistant:"Assistant",rooms:"Rooms",discover:"Discover",settings:"Settings"};
const order=(v,keys)=>[...new Set([...list(v).filter(x=>keys.includes(x)),...keys])];
const rows=v=>Array.isArray(v)?v.filter(x=>x&&typeof x==="object").slice(0,24):[];
const choose=(v,a,f)=>a.includes(v)?v:f;
const bound=(v,lo,hi,f)=>Number.isFinite(+v)?Math.min(hi,Math.max(lo,Math.round(+v))):f;
const entity=(v,re)=>typeof v==="string"&&ID.test(v)&&re.test(v)?v:"";
const sensor=v=>entity(v,/^sensor\./);
const illustrations=["bed","book","cosy","guest","film","car","dry"];
const binColours=["Green","Blue","Brown","Grey","Yellow","Red","Purple"];
function preferences(c) {
  return {
    schema_version:2,
    installation:typeof c.installation==="string"&&/^[a-f0-9]{32}$/.test(c.installation)?c.installation:"",
    packages:rows(c.packages).slice(0,12).map(x=>({manifest:typeof x.manifest==="string"?x.manifest.slice(0,16384):"",signature:clean(x.signature,32768),grant:clean(x.grant,32768)})), locale:choose(c.locale,["en-GB","en-US","de-DE","fr-FR","nl-NL","es-ES"],""),
    material:c.material==="plain"?"plain":"heritage", position:bound(c.position,0,100,60),vertical:bound(c.vertical,0,100,45),zoom:bound(c.zoom,100,175,100),
    widget_order:order(c.widget_order,widgets),nav_order:order(c.nav_order,pages),
    hidden:list(c.hidden).filter(x=>widgets.includes(x)),compact:list(c.compact).filter(x=>widgets.includes(x)),
    dials:Array.isArray(c.dials)?list(c.dials).filter(x=>dials.includes(x)):dials.slice(),
    tide_high:sensor(c.tide_high),tide_low:sensor(c.tide_low),tide_height:sensor(c.tide_height),
    people:list(c.people).filter(x=>entity(x,/^person\./)).slice(0,16),
    readings:list(c.readings).filter(sensor).slice(0,12),
    routines:rows(c.routines).filter(x=>entity(x.entity,/^(scene|script)\./)).map(x=>({
      entity:x.entity,name:clean(x.name,60),description:clean(x.description,90),art:choose(x.art,illustrations,"cosy"),visible:x.visible!==false
    })),
    bins:rows(c.bins).map(x=>({name:clean(x.name,40)||"Collection",colour:choose(x.colour,binColours,"Green"),
      date:dateOnly(x.date),interval:bound(x.interval,0,365,7),skip:list(x.skip).map(dateOnly).filter(Boolean).slice(0,80),
      extra:list(x.extra).map(dateOnly).filter(Boolean).slice(0,80),sensor:sensor(x.sensor),calendar:entity(x.calendar,/^calendar\./)})),
    reminder:c.reminder===true,
    assistant_name:clean(c.assistant_name,48)||"Home assistant",welcome:clean(c.welcome,140),
    avatar:localImage(c.avatar),agent:entity(c.agent,/^conversation\./),keep_context:c.keep_context===true
  };
}
function dateOnly(s){
  if(typeof s!=="string"||!/^\d{4}-\d\d-\d\d$/.test(s)||!Number.isFinite(Date.parse(s)))return "";
  return new Date(s).toISOString().slice(0,10)===s?s:"";
}
function calendarDay(when,tz){
  const parts=new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(when);
  const value=k=>parts.find(p=>p.type===k).value;
  return [value("year"),value("month"),value("day")].join("-");
}
const shiftDay=(day,offset)=>new Date(Date.parse(day)+86400000*offset).toISOString().slice(0,10);
function collections(c,h,today,tz){
  const events=[];
  for (const bin of c.bins){
    const choices=[...bin.extra];
    if(bin.date){
      const days=Math.max(0,(Date.parse(today)-Date.parse(bin.date))/86400000);
      let n=bin.interval?Math.ceil(days/bin.interval)*bin.interval:0;
      for(let i=0;i<=bin.skip.length;i++,n+=bin.interval){
        const day=shiftDay(bin.date,n);
        if(!bin.skip.includes(day)){choices.push(day);break}
        if(!bin.interval)break;
      }
    }
    for(const id of [bin.calendar,bin.sensor]){
      const s=h.states?.[id]; if(!id||!present(s))continue;
      const v=id===bin.calendar?s.attributes?.start_time:s.state;
      if(dateOnly(v))choices.push(v);
      else if(typeof v==="string"&&/^\d{4}-\d\d-\d\d[ T]/.test(v)&&Number.isFinite(Date.parse(v))){
        choices.push(/(Z|[+-]\d\d:?\d\d)$/.test(v)?calendarDay(Date.parse(v),tz):v.slice(0,10));
      }
    }
    const next=choices.filter(d=>dateOnly(d)&&d>=today&&!bin.skip.includes(d)).sort()[0];
    if(next)events.push({...bin,next,tonight:next===shiftDay(today,1)});
  }
  return events.sort((a,b)=>a.next.localeCompare(b.next));
}
